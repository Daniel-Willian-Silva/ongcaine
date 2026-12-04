/**
 * Utilitários compartilhados de validação, máscara/cálculo de CPF (módulo 11)
 * e higienização de entradas usados tanto no front-end quanto no back-end.
 */

export const MAX_DONATION_CENTS = 10_000_000; // Limite máximo: R$ 100.000,00
export const MIN_DONATION_CENTS = 100; // Limite mínimo: R$ 1,00

export function normalizeDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export function formatCpfInput(value: string): string {
  const digits = normalizeDigits(value).slice(0, 11);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  if (digits.length <= 9) return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9, 11)}`;
}

// Valida CPF brasileiro verificando tamanho, sequências repetidas e dígitos verificadores (módulo 11)
export function isValidCpfDigits(input: string): boolean {
  const digits = normalizeDigits(input);
  if (digits.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(digits)) return false;

  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += Number(digits[i]) * (10 - i);
  }
  let remainder = (sum * 10) % 11;
  if (remainder === 10) remainder = 0;
  if (remainder !== Number(digits[9])) return false;

  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += Number(digits[i]) * (11 - i);
  }
  remainder = (sum * 10) % 11;
  if (remainder === 10) remainder = 0;
  return remainder === Number(digits[10]);
}

// Mascara o CPF para exibição restrita no painel administrativo sem expor o número completo
export function maskCpf(input: string): string {
  const digits = normalizeDigits(input);
  if (digits.length !== 11) return '***.***.***-**';
  return `***.${digits.slice(3, 6)}.${digits.slice(6, 9)}-**`;
}

export function formatPhoneInput(value: string): string {
  const digits = normalizeDigits(value).slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function isValidBrPhone(input: string): boolean {
  const digits = normalizeDigits(input);
  return digits.length >= 10 && digits.length <= 11;
}

export function isValidEmail(input: string): boolean {
  const trimmed = input.trim();
  if (!trimmed) return true; // optional where specified
  if (trimmed.length > 160) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

// Remove caracteres de controle e limita comprimento de textos simples
export function sanitizeText(value: string, maxLength: number): string {
  return value
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);
}

// Preserva quebras de linha em mensagens longas removendo caracteres de controle inseguros
export function sanitizeMultilineText(value: string, maxLength: number): string {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

// Aceita apenas caminhos locais seguros (/assets/) ou URLs HTTP/HTTPS válidas
export function isSafeMediaUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return true;
  if (trimmed.startsWith('/assets/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isValidDocId(id: string): boolean {
  return typeof id === 'string' && id.length >= 1 && id.length <= 128 && /^[a-zA-Z0-9_-]+$/.test(id);
}

export function formatBrlFromCents(cents: number, locale = 'pt-BR'): string {
  const amount = (Number.isFinite(cents) ? cents : 0) / 100;
  return new Intl.NumberFormat(locale === 'en' ? 'en-US' : locale === 'es' ? 'es-ES' : 'pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(amount);
}
