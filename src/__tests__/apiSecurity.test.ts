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

      const idemKey = 'test-idem-key-12345';
      const firstRes = await fetch(`${baseUrl}/api/v1/donations/pix`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': idemKey,
        },
        body: JSON.stringify({ amountCents: 5000, cpf: '52998224725' }),
      });
      expect(firstRes.status).toBe(201);
      const firstData = (await firstRes.json()) as {
        donationId: string;
        paymentStatus: string;
        cpfMasked: string;
        brCode: string;
      };
      expect(firstData.paymentStatus).toBe('pending');
      expect(firstData.cpfMasked).toBe('***.982.247-**');
      expect(firstData.brCode).toContain('BR.GOV.BCB.PIX');

      const secondRes = await fetch(`${baseUrl}/api/v1/donations/pix`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': idemKey,
        },
        body: JSON.stringify({ amountCents: 5000, cpf: '52998224725' }),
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
});
