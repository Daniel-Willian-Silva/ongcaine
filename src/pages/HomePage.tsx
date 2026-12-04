import {
  Activity,
  Apple,
  ArrowRight,
  BookOpen,
  Brain,
  ExternalLink,
  HeartHandshake,
  MessageCircle,
  MessageSquareHeart,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { EDITORIAL_MEDIA } from '../assets/mediaCatalog';
import { OFFICIAL_CHANNELS } from '../components/Footer';
import { LOGO_SRC } from '../components/Header';
import { EditorialPhotoFrame, ProjectVisualBanner } from '../components/InclusionArt';
import {
  FloatingPuzzleDecor,
  InteractivePuzzleStrip,
  PUZZLE_CYCLE,
  PUZZLE_PALETTE,
  PuzzlePieceIcon,
  type PuzzleValueItem,
} from '../components/PuzzleArtwork';
import { usePreferences } from '../context/PreferencesContext';
import { animatePanelSwap, useEditorialMotion } from '../hooks/useEditorialMotion';
import { TRANSLATIONS } from '../i18n/translations';
import {
  fetchPublishedProjects,
  fetchPublishedPublications,
  fetchTransparencyLedger,
  type ProjectItem,
  type PublicationItem,
} from '../services/firestoreData';
import { formatBrlFromCents } from '../shared/validation';

interface HomePageProps {
  initialArea?: string | null;
  onNavigate: (target: string) => void;
}

const SERVICE_ICONS: Record<string, typeof Brain> = {
  psicologia: Brain,
  fonoaudiologia: MessageSquareHeart,
  fisioterapia: Activity,
  'terapia-ocupacional': Sparkles,
  psicopedagogia: BookOpen,
  nutricao: Apple,
  psiquiatria: Stethoscope,
};

export function HomePage({ initialArea, onNavigate }: HomePageProps) {
  const { language } = usePreferences();
  const t = TRANSLATIONS[language];

  const rootRef = useRef<HTMLDivElement>(null);
  const spotlightPanelRef = useRef<HTMLDivElement>(null);

  const resolveInitialServiceIdx = () => {
    if (!initialArea) return 0;
    const found = t.home.servicesList.findIndex((s) => s.id === initialArea);
    return found >= 0 ? found : 0;
  };

  const [activeServiceIndex, setActiveServiceIndex] = useState<number>(resolveInitialServiceIdx);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [publications, setPublications] = useState<PublicationItem[]>([]);
  const [transparency, setTransparency] = useState<{
    totalAmountCents: number;
    confirmedCount: number;
  }>({ totalAmountCents: 0, confirmedCount: 0 });

  useEditorialMotion(rootRef, language);

  useEffect(() => {
    if (!initialArea) return;
    const idx = t.home.servicesList.findIndex((s) => s.id === initialArea);
    if (idx >= 0) {
      setActiveServiceIndex(idx);
    }
  }, [initialArea, t.home.servicesList]);

  useEffect(() => {
    let active = true;

    fetchPublishedProjects()
      .then((list) => {
        if (active) setProjects(list);
      })
      .catch(() => {
        if (active) setProjects([]);
      });

    fetchPublishedPublications()
      .then((list) => {
        if (active) setPublications(list);
      })
      .catch(() => {
        if (active) setPublications([]);
      });

    fetchTransparencyLedger()
      .then((res) => {
        if (active) {
          setTransparency({
            totalAmountCents: res.totalAmountCents,
            confirmedCount: res.confirmedCount,
          });
        }
      })
      .catch(() => {
        // Mantém saldo zerado até haver doações confirmadas no banco
      });

    return () => {
      active = false;
    };
  }, []);

  const handleSelectService = (index: number) => {
    const selected = t.home.servicesList[index];
    if (!selected) return;
    setActiveServiceIndex(index);
    animatePanelSwap(spotlightPanelRef.current);
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `#/?area=${selected.id}`);
    }
  };

  const allProjects: ProjectItem[] =
    projects.length > 0
      ? projects
      : t.projects.defaultProjects.map((p) => ({
          ...p,
          status: 'published' as const,
          createdBy: 'system',
        }));

  const featuredLead =
    allProjects.find((p) => p.id === 'bodyboarding-inclusivo') || allProjects[0];
  const secondaryProjects = allProjects
    .filter((p) => p.id !== featuredLead?.id)
    .slice(0, 2);

  const activeService =
    t.home.servicesList[activeServiceIndex] || t.home.servicesList[0];
  const activePuzzleColor = PUZZLE_CYCLE[activeServiceIndex % PUZZLE_CYCLE.length];
  const activePuzzlePalette = PUZZLE_PALETTE[activePuzzleColor];
  const ActiveServiceIcon = SERVICE_ICONS[activeService.id] || Brain;

  const founderLabel = language === 'en' ? 'Founder' : 'Fundadora';

  const puzzleMosaicItems: PuzzleValueItem[] = [
    {
      id: 'fundacao',
      color: 'blue',
      title: t.home.introHighlights[0]?.value || '07/06/2000',
      summary: `${t.home.introHighlights[0]?.label}: ${t.meta.foundedText}`,
    },
    {
      id: 'atuacao',
      color: 'yellow',
      title: t.home.introHighlights[1]?.label || 'Atuação',
      summary: `${t.home.introHighlights[1]?.value} — ${t.home.servicesTitle}.`,
    },
    {
      id: 'publico',
      color: 'red',
      title: t.home.introHighlights[2]?.label || 'Público',
      summary: `${t.home.introHighlights[2]?.value}: acolhimento humano para pessoas com deficiência, TEA e familiares.`,
    },
    {
      id: 'esporte',
      color: 'teal',
      title: t.nav.projects,
      summary: t.home.projectsSubtitle,
    },
  ];

  return (
    <div ref={rootRef} className="relative bg-white dark:bg-[#070b14]">
      {/* Barra contínua de progresso nas cores do quebra-cabeça */}
      <div
        data-scroll-progress
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-1 caine-puzzle-ribbon origin-left z-40 pointer-events-none"
        style={{ transform: 'scaleX(0)' }}
      />

      {/* HERO VIBRANTE — Palco colorido animado com peças de quebra-cabeça */}
      <section className="relative overflow-hidden py-12 sm:py-16 lg:py-20 caine-puzzle-backdrop border-b border-slate-200 dark:border-slate-800">
        <FloatingPuzzleDecor />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <div
                data-reveal="hero"
                className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-blue-700 dark:text-blue-300"
              >
                <PuzzlePieceIcon color="blue" className="w-6 h-6 shrink-0" />
                <span>{t.home.heroKicker}</span>
              </div>

              <h1
                data-reveal="hero"
                className="font-display text-[clamp(2.2rem,3.9vw,3.55rem)] font-semibold leading-[1.08] tracking-[-0.02em] text-slate-950 dark:text-white"
              >
                {t.home.heroTitle}
              </h1>

              <p
                data-reveal="hero"
                className="text-base sm:text-lg text-slate-700 dark:text-slate-200 leading-relaxed max-w-xl"
              >
                {t.home.heroSubtitle}
              </p>

              <div data-reveal="hero" className="flex flex-wrap items-center gap-4 pt-1">
                <a
                  href="#/como-ajudar"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('#/como-ajudar');
                  }}
                  className="inline-flex items-center justify-center min-h-[48px] px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm transition-colors duration-150 shadow-sm whitespace-nowrap shrink-0"
                >
                  {t.home.heroCtaDonate}
                </a>
                <a
                  href="#/sobre-nos"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('#/sobre-nos');
                  }}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl border-2 border-blue-600 dark:border-blue-400 bg-white/90 dark:bg-slate-900/90 text-blue-700 dark:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/60 font-semibold text-sm transition-colors duration-150 whitespace-nowrap shrink-0"
                >
                  <span>{t.home.heroCtaHistory}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div data-reveal="hero" className="lg:col-span-6 flex flex-col">
              <div className="rounded-2xl overflow-hidden border-2 border-blue-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm flex-1 flex flex-col">
                <div className="h-2 w-full caine-puzzle-ribbon" aria-hidden="true" />
                <div className="flex-1 flex">
                  <EditorialPhotoFrame
                    src={EDITORIAL_MEDIA.heroAcolhimento}
                    alt="Atendimento acolhedor com pintura em aquarela para criança neurodivergente na ONG CAINE"
                    priority
                    aspectClass="aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[430px]"
                    className="w-full [&>div]:rounded-none [&>div]:border-0"
                    overlay={
                      <div className="flex items-center gap-3.5">
                        <img
                          src={LOGO_SRC}
                          alt="Emblema oficial da ONG CAINE"
                          width={44}
                          height={44}
                          referrerPolicy="no-referrer"
                          className="w-11 h-11 rounded-full object-cover border-2 border-white/60 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-display text-base font-semibold text-white">
                            {t.meta.siteName}
                          </p>
                          <p className="text-xs text-slate-100 leading-snug">
                            {t.meta.fullName}
                          </p>
                        </div>
                      </div>
                    }
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Mosaico interativo em 4 peças coloridas de quebra-cabeça */}
          <div data-reveal="hero">
            <InteractivePuzzleStrip items={puzzleMosaicItems} />
          </div>
        </div>
      </section>

      {/* CAPÍTULO 01 — História de Onilda Pinheiro */}
      <section
        data-reveal="chapter"
        className="py-16 sm:py-20 bg-white dark:bg-[#070b14] border-b border-slate-200 dark:border-slate-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 font-mono-tabular text-xs font-semibold text-amber-700 dark:text-amber-300">
              <PuzzlePieceIcon color="yellow" className="w-5 h-5" />
              <span>01. {t.nav.about}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-slate-950 dark:text-white mt-2">
              {t.home.introTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-7 space-y-6">
              <p className="caine-dropcap text-base sm:text-lg text-slate-800 dark:text-slate-200 leading-[1.75] max-w-prose">
                {t.home.introText1}
              </p>
              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-[1.75] max-w-prose">
                {t.home.introText2}
              </p>

              <blockquote className="rounded-2xl border border-amber-300 dark:border-amber-800/70 bg-amber-50/70 dark:bg-amber-950/25 p-6 my-6 max-w-prose">
                <p className="font-display italic text-xl sm:text-2xl text-slate-900 dark:text-slate-100 leading-relaxed">
                  “{t.about.familyText}”
                </p>
                <footer className="mt-3 text-xs font-semibold text-amber-900 dark:text-amber-300">
                  {t.meta.foundedText}
                </footer>
              </blockquote>
            </div>

            <aside className="lg:col-span-5 space-y-5">
              <EditorialPhotoFrame
                src={EDITORIAL_MEDIA.founderCare}
                alt="Convivência comunitária e acolhimento familiar em Candeias"
                caption={`Fig. 01 · ${t.meta.location}`}
                aspectClass="aspect-[4/3]"
              />
              <dl className="divide-y divide-slate-200 dark:divide-slate-800 border-t border-b border-slate-200 dark:border-slate-800 text-sm">
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">{founderLabel}</dt>
                  <dd className="font-semibold text-slate-950 dark:text-white text-right">
                    Onilda Pinheiro
                  </dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">
                    {t.home.introHighlights[0]?.label}
                  </dt>
                  <dd className="font-mono-tabular font-semibold text-slate-950 dark:text-white text-right">
                    {t.home.introHighlights[0]?.value}
                  </dd>
                </div>
                <div className="py-3 flex justify-between gap-4">
                  <dt className="text-slate-500 dark:text-slate-400">
                    {t.home.introHighlights[1]?.label}
                  </dt>
                  <dd className="font-semibold text-slate-950 dark:text-white text-right">
                    {t.home.introHighlights[1]?.value}
                  </dd>
                </div>
              </dl>
            </aside>
          </div>
        </div>
      </section>

      {/* CAPÍTULO 02 — Tabuleiro Colorido das Sete Especialidades */}
      <section
        data-reveal="chapter"
        className="py-16 sm:py-20 bg-slate-50 dark:bg-[#0b1220] border-b border-slate-200 dark:border-slate-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <div className="inline-flex items-center gap-2 font-mono-tabular text-xs font-semibold text-rose-700 dark:text-rose-400">
              <PuzzlePieceIcon color="red" className="w-5 h-5" />
              <span>02. {t.home.servicesKicker}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-slate-950 dark:text-white mt-2">
              {t.home.servicesTitle}
            </h2>
            <p className="text-slate-600 dark:text-slate-300 mt-3 leading-relaxed">
              {t.home.servicesSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Lista interativa de peças coloridas por especialidade */}
            <div
              role="tablist"
              aria-label={t.home.servicesTitle}
              className="lg:col-span-5 space-y-2.5"
            >
              {t.home.servicesList.map((service, index) => {
                const isSelected = index === activeServiceIndex;
                const colorKey = PUZZLE_CYCLE[index % PUZZLE_CYCLE.length];
                const palette = PUZZLE_PALETTE[colorKey];

                return (
                  <button
                    key={service.id}
                    type="button"
                    role="tab"
                    id={`service-tab-${service.id}`}
                    aria-selected={isSelected}
                    aria-controls="service-spotlight-panel"
                    onClick={() => handleSelectService(index)}
                    className={`w-full text-left py-3.5 px-4 rounded-xl border-2 flex items-center justify-between gap-4 transition-transform duration-150 ${
                      isSelected
                        ? `${palette.bgSolid} ${palette.textOnSolid} border-slate-900/15 dark:border-white/25 shadow-sm translate-x-1`
                        : `bg-white dark:bg-slate-900 ${palette.border} text-slate-800 dark:text-slate-100 hover:translate-x-1`
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <PuzzlePieceIcon color={colorKey} className="w-7 h-7 shrink-0" />
                      <span className="font-mono-tabular text-xs font-semibold opacity-85">
                        0{index + 1}.
                      </span>
                      <span className="font-display text-base sm:text-lg font-semibold truncate">
                        {service.title}
                      </span>
                    </div>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                );
              })}
            </div>

            {/* Painel focal colorido da especialidade selecionada */}
            <div
              ref={spotlightPanelRef}
              role="tabpanel"
              id="service-spotlight-panel"
              aria-labelledby={`service-tab-${activeService.id}`}
              className={`lg:col-span-7 rounded-2xl border-2 ${activePuzzlePalette.border} bg-white dark:bg-slate-900 overflow-hidden shadow-sm`}
            >
              <div className={`h-2 w-full ${activePuzzlePalette.topBar}`} aria-hidden="true" />
              <div className="p-6 sm:p-8 space-y-6">
                <EditorialPhotoFrame
                  src={EDITORIAL_MEDIA.expoteaSensory}
                  alt="Mesa Montessori e ambiente lúdico adaptado para crianças com TEA"
                  aspectClass="aspect-[16/9]"
                />

                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <p className={`font-mono-tabular text-xs font-semibold ${activePuzzlePalette.accentText}`}>
                      0{activeServiceIndex + 1} / 0{t.home.servicesList.length} ·{' '}
                      {t.home.servicesKicker}
                    </p>
                    <h3 className="font-display text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white">
                      {activeService.title}
                    </h3>
                  </div>
                  <div
                    className={`w-11 h-11 rounded-xl ${activePuzzlePalette.bgSoft} ${activePuzzlePalette.accentText} flex items-center justify-center shrink-0`}
                    aria-hidden="true"
                  >
                    <ActiveServiceIcon className="w-5 h-5" />
                  </div>
                </div>

                <p className="text-base text-slate-700 dark:text-slate-200 leading-relaxed">
                  {activeService.description}
                </p>

                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {t.home.introHighlights[2]?.label}:{' '}
                    <strong className="text-slate-950 dark:text-slate-100">
                      {t.home.introHighlights[2]?.value}
                    </strong>
                  </p>
                  <a
                    href="#/contato"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('#/contato');
                    }}
                    className={`inline-flex items-center gap-2 text-sm font-semibold ${activePuzzlePalette.accentText} hover:underline whitespace-nowrap shrink-0`}
                  >
                    <span>{t.about.ctaContact}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CAPÍTULO 03 — Vitrine 1 + 2 de Esporte, Mar e Inclusão */}
      <section
        data-reveal="chapter"
        className="py-16 sm:py-20 bg-white dark:bg-[#070b14] border-b border-slate-200 dark:border-slate-800"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 font-mono-tabular text-xs font-semibold text-teal-700 dark:text-teal-400">
                <PuzzlePieceIcon color="teal" className="w-5 h-5" />
                <span>03. {t.home.projectsKicker}</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-slate-950 dark:text-white mt-2">
                {t.home.projectsTitle}
              </h2>
              <p className="text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                {t.home.projectsSubtitle}
              </p>
            </div>
            <a
              href="#/projetos"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('#/projetos');
              }}
              className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 dark:text-blue-400 underline underline-offset-4 hover:text-blue-800 whitespace-nowrap shrink-0"
            >
              <span>{t.home.projectsViewAll}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>

          {featuredLead && (
            <article className="group grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center rounded-2xl border-2 border-blue-200 dark:border-slate-800 bg-blue-50/40 dark:bg-slate-900/60 overflow-hidden">
              <div className="lg:col-span-7 p-4 sm:p-6">
                <ProjectVisualBanner
                  projectId={featuredLead.id}
                  category={featuredLead.category}
                  title={featuredLead.title}
                  image={featuredLead.image}
                  aspectClass="aspect-[16/10]"
                />
              </div>
              <div className="lg:col-span-5 p-6 sm:pr-8 space-y-4">
                <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                  {t.projects.categories[featuredLead.category] || featuredLead.category}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white">
                  {featuredLead.title}
                </h3>
                <p className="text-slate-700 dark:text-slate-200 leading-relaxed">
                  {featuredLead.description}
                </p>
                <div className="pt-4 border-t border-blue-200 dark:border-slate-700 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                  <p>
                    <strong className="text-slate-950 dark:text-white">
                      {t.projects.objectiveLabel}:
                    </strong>{' '}
                    {featuredLead.objective}
                  </p>
                  {featuredLead.schedule && (
                    <p>
                      <strong className="text-slate-950 dark:text-white">
                        {t.projects.scheduleLabel}:
                      </strong>{' '}
                      {featuredLead.schedule}
                    </p>
                  )}
                </div>
              </div>
            </article>
          )}

          {secondaryProjects.length > 0 && (
            <div data-reveal-group className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {secondaryProjects.map((project, idx) => {
                const colorKey = idx === 0 ? 'yellow' : 'red';
                const palette = PUZZLE_PALETTE[colorKey];
                return (
                  <article
                    key={project.id}
                    data-reveal-item
                    className={`group rounded-2xl border-2 ${palette.border} bg-white dark:bg-slate-900 overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1`}
                  >
                    <div className={`h-1.5 w-full ${palette.topBar}`} aria-hidden="true" />
                    <div className="p-5 sm:p-6 space-y-4">
                      <ProjectVisualBanner
                        projectId={project.id}
                        category={project.category}
                        title={project.title}
                        image={project.image}
                        aspectClass="aspect-[16/10]"
                      />
                      <div className="space-y-2">
                        <p className={`text-xs font-semibold ${palette.accentText}`}>
                          {t.projects.categories[project.category] || project.category} ·{' '}
                          {project.objective}
                        </p>
                        <h3 className="font-display text-xl sm:text-2xl font-semibold text-slate-950 dark:text-white">
                          {project.title}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                          {project.description}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* CAPÍTULO 04 — Transparência Viva & Convite Solidário */}
      <section data-reveal="chapter" className="py-16 sm:py-20 bg-slate-50 dark:bg-[#0b1220]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 font-mono-tabular text-xs font-semibold text-blue-700 dark:text-blue-400">
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>04. {t.home.impactKicker}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white">
              {t.home.impactTitle}
            </h2>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed max-w-2xl">
              {t.home.impactSubtitle}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-xl border-2 border-blue-200 dark:border-blue-800 bg-white dark:bg-slate-900 p-5">
                <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                  {t.transparency.totalRaisedLabel}
                </p>
                <p className="text-3xl font-bold font-mono-tabular text-slate-950 dark:text-white mt-1.5">
                  {formatBrlFromCents(transparency.totalAmountCents, language)}
                </p>
              </div>
              <div className="rounded-xl border-2 border-teal-200 dark:border-teal-800 bg-white dark:bg-slate-900 p-5">
                <p className="text-xs font-semibold text-teal-700 dark:text-teal-400">
                  {t.transparency.confirmedCountLabel}
                </p>
                <p className="text-3xl font-bold font-mono-tabular text-slate-950 dark:text-white mt-1.5">
                  {transparency.confirmedCount}
                </p>
              </div>
            </div>

            <a
              href="#/transparencia"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('#/transparencia');
              }}
              className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 dark:text-blue-400 underline underline-offset-4 hover:text-blue-800"
            >
              <span>{t.home.impactCta}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>

            {publications.length > 0 && (
              <div className="pt-8 border-t border-slate-200 dark:border-slate-800 space-y-5">
                <div>
                  <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {t.home.publicationsKicker}
                  </p>
                  <h3 className="font-display text-xl font-semibold text-slate-950 dark:text-white mt-1">
                    {t.home.publicationsTitle}
                  </h3>
                </div>
                <div className="divide-y divide-slate-200 dark:divide-slate-800">
                  {publications.slice(0, 3).map((pub) => (
                    <article key={pub.id} className="py-4 space-y-1.5">
                      <p className="font-mono-tabular text-xs text-slate-500 dark:text-slate-400">
                        {t.admin.publications.categories[pub.category]}
                        {pub.createdAt ? ` · ${pub.createdAt.toLocaleDateString(language)}` : ''}
                      </p>
                      <h4 className="text-base font-semibold text-slate-950 dark:text-white">
                        {pub.title}
                      </h4>
                      <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                        {pub.content}
                      </p>
                    </article>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside className="lg:col-span-5 rounded-2xl border-2 border-rose-300 dark:border-rose-800 bg-white dark:bg-slate-900 overflow-hidden shadow-sm">
            <div className="h-2 w-full caine-puzzle-ribbon" aria-hidden="true" />
            <div className="p-7 sm:p-9 space-y-6">
              <div className="inline-flex items-center gap-2.5 text-xs font-semibold text-rose-700 dark:text-rose-400">
                <HeartHandshake className="w-4 h-4" aria-hidden="true" />
                <span>{t.home.helpKicker}</span>
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white">
                {t.home.helpTitle}
              </h2>

              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                {t.home.helpSubtitle}
              </p>

              <div className="space-y-3 pt-2">
                <a
                  href="#/como-ajudar"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('#/como-ajudar');
                  }}
                  className="w-full min-h-[48px] px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-sm inline-flex items-center justify-center transition-colors duration-150"
                >
                  {t.home.helpCta}
                </a>

                <a
                  href={OFFICIAL_CHANNELS.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full min-h-[46px] px-5 py-2.5 rounded-xl border-2 border-teal-600 dark:border-teal-500 bg-teal-50/70 dark:bg-teal-950/30 text-teal-900 dark:text-teal-200 hover:bg-teal-100 dark:hover:bg-teal-950/60 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors duration-150"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>WhatsApp: +55 81 98322-3220</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
