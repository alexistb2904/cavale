import { useId } from 'react';
import i18n from '../i18n.js';
import { api } from '../lib/api.js';

export const SLOTS = ['10:00', '11:30', '14:00', '15:30', '17:00'];

export function TextField({ label, error, textarea = false, ...props }) {
  const id = useId();
  const Tag = textarea ? 'textarea' : 'input';
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <Tag id={id} className="input" aria-invalid={error ? 'true' : undefined} aria-describedby={error ? `${id}-error` : undefined} {...props} />
      {error && (
        <span id={`${id}-error`} className="field-error">
          {error}
        </span>
      )}
    </div>
  );
}

// Hidden from people, tempting for bots. The server drops any request that fills it.
export function Honeypot({ value, onChange }) {
  return (
    <div className="sr-only" aria-hidden="true">
      <label>
        Website
        <input type="text" name="website" tabIndex={-1} autoComplete="off" value={value} onChange={onChange} />
      </label>
    </div>
  );
}

// Returns { field: translationKey } for the contact fields that are wrong.
export function contactErrors({ name, email, message }, { needMessage = false } = {}) {
  const errors = {};
  if (!name || name.trim().length < 2) errors.name = 'vehicle.errName';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email || '')) errors.email = 'vehicle.errEmail';
  if (needMessage && !(message || '').trim()) errors.message = 'vehicle.errMessage';
  return errors;
}

// Sends a contact, appointment or booking request.
// Resolves to { ok, id, mailed } or { ok: false, messageKey, fields } with a ready translation key.
export async function sendRequest(body) {
  try {
    const data = await api('/requests', { method: 'POST', body: { ...body, locale: i18n.language } });
    return { ok: true, id: data.id, mailed: data.mailed };
  } catch (error) {
    const fields = error.fields || {};
    const messageKey =
      error.status === 429 ? 'vehicle.rateLimited' : fields.dates === 'unavailable' ? 'vehicle.errUnavailable' : fields.appointment_at ? 'vehicle.errSlot' : fields.email ? 'vehicle.errEmail' : 'vehicle.fail';
    return { ok: false, messageKey, fields };
  }
}
