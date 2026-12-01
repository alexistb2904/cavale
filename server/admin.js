import { Router } from 'express';
import multer from 'multer';
import { randomBytes } from 'node:crypto';
import { unlink } from 'node:fs/promises';
import path from 'node:path';
import { db, hydrateVehicle, UPLOAD_DIR } from './db.js';
import { requireAdmin } from './auth.js';

export const admin = Router();
admin.use(requireAdmin);

const CATALOG = 'https://fleetcatalog.disturbingbyte.pt/v1';
const IMAGE_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif' };

// The file name comes from us, never from the uploader, and only raster image types pass.
const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, file, done) => done(null, `${randomBytes(12).toString('hex')}.${IMAGE_TYPES[file.mimetype]}`),
  }),
  limits: { fileSize: 10 * 1024 * 1024, files: 12 },
  fileFilter: (req, file, done) => done(null, file.mimetype in IMAGE_TYPES),
});

const TEXT_FIELDS = ['make', 'model', 'variant', 'body_type', 'fuel_type', 'gearbox', 'drive_type', 'color_name', 'color_hex', 'description_fr', 'description_en'];
const INT_FIELDS = ['year', 'seats', 'doors', 'power_bhp', 'torque_nm', 'top_speed_kph', 'range_km', 'boot_litres', 'price_day', 'price_week', 'deposit', 'km_per_day'];
const REAL_FIELDS = ['accel_0_100', 'consumption', 'battery_kwh'];
const COLUMNS = [...TEXT_FIELDS, ...INT_FIELDS, ...REAL_FIELDS, 'features', 'specs', 'status', 'featured'];

