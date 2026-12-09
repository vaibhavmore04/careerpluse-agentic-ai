import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { AssistLangSchema } from '@content/schemas/curriculum';
import { z } from 'zod';

export type ThemeMode = 'dark' | 'light';
export type AssistLang = z.infer<typeof AssistLangSchema>;

interface ThemeContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  assistLang: AssistLang;
  setAssistLang: (lang: AssistLang) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('cp_ai_theme');
    return saved === 'light' ? 'light' : 'dark';
  });

  const [assistLang, setAssistLangState] = useState<AssistLang>(() => {
    const saved = localStorage.getItem('cp_ai_assist_lang');
    return saved === 'hinglish' || saved === 'mr' ? saved : 'en';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('cp_ai_theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const setAssistLang = (lang: AssistLang) => {
    setAssistLangState(lang);
    localStorage.setItem('cp_ai_assist_lang', lang);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, assistLang, setAssistLang }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider');
  return ctx;
}
