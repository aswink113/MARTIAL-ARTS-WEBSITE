import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const PAGE_SEO = {
  '/': {
    title: 'Karate, Kung-Fu & Self-Defense Classes in Kozhikode',
    description:
      'GreenTrack Martial Arts (GREEN TRACK Kung-fu Of Karate), Kozhikode — karate, kung-fu, boxing and self-defense. Ages 5–60, trial classes at Areekkad · Thiruvannur · Marad.',
  },
  '/courses': {
    title: 'Martial Arts Courses in Kozhikode',
    description:
      'Explore GreenTrack courses — kids martial arts, karate, kung-fu, boxing and self-defense programmes with experienced Kozhikode instructors.',
  },
  '/about': {
    title: 'About GreenTrack Martial Arts Academy',
    description:
      'Learn the legacy of Kyoshi Nazar Master and Green Track Martial Arts Academy — discipline, confidence and self-defense training since 2003.',
  },
  '/gallery': {
    title: 'Dojo Gallery | GreenTrack Martial Arts',
    description:
      'Photos and moments from GreenTrack Martial Arts classes, events and training across Kozhikode branches.',
  },
  '/achievements': {
    title: 'Achievements & Medals | GreenTrack Martial Arts',
    description:
      'Competition medals, belts and student achievements from GreenTrack Martial Arts Academy, Kozhikode.',
  },
  '/shop': {
    title: 'Academy Merchandise & Training Gear | GreenTrack',
    description:
      'Browse GreenTrack academy T-shirts, Gi, protective guards and training equipment. WhatsApp purchase enquiry — Kozhikode.',
  },
  '/timetable': {
    title: 'Class Timetable | GreenTrack Martial Arts Kozhikode',
    description:
      'Weekly martial arts class timetable for kids, karate, boxing and self-defense batches at GreenTrack Kozhikode.',
  },
  '/admission': {
    title: 'Admission & Online Enquiry | GreenTrack Martial Arts',
    description:
      'Join GreenTrack Martial Arts — ages 5–60, trial class available. Enquire online for Kozhikode branches. Documents: Aadhaar copy & 2 photos.',
  },
  '/contact': {
    title: 'Contact & Branches | GreenTrack Martial Arts Kozhikode',
    description:
      'Contact GreenTrack Martial Arts — phone, WhatsApp, Areekkad, Thiruvannur and Marad branch details in Kozhikode.',
  },
  '/privacy': {
    title: 'Privacy Notice | GreenTrack Martial Arts',
    description: 'How GreenTrack Martial Arts uses enquiry and admission information.',
  },
};

function upsertMeta(attr, key, content) {
  if (!content) return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertLink(rel, href) {
  if (!href) return;
  let el = document.head.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function upsertJsonLd(id, data) {
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement('script');
    el.type = 'application/ld+json';
    el.id = id;
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(data);
}

function resolvePageSeo(pathname, data) {
  const settings = data?.settings || {};
  const academy = settings.academy_name || 'GreenTrack Martial Arts';
  const courseMatch = pathname.match(/^\/courses\/([^/]+)\/?$/);
  if (courseMatch) {
    const course = (data?.courses || []).find((c) => c.slug === courseMatch[1]);
    if (course) {
      return {
        title: `${course.name} | ${academy}`,
        description:
          course.summary ||
          course.description ||
          `${course.name} training at ${academy}, Kozhikode. Ages ${course.age_group || '5–60'}.`,
        image: course.image || '',
      };
    }
  }
  const page = PAGE_SEO[pathname] || PAGE_SEO['/'];
  return {
    title: `${page.title} | ${academy}`,
    description: page.description,
    image: settings.logo || '',
  };
}

export function useSiteSeo(data) {
  const { pathname } = useLocation();

  useEffect(() => {
    const origin = window.location.origin;
    const path = pathname.endsWith('/') && pathname !== '/' ? pathname.slice(0, -1) : pathname;
    const page = resolvePageSeo(path, data);
    const canonical = `${origin}${path === '/' ? '/' : path}`;
    const image = page.image
      ? page.image.startsWith('http')
        ? page.image
        : `${origin}${page.image}`
      : `${origin}/static/images/greentrack-logo.png`;
    const courseSlug = path.match(/^\/courses\/([^/]+)$/)?.[1];

    document.title = page.title;
    upsertMeta('name', 'description', page.description);
    upsertMeta('name', 'robots', 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1');
    upsertLink('canonical', canonical);

    upsertMeta('property', 'og:type', courseSlug ? 'article' : 'website');
    upsertMeta('property', 'og:site_name', data?.settings?.academy_name || 'GreenTrack Martial Arts');
    upsertMeta('property', 'og:locale', 'en_IN');
    upsertMeta('property', 'og:title', page.title);
    upsertMeta('property', 'og:description', page.description);
    upsertMeta('property', 'og:url', canonical);
    upsertMeta('property', 'og:image', image);

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', page.title);
    upsertMeta('name', 'twitter:description', page.description);
    upsertMeta('name', 'twitter:image', image);

    const settings = data?.settings || {};
    upsertJsonLd('gt-seo-webpage', {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: page.title,
      description: page.description,
      url: canonical,
      isPartOf: { '@type': 'WebSite', name: settings.academy_name || 'GreenTrack Martial Arts', url: origin },
      about: {
        '@type': 'SportsActivityLocation',
        name: settings.academy_name || 'GreenTrack Martial Arts',
        address: settings.address || 'Kozhikode, Kerala',
      },
    });

    if (courseSlug) {
      const course = (data?.courses || []).find((c) => c.slug === courseSlug);
      if (course) {
        upsertJsonLd('gt-seo-course', {
          '@context': 'https://schema.org',
          '@type': 'Course',
          name: course.name,
          description: course.summary || course.description || course.name,
          provider: {
            '@type': 'Organization',
            name: settings.academy_name || 'GreenTrack Martial Arts',
            sameAs: origin,
          },
          url: canonical,
        });
      }
    } else {
      document.getElementById('gt-seo-course')?.remove();
    }
  }, [pathname, data]);
}

export function SiteSeo({ data }) {
  useSiteSeo(data);
  return null;
}
