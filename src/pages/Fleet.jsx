import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import gsap from 'gsap';
import { Flip } from 'gsap/Flip';
import { SlidersHorizontal } from 'lucide-react';
import { useApi } from '../lib/api.js';
import { usePrefs } from '../lib/prefs.jsx';
import { quote } from '../lib/pricing.js';
import { addDays, isDate, today } from '../lib/dates.js';
import { BODY_TYPES, FUEL_TYPES, GEARBOXES } from '../lib/vehicle.js';
import Seo from '../components/Seo.jsx';
import VehicleCard from '../components/VehicleCard.jsx';
import '../styles/fleet.css';

gsap.registerPlugin(Flip);

const SORTS = {
  featured: () => 0,
  priceAsc: (a, b) => a.price_day - b.price_day,
  priceDesc: (a, b) => b.price_day - a.price_day,
  power: (a, b) => (b.power_bhp || 0) - (a.power_bhp || 0),
  newest: (a, b) => b.id - a.id,
};

// A group of toggle chips. Pressing the active chip clears the filter.
function Chips({ legend, value, options, onChange }) {
  return (
    <fieldset>
      <legend className="label">{legend}</legend>
      <div className="chips">
        {options.map(([option, label]) => (
          <button key={option} type="button" className="chip" aria-pressed={String(value) === String(option)} onClick={() => onChange(String(value) === String(option) ? '' : option)}>
            {label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default function Fleet() {
  const { t } = useTranslation();
  const { money } = usePrefs();
  const [params, setParams] = useSearchParams();
  const [open, setOpen] = useState(false);
  const grid = useRef(null);
  const flipState = useRef(null);
  const { data: vehicles, error } = useApi('/vehicles');

  const f = {
    q: params.get('q') || '',
    body: params.get('body') || '',
    fuel: params.get('fuel') || '',
    gearbox: params.get('gearbox') || '',
    seats: +params.get('seats') || 0,
    price: +params.get('price') || 0,
    range: +params.get('range') || 0,
    sort: SORTS[params.get('sort')] ? params.get('sort') : 'featured',
    from: isDate(params.get('from')) ? params.get('from') : '',
    to: isDate(params.get('to')) ? params.get('to') : '',
  };
  const activeCount = ['q', 'body', 'fuel', 'gearbox', 'seats', 'price', 'range'].filter((key) => f[key]).length;

  // Filters live in the URL, so a filtered view can be shared or bookmarked.
  const set = (patch) => {
    flipState.current = grid.current ? Flip.getState(grid.current.querySelectorAll('.vcard')) : null;
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)));
    setParams(next, { replace: true });
  };

  const bounds = useMemo(() => {
    const list = vehicles || [];
    const present = (key, order) => order.filter((value) => list.some((v) => v[key] === value));
    return {
      priceMin: Math.min(...list.map((v) => v.price_day)),
      priceMax: Math.max(...list.map((v) => v.price_day)),
      rangeMax: Math.max(0, ...list.map((v) => v.range_km || 0)),
      bodies: present('body_type', BODY_TYPES),
      fuels: present('fuel_type', FUEL_TYPES),
      gearboxes: present('gearbox', GEARBOXES),
      seats: [...new Set(list.map((v) => v.seats).filter(Boolean))].sort((a, b) => a - b),
    };
  }, [vehicles]);

  const results = useMemo(() => {
    const needle = f.q.trim().toLowerCase();
    return (vehicles || [])
      .filter(
        (v) =>
          (!needle || `${v.make} ${v.model} ${v.variant || ''}`.toLowerCase().includes(needle)) &&
          (!f.body || v.body_type === f.body) &&
          (!f.fuel || v.fuel_type === f.fuel) &&
          (!f.gearbox || v.gearbox === f.gearbox) &&
          (!f.seats || (v.seats || 0) >= f.seats) &&
          (!f.price || v.price_day <= f.price) &&
          (!f.range || (v.range_km || 0) >= f.range),
      )
      .sort(SORTS[f.sort]);
  }, [vehicles, f.q, f.body, f.fuel, f.gearbox, f.seats, f.price, f.range, f.sort]);

  const resultKey = results.map((v) => v.id).join(',');
  useLayoutEffect(() => {
    const state = flipState.current;
    flipState.current = null;
    if (!state || !grid.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    Flip.from(state, {
      targets: grid.current.querySelectorAll('.vcard'),
      duration: 0.7,
      ease: 'expo.out',
      prune: true,
      onEnter: (cards) => gsap.fromTo(cards, { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'expo.out' }),
    });
  }, [resultKey]);

  const dated = f.from && f.to;
  const linkSearch = dated ? `?from=${f.from}&to=${f.to}` : '';

  return (
    <div className="fleet wrap">
      <Seo title={t('seo.fleet.title')} description={t('seo.fleet.description')} path="/fleet" />
      <div className="fleet__head">
        <h1 className="coverline fleet__title">{t('fleet.title')}</h1>
        {vehicles?.length > 0 && (
          <div className="fleet__tools">
            <p className="figure fleet__count" aria-live="polite">
              {t('fleet.count', { count: results.length })}
            </p>
            <label className="fleet__sort">
              <span className="label">{t('fleet.sort')}</span>
              <select className="input" value={f.sort} onChange={(e) => set({ sort: e.target.value === 'featured' ? '' : e.target.value })}>
                <option value="featured">{t('fleet.sortFeatured')}</option>
                <option value="priceAsc">{t('fleet.sortPriceAsc')}</option>
                <option value="priceDesc">{t('fleet.sortPriceDesc')}</option>
                <option value="power">{t('fleet.sortPower')}</option>
                <option value="newest">{t('fleet.sortNewest')}</option>
              </select>
            </label>
          </div>
        )}
      </div>

      {error && <p className="printed">{t('common.error')}</p>}
      {!vehicles && !error && <p className="label">{t('common.loading')}</p>}

      {vehicles && vehicles.length === 0 && (
        <div className="cell fleet__empty">
          <p className="printed">{t('fleet.noFleetTitle')}</p>
          <p className="muted">{t('fleet.noFleetBody')}</p>
        </div>
      )}

      {vehicles && vehicles.length > 0 && (
        <div className="fleet__layout">
          <aside className="fleet__aside">
            <button type="button" className="btn btn--line fleet__toggle" aria-expanded={open} aria-controls="filters" onClick={() => setOpen(!open)}>
              <SlidersHorizontal />
              {t('fleet.filters')}
              {activeCount > 0 && ` (${activeCount})`}
            </button>
            <form id="filters" className={`cell filters ${open ? 'is-open' : ''}`} onSubmit={(e) => e.preventDefault()} aria-label={t('fleet.filters')}>
              <label className="field">
                <span>{t('fleet.search')}</span>
                <input className="input" type="search" value={f.q} onChange={(e) => set({ q: e.target.value })} autoComplete="off" />
              </label>

              <fieldset>
                <legend className="label">{t('fleet.dates')}</legend>
                <div className="filters__dates">
                  <input className="input" type="date" aria-label={t('home.bar.pickup')} min={today()} value={f.from} onChange={(e) => set({ from: e.target.value, to: f.to > e.target.value ? f.to : e.target.value && addDays(e.target.value, 2) })} />
                  <input className="input" type="date" aria-label={t('home.bar.return')} min={f.from ? addDays(f.from, 1) : today()} value={f.to} onChange={(e) => set({ to: e.target.value })} />
                </div>
              </fieldset>

              {bounds.bodies.length > 1 && <Chips legend={t('fleet.body')} value={f.body} onChange={(body) => set({ body })} options={bounds.bodies.map((b) => [b, t(`enums.body.${b}`)])} />}
              {bounds.fuels.length > 1 && <Chips legend={t('fleet.fuel')} value={f.fuel} onChange={(fuel) => set({ fuel })} options={bounds.fuels.map((b) => [b, t(`enums.fuel.${b}`)])} />}
              {bounds.gearboxes.length > 1 && <Chips legend={t('fleet.gearbox')} value={f.gearbox} onChange={(gearbox) => set({ gearbox })} options={bounds.gearboxes.map((b) => [b, t(`enums.gearbox.${b}`)])} />}
              {bounds.seats.length > 1 && <Chips legend={t('fleet.seats')} value={f.seats || ''} onChange={(seats) => set({ seats })} options={bounds.seats.map((n) => [n, String(n)])} />}

              {bounds.priceMax > bounds.priceMin && (
                <label className="filters__range">
                  <span className="label">{t('fleet.price')}</span>
                  <span className="figure">{f.price ? t('fleet.priceMax', { amount: money(f.price) }) : t('fleet.any')}</span>
                  <input
                    type="range"
                    min={bounds.priceMin}
                    max={bounds.priceMax}
                    step="10"
                    value={f.price || bounds.priceMax}
                    onChange={(e) => set({ price: +e.target.value >= bounds.priceMax ? '' : e.target.value })}
                  />
                </label>
              )}

              {bounds.rangeMax > 0 && (
                <label className="filters__range">
                  <span className="label">{t('fleet.range')}</span>
                  <span className="figure">{f.range ? t('fleet.rangeMin', { km: f.range }) : t('fleet.any')}</span>
                  <input type="range" min="0" max={Math.floor(bounds.rangeMax / 50) * 50} step="50" value={f.range} onChange={(e) => set({ range: +e.target.value || '' })} />
                </label>
              )}

              {activeCount > 0 && (
                <button type="button" className="btn btn--line btn--s" onClick={() => set({ q: '', body: '', fuel: '', gearbox: '', seats: '', price: '', range: '' })}>
                  {t('fleet.reset')}
                </button>
              )}
            </form>
          </aside>

          <div>
            {results.length === 0 ? (
              <div className="cell fleet__empty">
                <p className="printed">{t('fleet.emptyTitle')}</p>
                <p className="muted">{t('fleet.emptyBody')}</p>
                <button type="button" className="btn btn--yellow" onClick={() => set({ q: '', body: '', fuel: '', gearbox: '', seats: '', price: '', range: '' })}>
                  {t('fleet.reset')}
                </button>
              </div>
            ) : (
              <div className="fleet__grid" ref={grid}>
                {results.map((vehicle, i) => {
                  const q = dated ? quote(vehicle, f.from, f.to) : null;
                  return <VehicleCard key={vehicle.id} flipId={`v${vehicle.id}`} vehicle={vehicle} eager={i < 3} search={linkSearch} total={q ? { amount: q.total, days: q.days } : null} />;
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
