import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageIntro } from '../shared';

export default function Timetable({ data }) {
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
      <section className="gt-section gt-section-light gt-tt-section">
        <div className="gt-tt-atmosphere" aria-hidden="true" />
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
            <Link className="btn-dojo-primary gt-tt-book" to="/admission">
              <span>Book a Free Class</span>
              <span className="btn-arrow">&rarr;</span>
            </Link>
          </div>

          <div className="gt-tt-grid">
            {visibleDays.map((day) => {
              const daySessions = sessions.filter(
                (s) => s.weekday === day && (selectedCourse === 'All' || s.course === selectedCourse)
              );
              return (
                <article className="gt-tt-board" key={day}>
                  <header className="gt-tt-board-head">
                    <div className="gt-tt-day-block">
                      <span className="gt-tt-day-label">Training Day</span>
                      <h2>{day}</h2>
                    </div>
                    <span className="gt-tt-count-pill">
                      {daySessions.length} {daySessions.length === 1 ? 'Session' : 'Sessions'}
                    </span>
                  </header>
                  <div className="gt-tt-board-body">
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

