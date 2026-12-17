import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';

describe('Phase 4 Pages (Build & Cost, Judges Mode)', () => {
  it('renders Build and Cost BOM with honest estimate tags', () => {
    render(
      <MemoryRouter initialEntries={['/build-and-cost']}>
        <App />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { name: /Build Guide & Prototype Cost/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Real retail listing/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Estimate/i).length).toBeGreaterThan(3);
  });

  it('renders Judges Mode pitch stepper and real vs future table', () => {
    render(
      <MemoryRouter initialEntries={['/judges']}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByRole('heading', { name: /Judges Mode/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /4\. Evidence/i }));
    expect(
      screen.getByRole('heading', { name: /Honest Validation Boundary/i }),
    ).toBeInTheDocument();
    expect(screen.getAllByText(/Not yet measured/i).length).toBeGreaterThan(0);
  });
});
