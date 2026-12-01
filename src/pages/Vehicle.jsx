import { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import {
  Armchair,
  ArrowLeft,
  Baby,
  BatteryCharging,
  Camera,
  Eye,
  Fan,
  Flame,
  Gauge,
  KeyRound,
  Lightbulb,
  Navigation,
  Rocket,
  Smartphone,
  Speaker,
  Sun,
  Volume2,
  Waves,
  Zap,
} from 'lucide-react';
import { useApi } from '../lib/api.js';
import { usePrefs } from '../lib/prefs.jsx';
import { issueNo, power, vehicleName } from '../lib/vehicle.js';
import { useTo } from '../components/SiteLayout.jsx';
import Seo from '../components/Seo.jsx';
import Gallery from '../components/Gallery.jsx';
import BookingPanel from '../components/BookingPanel.jsx';
import VehicleCard from '../components/VehicleCard.jsx';
import NotFound from './NotFound.jsx';
import '../styles/vehicle.css';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const FEATURE_ICONS = {
  carplay: Smartphone,
  navigation: Navigation,
  premium_audio: Speaker,
  wireless_charging: BatteryCharging,
  head_up: Eye,
  leather: Armchair,
  heated_seats: Flame,
  ventilated_seats: Fan,
  panoramic_roof: Sun,
  keyless: KeyRound,
  camera_360: Camera,
  adaptive_cruise: Gauge,
  matrix_led: Lightbulb,
  air_suspension: Waves,
  sport_exhaust: Volume2,
  launch_control: Rocket,
  isofix: Baby,
  fast_charging: Zap,
};

// Spec sheet keys from the Fleet Catalog, in reading order, with their unit.
const SPEC_ROWS = [
  ['engineDisplacementCc', 'cm³'],
  ['engineCylinders'],
  ['engineValves'],
  ['engineAspiration'],
  ['enginePosition'],
  ['powerBhp'],
  ['torqueNm', 'Nm'],
  ['gears'],
  ['acceleration0100Kph', 's'],
  ['topSpeedKph', 'km/h'],
  ['fuelEconomyCombinedL100', 'L/100 km'],
  ['fuelEconomyUrbanL100', 'L/100 km'],
  ['fuelEconomyExtraUrbanL100', 'L/100 km'],
  ['fuelTankLitres', 'L'],
  ['batteryKwh', 'kWh'],
  ['electricRangeKm', 'km'],
  ['chargingKw', 'kW'],
  ['co2Gkm', 'g/km'],
  ['emissionsStandard'],
  ['lengthMm', 'mm'],
  ['widthMm', 'mm'],
  ['heightMm', 'mm'],
  ['wheelbaseMm', 'mm'],
  ['weightKg', 'kg'],
  ['grossWeightKg', 'kg'],
  ['bootLitres', 'L'],
  ['bootLitresMax', 'L'],
  ['tyreFront'],
  ['tyreRear'],
  ['brakeFront'],
  ['brakeRear'],
  ['engineCode'],
];

// The full spec sheet, set like the billing block at the foot of a film poster.
function Billing({ vehicle }) {
  const { t, i18n } = useTranslation();
  const { number } = usePrefs();
  // Vehicles typed by hand have no catalogue sheet: fall back to their own columns.
  const specs = vehicle.specs || {
    powerBhp: vehicle.power_bhp,
    torqueNm: vehicle.torque_nm,
    acceleration0100Kph: vehicle.accel_0_100,
    topSpeedKph: vehicle.top_speed_kph,
    fuelEconomyCombinedL100: vehicle.fuel_type === 'Electric' ? null : vehicle.consumption,
    batteryKwh: vehicle.battery_kwh,
    bootLitres: vehicle.boot_litres,
  };
  const rows = [
    vehicle.fuel_type && [t('vehicle.fuel'), t(`enums.fuel.${vehicle.fuel_type}`)],
    vehicle.gearbox && [t('vehicle.gearbox'), t(`enums.gearbox.${vehicle.gearbox}`)],
    vehicle.drive_type && [t('vehicle.drive'), t(`enums.drive.${vehicle.drive_type}`)],
    ...SPEC_ROWS.map(([key, unit]) => {
      const value = specs[key];
      if (value == null || value === '') return null;
      if (key === 'powerBhp') return [t('specs.powerBhp'), `${power(value, i18n.language)}${specs.powerKw ? ` (${specs.powerKw} kW)` : ''}`];
      return [t(`specs.${key}`), `${typeof value === 'number' ? number(value) : value}${unit ? ` ${unit}` : ''}`];
    }),
    vehicle.color_name && [t('vehicle.color'), t(`colors.${vehicle.color_name}`, vehicle.color_name)],
  ].filter(Boolean);

  return (
    <section className="sheet section wrap" aria-labelledby="sheet-title">
      <h2 id="sheet-title" className="coverline sheet__title">
        {t('vehicle.sheet')}
      </h2>
      <dl className="billing sheet__billing">
        {rows.map(([label, value]) => (
          <div key={label + value}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {vehicle.specs && <p className="muted sheet__source">{t('vehicle.sheetSource')}</p>}
    </section>
  );
}

export default function Vehicle() {
  const { t, i18n } = useTranslation();
  const { slug } = useParams();
  const [params] = useSearchParams();
  const { money, number } = usePrefs();
  const to = useTo();
  const root = useRef(null);
  const { data: vehicle, error } = useApi(`/vehicles/${slug}`);
  const { data: fleet } = useApi('/vehicles');
  const loaded = vehicle?.slug === slug;
  const [panelInView, setPanelInView] = useState(false);

  // The phone shortcut to the booking panel steps aside once the panel itself is on screen.
  useEffect(() => {
    const panel = loaded && document.getElementById('book');
    if (!panel) return;
    const observer = new IntersectionObserver(([entry]) => setPanelInView(entry.isIntersecting));
    observer.observe(panel);
    return () => observer.disconnect();
  }, [loaded]);

  useGSAP(
    () => {
      if (!loaded) return;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap
          .timeline({ defaults: { ease: 'expo.out' } })
          .from('.vcover__mast', { y: 90, autoAlpha: 0, duration: 1.1 })
          .from('.vcover__car', { xPercent: 35, autoAlpha: 0, duration: 1.3 }, 0.15)
          .from('.vfacts > *', { y: 28, autoAlpha: 0, duration: 0.8, stagger: 0.05 }, 0.25)
          .from('.panel', { y: 40, autoAlpha: 0, duration: 0.9 }, 0.3);
        // The credits roll in line by line.
        gsap.from('.sheet__billing > div', { y: 24, autoAlpha: 0, duration: 0.7, ease: 'expo.out', stagger: 0.025, scrollTrigger: { trigger: '.sheet__billing', start: 'top 85%' } });
      });
    },
    { scope: root, dependencies: [loaded, slug], revertOnUpdate: true },
  );

  if (error?.status === 404) return <NotFound />;
  if (error) {
    return (
      <div className="wrap page-state">
        <p className="printed">{t('common.error')}</p>
      </div>
    );
  }
  if (!loaded) {
    return (
      <div className="wrap page-state">
        <p className="label">{t('common.loading')}</p>
      </div>
    );
  }

  const name = vehicleName(vehicle);
  const facts = [
    [vehicle.power_bhp && power(vehicle.power_bhp, i18n.language), t('vehicle.power')],
    [vehicle.accel_0_100 && `${number(vehicle.accel_0_100)} s`, t('vehicle.accel')],
    [vehicle.top_speed_kph && `${vehicle.top_speed_kph} km/h`, t('vehicle.topSpeed')],
    [vehicle.range_km && `${vehicle.range_km} km`, t('vehicle.range')],
  ].filter(([value]) => value);
  const description = vehicle[`description_${i18n.language}`] || vehicle.description_fr || vehicle.description_en;
  const others = (fleet || []).filter((v) => v.id !== vehicle.id).slice(0, 4);
  const dated = params.get('from') && params.get('to') ? `?from=${params.get('from')}&to=${params.get('to')}` : '';

  return (
    <article ref={root} className="vpage" key={vehicle.id}>
      <Seo
        title={t('seo.vehicle.title', { name, price: vehicle.price_day })}
        description={t('seo.vehicle.description', { name })}
        path={`/fleet/${vehicle.slug}`}
      />

      <div className={`vcover wrap ${vehicle.cutout ? 'vcover--cut' : ''}`} style={{ '--chars': vehicle.make.length }}>
        <Link className="vcover__back link" to={`${to('/fleet')}${dated}`}>
          <ArrowLeft />
          {t('vehicle.back')}
        </Link>
        <p className="masthead vcover__mast" aria-hidden="true">
          {vehicle.make}
        </p>

        <div className="vpage__grid">
          <div className="vpage__main">
            {vehicle.cutout && <img className="vcover__car" src={vehicle.cutout} alt={name} style={{ viewTransitionName: `cover-${vehicle.id}` }} />}
            {/* The cut-out comes from the lead photo, so the gallery then opens on the next angle. */}
            <Gallery
              images={vehicle.cutout && vehicle.images.length > 1 ? [...vehicle.images.slice(1), vehicle.images[0]] : vehicle.images}
              name={name}
              transitionName={vehicle.cutout ? undefined : `cover-${vehicle.id}`}
            />

            {facts.length > 0 && (
              <dl className="cell vfacts">
                {facts.map(([value, label]) => (
                  <div key={label}>
                    <dd className="figure">{value}</dd>
                    <dt className="label">{label}</dt>
                  </div>
                ))}
              </dl>
            )}


            {description && (
              <section className="cell vabout">
                <h2 className="coverline">{t('vehicle.about')}</h2>
                <div className="prose">
                  {description.split(/\n+/).map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}
                </div>
              </section>
            )}
  
            {vehicle.features.length > 0 && (
              <section className="cell vequip">
                <h2 className="coverline">{t('vehicle.equipment')}</h2>
                <ul>
                  {vehicle.features.map((key) => {
                    const Icon = FEATURE_ICONS[key] || Gauge;
                    return (
                      <li key={key}>
                        <Icon aria-hidden="true" />
                        {t(`features.${key}`, key)}
                      </li>
                    );
                  })}
                </ul>
              </section>
            )}
          </div>

          <aside className="vpage__side">
            <div className="cell vtitle">
              <div>
                <h1 className="coverline">{name}</h1>
                <p className="muted">{[vehicle.year, vehicle.seats && `${vehicle.seats} ${t('vehicle.seats').toLowerCase()}`, vehicle.body_type && t(`enums.body.${vehicle.body_type}`), vehicle.gearbox && t(`enums.gearbox.${vehicle.gearbox}`), vehicle.fuel_type && t(`enums.fuel.${vehicle.fuel_type}`)].filter(Boolean).join(' · ')}</p>
              </div>
              <span className="figure vtitle__no">{issueNo(vehicle)}</span>
              {vehicle.color_name && (
                <p className="vtitle__color">
                  {vehicle.color_hex && <span style={{ background: vehicle.color_hex }} />}
                  {t(`colors.${vehicle.color_name}`, vehicle.color_name)}
                </p>
              )}
            </div>
            <BookingPanel vehicle={vehicle} />
          </aside>
        </div>
      </div>

      <Billing vehicle={vehicle} />

      {others.length > 0 && (
        <section className="section wrap">
          <div className="section__head">
            <h2 className="coverline section__title">{t('vehicle.others')}</h2>
          </div>
          <div className="fleet__grid">
            {others.map((other) => (
              <VehicleCard key={other.id} vehicle={other} search={dated} />
            ))}
          </div>
        </section>
      )}

      <a className="vsticky plate" href="#book" hidden={panelInView}>
        <span>
          <span className="figure">{money(vehicle.price_day)}</span> {t('common.perDay')}
        </span>
        <span className="btn btn--ink btn--s">{t('vehicle.sticky')}</span>
      </a>
    </article>
  );
}
