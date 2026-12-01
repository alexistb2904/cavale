// Dates travel as 'YYYY-MM-DD' strings, the format of <input type="date"> and of the API.
const iso = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export const today = () => iso(new Date());

export function addDays(value, days) {
  const date = new Date(`${value}T12:00:00`);
  date.setDate(date.getDate() + days);
  return iso(date);
}

// Default search: the coming Friday to Sunday.
export function nextWeekend() {
  const now = new Date();
  const from = addDays(iso(now), ((5 - now.getDay() + 7) % 7) || 7);
  return { from, to: addDays(from, 2) };
}

export const isDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value || '');

export function formatDay(value, lang, options = { weekday: 'short', day: 'numeric', month: 'short' }) {
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'fr-FR', options).format(new Date(`${value}T12:00:00`));
}
