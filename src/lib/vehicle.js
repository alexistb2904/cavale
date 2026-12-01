// Canonical values stored in the database. Labels come from the locale files (enums.*, features.*).
export const BODY_TYPES = ['Coupe', 'Convertible', 'SUV', 'Sedan', 'Estate', 'Hatchback'];
export const FUEL_TYPES = ['Petrol', 'Diesel', 'Hybrid', 'Electric'];
export const GEARBOXES = ['Automatic', 'Manual'];
export const DRIVE_TYPES = ['Rwd', 'Fwd', 'Awd'];

export const FEATURES = [
  'carplay',
  'navigation',
  'premium_audio',
  'wireless_charging',
  'head_up',
  'leather',
  'heated_seats',
  'ventilated_seats',
  'panoramic_roof',
  'keyless',
  'camera_360',
  'adaptive_cruise',
  'matrix_led',
  'air_suspension',
  'sport_exhaust',
  'launch_control',
  'isofix',
  'fast_charging',
];

const pick = (list, value) => list.find((item) => item.toLowerCase() === String(value || '').toLowerCase()) || '';

// Turns a Fleet Catalog variant spec sheet into vehicle form fields.
// The catalogue leaves many fields empty, so every value stays editable in the form.
export function fromCatalog(variant) {
  const fuel = /hybrid/i.test(variant.fuelType || '') ? 'Hybrid' : pick(FUEL_TYPES, variant.fuelType);
  // Electric range when the car has one, otherwise tank size over combined consumption.
  const range =
    variant.electricRangeKm ??
    (variant.fuelTankLitres && variant.fuelEconomyCombinedL100
      ? Math.round((variant.fuelTankLitres / variant.fuelEconomyCombinedL100) * 10) * 10
      : null);
  return {
    variant: variant.name || '',
    body_type: pick(BODY_TYPES, /suv|off-?road/i.test(variant.bodyType || '') ? 'SUV' : /wagon|estate|touring|avant/i.test(variant.bodyType || '') ? 'Estate' : /cabrio|roadster|convertible/i.test(variant.bodyType || '') ? 'Convertible' : /saloon|sedan/i.test(variant.bodyType || '') ? 'Sedan' : variant.bodyType),
    fuel_type: fuel,
    gearbox: /manual/i.test(variant.gearboxType || '') ? 'Manual' : variant.gearboxType ? 'Automatic' : '',
    drive_type: pick(DRIVE_TYPES, variant.driveType),
    seats: variant.numberOfSeats ?? '',
    doors: variant.numberOfDoors ?? '',
    power_bhp: variant.powerBhp ?? '',
    torque_nm: variant.torqueNm ?? '',
    accel_0_100: variant.acceleration0100Kph ?? '',
    top_speed_kph: variant.topSpeedKph ?? '',
    range_km: range ?? '',
    consumption: variant.fuelEconomyCombinedL100 ?? '',
    battery_kwh: variant.batteryKwh ?? '',
    boot_litres: variant.bootLitres ?? '',
    specs: variant,
  };
}

export const vehicleName = (v) => `${v.make} ${v.model}`;
// Issue number shown on covers, from the database id.
export const issueNo = (v) => `N°${String(v.id).padStart(2, '0')}`;

// Power as readers of each language expect it. The database stores bhp, and 1 bhp is 1.01387 ch.
export const power = (bhp, lang) => (lang === 'en' ? `${bhp} bhp` : `${Math.round(bhp * 1.01387)} ch`);
