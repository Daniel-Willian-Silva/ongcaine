import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import dotenv from 'dotenv';
import express, { type NextFunction, type Request, type Response } from 'express';
import Stripe from 'stripe';
import {
  getAsaasPaymentStatus,
  mapAsaasPaymentStatus,
  verifyAsaasWebhookToken,
} from './src/server/asaas.ts';
import {
  getAuthorizedAdminEmails,
  verifyFirebaseIdToken,
} from './src/server/firebaseAuth.ts';
import { createPixCharge, getPixConfigStatus } from './src/server/pix.ts';
import {
  corsMiddleware,
  createRateLimiter,
  hashPii,
  redactPii,
  securityHeadersMiddleware,
} from './src/server/security.ts';
import {
  isValidBrPhone,
  isValidCpfDigits,
  isValidDocId,
  isValidEmail,
  MAX_DONATION_CENTS,
  MIN_DONATION_CENTS,
  maskCpf,
  normalizeDigits,
  sanitizeMultilineText,
  sanitizeText,
} from './src/shared/validation.ts';

dotenv.config();

interface RequestWithRawBody extends Request {
  rawBody?: Buffer;
}

// Cache em memória para idempotência de cobranças Pix e deduplicação de webhooks
const idempotencyCache = new Map<string, { expiresAt: number; payload: unknown }>();
const processedWebhookEvents = new Set<string>();
const donationRecords = new Map<
  string,
  {
    donationId: string;
    transactionId: string;
    paymentMethod: 'asaas_pix' | 'stripe_pix' | 'static_pix';
    paymentStatus: 'pending' | 'succeeded' | 'failed' | 'expired';
    updatedAt: string;
  }
>();

/**
 * Cria a aplicação Express com cabeçalhos de segurança, CORS restrito,
 * limitadores de taxa e endpoints públicos/administrativos da ONG CAINE.
 */
