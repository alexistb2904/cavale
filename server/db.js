import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

export const ROOT = path.resolve(import.meta.dirname, '..');
export const UPLOAD_DIR = path.join(ROOT, 'server', 'uploads');
const DATA_DIR = path.join(ROOT, 'server', 'data');
mkdirSync(DATA_DIR, { recursive: true });
mkdirSync(UPLOAD_DIR, { recursive: true });

export const db = new DatabaseSync(process.env.DB_PATH || path.join(DATA_DIR, 'cavale.db'));

db.exec(`
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS admins (
  id INTEGER PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS passkeys (
  id TEXT PRIMARY KEY,
  admin_id INTEGER NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  public_key BLOB NOT NULL,
  counter INTEGER NOT NULL DEFAULT 0,
  transports TEXT,
  name TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  admin_id INTEGER NOT NULL REFERENCES admins(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS vehicles (
  id INTEGER PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  make TEXT NOT NULL,
  model TEXT NOT NULL,
  variant TEXT,
  year INTEGER,
  body_type TEXT,
  fuel_type TEXT,
  gearbox TEXT,
  drive_type TEXT,
  seats INTEGER,
  doors INTEGER,
  power_bhp INTEGER,
  torque_nm INTEGER,
  accel_0_100 REAL,
  top_speed_kph INTEGER,
  range_km INTEGER,
  consumption REAL,
  battery_kwh REAL,
  boot_litres INTEGER,
  color_name TEXT,
  color_hex TEXT,
  price_day INTEGER NOT NULL,
  price_week INTEGER NOT NULL,
  deposit INTEGER NOT NULL DEFAULT 0,
  km_per_day INTEGER NOT NULL DEFAULT 200,
  description_fr TEXT,
  description_en TEXT,
  features TEXT NOT NULL DEFAULT '[]',
  specs TEXT,
  status TEXT NOT NULL DEFAULT 'published',
  featured INTEGER NOT NULL DEFAULT 0,
  cutout TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS vehicle_images (
  id INTEGER PRIMARY KEY,
  vehicle_id INTEGER NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  path TEXT NOT NULL,
  position INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS requests (
  id INTEGER PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('contact','appointment','booking')),
  vehicle_id INTEGER REFERENCES vehicles(id) ON DELETE SET NULL,
  vehicle_label TEXT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  message TEXT,
  start_date TEXT,
  end_date TEXT,
  appointment_at TEXT,
  quote TEXT,
  status TEXT NOT NULL DEFAULT 'new',
  locale TEXT NOT NULL DEFAULT 'fr',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS mails (
  id INTEGER PRIMARY KEY,
  request_id INTEGER REFERENCES requests(id) ON DELETE SET NULL,
  to_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  html TEXT NOT NULL,
  status TEXT NOT NULL,
  provider_id TEXT,
  error TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
`);

const imagesFor = db.prepare('SELECT id, path FROM vehicle_images WHERE vehicle_id = ? ORDER BY position, id');

// Turns a vehicles row into the JSON shape the API returns.
export function hydrateVehicle(row) {
  if (!row) return null;
  return {
    ...row,
    featured: !!row.featured,
    cutout: row.cutout ? `/uploads/${row.cutout}` : null,
    features: JSON.parse(row.features || '[]'),
    specs: row.specs ? JSON.parse(row.specs) : null,
    images: imagesFor.all(row.id).map((i) => ({ id: i.id, url: `/uploads/${i.path}` })),
  };
}
