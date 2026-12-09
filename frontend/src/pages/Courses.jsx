import { useState } from 'react';
import { PageIntro, CourseCard } from '../shared';

export default function Courses({ data }) {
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
          <div className="gt-program-grid">
            {filtered.map((c) => <CourseCard key={c.id} course={c} />)}
          </div>
          {!filtered.length && <p>No courses match that search.</p>}
        </div>
      </section>
    </>
  );
}

