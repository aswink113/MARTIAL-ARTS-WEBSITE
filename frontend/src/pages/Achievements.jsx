import { PageIntro, AchievementCard } from '../shared';

export default function Achievements({ data }) {
  return (
    <>
      <PageIntro kicker="MOMENTS THAT MATTER" title="Progress worth celebrating." text="Every grade and every breakthrough tells a story of commitment." />
      <section className="gt-section gt-section-dark">
        <div className="wrap">
          <div className="gt-honor-grid">
            {data.achievements.map((a) => (
              <AchievementCard key={`${a.title}-${a.date}`} achievement={a} />
            ))}
          </div>
          {!data.achievements.length && <p>Our next milestones are on the way.</p>}
        </div>
      </section>
    </>
  );
}

