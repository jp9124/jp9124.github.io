import "./App.css";
import { useEffect, useState } from "react";
import Snowfall, { isWinterSeason } from "./Snowfall";
import SubwayScreenDemo from "./demos/subway-screen/SubwayScreenDemo";
import AnimalRescueDemo from "./demos/animal-rescue/AnimalRescueDemo";
import {
  projectCategories,
  projects,
  experience,
  volunteeringExperience,
  education,
} from "./data";

const DEMOS = {
  "subway-screen-plus": {
    slug: "subway-screen-plus",
    title: "Subway Screen Plus",
    subtitle: "Interactive web demo of the Java Swing subway display system",
    otherSlug: "animal-rescue-scheduler",
    otherTitle: "Animal Rescue Scheduler",
    repo: null,
  },
  "animal-rescue-scheduler": {
    slug: "animal-rescue-scheduler",
    title: "Animal Rescue Scheduler",
    subtitle: "Interactive web demo of the Java Swing wildlife rescue scheduler",
    otherSlug: "subway-screen-plus",
    otherTitle: "Subway Screen Plus",
    repo: "https://github.com/jp9124/animal-rescue-scheduler",
  },
};

function getDemoSlugFromHash(hash) {
  const match = /^#\/demo\/([a-z0-9-]+)$/.exec(hash || "");
  return match && DEMOS[match[1]] ? match[1] : null;
}

const EMAIL = "jungpark.2002@gmail.com";
const RESUME_URL = "/Jung_Park_Resume.pdf";
const BUILD_DATE =
  typeof __BUILD_DATE__ !== "undefined" ? __BUILD_DATE__ : "";
const BUILD_YEAR =
  typeof __BUILD_YEAR__ !== "undefined"
    ? __BUILD_YEAR__
    : new Date().getFullYear();

const skillGroups = [
  {
    label: "Languages",
    items: ["JavaScript", "TypeScript", "Python", "Java", "C", "C++", "Rust"],
  },
  {
    label: "Web & Mobile",
    items: ["HTML5", "CSS3", "React", "React Native"],
  },
  {
    label: "Backend",
    items: ["Node.js", "Flask"],
  },
  {
    label: "AI / Machine Learning",
    items: ["PyTorch", "scikit-learn"],
  },
  {
    label: "Databases",
    items: ["PostgreSQL", "MySQL", "SQL"],
  },
  {
    label: "Tools & Platforms",
    items: ["Git", "Docker", "Claude", "AWS", "Terraform"],
  },
];

// Only set when the visitor uses the toggles; otherwise follow system / season.
const THEME_KEY = "theme-choice";
const SNOW_KEY = "snow-choice";

const navLinks = [
  { href: "/#about", label: "About" },
  { href: "/#skills", label: "Skills" },
  { href: "/#projects", label: "Projects" },
  { href: "/#experience", label: "Experience" },
];

function getInitialSnowEnabled() {
  try {
    const saved = window.localStorage.getItem(SNOW_KEY);
    if (saved === "on") return true;
    if (saved === "off") return false;
  } catch (e) {}
  return isWinterSeason();
}

function getScrollBehavior() {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches
    ? "auto"
    : "smooth";
}

function scrollToHash(hash, behavior = getScrollBehavior()) {
  if (!hash) {
    window.scrollTo({ top: 0, behavior: "auto" });
    return;
  }

  document.querySelector(hash)?.scrollIntoView({ behavior });
}

function Nav({
  onNavigate,
  theme,
  onToggleTheme,
  snowEnabled,
  onToggleSnow,
}) {
  const handleNavigate = (event, href) => {
    event.preventDefault();
    onNavigate(href);
  };

  return (
    <nav className="nav" aria-label="Primary">
      <a
        href="/#hero"
        className="nav-brand"
        onClick={(event) => handleNavigate(event, "/#hero")}
      >
        Jung Park
      </a>
      <ul className="nav-links">
        {navLinks.map(({ href, label }) => (
          <li key={href}>
            <a href={href} onClick={(event) => handleNavigate(event, href)}>
              {label}
            </a>
          </li>
        ))}
      </ul>
      <div className="nav-controls">
        <button
          type="button"
          className={`snow-toggle${snowEnabled ? " is-active" : ""}`}
          onClick={onToggleSnow}
          aria-label={`${snowEnabled ? "Disable" : "Enable"} snowfall`}
          aria-pressed={snowEnabled}
          title={snowEnabled ? "Turn off snow" : "Turn on snow"}
        >
          ❄<span className="toggle-label"> Snow</span>
        </button>
        <button
          type="button"
          className="theme-toggle"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          aria-pressed={theme === "dark"}
        >
          {theme === "light" ? "☾ Dark" : "☀ Light"}
        </button>
      </div>
    </nav>
  );
}

