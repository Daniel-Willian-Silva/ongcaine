import { ArrowRight } from 'lucide-react';
import { useRef } from 'react';
import { EDITORIAL_MEDIA } from '../assets/mediaCatalog';
import { LOGO_SRC } from '../components/Header';
import { EditorialPhotoFrame } from '../components/InclusionArt';
import {
  PUZZLE_CYCLE,
  PUZZLE_PALETTE,
  PuzzlePieceIcon,
} from '../components/PuzzleArtwork';
import { usePreferences } from '../context/PreferencesContext';
import { useEditorialMotion } from '../hooks/useEditorialMotion';
import { TRANSLATIONS } from '../i18n/translations';

interface AboutPageProps {
  onNavigate: (target: string) => void;
}

export function AboutPage({ onNavigate }: AboutPageProps) {
  const { language } = usePreferences();
  const t = TRANSLATIONS[language];
  const rootRef = useRef<HTMLDivElement>(null);

  useEditorialMotion(rootRef, language);

  return (
    <div ref={rootRef} className="bg-white dark:bg-[#070b14]">
      <section className="caine-puzzle-backdrop py-12 sm:py-16 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div
            data-reveal="hero"
            className="inline-flex items-center gap-2 text-xs font-semibold text-blue-700 dark:text-blue-400"
          >
            <PuzzlePieceIcon color="blue" className="w-5 h-5" />
            <span>{t.about.kicker}</span>
          </div>
          <h1
            data-reveal="hero"
            className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-slate-950 dark:text-white max-w-4xl leading-tight"
          >
            {t.about.title}
          </h1>
          <p
            data-reveal="hero"
            className="text-base sm:text-lg text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl"
          >
            {t.about.subtitle}
          </p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
        <section
          data-reveal="chapter"
          className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start"
        >
          <div className="lg:col-span-5 space-y-5">
            <EditorialPhotoFrame
              src={EDITORIAL_MEDIA.founderCare}
              alt="Acolhimento familiar e convivência na ONG CAINE"
              caption={`Fig. 01 · ${t.meta.foundedText}`}
              aspectClass="aspect-[4/3]"
              priority
            />
            <div className="flex items-center gap-3.5 pt-3 border-t border-slate-200 dark:border-slate-800">
              <img
                src={LOGO_SRC}
                alt="Emblema da ONG CAINE"
                width={40}
                height={40}
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
              />
              <div>
                <p className="font-display text-sm font-semibold text-slate-950 dark:text-white">
                  {t.meta.siteName}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.meta.location}</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white">
              {t.about.founderSectionTitle}
            </h2>
            <p className="caine-dropcap text-base sm:text-lg text-slate-800 dark:text-slate-200 leading-[1.75] max-w-prose">
              {t.about.founderStory1}
            </p>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-[1.75] max-w-prose">
              {t.about.founderStory2}
            </p>
          </div>
        </section>

        {/* Linha do tempo com peças coloridas */}
        <section
          data-reveal="chapter"
          className="pt-10 border-t border-slate-200 dark:border-slate-800 space-y-8"
        >
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white">
            {t.about.timelineTitle}
          </h2>
          <div data-reveal-group className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {t.about.timeline.map((milestone, idx) => {
              const colorKey = PUZZLE_CYCLE[idx % PUZZLE_CYCLE.length];
              const palette = PUZZLE_PALETTE[colorKey];
              return (
                <div
                  key={milestone.year}
                  data-reveal-item
                  className={`rounded-2xl border-2 ${palette.border} bg-white dark:bg-slate-900 overflow-hidden`}
                >
                  <div className={`h-1.5 w-full ${palette.topBar}`} aria-hidden="true" />
                  <div className="p-6 space-y-2.5">
                    <div className="flex items-center gap-2">
                      <PuzzlePieceIcon color={colorKey} className="w-6 h-6 shrink-0" />
                      <p className={`font-mono-tabular text-xs font-semibold ${palette.accentText}`}>
                        0{idx + 1}. {milestone.year}
                      </p>
                    </div>
                    <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white">
                      {milestone.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                      {milestone.text}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Princípios de trabalho */}
        <section
          data-reveal="chapter"
          className="pt-10 border-t border-slate-200 dark:border-slate-800 space-y-8"
        >
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white">
            {t.about.pillarsTitle}
          </h2>
          <div
            data-reveal-group
            className="grid grid-cols-1 md:grid-cols-3 gap-8 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-800"
          >
            {t.about.pillars.map((pillar, idx) => {
              const colorKey = PUZZLE_CYCLE[(idx + 1) % PUZZLE_CYCLE.length];
              return (
                <div
                  key={pillar.title}
                  data-reveal-item
                  className="pt-6 md:pt-0 md:pl-8 first:pt-0 first:pl-0 space-y-3"
                >
                  <PuzzlePieceIcon color={colorKey} className="w-8 h-8" />
                  <h3 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Acolhimento familiar */}
        <section
          data-reveal="chapter"
          className="rounded-2xl border-2 border-blue-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0b1220] overflow-hidden"
        >
          <div className="h-2 w-full caine-puzzle-ribbon" aria-hidden="true" />
          <div className="p-7 sm:p-10 space-y-5">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white">
              {t.about.familyTitle}
            </h2>
            <p className="text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl text-base">
              {t.about.familyText}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href="#/como-ajudar"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('#/como-ajudar');
                }}
                className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition-colors duration-150"
              >
                {t.about.ctaDonate}
              </a>
              <a
                href="#/contato"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('#/contato');
                }}
                className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl border-2 border-blue-600 dark:border-blue-400 bg-white dark:bg-slate-950 text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/50 text-sm font-semibold transition-colors duration-150"
              >
                <span>{t.about.ctaContact}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
