import { Fragment, Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { observeMalayalam } from './malayalam';
import { SiteSeo } from './seo';
import {
  ACTIVE_BRANCHES,
  AchievementCard,
  GalleryStrip,
  resolveBranches,
  SectionHead,
} from './shared';

const AccountAuth = lazy(() => import('./AccountAuth'));
const Courses = lazy(() => import('./pages/Courses'));
const CourseDetail = lazy(() => import('./pages/CourseDetail'));
const About = lazy(() => import('./pages/About'));
const Gallery = lazy(() => import('./pages/Gallery'));
const Achievements = lazy(() => import('./pages/Achievements'));
const Shop = lazy(() => import('./pages/Shop'));
const Timetable = lazy(() => import('./pages/Timetable'));
const Admission = lazy(() => import('./pages/Admission'));
const Contact = lazy(() => import('./pages/Contact'));
const SimplePage = lazy(() => import('./pages/SimplePage'));

const navItems = [
  ['Home', '/'],
  ['Courses', '/courses'],
  ['About Us', '/about'],
  ['Gallery', '/gallery'],
  ['Achievements', '/achievements'],
  ['Shop', '/shop'],
  ['Timetable', '/timetable'],
  ['Admission', '/admission'],
  ['Contact', '/contact'],
];

const PUBLIC_CACHE_KEY = 'gt_public_cache_v4';

function readCachedPublicData() {
  try {
    const raw = localStorage.getItem(PUBLIC_CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function PageLoader() {
  return (
    <div className="gt-page-loader" role="status" aria-live="polite">
      <div className="gt-page-loader-inner">
        <span className="gt-page-loader-dot" />
        <span>Loading page…</span>
      </div>
    </div>
  );
}

function App() {
  const [data, setData] = useState(() => readCachedPublicData());
  const [error, setError] = useState('');
  const location = useLocation();

  useEffect(() => {
    const stop = observeMalayalam(document.getElementById('root') || document.body);
    return stop;
  }, [location.pathname]);

  useEffect(() => {
    // Remove server-injected crawl text once React UI is live (keeps HTML crawlable for Google first).
    document.getElementById('gt-crawl-fallback')?.remove();
  }, []);

  useEffect(() => {
    fetch('/api/public/', { credentials: 'same-origin' })
      .then((r) => {
        if (!r.ok) throw new Error('Unable to load academy information.');
        return r.json();
      })
      .then((fresh) => {
        setData(fresh);
        try {
          localStorage.setItem(PUBLIC_CACHE_KEY, JSON.stringify(fresh));
        } catch {
          // Ignore storage quota errors
        }
      })
      .catch((e) => {
        if (!readCachedPublicData()) setError(e.message);
      });
  }, []);

  if (error) {
    return (
      <main className="load-state">
        <h1>Greentrack Martial Arts</h1>
        <p>{error}</p>
        <button className="btn-dojo-primary" onClick={() => window.location.reload()}>Try again</button>
      </main>
    );
  }
  if (!data) {
    return (
      <main className="load-state gt-dojo-loader" aria-busy="true" aria-label="Loading Greentrack Martial Arts">
        <div className="gt-dojo-loader-card">
          <div className="gt-dojo-emblem" aria-hidden="true">
            <span className="gt-dojo-ring gt-dojo-ring-outer" />
            <span className="gt-dojo-ring gt-dojo-ring-inner" />
            <svg className="gt-dojo-yinyang" viewBox="0 0 64 64" fill="none">
              <circle cx="32" cy="32" r="29" stroke="rgba(230,162,60,0.45)" strokeWidth="1.5" />
              <path
                d="M32 3a29 29 0 0 1 0 58 14.5 14.5 0 0 1 0-29 14.5 14.5 0 0 0 0-29Z"
                fill="#FFFFFF"
              />
              <path
                d="M32 3a29 29 0 0 0 0 58 14.5 14.5 0 0 0 0-29 14.5 14.5 0 0 1 0-29Z"
                fill="#111827"
              />
              <circle cx="32" cy="17.5" r="4" fill="#E51E2A" />
              <circle cx="32" cy="46.5" r="4" fill="#FFFFFF" />
            </svg>
          </div>
          <p className="gt-dojo-loader-brand">GREENTRACK MARTIAL ARTS</p>
          <div className="gt-belt-track" aria-hidden="true">
            <span className="gt-belt-fill" />
            <span className="gt-belt-stripe gt-belt-stripe-1" />
            <span className="gt-belt-stripe gt-belt-stripe-2" />
          </div>
          <p className="gt-dojo-loader-text">Preparing the Dojo&hellip;</p>
        </div>
      </main>
    );
  }
  return <Site data={data} />;
}

function Site({ data }) {
  const settings = data.settings || {};
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [joinPulse, setJoinPulse] = useState(0);
  const [brandPulse, setBrandPulse] = useState(0);
  const brandLabel = settings.academy_name || 'Greentrack Martial Arts';

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo(0, 0);
    setBrandPulse((n) => n + 1);
  }, [pathname]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;
    const id = window.setInterval(() => setJoinPulse((n) => n + 1), 3000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const sectionTargets = Array.from(
      document.querySelectorAll(
        'main section:not(.gt-hero):not(.gt-scroll-track), .gt-footer-cta-card, .gt-footer-overlay-content'
      )
    );
    const cardTargets = Array.from(
      document.querySelectorAll(
        '.card-grid > *, .gt-about-course-grid > *, .gt-curriculum-grid > *, .gt-honor-grid > *, .gt-program-grid > *, .gt-events-grid > *, .gt-dojo-card, .gt-glass-info-card, .gt-event-card, .gt-about-course-card, .gt-curriculum-card, .gt-honor-card, .gt-program-card, .gt-achievement-card'
      )
    );
    const targets = [...new Set([...sectionTargets, ...cardTargets])];
    if (!targets.length) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.classList.add('gt-in-view'));
      return;
    }

    const isCard = (el) =>
      el.matches(
        '.card-grid > *, .gt-about-course-grid > *, .gt-curriculum-grid > *, .gt-honor-grid > *, .gt-program-grid > *, .gt-events-grid > *, .gt-dojo-card, .gt-glass-info-card, .gt-event-card, .gt-about-course-card, .gt-curriculum-card, .gt-honor-card, .gt-program-card, .gt-achievement-card'
      );

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('gt-in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );

    targets.forEach((el) => {
      el.classList.add(isCard(el) ? 'gt-card-reveal' : 'gt-scroll-reveal');
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight - 40) {
        el.classList.add('gt-in-view');
      } else {
        el.classList.remove('gt-in-view');
        observer.observe(el);
      }
    });

    return () => observer.disconnect();
  }, [pathname, data]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const headerClass = [
    isHome ? 'gt-header-hero' : 'gt-header-sticky',
    scrolled ? 'gt-header-scrolled' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="site" style={{ '--red': settings.action_color || '#E51E2A', '--gold': settings.accent_color || '#E6A23C' }}>
      <SiteSeo data={data} />
      <header id="gtMainHeader" className={headerClass}>
        <nav className={`nav wrap ${isHome ? 'gt-navbar-hero' : 'gt-navbar-inner'}`} aria-label="Main navigation">
          <Link className="brand" to="/" aria-label={brandLabel}>
            <span className="brand-logo-spin" aria-hidden="true">
              <img
                src="/static/images/greentrack-logo.webp?v=20260309a"
                alt=""
                width="48"
                height="48"
                decoding="async"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/static/images/greentrack-logo.png?v=20260309a';
                }}
              />
            </span>
            <span className="brand-name" aria-hidden="true" key={brandPulse}>
              {brandLabel.split('').map((char, idx) => (
                <span
                  key={`${char}-${idx}`}
                  className={`brand-name-char${char === ' ' ? ' is-space' : ''}`}
                  style={{ animationDelay: `${idx * 0.045}s` }}
                >
                  {char === ' ' ? '\u00A0' : char}
                </span>
              ))}
            </span>
          </Link>

          <button
            type="button"
            className="nav-toggle"
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span />
            <span />
            <span />
          </button>

          <div className={`nav-links ${menuOpen ? 'open' : ''}`}>
            {navItems.map(([label, href]) => (
              <NavLink key={href} to={href} end={href === '/'}>
                {label}
              </NavLink>
            ))}
          </div>

          <div className="nav-cta-slot">
            {isHome && !scrolled && (
              <Link className="gt-nav-admission-badge" to="/admission">
                <span>Admissions Open</span>
              </Link>
            )}
            <Link
              className={`btn-dojo-nav nav-cta${isHome && !scrolled ? ' is-home-hero' : ''}`}
              to="/admission"
              aria-label="Join Now"
            >
              <span className="gt-join-now-text" key={joinPulse} aria-hidden="true">
                {'Join Now'.split('').map((char, idx) => (
                  <span
                    key={`${char}-${idx}`}
                    className={`gt-join-now-char${char === ' ' ? ' is-space' : ''}`}
                    style={{ animationDelay: `${idx * 0.05}s` }}
                  >
                    {char === ' ' ? '\u00A0' : char}
                  </span>
                ))}
              </span>
              <span className="gt-join-now-arrow" aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </nav>
      </header>

      <main>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Home data={data} />} />
            <Route path="/courses" element={<Courses data={data} />} />
            <Route path="/courses/:slug" element={<CourseDetail data={data} />} />
            <Route path="/about" element={<About data={data} />} />
            <Route path="/gallery" element={<Gallery data={data} />} />
            <Route path="/achievements" element={<Achievements data={data} />} />
            <Route path="/shop" element={<Shop data={data} />} />
            <Route path="/timetable" element={<Timetable data={data} />} />
            <Route path="/admission" element={<Admission data={data} />} />
            <Route path="/contact" element={<Contact data={data} />} />
            <Route path="/auth" element={<AccountAuth />} />
            <Route path="/signup" element={<AccountAuth />} />
            <Route
              path="/privacy"
              element={
                <SimplePage
                  title="Privacy"
                  text={settings.privacy_notice || 'We use your information only to respond to your enquiry or manage admission.'}
                />
              }
            />
            <Route
              path="*"
              element={<SimplePage title="Page not found" text="This page may have moved. Use the navigation to find your way back." />}
            />
          </Routes>
        </Suspense>
      </main>

      <Footer data={data} />

      {settings.whatsapp && (
        <a
          href={`https://wa.me/${settings.whatsapp}?text=Hello%20Greentrack%20Martial%20Arts%2C%20I%20would%20like%20to%20book%20a%20trial%20class.`}
          target="_blank"
          rel="noopener noreferrer"
          className="gt-floating-wa"
          aria-label="Chat on WhatsApp"
        >
          <span className="gt-wa-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.96L0 24l6.3-1.65a11.86 11.86 0 0 0 5.76 1.47h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.44zM12.07 21.8h-.01a9.87 9.87 0 0 1-5.04-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.88 9.88 0 0 1-1.51-5.27c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.9 7c0 5.45-4.44 9.89-9.89 9.89zm5.42-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.75-1.65-2.05-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35z" />
            </svg>
          </span>
          <span className="gt-wa-label">WhatsApp Us</span>
        </a>
      )}
    </div>
  );
}


