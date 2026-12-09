import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { AchievementCard, resolveBranches, SectionHead } from '../shared';

export default function About({ data }) {
  const courses = data.courses || [];
  const achievements = data.achievements || [];
  const branches = resolveBranches(data);
  const openingHours = data.settings?.opening_hours || 'Mon–Sat: 6:00 PM – 9:00 PM';
  const teamImage = data.settings?.team_image || '';
  const teamSlogan =
    data.settings?.team_slogan ||
    'One dojo. One family. Discipline that lasts a lifetime.';

  const academyName = data.settings?.academy_name || 'Green Track Martial Arts';
  const aboutHeroImage =
    data.settings?.founder_image ||
    '/static/images/founder-kyoshi-nazar.png?v=20261207a';

  return (
    <>
      <section className="gt-about-hero" aria-labelledby="gt-about-hero-title">
        <div className="gt-about-hero-bg" aria-hidden="true">
          <picture>
            <source srcSet="/static/images/hero-dojo-bg.webp?v=20260309a" type="image/webp" />
            <img
              src="/static/images/hero-dojo-bg.jpg?v=20260309a"
              alt=""
              className="gt-about-hero-bg-img"
              loading="lazy"
              decoding="async"
            />
          </picture>
          <div className="gt-about-hero-scrim" />
        </div>

        <div className="wrap gt-about-hero-layout">
          <div className="gt-about-hero-portrait">
            <div className="gt-about-hero-portrait-frame">
              <img src={aboutHeroImage} alt="Kyoshi Nazar Master" loading="lazy" decoding="async" />
            </div>
            <p className="gt-about-hero-portrait-caption">
              <strong>Kyoshi Nazar Master</strong>
              <span>Founder of Greentrack</span>
            </p>
          </div>

          <div className="gt-about-hero-copy">
            <h1
              id="gt-about-hero-title"
              className="gt-about-hero-title"
              aria-label={academyName}
            >
              <span className="gt-about-hero-title-shine" aria-hidden="true">
                {(() => {
                  let charIndex = 0;
                  const words = String(academyName).trim().split(/\s+/);
                  const primary = words[0] || 'Greentrack';
                  const secondaryWords = words.slice(1);
                  const renderWord = (word, key, accent = false) => (
                    <span
                      className={`gt-about-hero-word${accent ? ' is-accent' : ''}`}
                      key={key}
                    >
                      {word.split('').map((char) => {
                        const i = charIndex++;
                        return (
                          <span
                            key={`${key}-${i}`}
                            className="gt-about-hero-char"
                            style={{ animationDelay: `${0.12 + i * 0.045}s` }}
                          >
                            {char}
                          </span>
                        );
                      })}
                    </span>
                  );
                  return (
                    <span className="gt-about-hero-line">
                      {renderWord(primary, 'p')}
                      {secondaryWords.map((word, wi) => (
                        <Fragment key={`s-${wi}`}>
                          <span className="gt-about-hero-gap">&nbsp;</span>
                          {renderWord(word, `s-${wi}`, true)}
                        </Fragment>
                      ))}
                    </span>
                  );
                })()}
              </span>
            </h1>
            <p className="gt-about-hero-lead">
              Founder’s Legacy • Academy History • Future Vision &amp; Roadmap — Est. 2003
            </p>
          </div>
        </div>
      </section>

      <section className="gt-section gt-section-dark gt-about-heritage-dark">
        <div className="wrap gt-about-content">
          <article className="gt-about-block">
            <h2>About the Founder — Kyoshi Nazar Master</h2>
            <p className="gt-about-cred">
              Late Founder of Green Track Martial Arts Academy • 8th Dan Black Belt in Karate • Chief Kung-Fu
              Master of Kerala • 40+ Years Experience • Ayurveda &amp; Marma Specialist • AIMMA Core Member
            </p>
            <p className="body-copy">
              <strong>Kyoshi Nazar Master</strong> was the visionary founder and guiding pillar behind Green Track
              Martial Arts Academy, established in 2003. Holding an 8th Dan Black Belt in Karate, recognized as the
              Chief Kung-Fu Master of Kerala, and serving as a Core Member of AIMMA, he dedicated more than four
              decades of his life to mastering, teaching, and advancing martial arts across the region.
            </p>
            <p className="body-copy">
              Beyond technical mastery in Karate, Kung-Fu, and traditional disciplines, Kyoshi Nazar Master possessed
              deep knowledge of Ayurveda and Marma treatment—reflecting a holistic philosophy uniting physical
              strength, internal wellness, and human resilience. His mentorship shaped generations of disciplined
              students and dedicated instructors.
            </p>
            <p className="body-copy">
              Equally central to his life was community service and social responsibility. From distributing books and
              umbrellas to students, to supporting local football tournaments and extending financial aid to
              underprivileged families and learners, his legacy endures in every student and instructor of the Academy.
            </p>
          </article>

          <article className="gt-about-block">
            <h2>About Us &amp; History of Green Track Martial Arts Academy</h2>
            <p className="gt-about-cred">
              Established 2003 | Motto: Discipline • Confidence • Self-Defense
            </p>
            <div className="gt-legacy-pills">
              <span>20+ Years of Excellence</span>
              <span>National &amp; International Champions</span>
              <span>100+ Medals</span>
              <span>10+ School Programs</span>
              <span>{branches.length} Active Branches</span>
            </div>
            <p className="body-copy">
              Founded in 2003 by late <strong>Kyoshi Nazar Master</strong>, Green Track Martial Arts Academy began
              with a single center and grew steadily into a respected martial arts institution built on the core values
              of Discipline, Confidence, and Self-Defense. At its peak, the Academy expanded to around eight branches,
              training hundreds of students across communities and schools.
            </p>
            <p className="body-copy">
              Our students have brought pride to the Academy at major competitive arenas—including the National
              Championship (2017) and International Karate Championship (2018)—earning individual and team records
              along with over 115 medals across Gold, Silver, and Bronze categories. Following the passing of our
              Founder, the Academy underwent a thoughtful restructuring while safeguarding its core traditions.
            </p>
            <p className="body-copy">
              Today, under the leadership of Director &amp; Chief Instructor <strong>Nishad Nazar</strong> and our
              senior instructor team, Green Track operates across three active branches with structured programs in
              Karate, Kung-Fu, Boxing, and Self-Defense.
            </p>
          </article>

          <article className="gt-about-block">
            <h2>Future Vision &amp; Roadmap</h2>
            <p className="gt-about-cred">
              Olympics &amp; Global Arenas • Holistic Health Ecosystem • Modern Self-Defense • Branch Expansion
            </p>
            <p className="body-copy">
              Looking ahead, Green Track Martial Arts Academy is committed to elevating dedicated martial arts athletes
              onto the world’s premier sporting platforms—including the Olympics, National Games, and International
              Championships. By providing structured professional coaching, competitive exposure, and disciplined
              mentorship, we aim to help young talents achieve sporting excellence and build better, brighter futures.
            </p>
            <p className="body-copy">
              Beyond competitive sports, our long-term mission is to build a thriving, health-conscious ecosystem for
              society—empowering students, women, working adults, and senior citizens alike. Integrating time-tested
              traditional wisdom with modern fitness and wellness practices, we focus on preventive health, physical
              resilience, and mental well-being to nurture a stronger, healthier, and disease-free community.
            </p>
            <p className="body-copy">
              At the same time, recognizing the evolving safety challenges of the modern era alongside traditional
              values, we are expanding specialized Self-Defense programs to equip every individual—especially children
              and women—with practical confidence and personal protection skills, supported by plans to open new
              training branches in the near future.
            </p>
            <div className="gt-legacy-pills" style={{ marginTop: '1.25rem' }}>
              <span>Empowering Athletes</span>
              <span>Women &amp; Youth</span>
              <span>Senior Citizens</span>
              <span>Stronger, Healthier Society</span>
            </div>
          </article>
        </div>
      </section>

      <section className="gt-section gt-section-dark gt-about-team-section">
        <div className="gt-about-team-galaxy" aria-hidden="true">
          <span className="gt-about-team-galaxy-core" />
          <span className="gt-about-team-galaxy-swirl" />
          <span className="gt-about-team-galaxy-ring gt-about-team-galaxy-ring--1" />
          <span className="gt-about-team-galaxy-ring gt-about-team-galaxy-ring--2" />
          <span className="gt-about-team-galaxy-ring gt-about-team-galaxy-ring--3" />
          <span className="gt-about-team-galaxy-stars" />
        </div>
        <div className="wrap">
          <div className="gt-about-team-head">
            <h2 className="gt-about-team-title">
              <span>Our</span>
              <span className="gt-about-team-title-accent">Team</span>
            </h2>
          </div>

          <div className="gt-about-team-frame">
            {teamImage ? (
              <img src={teamImage} alt="Green Track coaching team" loading="lazy" decoding="async" />
            ) : (
              <div className="gt-about-team-empty">
                Upload a team photo from Our Team Photo in the admin panel.
              </div>
            )}
          </div>
          <p className="gt-about-team-slogan">{teamSlogan}</p>
        </div>
      </section>

      <section className="gt-section gt-section-dark">
        <div className="wrap">
          <SectionHead title="Our Kozhikode Branches" link="/contact" linkText="Contact &amp; Directions" />
          <div className="card-grid">
            {branches.map((b) => (
              <article className="course-card gt-dojo-card gt-about-branch-card" key={b.name}>
                <div className="course-body">
                  <div className="gt-about-branch-top">
                    <span className="gt-about-branch-pill">Active Branch</span>
                    <span className="course-meta gt-about-branch-hours">{openingHours}</span>
                  </div>
                  <h3>{b.name}</h3>
                  <p className="gt-about-branch-address">{b.address}</p>
                  {b.inCharge && (
                    <p className="gt-about-branch-charge">
                      <span>In-Charge</span>
                      <strong>{b.inCharge}</strong>
                    </p>
                  )}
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
        <section className="gt-section gt-section-dark">
          <div className="wrap">
            <SectionHead title="Courses We Provide" link="/courses" linkText="Full Syllabus &amp; Fees" />
            <div className="gt-curriculum-grid">
              {courses.map((c, idx) => {
                const disciplineKey = String(c.discipline || 'general')
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, '-');
                return (
                  <article
                    className={`gt-curriculum-card gt-curriculum-${disciplineKey}`}
                    key={c.id || c.slug}
                  >
                    <span className="gt-curriculum-rail" aria-hidden="true" />
                    <div className="gt-curriculum-index">{String(idx + 1).padStart(2, '0')}</div>
                    <div className="gt-curriculum-body">
                      <div className="gt-curriculum-meta">
                        <span className="gt-curriculum-discipline">{c.discipline}</span>
                        {c.level && <span className="gt-curriculum-level">{c.level}</span>}
                      </div>
                      <h3>{c.name}</h3>
                      <p>{c.summary}</p>
                      <div className="gt-curriculum-foot">
                        <span className="gt-curriculum-age">{c.age_group}</span>
                        <Link className="gt-curriculum-cta" to={`/courses/${c.slug}`}>
                          Explore syllabus <b>&rarr;</b>
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {achievements.length > 0 && (
        <section className="gt-section gt-section-dark">
          <div className="wrap">
            <SectionHead title="Academy Achievements" link="/achievements" linkText="All Achievements" />
            <div className="gt-honor-grid">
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

