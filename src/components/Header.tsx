import { Menu, Moon, ShieldCheck, Sun, X } from 'lucide-react';
import { useState } from 'react';
import { usePreferences, type LanguageCode } from '../context/PreferencesContext';
import type { AppRoute } from '../hooks/useHashRoute';
import { TRANSLATIONS } from '../i18n/translations';

interface HeaderProps {
  currentRoute: AppRoute;
  onNavigate: (target: string) => void;
}

// Emblema oficial enviado pela organização
export const LOGO_SRC = '/assets/aistudio/_8E4D5F70-95E2-4CDE-997E-8A201CAF83A2__c5979892.png';

/**
 * Cabeçalho principal em 1 linha e 3 zonas com faixa multicolorida do quebra-cabeça no topo.
 * Usa elementos nativos <a> para suportar abertura em nova aba e navegação por teclado.
 */
export function Header({ currentRoute, onNavigate }: HeaderProps) {
  const { language } = usePreferences();
  const [mobileOpen, setMobileOpen] = useState(false);

  const t = TRANSLATIONS[language];

  const navItems: { route: AppRoute; label: string }[] = [
    { route: '/', label: t.nav.home },
    { route: '/sobre-nos', label: t.nav.about },
    { route: '/projetos', label: t.nav.projects },
    { route: '/transparencia', label: t.nav.transparency },
    { route: '/contato', label: t.nav.contact },
  ];

  const handleNavClick = (target: string) => {
    setMobileOpen(false);
    onNavigate(target);
  };

  return (
    <header className="w-full bg-white/95 dark:bg-[#070b14]/95 backdrop-blur-xs border-b border-slate-200 dark:border-slate-800">
      {/* Faixa nas 4 cores da peça de quebra-cabeça */}
      <div className="h-1 w-full caine-puzzle-ribbon" aria-hidden="true" />

      <a
        href="#main-content"
        className="skip-link bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold shadow-md"
      >
        {t.a11y.skipToContent}
      </a>

      {/* Barra principal em 3 zonas separadas por gap-8 */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            handleNavClick('#/');
          }}
          className="inline-flex items-center gap-2.5 font-display text-xl font-semibold tracking-tight text-slate-950 dark:text-white whitespace-nowrap shrink-0"
        >
          <img
            src={LOGO_SRC}
            alt="Emblema ONG CAINE"
            width={36}
            height={36}
            referrerPolicy="no-referrer"
            className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
          />
          <span>ONG CAINE</span>
        </a>

        <nav aria-label="Menu principal" className="hidden lg:flex items-center gap-7">
          {navItems.map((item) => {
            const active = currentRoute === item.route;
            return (
              <a
                key={item.route}
                href={`#${item.route}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(`#${item.route}`);
                }}
                aria-current={active ? 'page' : undefined}
                className={`text-sm font-medium transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b-2 ${
                  active
                    ? 'text-blue-700 dark:text-blue-400 border-blue-600 dark:border-blue-400'
                    : 'text-slate-600 dark:text-slate-300 border-transparent hover:text-slate-950 dark:hover:text-white hover:border-amber-400'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <a
            href="#/equipe"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#/equipe');
            }}
            aria-current={currentRoute === '/equipe' ? 'page' : undefined}
            className={`hidden sm:inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] rounded-lg border text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0 ${
              currentRoute === '/equipe'
                ? 'border-blue-600 bg-blue-600 text-white'
                : 'border-blue-600/35 dark:border-blue-400/35 bg-blue-50/80 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/60'
            }`}
          >
            <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.nav.admin}</span>
          </a>

          <a
            href="#/como-ajudar"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('#/como-ajudar');
            }}
            className="inline-flex items-center justify-center px-4 py-2 min-h-[40px] rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            {t.nav.donateNow}
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? t.a11y.closeMenu : t.a11y.openMenu}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Menu móvel"
          className="lg:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#070b14] px-4 py-3 space-y-1"
        >
          {[
            ...navItems,
            { route: '/como-ajudar' as AppRoute, label: t.nav.howToHelp },
            { route: '/equipe' as AppRoute, label: t.nav.admin },
          ].map((item) => {
            const active = currentRoute === item.route;
            return (
              <a
                key={item.route}
                href={`#${item.route}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavClick(`#${item.route}`);
                }}
                aria-current={active ? 'page' : undefined}
                className={`block px-3 py-2.5 rounded-lg text-sm font-medium ${
                  active
                    ? 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                    : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>
      )}
    </header>
  );
}

/**
 * Faixa operacional de acessibilidade (escala de fonte, tema e idioma) logo abaixo do cabeçalho.
 */
export function AccessibilityUtilityStrip() {
  const {
    language,
    setLanguage,
    theme,
    toggleTheme,
    fontScale,
    decreaseFontScale,
    resetFontScale,
    increaseFontScale,
  } = usePreferences();

  const t = TRANSLATIONS[language];

  return (
    <section
      aria-label="Preferências de leitura e acessibilidade"
      className="w-full bg-slate-100/90 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800 text-xs"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-3">
        <p className="text-slate-600 dark:text-slate-400 hidden sm:block">
          {t.meta.location}
        </p>

        <div className="flex items-center gap-3 ml-auto">
          <div
            className="flex items-center divide-x divide-slate-300 dark:divide-slate-700 border border-slate-300 dark:border-slate-700 rounded-md overflow-hidden bg-white dark:bg-slate-950"
            role="group"
            aria-label={t.a11y.resetFont}
          >
            <button
              type="button"
              onClick={decreaseFontScale}
              disabled={fontScale <= 85}
              aria-label={t.a11y.decreaseFont}
              className="px-2.5 py-1 min-h-[28px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 whitespace-nowrap shrink-0"
            >
              A-
            </button>
            <button
              type="button"
              onClick={resetFontScale}
              aria-label={t.a11y.resetFont}
              className={`px-2.5 py-1 min-h-[28px] font-semibold whitespace-nowrap shrink-0 ${
                fontScale === 100
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              A
            </button>
            <button
              type="button"
              onClick={increaseFontScale}
              disabled={fontScale >= 130}
              aria-label={t.a11y.increaseFont}
              className="px-2.5 py-1 min-h-[28px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-35 whitespace-nowrap shrink-0"
            >
              A+
            </button>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? t.a11y.toggleThemeLight : t.a11y.toggleThemeDark}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[28px] rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium whitespace-nowrap shrink-0"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
                <span>Dark</span>
              </>
            )}
          </button>

          <label htmlFor="lang-select" className="sr-only">
            {t.a11y.languageLabel}
          </label>
          <select
            id="lang-select"
            name="language"
            value={language}
            onChange={(e) => setLanguage(e.target.value as LanguageCode)}
            aria-label={t.a11y.languageLabel}
            className="px-2 py-1 min-h-[28px] rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-medium"
          >
            <option value="pt-BR">PT-BR</option>
            <option value="en">EN</option>
            <option value="es">ES</option>
          </select>
        </div>
      </div>
    </section>
  );
}
