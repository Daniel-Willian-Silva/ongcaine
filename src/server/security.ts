import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';

// Segredo efêmero caso PII_HASH_SALT não esteja definido nas variáveis de ambiente
const runtimeSalt = process.env.PII_HASH_SALT?.trim() || crypto.randomBytes(32).toString('hex');

// Gera hash HMAC-SHA256 irreversível para deduplicação sem expor CPF bruto
export function hashPii(value: string): string {
  return crypto.createHmac('sha256', runtimeSalt).update(value).digest('hex');
}

// Remove CPFs, e-mails, chaves secretas e tokens Bearer antes de registrar logs
export function redactPii(text: string): string {
  return text
    .replace(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, '[CPF_REDACTED]')
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g, '[EMAIL_REDACTED]')
    .replace(/(sk|pk|whsec|rk)_[a-zA-Z0-9_]{8,}/g, '[SECRET_REDACTED]')
    .replace(/Bearer\s+[A-Za-z0-9\-._~+/]+=*/gi, 'Bearer [TOKEN_REDACTED]');
}

// Aplica cabeçalhos HTTP de proteção contra MIME sniffing, vazamento de origem e recursos sensíveis
export function securityHeadersMiddleware(_req: Request, res: Response, next: NextFunction): void {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  res.setHeader('X-XSS-Protection', '0');
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
}

export function buildAllowedOrigins(): Set<string> {
  const origins = new Set<string>([
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'https://ongcaine.vercel.app',
    'https://ongcaine-nu.vercel.app',
  ]);
  if (process.env.VERCEL_URL) {
    origins.add(`https://${process.env.VERCEL_URL.trim()}`);
  }
  if (process.env.APP_URL) {
    try {
      origins.add(new URL(process.env.APP_URL).origin);
    } catch {
      // Ignore malformed APP_URL
    }
  }
  if (process.env.ALLOWED_ORIGINS) {
    for (const entry of process.env.ALLOWED_ORIGINS.split(',')) {
      const cleaned = entry.trim();
      if (cleaned) {
        try {
          origins.add(new URL(cleaned).origin);
        } catch {
          // Ignore malformed origin
        }
      }
    }
  }
  return origins;
}

// Restringe requisições CORS às origens oficiais configuradas no servidor
export function corsMiddleware(req: Request, res: Response, next: NextFunction): void {
  const origin = req.headers.origin;
  if (!origin) {
    next();
    return;
  }

  const allowed = buildAllowedOrigins();
  const hostHeader = req.headers['x-forwarded-host'] || req.headers.host;
  let sameHost = false;
  if (typeof hostHeader === 'string') {
    try {
      const parsedOrigin = new URL(origin);
      sameHost = parsedOrigin.host === hostHeader.split(',')[0].trim();
    } catch {
      sameHost = false;
    }
  }

  if (allowed.has(origin) || sameHost) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, Idempotency-Key');
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
    return;
  }

  if (req.path.startsWith('/api/')) {
    res.status(403).json({ error: 'ORIGIN_NOT_ALLOWED' });
    return;
  }
  next();
}

interface RateBucket {
  count: number;
  resetAt: number;
}

// Limitador de taxa por IP e rota para conter abusos e envios automatizados
export function createRateLimiter(options: { windowMs: number; maxRequests: number }) {
  const buckets = new Map<string, RateBucket>();

  return (req: Request, res: Response, next: NextFunction): void => {
    const key = `${req.ip || 'unknown'}:${req.baseUrl || req.path}`;
    const now = Date.now();
    const existing = buckets.get(key);

    if (!existing || existing.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + options.windowMs });
      res.setHeader('X-RateLimit-Limit', String(options.maxRequests));
      res.setHeader('X-RateLimit-Remaining', String(options.maxRequests - 1));
      next();
      return;
    }

    if (existing.count >= options.maxRequests) {
      const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      res.status(429).json({
        error: 'RATE_LIMIT_EXCEEDED',
        retryAfterSec,
      });
      return;
    }

    existing.count += 1;
    res.setHeader('X-RateLimit-Limit', String(options.maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, options.maxRequests - existing.count)));
    next();
  };
}
