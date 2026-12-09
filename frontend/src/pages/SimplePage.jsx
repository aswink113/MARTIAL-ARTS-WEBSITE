import { Link } from 'react-router-dom';

export default function SimplePage({ title, text }) {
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

