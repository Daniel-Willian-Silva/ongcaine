import { ArrowRight, ExternalLink } from 'lucide-react';
import { useRef } from 'react';
import { PixDonationCard } from '../components/PixDonationCard';
import {
  PUZZLE_CYCLE,
  PUZZLE_PALETTE,
  PuzzlePieceIcon,
} from '../components/PuzzleArtwork';
import { usePreferences } from '../context/PreferencesContext';
import { useEditorialMotion } from '../hooks/useEditorialMotion';
import { TRANSLATIONS } from '../i18n/translations';

interface HowToHelpPageProps {
  onNavigate: (target: string) => void;
}

export function HowToHelpPage({ onNavigate }: HowToHelpPageProps) {
  const { language } = usePreferences();
  const t = TRANSLATIONS[language];
  const rootRef = useRef<HTMLDivElement>(null);

  useEditorialMotion(rootRef, language);

  return (
    <div ref={rootRef} className="bg-white dark:bg-[#070b14]">
      <section className="caine-puzzle-backdrop py-12 sm:py-16 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div
            data-reveal="hero"
            className="inline-flex items-center gap-2 text-xs font-semibold text-rose-700 dark:text-rose-400"
          >
            <PuzzlePieceIcon color="red" className="w-5 h-5" />
            <span>{t.howToHelp.kicker}</span>
          </div>
          <h1
            data-reveal="hero"
            className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-slate-950 dark:text-white leading-tight max-w-3xl"
          >
            {t.howToHelp.title}
          </h1>
          <p
            data-reveal="hero"
            className="text-base sm:text-lg text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl"
          >
            {t.howToHelp.subtitle}
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div data-reveal="chapter" className="lg:col-span-6 space-y-5">
            <div>
              <h2 className="font-display text-2xl font-semibold text-slate-950 dark:text-white">
                {t.howToHelp.pixSectionTitle}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                {t.howToHelp.pixSectionSubtitle}
              </p>
            </div>
            <PixDonationCard />
          </div>

          <div data-reveal="chapter" className="lg:col-span-6 space-y-5">
            <h2 className="font-display text-2xl font-semibold text-slate-950 dark:text-white">
              {t.howToHelp.waysTitle}
            </h2>
            <div className="space-y-4">
              {t.howToHelp.ways.map((way, idx) => {
                const colorKey = PUZZLE_CYCLE[idx % PUZZLE_CYCLE.length];
                const palette = PUZZLE_PALETTE[colorKey];
                return (
                  <article
                    key={way.id}
                    className={`rounded-2xl border-2 ${palette.border} bg-white dark:bg-slate-900 overflow-hidden`}
                  >
                    <div className={`h-1.5 w-full ${palette.topBar}`} aria-hidden="true" />
                    <div className="p-6 space-y-2.5">
                      <div className="flex items-center gap-3">
                        <PuzzlePieceIcon color={colorKey} className="w-7 h-7 shrink-0" />
                        <span className={`font-mono-tabular text-xs font-semibold ${palette.accentText}`}>
                          0{idx + 1}.
                        </span>
                        <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                          {way.title}
                        </h3>
                      </div>
                      <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                        {way.description}
                      </p>
                      <div className="pt-1">
                        {way.externalUrl ? (
                          <a
                            href={way.externalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex items-center gap-2 text-sm font-semibold ${palette.accentText} underline underline-offset-4`}
                          >
                            <span>{way.actionLabel}</span>
                            <ExternalLink className="w-4 h-4" aria-hidden="true" />
                          </a>
                        ) : (
                          <a
                            href={way.targetHash}
                            onClick={(e) => {
                              e.preventDefault();
                              onNavigate(way.targetHash);
                            }}
                            className={`inline-flex items-center gap-2 text-sm font-semibold ${palette.accentText} underline underline-offset-4`}
                          >
                            <span>{way.actionLabel}</span>
                            <ArrowRight className="w-4 h-4" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
