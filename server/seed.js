import './env.js';
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { db, UPLOAD_DIR } from './db.js';
import { hashPassword } from './auth.js';
import { fromCatalog } from '../src/lib/vehicle.js';
import { DEMO } from './seed-data.js';

// Creates the first admin from ADMIN_EMAIL and ADMIN_PASSWORD. Without a password in .env,
// a random one is generated and printed once.
export function ensureAdmin() {
  if (db.prepare('SELECT 1 FROM admins').get()) return;
  const email = (process.env.ADMIN_EMAIL || 'admin@cavale.local').toLowerCase();
  const password = process.env.ADMIN_PASSWORD || randomBytes(9).toString('base64url');
  db.prepare('INSERT INTO admins (email, password_hash) VALUES (?, ?)').run(email, hashPassword(password));
  console.log(`Admin created: ${email}${process.env.ADMIN_PASSWORD ? '' : ` / password: ${password}`}`);
}

const CATALOG = 'https://fleetcatalog.disturbingbyte.pt/v1';
const get = async (url) => (await fetch(`${CATALOG}${url}`, { signal: AbortSignal.timeout(15000) })).json();

// Looks the car up in the Fleet Catalog, the same way the admin modal does, and returns its spec sheet.
// `hint` is { make, model, variant }: a make name and two regular expressions.
async function catalogSheet(hint) {
  const makes = await get(`/makes?search=${encodeURIComponent(hint.make)}&pageSize=20`);
  const make = makes.items.find((m) => m.name.toLowerCase() === hint.make.toLowerCase());
  if (!make) return null;
  const models = await get(`/makes/${make.id}/models?pageSize=100&search=${encodeURIComponent(hint.search || '')}`);
  const model = models.items.find((m) => hint.model.test(m.name));
  if (!model) return null;
  const variants = await get(`/models/${model.id}/variants?pageSize=100`);
  const variant = variants.items.find((v) => !hint.variant || hint.variant.test(v.name)) || variants.items[0];
  return variant ? get(`/variants/${variant.id}`) : null;
}

const COLUMNS = [
  'slug', 'make', 'model', 'variant', 'year', 'body_type', 'fuel_type', 'gearbox', 'drive_type', 'seats', 'doors', 'power_bhp', 'torque_nm',
  'accel_0_100', 'top_speed_kph', 'range_km', 'consumption', 'battery_kwh', 'boot_litres', 'color_name', 'color_hex', 'price_day', 'price_week',
  'deposit', 'km_per_day', 'description_fr', 'description_en', 'features', 'specs', 'featured', 'cutout',
];

// Demo fleet: photos and identity from uploads/seed/manifest.json, spec sheets from the Fleet Catalog,
// prices and texts from seed-data.js. Safe to run again, existing slugs are skipped.
export async function seedVehicles() {
  const manifestPath = path.join(UPLOAD_DIR, 'seed', 'manifest.json');
  if (!existsSync(manifestPath)) return console.log('No seed manifest, nothing to seed.');
  const insert = db.prepare(`INSERT INTO vehicles (${COLUMNS.join(', ')}) VALUES (${COLUMNS.map(() => '?').join(', ')})`);
  const insertImage = db.prepare('INSERT INTO vehicle_images (vehicle_id, path, position) VALUES (?, ?, ?)');

  for (const car of JSON.parse(readFileSync(manifestPath, 'utf8'))) {
    if (db.prepare('SELECT 1 FROM vehicles WHERE slug = ?').get(car.slug)) continue;
    const demo = DEMO[car.slug];
    if (!demo) {
      console.log(`Skipped ${car.slug}: no entry in seed-data.js`);
      continue;
    }
    let sheet = null;
    try {
      sheet = demo.catalog ? await catalogSheet(demo.catalog) : null;
    } catch {
      // catalogue unreachable: the car is seeded from seed-data.js alone
    }
    const { catalog, fallback = {}, ...authored } = demo;
    const filled = sheet ? fromCatalog(sheet) : {};
    // Empty catalogue fields must not erase what the manifest or seed-data.js know.
    for (const key of Object.keys(filled)) if (filled[key] === '' || filled[key] == null) delete filled[key];
    const cutout = `seed/${car.slug}/cutout.webp`;
    const vehicle = {
      slug: car.slug,
      make: car.make,
      model: car.model,
      year: car.year,
      color_name: car.color,
      fuel_type: car.fuel,
      body_type: car.body,
      deposit: 0,
      km_per_day: 200,
      featured: 0,
      ...fallback,
      ...filled,
      ...authored,
      features: JSON.stringify(authored.features || []),
      specs: sheet ? JSON.stringify(sheet) : null,
      cutout: existsSync(path.join(UPLOAD_DIR, cutout)) ? cutout : null,
    };
    const { lastInsertRowid } = insert.run(...COLUMNS.map((column) => vehicle[column] ?? null));
    car.images.forEach((image, position) => insertImage.run(lastInsertRowid, `seed/${car.slug}/${image.file}`, position));
    console.log(`Seeded ${car.make} ${car.model}${sheet ? '' : ' (no catalogue sheet found)'}`);
  }
}

if (import.meta.main) {
  ensureAdmin();
  await seedVehicles();
}
