import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';

describe('Phase 3 Operator Pages (Dashboard, Alerts, Login)', () => {
  it('renders Live Dashboard with chart/table toggle and mode controls', () => {
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: /Live Drainage Dashboard/i })).toBeInTheDocument();
    const toggleBtn = screen.getByRole('button', { name: /View as table/i });
    fireEvent.click(toggleBtn);
    expect(screen.getByRole('button', { name: /View as chart/i })).toBeInTheDocument();
  });

  it('renders Maintenance Alerts queue, filters, and detail drawer', () => {
    render(
      <MemoryRouter initialEntries={['/alerts']}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: /Maintenance Alerts/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Inspect' }));
    expect(screen.getByRole('region', { name: /Selected alert details/i })).toBeInTheDocument();
  });

  it('renders Operator Sign In form with client validation', () => {
    render(
      <MemoryRouter initialEntries={['/login']}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: /Sign in/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/Email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Password/i)).toBeInTheDocument();
  });
});
