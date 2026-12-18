function normalizeBaseUrl(raw?: string): string | null {
  if (!raw || !raw.trim()) return null;
  return raw.trim().replace(/\/+$/, '');
}

function isLocalHostname(urlStr: string): boolean {
  try {
    const parsed = new URL(urlStr);
    return parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
  } catch {
    return urlStr.includes('localhost') || urlStr.includes('127.0.0.1');
  }
}

export function getApiBaseUrl(): string {
  return (
    normalizeBaseUrl(import.meta.env.VITE_API_BASE_URL as string | undefined) ??
    'http://localhost:8000'
  );
}

export function buildLiveWsUrl(opts?: {
  apiBase?: string;
  wsBase?: string;
  pageProtocol?: string;
  isProd?: boolean;
}): string {
  const apiBase = normalizeBaseUrl(opts?.apiBase ?? getApiBaseUrl()) ?? 'http://localhost:8000';
  const explicitWs = normalizeBaseUrl(
    opts?.wsBase ?? (import.meta.env.VITE_WS_BASE_URL as string | undefined),
  );
  const isProd = opts?.isProd ?? import.meta.env.PROD;
  const isHttpsPage =
    (opts?.pageProtocol ?? (typeof window !== 'undefined' ? window.location.protocol : '')) ===
    'https:';

  let baseWs = explicitWs;
  if (!baseWs) {
    if (apiBase.startsWith('https://')) {
      baseWs = `wss://${apiBase.slice('https://'.length)}`;
    } else if (apiBase.startsWith('http://')) {
      baseWs = `ws://${apiBase.slice('http://'.length)}`;
    } else {
      baseWs = apiBase;
    }
  }

  // Enforce wss:// in production or over HTTPS pages (never downgrade non-localhost traffic to ws://)
  if ((isProd || isHttpsPage) && baseWs.startsWith('ws://') && !isLocalHostname(baseWs)) {
    baseWs = `wss://${baseWs.slice('ws://'.length)}`;
  }

  return `${baseWs}/ws/live`;
}

const API_BASE = getApiBaseUrl();

export interface ApiReading {
  id: number;
  device_id: string;
  ts_utc: string;
  upstream_cm: number;
  downstream_cm: number;
  tank_cm: number;
  road_wet: boolean;
  pump_state: boolean;
  servo_state: boolean;
  mode: 'LIVE' | 'SIMULATED' | 'REPLAY';
}

export interface ApiAlertEvent {
  id: number;
  from_status: string;
  to_status: string;
  note: string;
  ts: string;
}

export interface ApiAlert {
  id: number;
  drain_id: string;
  diagnostic_id: number | null;
  priority: 'LOW' | 'MEDIUM' | 'HIGH';
  status: 'NEW' | 'ACKNOWLEDGED' | 'DISPATCHED' | 'RESOLVED' | 'FALSE_ALARM';
  condition: string;
  upstream_cm: number;
  downstream_cm: number;
  discharge_lpm: number;
  recommended_action: string;
  mode: 'LIVE' | 'SIMULATED' | 'REPLAY';
  created_at: string;
  updated_at: string;
  events: ApiAlertEvent[];
}

export interface ApiDiagnostic {
  id: number;
  device_id: string;
  started_at: string;
  recovery_time_s: number | null;
  discharge_lpm: number;
  result: string;
  confidence_note: string;
  mode: string;
}

export interface ReplayFrame {
  tick: number;
  phase: string;
  upstream_cm: number;
  downstream_cm: number;
  tank_cm: number;
  road_wet: boolean;
  pump_state: boolean;
  servo_state: boolean;
  recovery_time_s: number | null;
}

export interface AuthUser {
  id: number;
  email: string;
  role: 'admin' | 'operator' | 'viewer';
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });
  if (!res.ok) {
    let message = `HTTP ${res.status}`;
    try {
      const body = (await res.json()) as { detail?: string };
      if (body.detail) message = body.detail;
    } catch {
      // ignore non-JSON error
    }
    throw new Error(message);
  }
  return (await res.json()) as T;
}

export function getLiveWsUrl(): string {
  return buildLiveWsUrl();
}

export function getAlertsExportUrl(): string {
  return `${API_BASE}/api/alerts/export.csv`;
}

export const api = {
  health: () => apiFetch<{ status: string; devices_online: number }>('/api/health'),
  me: () => apiFetch<{ authenticated: boolean; user: AuthUser | null }>('/api/auth/me'),
  login: (email: string, password: string) =>
    apiFetch<AuthUser>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  logout: () => apiFetch<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),
  readings: (mode?: string, limit = 40) =>
    apiFetch<ApiReading[]>(
      `/api/readings?limit=${limit}${mode ? `&mode=${encodeURIComponent(mode)}` : ''}`,
    ),
  diagnostics: (mode?: string, limit = 20) =>
    apiFetch<ApiDiagnostic[]>(
      `/api/diagnostics?limit=${limit}${mode ? `&mode=${encodeURIComponent(mode)}` : ''}`,
    ),
  alerts: (params: Record<string, string>) => {
    const qs = new URLSearchParams(params).toString();
    return apiFetch<ApiAlert[]>(`/api/alerts${qs ? `?${qs}` : ''}`);
  },
  transitionAlert: (id: number, to_status: string, note: string) =>
    apiFetch<{ id: number; status: string }>(`/api/alerts/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ to_status, note }),
    }),
  replayFrames: () =>
    apiFetch<{ mode: string; note: string; frames: ReplayFrame[] }>('/api/replay/frames'),
  triggerTestCommand: (deviceId: string) =>
    apiFetch<{ queued: boolean; delivered_over_ws: boolean }>(
      `/api/devices/${encodeURIComponent(deviceId)}/commands/test`,
      { method: 'POST' },
    ),
};
