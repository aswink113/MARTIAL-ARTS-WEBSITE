import { useMemo, useState } from 'react';
import { PageIntro } from '../shared';

const CATEGORY_ORDER = [
  'Academy T-Shirts',
  'Jerseys',
  'Uniforms (Gi)',
  'Protective Guards',
  'Training Equipment',
  'Other',
];

function parseSizes(raw) {
  if (!raw || !String(raw).trim()) return [];
  const text = String(raw).trim();
  if (text.includes(',')) {
    return text
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => part.replace(/^(kids|adult)\s+/i, (m) => m));
  }
  if (text.includes('/')) {
    return text
      .split('/')
      .map((part) => part.trim().replace(/\s+options$/i, '').trim())
      .filter(Boolean);
  }
  return [text];
}

function formatPrice(price) {
  if (!price && price !== 0) return '';
  const num = Number(price);
  if (Number.isNaN(num)) return '';
  return `₹${num % 1 === 0 ? num.toFixed(0) : num.toFixed(2)}`;
}

function buildOrderHref(whatsapp, item, selectedSize) {
  const phone = whatsapp || '919876543210';
  const parts = [
    `Hello GreenTrack Martial Arts, I would like to order / enquire about: ${item.name} (${item.categoryLabel || item.category}).`,
  ];
  if (selectedSize) parts.push(`Selected size: ${selectedSize}.`);
  else if (item.sizes) parts.push(`Available sizes: ${item.sizes}.`);
  const priced = formatPrice(item.price);
  if (priced) parts.push(`Listed price: ${priced}.`);
  else if (item.priceNote) parts.push(`${item.priceNote}.`);
  return `https://wa.me/${phone}?text=${encodeURIComponent(parts.join(' '))}`;
}

function ShopCard({ item, whatsapp }) {
  const sizeOptions = useMemo(() => parseSizes(item.sizes), [item.sizes]);
  const [selectedSize, setSelectedSize] = useState(() => (sizeOptions.length === 1 ? sizeOptions[0] : ''));
  const needsSize = sizeOptions.length > 1;
  const priced = formatPrice(item.price);

  return (
    <article className="gt-shop-item">
      <div className="gt-shop-media">
        {item.image ? (
          <img src={item.image} alt={item.name} loading="lazy" decoding="async" />
        ) : (
          <div className="gt-shop-media-fallback" aria-hidden="true">
            <span>GreenTrack</span>
          </div>
        )}
      </div>
      <div className="gt-shop-body">
        <p className="gt-shop-category">{item.categoryLabel || item.category}</p>
        <h2 className="gt-shop-title">{item.name}</h2>

        <div className="gt-shop-meta">
          {priced ? (
            <p className="gt-shop-price-value">{priced}</p>
          ) : (
            item.priceNote && <p className="gt-shop-price">{item.priceNote}</p>
          )}

          {sizeOptions.length > 0 && (
            <div className="gt-shop-size-picker">
              <span className="gt-shop-size-label">
                {needsSize ? 'Select size' : 'Size'}
              </span>
              <div className="gt-shop-size-options" role="group" aria-label={`Sizes for ${item.name}`}>
                {sizeOptions.map((size) => (
                  <button
                    type="button"
                    key={size}
                    className={selectedSize === size ? 'gt-shop-size active' : 'gt-shop-size'}
                    onClick={() => setSelectedSize(size)}
                    aria-pressed={selectedSize === size}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {needsSize && !selectedSize ? (
          <button type="button" className="gt-shop-wa gt-shop-wa-disabled" disabled>
            Select a size first
          </button>
        ) : (
          <a
            className="gt-shop-wa"
            href={buildOrderHref(whatsapp, item, selectedSize)}
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp Enquire
          </a>
        )}
      </div>
    </article>
  );
}

export default function Shop({ data }) {
  const [category, setCategory] = useState('All');
  const items = data.merchandise || [];
  const whatsapp = data.settings?.whatsapp || '';

  const categories = useMemo(() => {
    const byValue = new Map();
    items.forEach((m) => {
      if (!byValue.has(m.category)) {
        byValue.set(m.category, m.categoryLabel || m.category);
      }
    });
    const ordered = CATEGORY_ORDER
      .filter((c) => byValue.has(c))
      .map((c) => ({ value: c, label: byValue.get(c) }));
    const extras = [...byValue.entries()]
      .filter(([value]) => !CATEGORY_ORDER.includes(value))
      .map(([value, label]) => ({ value, label }));
    return [{ value: 'All', label: 'All' }, ...ordered, ...extras];
  }, [items]);

  const filtered = category === 'All' ? items : items.filter((m) => m.category === category);

  return (
    <>
      <PageIntro
        kicker="OFFICIAL ACADEMY GEAR"
        title="Shop"
        text="T-shirts, Gi, guards & training gear — enquire on WhatsApp."
      />
      <section className="gt-section gt-shop-section">
        <div className="wrap">
          <div className="filters">
            {categories.map((entry) => (
              <button
                type="button"
                className={category === entry.value ? 'filter active' : 'filter'}
                key={entry.value}
                onClick={() => setCategory(entry.value)}
              >
                {entry.label}
              </button>
            ))}
          </div>

          <div className="gt-shop-grid">
            {filtered.map((item) => (
              <ShopCard key={item.id || item.name} item={item} whatsapp={whatsapp} />
            ))}
          </div>

          {!filtered.length && (
            <p className="gt-shop-empty">Official gear listings will appear here soon. Message us on WhatsApp for current stock.</p>
          )}
        </div>
      </section>
    </>
  );
}
