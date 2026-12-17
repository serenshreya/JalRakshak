import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App';

describe('Phase 5 P1, Open Data & Governance Pages', () => {
  it('renders Problem page with cited Vadodara and health context', () => {
    render(
      <MemoryRouter initialEntries={['/problem']}>
        <App />
      </MemoryRouter>,
    );
    expect(
      screen.getByRole('heading', { name: /Problem & Vadodara Case Context/i }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Ajwa crossroads towards Sikandarpura/i)).toBeInTheDocument();
  });

  it('renders Experiments page in honest empty state before real runs exist', () => {
    render(
      <MemoryRouter initialEntries={['/experiments']}>
        <App />
      </MemoryRouter>,
    );
    expect(
      screen.getByText(/0 \/ 40 runs recorded — Accuracy: Not yet measured/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/Disabled \(needs ≥ 40 real E01–E08 runs\)/i)).toBeInTheDocument();
  });

  it('renders Open Data, Business, FAQ, and References pages cleanly', () => {
    for (const path of [
      '/open-data',
      '/business',
      '/faq',
      '/glossary',
      '/references',
      '/privacy',
      '/terms',
      '/feedback',
    ]) {
      const { unmount } = render(
        <MemoryRouter initialEntries={[path]}>
          <App />
        </MemoryRouter>,
      );
      expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
      unmount();
    }
  });
});
