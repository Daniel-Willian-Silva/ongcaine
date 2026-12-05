import crypto from 'node:crypto';
import { renderPixQrDataUrl, type PixChargeResult } from './pix.ts';

interface AsaasCustomerResponse {
  id: string;
  name?: string;
  cpfCnpj?: string;
}

interface AsaasCustomerListResponse {
  data?: AsaasCustomerResponse[];
}

interface AsaasPaymentResponse {
  id: string;
  status: string;
  value: number;
  externalReference?: string;
  dueDate?: string;
}

interface AsaasPixQrResponse {
  encodedImage?: string;
  payload?: string;
  expirationDate?: string;
}

function parseAsaasError(status: number, bodyText: string): Error {
  let detail = `Asaas API request failed (${status})`;
  try {
    const parsed = JSON.parse(bodyText) as { errors?: Array<{ description?: string }> };
    const first = parsed.errors?.[0]?.description;
    if (first) detail = `Asaas error (${status}): ${first}`;
  } catch {
    // Keep generic message without leaking raw payload
  }
  const err = new Error(detail);
  (err as Error & { code?: string }).code = 'ASAAS_API_ERROR';
  return err;
}

// Resolve a URL base do Asaas (sandbox por padrão se ASAAS_ENV=sandbox ou chave de homologação)
export function getAsaasBaseUrl(): string {
  const env = process.env.ASAAS_ENV?.trim().toLowerCase();
  const apiKey = process.env.ASAAS_API_KEY?.trim() || '';
  if (env === 'production') {
    return 'https://api.asaas.com/v3';
  }
  if (env === 'sandbox') {
    return 'https://api-sandbox.asaas.com/v3';
  }
  if (apiKey.startsWith('$aact_prod')) {
    return 'https://api.asaas.com/v3';
  }
  return 'https://api-sandbox.asaas.com/v3';
}

export function isAsaasConfigured(): boolean {
  return Boolean(process.env.ASAAS_API_KEY?.trim());
}

function getTodayIsoDateBr(): string {
  // Formata YYYY-MM-DD no fuso de Recife/São Paulo para vencimento imediato do Pix
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

async function asaasRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const apiKey = process.env.ASAAS_API_KEY?.trim();
  if (!apiKey) {
    const err = new Error('ASAAS_NOT_CONFIGURED');
    (err as Error & { code?: string }).code = 'ASAAS_NOT_CONFIGURED';
    throw err;
  }

  const baseUrl = getAsaasBaseUrl();
  const headers: Record<string, string> = {
    accept: 'application/json',
    'content-type': 'application/json',
    access_token: apiKey,
    'User-Agent': 'ong-caine-api/1.0',
    ...(init.headers as Record<string, string> | undefined),
  };

  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers,
  });

  const bodyText = await response.text();
  if (!response.ok) {
    throw parseAsaasError(response.status, bodyText);
  }

  return JSON.parse(bodyText) as T;
}

// Busca ou cria cliente no Asaas usando o CPF validado (sem armazenar CPF no Firestore)
async function findOrCreateAsaasCustomer(cpf: string, donorName?: string): Promise<string> {
  const cleanCpf = cpf.replace(/\D/g, '');
  const search = await asaasRequest<AsaasCustomerListResponse>(
    `/customers?cpfCnpj=${encodeURIComponent(cleanCpf)}`,
  );
  const existing = search.data?.[0];
  if (existing?.id) {
    return existing.id;
  }

  const created = await asaasRequest<AsaasCustomerResponse>('/customers', {
    method: 'POST',
    body: JSON.stringify({
      name: donorName && donorName.trim().length >= 2 ? donorName.trim() : 'Doador ONG CAINE',
      cpfCnpj: cleanCpf,
      notificationDisabled: true,
    }),
  });
  return created.id;
}

// Cria cobrança Pix via API Asaas v3 e retorna QR Code SVG + Copia e Cola EMV
export async function createAsaasPixCharge(params: {
  donationId: string;
  amountCents: number;
  cpf: string;
  donorName?: string;
}): Promise<PixChargeResult> {
  const customerId = await findOrCreateAsaasCustomer(params.cpf, params.donorName);
  const valueBrl = Number((params.amountCents / 100).toFixed(2));

  const payment = await asaasRequest<AsaasPaymentResponse>('/payments', {
    method: 'POST',
    body: JSON.stringify({
      customer: customerId,
      billingType: 'PIX',
      value: valueBrl,
      dueDate: getTodayIsoDateBr(),
      description: 'Doação Pix ONG CAINE',
      externalReference: params.donationId,
    }),
  });

  const qr = await asaasRequest<AsaasPixQrResponse>(
    `/payments/${encodeURIComponent(payment.id)}/pixQrCode`,
  );

  if (!qr.payload) {
    throw new Error('ASAAS_PIX_QR_UNAVAILABLE');
  }

  const qrCodeDataUrl = await renderPixQrDataUrl(qr.payload);
  const expiresAt = qr.expirationDate
    ? new Date(qr.expirationDate).toISOString()
    : new Date(Date.now() + 30 * 60 * 1000).toISOString();

  return {
    donationId: params.donationId,
    transactionId: payment.id,
    paymentMethod: 'asaas_pix',
    paymentStatus: 'pending',
    amountCents: params.amountCents,
    brCode: qr.payload,
    qrCodeDataUrl,
    expiresAt,
  };
}

// Mapeia os estados da cobrança Asaas para o contrato interno da ONG CAINE
export function mapAsaasPaymentStatus(
  status?: string,
): 'pending' | 'succeeded' | 'failed' | 'expired' {
  switch ((status || '').toUpperCase()) {
    case 'RECEIVED':
    case 'CONFIRMED':
    case 'RECEIVED_IN_CASH':
      return 'succeeded';
    case 'OVERDUE':
    case 'DELETED':
    case 'REFUNDED':
      return 'expired';
    case 'CHARGEBACK_REQUESTED':
    case 'CHARGEBACK_DISPUTE':
    case 'AWAITING_CHARGEBACK_REVERSAL':
      return 'failed';
    default:
      return 'pending';
  }
}

export async function getAsaasPaymentStatus(
  paymentId: string,
): Promise<'pending' | 'succeeded' | 'failed' | 'expired'> {
  const payment = await asaasRequest<AsaasPaymentResponse>(
    `/payments/${encodeURIComponent(paymentId)}`,
  );
  return mapAsaasPaymentStatus(payment.status);
}

// Compara o token do cabeçalho asaas-access-token em tempo constante
export function verifyAsaasWebhookToken(receivedToken: string | undefined): boolean {
  const expected = process.env.ASAAS_WEBHOOK_TOKEN?.trim();
  if (!expected || !receivedToken) return false;
  const a = Buffer.from(receivedToken.trim(), 'utf-8');
  const b = Buffer.from(expected, 'utf-8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
