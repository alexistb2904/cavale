// Rental quote in whole euros. Runs in the browser (calculator) and on the server,
// which always recomputes the quote instead of trusting the one the browser sends.

export const EXTRAS = {
  insurance: { perDay: 29 },
  driver: { perDay: 15 },
  delivery: { flat: 90 },
};

export const MAX_DAYS = 60;

// Dates are 'YYYY-MM-DD' strings, parsed as UTC so the difference is a whole number of days.
export function rentalDays(start, end) {
  const ms = Date.parse(end) - Date.parse(start);
  return Number.isFinite(ms) && ms > 0 ? Math.round(ms / 86400000) : 0;
}

export function quote(vehicle, start, end, extras = []) {
  const days = rentalDays(start, end);
  if (!days || days > MAX_DAYS) return null;
  const weeks = Math.floor(days / 7);
  const rest = days % 7;
  // Leftover days never cost more than one more full week.
  const base = weeks * vehicle.price_week + Math.min(rest * vehicle.price_day, vehicle.price_week);
  const lines = [...new Set(extras)]
    .filter((key) => EXTRAS[key])
    .map((key) => ({ key, amount: EXTRAS[key].flat ?? EXTRAS[key].perDay * days }));
  const total = base + lines.reduce((sum, line) => sum + line.amount, 0);
  return {
    days,
    weeks,
    rest,
    base,
    saving: days * vehicle.price_day - base,
    extras: lines,
    total,
    perDay: Math.round(total / days),
    km: days * vehicle.km_per_day,
    deposit: vehicle.deposit,
  };
}

// True when [start, end) overlaps one of the booked ranges.
export function overlaps(start, end, booked = []) {
  return booked.some((b) => start < b.end && end > b.start);
}
