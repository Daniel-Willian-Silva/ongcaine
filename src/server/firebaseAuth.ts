import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import bundledFirebaseConfig from '../../firebase-applet-config.json';

interface CertCache {
  certs: Record<string, string>;
  expiresAt: number;
}

let certCache: CertCache | null = null;

function getFirebaseProjectId(): string {
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (fs.existsSync(configPath)) {
      const parsed = JSON.parse(fs.readFileSync(configPath, 'utf-8')) as { projectId?: string };
      if (parsed.projectId && parsed.projectId !== 'remixed-project-id') {
        return parsed.projectId;
      }
    }
  } catch {
    // Ignore read error
  }
  if (bundledFirebaseConfig?.projectId && bundledFirebaseConfig.projectId !== 'remixed-project-id') {
    return bundledFirebaseConfig.projectId;
  }
  return process.env.FIREBASE_PROJECT_ID?.trim() || '';
}

// Busca e armazena em cache os certificados públicos x509 do Google para validar JWTs do Firebase
async function fetchGooglePublicCerts(): Promise<Record<string, string>> {
  const now = Date.now();
  if (certCache && certCache.expiresAt > now) {
    return certCache.certs;
  }

  const response = await fetch(
    'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com',
  );
  if (!response.ok) {
    throw new Error('FAILED_TO_FETCH_FIREBASE_CERTS');
  }

  const certs = (await response.json()) as Record<string, string>;
  const cacheControl = response.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/);
  const maxAgeMs = maxAgeMatch ? Number(maxAgeMatch[1]) * 1000 : 3600 * 1000;

  certCache = {
    certs,
    expiresAt: now + maxAgeMs,
  };
  return certs;
}

function decodeBase64Url(input: string): Buffer {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64');
}

export interface VerifiedFirebaseUser {
  uid: string;
  email: string;
  emailVerified: boolean;
  name?: string;
}

// Retorna o conjunto de e-mails autorizados pela equipe administrativa da ONG CAINE
export function getAuthorizedAdminEmails(): Set<string> {
  const emails = new Set<string>([
    'danielwilliandasilva@gmail.com',
    'g.caricchio.si@gmail.com',
  ]);
  if (process.env.ADMIN_EMAILS) {
    for (const email of process.env.ADMIN_EMAILS.split(',')) {
      const cleaned = email.trim().toLowerCase();
      if (cleaned) emails.add(cleaned);
    }
  }
  return emails;
}

// Verifica assinatura RS256, expiração, audiência, emissor e e-mail confirmado do Firebase ID Token
export async function verifyFirebaseIdToken(idToken: string): Promise<VerifiedFirebaseUser> {
  const projectId = getFirebaseProjectId();
  if (!projectId) {
    throw new Error('FIREBASE_PROJECT_NOT_CONFIGURED');
  }

  const parts = idToken.split('.');
  if (parts.length !== 3) {
    throw new Error('INVALID_TOKEN_FORMAT');
  }

  const [headerB64, payloadB64, signatureB64] = parts;
  const header = JSON.parse(decodeBase64Url(headerB64).toString('utf-8')) as {
    alg?: string;
    kid?: string;
  };
  const payload = JSON.parse(decodeBase64Url(payloadB64).toString('utf-8')) as {
    aud?: string;
    iss?: string;
    sub?: string;
    exp?: number;
    iat?: number;
    email?: string;
    email_verified?: boolean;
    name?: string;
  };

  if (header.alg !== 'RS256' || !header.kid) {
    throw new Error('INVALID_TOKEN_HEADER');
  }

  const certs = await fetchGooglePublicCerts();
  const cert = certs[header.kid];
  if (!cert) {
    throw new Error('UNKNOWN_TOKEN_KEY_ID');
  }

  const verifier = crypto.createVerify('RSA-SHA256');
  verifier.update(`${headerB64}.${payloadB64}`);
  verifier.end();

  const signatureValid = verifier.verify(cert, decodeBase64Url(signatureB64));
  if (!signatureValid) {
    throw new Error('INVALID_TOKEN_SIGNATURE');
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (!payload.exp || payload.exp <= nowSec) {
    throw new Error('TOKEN_EXPIRED');
  }
  if (payload.aud !== projectId) {
    throw new Error('INVALID_TOKEN_AUDIENCE');
  }
  if (payload.iss !== `https://securetoken.google.com/${projectId}`) {
    throw new Error('INVALID_TOKEN_ISSUER');
  }
  if (!payload.sub || !payload.email || payload.email_verified !== true) {
    throw new Error('EMAIL_NOT_VERIFIED');
  }

  return {
    uid: payload.sub,
    email: payload.email.toLowerCase(),
    emailVerified: payload.email_verified,
    name: payload.name,
  };
}