function HomePage({ onOpenDemo }) {
  const [activeCategory, setActiveCategory] = useState("All");

  const filteredProjects =
    activeCategory === "All"
      ? projects
      : projects.filter(({ categories }) => categories.includes(activeCategory));

  const getCategoryCount = (category) =>
    category === "All"
      ? projects.length
      : projects.filter(({ categories }) => categories.includes(category))
          .length;

  return (
    <>
      <main id="main-content">
        {/* ── Hero ── */}
        <section id="hero" className="hero">
          <div className="hero-content">
            <p className="hero-greeting">Hi, I'm</p>
            <h1 className="hero-name">Jung Park.</h1>
            <p className="hero-sub">
              Software Engineering Graduate from <br />
              the University of Calgary
            </p>
            <div className="hero-links">
              <a href={`mailto:${EMAIL}`}>Email</a>
              <a
                href="https://linkedin.com/in/junghwanp"
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn
              </a>
              <a
                href="https://github.com/jp9124"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub
              </a>
              <a
                href={RESUME_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Resume
              </a>
            </div>
          </div>
          <img
            src="/image.png"
            alt="Jung Park"
            className="hero-photo"
            decoding="async"
          />
        </section>

        {/* ── About ── */}
        <section id="about" className="section section-alt">
          <div className="container">
            <p className="section-label">About</p>
            <p className="about-intro">
              I'm a recent graduate from the University of Calgary majoring in
              Software Engineering, where I graduated June of 2026 with
              Distinction. Currently, I am invested in machine learning,
              developing full-stack applications, and most recently I have been
              getting into learning Rust.
            </p>
            <p className="about-intro about-interests">
              Outside of working, I enjoy listening to music, watching movies,
              and playing video games. I also like sharpening my problem-solving
              skills through LeetCode, where you can follow{" "}
              <a
                href="https://leetcode.com/u/junghwan_park/"
                target="_blank"
                rel="noopener noreferrer"
              >
                my progress
              </a>
              .
            </p>
          </div>
        </section>

        {/* ── Skills ── */}
        <section id="skills" className="section">
          <div className="container">
            <p className="section-label">Skills</p>
            <div className="skills-groups">
              {skillGroups.map(({ label, items }) => (
                <div key={label} className="skill-group">
                  <p className="skill-group-label">{label}</p>
                  <div className="skill-tags">
                    {items.map((item) => (
                      <span key={item} className="skill-tag">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Projects ── */}
        <section id="projects" className="section section-alt">
          <div className="container">
            <p className="section-label">Projects</p>
            <div
              className="project-filters"
              role="group"
              aria-label="Filter projects by category"
            >
              {projectCategories.map((category) => {
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    className={`project-filter${isActive ? " is-active" : ""}`}
                    aria-pressed={isActive}
                    onClick={() => setActiveCategory(category)}
                  >
                    <span>{category}</span>
                    <span className="project-filter-count">
                      ({getCategoryCount(category)})
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="projects-grid">
              {filteredProjects.map(({ name, image, imagePosition, link, hasDemo, description, tags }) => {
                const isInternalDemo = link.startsWith("#/demo/");
                return (
                  <a
                    key={name}
                    href={link}
                    target={isInternalDemo ? undefined : "_blank"}
                    rel={isInternalDemo ? undefined : "noopener noreferrer"}
                    className="project-card"
                    onClick={
                      isInternalDemo
                        ? (event) => {
                            event.preventDefault();
                            onOpenDemo(link);
                          }
                        : undefined
                    }
                  >
                    <div className="project-img-wrap">
                      <img
                        src={image}
                        alt={name}
                        className="project-img"
                        loading="lazy"
                        decoding="async"
                        style={
                          imagePosition
                            ? { objectPosition: imagePosition }
                            : undefined
                        }
                      />
                      {hasDemo && (
                        <span className="project-demo-badge">live demo</span>
                      )}
                    </div>
                    <div className="project-info">
                      <h3 className="project-name">{name}</h3>
                      <p className="project-desc">{description}</p>
                      <div className="project-tags">
                        {tags.map((t) => (
                          <span key={t} className="project-tag">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── Experience & Education ── */}
        <section id="experience" className="section">
          <div className="container">
            <p className="section-label">Experience</p>
            <div className="exp-edu-grid">
              {experience.length > 0 && (
                <div>
                  <p className="timeline-group-label">
                    Professional Experience
                  </p>
                  {experience.map(({ role, org, duration, location }) => (
                    <div key={role} className="timeline-item">
                      <p className="timeline-role">{role}</p>
                      <p className="timeline-org">{org}</p>
                      <p className="timeline-meta">
                        {duration} · {location}
                      </p>
                    </div>
                  ))}
                </div>
              )}
              <div>
                <p className="timeline-group-label">Education</p>
                {education.map(({ role, org, duration, location }) => (
                  <div key={role} className="timeline-item">
                    <p className="timeline-role">{role}</p>
                    <p className="timeline-org">{org}</p>
                    <p className="timeline-meta">
                      {duration} · {location}
                    </p>
                  </div>
                ))}
              </div>
              <div>
                <p className="timeline-group-label">Volunteering Experience</p>
                {volunteeringExperience.map(
                  ({ role, org, duration, location }) => (
                    <div key={role} className="timeline-item">
                      <p className="timeline-role">{role}</p>
                      <p className="timeline-org">{org}</p>
                      <p className="timeline-meta">
                        {duration} · {location}
                      </p>
                    </div>
                  ),
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ── Footer ── */}
        <footer className="footer">
          <div className="container">
            <div className="footer-content">
              <p>© {BUILD_YEAR} Jung Park</p>
              <div className="footer-links">
                <a href={`mailto:${EMAIL}`}>Email</a>
                <a
                  href="https://linkedin.com/in/junghwanp"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  LinkedIn
                </a>
                <a
                  href="https://github.com/jp9124"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub
                </a>
                <a
                  href={RESUME_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Resume
                </a>
                {BUILD_DATE && <span>Last updated {BUILD_DATE}</span>}
              </div>
            </div>
          </div>
        </footer>
      </main>
    </>
  );
}

function DemoPage({ slug, theme, onNavigate }) {
  const meta = DEMOS[slug];
  return (
    <main id="main-content" className="demo-view">
      <div className="demo-topbar">
        <div className="demo-topbar-left">
          <button
            type="button"
            className="demo-back-btn"
            onClick={() => onNavigate("/#projects")}
          >
            &lt;- back to projects
          </button>
          <div className="demo-meta">
            <h1 className="demo-title">{meta.title}</h1>
            <p className="demo-subtitle">{meta.subtitle}</p>
          </div>
        </div>
        <div className="demo-topbar-right">
          <a
            href={`#/demo/${meta.otherSlug}`}
            className="demo-action-link"
            onClick={(event) => {
              event.preventDefault();
              onNavigate(`#/demo/${meta.otherSlug}`);
            }}
          >
            [ try {meta.otherTitle.toLowerCase()} ]
          </a>
          {meta.repo && (
            <a
              href={meta.repo}
              target="_blank"
              rel="noopener noreferrer"
              className="demo-action-link"
            >
              [ github ]
            </a>
          )}
        </div>
      </div>

      {slug === "subway-screen-plus" ? (
        <SubwayScreenDemo />
      ) : (
        <AnimalRescueDemo portfolioTheme={theme} />
      )}
    </main>
  );
}

export default function App() {
  // index.html sets the initial theme before the first paint.
  const [theme, setTheme] = useState(
    () => document.documentElement.dataset.theme || "light",
  );
  const [snowEnabled, setSnowEnabled] = useState(getInitialSnowEnabled);
  const [activeDemo, setActiveDemo] = useState(() =>
    getDemoSlugFromHash(window.location.hash),
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    const syncRoute = () => {
      const nextDemo = getDemoSlugFromHash(window.location.hash);
      setActiveDemo(nextDemo);
      if (nextDemo) {
        window.scrollTo({ top: 0, behavior: "auto" });
      } else {
        scrollToHash(window.location.hash);
      }
    };

    if (!getDemoSlugFromHash(window.location.hash) && window.location.hash) {
      window.setTimeout(() => scrollToHash(window.location.hash), 0);
    }

    window.addEventListener("popstate", syncRoute);
    window.addEventListener("hashchange", syncRoute);
    return () => {
      window.removeEventListener("popstate", syncRoute);
      window.removeEventListener("hashchange", syncRoute);
    };
  }, []);

  useEffect(() => {
    const systemDark = window.matchMedia?.("(prefers-color-scheme: dark)");
    const followSystem = (event) => {
      if (!window.localStorage.getItem(THEME_KEY)) {
        setTheme(event.matches ? "dark" : "light");
      }
    };

    systemDark?.addEventListener("change", followSystem);
    return () => systemDark?.removeEventListener("change", followSystem);
  }, []);

  const navigate = (href) => {
    const demoSlug = getDemoSlugFromHash(href);
    if (demoSlug) {
      if (window.location.hash !== href) {
        window.history.pushState({}, "", `/${href}`);
      }
      setActiveDemo(demoSlug);
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    const hashIndex = href.indexOf("#");
    const hash = hashIndex >= 0 ? href.slice(hashIndex) : "";
    const wasInDemo = activeDemo !== null;
    if (`${window.location.pathname}${window.location.hash}` !== href) {
      window.history.pushState({}, "", href);
    }
    setActiveDemo(null);
    if (wasInDemo) {
      window.setTimeout(() => scrollToHash(hash), 0);
    } else {
      scrollToHash(hash);
    }
  };

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    window.localStorage.setItem(THEME_KEY, nextTheme);
    setTheme(nextTheme);
  };

  const toggleSnow = () => {
    setSnowEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SNOW_KEY, next ? "on" : "off");
      } catch (e) {}
      return next;
    });
  };

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      {snowEnabled && <Snowfall theme={theme} />}
      <Nav
        onNavigate={navigate}
        theme={theme}
        onToggleTheme={toggleTheme}
        snowEnabled={snowEnabled}
        onToggleSnow={toggleSnow}
      />
      {activeDemo ? (
        <DemoPage slug={activeDemo} theme={theme} onNavigate={navigate} />
      ) : (
        <HomePage onOpenDemo={navigate} />
      )}
    </>
  );
}
