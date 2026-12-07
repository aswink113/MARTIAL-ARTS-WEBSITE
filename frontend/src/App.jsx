import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import AccountAuth from './AccountAuth';

const navItems = [
  ['Home', '/'],
  ['Courses', '/courses'],
  ['About Us', '/about'],
  ['Gallery', '/gallery'],
  ['Achievements', '/achievements'],
  ['Timetable', '/timetable'],
  ['Admission', '/admission'],
  ['Contact', '/contact'],
];

function csrfToken() {
  return document.cookie.split('; ').find((part) => part.startsWith('csrftoken='))?.split('=').slice(1).join('=') || '';
}

async function sendForm(url, values) {
  const response = await fetch(url, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', 'X-CSRFToken': csrfToken() },
    body: JSON.stringify(values),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(typeof result.error === 'string' ? result.error : 'Please check the form and try again.');
  return result;
}

const PUBLIC_CACHE_KEY = 'gt_public_cache_v1';

function readCachedPublicData() {
  try {
    const raw = localStorage.getItem(PUBLIC_CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function App() {
  const [data, setData] = useState(() => readCachedPublicData());
  const [error, setError] = useState('');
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
        <button className="btn-dojo-primary" onClick={() => location.reload()}>Try again</button>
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

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    const targets = Array.from(
      document.querySelectorAll('main section:not(.gt-hero), .gt-footer-cta-card, .gt-footer-overlay-content')
    );
    if (!targets.length) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.classList.add('gt-in-view'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('gt-in-view');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    targets.forEach((el) => {
      el.classList.add('gt-scroll-reveal');
      el.classList.remove('gt-in-view');
      observer.observe(el);
    });

    return () => observer.disconnect();
  }, [pathname]);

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
      <header id="gtMainHeader" className={headerClass}>
        <nav className={`nav wrap ${isHome ? 'gt-navbar-hero' : 'gt-navbar-inner'}`} aria-label="Main navigation">
          <Link className="brand" to="/">
            <img src="/static/images/greentrack-logo.png" alt={settings.academy_name || 'Greentrack'} />
            <span>
              {settings.academy_name || 'Greentrack Martial Arts'}
              <small>KUNG-FU KARATE</small>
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
            >
              <span>Join Now</span>
              <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </nav>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<Home data={data} />} />
          <Route path="/courses" element={<Courses data={data} />} />
          <Route path="/courses/:slug" element={<CourseDetail data={data} />} />
          <Route path="/about" element={<About data={data} />} />
          <Route path="/gallery" element={<Gallery data={data} />} />
          <Route path="/achievements" element={<Achievements data={data} />} />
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

function Hero({ data }) {
  const settings = data.settings || {};
  return (
    <section className="gt-hero">
      <img
        src="/static/images/hero-dojo-bg.jpg?v=20261127l"
        alt={`${settings.academy_name || 'Greentrack'} — Traditional Dojo`}
        className="gt-hero-bg"
      />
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
                THE MARTIAL ARTS<br />ACADEMY &bull; KOZHIKODE
              </p>
            </div>
            <div className="gt-kensei-divider" />
            <div>
              <p className="gt-kensei-caption gt-kensei-caption-bright">
                DISCIPLINE &amp; SELF-DEFENSE<br />FOR KIDS, TEENS &amp; ADULTS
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
        <img
          src="/static/images/hero-sensei-kick.png?v=20261201a"
          alt=""
          className="gt-hero-samurai"
        />
      </div>

      <div className="gt-hero-proof-strip">
        <div className="wrap gt-proof-grid">
          <div className="gt-proof-item">
            <span className="gt-proof-num">20+</span>
            <span className="gt-proof-label">Years of Excellence (Est. 2003)</span>
          </div>
          <div className="gt-proof-item">
            <span className="gt-proof-num">115+</span>
            <span className="gt-proof-label">National &amp; International Medals</span>
          </div>
          <div className="gt-proof-item">
            <span className="gt-proof-num">3</span>
            <span className="gt-proof-label">Active Kozhikode Branches</span>
          </div>
          <div className="gt-proof-item">
            <span className="gt-proof-num">10+</span>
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
  const trackRef = useRef(null);

  useEffect(() => {
    let rafId = 0;
    const updateFromScroll = () => {
      const el = trackRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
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

  const [userPickedMobile, setUserPickedMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 991px)');
    if (!mq.matches || userPickedMobile) return;
    const id = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % pillars.length);
    }, 3600);
    return () => clearInterval(id);
  }, [pillars.length, userPickedMobile]);

  const jumpToIndex = (idx) => {
    setActiveIdx(idx);
    if (window.innerWidth <= 991) {
      setUserPickedMobile(true);
      return;
    }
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
    <section className="gt-scroll-track" ref={trackRef}>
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
                      className={`gt-scroll-visual-card ${isActive ? 'is-active' : ''}`}
                      aria-hidden={!isActive}
                    >
                      {item.course?.image && (
                        <img src={item.course.image} alt={item.big} className="gt-scroll-visual-img" />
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

const ACTIVE_BRANCHES = [
  {
    name: 'Areekkad Branch',
    address: 'Main Road, Areekkad, Kozhikode',
    inCharge: 'SEN. NIJISHA RAHMA NAZAR',
    phone: '8547373735',
    query: 'Green+Track+Martial+Arts+Areekkad+Kozhikode',
    mapUrl: 'https://www.google.com/maps/place/GREEN+TRACK+Kung-fu+Of+Karate/@11.2130988,75.8022759,17z',
  },
  {
    name: 'Thiruvannur Branch',
    address: 'Cotton Mill Road, Thiruvannur, Kozhikode',
    inCharge: 'SEP. PREJEESH',
    phone: '9349810003',
    query: 'Cotton+Mill+Road+Thiruvannur+Kozhikode',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Cotton+Mill+Road+Thiruvannur+Kozhikode',
  },
  {
    name: 'Marad Branch',
    address: 'Main Road, Marad, Kozhikode',
    inCharge: 'SEN. SIJESH',
    phone: '8606513104',
    query: 'Marad+Kozhikode+Kerala',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Marad+Kozhikode+Kerala',
  },
];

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

function BranchesAndBatchesSection({ instructors = [] }) {
  const [selectedBatch, setSelectedBatch] = useState(0);
  const [selectedBranch, setSelectedBranch] = useState(0);
  const activeBatch = BATCH_CATEGORIES[selectedBatch] || BATCH_CATEGORIES[0];
  const activeBranch = ACTIVE_BRANCHES[selectedBranch] || ACTIVE_BRANCHES[0];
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
      <section className="gt-section">
        <div className="wrap">
          <SectionHead
            kicker="TRAINING BATCHES • AGES 5–60 YEARS"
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
                        <img src={inst.photo} alt={inst.name} className="gt-instructor-photo" />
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
            kicker="MON–SAT • 6:00 PM – 9:00 PM"
            title="3 Active Kozhikode Branches"
            link="/contact"
            linkText="Head Office: 9947543732"
          />
          <div className="card-grid">
            {ACTIVE_BRANCHES.map((b, idx) => {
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
      { threshold: 0.25 }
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
            <strong>Est. 2003 &bull; Kozhikode</strong>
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

                <div className="gt-chief-actions">
                  <Link className="text-link" to="/about">
                    Meet Senior Instructor Team <span>&rarr;</span>
                  </Link>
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

      <BranchesAndBatchesSection instructors={data.instructors || []} />

      {topAchievements.length > 0 && (
        <section className="gt-section">
          <div className="wrap">
            <SectionHead kicker="AWARDS & RECOGNITION" title="Academy Achievements" link="/achievements" linkText="All Achievements" />
            <div className="card-grid">
              {topAchievements.map((a) => (
                <AchievementCard key={`${a.title}-${a.date}`} achievement={a} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="gt-section gt-section-light">
        <div className="wrap">
          <SectionHead kicker="ON THE MAT" title="A glimpse inside the dojo." link="/gallery" linkText="View the gallery" />
          <GalleryStrip items={data.gallery.slice(0, 3)} />
        </div>
      </section>

      {(data.events || []).length > 0 && (
        <section className="gt-section gt-events-section">
          <div className="wrap">
            <SectionHead
              kicker="CALENDAR & CHAMPIONSHIPS"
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
                        <img src={ev.image} alt={ev.title} />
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

    </>
  );
}

function SectionHead({ kicker, title, link, linkText }) {
  return (
    <div className="section-head">
      <div>
        <p className="eyebrow">{kicker}</p>
        <h2>{title}</h2>
      </div>
      {link && (
        <Link className="text-link" to={link}>
          {linkText} <span>&rarr;</span>
        </Link>
      )}
    </div>
  );
}

function PageIntro({ kicker, title, text }) {
  return (
    <section className="page-intro">
      <div className="wrap">
        <p className="eyebrow">{kicker}</p>
        <h1>{title}</h1>
        {text && <p>{text}</p>}
      </div>
    </section>
  );
}

function CourseCard({ course }) {
  return (
    <article className="course-card">
      {course.image && (
        <div className="course-image-wrap">
          <img className="course-image" src={course.image} alt={course.name} />
          <span className="gt-badge-discipline">{course.discipline}</span>
        </div>
      )}
      <div className="course-body">
        <div className="course-meta">
          <span>{course.age_group}</span>
          <span>{course.level}</span>
        </div>
        <h3>{course.name}</h3>
        <p>{course.summary}</p>
        <div className="course-foot">
          <span>Fee details on WhatsApp enquiry</span>
          <Link to={`/courses/${course.slug}`} aria-label={`Explore ${course.name}`}>
            Explore <b>&rarr;</b>
          </Link>
        </div>
      </div>
    </article>
  );
}

function AchievementCard({ achievement }) {
  return (
    <article className="course-card">
      {achievement.image && (
        <div className="course-image-wrap">
          <img className="course-image" src={achievement.image} alt={achievement.title} />
          <span className="gt-badge-discipline">{achievement.award}</span>
        </div>
      )}
      <div className="course-body">
        <div className="course-meta">
          <span>{new Date(achievement.date).getFullYear()}</span>
          <span>{achievement.event}</span>
        </div>
        <h3>{achievement.title}</h3>
        <p>{achievement.description}</p>
      </div>
    </article>
  );
}

function Courses({ data }) {
  const [term, setTerm] = useState('');
  const filtered = data.courses.filter((c) => `${c.name} ${c.discipline} ${c.age_group}`.toLowerCase().includes(term.toLowerCase()));
  return (
    <>
      <PageIntro kicker="TRAIN WITH PURPOSE" title="Find your discipline." text="From a first class to your next grade, find a programme that fits your goals." />
      <section className="gt-section">
        <div className="wrap">
          <label className="search-label">
            Search programmes
            <input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Try karate, kids, boxing…" />
          </label>
          <div className="card-grid">
            {filtered.map((c) => <CourseCard key={c.id} course={c} />)}
          </div>
          {!filtered.length && <p>No courses match that search.</p>}
        </div>
      </section>
    </>
  );
}

function CourseDetail({ data }) {
  const { slug } = useParams();
  const c = data.courses.find((item) => item.slug === slug);
  if (!c) return <SimplePage title="Programme not found" text="Explore all current courses and find a different class." />;
  return (
    <>
      <PageIntro kicker={c.discipline} title={c.name} text={c.summary} />
      <section className="gt-section">
        <div className="wrap detail-grid">
          <div>
            <p className="body-copy">{c.description}</p>
            <h2>Skills you will build</h2>
            <ul className="skill-list">
              {c.skills.map((skill) => <li key={skill}>{skill}</li>)}
            </ul>
            <h2>What a class includes</h2>
            <p className="body-copy">
              Sessions move from a guided warm-up into stance and movement practice, focused technique work,
              and kata. Depending on the lesson, students also practise controlled partner drills and finish
              with conditioning or a cool-down. Training is adapted to each student’s experience and level.
            </p>
            <h2>Getting started</h2>
            <p className="body-copy">{c.prerequisites || 'Beginners are welcome. Ask the academy what to bring for your first class.'}</p>
          </div>
          <aside className="detail-card">
            <p className="eyebrow">PROGRAMME DETAILS</p>
            <p><b>Age group</b><span>{c.age_group}</span></p>
            <p><b>Level</b><span>{c.level}</span></p>
            <p><b>Training frequency</b><span>{c.frequency || 'Contact the academy for current class days'}</span></p>
            <p><b>Session length</b><span>{c.duration || 'Ask the academy when booking'}</span></p>
            {c.instructor && <p><b>Instructor</b><span>{c.instructor}</span></p>}
            <p><b>Fees</b><span>{c.fee ? `${c.currency}${c.fee} ${c.fee_period}` : 'Shared via WhatsApp on enquiry'}</span></p>
            <Link className="btn-dojo-primary" style={{ width: '100%', marginTop: '12px' }} to={`/admission?course=${c.id}`}>
              <span>Book a trial</span>
              <span className="btn-arrow">&rarr;</span>
            </Link>
          </aside>
        </div>
      </section>
    </>
  );
}

function About({ data }) {
  const courses = data.courses || [];
  const instructors = data.instructors || [];
  const achievements = data.achievements || [];
  const openingHours = data.settings?.opening_hours || 'Mon–Sat: 6:00 PM – 9:00 PM';

  return (
    <>
      <PageIntro
        kicker="OUR DOJO • EST. 2003 • KOZHIKODE"
        title={data.settings?.academy_name || 'Green Track Martial Arts Academy'}
        text="Founded by Kyoshi Nazar Master (8th Dan Black Belt) — uniting Karate, Kung-Fu, Boxing, Self-Defense, discipline, and community values across Kerala."
      />

      <section className="gt-section">
        <div className="wrap two-column">
          <div>
            <p className="eyebrow">FOUNDER &amp; ACADEMY HERITAGE</p>
            <h2>Founded by Kyoshi Nazar Master</h2>
            <p className="body-copy">
              Established in 2003 in Kozhikode, Green Track Martial Arts Academy carries forward the legacy of{' '}
              <strong>Kyoshi Nazar Master</strong> (8th Dan Black Belt in Karate, Chief Kung-Fu Master of Kerala,
              AIMMA Core Member, and Ayurveda &amp; Marma practitioner) under the leadership of Director &amp; Chief
              Instructor <strong>Rasheed Master</strong>.
            </p>
            {data.settings?.story && <p className="body-copy">{data.settings.story}</p>}

            <h2 style={{ marginTop: '1.75rem' }}>Academic Philosophy &amp; Training</h2>
            <p className="body-copy">
              {data.settings?.philosophy ||
                'Every student progresses through structured WKF-aligned Kyu and Dan belt gradings built around discipline, fitness, practical self-defense, and respect.'}
            </p>

            <div className="gt-legacy-pills" style={{ marginTop: '1.25rem' }}>
              <span>Est. 2003 &bull; 20+ Years</span>
              <span>4 Core Disciplines</span>
              <span>{ACTIVE_BRANCHES.length} Kozhikode Branches</span>
              <span>Separate Women&apos;s &amp; Kids Batches</span>
            </div>
          </div>

          <div className="coach-list">
            <p className="eyebrow">TRAINERS &amp; COACHING TEAM</p>
            {instructors.map((i) => (
              <article className="coach" key={i.name}>
                {i.photo && <img src={i.photo} alt={i.name} />}
                <div>
                  <h3>{i.name}</h3>
                  <p>{i.role} &middot; {i.rank}</p>
                  <small>{i.experience} &middot; {i.disciplines}</small>
                  <p>{i.biography}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="gt-section gt-section-light">
        <div className="wrap">
          <SectionHead kicker="TRAINING CENTERS" title="Our Kozhikode Branches" link="/contact" linkText="Contact &amp; Directions" />
          <div className="card-grid">
            {ACTIVE_BRANCHES.map((b) => (
              <article className="course-card" key={b.name}>
                <div className="course-body">
                  <div className="course-meta">
                    <span>{openingHours}</span>
                    <span>{b.inCharge}</span>
                  </div>
                  <h3>{b.name}</h3>
                  <p style={{ fontWeight: 600, color: '#14243A' }}>{b.address}</p>
                  <div className="course-foot">
                    <span>Tel: {b.phone}</span>
                    <a href={b.mapUrl} target="_blank" rel="noreferrer">Directions <b>&rarr;</b></a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {courses.length > 0 && (
        <section className="gt-section">
          <div className="wrap">
            <SectionHead kicker="ACADEMIC CURRICULUM" title="Courses We Provide" link="/courses" linkText="Full Syllabus &amp; Fees" />
            <div className="card-grid">
              {courses.map((c) => <CourseCard key={c.id || c.slug} course={c} />)}
            </div>
          </div>
        </section>
      )}

      {achievements.length > 0 && (
        <section className="gt-section gt-section-light">
          <div className="wrap">
            <SectionHead kicker="HONORS & MEDALS" title="Academy Achievements" link="/achievements" linkText="All Achievements" />
            <div className="card-grid">
              {achievements.map((a) => (
                <AchievementCard key={`${a.title}-${a.date}`} achievement={a} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

function GalleryStrip({ items }) {
  return (
    <div className="gallery-grid">
      {items.map((item, i) => (
        <article className={`gallery-tile tile-${i}`} key={item.title + i}>
          {item.image && <img src={item.image} alt={item.caption || item.title} />}
          <div>
            <small>{item.category}</small>
            <h3>{item.title}</h3>
          </div>
        </article>
      ))}
    </div>
  );
}

function Gallery({ data }) {
  const [category, setCategory] = useState('All');
  const categories = useMemo(() => ['All', ...data.categories.map((c) => c.name)], [data.categories]);
  const items = category === 'All' ? data.gallery : data.gallery.filter((g) => g.category === category);
  return (
    <>
      <PageIntro kicker="LIFE AT GREEN TRACK" title="The dojo, in motion." text="Training days, milestones and moments from our community." />
      <section className="gt-section">
        <div className="wrap">
          <div className="filters">
            {categories.map((name) => (
              <button className={category === name ? 'filter active' : 'filter'} key={name} onClick={() => setCategory(name)}>
                {name}
              </button>
            ))}
          </div>
          <GalleryStrip items={items} />
          {!items.length && <p>New moments from the mat are coming soon.</p>}
        </div>
      </section>
    </>
  );
}

function Achievements({ data }) {
  return (
    <>
      <PageIntro kicker="MOMENTS THAT MATTER" title="Progress worth celebrating." text="Every grade and every breakthrough tells a story of commitment." />
      <section className="gt-section">
        <div className="wrap">
          <div className="achievement-list">
            {data.achievements.map((a) => (
              <article className="achievement" key={`${a.title}-${a.date}`}>
                {a.image && <img src={a.image} alt={a.title} />}
                <div>
                  <p className="eyebrow">{new Date(a.date).getFullYear()} &middot; {a.event}</p>
                  <h2>{a.title}</h2>
                  <p>{a.description}</p>
                  {a.person && <b>{a.person}</b>}
                </div>
                <span className="award">{a.award}</span>
              </article>
            ))}
          </div>
          {!data.achievements.length && <p>Our next milestones are on the way.</p>}
        </div>
      </section>
    </>
  );
}

function Timetable({ data }) {
  const [selectedCourse, setSelectedCourse] = useState('All');
  const allDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const sessions = data.sessions || [];
  const courseOptions = ['All', ...Array.from(new Set(sessions.map((s) => s.course).filter(Boolean)))];

  const visibleDays = allDays.filter((day) => {
    const daySessions = sessions.filter(
      (s) => s.weekday === day && (selectedCourse === 'All' || s.course === selectedCourse)
    );
    return day !== 'Sunday' || daySessions.length > 0;
  });

  return (
    <>
      <PageIntro kicker="PLAN YOUR WEEK" title="Class timetable." text="Find a time that works for you. Every class includes coaching for your level." />
      <section className="gt-section">
        <div className="wrap">
          <div className="gt-tt-toolbar">
            <div className="gt-tt-filters" role="tablist" aria-label="Filter timetable by course">
              {courseOptions.map((cName) => (
                <button
                  key={cName}
                  type="button"
                  role="tab"
                  aria-selected={selectedCourse === cName}
                  onClick={() => setSelectedCourse(cName)}
                  className={`gt-tt-filter-pill ${selectedCourse === cName ? 'is-active' : ''}`}
                >
                  {cName}
                </button>
              ))}
            </div>
            <Link className="btn-dojo-primary" to="/admission" style={{ padding: '10px 18px', fontSize: '0.84rem' }}>
              <span>Book a Trial Class</span>
              <span className="btn-arrow">&rarr;</span>
            </Link>
          </div>

          <div className="gt-tt-grid">
            {visibleDays.map((day) => {
              const daySessions = sessions.filter(
                (s) => s.weekday === day && (selectedCourse === 'All' || s.course === selectedCourse)
              );
              return (
                <article className="gt-tt-card" key={day}>
                  <div className="gt-tt-card-head">
                    <h2>{day}</h2>
                    <span className="gt-tt-count-pill">
                      {daySessions.length} {daySessions.length === 1 ? 'Session' : 'Sessions'}
                    </span>
                  </div>
                  <div className="gt-tt-card-body">
                    {daySessions.length > 0 ? (
                      daySessions.map((s, idx) => (
                        <div className="gt-tt-session" key={`${day}-${s.start}-${s.course}-${idx}`}>
                          <div className="gt-tt-session-top">
                            <span className="gt-tt-time">{s.start} – {s.end}</span>
                            {s.location && <span className="gt-tt-room">{s.location}</span>}
                          </div>
                          <strong className="gt-tt-course">{s.course}</strong>
                          <div className="gt-tt-meta">
                            <span>{s.age_group || 'All Levels'}</span>
                            {s.instructor && <span>&bull; {s.instructor}</span>}
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="gt-tt-empty">No matching sessions on {day}.</p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}

function FormMessage({ message, error }) {
  if (!message && !error) return null;
  return <p className={error ? 'form-message error' : 'form-message'} role="status">{error || message}</p>;
}

function Admission({ data }) {
  const params = new URLSearchParams(location.search);
  const defaultCourse = params.get('course') || '';
  const defaultEmail = params.get('email') || '';
  const [form, setForm] = useState({
    student_name: '',
    date_of_birth: '',
    guardian_name: '',
    phone: '',
    email: defaultEmail,
    course: defaultCourse,
    preferred_time: '',
    experience: 'None / Complete Beginner',
    message: '',
    consent_given: false,
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const result = await sendForm('/api/applications/', form);
      setMessage(`Thanks. Your application reference is ${result.reference}. Our team will be in touch.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageIntro kicker="START HERE" title="Book your first class." text="Tell us a little about the student and we’ll help you find the right class." />
      <section className="gt-section">
        <div className="wrap form-layout">
          <form className="form-card" onSubmit={submit}>
            <div className="form-grid">
              <Field label="Student name"><input name="student_name" value={form.student_name} onChange={change} required /></Field>
              <Field label="Date of birth"><input type="date" name="date_of_birth" value={form.date_of_birth} onChange={change} required /></Field>
              <Field label="Parent or guardian (if under 18)"><input name="guardian_name" value={form.guardian_name} onChange={change} /></Field>
              <Field label="Phone"><input name="phone" type="tel" value={form.phone} onChange={change} required /></Field>
              <Field label="Email (optional)"><input name="email" type="email" value={form.email} onChange={change} /></Field>
              <Field label="Programme">
                <select name="course" value={form.course} onChange={change} required>
                  <option value="">Choose a course</option>
                  {data.courses.map((c) => <option value={c.id} key={c.id}>{c.name}</option>)}
                </select>
              </Field>
              <Field label="Preferred days or time"><input name="preferred_time" value={form.preferred_time} onChange={change} /></Field>
              <Field label="Previous experience">
                <select name="experience" value={form.experience} onChange={change}>
                  {['None / Complete Beginner', 'Less than 1 Year', '1–3 Years', '3+ Years / Graded Belt'].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </Field>
              <Field label="Anything else?" wide><textarea name="message" rows="4" value={form.message} onChange={change} /></Field>
            </div>
            <label className="consent">
              <input type="checkbox" name="consent_given" checked={form.consent_given} onChange={change} required />
              I agree that Greentrack may contact me about this application.
            </label>
            <FormMessage message={message} error={error} />
            <button className="btn-dojo-primary" disabled={busy}>
              <span>{busy ? 'Sending…' : 'Send application'}</span>
              <span className="btn-arrow">&rarr;</span>
            </button>
          </form>

          <aside className="form-aside">
            <p className="eyebrow">WHAT HAPPENS NEXT</p>
            <h2>We’ll take it from here.</h2>
            <p>Our team will contact you to answer questions and arrange a trial class that fits your schedule.</p>
            <a className="text-link" href={`https://wa.me/${data.settings?.whatsapp}`}>Prefer WhatsApp? <span>&rarr;</span></a>
          </aside>
        </div>
      </section>
    </>
  );
}

function Field({ label, wide, children }) {
  return (
    <label className={`field ${wide ? 'wide' : ''}`}>
      <span>{label}</span>
      {children}
    </label>
  );
}

function Contact({ data }) {
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', email: '', subject: '', message: '' });
  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await sendForm('/api/enquiries/', form);
      setMessage('Your message has reached our team. We’ll reply shortly.');
      setForm({ name: '', phone: '', email: '', subject: '', message: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageIntro kicker="COME SAY HELLO" title="Let’s talk training." text="Questions about classes, schedules or getting started? We’re happy to help." />
      <section className="gt-section">
        <div className="wrap contact-layout">
          <div className="contact-details">
            <p><b>Call the dojo</b><a href={`tel:${data.settings?.phone}`}>{data.settings?.phone}</a></p>
            <p><b>Email</b><a href={`mailto:${data.settings?.email}`}>{data.settings?.email}</a></p>
            <p><b>Visit us</b><span>{data.settings?.address}</span></p>
            <p><b>Hours</b><span>{data.settings?.opening_hours}</span></p>
            {data.settings?.map_url && (
              <a className="text-link" href={data.settings.map_url} target="_blank" rel="noreferrer">
                Get directions <span>&rarr;</span>
              </a>
            )}
          </div>
          <form className="form-card" onSubmit={submit}>
            <div className="form-grid">
              <Field label="Your name"><input name="name" value={form.name} onChange={change} required /></Field>
              <Field label="Phone"><input name="phone" type="tel" value={form.phone} onChange={change} required /></Field>
              <Field label="Email (optional)"><input name="email" type="email" value={form.email} onChange={change} /></Field>
              <Field label="Subject"><input name="subject" value={form.subject} onChange={change} required /></Field>
              <Field label="Message" wide><textarea name="message" rows="5" value={form.message} onChange={change} required /></Field>
            </div>
            <FormMessage message={message} error={error} />
            <button className="btn-dojo-primary" disabled={busy}>
              <span>{busy ? 'Sending…' : 'Send message'}</span>
              <span className="btn-arrow">&rarr;</span>
            </button>
          </form>
        </div>
      </section>
    </>
  );
}

function SimplePage({ title, text }) {
  return (
    <section className="page-intro">
      <div className="wrap">
        <p className="eyebrow">GREEN TRACK MARTIAL ARTS ACADEMY</p>
        <h1>{title}</h1>
        <p>{text}</p>
        <Link className="btn-dojo-primary" to="/" style={{ marginTop: '18px' }}>
          <span>Back to home</span>
          <span className="btn-arrow">&rarr;</span>
        </Link>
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
  const wpDisplay = s.phone || (s.whatsapp ? `+${s.whatsapp}` : '+91 98765 43210');
  const wpHref = `https://wa.me/${s.whatsapp || '919876543210'}?text=Hello%20Greentrack%20Martial%20Arts`;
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
              {s.whatsapp && (
                <a
                  className="gt-footer-cta-wa"
                  href={wpHref}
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
