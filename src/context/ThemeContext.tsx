import React, { createContext, useContext, useEffect, useState } from 'react';
import { Appearance } from 'react-native';
import { DARK_THEME, LIGHT_THEME, type ThemePalette } from '../theme/colors';
import { loadJSON, saveJSON } from '../services/storage';

const THEME_STORAGE_KEY = 'sse_todo_theme_mode_v1';

interface ThemeContextValue {
  isDark: boolean;
  isThemeReady: boolean;
  theme: ThemePalette;
  toggleTheme: () => void;
  setDarkMode: (value: boolean) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isDark, setIsDark] = useState<boolean>(() => Appearance.getColorScheme() === 'dark');
  const [isThemeReady, setIsThemeReady] = useState(false);

  useEffect(() => {
    loadJSON<'light' | 'dark'>(THEME_STORAGE_KEY)
      .then(saved => {
        if (saved === 'dark') setIsDark(true);
        else if (saved === 'light') setIsDark(false);
      })
      .finally(() => setIsThemeReady(true));
  }, []);

  const setDarkMode = (value: boolean) => {
    setIsDark(value);
    void saveJSON(THEME_STORAGE_KEY, value ? 'dark' : 'light');
  };

  const toggleTheme = () => setDarkMode(!isDark);

  return (
    <ThemeContext.Provider
      value={{
        isDark,
        isThemeReady,
        theme: isDark ? DARK_THEME : LIGHT_THEME,
        toggleTheme,
        setDarkMode,
      }}>
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
