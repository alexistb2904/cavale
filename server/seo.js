import fr from '../src/locales/fr.json' with { type: 'json' };
import en from '../src/locales/en.json' with { type: 'json' };
import { db, hydrateVehicle } from './db.js';

const LOCALES = { fr, en };
const PAGES = { '': 'home', '/fleet': 'fleet', '/contact': 'contact' };

const esc = (value) => String(value ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const fill = (text, vars) => text.replace(/\{\{(\w+)\}\}/g, (_, key) => vars[key] ?? '');

const publishedVehicle = db.prepare("SELECT * FROM vehicles WHERE slug = ? AND status = 'published'");

// Works out the head tags for a URL. The React app replaces them once it runs.
function headFor(pathname, origin) {
  const match = pathname.replace(/\/$/, '').match(/^\/(fr|en)(\/.*)?$/);
  if (!match) return { status: 200, lang: 'fr', title: 'Cavale', tags: '<meta name="robots" content="noindex">' };
  const [, lang, rest = ''] = match;
  const seo = LOCALES[lang].seo;
  let page = PAGES[rest];
  let title;
  let description;
  let image = `${origin}/og.png`;
  let jsonLd;
  const slug = rest.match(/^\/fleet\/([\w-]+)$/)?.[1];

  if (page) {
    ({ title, description } = seo[page]);
    if (page === 'home') {
      jsonLd = { '@context': 'https://schema.org', '@type': 'AutoRental', name: 'Cavale', url: `${origin}/${lang}`, description, priceRange: '€€€' };
    }
  } else if (slug) {
    const vehicle = hydrateVehicle(publishedVehicle.get(slug));
    if (vehicle) {
      page = 'vehicle';
      const vars = { name: `${vehicle.make} ${vehicle.model}`, price: vehicle.price_day, power: vehicle.power_bhp ?? '', seats: vehicle.seats ?? '' };
      title = fill(seo.vehicle.title, vars);
      description = fill(seo.vehicle.description, vars);
      if (vehicle.images[0]) image = origin + vehicle.images[0].url;
      jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Car',
        name: vars.name,
        brand: { '@type': 'Brand', name: vehicle.make },
        model: vehicle.model,
        vehicleModelDate: vehicle.year || undefined,
        fuelType: vehicle.fuel_type || undefined,
        vehicleTransmission: vehicle.gearbox || undefined,
        seatingCapacity: vehicle.seats || undefined,
        color: vehicle.color_name || undefined,
        image: vehicle.images.map((i) => origin + i.url),
        description: vehicle[`description_${lang}`] || description,
        offers: { '@type': 'Offer', price: vehicle.price_day, priceCurrency: 'EUR', availability: 'https://schema.org/InStock', url: `${origin}/${lang}/fleet/${slug}` },
      };
    }
  }

  if (!page) return { status: 404, lang, title: seo.notFound.title, tags: '<meta name="robots" content="noindex">' };

  const url = (l) => `${origin}/${l}${rest}`;
  const tags = [
    `<meta name="description" content="${esc(description)}">`,
    `<link rel="canonical" href="${url(lang)}">`,
    `<link rel="alternate" hreflang="fr" href="${url('fr')}">`,
    `<link rel="alternate" hreflang="en" href="${url('en')}">`,
    `<link rel="alternate" hreflang="x-default" href="${url('fr')}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="Cavale">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(description)}">`,
    `<meta property="og:url" content="${url(lang)}">`,
    `<meta property="og:image" content="${esc(image)}">`,
    `<meta property="og:locale" content="${lang === 'fr' ? 'fr_FR' : 'en_GB'}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    jsonLd && `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`,
  ];
  return { status: 200, lang, title, tags: tags.filter(Boolean).join('\n    ') };
}

export function renderPage(template, pathname, origin) {
  const head = headFor(pathname, origin);
  const tags = head.tags.replace(/<(meta|link|script)/g, '<$1 data-seo');
  const html = template
    .replace(/<html lang="[^"]*"/, `<html lang="${head.lang}"`)
    .replace(/<title>[^<]*<\/title>/, `<title data-seo>${esc(head.title)}</title>\n    ${tags}`);
  return { status: head.status, html };
}

export function sitemap(origin) {
  const paths = ['', '/fleet', '/contact', ...db.prepare("SELECT slug FROM vehicles WHERE status = 'published'").all().map((v) => `/fleet/${v.slug}`)];
  const urls = paths.flatMap((p) =>
    ['fr', 'en'].map(
      (lang) =>
        `<url><loc>${origin}/${lang}${p}</loc><xhtml:link rel="alternate" hreflang="fr" href="${origin}/fr${p}"/><xhtml:link rel="alternate" hreflang="en" href="${origin}/en${p}"/></url>`,
    ),
  );
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>`;
}
