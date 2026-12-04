import { useEffect, useRef } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { AccessibilityUtilityStrip, Header } from './components/Header';
import { PreferencesProvider, usePreferences } from './context/PreferencesContext';
import { useHashRoute, type AppRoute } from './hooks/useHashRoute';
import { TRANSLATIONS } from './i18n/translations';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { HowToHelpPage } from './pages/HowToHelpPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { TransparencyPage } from './pages/TransparencyPage';

/**
 * Shell principal do aplicativo institucional da ONG CAINE.
 * Sincroniza parâmetros da URL (área de terapia, categoria de projeto e contato) e mantém foco acessível.
 */
function AppShell() {
  const { language } = usePreferences();
  const { route, query, navigate } = useHashRoute();
  const mainRef = useRef<HTMLElement>(null);
  const t = TRANSLATIONS[language];

  const pageTitles: Record<AppRoute, string> = {
    '/': `${t.nav.home} — ONG CAINE`,
    '/sobre-nos': `${t.nav.about} — ONG CAINE`,
    '/projetos': `${t.nav.projects} — ONG CAINE`,
    '/transparencia': `${t.nav.transparency} — ONG CAINE`,
    '/como-ajudar': `${t.nav.howToHelp} — ONG CAINE`,
    '/contato': `${t.nav.contact} — ONG CAINE`,
    '/equipe': `${t.nav.admin} — ONG CAINE`,
  };

  useEffect(() => {
    document.title = pageTitles[route] || 'ONG CAINE';
  }, [route, language]);

  const handleNavigate = (target: string) => {
    navigate(target);
    window.requestAnimationFrame(() => {
      mainRef.current?.focus();
    });
  };

  const renderPage = () => {
    switch (route) {
      case '/sobre-nos':
        return <AboutPage onNavigate={handleNavigate} />;
      case '/projetos':
        return (
          <ProjectsPage
            initialCategory={query.get('categoria')}
            onSelectCategory={(cat) => {
              navigate(cat === 'all' ? '#/projetos' : `#/projetos?categoria=${cat}`);
            }}
          />
        );
      case '/transparencia':
        return <TransparencyPage />;
      case '/como-ajudar':
        return <HowToHelpPage onNavigate={handleNavigate} />;
      case '/contato':
        return <ContactPage initialCategory={query.get('categoria')} />;
      case '/equipe':
        return <AdminPage />;
      case '/':
      default:
        return (
          <HomePage
            initialArea={query.get('area')}
            onNavigate={handleNavigate}
          />
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#070b14] text-slate-900 dark:text-slate-100">
      <div aria-live="polite" className="sr-only">
        {`${t.a11y.navAnnouncement} ${pageTitles[route]}`}
      </div>

      <Header currentRoute={route} onNavigate={handleNavigate} />

      <AccessibilityUtilityStrip />

      <main
        id="main-content"
        ref={mainRef}
        tabIndex={-1}
        className="flex-1 focus:outline-none focus-visible:outline-2 focus-visible:outline-blue-600"
      >
        {renderPage()}
      </main>

      <Footer onNavigate={handleNavigate} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PreferencesProvider>
        <AppShell />
      </PreferencesProvider>
    </ErrorBoundary>
  );
}