// Whitelists and coerces the vehicle form. Returns { error } when a required field is missing.
function parseVehicle(body) {
  const v = {};
  for (const key of TEXT_FIELDS) v[key] = typeof body[key] === 'string' && body[key].trim() ? body[key].trim().slice(0, 4000) : null;
  for (const key of INT_FIELDS) v[key] = body[key] === '' || body[key] == null || !Number.isFinite(+body[key]) ? null : Math.round(+body[key]);
  for (const key of REAL_FIELDS) v[key] = body[key] === '' || body[key] == null || !Number.isFinite(+body[key]) ? null : +body[key];
  v.features = JSON.stringify(Array.isArray(body.features) ? body.features.filter((f) => typeof f === 'string').slice(0, 40) : []);
  v.specs = body.specs && typeof body.specs === 'object' ? JSON.stringify(body.specs) : null;
  v.status = body.status === 'draft' ? 'draft' : 'published';
  v.featured = body.featured ? 1 : 0;
  v.deposit ??= 0;
  v.km_per_day ??= 200;
  if (!v.make || !v.model) return { error: 'make_model_required' };
  if (!(v.price_day > 0) || !(v.price_week > 0)) return { error: 'price_required' };
  if (v.color_hex && !/^#[0-9a-f]{6}$/i.test(v.color_hex)) v.color_hex = null;
  return { v };
}

function uniqueSlug(v) {
  const base = [v.make, v.model, v.year].filter(Boolean).join(' ').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  let slug = base;
  for (let n = 2; db.prepare('SELECT 1 FROM vehicles WHERE slug = ?').get(slug); n++) slug = `${base}-${n}`;
  return slug;
}

admin.get('/stats', (req, res) => {
  const count = (sql) => db.prepare(sql).get().n;
  res.json({
    vehicles: count('SELECT COUNT(*) n FROM vehicles'),
    published: count("SELECT COUNT(*) n FROM vehicles WHERE status = 'published'"),
    newRequests: count("SELECT COUNT(*) n FROM requests WHERE status = 'new'"),
    bookings: count("SELECT COUNT(*) n FROM requests WHERE type = 'booking' AND status != 'cancelled'"),
    appointments: count("SELECT COUNT(*) n FROM requests WHERE type = 'appointment' AND status != 'cancelled'"),
    contacts: count("SELECT COUNT(*) n FROM requests WHERE type = 'contact'"),
    revenue: db.prepare("SELECT COALESCE(SUM(json_extract(quote, '$.total')), 0) n FROM requests WHERE type = 'booking' AND status != 'cancelled'").get().n,
    mails: count('SELECT COUNT(*) n FROM mails'),
    mailsFailed: count("SELECT COUNT(*) n FROM mails WHERE status = 'failed'"),
    latest: db.prepare('SELECT id, type, name, vehicle_label, status, created_at FROM requests ORDER BY id DESC LIMIT 6').all(),
  });
});

admin.get('/vehicles', (req, res) => {
  res.json(db.prepare('SELECT * FROM vehicles ORDER BY id DESC').all().map(hydrateVehicle));
});

admin.post('/vehicles', (req, res) => {
  const { v, error } = parseVehicle(req.body || {});
  if (error) return res.status(400).json({ error });
  const { lastInsertRowid } = db
    .prepare(`INSERT INTO vehicles (slug, ${COLUMNS.join(', ')}) VALUES (?, ${COLUMNS.map(() => '?').join(', ')})`)
    .run(uniqueSlug(v), ...COLUMNS.map((c) => v[c]));
  res.status(201).json(hydrateVehicle(db.prepare('SELECT * FROM vehicles WHERE id = ?').get(lastInsertRowid)));
});

admin.put('/vehicles/:id', (req, res) => {
  const id = +req.params.id;
  if (!db.prepare('SELECT 1 FROM vehicles WHERE id = ?').get(id)) return res.status(404).json({ error: 'not_found' });
  const { v, error } = parseVehicle(req.body || {});
  if (error) return res.status(400).json({ error });
  // The slug is set once at creation. Keeping it on edit keeps the public URL stable for visitors and search engines.
  db.prepare(`UPDATE vehicles SET ${COLUMNS.map((c) => `${c} = ?`).join(', ')}, updated_at = datetime('now') WHERE id = ?`).run(...COLUMNS.map((c) => v[c]), id);
  res.json(hydrateVehicle(db.prepare('SELECT * FROM vehicles WHERE id = ?').get(id)));
});

// Seed photos live in uploads/seed and are shared by the seed script, uploaded files are removed with their row.
const removeFile = (file) => (file.startsWith('seed/') ? null : unlink(path.join(UPLOAD_DIR, path.basename(file))).catch(() => {}));

admin.delete('/vehicles/:id', async (req, res) => {
  const id = +req.params.id;
  const images = db.prepare('SELECT path FROM vehicle_images WHERE vehicle_id = ?').all(id);
  const cutout = db.prepare('SELECT cutout FROM vehicles WHERE id = ?').get(id)?.cutout;
  if (cutout) images.push({ path: cutout });
  db.prepare('DELETE FROM vehicles WHERE id = ?').run(id);
  await Promise.all(images.map((i) => removeFile(i.path)));
  res.json({ ok: true });
});

admin.post('/vehicles/:id/images', upload.array('images', 12), (req, res) => {
  const id = +req.params.id;
  if (!db.prepare('SELECT 1 FROM vehicles WHERE id = ?').get(id)) return res.status(404).json({ error: 'not_found' });
  const next = db.prepare('SELECT COALESCE(MAX(position), -1) + 1 n FROM vehicle_images WHERE vehicle_id = ?').get(id).n;
  const insert = db.prepare('INSERT INTO vehicle_images (vehicle_id, path, position) VALUES (?, ?, ?)');
  (req.files || []).forEach((file, i) => insert.run(id, file.filename, next + i));
  res.json(hydrateVehicle(db.prepare('SELECT * FROM vehicles WHERE id = ?').get(id)));
});

// Transparent cut-out of the car, used on the home cover when the vehicle is featured.
admin.post('/vehicles/:id/cutout', upload.single('cutout'), async (req, res) => {
  const id = +req.params.id;
  const vehicle = db.prepare('SELECT cutout FROM vehicles WHERE id = ?').get(id);
  // A cut-out needs transparency, so only PNG and WebP make sense here.
  const transparent = req.file && ['image/png', 'image/webp'].includes(req.file.mimetype);
  if (!vehicle || !transparent) {
    if (req.file) await removeFile(req.file.filename);
    return res.status(400).json({ error: 'invalid' });
  }
  db.prepare('UPDATE vehicles SET cutout = ? WHERE id = ?').run(req.file.filename, id);
  if (vehicle.cutout) await removeFile(vehicle.cutout);
  res.json(hydrateVehicle(db.prepare('SELECT * FROM vehicles WHERE id = ?').get(id)));
});

admin.delete('/vehicles/:id/cutout', async (req, res) => {
  const vehicle = db.prepare('SELECT cutout FROM vehicles WHERE id = ?').get(+req.params.id);
  if (vehicle?.cutout) {
    db.prepare('UPDATE vehicles SET cutout = NULL WHERE id = ?').run(+req.params.id);
    await removeFile(vehicle.cutout);
  }
  res.json({ ok: true });
});

admin.put('/vehicles/:id/images/order', (req, res) => {
  const set = db.prepare('UPDATE vehicle_images SET position = ? WHERE id = ? AND vehicle_id = ?');
  (Array.isArray(req.body?.order) ? req.body.order : []).forEach((imageId, position) => set.run(position, +imageId, +req.params.id));
  res.json({ ok: true });
});

admin.delete('/images/:id', async (req, res) => {
  const image = db.prepare('SELECT path FROM vehicle_images WHERE id = ?').get(+req.params.id);
  if (image) {
    db.prepare('DELETE FROM vehicle_images WHERE id = ?').run(+req.params.id);
    await removeFile(image.path);
  }
  res.json({ ok: true });
});

admin.get('/requests', (req, res) => {
  const rows = db.prepare('SELECT * FROM requests ORDER BY id DESC LIMIT 500').all();
  res.json(rows.map((r) => ({ ...r, quote: r.quote ? JSON.parse(r.quote) : null })));
});

admin.patch('/requests/:id', (req, res) => {
  const status = req.body?.status;
  if (!['new', 'confirmed', 'done', 'cancelled'].includes(status)) return res.status(400).json({ error: 'status' });
  db.prepare('UPDATE requests SET status = ? WHERE id = ?').run(status, +req.params.id);
  res.json({ ok: true });
});

admin.delete('/requests/:id', (req, res) => {
  db.prepare('DELETE FROM requests WHERE id = ?').run(+req.params.id);
  res.json({ ok: true });
});

admin.get('/mails', (req, res) => {
  res.json(db.prepare('SELECT id, request_id, to_email, subject, status, error, created_at FROM mails ORDER BY id DESC LIMIT 300').all());
});

admin.get('/mails/:id', (req, res) => {
  const mail = db.prepare('SELECT * FROM mails WHERE id = ?').get(+req.params.id);
  mail ? res.json(mail) : res.status(404).json({ error: 'not_found' });
});

// Read only pass through to the Fleet Catalog API. Only its known GET paths are allowed.
const CATALOG_PATHS = /^\/(makes|makes\/[\w-]+|makes\/[\w-]+\/models|models\/[\w-]+\/(variants|colors)|variants\/[\w-]+)$/;
admin.get('/catalog/{*path}', async (req, res) => {
  const target = `/${[].concat(req.params.path).join('/')}`;
  if (!CATALOG_PATHS.test(target)) return res.status(400).json({ error: 'path' });
  try {
    const upstream = await fetch(`${CATALOG}${target}?${new URLSearchParams(req.query)}`, { signal: AbortSignal.timeout(12000) });
    res.status(upstream.status).json(await upstream.json());
  } catch {
    res.status(502).json({ error: 'catalog_unreachable' });
  }
});

admin.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) return res.status(400).json({ error: err.code });
  next(err);
});
