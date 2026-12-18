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
    expect(
      screen.getAllByText(/Illustrative photo, not our data\./i).length,
    ).toBeGreaterThanOrEqual(4);
    expect(screen.getByText(/Prototype photo coming/i)).toBeInTheDocument();

    const imgs = document.querySelectorAll('.media-figure__img');
    expect(imgs.length).toBe(4);
    imgs.forEach((img) => {
      expect(img.getAttribute('loading')).toBe('lazy');
      expect(img.getAttribute('width')).toBeTruthy();
      expect(img.getAttribute('height')).toBeTruthy();
      expect(img.getAttribute('alt')).toBeTruthy();
    });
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
      '/image-credits',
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

  it('links Image credits from the footer and renders Wikimedia Commons licences', () => {
    render(
      <MemoryRouter initialEntries={['/image-credits']}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByRole('link', { name: /Image credits/i })).toHaveAttribute(
      'href',
      '/image-credits',
    );
    expect(screen.getByText(/Jay Bergesen/i)).toBeInTheDocument();
    expect(screen.getByText(/CC BY 2\.0/i)).toBeInTheDocument();
  });
});
