import { AlertCircle, Check, CheckCircle2, Copy, KeyRound, Loader2, QrCode } from 'lucide-react';
import { useEffect, useState } from 'react';
import { usePreferences } from '../context/PreferencesContext';
import { TRANSLATIONS } from '../i18n/translations';
import {
  ApiError,
  createPixChargeApi,
  fetchOrgInfo,
  fetchPixStatusApi,
  type PixChargeResponse,
} from '../services/api';
import { createPendingDonationRecord } from '../services/firestoreData';
import {
  formatBrlFromCents,
  formatCpfInput,
  isValidCpfDigits,
  MAX_DONATION_CENTS,
  MIN_DONATION_CENTS,
  normalizeDigits,
} from '../shared/validation';

const PRESET_CENTS = [500, 2000, 5000];

/**
 * Componente de doação exclusivamente via Pix (BRL).
 * Valida valor mínimo (R$ 5,00) e CPF, solicita cobrança ao servidor (/api/v1/donations/pix),
 * registra a intenção pendente no Firestore e exibe QR Code ou chave de pagamento.
 */
export function PixDonationCard() {
  const { language } = usePreferences();
  const t = TRANSLATIONS[language];

  const [selectedPreset, setSelectedPreset] = useState<number | 'custom'>(2000);
  const [customAmountInput, setCustomAmountInput] = useState('');
  const [paymentMode, setPaymentMode] = useState<'qr' | 'key'>('qr');
  const [cpfInput, setCpfInput] = useState('');
  const [donorName, setDonorName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [unconfiguredNotice, setUnconfiguredNotice] = useState(false);
  const [charge, setCharge] = useState<PixChargeResponse | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedDirectKey, setCopiedDirectKey] = useState(false);
  const [pixConfigured, setPixConfigured] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    fetchOrgInfo()
      .then((info) => {
        if (active) setPixConfigured(info.pixConfigured);
      })
      .catch(() => {
        if (active) setPixConfigured(null);
      });
    return () => {
      active = false;
    };
  }, []);

  // Consulta periódica de confirmação quando a cobrança usa Asaas ou Stripe Pix
  useEffect(() => {
    if (
      !charge ||
      (charge.paymentMethod !== 'asaas_pix' && charge.paymentMethod !== 'stripe_pix') ||
      charge.paymentStatus !== 'pending'
    ) {
      return;
    }
    const interval = window.setInterval(async () => {
      try {
        const statusRes = await fetchPixStatusApi(charge.donationId);
        if (statusRes.paymentStatus !== charge.paymentStatus) {
          setCharge((prev) =>
            prev ? { ...prev, paymentStatus: statusRes.paymentStatus } : null,
          );
        }
      } catch {
        // Keep polling quietly
      }
    }, 5000);

    return () => window.clearInterval(interval);
  }, [charge]);

  const resolveAmountCents = (): number => {
    if (selectedPreset !== 'custom') return selectedPreset;
    const normalized = customAmountInput.replace(/[^\d.,]/g, '').replace(',', '.');
    const parsed = Number.parseFloat(normalized);
    if (!Number.isFinite(parsed)) return NaN;
    return Math.round(parsed * 100);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setUnconfiguredNotice(false);

    const amountCents = resolveAmountCents();
    if (!Number.isInteger(amountCents) || amountCents < MIN_DONATION_CENTS || amountCents > MAX_DONATION_CENTS) {
      setErrorMessage(t.pix.errors.invalidAmount);
      return;
    }

    const cpfDigits = normalizeDigits(cpfInput);
    if (!isValidCpfDigits(cpfDigits)) {
      setErrorMessage(t.pix.errors.invalidCpf);
      return;
    }

    setSubmitting(true);
    try {
      const idempotencyKey =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

      const created = await createPixChargeApi({
        amountCents,
        cpf: cpfDigits,
        donorName: donorName.trim() || undefined,
        idempotencyKey,
      });

      await createPendingDonationRecord({
        donationId: created.donationId,
        donorName: created.donorName,
        cpfMasked: created.cpfMasked,
        cpfHash: created.cpfHash,
        amountCents: created.amountCents,
        paymentMethod: created.paymentMethod,
        transactionId: created.transactionId,
        brCode: created.brCode,
      });

      setCharge(created);
    } catch (err) {
      if (err instanceof ApiError && err.code === 'PIX_PROVIDER_NOT_CONFIGURED') {
        setUnconfiguredNotice(true);
      } else if (err instanceof ApiError && err.code === 'INVALID_CPF') {
        setErrorMessage(t.pix.errors.invalidCpf);
      } else if (err instanceof ApiError && err.code === 'INVALID_AMOUNT') {
        setErrorMessage(t.pix.errors.invalidAmount);
      } else {
        setErrorMessage(t.pix.errors.generic);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const copyText = async (value: string, onSuccess: () => void) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = value;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      onSuccess();
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 border-2 border-blue-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs">
      <div className="h-2 w-full caine-puzzle-ribbon" aria-hidden="true" />
      <div className="p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h3 className="font-display text-2xl font-semibold text-slate-950 dark:text-white">
              {t.pix.title}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{t.pix.subtitle}</p>
          </div>
          <div
            className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            {paymentMode === 'key' ? <KeyRound className="w-5 h-5" /> : <QrCode className="w-5 h-5" />}
          </div>
        </div>

        {pixConfigured === false && !charge && (
          <div
            role="status"
            className="mb-6 rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 p-4 text-sm text-amber-950 dark:text-amber-100"
          >
            <p className="font-semibold">{t.pix.unconfiguredTitle}</p>
            <p className="mt-1">{t.pix.unconfiguredBody}</p>
          </div>
        )}

        {!charge ? (
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <fieldset>
              <legend className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2.5">
                {t.pix.selectAmount}
              </legend>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {PRESET_CENTS.map((cents) => {
                  const active = selectedPreset === cents;
                  return (
                    <button
                      key={cents}
                      type="button"
                      onClick={() => setSelectedPreset(cents)}
                      aria-pressed={active}
                      className={`min-h-[44px] px-3 py-2.5 rounded-lg border text-sm font-semibold font-mono-tabular transition-colors ${
                        active
                          ? 'bg-blue-700 text-white border-blue-700'
                          : 'bg-slate-50 dark:bg-slate-800/70 text-slate-900 dark:text-slate-100 border-slate-300 dark:border-slate-700 hover:border-blue-600'
                      }`}
                    >
                      {formatBrlFromCents(cents, language)}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setSelectedPreset('custom')}
                  aria-pressed={selectedPreset === 'custom'}
                  className={`min-h-[44px] px-3 py-2.5 rounded-lg border text-sm font-semibold transition-colors ${
                    selectedPreset === 'custom'
                      ? 'bg-blue-700 text-white border-blue-700'
                      : 'bg-slate-50 dark:bg-slate-800/70 text-slate-900 dark:text-slate-100 border-slate-300 dark:border-slate-700 hover:border-blue-600'
                  }`}
                >
                  {t.pix.otherAmount}
                </button>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                {t.pix.minAmountHint}
              </p>
            </fieldset>

            {selectedPreset === 'custom' && (
              <div>
                <label
                  htmlFor="pix-custom-amount"
                  className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
                >
                  {t.pix.otherAmount} (BRL)
                </label>
                <input
                  id="pix-custom-amount"
                  name="customAmount"
                  type="text"
                  inputMode="decimal"
                  spellCheck={false}
                  value={customAmountInput}
                  onChange={(e) => setCustomAmountInput(e.target.value)}
                  placeholder={`${t.pix.customPlaceholder}…`}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-mono-tabular"
                />
              </div>
            )}

            <fieldset>
              <legend className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2">
                {t.pix.modeLabel}
              </legend>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setPaymentMode('qr')}
                  aria-pressed={paymentMode === 'qr'}
                  className={`min-h-[44px] px-3 py-2 rounded-lg border text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
                    paymentMode === 'qr'
                      ? 'bg-blue-700 text-white border-blue-700'
                      : 'bg-slate-50 dark:bg-slate-800/70 text-slate-900 dark:text-slate-100 border-slate-300 dark:border-slate-700 hover:border-blue-600'
                  }`}
                >
                  <QrCode className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t.pix.modeQr}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMode('key')}
                  aria-pressed={paymentMode === 'key'}
                  className={`min-h-[44px] px-3 py-2 rounded-lg border text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
                    paymentMode === 'key'
                      ? 'bg-blue-700 text-white border-blue-700'
                      : 'bg-slate-50 dark:bg-slate-800/70 text-slate-900 dark:text-slate-100 border-slate-300 dark:border-slate-700 hover:border-blue-600'
                  }`}
                >
                  <KeyRound className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{t.pix.modeKey}</span>
                </button>
              </div>
            </fieldset>

            <div>
              <label
                htmlFor="pix-cpf"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
              >
                {t.pix.cpfLabel} *
              </label>
              <input
                id="pix-cpf"
                name="cpf"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                spellCheck={false}
                maxLength={14}
                value={cpfInput}
                onChange={(e) => setCpfInput(formatCpfInput(e.target.value))}
                placeholder="000.000.000-00…"
                aria-describedby="pix-cpf-hint"
                required
                className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-mono-tabular"
              />
              <p id="pix-cpf-hint" className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {t.pix.cpfHint}
              </p>
            </div>

            <div>
              <label
                htmlFor="pix-donor-name"
                className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
              >
                {t.pix.donorNameLabel}
              </label>
              <input
                id="pix-donor-name"
                name="donorName"
                type="text"
                autoComplete="name"
                maxLength={120}
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
                placeholder={`${t.pix.donorNamePlaceholder}…`}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/50 p-3.5 text-sm text-red-900 dark:text-red-200"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
            )}

            {unconfiguredNotice && (
              <div
                role="alert"
                className="rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/50 p-4 text-sm text-amber-950 dark:text-amber-100"
              >
                <p className="font-semibold">{t.pix.unconfiguredTitle}</p>
                <p className="mt-1">{t.pix.unconfiguredBody}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors duration-150"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              <span>
                {submitting
                  ? t.pix.generating
                  : paymentMode === 'key'
                    ? t.pix.submitKeyButton
                    : t.pix.submitButton}
              </span>
            </button>
          </form>
        ) : (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setPaymentMode('qr')}
                aria-pressed={paymentMode === 'qr'}
                className={`min-h-[40px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
                  paymentMode === 'qr'
                    ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <QrCode className="w-4 h-4" aria-hidden="true" />
                <span>{t.pix.modeQr}</span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMode('key')}
                aria-pressed={paymentMode === 'key'}
                className={`min-h-[40px] px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
                  paymentMode === 'key'
                    ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 shadow-xs'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <KeyRound className="w-4 h-4" aria-hidden="true" />
                <span>{t.pix.modeKey}</span>
              </button>
            </div>

            {paymentMode === 'qr' ? (
              <div className="flex flex-col sm:flex-row items-center gap-6 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <img
                  src={charge.qrCodeDataUrl}
                  alt={t.pix.qrTitle}
                  width={176}
                  height={176}
                  referrerPolicy="no-referrer"
                  className="w-44 h-44 rounded-xl bg-white p-2 border border-slate-200 shrink-0"
                />
                <div className="space-y-2 text-center sm:text-left">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {t.pix.qrTitle}
                  </p>
                  <p className="text-2xl font-bold font-mono-tabular text-slate-900 dark:text-white">
                    {formatBrlFromCents(charge.amountCents, language)}
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 font-mono-tabular">
                    ID: {charge.transactionId}
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {t.pix.keyTitle}
                  </p>
                  <p className="text-xl font-bold font-mono-tabular text-slate-900 dark:text-white">
                    {formatBrlFromCents(charge.amountCents, language)}
                  </p>
                </div>
                {charge.pixKey && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {t.pix.directKeyLabel}
                    </p>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        readOnly
                        aria-label={t.pix.directKeyLabel}
                        value={charge.pixKey}
                        className="flex-1 min-h-[42px] px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm font-mono-tabular text-slate-900 dark:text-slate-100"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          copyText(charge.pixKey!, () => {
                            setCopiedDirectKey(true);
                            window.setTimeout(() => setCopiedDirectKey(false), 3000);
                          })
                        }
                        className="min-h-[42px] px-4 py-2 rounded-lg bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0"
                      >
                        {copiedDirectKey ? (
                          <>
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t.pix.copiedKey}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t.pix.copyKeyButton}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
                <p className="text-xs text-slate-600 dark:text-slate-300 font-mono-tabular">
                  ID: {charge.transactionId}
                </p>
              </div>
            )}

            <div>
              <label
                htmlFor="pix-brcode-output"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Pix Copia e Cola
              </label>
              <textarea
                id="pix-brcode-output"
                readOnly
                rows={3}
                value={charge.brCode}
                className="w-full p-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-mono-tabular text-slate-800 dark:text-slate-200"
              />
              <button
                type="button"
                onClick={() =>
                  copyText(charge.brCode, () => {
                    setCopiedCode(true);
                    window.setTimeout(() => setCopiedCode(false), 3000);
                  })
                }
                className="mt-2.5 w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold transition-colors"
              >
                {copiedCode ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>{t.pix.copied}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    <span>{t.pix.copyButton}</span>
                  </>
                )}
              </button>
            </div>

            <div
              role="status"
              aria-live="polite"
              className={`rounded-xl border p-4 text-sm flex items-start gap-2.5 ${
                charge.paymentStatus === 'succeeded'
                  ? 'border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100'
                  : 'border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 text-blue-950 dark:text-blue-100'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
              <span>
                {charge.paymentStatus === 'succeeded'
                  ? t.pix.statusSucceeded
                  : charge.paymentStatus === 'failed'
                    ? t.pix.statusFailed
                    : charge.paymentStatus === 'expired'
                      ? t.pix.statusExpired
                      : charge.paymentMethod === 'asaas_pix' || charge.paymentMethod === 'stripe_pix'
                        ? t.pix.statusPendingStripe
                        : t.pix.statusPendingStatic}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                setCharge(null);
                setCopiedCode(false);
                setCopiedDirectKey(false);
              }}
              className="w-full min-h-[42px] px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {t.pix.newDonation}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

