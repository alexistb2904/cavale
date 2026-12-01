import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import {
  generateRegistrationOptions,
  verifyRegistrationResponse,
  generateAuthenticationOptions,
  verifyAuthenticationResponse,
} from '@simplewebauthn/server';
import { db } from './db.js';

const RP_ID = process.env.RP_ID || 'localhost';
const ORIGINS = (process.env.ORIGIN || 'http://localhost:5173,http://localhost:3001').split(',');
const SESSION_DAYS = 7;
const COOKIE = 'cavale_session';
const secure = process.env.NODE_ENV === 'production';

export function hashPassword(password) {
  const salt = randomBytes(16);
  return `${salt.toString('hex')}:${scryptSync(password, salt, 64).toString('hex')}`;
}

function checkPassword(password, stored) {
  const [salt, hash] = stored.split(':');
  const expected = Buffer.from(hash, 'hex');
  return timingSafeEqual(scryptSync(password, Buffer.from(salt, 'hex'), 64), expected);
}

function readCookie(req, name) {
  const match = (req.headers.cookie || '').match(new RegExp(`(?:^|; )${name}=([^;]+)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function setCookie(res, name, value, maxAgeSeconds) {
  res.append(
    'Set-Cookie',
    `${name}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAgeSeconds}${secure ? '; Secure' : ''}`,
  );
}

function openSession(res, adminId) {
  const token = randomBytes(32).toString('hex');
  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(Date.now());
  db.prepare('INSERT INTO sessions (token, admin_id, expires_at) VALUES (?, ?, ?)').run(
    token,
    adminId,
    Date.now() + SESSION_DAYS * 86400000,
  );
  setCookie(res, COOKIE, token, SESSION_DAYS * 86400);
}

function currentAdmin(req) {
  const token = readCookie(req, COOKIE);
  if (!token) return null;
  return db
    .prepare(
      'SELECT a.id, a.email FROM sessions s JOIN admins a ON a.id = s.admin_id WHERE s.token = ? AND s.expires_at > ?',
    )
    .get(token, Date.now());
}

export function requireAdmin(req, res, next) {
  req.admin = currentAdmin(req);
  if (!req.admin) return res.status(401).json({ error: 'unauthorized' });
  next();
}

// WebAuthn challenges live in memory for five minutes, keyed by a short cookie.
const challenges = new Map();
function saveChallenge(res, challenge) {
  const id = randomBytes(16).toString('hex');
  challenges.set(id, { challenge, expires: Date.now() + 300000 });
  setCookie(res, 'cavale_challenge', id, 300);
}
function takeChallenge(req) {
  const id = readCookie(req, 'cavale_challenge');
  const entry = challenges.get(id);
  challenges.delete(id);
  for (const [key, value] of challenges) if (value.expires < Date.now()) challenges.delete(key);
  return entry && entry.expires > Date.now() ? entry.challenge : null;
}

export const auth = Router();
const loginLimit = rateLimit({ windowMs: 15 * 60000, limit: 10, standardHeaders: true, legacyHeaders: false });

auth.get('/me', (req, res) => res.json({ admin: currentAdmin(req) || null }));

auth.post('/login', loginLimit, (req, res) => {
  const { email, password } = req.body || {};
  if (typeof email !== 'string' || typeof password !== 'string') return res.status(400).json({ error: 'invalid' });
  const admin = db.prepare('SELECT * FROM admins WHERE email = ?').get(email.trim().toLowerCase());
  if (!admin || !checkPassword(password, admin.password_hash)) return res.status(401).json({ error: 'credentials' });
  openSession(res, admin.id);
  res.json({ admin: { id: admin.id, email: admin.email } });
});

auth.post('/logout', (req, res) => {
  const token = readCookie(req, COOKIE);
  if (token) db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
  setCookie(res, COOKIE, '', 0);
  res.json({ ok: true });
});

// Passkey sign in. No email needed, the authenticator presents a discoverable credential.
auth.post('/passkey/login/options', loginLimit, async (req, res) => {
  const options = await generateAuthenticationOptions({ rpID: RP_ID, userVerification: 'preferred' });
  saveChallenge(res, options.challenge);
  res.json(options);
});

auth.post('/passkey/login/verify', loginLimit, async (req, res) => {
  const expectedChallenge = takeChallenge(req);
  const passkey = db.prepare('SELECT * FROM passkeys WHERE id = ?').get(String(req.body?.id || ''));
  if (!expectedChallenge || !passkey) return res.status(401).json({ error: 'credentials' });
  try {
    const { verified, authenticationInfo } = await verifyAuthenticationResponse({
      response: req.body,
      expectedChallenge,
      expectedOrigin: ORIGINS,
      expectedRPID: RP_ID,
      requireUserVerification: false,
      credential: {
        id: passkey.id,
        publicKey: new Uint8Array(passkey.public_key),
        counter: passkey.counter,
        transports: passkey.transports ? JSON.parse(passkey.transports) : undefined,
      },
    });
    if (!verified) return res.status(401).json({ error: 'credentials' });
    db.prepare('UPDATE passkeys SET counter = ? WHERE id = ?').run(authenticationInfo.newCounter, passkey.id);
    openSession(res, passkey.admin_id);
    res.json({ ok: true });
  } catch {
    res.status(401).json({ error: 'credentials' });
  }
});

// Passkey management, signed in admins only.
auth.get('/passkeys', requireAdmin, (req, res) => {
  res.json(db.prepare('SELECT id, name, created_at FROM passkeys WHERE admin_id = ? ORDER BY created_at').all(req.admin.id));
});

auth.post('/passkey/register/options', requireAdmin, async (req, res) => {
  const existing = db.prepare('SELECT id FROM passkeys WHERE admin_id = ?').all(req.admin.id);
  const options = await generateRegistrationOptions({
    rpName: 'Cavale',
    rpID: RP_ID,
    userName: req.admin.email,
    userID: new TextEncoder().encode(`admin-${req.admin.id}`),
    attestationType: 'none',
    excludeCredentials: existing.map((p) => ({ id: p.id })),
    authenticatorSelection: { residentKey: 'required', userVerification: 'preferred' },
  });
  saveChallenge(res, options.challenge);
  res.json(options);
});

auth.post('/passkey/register/verify', requireAdmin, async (req, res) => {
  const expectedChallenge = takeChallenge(req);
  if (!expectedChallenge) return res.status(400).json({ error: 'challenge' });
  try {
    const { verified, registrationInfo } = await verifyRegistrationResponse({
      response: req.body.response,
      expectedChallenge,
      expectedOrigin: ORIGINS,
      expectedRPID: RP_ID,
      requireUserVerification: false,
    });
    if (!verified) return res.status(400).json({ error: 'verification' });
    const { credential } = registrationInfo;
    db.prepare('INSERT INTO passkeys (id, admin_id, public_key, counter, transports, name) VALUES (?, ?, ?, ?, ?, ?)').run(
      credential.id,
      req.admin.id,
      Buffer.from(credential.publicKey),
      credential.counter,
      JSON.stringify(credential.transports || []),
      String(req.body.name || 'Passkey').slice(0, 60),
    );
    res.json({ ok: true });
  } catch {
    res.status(400).json({ error: 'verification' });
  }
});

auth.delete('/passkeys/:id', requireAdmin, (req, res) => {
  db.prepare('DELETE FROM passkeys WHERE id = ? AND admin_id = ?').run(req.params.id, req.admin.id);
  res.json({ ok: true });
});
