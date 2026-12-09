from __future__ import annotations

import json
import re
from html import escape

from courses.models import Course
from .models import SiteSettings


def site_base_url(request) -> str:
    return request.build_absolute_uri('/').rstrip('/')


def get_site_settings() -> SiteSettings:
    return SiteSettings.objects.first() or SiteSettings(academy_name='Greentrack Martial Arts')


def absolute_media_url(request, path: str | None) -> str:
    if not path:
        return ''
    if str(path).startswith(('http://', 'https://')):
        return str(path)
    return request.build_absolute_uri(str(path))


def default_seo(request) -> dict:
    settings_obj = get_site_settings()
    base = site_base_url(request)
    logo = absolute_media_url(request, getattr(settings_obj.logo, 'url', None) if settings_obj.logo else None)
    if not logo:
        logo = f'{base}/static/images/greentrack-logo.png'
    description = (
        f'{settings_obj.academy_name} in Kozhikode — karate, kung-fu, boxing and self-defense training '
        f'for ages 5–60. Trial classes available at Areekkad, Thiruvannur and Marad. '
        f'{settings_obj.tagline}'
    )
    return {
        'title': f'{settings_obj.academy_name} | Karate, Kung-Fu & Self-Defense in Kozhikode',
        'description': description[:320],
        'canonical': base + '/',
        'image': logo,
        'academy_name': settings_obj.academy_name,
        'tagline': settings_obj.tagline,
        'phone': settings_obj.phone,
        'email': settings_obj.email,
        'address': settings_obj.address,
        'opening_hours': settings_obj.opening_hours,
        'map_url': settings_obj.map_url,
        'instagram_url': settings_obj.instagram_url,
        'facebook_url': settings_obj.facebook_url,
        'youtube_url': settings_obj.youtube_url,
        'logo': logo,
        'base_url': base,
    }


def local_business_json_ld(request) -> dict:
    seo = default_seo(request)
    same_as = [u for u in [seo['instagram_url'], seo['facebook_url'], seo['youtube_url']] if u]
    data = {
        '@context': 'https://schema.org',
        '@type': ['SportsActivityLocation', 'LocalBusiness'],
        '@id': f"{seo['base_url']}/#organization",
        'name': seo['academy_name'],
        'alternateName': ['Green Track Martial Arts', 'Greentrack Martial Arts Academy'],
        'description': seo['description'],
        'url': seo['base_url'] + '/',
        'logo': seo['logo'],
        'image': seo['image'],
        'telephone': seo['phone'],
        'email': seo['email'],
        'address': {
            '@type': 'PostalAddress',
            'streetAddress': seo['address'],
            'addressLocality': 'Kozhikode',
            'addressRegion': 'Kerala',
            'addressCountry': 'IN',
        },
        'areaServed': ['Kozhikode', 'Calicut', 'Kerala'],
        'openingHours': seo['opening_hours'],
        'priceRange': '$$',
        'currenciesAccepted': 'INR',
        'paymentAccepted': 'Cash, UPI',
        'knowsLanguage': ['en', 'ml'],
        'hasMap': seo['map_url'] or None,
        'sameAs': same_as or None,
        'makesOffer': {
            '@type': 'Offer',
            'name': 'Martial arts trial class',
            'url': f"{seo['base_url']}/admission",
            'availability': 'https://schema.org/InStock',
        },
    }
    return {k: v for k, v in data.items() if v not in (None, '', [])}


def website_json_ld(request) -> dict:
    seo = default_seo(request)
    return {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        '@id': f"{seo['base_url']}/#website",
        'url': seo['base_url'] + '/',
        'name': seo['academy_name'],
        'description': seo['description'],
        'inLanguage': ['en', 'ml'],
        'publisher': {'@id': f"{seo['base_url']}/#organization"},
    }


def sitemap_entries(request) -> list[dict]:
    base = site_base_url(request)
    entries = [
        {'loc': f'{base}/', 'changefreq': 'weekly', 'priority': '1.0'},
        {'loc': f'{base}/courses', 'changefreq': 'weekly', 'priority': '0.9'},
        {'loc': f'{base}/about', 'changefreq': 'monthly', 'priority': '0.8'},
        {'loc': f'{base}/gallery', 'changefreq': 'weekly', 'priority': '0.7'},
        {'loc': f'{base}/achievements', 'changefreq': 'monthly', 'priority': '0.7'},
        {'loc': f'{base}/timetable', 'changefreq': 'weekly', 'priority': '0.8'},
        {'loc': f'{base}/admission', 'changefreq': 'weekly', 'priority': '0.9'},
        {'loc': f'{base}/contact', 'changefreq': 'monthly', 'priority': '0.8'},
        {'loc': f'{base}/privacy', 'changefreq': 'yearly', 'priority': '0.3'},
    ]
    for course in Course.objects.filter(is_active=True).only('slug'):
        entries.append({
            'loc': f'{base}/courses/{course.slug}',
            'changefreq': 'monthly',
            'priority': '0.75',
        })
    return entries


def inject_seo_into_html(html: str, request) -> str:
    """Inject SEO meta + JSON-LD into the built React index.html for crawlers."""
    seo = default_seo(request)
    graph = [local_business_json_ld(request), website_json_ld(request)]
    json_ld = json.dumps({'@context': 'https://schema.org', '@graph': [
        {k: v for k, v in node.items() if k != '@context'} for node in graph
    ]}, ensure_ascii=False)

    head_bits = f'''
    <title>{escape(seo["title"])}</title>
    <meta name="description" content="{escape(seo["description"])}" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
    <meta name="googlebot" content="index, follow" />
    <meta name="author" content="{escape(seo["academy_name"])}" />
    <meta name="geo.region" content="IN-KL" />
    <meta name="geo.placename" content="Kozhikode" />
    <link rel="canonical" href="{escape(seo["canonical"])}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="{escape(seo["academy_name"])}" />
    <meta property="og:locale" content="en_IN" />
    <meta property="og:locale:alternate" content="ml_IN" />
    <meta property="og:title" content="{escape(seo["title"])}" />
    <meta property="og:description" content="{escape(seo["description"])}" />
    <meta property="og:url" content="{escape(seo["canonical"])}" />
    <meta property="og:image" content="{escape(seo["image"])}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="{escape(seo["title"])}" />
    <meta name="twitter:description" content="{escape(seo["description"])}" />
    <meta name="twitter:image" content="{escape(seo["image"])}" />
    <script type="application/ld+json">{json_ld}</script>
'''
    # Replace existing title if present, else inject before </head>
    if re.search(r'<title>.*?</title>', html, flags=re.I | re.S):
        html = re.sub(r'<title>.*?</title>', f'<title>{escape(seo["title"])}</title>', html, count=1, flags=re.I | re.S)
    if 'name="description"' in html:
        html = re.sub(
            r'<meta\s+name="description"[^>]*>',
            f'<meta name="description" content="{escape(seo["description"])}" />',
            html,
            count=1,
            flags=re.I,
        )
    # Avoid duplicating injected block on multiple serves - strip previous inject marker
    html = re.sub(r'<!--gt-seo-start-->.*?<!--gt-seo-end-->', '', html, flags=re.S)
    inject = f'<!--gt-seo-start-->{head_bits}<!--gt-seo-end-->'
    if '</head>' in html.lower():
        # case-sensitive replace of first </head>
        idx = html.lower().rfind('</head>')
        html = html[:idx] + inject + html[idx:]
    return html
