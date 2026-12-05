// @vitest-environment node
import type { Server } from 'node:http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApiApp } from '../../server';

let server: Server;
let baseUrl = '';

beforeAll(async () => {
  const app = createApiApp();
  await new Promise<void>((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      if (addr && typeof addr === 'object') {
        baseUrl = `http://127.0.0.1:${addr.port}`;
      }
      resolve();
    });
  });
});

afterAll(async () => {
  await new Promise<void>((resolve) => {
    server.close(() => resolve());
  });
});

describe('Express API security, validation, and Pix contracts', () => {
  it('serves health check and OWASP security headers', async () => {
    const res = await fetch(`${baseUrl}/api/v1/health`);
    expect(res.status).toBe(200);
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
    expect(res.headers.get('referrer-policy')).toBe('strict-origin-when-cross-origin');
    const data = (await res.json()) as { status: string };
    expect(data.status).toBe('ok');
  });

  it('rejects disallowed CORS origins on API routes', async () => {
    const res = await fetch(`${baseUrl}/api/v1/org/info`, {
      headers: { Origin: 'https://evil-attacker.example' },
    });
    expect(res.status).toBe(403);
  });

  it('enforces LGPD consent on contact form submissions', async () => {
    const badRes = await fetch(`${baseUrl}/api/v1/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Maria Silva',
        phone: '(81) 99999-1234',
        category: 'voluntariado',
        message: 'Gostaria de ajudar como voluntária.',
        consent: false,
      }),
    });
    expect(badRes.status).toBe(422);

    const okRes = await fetch(`${baseUrl}/api/v1/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Maria Silva',
        phone: '(81) 99999-1234',
        category: 'voluntariado',
        message: 'Gostaria de ajudar como voluntária.',
        consent: true,
      }),
    });
    expect(okRes.status).toBe(200);
    const data = (await okRes.json()) as { consent: boolean; status: string };
    expect(data.consent).toBe(true);
    expect(data.status).toBe('new');
  });

  it('validates CPF and supports idempotent static Pix creation when PIX_KEY is configured', async () => {
    const prevKey = process.env.PIX_KEY;
    process.env.PIX_KEY = '81983223220';

    try {
      const invalidCpfRes = await fetch(`${baseUrl}/api/v1/donations/pix`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amountCents: 5000, cpf: '11111111111' }),
      });
      expect(invalidCpfRes.status).toBe(422);

      const belowMinimumRes = await fetch(`${baseUrl}/api/v1/donations/pix`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amountCents: 499, cpf: '52998224725' }),
      });
      expect(belowMinimumRes.status).toBe(422);

      const idemKey = 'test-idem-key-12345';
      const firstRes = await fetch(`${baseUrl}/api/v1/donations/pix`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': idemKey,
        },
        body: JSON.stringify({ amountCents: 500, cpf: '52998224725' }),
      });
      expect(firstRes.status).toBe(201);
      const firstData = (await firstRes.json()) as {
        donationId: string;
        paymentStatus: string;
        cpfMasked: string;
        brCode: string;
        pixKey?: string;
        qrCodeDataUrl: string;
      };
      expect(firstData.paymentStatus).toBe('pending');
      expect(firstData.cpfMasked).toBe('***.982.247-**');
      expect(firstData.brCode).toContain('BR.GOV.BCB.PIX');
      expect(firstData.pixKey).toBe('81983223220');
      expect(firstData.qrCodeDataUrl).toContain('data:image/svg+xml');

      const secondRes = await fetch(`${baseUrl}/api/v1/donations/pix`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': idemKey,
        },
        body: JSON.stringify({ amountCents: 500, cpf: '52998224725' }),
      });
      expect(secondRes.status).toBe(200);
      const secondData = (await secondRes.json()) as { donationId: string };
      expect(secondData.donationId).toBe(firstData.donationId);
    } finally {
      if (prevKey === undefined) {
        delete process.env.PIX_KEY;
      } else {
        process.env.PIX_KEY = prevKey;
      }
    }
  });

  it('rejects unauthenticated admin verification and oversized payloads', async () => {
    const adminRes = await fetch(`${baseUrl}/api/v1/admin/verify`, { method: 'POST' });
    expect(adminRes.status).toBe(401);

    const hugeBody = JSON.stringify({ data: 'x'.repeat(70_000) });
    const hugeRes = await fetch(`${baseUrl}/api/v1/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: hugeBody,
    });
    expect(hugeRes.status).toBe(413);
  });

  it('verifies Asaas webhook token in constant time and handles unconfigured/invalid requests', async () => {
    const prevWebhookToken = process.env.ASAAS_WEBHOOK_TOKEN;
    delete process.env.ASAAS_WEBHOOK_TOKEN;

    try {
      const unconfiguredRes = await fetch(`${baseUrl}/api/v1/webhooks/asaas`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event: 'PAYMENT_RECEIVED' }),
      });
      expect(unconfiguredRes.status).toBe(503);

      process.env.ASAAS_WEBHOOK_TOKEN = 'asaas_secret_test_token_123';

      const badTokenRes = await fetch(`${baseUrl}/api/v1/webhooks/asaas`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'asaas-access-token': 'wrong_token',
        },
        body: JSON.stringify({ id: 'evt_bad', event: 'PAYMENT_RECEIVED' }),
      });
      expect(badTokenRes.status).toBe(401);

      const okRes = await fetch(`${baseUrl}/api/v1/webhooks/asaas`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'asaas-access-token': 'asaas_secret_test_token_123',
        },
        body: JSON.stringify({
          id: 'evt_asaas_1',
          event: 'PAYMENT_RECEIVED',
          payment: { id: 'pay_123', status: 'RECEIVED' },
        }),
      });
      expect(okRes.status).toBe(200);
      const okData = (await okRes.json()) as { received: boolean; deduplicated?: boolean };
      expect(okData.received).toBe(true);

      const dupRes = await fetch(`${baseUrl}/api/v1/webhooks/asaas`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'asaas-access-token': 'asaas_secret_test_token_123',
        },
        body: JSON.stringify({
          id: 'evt_asaas_1',
          event: 'PAYMENT_RECEIVED',
          payment: { id: 'pay_123', status: 'RECEIVED' },
        }),
      });
      expect(dupRes.status).toBe(200);
      const dupData = (await dupRes.json()) as { received: boolean; deduplicated?: boolean };
      expect(dupData.deduplicated).toBe(true);
    } finally {
      if (prevWebhookToken === undefined) {
        delete process.env.ASAAS_WEBHOOK_TOKEN;
      } else {
        process.env.ASAAS_WEBHOOK_TOKEN = prevWebhookToken;
      }
    }
  });
});

