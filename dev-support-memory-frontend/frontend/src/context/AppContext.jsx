import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const AppContext = createContext(null);

const DEFAULT_SETTINGS = {
  name: 'Alex Rivera',
  email: 'alex@example.com',
  role: 'Full-stack developer',
  languages: ['JavaScript', 'Python'],
  frameworks: ['React', 'FastAPI'],
  answerStyle: 'steps-with-code',
  notifyResolved: true,
  weeklyDigest: false,
  rememberHistory: true,
};

const read = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

export function AppProvider({ children }) {
  const [theme, setThemeState] = useState(() => read('dsma-theme-json', 'dark'));
  const [settings, setSettings] = useState(() => ({ ...DEFAULT_SETTINGS, ...read('dsma-settings', {}) }));

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.classList.toggle('light', theme === 'light');
    try {
      localStorage.setItem('dsma-theme', theme);
      localStorage.setItem('dsma-theme-json', JSON.stringify(theme));
    } catch {
      /* storage unavailable */
    }
  }, [theme]);

  const setTheme = useCallback((t) => setThemeState(t), []);
  const toggleTheme = useCallback(() => setThemeState((t) => (t === 'dark' ? 'light' : 'dark')), []);

  const saveSettings = useCallback((next) => {
    setSettings(next);
    try {
      localStorage.setItem('dsma-settings', JSON.stringify(next));
    } catch {
      /* storage unavailable */
    }
  }, []);

  const value = useMemo(
    () => ({ theme, setTheme, toggleTheme, settings, saveSettings }),
    [theme, setTheme, toggleTheme, settings, saveSettings],
  );
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => useContext(AppContext);
