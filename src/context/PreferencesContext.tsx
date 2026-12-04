import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type LanguageCode = 'pt-BR' | 'en' | 'es';
export type ThemeMode = 'light' | 'dark';
export type FontScale = 85 | 100 | 115 | 130;

export const FONT_SCALES: readonly FontScale[] = [85, 100, 115, 130];

interface PreferencesContextValue {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
  fontScale: FontScale;
  increaseFontScale: () => void;
  decreaseFontScale: () => void;
  resetFontScale: () => void;
}

// Chaves e escalas de acessibilidade suportadas (idioma, tema claro/escuro e tamanho de fonte)
const STORAGE_KEY = 'ong_caine_preferences_v1';

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

// Carrega preferências salvas localmente ou detecta tema inicial do sistema operacional
function loadStoredPreferences(): { language: LanguageCode; theme: ThemeMode; fontScale: FontScale } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<{
        language: LanguageCode;
        theme: ThemeMode;
        fontScale: FontScale;
      }>;
      const language: LanguageCode =
        parsed.language === 'en' || parsed.language === 'es' || parsed.language === 'pt-BR'
          ? parsed.language
          : 'pt-BR';
      const theme: ThemeMode = parsed.theme === 'dark' || parsed.theme === 'light' ? parsed.theme : 'light';
      const fontScale: FontScale = FONT_SCALES.includes(parsed.fontScale as FontScale)
        ? (parsed.fontScale as FontScale)
        : 100;
      return { language, theme, fontScale };
    }
  } catch {
    // Ignore localStorage failure
  }
  const prefersDark =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches;
  return { language: 'pt-BR', theme: prefersDark ? 'dark' : 'light', fontScale: 100 };
}

/**
 * Provedor global de acessibilidade e preferências do visitante.
 * Aplica idioma (`html[lang]`), tema (`dark`) e escala de fonte em tempo real.
 */
export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const initial = useMemo(() => loadStoredPreferences(), []);
  const [language, setLanguage] = useState<LanguageCode>(initial.language);
  const [theme, setTheme] = useState<ThemeMode>(initial.theme);
  const [fontScale, setFontScale] = useState<FontScale>(initial.fontScale);

  // Sincroniza atributos do elemento raiz (<html>) e persiste escolhas no navegador
  useEffect(() => {
    const root = document.documentElement;
    root.lang = language;
    root.dataset.theme = theme;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.style.fontSize = `${fontScale}%`;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ language, theme, fontScale }));
    } catch {
      // Ignore storage quota errors
    }
  }, [language, theme, fontScale]);

  const value = useMemo<PreferencesContextValue>(() => {
    return {
      language,
      setLanguage,
      theme,
      setTheme,
      toggleTheme: () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light')),
      fontScale,
      increaseFontScale: () =>
        setFontScale((prev) => {
          const idx = FONT_SCALES.indexOf(prev);
          return idx < FONT_SCALES.length - 1 ? FONT_SCALES[idx + 1] : prev;
        }),
      decreaseFontScale: () =>
        setFontScale((prev) => {
          const idx = FONT_SCALES.indexOf(prev);
          return idx > 0 ? FONT_SCALES[idx - 1] : prev;
        }),
      resetFontScale: () => setFontScale(100),
    };
  }, [language, theme, fontScale]);

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences(): PreferencesContextValue {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error('usePreferences must be used within PreferencesProvider');
  }
  return ctx;
}
