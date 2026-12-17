export type DataMode = 'LIVE' | 'SIMULATED' | 'REPLAY';

export type ThemeMode = 'light' | 'dark';

export interface ModeStatusMeta {
  mode: DataMode;
  deviceId: string | null;
  lastSeenSeconds: number | null;
  isStale: boolean;
}
