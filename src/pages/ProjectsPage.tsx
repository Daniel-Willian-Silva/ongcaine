import { useEffect, useRef, useState } from 'react';
import { ProjectVisualBanner } from '../components/InclusionArt';
import {
  PUZZLE_CYCLE,
  PUZZLE_PALETTE,
  PuzzlePieceIcon,
} from '../components/PuzzleArtwork';
import { usePreferences } from '../context/PreferencesContext';
import { useEditorialMotion } from '../hooks/useEditorialMotion';
import { TRANSLATIONS } from '../i18n/translations';
import {
  fetchPublishedProjects,
  type ProjectCategory,
  type ProjectItem,
} from '../services/firestoreData';

interface ProjectsPageProps {
  initialCategory?: string | null;
  onSelectCategory?: (category: 'all' | ProjectCategory) => void;
}

const VALID_CATEGORIES: ProjectCategory[] = [
  'esporte_inclusivo',
  'neurodiversidade',
  'comunitario',
  'saude',
  'educacao',
];

/**
 * Página editorial de projetos com cores do quebra-cabeça e filtragem sincronizada com a URL.
 */
export function ProjectsPage({ initialCategory, onSelectCategory }: ProjectsPageProps) {
  const { language } = usePreferences();
  const t = TRANSLATIONS[language];
  const rootRef = useRef<HTMLDivElement>(null);

  const resolveCategory = (raw?: string | null): 'all' | ProjectCategory => {
    if (raw && (VALID_CATEGORIES as string[]).includes(raw)) {
      return raw as ProjectCategory;
    }
    return 'all';
  };

  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<'all' | ProjectCategory>(() =>
    resolveCategory(initialCategory),
  );

  useEditorialMotion(rootRef, `${language}-${activeCategory}`);

  useEffect(() => {
    setActiveCategory(resolveCategory(initialCategory));
  }, [initialCategory]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchPublishedProjects()
      .then((items) => {
        if (active) {
          setProjects(items);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setProjects([]);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCategoryChange = (key: 'all' | ProjectCategory) => {
    setActiveCategory(key);
    onSelectCategory?.(key);
  };

  const allProjects: ProjectItem[] =
    projects.length > 0
      ? projects
      : t.projects.defaultProjects.map((item) => ({
          ...item,
          status: 'published',
          createdBy: 'system',
        }));

  const filteredProjects =
    activeCategory === 'all'
      ? allProjects
      : allProjects.filter((item) => item.category === activeCategory);

  const showLeadFeature = activeCategory === 'all' && filteredProjects.length > 1;
  const leadProject = showLeadFeature
    ? filteredProjects.find((p) => p.id === 'bodyboarding-inclusivo') || filteredProjects[0]
    : null;
  const gridProjects = leadProject
    ? filteredProjects.filter((p) => p.id !== leadProject.id)
    : filteredProjects;

  const filterKeys: ('all' | ProjectCategory)[] = ['all', ...VALID_CATEGORIES];

  return (
    <div ref={rootRef} className="bg-white dark:bg-[#070b14]">
      <section className="caine-puzzle-backdrop py-12 sm:py-16 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div
            data-reveal="hero"
            className="inline-flex items-center gap-2 text-xs font-semibold text-teal-700 dark:text-teal-400"
          >
            <PuzzlePieceIcon color="teal" className="w-5 h-5" />
            <span>{t.projects.kicker}</span>
          </div>
          <h1
            data-reveal="hero"
            className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-slate-950 dark:text-white leading-tight max-w-3xl"
          >
            {t.projects.title}
          </h1>
          <p
            data-reveal="hero"
            className="text-base sm:text-lg text-slate-700 dark:text-slate-300 leading-relaxed max-w-3xl"
          >
            {t.projects.subtitle}
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14 space-y-12">
        {/* Filtros sincronizados com a query da URL */}
        <div
          role="group"
          aria-label="Filtrar projetos por categoria"
          className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 w-fit"
        >
          {filterKeys.map((key) => {
            const active = activeCategory === key;
            const label = key === 'all' ? t.projects.filterAll : t.projects.categories[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleCategoryChange(key)}
                aria-pressed={active}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {loading ? (
          <p className="text-sm text-slate-600 dark:text-slate-300">{t.projects.loading}</p>
        ) : filteredProjects.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 p-10 text-center text-sm text-slate-600 dark:text-slate-300">
            {t.projects.emptyState}
          </div>
        ) : (
          <div className="space-y-12">
            {leadProject && (
              <article className="group grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center rounded-2xl border-2 border-blue-200 dark:border-slate-800 bg-blue-50/40 dark:bg-slate-900/60 overflow-hidden">
                <div className="lg:col-span-7 p-4 sm:p-6">
                  <ProjectVisualBanner
                    projectId={leadProject.id}
                    category={leadProject.category}
                    title={leadProject.title}
                    image={leadProject.image}
                    aspectClass="aspect-[16/10]"
                  />
                </div>
                <div className="lg:col-span-5 p-6 sm:pr-8 space-y-4">
                  <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                    {t.projects.categories[leadProject.category] || leadProject.category}
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-950 dark:text-white">
                    {leadProject.title}
                  </h2>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    {leadProject.description}
                  </p>
                  <div className="pt-4 border-t border-blue-200 dark:border-slate-700 space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                    <p>
                      <strong className="text-slate-950 dark:text-white">
                        {t.projects.objectiveLabel}:
                      </strong>{' '}
                      {leadProject.objective}
                    </p>
                    {leadProject.schedule && (
                      <p>
                        <strong className="text-slate-950 dark:text-white">
                          {t.projects.scheduleLabel}:
                        </strong>{' '}
                        {leadProject.schedule}
                      </p>
                    )}
                  </div>
                </div>
              </article>
            )}

            <div
              data-reveal-group
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7"
            >
              {gridProjects.map((project, idx) => {
                const colorKey = PUZZLE_CYCLE[idx % PUZZLE_CYCLE.length];
                const palette = PUZZLE_PALETTE[colorKey];
                return (
                  <article
                    key={project.id}
                    data-reveal-item
                    className={`group rounded-2xl border-2 ${palette.border} bg-white dark:bg-slate-900 overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1`}
                  >
                    <div className={`h-1.5 w-full ${palette.topBar}`} aria-hidden="true" />
                    <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                      <div className="space-y-4">
                        <ProjectVisualBanner
                          projectId={project.id}
                          category={project.category}
                          title={project.title}
                          image={project.image}
                          aspectClass="aspect-[16/10]"
                        />
                        <div>
                          <p className={`text-xs font-semibold ${palette.accentText}`}>
                            {t.projects.categories[project.category] || project.category}
                          </p>
                          <h2 className="font-display text-xl font-semibold text-slate-950 dark:text-white mt-1">
                            {project.title}
                          </h2>
                          <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                            {project.description}
                          </p>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-1 text-xs text-slate-600 dark:text-slate-300">
                        <p>
                          <strong className="text-slate-950 dark:text-slate-100">
                            {t.projects.objectiveLabel}:
                          </strong>{' '}
                          {project.objective}
                        </p>
                        {project.schedule && (
                          <p>
                            <strong className="text-slate-950 dark:text-slate-100">
                              {t.projects.scheduleLabel}:
                            </strong>{' '}
                            {project.schedule}
                          </p>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
