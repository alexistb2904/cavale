import './env.js';
import express from 'express';
import { rateLimit } from 'express-rate-limit';
import path from 'node:path';
import { existsSync, readFileSync } from 'node:fs';
import { db, hydrateVehicle, ROOT, UPLOAD_DIR } from './db.js';
import { auth } from './auth.js';
import { admin } from './admin.js';
import { notify } from './mail.js';
import { renderPage, sitemap } from './seo.js';
import { ensureAdmin } from './seed.js';
import { quote, overlaps } from '../src/lib/pricing.js';

const app = express();
const PORT = +process.env.PORT || 3001;
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin', 'X-Frame-Options': 'SAMEORIGIN' });
  next();
});
app.use(express.json({ limit: '200kb' }));
app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '30d' }));

app.use('/api/auth', auth);
app.use('/api/admin', admin);

const origin = (req) => process.env.SITE_URL || `${req.protocol}://${req.get('host')}`;

// Public catalogue. Small fleet, so the browser gets the whole list and filters it locally.
app.get('/api/vehicles', (req, res) => {
  const rows = db.prepare("SELECT * FROM vehicles WHERE status = 'published' ORDER BY featured DESC, id DESC").all();
  res.json(rows.map((row) => ({ ...hydrateVehicle(row), specs: undefined })));
});

const bookedRanges = db.prepare(
  "SELECT start_date AS start, end_date AS end FROM requests WHERE type = 'booking' AND status != 'cancelled' AND vehicle_id = ? AND end_date >= date('now')",
);

app.get('/api/vehicles/:slug', (req, res) => {
  const vehicle = hydrateVehicle(db.prepare("SELECT * FROM vehicles WHERE slug = ? AND status = 'published'").get(req.params.slug));
  if (!vehicle) return res.status(404).json({ error: 'not_found' });
  res.json({ ...vehicle, booked: bookedRanges.all(vehicle.id) });
});

// Euro to dollar rate from the European Central Bank feed, cached for an hour.
// Requests that arrive during a refresh wait for it instead of reading the stale value.
let rate = { USD: 1.08, date: null, at: 0 };
let refreshing = null;
async function refreshRate() {
  try {
    const data = await (await fetch('https://api.frankfurter.dev/v1/latest?base=EUR&symbols=USD', { signal: AbortSignal.timeout(6000) })).json();
    if (data.rates?.USD) rate = { USD: data.rates.USD, date: data.date, at: Date.now() };
  } catch {
    rate.at = Date.now() - 3300000; // keep the previous rate, try again in five minutes
  }
}
app.get('/api/rates', async (req, res) => {
  if (Date.now() - rate.at > 3600000) {
    refreshing ??= refreshRate().finally(() => (refreshing = null));
    await refreshing;
  }
  res.json({ base: 'EUR', USD: rate.USD, date: rate.date });
});

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const text = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

app.post('/api/requests', rateLimit({ windowMs: 3600000, limit: 12, standardHeaders: true, legacyHeaders: false }), async (req, res) => {
  const body = req.body || {};
  if (body.website) return res.status(201).json({ ok: true }); // honeypot field, bots fill it
  const type = ['contact', 'appointment', 'booking'].includes(body.type) ? body.type : null;
  const request = {
    type,
    name: text(body.name, 80),
    email: text(body.email, 160).toLowerCase(),
    phone: text(body.phone, 30) || null,
    message: text(body.message, 2000) || null,
    locale: body.locale === 'en' ? 'en' : 'fr',
    vehicle_id: null,
    vehicle_label: null,
    start_date: null,
    end_date: null,
    appointment_at: null,
    quote: null,
  };
  const fields = {};
  if (!type) fields.type = 'invalid';
  if (request.name.length < 2) fields.name = 'required';
  if (!EMAIL.test(request.email)) fields.email = 'invalid';
  if (type === 'contact' && !request.message) fields.message = 'required';

  if (body.vehicle_id != null) {
    const vehicle = db.prepare("SELECT * FROM vehicles WHERE id = ? AND status = 'published'").get(+body.vehicle_id);
    if (vehicle) {
      request.vehicle_id = vehicle.id;
      request.vehicle_label = `${vehicle.make} ${vehicle.model}`;
      if (type === 'booking') {
        const today = new Date().toISOString().slice(0, 10);
        const valid = DATE.test(body.start_date) && DATE.test(body.end_date) && body.start_date >= today;
        request.quote = valid ? quote(vehicle, body.start_date, body.end_date, Array.isArray(body.extras) ? body.extras : []) : null;
        if (!request.quote) fields.dates = 'invalid';
        else if (overlaps(body.start_date, body.end_date, bookedRanges.all(vehicle.id))) fields.dates = 'unavailable';
        request.start_date = body.start_date;
        request.end_date = body.end_date;
      }
    }
  }
  if (type === 'booking' && !request.vehicle_id) fields.vehicle = 'required';
  if (type === 'appointment') {
    const at = new Date(body.appointment_at);
    if (Number.isNaN(+at) || at < new Date()) fields.appointment_at = 'invalid';
    else request.appointment_at = at.toISOString();
  }
  if (Object.keys(fields).length) return res.status(fields.dates === 'unavailable' ? 409 : 400).json({ error: 'validation', fields });

  const { lastInsertRowid } = db
    .prepare(
      'INSERT INTO requests (type, vehicle_id, vehicle_label, name, email, phone, message, start_date, end_date, appointment_at, quote, locale) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    )
    .run(type, request.vehicle_id, request.vehicle_label, request.name, request.email, request.phone, request.message, request.start_date, request.end_date, request.appointment_at, request.quote && JSON.stringify(request.quote), request.locale);
  const mailed = await notify({ ...request, id: Number(lastInsertRowid) });
  res.status(201).json({ ok: true, id: Number(lastInsertRowid), quote: request.quote, mailed });
});

app.use('/api', (req, res) => res.status(404).json({ error: 'not_found' }));

app.get('/robots.txt', (req, res) => {
  res.type('text/plain').send(`User-agent: *\nDisallow: /admin\nDisallow: /api\nSitemap: ${origin(req)}/sitemap.xml\n`);
});
app.get('/sitemap.xml', (req, res) => res.type('application/xml').send(sitemap(origin(req))));

// Production: serve the Vite build, with head tags filled in per URL for crawlers and link previews.
const DIST = path.join(ROOT, 'dist');
if (existsSync(path.join(DIST, 'index.html'))) {
  const template = readFileSync(path.join(DIST, 'index.html'), 'utf8');
  app.use('/assets', express.static(path.join(DIST, 'assets'), { maxAge: '1y', immutable: true }));
  app.use(express.static(DIST, { index: false }));
  app.get('/', (req, res) => res.redirect(302, `/${req.acceptsLanguages('fr', 'en') || 'fr'}`));
  app.get('/{*any}', (req, res) => {
    const { status, html } = renderPage(template, req.path, origin(req));
    res.status(status).type('html').send(html);
  });
}

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.type === 'entity.parse.failed' ? 'invalid_json' : 'server' });
});

ensureAdmin();
app.listen(PORT, () => console.log(`Cavale API on http://localhost:${PORT}`));
