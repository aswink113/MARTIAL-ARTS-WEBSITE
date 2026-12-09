import { Link, useParams } from 'react-router-dom';
import { PageIntro } from '../shared';
import SimplePage from './SimplePage';

export default function CourseDetail({ data }) {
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

