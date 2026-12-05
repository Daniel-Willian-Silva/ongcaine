import crypto from 'node:crypto';
import QRCode from 'qrcode';
import Stripe from 'stripe';
import { createAsaasPixCharge, isAsaasConfigured } from './asaas.ts';

// Formata campo no padrão TLV (Tag-Length-Value) exigido pelo Pix EMV
function tlv(id: string, value: string): string {
  const len = String(value.length).padStart(2, '0');
  return `${id}${len}${value}`;
}

/**
 * Calcula o checksum CRC-16/CCITT-FALSE (polinômio 0x1021, valor inicial 0xFFFF)
 * conforme especificação oficial do Banco Central para QR Code Pix.
 */
export function computeCrc16Ccitt(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

// Monta o código Pix Copia e Cola (BR Code) com valor fixo e identificador da transação
export function buildStaticPixBrCode(params: {
  pixKey: string;
  amountCents: number;
  txid: string;
  merchantName?: string;
  merchantCity?: string;
}): string {
  const cleanKey = params.pixKey.trim();
  const cleanTxid = params.txid.replace(/[^a-zA-Z0-9]/g, '').slice(0, 25) || 'ONGCAINE01';
  const merchantName = (params.merchantName || 'ONG CAINE')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .slice(0, 25);
  const merchantCity = (params.merchantCity || 'JABOATAO')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .slice(0, 15);
  const amountStr = (params.amountCents / 100).toFixed(2);

  const merchantAccountInfo = tlv('00', 'BR.GOV.BCB.PIX') + tlv('01', cleanKey);
  const additionalData = tlv('05', cleanTxid);

  const withoutCrc =
    tlv('00', '01') +
    tlv('26', merchantAccountInfo) +
    tlv('52', '0000') +
    tlv('53', '986') +
    tlv('54', amountStr) +
    tlv('58', 'BR') +
    tlv('59', merchantName) +
    tlv('60', merchantCity) +
    tlv('62', additionalData) +
    '6304';

  const crc = computeCrc16Ccitt(withoutCrc);
  return `${withoutCrc}${crc}`;
}

// Gera QR Code SVG em data URL para exibição acessível e nítida na interface
export async function renderPixQrDataUrl(brCode: string): Promise<string> {
  const svg = await QRCode.toString(brCode, {
    type: 'svg',
    margin: 2,
    width: 240,
    color: {
      dark: '#0f172a',
      light: '#ffffff',
    },
  });
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export interface PixChargeResult {
  donationId: string;
  transactionId: string;
  paymentMethod: 'asaas_pix' | 'stripe_pix' | 'static_pix';
  paymentStatus: 'pending';
  amountCents: number;
  brCode: string;
  pixKey?: string;
  qrCodeDataUrl: string;
  expiresAt: string;
}

export function getPixConfigStatus(): {
  pixConfigured: boolean;
  paymentProvider: 'asaas' | 'stripe' | 'static_pix' | 'unconfigured';
} {
  const preferred = process.env.PAYMENT_PROVIDER?.trim().toLowerCase();
  const hasAsaas = isAsaasConfigured();
  const hasStripe = Boolean(process.env.STRIPE_SECRET_KEY?.trim());
  const hasStaticKey = Boolean(process.env.PIX_KEY?.trim());

  if (preferred === 'asaas' && hasAsaas) {
    return { pixConfigured: true, paymentProvider: 'asaas' };
  }
  if (preferred === 'stripe' && hasStripe) {
    return { pixConfigured: true, paymentProvider: 'stripe' };
  }
  if (preferred === 'static_pix' && hasStaticKey) {
    return { pixConfigured: true, paymentProvider: 'static_pix' };
  }
  if (hasAsaas) {
    return { pixConfigured: true, paymentProvider: 'asaas' };
  }
  if (hasStaticKey) {
    return { pixConfigured: true, paymentProvider: 'static_pix' };
  }
  if (hasStripe) {
    return { pixConfigured: true, paymentProvider: 'stripe' };
  }
  return { pixConfigured: false, paymentProvider: 'unconfigured' };
}

// Cria cobrança Pix priorizando Asaas, depois Stripe Pix ou chave estática configurada
export async function createPixCharge(params: {
  donationId: string;
  amountCents: number;
  cpf?: string;
  donorName?: string;
  cpfHash: string;
  idempotencyKey?: string;
}): Promise<PixChargeResult> {
  const hasAsaas = isAsaasConfigured();
  const stripeSecret = process.env.STRIPE_SECRET_KEY?.trim();
  const staticPixKey = process.env.PIX_KEY?.trim();
  const preferred = process.env.PAYMENT_PROVIDER?.trim().toLowerCase();

  if (
    hasAsaas &&
    params.cpf &&
    preferred !== 'stripe' &&
    preferred !== 'static_pix'
  ) {
    try {
      return await createAsaasPixCharge({
        donationId: params.donationId,
        amountCents: params.amountCents,
        cpf: params.cpf,
        donorName: params.donorName,
      });
    } catch (error) {
      if (!staticPixKey && !(preferred !== 'asaas' && stripeSecret)) {
        throw error;
      }
    }
  }

  if (preferred !== 'static_pix' && preferred !== 'asaas' && stripeSecret) {
    try {
      const stripe = new Stripe(stripeSecret);
      const intent = await stripe.paymentIntents.create(
        {
          amount: params.amountCents,
          currency: 'brl',
          allowed_payment_method_types: ['pix'],
          confirm: true,
          payment_method_data: {
            type: 'pix',
          } as Stripe.PaymentIntentCreateParams.PaymentMethodData,
          metadata: {
            donationId: params.donationId,
            cpfHash: params.cpfHash,
          },
        },
        params.idempotencyKey ? { idempotencyKey: params.idempotencyKey } : undefined,
      );

      const pixAction = (
        intent.next_action as { pix_display_qr_code?: { data?: string; expires_at?: number } } | null
      )?.pix_display_qr_code;

      if (pixAction?.data) {
        const qrCodeDataUrl = await renderPixQrDataUrl(pixAction.data);
        const expiresAt = pixAction.expires_at
          ? new Date(pixAction.expires_at * 1000).toISOString()
          : new Date(Date.now() + 30 * 60 * 1000).toISOString();

        return {
          donationId: params.donationId,
          transactionId: intent.id,
          paymentMethod: 'stripe_pix',
          paymentStatus: 'pending',
          amountCents: params.amountCents,
          brCode: pixAction.data,
          qrCodeDataUrl,
          expiresAt,
        };
      }
    } catch (error) {
      if (!staticPixKey) {
        throw error;
      }
      // Fallback cleanly to configured static PIX_KEY if Stripe fails
    }
  }

  if (!staticPixKey) {
    const err = new Error('PIX_PROVIDER_NOT_CONFIGURED');
    (err as Error & { code?: string }).code = 'PIX_PROVIDER_NOT_CONFIGURED';
    throw err;
  }

  const txid = `CAINE${crypto.randomBytes(6).toString('hex').toUpperCase()}`;
  const brCode = buildStaticPixBrCode({
    pixKey: staticPixKey,
    amountCents: params.amountCents,
    txid,
  });
  const qrCodeDataUrl = await renderPixQrDataUrl(brCode);

  return {
    donationId: params.donationId,
    transactionId: txid,
    paymentMethod: 'static_pix',
    paymentStatus: 'pending',
    amountCents: params.amountCents,
    brCode,
    pixKey: staticPixKey,
    qrCodeDataUrl,
    expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
  };
}
