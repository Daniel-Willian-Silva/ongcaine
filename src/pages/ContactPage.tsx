import { AlertCircle, CheckCircle2, ExternalLink, Loader2, MessageCircle } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { OFFICIAL_CHANNELS } from '../components/Footer';
import { PuzzlePieceIcon } from '../components/PuzzleArtwork';
import { usePreferences } from '../context/PreferencesContext';
import { useEditorialMotion } from '../hooks/useEditorialMotion';
import { TRANSLATIONS } from '../i18n/translations';
import { validateContactApi } from '../services/api';
import { createContactMessageRecord } from '../services/firestoreData';
import {
  formatPhoneInput,
  isValidBrPhone,
  isValidEmail,
} from '../shared/validation';

interface ContactPageProps {
  initialCategory?: string | null;
}

/**
 * Página de Contato, Voluntariado e Doação de Alimentos.
 * Segue diretrizes de formulários acessíveis (autocomplete, spellCheck, feedback inline e spinner).
 */
export function ContactPage({ initialCategory }: ContactPageProps) {
  const { language } = usePreferences();
  const t = TRANSLATIONS[language];
  const rootRef = useRef<HTMLDivElement>(null);

  useEditorialMotion(rootRef, language);

  const resolveInitialCategory = (): 'alimentos' | 'voluntariado' | 'duvidas' => {
    if (
      initialCategory === 'alimentos' ||
      initialCategory === 'voluntariado' ||
      initialCategory === 'duvidas'
    ) {
      return initialCategory;
    }
    return 'duvidas';
  };

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState<'alimentos' | 'voluntariado' | 'duvidas'>(
    resolveInitialCategory,
  );
  const [message, setMessage] = useState('');
  const [consent, setConsent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

  useEffect(() => {
    if (
      initialCategory === 'alimentos' ||
      initialCategory === 'voluntariado' ||
      initialCategory === 'duvidas'
    ) {
      setCategory(initialCategory);
    }
  }, [initialCategory]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitStatus('idle');

    const errors: Record<string, string> = {};
    if (name.trim().length < 2) errors.name = t.contact.validation.name;
    if (!isValidBrPhone(phone)) errors.phone = t.contact.validation.phone;
    if (email.trim() && !isValidEmail(email)) errors.email = t.contact.validation.email;
    if (message.trim().length < 5) errors.message = t.contact.validation.message;
    if (!consent) errors.consent = t.contact.validation.consent;

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      const validated = await validateContactApi({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        category,
        message: message.trim(),
        consent,
      });

      await createContactMessageRecord({
        id: validated.id,
        name: validated.name,
        phone: validated.phone,
        email: validated.email,
        category: validated.category,
        message: validated.message,
      });

      setSubmitStatus('success');
      setName('');
      setPhone('');
      setEmail('');
      setMessage('');
      setConsent(false);
      setFieldErrors({});
    } catch {
      setSubmitStatus('error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div ref={rootRef} className="bg-white dark:bg-[#070b14]">
      <section className="caine-puzzle-backdrop py-12 sm:py-16 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div
            data-reveal="hero"
            className="inline-flex items-center gap-2 text-xs font-semibold text-blue-700 dark:text-blue-400"
          >
            <PuzzlePieceIcon color="blue" className="w-5 h-5" />
            <span>{t.contact.kicker}</span>
          </div>
          <h1
            data-reveal="hero"
            className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-slate-950 dark:text-white leading-tight max-w-3xl"
          >
            {t.contact.title}
          </h1>
          <p
            data-reveal="hero"
            className="text-base sm:text-lg text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl"
          >
            {t.contact.subtitle}
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 rounded-2xl border-2 border-blue-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
            <div className="h-2 w-full caine-puzzle-ribbon" aria-hidden="true" />
            <div className="p-6 sm:p-8">
              <h2 className="font-display text-2xl font-semibold text-slate-950 dark:text-white mb-6">
                {t.contact.formTitle}
              </h2>

              {submitStatus === 'success' && (
                <div
                  role="status"
                  aria-live="polite"
                  className="mb-6 rounded-xl border border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 p-4 text-sm text-emerald-950 dark:text-emerald-100 flex items-start gap-2.5"
                >
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">{t.contact.successTitle}</p>
                    <p className="mt-0.5">{t.contact.successBody}</p>
                  </div>
                </div>
              )}

              {submitStatus === 'error' && (
                <div
                  role="alert"
                  className="mb-6 rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/50 p-4 text-sm text-red-900 dark:text-red-200 flex items-start gap-2.5"
                >
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{t.contact.errorGeneric}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5" noValidate>
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
                  >
                    {t.contact.nameLabel} *
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    maxLength={120}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.name)}
                    aria-describedby={fieldErrors.name ? 'contact-name-error' : undefined}
                    required
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  />
                  {fieldErrors.name && (
                    <p id="contact-name-error" className="text-xs text-red-700 dark:text-red-400 mt-1">
                      {fieldErrors.name}
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
                    >
                      {t.contact.phoneLabel} *
                    </label>
                    <input
                      id="contact-phone"
                      name="tel"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      maxLength={16}
                      value={phone}
                      onChange={(e) => setPhone(formatPhoneInput(e.target.value))}
                      placeholder="(81) 90000-0000…"
                      aria-invalid={Boolean(fieldErrors.phone)}
                      aria-describedby={fieldErrors.phone ? 'contact-phone-error' : undefined}
                      required
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-mono-tabular"
                    />
                    {fieldErrors.phone && (
                      <p
                        id="contact-phone-error"
                        className="text-xs text-red-700 dark:text-red-400 mt-1"
                      >
                        {fieldErrors.phone}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
                    >
                      {t.contact.emailLabel}{' '}
                      <span className="text-xs text-slate-500 dark:text-slate-400 font-normal">
                        {t.contact.emailOptional}
                      </span>
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      spellCheck={false}
                      maxLength={160}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={fieldErrors.email ? 'contact-email-error' : undefined}
                      className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                    />
                    {fieldErrors.email && (
                      <p
                        id="contact-email-error"
                        className="text-xs text-red-700 dark:text-red-400 mt-1"
                      >
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-category"
                    className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
                  >
                    {t.contact.categoryLabel}
                  </label>
                  <select
                    id="contact-category"
                    name="category"
                    value={category}
                    onChange={(e) =>
                      setCategory(e.target.value as 'alimentos' | 'voluntariado' | 'duvidas')
                    }
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  >
                    <option value="alimentos">{t.contact.categories.alimentos}</option>
                    <option value="voluntariado">{t.contact.categories.voluntariado}</option>
                    <option value="duvidas">{t.contact.categories.duvidas}</option>
                  </select>
                </div>

                {category === 'alimentos' && (
                  <div className="rounded-xl border border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/40 p-4 space-y-2">
                    <p className="text-sm font-semibold text-amber-950 dark:text-amber-100">
                      {t.contact.foodRedirectTitle}
                    </p>
                    <p className="text-xs sm:text-sm text-amber-900 dark:text-amber-200 leading-relaxed">
                      {t.contact.foodRedirectBody}
                    </p>
                    <a
                      href={OFFICIAL_CHANNELS.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-rose-700 dark:text-rose-300 underline underline-offset-4"
                    >
                      <span>{t.contact.foodRedirectCta}</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                )}

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
                  >
                    {t.contact.messageLabel} *
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    maxLength={2000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    aria-invalid={Boolean(fieldErrors.message)}
                    aria-describedby={fieldErrors.message ? 'contact-message-error' : undefined}
                    required
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                  />
                  {fieldErrors.message && (
                    <p
                      id="contact-message-error"
                      className="text-xs text-red-700 dark:text-red-400 mt-1"
                    >
                      {fieldErrors.message}
                    </p>
                  )}
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 space-y-2">
                  <div className="flex items-start gap-3">
                    <input
                      id="contact-consent"
                      name="consent"
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                      aria-invalid={Boolean(fieldErrors.consent)}
                      aria-describedby={fieldErrors.consent ? 'contact-consent-error' : undefined}
                      className="mt-1 h-4 w-4 rounded border-slate-400 text-blue-600"
                    />
                    <label
                      htmlFor="contact-consent"
                      className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
                    >
                      {t.contact.consentLabel} *
                    </label>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 pl-7">
                    {t.contact.privacySummary}
                  </p>
                  {fieldErrors.consent && (
                    <p
                      id="contact-consent-error"
                      className="text-xs text-red-700 dark:text-red-400 pl-7"
                    >
                      {fieldErrors.consent}
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors duration-150"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                  <span>{submitting ? t.contact.submitting : t.contact.submitButton}</span>
                </button>
              </form>
            </div>
          </div>

          <aside className="lg:col-span-5 rounded-2xl border-2 border-teal-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0b1220] overflow-hidden">
            <div className="h-1.5 w-full bg-teal-600" aria-hidden="true" />
            <div className="p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="font-display text-2xl font-semibold text-slate-950 dark:text-white">
                  {t.contact.channelsTitle}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  {t.contact.channelsSubtitle}
                </p>
              </div>

              <div className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800">
                <a
                  href={OFFICIAL_CHANNELS.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between py-4 hover:text-teal-700 dark:hover:text-teal-400 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <MessageCircle
                      className="w-4 h-4 text-teal-700 dark:text-teal-400 shrink-0"
                      aria-hidden="true"
                    />
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        WhatsApp Oficial
                      </p>
                      <p className="text-xs font-mono-tabular text-slate-600 dark:text-slate-300">
                        +55 81 98322-3220
                      </p>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-400" aria-hidden="true" />
                </a>

                <a
                  href={OFFICIAL_CHANNELS.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between py-4 hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">Instagram</p>
                    <p className="text-xs text-slate-600 dark:text-slate-300">@ongcaine</p>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-400" aria-hidden="true" />
                </a>

                <a
                  href={OFFICIAL_CHANNELS.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between py-4 hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">Facebook</p>
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      facebook.com/ongcaineoficial
                    </p>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-400" aria-hidden="true" />
                </a>

                <a
                  href={OFFICIAL_CHANNELS.linktree}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between py-4 hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      Linktree Oficial
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-300">linktr.ee/ONGCAINE</p>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-400" aria-hidden="true" />
                </a>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {t.contact.noEmailNotice}
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
