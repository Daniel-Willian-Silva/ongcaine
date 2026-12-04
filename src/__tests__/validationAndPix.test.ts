// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { buildStaticPixBrCode, computeCrc16Ccitt } from '../server/pix';
import { redactPii } from '../server/security';
import {
  formatCpfInput,
  isSafeMediaUrl,
  isValidCpfDigits,
  maskCpf,
} from '../shared/validation';

describe('CPF validation, LGPD masking, and PII redaction', () => {
  it('validates real MOD-11 CPFs and rejects invalid or repeated-digit CPFs', () => {
    expect(isValidCpfDigits('52998224725')).toBe(true);
    expect(isValidCpfDigits('529.982.247-25')).toBe(true);
    expect(isValidCpfDigits('11111111111')).toBe(false);
    expect(isValidCpfDigits('52998224720')).toBe(false);
    expect(isValidCpfDigits('12345')).toBe(false);
  });

  it('formats progressive CPF mask up to 11 digits and hides sensitive segments', () => {
    expect(formatCpfInput('52998224725999')).toBe('529.982.247-25');
    expect(maskCpf('52998224725')).toBe('***.982.247-**');
  });

  it('redacts CPF, email, tokens, and Stripe secrets from log strings', () => {
    const raw = 'User 529.982.247-25 email test@example.com key sk_test_1234567890 Bearer abc.def.ghi';
    const redacted = redactPii(raw);
    expect(redacted).not.toContain('529.982.247-25');
    expect(redacted).not.toContain('test@example.com');
    expect(redacted).not.toContain('sk_test_1234567890');
    expect(redacted).not.toContain('abc.def.ghi');
  });

  it('blocks javascript: and data: media URLs while allowing safe https/local paths', () => {
    expect(isSafeMediaUrl('/assets/aistudio/logo.png')).toBe(true);
    expect(isSafeMediaUrl('https://ongcaine.vercel.app/img.png')).toBe(true);
    expect(isSafeMediaUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeMediaUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
  });
});

describe('BACEN Pix EMV BR Code builder', () => {
  it('builds a valid EMV payload ending with a verified CRC-16/CCITT checksum', () => {
    const code = buildStaticPixBrCode({
      pixKey: '81983223220',
      amountCents: 5000,
      txid: 'CAINE2026TEST',
    });

    expect(code).toContain('BR.GOV.BCB.PIX');
    expect(code).toContain('5303986');
    expect(code).toContain('540550.00');
    expect(code).toContain('5802BR');
    const bodyWithoutCrc = code.slice(0, -4);
    const crc = code.slice(-4);
    expect(crc).toBe(computeCrc16Ccitt(bodyWithoutCrc));
  });
});
