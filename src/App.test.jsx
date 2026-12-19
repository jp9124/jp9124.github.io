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

test('renders updated contact email and resume links', () => {
  render(<App />);
  const emailLinks = screen.getAllByRole('link', { name: 'Email' });
  expect(emailLinks.length).toBeGreaterThanOrEqual(2);
  emailLinks.forEach((link) => {
    expect(link).toHaveAttribute('href', 'mailto:jungpark.2002@gmail.com');
  });

  const resumeLinks = screen.getAllByRole('link', { name: 'Resume' });
  expect(resumeLinks.length).toBeGreaterThanOrEqual(2);
  resumeLinks.forEach((link) => {
    expect(link).toHaveAttribute('href', '/Jung_Park_Resume.pdf');
  });
});

test('filters projects by category', () => {
  render(<App />);

  const allButton = screen.getByRole('button', { name: /all/i });
  const javaButton = screen.getByRole('button', { name: /java/i });
  expect(allButton).toHaveAttribute('aria-pressed', 'true');
  expect(javaButton).toHaveAttribute('aria-pressed', 'false');

  fireEvent.click(javaButton);
  expect(javaButton).toHaveAttribute('aria-pressed', 'true');
  expect(allButton).toHaveAttribute('aria-pressed', 'false');
  expect(
    screen.getByRole('heading', { name: 'Animal Rescue Scheduler' }),
  ).toBeInTheDocument();
  expect(
    screen.getByRole('heading', { name: 'Subway Screen Plus' }),
  ).toBeInTheDocument();
  expect(screen.queryByRole('heading', { name: 'Pong' })).not.toBeInTheDocument();

  fireEvent.click(allButton);
  expect(screen.getByRole('heading', { name: 'Pong' })).toBeInTheDocument();
});
