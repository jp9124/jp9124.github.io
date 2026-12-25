import { fireEvent, render, screen, within } from '@testing-library/react';
import App from './App';
import { isWinterSeason } from './Snowfall';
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

test('renders the decorative snowfall overlay and lets visitors toggle it', () => {
  window.localStorage.setItem('snow-choice', 'on');
  const { container } = render(<App />);
  const canvas = container.querySelector('canvas.snowfall-canvas');
  expect(canvas).toBeInTheDocument();
  expect(canvas).toHaveAttribute('aria-hidden', 'true');

  fireEvent.click(screen.getByRole('button', { name: /disable snowfall/i }));
  expect(container.querySelector('canvas.snowfall-canvas')).not.toBeInTheDocument();
  expect(window.localStorage.getItem('snow-choice')).toBe('off');

  fireEvent.click(screen.getByRole('button', { name: /enable snowfall/i }));
  expect(container.querySelector('canvas.snowfall-canvas')).toBeInTheDocument();
  expect(window.localStorage.getItem('snow-choice')).toBe('on');
});

test('detects winter months for seasonal snowfall default', () => {
  expect(isWinterSeason(new Date(2026, 11, 18))).toBe(true);
  expect(isWinterSeason(new Date(2026, 0, 15))).toBe(true);
  expect(isWinterSeason(new Date(2026, 1, 10))).toBe(true);
  expect(isWinterSeason(new Date(2026, 6, 15))).toBe(false);
});

test('includes a skip-to-content link and scrolls when re-clicking active nav link', () => {
  const scrollIntoView = vi.fn();
  Element.prototype.scrollIntoView = scrollIntoView;

  render(<App />);
  expect(screen.getByRole('link', { name: /skip to content/i })).toHaveAttribute(
    'href',
    '#main-content',
  );

  const projectsLink = screen.getByRole('link', { name: 'Projects' });
  fireEvent.click(projectsLink);
  fireEvent.click(projectsLink);
  expect(scrollIntoView).toHaveBeenCalledTimes(2);
});

test('lazy-loads WebP project images', () => {
  render(<App />);
  projects.forEach(({ name }) => {
    const img = screen.getByRole('img', { name });
    expect(img).toHaveAttribute('loading', 'lazy');
    expect(img.getAttribute('src')).toMatch(/\.webp$/);
  });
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

  const filters = within(
    screen.getByRole('group', { name: /filter projects/i }),
  );
  const allButton = filters.getByRole('button', { name: /^all/i });
  const javaButton = filters.getByRole('button', { name: /^java/i });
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

test('opens the interactive Subway Screen Plus demo from the project card', () => {
  render(<App />);
  fireEvent.click(
    screen.getByRole('heading', { name: 'Subway Screen Plus' }).closest('a'),
  );
  expect(
    screen.getByLabelText(/subway screen plus live display/i),
  ).toBeInTheDocument();
  expect(screen.getByText('Network map')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /back to projects/i })).toBeInTheDocument();
});

test('opens the interactive Animal Rescue Scheduler demo and resolves a simulated conflict', () => {
  render(<App />);
  fireEvent.click(
    screen.getByRole('heading', { name: 'Animal Rescue Scheduler' }).closest('a'),
  );
  expect(
    screen.getByRole('heading', { name: 'Daily Volunteer Schedule' }),
  ).toBeInTheDocument();
  expect(screen.getByText(/work scheduled/i)).toBeInTheDocument();

  fireEvent.click(screen.getByRole('button', { name: /simulate conflict/i }));
  expect(
    screen.getByRole('heading', { name: /schedule could not be completed/i }),
  ).toBeInTheDocument();
  const applyButtons = screen.getAllByRole('button', {
    name: /apply fix & regenerate/i,
  });
  expect(applyButtons.length).toBeGreaterThan(0);
  fireEvent.click(applyButtons[0]);
  expect(screen.getByText(/work scheduled/i)).toBeInTheDocument();
});
