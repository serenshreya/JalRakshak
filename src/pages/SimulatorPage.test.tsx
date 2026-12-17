import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';

describe('Phase 2 Pages (Home, Simulator, How It Works)', () => {
  it('renders Home before/after and 3-situations comparison without banned hype copy', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      /Detect drain blockages before stormwater floods the road/i,
    );
    expect(screen.getByText(/Three situations that look the same/i)).toBeInTheDocument();
    expect(screen.queryByText(/revolutionizing/i)).not.toBeInTheDocument();
  });

  it('switches simulator scenarios and triggers diagnostic pulse', () => {
    render(
      <MemoryRouter initialEntries={['/simulator']}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByText(/Simulation: not measured data/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Inlet \/ grate blockage/i }));
    expect(
      screen.getByRole('heading', { name: /INLET \/ GRATE BLOCKAGE SUSPECTED/i }),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Normal flow/i }));
    fireEvent.click(screen.getByRole('button', { name: /Run diagnostic test/i }));
    expect(screen.getByText(/FLAP OPEN — PULSE INJECTED/i)).toBeInTheDocument();
  });

  it('renders How It Works flowchart and OSI 7-layer list', () => {
    render(
      <MemoryRouter initialEntries={['/how-it-works']}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: /How JalRakshak Works/i })).toBeInTheDocument();
    expect(screen.getByText(/L7 · Application/i)).toBeInTheDocument();
    expect(screen.getByText(/L1 · Physical/i)).toBeInTheDocument();
  });
});
