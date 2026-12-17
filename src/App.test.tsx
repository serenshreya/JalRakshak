import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from './App';
import { BRAND } from './config/brand';

describe('Aarogya Niriksha / JalRakshak Phase 1 Shell', () => {
  it('renders brand home and keeps module tagline honest', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    expect(
      screen.getAllByText((text) => text.includes(BRAND.moduleTagline)).length,
    ).toBeGreaterThan(0);
    expect(screen.queryByText(/Breathe Better/i)).not.toBeInTheDocument();
  });

  it('switches telemetry mode banner between SIMULATED, REPLAY, and LIVE', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByRole('status')).toHaveTextContent(/SIMULATED:/i);
    fireEvent.click(screen.getByRole('button', { name: 'REPLAY' }));
    expect(screen.getByRole('status')).toHaveTextContent(/DEMO REPLAY:/i);
    fireEvent.click(screen.getByRole('button', { name: 'LIVE' }));
    expect(screen.getByRole('status')).toHaveTextContent(/LIVE:/i);
  });

  it('renders 404 page on unknown path', () => {
    render(
      <MemoryRouter initialEntries={['/unknown-route-xyz']}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: /Page not found/i })).toBeInTheDocument();
  });
});
