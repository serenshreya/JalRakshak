import { buildLiveWsUrl, getApiBaseUrl } from './api';

describe('Deployment API and WebSocket URL resolution', () => {
  it('defaults API base to http://localhost:8000 in local dev', () => {
    expect(getApiBaseUrl()).toBe('http://localhost:8000');
  });

  it('derives wss:// automatically when backend URL uses https://', () => {
    expect(
      buildLiveWsUrl({
        apiBase: 'https://jalrakshak-api.onrender.com/',
        wsBase: '',
        isProd: true,
        pageProtocol: 'https:',
      }),
    ).toBe('wss://jalrakshak-api.onrender.com/ws/live');
  });

  it('upgrades ws:// to wss:// in production when host is non-localhost', () => {
    expect(
      buildLiveWsUrl({
        apiBase: 'https://jalrakshak-api.onrender.com',
        wsBase: 'ws://jalrakshak-api.onrender.com',
        isProd: true,
        pageProtocol: 'https:',
      }),
    ).toBe('wss://jalrakshak-api.onrender.com/ws/live');
  });

  it('keeps ws://localhost:8000 in local development', () => {
    expect(
      buildLiveWsUrl({
        apiBase: 'http://localhost:8000',
        wsBase: '',
        isProd: false,
        pageProtocol: 'http:',
      }),
    ).toBe('ws://localhost:8000/ws/live');
  });
});