function CountUpNum({ target, suffix = '', duration = 1400 }) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setValue(target);
      return;
    }
    let rafId = 0;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(eased * target));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };
    setValue(0);
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [target, duration]);

  return `${value}${suffix}`;
}

function Hero({ data }) {
  const settings = data.settings || {};
  return (
    <section className="gt-hero">
      <picture>
        <source srcSet="/static/images/hero-dojo-bg.webp?v=20260309a" type="image/webp" />
        <img
          src="/static/images/hero-dojo-bg.jpg?v=20260309a"
          alt={`${settings.academy_name || 'Greentrack'} — Traditional Dojo`}
          className="gt-hero-bg"
          width="1920"
          height="1080"
          fetchPriority="high"
          decoding="async"
        />
      </picture>
      <div className="gt-hero-overlay" />

      <div className="gt-wind-layer" aria-hidden="true">
        <span className="gt-wind-streak gt-wind-1" />
        <span className="gt-wind-streak gt-wind-2" />
        <span className="gt-wind-streak gt-wind-3" />
        <span className="gt-wind-streak gt-wind-4" />
        <span className="gt-wind-clash" />
      </div>

      <div className="wrap gt-hero-content">
        <div className="gt-hero-col">
          <h1 className="gt-kensei-title">
            <span className="gt-kensei-top gt-anim-left-1">MASTER THE MIND</span>
            <span className="gt-kensei-red gt-anim-left-2">COMMAND THE BODY</span>
          </h1>

          <div className="gt-kensei-meta gt-anim-left-3">
            <div>
              <div className="gt-hero-styles-tag">
                KARATE &bull; KUNG-FU &bull; BOXING &bull; SELF-DEFENSE
              </div>
              <p className="gt-kensei-caption">
                THE MARTIAL ARTS <br />ACADEMY &bull; KOZHIKODE
              </p>
            </div>
            <div className="gt-kensei-divider" />
            <div>
              <p className="gt-kensei-caption gt-kensei-caption-bright">
                DISCIPLINE &amp; SELF-DEFENSE <br />FOR KIDS, TEENS &amp; ADULTS
              </p>
            </div>
          </div>

          <div className="gt-hero-cta-row gt-anim-left-4">
            <Link to="/admission" className="btn-dojo-primary">
              <span>Join Now</span>
              <span className="btn-arrow" aria-hidden="true">&rarr;</span>
            </Link>
            <Link to="/admission" className="btn-dojo-secondary">
              <span>Book a Free Trial Class</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="gt-hero-samurai-wrap" aria-hidden="true">
        <picture>
          <source srcSet="/static/images/hero-sensei-kick.webp?v=20260309a" type="image/webp" />
          <img
            src="/static/images/hero-sensei-kick.png?v=20260309a"
            alt=""
            className="gt-hero-samurai"
            width="1100"
            height="737"
            decoding="async"
            fetchPriority="high"
          />
        </picture>
      </div>

      <div className="gt-hero-proof-strip">
        <div className="wrap gt-proof-grid">
          <div className="gt-proof-item">
            <span className="gt-proof-num"><CountUpNum target={20} suffix="+" /></span>
            <span className="gt-proof-label">Years of Excellence (Est. 2003)</span>
          </div>
          <div className="gt-proof-item">
            <span className="gt-proof-num"><CountUpNum target={115} suffix="+" /></span>
            <span className="gt-proof-label">National &amp; International Medals</span>
          </div>
          <div className="gt-proof-item">
            <span className="gt-proof-num"><CountUpNum target={3} duration={900} /></span>
            <span className="gt-proof-label">Active Kozhikode Branches</span>
          </div>
          <div className="gt-proof-item">
            <span className="gt-proof-num"><CountUpNum target={10} suffix="+" duration={1100} /></span>
            <span className="gt-proof-label">School Karate Programs</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function ScrollDisciplineStory({ courses }) {
  const pillars = useMemo(() => {
    const pick = (kw, fallback) =>
      courses.find((c) => `${c.name} ${c.discipline}`.toLowerCase().includes(kw)) || fallback;
    return [
      {
        key: 'karate',
        big: 'KARATE',
        tag: 'TRADITIONAL SHOTOKAN • WKF',
        desc: 'Basic Punch, Block & Kick, Kihon, Kata, Kumite sparring, White-to-Black Belt grading, and Championship prep.',
        elements: ['Kihon & Kata Training', 'Kumite & WKF Prep', 'White-to-Black Belt Grading'],
        meta: ['Ages 5–60 Years', 'Mon–Sat • 6–9 PM', '3 Branches'],
        course: pick('karate', courses[0]),
      },
      {
        key: 'kungfu',
        big: 'KUNG-FU',
        tag: 'FLUID POWER & TRADITIONAL FORMS',
        desc: 'Traditional Kung-Fu stances, footwork, hand techniques, classical forms, practical self-defense, and flexibility.',
        elements: ['Stances & Footwork', 'Traditional Patterns', 'Belt & Level Assessment'],
        meta: ['Ages 5–60 Years', 'Mon–Sat • 6–9 PM', 'Areekkad • Thiruvannur • Marad'],
        course: pick('kung', courses[2] || courses[0]),
      },
      {
        key: 'boxing',
        big: 'BOXING',
        tag: 'FOOTWORK & CONDITIONING',
        desc: 'Boxing stance, jab-cross-hook-uppercut combinations, head movement, heavy-bag & pad work, and conditioning.',
        elements: ['Jab, Cross, Hook & Uppercut', 'Head Movement & Guard', 'Pad Work & Conditioning'],
        meta: ['Teens & Adults', 'Separate & Mixed Batches', 'Mon–Sat • 6–9 PM'],
        course: pick('box', courses[1] || courses[0]),
      },
      {
        key: 'defence',
        big: 'SELF-DEFENSE',
        tag: 'REAL-WORLD PERSONAL SAFETY',
        desc: 'Situational awareness, escapes from grabs and holds, and dedicated Women, Kids & Senior Citizen safety batches.',
        elements: ['Escape from Grabs & Holds', "Women's & Kids Safety", 'Senior Citizen Defense'],
        meta: ['Ages 5–60 Years', 'Lady Instructor Available', 'Trial Class Available'],
        course: pick('defence', pick('defense', courses[3] || courses[0])),
      },
    ];
  }, [courses]);

  const [activeIdx, setActiveIdx] = useState(0);
  const [hasEntered, setHasEntered] = useState(false);
  const trackRef = useRef(null);

  useEffect(() => {
    let rafId = 0;
    const updateFromScroll = () => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.88) {
        setHasEntered(true);
      }
      const scrollable = el.offsetHeight - window.innerHeight;
      if (scrollable <= 0) return;
      const progress = Math.min(1, Math.max(0, -rect.top / scrollable));
      const idx = Math.min(pillars.length - 1, Math.floor(progress * pillars.length));
      setActiveIdx(idx);
    };

    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateFromScroll);
    };

    updateFromScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [pillars.length]);

  const jumpToIndex = (idx) => {
    setActiveIdx(idx);
    const el = trackRef.current;
    if (!el) return;
    const scrollable = el.offsetHeight - window.innerHeight;
    if (scrollable <= 0) return;
    const targetTop = window.scrollY + el.getBoundingClientRect().top + (idx / pillars.length) * scrollable + 8;
    window.scrollTo({ top: targetTop, behavior: 'smooth' });
  };

  const beltNames = ['KARATE', 'KUNG-FU', 'BOXING', 'SELF-DEFENSE'];
  const beltLoop = Array.from({ length: 8 }, () => beltNames).flat();

  return (
    <section className={`gt-scroll-track ${hasEntered ? 'is-entered' : ''}`} ref={trackRef}>
      <div className="gt-black-belt-ticker" aria-label="Core Disciplines">
        <div className="gt-black-belt-track">
          {beltLoop.map((name, idx) => (
            <span className="gt-black-belt-item" key={`${name}-${idx}`}>
              <span>{name}</span>
              <i className="gt-black-belt-stripe" aria-hidden="true" />
            </span>
          ))}
        </div>
      </div>

      <div className="gt-scroll-sticky-view">
        <div className="wrap">
          <h2 className="gt-scroll-section-heading">
            Core Training Disciplines
          </h2>
          <div className="gt-scroll-single-grid">
            <div className="gt-scroll-list-panel">
              <div className="gt-scroll-list-stack">
                {pillars.map((item, idx) => {
                  const isActive = activeIdx === idx;
                  const itemSkills = (item.course?.skills && item.course.skills.length)
                    ? item.course.skills.slice(0, 3)
                    : item.elements;
                  return (
                    <div
                      key={item.key}
                      onClick={() => jumpToIndex(idx)}
                      className={`gt-scroll-list-item ${isActive ? 'is-active' : ''}`}
                    >
                      <span className="gt-scroll-num">0{idx + 1}</span>
                      <div className="gt-scroll-item-body">
                        <h2 className="gt-scroll-list-title">{item.big}</h2>
                        <div className="gt-scroll-expand">
                          <div className="gt-scroll-expand-inner">
                            <p className="gt-scroll-list-desc">{item.desc}</p>
                            <div className="gt-scroll-elements">
                              {itemSkills.map((el) => (
                                <span key={el} className="gt-scroll-skill-chip">{el}</span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="gt-scroll-right-panel">
              <div className="gt-scroll-visual-stack">
                {pillars.map((item, idx) => {
                  const isActive = activeIdx === idx;
                  return (
                    <div
                      key={item.key}
                      className={`gt-scroll-visual-card ${isActive ? 'is-active' : idx < activeIdx ? 'is-prev' : ''}`}
                      aria-hidden={!isActive}
                    >
                      {item.course?.image && (
                        <img src={item.course.image} alt={item.big} className="gt-scroll-visual-img" loading="lazy" decoding="async" />
                      )}
                      <div className="gt-scroll-visual-overlay" />
                      <div className="gt-scroll-visual-body">
                        <h3>{item.course?.name || item.big}</h3>
                      </div>
                    </div>
                  );
                })}
              </div>

              {(() => {
                const activeItem = pillars[activeIdx];
                if (!activeItem) return null;
                return (
                  <div className="gt-scroll-below-card" key={activeItem.key}>
                    <div className="gt-scroll-meta-row">
                      <span className="gt-badge-discipline" style={{ position: 'static', display: 'inline-block' }}>
                        {activeItem.tag}
                      </span>
                      {activeItem.meta.map((m) => (
                        <span key={m} className="gt-scroll-meta-pill">{m}</span>
                      ))}
                    </div>
                    <p className="gt-scroll-below-desc">
                      {activeItem.course?.summary || activeItem.desc}
                    </p>
                    {activeItem.course && (
                      <Link className="btn-dojo-primary" to={`/courses/${activeItem.course.slug}`}>
                        <span>Explore {activeItem.big}</span>
                        <span className="btn-arrow">&rarr;</span>
                      </Link>
                    )}
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const SENIOR_INSTRUCTORS = [
  {
    name: 'Sensei Sijesh',
    grade: '3rd Dan Black Belt',
    role: 'Branch In-Charge',
    branch: 'Marad Branch',
    disciplines: 'Karate • Kung-Fu • Self-Defense',
    photo: '',
  },
  {
    name: 'Sensei Junaid',
    grade: '3rd Dan Black Belt',
    role: 'Senior Black Belt Instructor',
    branch: 'Kozhikode Branches',
    disciplines: 'Karate • Kung-Fu • Conditioning',
    photo: '',
  },
  {
    name: 'Sensei Sayeedas',
    grade: '3rd Dan Black Belt',
    role: 'Senior Black Belt Instructor',
    branch: 'Kozhikode Branches',
    disciplines: 'Karate • Kumite • Footwork',
    photo: '',
  },
  {
    name: 'Sensei Nijisha',
    grade: '3rd Dan Black Belt',
    role: 'Branch In-Charge • Lady Instructor',
    branch: 'Areekkad Branch',
    disciplines: "Karate • Women's Self-Defense",
    photo: '/media/instructors/female-instructor.jpg',
  },
  {
    name: 'Sensei Vignesh',
    grade: '3rd Dan Black Belt',
    role: 'Senior Black Belt Instructor',
    branch: 'Kozhikode Branches',
    disciplines: 'Karate • Kung-Fu • Sparring',
    photo: '',
  },
  {
    name: 'Sensei Sreejesh',
    grade: '3rd Dan Black Belt',
    role: 'Senior Black Belt Instructor',
    branch: 'Kozhikode Branches',
    disciplines: 'Karate • Kata • Youth Batches',
    photo: '',
  },
  {
    name: 'Sensei Ajith',
    grade: '3rd Dan Black Belt',
    role: 'Senior Black Belt Instructor',
    branch: 'Kozhikode Branches',
    disciplines: 'Karate • Boxing • Self-Defense',
    photo: '',
  },
];

const BATCH_CATEGORIES = [
  {
    key: 'kids',
    title: 'Kids Training',
    badge: 'Separate & Mixed',
    age: 'Ages 5–11 Years',
    schedule: 'Mon–Sat • Evening Batches',
    desc: 'Basic Karate & Kung-Fu, fitness, flexibility, coordination, discipline, confidence, and age-appropriate self-defense.',
    highlights: ['Focus & Discipline', 'Balance & Coordination', 'Age-Safe Self-Defense'],
  },
  {
    key: 'women',
    title: "Women's Training",
    badge: "Separate Women's Batches",
    age: 'Teens & Women',
    schedule: 'Lady Instructor Available',
    desc: 'Lady Instructor Available. Karate, Kung-Fu, Boxing, practical self-protection, fitness, and confidence building.',
    highlights: ['Dedicated Lady Instructor', 'Practical Self-Protection', 'Strength & Confidence'],
  },
  {
    key: 'adult',
    title: 'Adult Training',
    badge: 'Separate & Mixed',
    age: 'Ages 18+ Years',
    schedule: 'Mon–Sat • 6:00 PM – 9:00 PM',
    desc: 'Karate, Kung-Fu, Boxing, technical & practical self-defense, conditioning, and advanced skill development.',
    highlights: ['4-Discipline Mastery', 'Conditioning & Stamina', 'Belt Grading & Sparring'],
  },
  {
    key: 'seniors',
    title: 'Senior Citizens',
    badge: 'Special Adapted Batches',
    age: 'Ages 50–60+ Years',
    schedule: 'Low-Impact Guided Sessions',
    desc: 'Health, mobility, gentle exercises, basic martial arts, and basic self-defense tailored to physical ability.',
    highlights: ['Joint Mobility & Posture', 'Gentle Breathing & Balance', 'Adapted Self-Defense'],
  },
];

function BranchesAndBatchesSection({ instructors = [], branches = ACTIVE_BRANCHES }) {
  const [selectedBatch, setSelectedBatch] = useState(0);
  const [selectedBranch, setSelectedBranch] = useState(0);
  const branchList = branches.length ? branches : ACTIVE_BRANCHES;
  const activeBatch = BATCH_CATEGORIES[selectedBatch] || BATCH_CATEGORIES[0];
  const activeBranch = branchList[selectedBranch] || branchList[0];
  const dbSenior = instructors
    .filter((i) => !i.head_coach)
    .map((i) => ({
      name: i.name,
      grade: i.rank || '3rd Dan Black Belt',
      role: i.role || 'Senior Black Belt Instructor',
      branch: i.qualifications || 'Kozhikode Branches',
      disciplines: i.disciplines || 'Karate • Kung-Fu',
      photo: i.photo || '',
    }));
  const baseRoster = dbSenior.length ? dbSenior : SENIOR_INSTRUCTORS;
  let loopInstructors = [...baseRoster];
  while (loopInstructors.length < 24) {
    loopInstructors = [...loopInstructors, ...baseRoster];
  }
  const angleStep = 360 / loopInstructors.length;

  return (
    <>
      <section className="gt-section gt-batch-section">
        <div className="wrap">
          <SectionHead
            title="Separate & Mixed Training Batches"
            link="/admission"
            linkText="Enquire for Batches"
          />
          <p className="gt-batch-intro">
            The academy offers <strong>Separate and Mixed Training Batches</strong> across four age categories, with course-wise enquiry options:
          </p>

          <div className="gt-batch-showcase">
            <div className="gt-batch-tabs" role="tablist" aria-label="Training Batches">
              {BATCH_CATEGORIES.map((b, idx) => {
                const isActive = idx === selectedBatch;
                return (
                  <button
                    key={b.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedBatch(idx)}
                    className={`gt-batch-tab ${isActive ? 'is-active' : ''}`}
                  >
                    <span className="gt-batch-tab-num">0{idx + 1}</span>
                    <div className="gt-batch-tab-text">
                      <strong>{b.title}</strong>
                      <small>{b.badge} &bull; {b.age}</small>
                    </div>
                    <span className="gt-batch-tab-arrow">&rarr;</span>
                  </button>
                );
              })}
            </div>

            <article className="gt-batch-spotlight" key={activeBatch.key}>
              <div className="gt-batch-spotlight-top">
                <span className="gt-batch-spotlight-pill">{activeBatch.badge}</span>
                <span className="gt-batch-spotlight-meta">{activeBatch.age} &bull; {activeBatch.schedule}</span>
              </div>
              <h3>{activeBatch.title}</h3>
              <p className="gt-batch-spotlight-desc">{activeBatch.desc}</p>
              <div className="gt-batch-spotlight-highlights">
                {activeBatch.highlights.map((item) => (
                  <div className="gt-batch-highlight-chip" key={item}>
                    <span className="gt-batch-chip-dot" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
              <div className="gt-batch-spotlight-actions">
                <Link className="btn-dojo-primary" to="/admission">
                  <span>Book a Free Trial</span>
                  <span className="btn-arrow">&rarr;</span>
                </Link>
                <Link className="gt-batch-secondary-link" to="/timetable">
                  View Timetable &rarr;
                </Link>
              </div>
            </article>
          </div>

          <div className="gt-rejoining-note">
            <strong>Rejoining Students:</strong> Discontinued students wishing to rejoin undergo a skill assessment for appropriate batch placement.
          </div>
        </div>

        <div className="gt-roster-dark-band">
          <div className="wrap">
            <div className="gt-instructor-marquee-section">
              <div className="gt-instructor-marquee-header">
                <div>
                  <h2 className="gt-instructor-marquee-title">Senior Instructor Roster</h2>
                </div>
              </div>
            </div>
          </div>

          <div className="gt-instructor-circle-stage">
            <div className="gt-instructor-circle-ring">
              {loopInstructors.map((inst, idx) => {
                const initials = inst.name
                  .replace(/^(Sensei|Coach)\s+/i, '')
                  .slice(0, 2)
                  .toUpperCase();
                const angle = idx * angleStep;
                return (
                  <article
                    className="gt-instructor-3d-card"
                    key={`${inst.name}-${idx}`}
                    style={{ '--card-angle': `${angle}deg` }}
                  >
                    <div className="gt-instructor-photo-wrap">
                      {inst.photo ? (
                        <img src={inst.photo} alt={inst.name} className="gt-instructor-photo" loading="lazy" decoding="async" />
                      ) : (
                        <div className="gt-instructor-photo-placeholder">
                          <span className="gt-instructor-initials">{initials}</span>
                          <small>Instructor Photo</small>
                        </div>
                      )}
                    </div>
                    <div className="gt-instructor-card-body">
                      <span className="gt-batch-pill">{inst.grade}</span>
                      <h3 className="gt-instructor-name">
                        <span className="gt-sensei-prefix">Sensei</span>
                        <span className="gt-sensei-main">{inst.name.replace(/^(Sensei|Coach)\s+/i, '')}</span>
                      </h3>
                      <p className="gt-instructor-role">{inst.role}</p>
                      <div className="gt-instructor-branch-bar">
                        <span className="gt-branch-dot" aria-hidden="true" />
                        <span>{inst.branch}</span>
                      </div>
                      <p className="gt-instructor-disciplines">{inst.disciplines}</p>
                    </div>
                  </article>
                );
              })}
            </div>
            <div className="gt-instructor-circle-shadow" />
          </div>
        </div>
      </section>

      <section className="gt-section gt-section-light">
        <div className="wrap">
          <SectionHead
            title="3 Active Kozhikode Branches"
            link="/contact"
            linkText="Head Office: 9947543732"
          />
          <div className="card-grid">
            {branchList.map((b, idx) => {
              const isSelected = idx === selectedBranch;
              return (
                <article
                  className={`gt-glass-info-card gt-branch-card ${isSelected ? 'is-active' : ''}`}
                  key={b.name}
                  onClick={(e) => {
                    if (e.target.closest('a')) return;
                    setSelectedBranch(idx);
                  }}
                >
                  <div className="gt-branch-card-top">
                    <span className="gt-batch-pill">Active Branch</span>
                    <span className="gt-branch-pin-indicator">Showing on Map</span>
                  </div>
                  <h3>{b.name}</h3>
                  <p style={{ marginBottom: '0.45rem' }}><strong>Address:</strong> {b.address}</p>
                  <p style={{ marginBottom: '0.45rem' }}><strong>In-Charge:</strong> {b.inCharge}</p>
                  <p style={{ marginBottom: '1rem' }}><strong>Timings:</strong> Mon–Sat, 6:00 PM – 9:00 PM</p>
                  <div className="gt-branch-actions">
                    <a href={`tel:+91${b.phone}`} className="btn-dojo-primary" style={{ padding: '8px 14px', fontSize: '0.78rem' }}>
                      <span>Call {b.phone}</span>
                    </a>
                    <a
                      href={`https://wa.me/91${b.phone}?text=Hello%20Green%20Track%20${encodeURIComponent(b.name)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="gt-branch-wa-btn"
                    >
                      WhatsApp
                    </a>
                    <button
                      type="button"
                      className="gt-branch-map-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedBranch(idx);
                      }}
                    >
                      Map &rarr;
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="gt-branch-map-wrapper">
            <div className="gt-branch-map-bar">
              <div className="gt-branch-map-status">
                <span className="gt-live-dot" aria-hidden="true" />
                <span>{activeBranch.name} &mdash; {activeBranch.address}</span>
              </div>
              <a
                href={activeBranch.mapUrl}
                target="_blank"
                rel="noreferrer"
                className="gt-branch-directions-btn"
              >
                Open in Google Maps &#8599;
              </a>
            </div>
            <div className="gt-branch-map-frame">
              <iframe
                key={activeBranch.name}
                src={`https://maps.google.com/maps?q=${activeBranch.query}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title={`${activeBranch.name} Location Map`}
              />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function Home({ data }) {
  const settings = data.settings || {};
  const headCoach = data.instructors?.find((i) => i.head_coach) || data.instructors?.[0];
  const founderName = settings.founder_name || 'Kyoshi Nazar Master';
  const founderTitle =
    settings.founder_title ||
    '8th Dan Black Belt • Chief Kung-Fu Master of Kerala • AIMMA Core Member';
  const founderImage =
    settings.founder_image || '/static/images/founder-kyoshi-nazar.png?v=20261207a';
  const founderPosX = Number.isFinite(Number(settings.founder_image_pos_x))
    ? Number(settings.founder_image_pos_x)
    : 78;
  const founderPosY = Number.isFinite(Number(settings.founder_image_pos_y))
    ? Number(settings.founder_image_pos_y)
    : 92;
  const founderScale = Math.min(
    2,
    Math.max(0.8, Number(settings.founder_image_scale) || 1)
  );
  const founderSaturation = Math.min(
    200,
    Math.max(0, Number(settings.founder_image_saturation) || 100)
  );
  const founderIntensity = Math.min(
    200,
    Math.max(0, Number(settings.founder_image_intensity) || 100)
  );
  const founderBw = Boolean(settings.founder_image_bw);
  const founderColorFilter = [
    founderBw ? 'grayscale(1)' : `saturate(${(founderSaturation / 100).toFixed(2)})`,
    `brightness(${(founderIntensity / 100).toFixed(2)})`,
    'drop-shadow(0 24px 42px rgba(15, 23, 42, 0.2))',
  ].join(' ');
  const masterName = settings.current_master_name || headCoach?.name || '';
  const masterTitle = settings.current_master_title || 'Director & Chief Instructor';
  const ownerImage =
    settings.owner_image ||
    settings.current_master_image ||
    headCoach?.photo ||
    '';
  const ownerPosX = Number.isFinite(Number(settings.owner_image_pos_x))
    ? Number(settings.owner_image_pos_x)
    : 50;
  const ownerPosY = Number.isFinite(Number(settings.owner_image_pos_y))
    ? Number(settings.owner_image_pos_y)
    : 20;
  const ownerScale = Math.min(
    2,
    Math.max(0.8, Number(settings.owner_image_scale) || 1)
  );
  const topAchievements = (data.achievements || []).slice(0, 3);
  const founderRef = useRef(null);
  const [founderInView, setFounderInView] = useState(false);

  useEffect(() => {
    const el = founderRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setFounderInView(entry.isIntersecting);
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <Hero data={data} />

      <ScrollDisciplineStory courses={data.courses || []} />

      <section
        ref={founderRef}
        className={`gt-founder-section gt-founder-editorial ${founderInView ? 'is-inview' : ''}`}
      >
        <div
          className="gt-founder-portrait-layer"
          style={{
            left: `${founderPosX}%`,
            top: 'auto',
            bottom: `${Math.max(0, 100 - founderPosY)}%`,
            transform: `translateX(-50%) scale(${founderScale})`,
          }}
        >
          <img
            src={founderImage}
            alt={founderName}
            className="gt-founder-editorial-portrait"
            style={{ filter: founderColorFilter }}
          />
        </div>

        <div className="wrap gt-founder-stage">
          <div className="gt-founder-hero-grid">
            <div className="gt-founder-editorial-left">
              <span className="gt-founder-index">Founder of Greentrack</span>
              <div className="gt-founder-title-wrap">
                <div className="gt-founder-watermark" aria-hidden="true">
                  {(founderName || '').split(' ').slice(0, 2).join(' ') || 'Founder'}
                </div>
                <h2 className="gt-founder-editorial-title">{founderName}</h2>
              </div>
              <p className="gt-founder-editorial-sub">{founderTitle}</p>

              <p className="gt-founder-editorial-lead">
                Visionary founder of Green Track Martial Arts Academy (Est. 2003, Kozhikode).
                <br />
                Dedicated over four decades to Karate, Kung-Fu, Ayurveda &amp; Marma healing,
                <br />
                and lifelong humanitarian service across the region.
              </p>

              <div className="gt-founder-editorial-quote">
                <span className="gt-founder-quote-bar" aria-hidden="true" />
                <p>&ldquo;His discipline, compassion, and spirit live on in every bow on the mat.&rdquo;</p>
              </div>
            </div>

            <div className="gt-founder-editorial-right" aria-hidden="true" />
          </div>
        </div>

        <div className="gt-founder-blur-dock">
          <div className="gt-founder-dock-brand">
            <span className="gt-founder-dock-kicker">MEMORIAL TRIBUTE</span>
          </div>
          <div className="gt-founder-dock-blur">
            <div className="gt-founder-blur-item">
              <span className="gt-blur-icon" aria-hidden="true">
                <img src="/static/images/icon-yinyang.png" alt="" />
              </span>
              <div>
                <strong>8th Dan Black Belt</strong>
                <span>Karate Grandmaster &amp; AIMMA Core</span>
              </div>
            </div>
            <div className="gt-founder-blur-item">
              <span className="gt-blur-icon" aria-hidden="true">
                <img src="/static/images/icon-salute.png" alt="" />
              </span>
              <div>
                <strong>Chief Kung-Fu Master</strong>
                <span>Kerala &bull; 40+ Years Mastery</span>
              </div>
            </div>
            <div className="gt-founder-blur-item">
              <span className="gt-blur-icon" aria-hidden="true">
                <img src="/static/images/icon-ayurveda.png" alt="" />
              </span>
              <div>
                <strong>Ayurveda &amp; Marma</strong>
                <span>Holistic Wellness &amp; Healing</span>
              </div>
            </div>
            <div className="gt-founder-blur-item">
              <span className="gt-blur-icon" aria-hidden="true">
                <img src="/static/images/icon-humanitarian.png" alt="" />
              </span>
              <div>
                <strong>Humanitarian Service</strong>
                <span>Books, Umbrellas &amp; Community Aid</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {(masterName || ownerImage) && (
        <section className="statement gt-chief-section">
          <div className="wrap">
            <div className="gt-chief-split">
              <div className="gt-chief-content">
                <p className="eyebrow" style={{ color: '#E6A23C' }}>
                  {(masterTitle || 'DIRECTOR & CHIEF INSTRUCTOR').toUpperCase()}
                </p>
                <h2 className="gt-chief-title">{masterName || headCoach?.name}</h2>
                <p className="gt-chief-subtitle">
                  Son of Founder {founderName} &bull; Torchbearer of Green Track
                </p>

                <div className="gt-legacy-pills">
                  <span>{headCoach?.rank || 'Karate 3rd Dan Black Belt'}</span>
                  <span>Kung-Fu Since 2007</span>
                  <span>20+ Years Experience</span>
                  <span>3 Active Kozhikode Branches</span>
                </div>

                <div className="gt-chief-highlights">
                  <div className="gt-chief-highlight-item">
                    <strong>Unified Multi-Branch Leadership</strong>
                    <p>
                      Directs training quality and instructor standards across{' '}
                      <span className="gt-branch-inline">Areekkad</span>,{' '}
                      <span className="gt-branch-inline">Thiruvannur</span>, and{' '}
                      <span className="gt-branch-inline">Marad</span> dojos.
                    </p>
                  </div>
                  <div className="gt-chief-highlight-item">
                    <strong>Complete 4-Discipline Curriculum</strong>
                    <p>Guides students aged 5–60 across Traditional Shotokan Karate, Kung-Fu, Boxing, and real-world Self-Defense.</p>
                  </div>
                  <div className="gt-chief-highlight-item">
                    <strong>Championship &amp; Belt Progression</strong>
                    <p>Leads structured White-to-Black Belt gradings, WKF Kumite preparation, and holistic student mentorship.</p>
                  </div>
                </div>
              </div>

              <div className="gt-chief-photo-frame">
                {ownerImage ? (
                  <img
                    src={ownerImage}
                    alt={masterName || headCoach?.name || 'Current Master'}
                    className="gt-chief-photo"
                    style={{
                      objectPosition: `${ownerPosX}% ${ownerPosY}%`,
                      transform: `scale(${ownerScale})`,
                    }}
                  />
                ) : null}
                <div className="gt-chief-photo-badge">
                  <span>{masterTitle || 'Chief Instructor'}</span>
                  <strong>{headCoach?.rank || '3rd Dan Black Belt'}</strong>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="gt-section gt-section-dark gt-legacy-impact">
        <div className="wrap">
          <div className="gt-legacy-impact-head">
            <p className="eyebrow">LEGACY &amp; IMPACT</p>
            <h2>Growth, competition, and community.</h2>
            <p>
              From a 2003 founding vision to today&apos;s Kozhikode dojos — milestones that shaped Green Track,
              and the service that continues in the founder&apos;s name.
            </p>
          </div>

          <div className="gt-legacy-impact-grid">
            <article className="gt-legacy-impact-block">
              <h3>Growth &amp; Restructuring</h3>
              <p>
                Founded in <strong>2003</strong>, the academy grew to about <strong>8 branches</strong> at its peak
                before restructuring after the Founder&apos;s passing.
              </p>
              <ul>
                <li>
                  <span>Past milestone</span>
                  Peak network of ~8 branches across the region
                </li>
                <li>
                  <span>Today</span>
                  3 active Kozhikode branches — Areekkad, Thiruvannur &amp; Marad
                </li>
                <li>
                  <span>Future plan</span>
                  3+ new branches planned for expansion
                </li>
              </ul>
            </article>

            <article className="gt-legacy-impact-block">
              <h3>Competition Milestones</h3>
              <ul className="gt-legacy-milestones">
                <li>National Championship — 2017</li>
                <li>International Karate Championship — 2018</li>
                <li>Academy Book of Records</li>
                <li>Individual &amp; Team Record Holders</li>
                <li>Regular camps &amp; seminars</li>
              </ul>
            </article>

            <article className="gt-legacy-impact-block">
              <h3>Medal Tally &amp; Reach</h3>
              <div className="gt-legacy-medal-row">
                <div>
                  <strong>20+</strong>
                  <span>Gold</span>
                </div>
                <div>
                  <strong>35+</strong>
                  <span>Silver</span>
                </div>
                <div>
                  <strong>60+</strong>
                  <span>Bronze</span>
                </div>
              </div>
              <ul>
                <li>100+ active junior students</li>
                <li>Karate programs running in 10+ schools</li>
              </ul>
            </article>

            <article className="gt-legacy-impact-block">
              <h3>Community Service</h3>
              <p className="gt-legacy-service-kicker">Founder&apos;s Legacy</p>
              <ul>
                <li>Books and umbrellas distributed to students</li>
                <li>Sponsorships &amp; donations for football tournaments</li>
                <li>Financial aid for underprivileged students and families</li>
              </ul>
            </article>
          </div>
        </div>
      </section>

      <BranchesAndBatchesSection
        instructors={data.instructors || []}
        branches={resolveBranches(data)}
      />

      {topAchievements.length > 0 && (
        <section className="gt-section gt-section-dark">
          <div className="wrap">
            <SectionHead title="Academy Achievements" link="/achievements" linkText="All Achievements" />
            <div className="gt-honor-grid">
              {topAchievements.map((a) => (
                <AchievementCard key={`${a.title}-${a.date}`} achievement={a} />
              ))}
            </div>
          </div>
        </section>
      )}

      {(data.merchandise || []).length > 0 && (
        <section className="gt-section gt-section-dark gt-shop-home">
          <div className="wrap">
            <SectionHead title="Academy gear & equipment." link="/shop" linkText="Browse the shop" />
            <div className="gt-shop-home-grid">
              {(data.merchandise || []).slice(0, 4).map((item) => (
                <Link className="gt-shop-home-card" to="/shop" key={item.id || item.name}>
                  <div className="gt-shop-home-media">
                    {item.image ? (
                      <img src={item.image} alt={item.name} loading="lazy" decoding="async" />
                    ) : (
                      <div className="gt-shop-media-fallback" aria-hidden="true"><span>Gear</span></div>
                    )}
                  </div>
                  <div>
                    <p>{item.categoryLabel || item.category}</p>
                    <h3>{item.name}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="gt-section gt-section-dark">
        <div className="wrap">
          <SectionHead title="A glimpse inside the dojo." link="/gallery" linkText="View the gallery" />
          <GalleryStrip items={data.gallery.slice(0, 3)} />
        </div>
      </section>

      {(data.events || []).length > 0 && (
        <section className="gt-section gt-section-dark gt-events-section">
          <div className="wrap">
            <SectionHead
              title="Upcoming Events"
              link="/admission"
              linkText="Register or Enquire"
            />
            <div className="gt-events-grid">
              {data.events.map((ev) => {
                const formattedDate = ev.date
                  ? new Date(`${ev.date}T00:00:00`).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })
                  : '';
                const isExternal = ev.cta_url && ev.cta_url.startsWith('http');
                return (
                  <article className="gt-event-card" key={ev.id || ev.title}>
                    {ev.image ? (
                      <div className="gt-event-media">
                        <img src={ev.image} alt={ev.title} loading="lazy" decoding="async" />
                        {ev.category && <span className="gt-badge-discipline">{ev.category}</span>}
                      </div>
                    ) : (
                      <div className="gt-event-accent-top">
                        {ev.category && <span className="gt-batch-pill">{ev.category}</span>}
                      </div>
                    )}
                    <div className="gt-event-body">
                      {(formattedDate || ev.time) && (
                        <div className="gt-event-meta-row">
                          {formattedDate && (
                            <span className="gt-event-date-pill">{formattedDate}</span>
                          )}
                          {ev.time && <span className="gt-event-time">{ev.time}</span>}
                        </div>
                      )}
                      <h3>{ev.title}</h3>
                      {ev.location && (
                        <p className="gt-event-location">
                          <strong>Venue:</strong> {ev.location}
                        </p>
                      )}
                      {ev.description && <p className="gt-event-desc">{ev.description}</p>}
                      {ev.cta_label && (
                        <div className="gt-event-foot">
                          {isExternal ? (
                            <a href={ev.cta_url} target="_blank" rel="noreferrer" className="gt-card-link">
                              {ev.cta_label} &rarr;
                            </a>
                          ) : (
                            <Link to={ev.cta_url || '/admission'} className="gt-card-link">
                              {ev.cta_label} &rarr;
                            </Link>
                          )}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <StudentTestimonials items={data.testimonials || []} />

    </>
  );
}

const FALLBACK_TESTIMONIALS = [
  {
    quote:
      'My son gained discipline, confidence, and real respect on the mat. Green Track feels like a second home for our family.',
    name: 'Anitha R.',
    role: 'Parent • Kids Karate Batch',
    focus: 'Kids Karate',
  },
  {
    quote:
      'The Kung-Fu training is serious but welcoming. In a few months my stamina, focus, and self-defense skills completely changed.',
    name: 'Rahul M.',
    role: 'Student • Adult Kung-Fu',
    focus: 'Kung-Fu',
  },
  {
    quote:
      'As a working professional, the evening classes keep me sharp. The coaches push hard and still care about every student.',
    name: 'Priya S.',
    role: 'Student • Boxing & Conditioning',
    focus: 'Boxing',
  },
  {
    quote:
      'Belt grading day was unforgettable. Clear teaching, strong values, and a dojo culture that builds character.',
    name: 'Vishnu K.',
    role: 'Student • Black Belt Candidate',
    focus: 'Karate',
  },
];

function StudentTestimonials({ items = [] }) {
  const testimonials = items.length ? items : FALLBACK_TESTIMONIALS;
  const [active, setActive] = useState(0);

  useEffect(() => {
    setActive(0);
  }, [testimonials.length]);

  useEffect(() => {
    if (testimonials.length < 2) return undefined;
    const timer = window.setInterval(() => {
      setActive((prev) => (prev + 1) % testimonials.length);
    }, 5600);
    return () => window.clearInterval(timer);
  }, [testimonials.length]);

  const current = testimonials[active] || testimonials[0];

  return (
    <section className="gt-section gt-testimonials-section" aria-labelledby="gt-testimonials-title">
      <div className="wrap">
        <div className="gt-testimonials-head">
          <h2 id="gt-testimonials-title" className="gt-testimonials-title">
            <span>What Our</span>
            <span className="gt-testimonials-title-accent">Students Say</span>
          </h2>
          <p className="gt-testimonials-sub">
            Real stories from the mat — discipline, confidence, and community.
          </p>
        </div>

        <div className="gt-testimonials-stage">
          <article className="gt-testimonial-card" key={current.name}>
            <div className="gt-testimonial-rank" aria-hidden="true">
              <span>{String(active + 1).padStart(2, '0')}</span>
              <span>/ {String(testimonials.length).padStart(2, '0')}</span>
            </div>
            <p className="gt-testimonial-focus">{current.focus}</p>
            <blockquote className="gt-testimonial-quote">“{current.quote}”</blockquote>
            <div className="gt-testimonial-person">
              <strong>{current.name}</strong>
              <span>{current.role}</span>
            </div>
          </article>

          <div className="gt-testimonials-controls">
            <button
              type="button"
              className="gt-testimonials-nav"
              aria-label="Previous testimonial"
              onClick={() =>
                setActive((prev) => (prev - 1 + testimonials.length) % testimonials.length)
              }
            >
              ‹
            </button>
            <div className="gt-testimonials-dots" role="tablist" aria-label="Testimonials">
              {testimonials.map((item, idx) => (
                <button
                  key={item.name}
                  type="button"
                  role="tab"
                  aria-selected={idx === active}
                  aria-label={`Show testimonial ${idx + 1}`}
                  className={`gt-testimonials-dot${idx === active ? ' is-active' : ''}`}
                  onClick={() => setActive(idx)}
                />
              ))}
            </div>
            <button
              type="button"
              className="gt-testimonials-nav"
              aria-label="Next testimonial"
              onClick={() => setActive((prev) => (prev + 1) % testimonials.length)}
            >
              ›
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}


function Footer({ data }) {
  const s = data.settings || {};
  const [trialEmail, setTrialEmail] = useState('');
  const navigate = useNavigate();

  function handleTrialSubmit(e) {
    e.preventDefault();
    const query = trialEmail.trim() ? `?email=${encodeURIComponent(trialEmail.trim())}` : '';
    navigate(`/admission${query}`);
  }

  const instaHandle = (() => {
    const raw = (s.instagram_url || '').replace(/\/+$/, '').split('/').pop();
    return raw && raw !== 'instagram.com' ? (raw.startsWith('@') ? raw : `@${raw}`) : '@greentrackmartialarts';
  })();
  const ytName = (() => {
    const raw = (s.youtube_url || '').replace(/\/+$/, '').split('/').pop();
    return raw && raw !== 'youtube.com' ? raw : 'Greentrack Martial Arts';
  })();
  const enquiryWhatsapp = s.whatsapp || '919876543210';
  const footerWhatsapp = s.footer_whatsapp || enquiryWhatsapp;
  const formatWaDisplay = (digits) => {
    const raw = String(digits || '').replace(/\D/g, '');
    if (!raw) return '+91 98765 43210';
    if (raw.length === 12 && raw.startsWith('91')) return `+91 ${raw.slice(2, 7)} ${raw.slice(7)}`;
    return `+${raw}`;
  };
  const wpDisplay = formatWaDisplay(footerWhatsapp);
  const wpHref = `https://wa.me/${footerWhatsapp}?text=Hello%20Greentrack%20Martial%20Arts`;
  const footerCtaHref = `https://wa.me/${enquiryWhatsapp}?text=Hello%20Greentrack%20Martial%20Arts`;
  const mailDisplay = s.email || 'admissions@greentrackmartialarts.in';

  return (
    <footer className="gt-footer-integrated">
      <div className="gt-footer-silhouette-stage">
        <img
          src="/static/images/footer-silhouette-hq.png?v=20261205a"
          alt=""
          aria-hidden="true"
          className="gt-footer-silhouette-img"
        />

        <div className="gt-footer-top-cta">
          <div className="wrap gt-footer-cta-card">
            <div>
              <p className="eyebrow" style={{ color: '#FCD34D', marginBottom: '0.2rem' }}>BEGIN WITH CONFIDENCE</p>
              <h2>Start Your Training Journey Today</h2>
            </div>
            <div className="gt-hero-cta-row">
              <Link className="btn-dojo-primary" to="/admission">
                <span>Apply Online</span>
                <span className="btn-arrow">&rarr;</span>
              </Link>
              {enquiryWhatsapp && (
                <a
                  className="gt-footer-cta-wa"
                  href={footerCtaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>WhatsApp Enquiry</span>
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="gt-footer-overlay-content">
          <div className="wrap gt-footer-content-layer">
            <div className="gt-footer-top-grid">
              <div className="gt-footer-brand-col">
                <div className="gt-footer-brand-row">
                  <img src="/static/images/greentrack-logo.png" alt={s.academy_name || 'Green Track'} className="gt-footer-logo-img" />
                  <span className="gt-footer-brand-name">{s.academy_name || 'GREEN TRACK MARTIAL ARTS ACADEMY'}</span>
                </div>
                <h3 className="gt-footer-headline">Master the mind. Command the body.</h3>
                <form onSubmit={handleTrialSubmit} className="gt-footer-pill-form">
                  <input
                    type="email"
                    value={trialEmail}
                    onChange={(e) => setTrialEmail(e.target.value)}
                    placeholder="you@email.com"
                    aria-label="Email for trial enquiry"
                    className="gt-footer-pill-input"
                  />
                  <button type="submit" className="gt-footer-pill-btn">Book Trial</button>
                </form>
                <p className="gt-footer-micro">Free introductory trial &bull; {s.opening_hours || 'Mon–Sat: 6:00 PM – 9:00 PM'}</p>
              </div>

              <div className="gt-footer-nav-card">
                <div className="gt-footer-contact-grid">
                  <a
                    href={s.instagram_url || 'https://instagram.com/greentrackmartialarts'}
                    target="_blank"
                    rel="noreferrer"
                    className="gt-footer-contact-item"
                  >
                    <span className="gt-contact-icon gt-icon-insta" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                      </svg>
                    </span>
                    <span className="gt-contact-text">
                      <strong>{instaHandle}</strong>
                    </span>
                  </a>

                  <a
                    href={wpHref}
                    target="_blank"
                    rel="noreferrer"
                    className="gt-footer-contact-item"
                  >
                    <span className="gt-contact-icon gt-icon-wp" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.96L0 24l6.3-1.65a11.86 11.86 0 0 0 5.76 1.47h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.44zM12.07 21.8h-.01a9.87 9.87 0 0 1-5.04-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.88 9.88 0 0 1-1.51-5.27c0-5.45 4.44-9.89 9.9-9.89 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.9 7c0 5.45-4.44 9.89-9.89 9.89zm5.42-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.75-1.65-2.05-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35z" />
                      </svg>
                    </span>
                    <span className="gt-contact-text">
                      <strong>{wpDisplay}</strong>
                    </span>
                  </a>

                  <a
                    href={`mailto:${mailDisplay}`}
                    className="gt-footer-contact-item"
                  >
                    <span className="gt-contact-icon gt-icon-mail" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="2" y="4" width="20" height="16" rx="2" />
                        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                      </svg>
                    </span>
                    <span className="gt-contact-text">
                      <strong>{mailDisplay}</strong>
                    </span>
                  </a>
                </div>
              </div>
            </div>

            <div className="gt-footer-bottom-row">
              <div className="gt-footer-status-left">
                <span>&copy; {new Date().getFullYear()} {s.academy_name || 'Green Track Martial Arts Academy'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default App;
