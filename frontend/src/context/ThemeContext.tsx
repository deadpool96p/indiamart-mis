import React, { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';

interface ThemeContextType {
  theme: string;
  darkMode: boolean;
  graphScale: number;
  setTheme: (theme: string) => void;
  setDarkMode: (dark: boolean) => void;
  setGraphScale: (scale: number) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'default',
  darkMode: false,
  graphScale: 100,
  setTheme: () => {},
  setDarkMode: () => {},
  setGraphScale: () => {},
});

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider: React.FC<{children: ReactNode}> = ({ children }) => {
  const [theme, setThemeState] = useState(localStorage.getItem('theme') || 'default');
  const [darkMode, setDarkModeState] = useState(localStorage.getItem('darkMode') === 'true');
  const [graphScale, setGraphScaleState] = useState(Number(localStorage.getItem('graphScale')) || 100);

  useEffect(() => {
    document.body.classList.remove('theme-highcontrast', 'dark', 'theme-ocean', 'theme-forest', 'theme-sunset', 'theme-lavender');
    document.documentElement.classList.remove('theme-highcontrast', 'dark', 'theme-ocean', 'theme-forest', 'theme-sunset', 'theme-lavender');
    
    if (theme === 'highcontrast') {
      document.body.classList.add('theme-highcontrast');
      document.documentElement.classList.add('theme-highcontrast');
    } else if (theme === 'ocean') {
      document.body.classList.add('theme-ocean');
      document.documentElement.classList.add('theme-ocean');
    } else if (theme === 'forest') {
      document.body.classList.add('theme-forest');
      document.documentElement.classList.add('theme-forest');
    } else if (theme === 'sunset') {
      document.body.classList.add('theme-sunset');
      document.documentElement.classList.add('theme-sunset');
    } else if (theme === 'lavender') {
      document.body.classList.add('theme-lavender');
      document.documentElement.classList.add('theme-lavender');
    } else if (theme === 'dark' || darkMode) {
      document.body.classList.add('dark');
      document.documentElement.classList.add('dark');
    }
  }, [theme, darkMode]);

  const setTheme = (newTheme: string) => {
    localStorage.setItem('theme', newTheme);
    setThemeState(newTheme);
  };

  const setDarkMode = (isDark: boolean) => {
    localStorage.setItem('darkMode', String(isDark));
    setDarkModeState(isDark);
  };

  const setGraphScale = (scale: number) => {
    localStorage.setItem('graphScale', String(scale));
    setGraphScaleState(scale);
  };

  return (
    <ThemeContext.Provider value={{ theme, darkMode, graphScale, setTheme, setDarkMode, setGraphScale }}>
      {children}
    </ThemeContext.Provider>
  );
};