export function createApiApp() {
  const app = express();
  app.set('trust proxy', 1);

  app.use(securityHeadersMiddleware);
  app.use(corsMiddleware);

  // Preserva o corpo bruto (rawBody) para verificação criptográfica de webhooks do Stripe
  app.use(
    express.json({
      limit: '64kb',
      verify: (req, _res, buf) => {
        (req as RequestWithRawBody).rawBody = buf;
      },
    }),
  );

  // Trata payloads acima do limite ou JSON inválido sem expor rastros internos
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (err && typeof err === 'object' && 'type' in err && (err as { type?: string }).type === 'entity.too.large') {
      res.status(413).json({ error: 'PAYLOAD_TOO_LARGE' });
      return;
    }
    if (err instanceof SyntaxError && 'status' in err) {
      res.status(400).json({ error: 'INVALID_JSON' });
      return;
    }
    next(err);
  });

  const generalApiLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 90 });
  const mutationLimiter = createRateLimiter({ windowMs: 60_000, maxRequests: 20 });

  app.use('/api/v1', generalApiLimiter);

  app.get('/api/v1/health', (_req: Request, res: Response) => {
    const pixStatus = getPixConfigStatus();
    res.json({
      status: 'ok',
      service: 'ong-caine-api',
      timestamp: new Date().toISOString(),
      ...pixStatus,
    });
  });

  app.get('/api/v1/org/info', (_req: Request, res: Response) => {
    const pixStatus = getPixConfigStatus();
    res.json({
      name: 'ONG CAINE',
      fullName: 'Centro de Apoio e Integração de Portadores de Necessidades Especiais',
      location: 'Candeias, Jaboatão dos Guararapes, Pernambuco, Brasil',
      foundedAt: '2000-06-07',
      founder: 'Onilda Pinheiro',
      channels: {
        whatsapp: 'https://wa.me/5581983223220',
        instagram: 'https://www.instagram.com/ongcaine/',
        facebook: 'https://www.facebook.com/ongcaineoficial',
        linktree: 'https://linktr.ee/ONGCAINE',
      },
      ...pixStatus,
    });
  });

  // Gera cobrança Pix (Stripe ou chave Pix estática) com máscara e hash irreversível do CPF
  app.post('/api/v1/donations/pix', mutationLimiter, async (req: Request, res: Response) => {
    try {
      const idempotencyKeyRaw = req.header('Idempotency-Key');
      const idempotencyKey = idempotencyKeyRaw ? sanitizeText(idempotencyKeyRaw, 128) : '';

      if (idempotencyKey) {
        const cached = idempotencyCache.get(idempotencyKey);
        if (cached && cached.expiresAt > Date.now()) {
          res.status(200).json(cached.payload);
          return;
        }
      }

      const body = req.body as {
        amountCents?: unknown;
        cpf?: unknown;
        donorName?: unknown;
      };

      const amountCents = typeof body.amountCents === 'number' ? Math.round(body.amountCents) : NaN;
      if (!Number.isInteger(amountCents) || amountCents < MIN_DONATION_CENTS || amountCents > MAX_DONATION_CENTS) {
        res.status(422).json({
          error: 'INVALID_AMOUNT',
          message: 'Amount must be between R$ 5,00 and R$ 100.000,00.',
        });
        return;
      }

      const rawCpf = typeof body.cpf === 'string' ? normalizeDigits(body.cpf) : '';
      if (!isValidCpfDigits(rawCpf)) {
        res.status(422).json({
          error: 'INVALID_CPF',
          message: 'Please provide a valid 11-digit CPF.',
        });
        return;
      }

      const donorName =
        typeof body.donorName === 'string' && body.donorName.trim().length > 0
          ? sanitizeText(body.donorName, 120)
          : undefined;

      const donationId = `don_${crypto.randomUUID().replace(/-/g, '')}`;
      const cpfMasked = maskCpf(rawCpf);
      const cpfHash = hashPii(rawCpf);

      const charge = await createPixCharge({
        donationId,
        amountCents,
        cpf: rawCpf,
        donorName,
        cpfHash,
        idempotencyKey: idempotencyKey || undefined,
      });

      const responsePayload = {
        ...charge,
        cpfMasked,
        cpfHash,
        ...(donorName ? { donorName } : {}),
      };

      donationRecords.set(donationId, {
        donationId,
        transactionId: charge.transactionId,
        paymentMethod: charge.paymentMethod,
        paymentStatus: 'pending',
        updatedAt: new Date().toISOString(),
      });

      if (idempotencyKey) {
        idempotencyCache.set(idempotencyKey, {
          expiresAt: Date.now() + 15 * 60 * 1000,
          payload: responsePayload,
        });
      }

      res.status(201).json(responsePayload);
    } catch (error) {
      const errCode = (error as { code?: string })?.code;
      if (errCode === 'PIX_PROVIDER_NOT_CONFIGURED') {
        res.status(503).json({
          error: 'PIX_PROVIDER_NOT_CONFIGURED',
          message: 'Configure ASAAS_API_KEY, PIX_KEY or STRIPE_SECRET_KEY in server environment secrets.',
        });
        return;
      }
      console.error('Pix creation error:', redactPii(error instanceof Error ? error.message : String(error)));
      res.status(500).json({ error: 'PIX_CREATION_FAILED' });
    }
  });

  app.get('/api/v1/donations/:id/status', async (req: Request, res: Response) => {
    const id = req.params.id;
    if (!isValidDocId(id)) {
      res.status(400).json({ error: 'INVALID_DONATION_ID' });
      return;
    }

    const record = donationRecords.get(id);
    if (!record) {
      res.status(404).json({ error: 'DONATION_NOT_FOUND' });
      return;
    }

    if (record.paymentMethod === 'asaas_pix' && record.paymentStatus === 'pending' && process.env.ASAAS_API_KEY) {
      try {
        const nextStatus = await getAsaasPaymentStatus(record.transactionId);
        if (nextStatus !== record.paymentStatus) {
          record.paymentStatus = nextStatus;
          record.updatedAt = new Date().toISOString();
        }
      } catch {
        // Keep last verified state without exposing error internals
      }
    } else if (record.paymentMethod === 'stripe_pix' && record.paymentStatus === 'pending' && process.env.STRIPE_SECRET_KEY) {
      try {
        const stripe = new Stripe(process.env.STRIPE_SECRET_KEY.trim());
        const intent = await stripe.paymentIntents.retrieve(record.transactionId);
        if (intent.status === 'succeeded') {
          record.paymentStatus = 'succeeded';
          record.updatedAt = new Date().toISOString();
        } else if (intent.status === 'canceled') {
          record.paymentStatus = 'expired';
          record.updatedAt = new Date().toISOString();
        }
      } catch {
        // Keep last verified state without exposing error internals
      }
    }

    res.json(record);
  });

  // Recebe notificações de cobrança Pix do Asaas verificando o cabeçalho asaas-access-token
  app.post('/api/v1/webhooks/asaas', (req: Request, res: Response) => {
    const expectedToken = process.env.ASAAS_WEBHOOK_TOKEN?.trim();
    if (!expectedToken) {
      res.status(503).json({ error: 'ASAAS_WEBHOOK_NOT_CONFIGURED' });
      return;
    }

    const receivedToken = req.header('asaas-access-token');
    if (!verifyAsaasWebhookToken(receivedToken)) {
      res.status(401).json({ error: 'INVALID_ASAAS_WEBHOOK_TOKEN' });
      return;
    }

    const body = req.body as {
      id?: unknown;
      event?: unknown;
      payment?: {
        id?: unknown;
        status?: unknown;
        externalReference?: unknown;
      };
    };

    const eventName = typeof body.event === 'string' ? body.event : '';
    const paymentId = typeof body.payment?.id === 'string' ? body.payment.id : '';
    const eventKey = typeof body.id === 'string' ? body.id : `${eventName}:${paymentId}`;

    if (eventKey && processedWebhookEvents.has(eventKey)) {
      res.json({ received: true, deduplicated: true });
      return;
    }
    if (eventKey) {
      processedWebhookEvents.add(eventKey);
    }

    const externalRef =
      typeof body.payment?.externalReference === 'string' ? body.payment.externalReference : '';
    const matchedRecord =
      (externalRef && donationRecords.get(externalRef)) ||
      Array.from(donationRecords.values()).find((r) => r.transactionId === paymentId);

    if (matchedRecord) {
      const paymentStatus = typeof body.payment?.status === 'string' ? body.payment.status : '';
      const mapped = mapAsaasPaymentStatus(paymentStatus);
      if (mapped !== 'pending') {
        matchedRecord.paymentStatus = mapped;
        matchedRecord.updatedAt = new Date().toISOString();
      } else if (eventName === 'PAYMENT_RECEIVED' || eventName === 'PAYMENT_CONFIRMED') {
        matchedRecord.paymentStatus = 'succeeded';
        matchedRecord.updatedAt = new Date().toISOString();
      } else if (eventName === 'PAYMENT_OVERDUE' || eventName === 'PAYMENT_DELETED') {
        matchedRecord.paymentStatus = 'expired';
        matchedRecord.updatedAt = new Date().toISOString();
      }
    }

    res.json({ received: true });
  });

  // Recebe notificações do Stripe e confirma o pagamento apenas após validar a assinatura
  app.post('/api/v1/webhooks/stripe', async (req: Request, res: Response) => {
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
    const stripeSecret = process.env.STRIPE_SECRET_KEY?.trim();
    const signature = req.header('Stripe-Signature');
    const rawBody = (req as RequestWithRawBody).rawBody;

    if (!webhookSecret || !stripeSecret) {
      res.status(503).json({ error: 'STRIPE_WEBHOOK_NOT_CONFIGURED' });
      return;
    }

    if (!signature || !rawBody) {
      res.status(400).json({ error: 'MISSING_STRIPE_SIGNATURE' });
      return;
    }

    try {
      const stripe = new Stripe(stripeSecret);
      const event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);

      if (processedWebhookEvents.has(event.id)) {
        res.json({ received: true, deduplicated: true });
        return;
      }
      processedWebhookEvents.add(event.id);

      const paymentIntent = event.data.object as Stripe.PaymentIntent;
      const donationId = paymentIntent.metadata?.donationId;
      if (donationId && donationRecords.has(donationId)) {
        const current = donationRecords.get(donationId)!;
        if (event.type === 'payment_intent.succeeded') {
          current.paymentStatus = 'succeeded';
          current.updatedAt = new Date().toISOString();
        } else if (event.type === 'payment_intent.payment_failed') {
          current.paymentStatus = 'failed';
          current.updatedAt = new Date().toISOString();
        } else if (event.type === 'payment_intent.canceled') {
          current.paymentStatus = 'expired';
          current.updatedAt = new Date().toISOString();
        }
      }

      res.json({ received: true });
    } catch (error) {
      console.error('Stripe webhook verification failed:', redactPii(String(error)));
      res.status(400).json({ error: 'INVALID_STRIPE_SIGNATURE' });
    }
  });

  app.post('/api/v1/contact', mutationLimiter, (req: Request, res: Response) => {
    const body = req.body as {
      name?: unknown;
      phone?: unknown;
      email?: unknown;
      category?: unknown;
      message?: unknown;
      consent?: unknown;
    };

    const name = typeof body.name === 'string' ? sanitizeText(body.name, 120) : '';
    const phone = typeof body.phone === 'string' ? sanitizeText(body.phone, 30) : '';
    const email = typeof body.email === 'string' ? sanitizeText(body.email, 160) : '';
    const category = typeof body.category === 'string' ? body.category : '';
    const message = typeof body.message === 'string' ? sanitizeMultilineText(body.message, 2000) : '';
    const consent = body.consent === true;

    const errors: Record<string, string> = {};
    if (name.length < 2) errors.name = 'INVALID_NAME';
    if (!isValidBrPhone(phone)) errors.phone = 'INVALID_PHONE';
    if (email && !isValidEmail(email)) errors.email = 'INVALID_EMAIL';
    if (!['alimentos', 'voluntariado', 'duvidas'].includes(category)) errors.category = 'INVALID_CATEGORY';
    if (message.length < 5) errors.message = 'INVALID_MESSAGE';
    if (!consent) errors.consent = 'CONSENT_REQUIRED';

    if (Object.keys(errors).length > 0) {
      res.status(422).json({ error: 'VALIDATION_ERROR', fields: errors });
      return;
    }

    const id = `msg_${crypto.randomUUID().replace(/-/g, '')}`;
    res.status(200).json({
      id,
      name,
      phone,
      ...(email ? { email } : {}),
      category,
      message,
      consent: true,
      status: 'new',
    });
  });

  // Valida assinatura do token Firebase ID no servidor antes de liberar o painel administrativo
  app.post('/api/v1/admin/verify', async (req: Request, res: Response) => {
    const authHeader = req.header('Authorization') || '';
    const match = authHeader.match(/^Bearer\s+(.+)$/i);
    if (!match) {
      res.status(401).json({ error: 'MISSING_AUTH_TOKEN' });
      return;
    }

    try {
      const verifiedUser = await verifyFirebaseIdToken(match[1].trim());
      const allowlist = getAuthorizedAdminEmails();
      const isAllowlisted = allowlist.has(verifiedUser.email);

      res.json({
        verified: true,
        uid: verifiedUser.uid,
        email: verifiedUser.email,
        isAllowlistedAdmin: isAllowlisted,
      });
    } catch (error) {
      res.status(401).json({
        error: 'INVALID_AUTH_TOKEN',
        reason: error instanceof Error ? error.message : 'UNAUTHORIZED',
      });
    }
  });

  return app;
}

// Inicializa servidor HTTP único na porta 3000 integrando API Express e Vite em modo desenvolvimento
async function startServer() {
  const app = createApiApp();
  const httpServer = http.createServer(app);
  const PORT = 3000;

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Not found');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`ONG CAINE server listening on port ${PORT}`);
  });
}

const isDirectExecution = process.argv[1]?.endsWith('server.ts');
if (isDirectExecution && process.env.NODE_ENV !== 'test') {
  startServer().catch((err) => {
    console.error('Failed to start server:', redactPii(String(err)));
    process.exit(1);
  });
}
