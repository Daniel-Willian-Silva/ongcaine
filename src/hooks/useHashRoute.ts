import { useCallback, useEffect, useState } from 'react';

/**
 * Hook de roteamento baseado em hash (#/...), garantindo funcionamento
 * consistente tanto em desenvolvimento local quanto em hospedagem estática.
 */
export type AppRoute =
  | '/'
  | '/sobre-nos'
  | '/projetos'
  | '/transparencia'
  | '/como-ajudar'
  | '/contato'
  | '/equipe';

const VALID_ROUTES: readonly AppRoute[] = [
  '/',
  '/sobre-nos',
  '/projetos',
  '/transparencia',
  '/como-ajudar',
  '/contato',
  '/equipe',
];

// Interpreta o hash atual e extrai rota válida e parâmetros de consulta (ex.: ?categoria=alimentos)
function parseHashRoute(hash: string): { route: AppRoute; query: URLSearchParams } {
  const cleaned = hash.replace(/^#/, '') || '/';
  const [rawPath, rawSearch] = cleaned.split('?');
  const normalizedPath = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
  const route = VALID_ROUTES.includes(normalizedPath as AppRoute)
    ? (normalizedPath as AppRoute)
    : '/';
  return {
    route,
    query: new URLSearchParams(rawSearch || ''),
  };
}

export function useHashRoute() {
  const [state, setState] = useState(() =>
    typeof window !== 'undefined'
      ? parseHashRoute(window.location.hash)
      : { route: '/' as AppRoute, query: new URLSearchParams() },
  );

  useEffect(() => {
    const onHashChange = () => {
      setState(parseHashRoute(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((target: string) => {
    const formatted = target.startsWith('#') ? target : `#${target}`;
    if (window.location.hash === formatted) {
      setState(parseHashRoute(formatted));
      window.scrollTo({ top: 0, behavior: 'auto' });
    } else {
      window.location.hash = formatted;
    }
  }, []);

  return {
    route: state.route,
    query: state.query,
    navigate,
  };
}
