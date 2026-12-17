import { createContext, useContext } from 'react';
import type { DataMode, ModeStatusMeta, ThemeMode } from '../types/mode';

export interface AppContextValue {
  mode: DataMode;
  setMode: (mode: DataMode) => void;
  theme: ThemeMode;
  toggleTheme: () => void;
  modeMeta: ModeStatusMeta;
  setModeMeta: (meta: ModeStatusMeta) => void;
}

export const AppContext = createContext<AppContextValue | undefined>(undefined);

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppContext must be used inside AppProvider');
  }
  return ctx;
}
