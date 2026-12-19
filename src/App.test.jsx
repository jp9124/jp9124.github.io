import { fireEvent, render, screen } from '@testing-library/react';
import App from './App';
import { projects } from './data';

beforeEach(() => {
  window.scrollTo = vi.fn();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  window.localStorage.clear();
  delete document.documentElement.dataset.theme;
  window.history.pushState({}, '', '/');
});

test('renders portfolio navigation', () => {
  render(<App />);
  expect(screen.getAllByText(/jung park/i).length).toBeGreaterThan(0);
  expect(screen.getByRole('link', { name: 'Projects' })).toBeInTheDocument();
});

test('renders a linked card for every project', () => {
  render(<App />);
  projects.forEach(({ name, link }) => {
    expect(screen.getByRole('heading', { name }).closest('a')).toHaveAttribute(
      'href',
      link,
    );
  });
});

test('saves the theme only when the toggle is used', () => {
  render(<App />);
  expect(window.localStorage.getItem('theme-choice')).toBeNull();

  fireEvent.click(screen.getByRole('button', { name: /switch to dark/i }));
  expect(document.documentElement.dataset.theme).toBe('dark');
  expect(window.localStorage.getItem('theme-choice')).toBe('dark');
});

test('renders the decorative snowfall overlay', () => {
  const { container } = render(<App />);
  const canvas = container.querySelector('canvas.snowfall-canvas');
  expect(canvas).toBeInTheDocument();
  expect(canvas).toHaveAttribute('aria-hidden', 'true');
});
