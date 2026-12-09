import { Link } from 'react-router-dom';

export function csrfToken() {
  return document.cookie.split('; ').find((part) => part.startsWith('csrftoken='))?.split('=').slice(1).join('=') || '';
}

export async function sendForm(url, values) {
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


export const ACTIVE_BRANCHES = [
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

export function resolveBranches(data) {
  const list = data?.branches;
  return Array.isArray(list) && list.length ? list : ACTIVE_BRANCHES;
}

export function SectionHead({ title, link, linkText }) {
  return (
    <div className="section-head">
      <div>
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

export function PageIntro({ kicker, title, text }) {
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

export function CourseCard({ course }) {
  const disciplineKey = String(course.discipline || 'general')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');

  return (
    <article className={`gt-program-card gt-program-${disciplineKey}`}>
      <Link className="gt-program-card-link" to={`/courses/${course.slug}`} aria-label={`Explore ${course.name}`}>
        <div className="gt-program-media">
          {course.image ? (
            <img src={course.image} alt="" loading="lazy" decoding="async" />
          ) : (
            <div className="gt-program-media-empty" aria-hidden="true">GT</div>
          )}
          <div className="gt-program-media-fade" aria-hidden="true" />
          {course.discipline && <span className="gt-program-discipline">{course.discipline}</span>}
        </div>
        <div className="gt-program-body">
          <div className="gt-program-meta">
            {course.age_group && <span>{course.age_group}</span>}
            {course.level && <span>{course.level}</span>}
          </div>
          <h3>{course.name}</h3>
          {course.summary && <p>{course.summary}</p>}
          <div className="gt-program-foot">
            <span>WhatsApp fee details</span>
            <span className="gt-program-cta">
              Explore <b>&rarr;</b>
            </span>
          </div>
        </div>
      </Link>
    </article>
  );
}

export function AchievementCard({ achievement }) {
  const year = achievement.date ? new Date(achievement.date).getFullYear() : '';
  return (
    <article className="gt-honor-card gt-achievement-card">
      <div className="gt-honor-media">
        {achievement.image ? (
          <img src={achievement.image} alt={achievement.title} loading="lazy" decoding="async" />
        ) : (
          <div className="gt-honor-media-empty" aria-hidden="true">GT</div>
        )}
        <div className="gt-honor-media-fade" aria-hidden="true" />
        {achievement.award && <span className="gt-honor-award">{achievement.award}</span>}
        {year && <span className="gt-honor-year">{year}</span>}
      </div>
      <div className="gt-honor-body">
        {achievement.event && <p className="gt-honor-event">{achievement.event}</p>}
        <h3>{achievement.title}</h3>
        {achievement.description && <p>{achievement.description}</p>}
        {achievement.person && <strong className="gt-honor-person">{achievement.person}</strong>}
      </div>
    </article>
  );
}


export function GalleryStrip({ items }) {
  return (
    <div className="gallery-grid">
      {items.map((item, i) => (
        <article className={`gallery-tile tile-${i}`} key={item.title + i}>
          {item.image && <img src={item.image} alt={item.caption || item.title} loading="lazy" decoding="async" />}
          <div>
            <small>{item.category}</small>
            <h3>{item.title}</h3>
          </div>
        </article>
      ))}
    </div>
  );
}


export function FormMessage({ message, error }) {
  if (!message && !error) return null;
  return <p className={error ? 'form-message error' : 'form-message'} role="status">{error || message}</p>;
}


export function Field({ label, wide, children }) {
  return (
    <label className={`field ${wide ? 'wide' : ''}`}>
      <span>{label}</span>
      {children}
    </label>
  );
}

