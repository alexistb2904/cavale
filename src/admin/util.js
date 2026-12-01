// Catalogue makes come in upper case ("PORSCHE", "MERCEDES-BENZ"). Short acronyms such as BMW stay as they are.
export function titleCase(name) {
  const text = String(name || '').trim();
  return text.length <= 3 ? text : text.toLowerCase().replace(/(^|[\s-])\p{L}/gu, (letter) => letter.toUpperCase());
}

// Catalogue colours carry "hexCode" with or without the hash. Returns '#rrggbb' or ''.
export function hexColor(value) {
  const hex = String(value || '').trim().replace(/^#?/, '#').toLowerCase();
  return /^#[0-9a-f]{6}$/.test(hex) ? hex : '';
}

// SQLite writes "YYYY-MM-DD HH:MM:SS" in UTC with no zone, so the zone is added before parsing.
const parse = (value) => new Date(/^\d{4}-\d{2}-\d{2} \d/.test(value) ? `${value.replace(' ', 'T')}Z` : value);

export function dateTime(value, lang) {
  if (!value) return '';
  return new Intl.DateTimeFormat(lang, { dateStyle: 'medium', timeStyle: 'short' }).format(parse(value));
}

// For "YYYY-MM-DD" rental dates: formatted in UTC so the day never shifts with the admin's time zone.
export function day(value, lang) {
  if (!value) return '';
  return new Intl.DateTimeFormat(lang, { dateStyle: 'medium', timeZone: 'UTC' }).format(parse(value));
}

// Maps an api() error to a sentence. Network failures have no status.
export function errorText(t, error) {
  if (!error) return '';
  if (error.status == null) return t('errors.network');
  return t(`errors.${error.message}`, { defaultValue: t('errors.generic') });
}
