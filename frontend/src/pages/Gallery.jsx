import { PageIntro, GalleryStrip } from '../shared';

export default function Gallery({ data }) {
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

