import { useEffect, useState, type ReactNode } from 'react';
import type { DataMode, ModeStatusMeta, ThemeMode } from '../types/mode';
import { AppContext } from './appContextValue';

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  const stored = window.localStorage.getItem('an_theme');
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<DataMode>('SIMULATED');
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [modeMeta, setModeMeta] = useState<ModeStatusMeta>({
    mode: 'SIMULATED',
    deviceId: null,
    lastSeenSeconds: null,
    isStale: false,
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    window.localStorage.setItem('an_theme', theme);
  }, [theme]);

  const handleSetMode = (next: DataMode) => {
    setMode(next);
    setModeMeta((prev) => ({ ...prev, mode: next }));
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <AppContext.Provider
      value={{
        mode,
        setMode: handleSetMode,
        theme,
        toggleTheme,
        modeMeta,
        setModeMeta,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
