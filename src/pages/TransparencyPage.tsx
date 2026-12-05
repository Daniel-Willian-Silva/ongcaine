import { ShieldCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { PuzzlePieceIcon } from '../components/PuzzleArtwork';
import { usePreferences } from '../context/PreferencesContext';
import { useEditorialMotion } from '../hooks/useEditorialMotion';
import { TRANSLATIONS } from '../i18n/translations';
import {
  fetchInstitutionalSettings,
  fetchTransparencyLedger,
  type TransparencyLedgerItem,
} from '../services/firestoreData';
import { formatBrlFromCents } from '../shared/validation';

/**
 * Página pública de Transparência Financeira com indicadores em algarismos tabulares.
 */
export function TransparencyPage() {
  const { language } = usePreferences();
  const t = TRANSLATIONS[language];
  const rootRef = useRef<HTMLDivElement>(null);

  const [loading, setLoading] = useState(true);
  const [entries, setEntries] = useState<TransparencyLedgerItem[]>([]);
  const [totalAmountCents, setTotalAmountCents] = useState(0);
  const [confirmedCount, setConfirmedCount] = useState(0);
  const [destinationNotes, setDestinationNotes] = useState<string | null>(null);

  useEditorialMotion(rootRef, language);

  useEffect(() => {
    let active = true;
    Promise.all([fetchTransparencyLedger(), fetchInstitutionalSettings()])
      .then(([ledger, settings]) => {
        if (!active) return;
        setEntries(ledger.entries);
        setTotalAmountCents(ledger.totalAmountCents);
        setConfirmedCount(ledger.confirmedCount);
        setDestinationNotes(settings?.destinationNotes || null);
        setLoading(false);
      })
      .catch(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div ref={rootRef} className="bg-white dark:bg-[#070b14]">
      <section className="caine-puzzle-backdrop py-12 sm:py-16 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div
            data-reveal="hero"
            className="inline-flex items-center gap-2 text-xs font-semibold text-blue-700 dark:text-blue-400"
          >
            <PuzzlePieceIcon color="blue" className="w-5 h-5" />
            <span>{t.transparency.kicker}</span>
          </div>
          <h1
            data-reveal="hero"
            className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-slate-950 dark:text-white leading-tight max-w-3xl"
          >
            {t.transparency.title}
          </h1>
          <p
            data-reveal="hero"
            className="text-base sm:text-lg text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl"
          >
            {t.transparency.subtitle}
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
        <section data-reveal="chapter" className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="rounded-2xl border-2 border-blue-200 dark:border-blue-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="h-1.5 w-full bg-blue-600" aria-hidden="true" />
            <div className="p-6">
              <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                {t.transparency.totalRaisedLabel}
              </p>
              <p className="text-3xl sm:text-4xl font-bold font-mono-tabular text-slate-950 dark:text-white mt-2">
                {loading ? '...' : formatBrlFromCents(totalAmountCents, language)}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border-2 border-teal-200 dark:border-teal-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="h-1.5 w-full bg-teal-600" aria-hidden="true" />
            <div className="p-6">
              <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                {t.transparency.confirmedCountLabel}
              </p>
              <p className="text-3xl sm:text-4xl font-bold font-mono-tabular text-slate-950 dark:text-white mt-2">
                {loading ? '...' : confirmedCount}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border-2 border-amber-200 dark:border-amber-800 bg-white dark:bg-slate-900 overflow-hidden">
            <div className="h-1.5 w-full bg-amber-400" aria-hidden="true" />
            <div className="p-6">
              <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                {t.transparency.providerLabel}
              </p>
              <p className="font-display text-2xl font-semibold text-slate-950 dark:text-white mt-2">
                Pix (BRL)
              </p>
            </div>
          </div>
        </section>

        <section
          data-reveal="chapter"
          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0b1220] p-6 sm:p-8 space-y-3"
        >
          <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
            {t.transparency.destinationTitle}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed max-w-4xl">
            {destinationNotes || t.transparency.destinationDefault}
          </p>
          <div className="pt-2 flex items-center gap-2 text-xs text-blue-700 dark:text-blue-300 font-medium">
            <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.transparency.privacyNotice}</span>
          </div>
        </section>

        <section data-reveal="chapter" className="space-y-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-slate-950 dark:text-white">
              {t.transparency.ledgerTitle}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              {t.transparency.ledgerSubtitle}
            </p>
          </div>

          {loading ? (
            <p className="text-sm text-slate-600 dark:text-slate-300">{t.transparency.loading}</p>
          ) : entries.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-8 text-center text-sm text-slate-600 dark:text-slate-300">
              {t.transparency.ledgerEmpty}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              <table className="w-full text-left border-collapse text-sm">
                <thead className="bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-b border-slate-200 dark:border-slate-800">
                  <tr>
                    <th scope="col" className="py-3.5 px-4 font-semibold">
                      {t.transparency.colDate}
                    </th>
                    <th scope="col" className="py-3.5 px-4 font-semibold">
                      {t.transparency.colMethod}
                    </th>
                    <th scope="col" className="py-3.5 px-4 font-semibold text-right">
                      {t.transparency.colAmount}
                    </th>
                    <th scope="col" className="py-3.5 px-4 font-semibold">
                      {t.transparency.colStatus}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                  {entries.map((entry) => (
                    <tr key={entry.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3.5 px-4 font-mono-tabular text-xs text-slate-700 dark:text-slate-300">
                        {entry.confirmedAt.toLocaleString(language)}
                      </td>
                      <td className="py-3.5 px-4 text-slate-800 dark:text-slate-200">
                        {entry.paymentMethod === 'asaas_pix'
                          ? 'Pix (Asaas)'
                          : entry.paymentMethod === 'stripe_pix'
                            ? t.transparency.methodStripePix
                            : t.transparency.methodStaticPix}
                      </td>
                      <td className="py-3.5 px-4 font-mono-tabular font-semibold text-right text-slate-950 dark:text-white">
                        {formatBrlFromCents(entry.amountCents, language)}
                      </td>
                      <td className="py-3.5 px-4 text-emerald-700 dark:text-emerald-400 font-medium">
                        {t.transparency.statusConfirmed}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
