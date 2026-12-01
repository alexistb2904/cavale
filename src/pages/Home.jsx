import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowRight, ArrowUpRight, Minus, Plus } from 'lucide-react';
import { useApi } from '../lib/api.js';
import { usePrefs } from '../lib/prefs.jsx';
import { EXTRAS, quote } from '../lib/pricing.js';
import { addDays, today } from '../lib/dates.js';
import { issueNo, power, vehicleName } from '../lib/vehicle.js';
import { useTo } from '../components/SiteLayout.jsx';
import { Mark } from '../components/Logo.jsx';
import Seo from '../components/Seo.jsx';
import Roll from '../components/Roll.jsx';
import DateBar from '../components/DateBar.jsx';
import VehicleCard from '../components/VehicleCard.jsx';
import '../styles/home.css';

gsap.registerPlugin(ScrollTrigger, useGSAP);
gsap.config({ nullTargetWarn: false });

// The blue flood opens the site once per visit, not on every return to the home page.
let introPlayed = false;

// Live demo of the pricing rules on the cover car: duration and head count in, total out.
function ProofCalc({ vehicle }) {
  const { t } = useTranslation();
  const { money } = usePrefs();
  const to = useTo();
  const [days, setDays] = useState(3);
  const [people, setPeople] = useState(2);
  const maxPeople = vehicle.seats || 4;
  const q = quote(vehicle, today(), addDays(today(), days));

  return (
    <div className="cell proof__calc">
      <h3 className="coverline proof__h">{t('home.proof.calcTitle', { name: vehicleName(vehicle) })}</h3>
      <label className="proof__range">
        <span className="label">{t('home.proof.duration')}</span>
        <span className="figure">{t('common.days', { count: days })}</span>
        <input type="range" min="1" max="14" value={days} onChange={(e) => setDays(+e.target.value)} />
      </label>
      <div className="proof__people">
        <span className="label">{t('home.proof.people')}</span>
        <div className="stepper">
          <button type="button" className="icon-btn" aria-label={t('common.less')} disabled={people <= 1} onClick={() => setPeople(people - 1)}>
            <Minus />
          </button>
          <span className="figure" aria-live="polite">
            {Math.min(people, maxPeople)}
          </span>
          <button type="button" className="icon-btn" aria-label={t('common.more')} disabled={people >= maxPeople} onClick={() => setPeople(people + 1)}>
            <Plus />
          </button>
        </div>
      </div>
      <div className="plate proof__total">
        <div>
          <span className="label">{t('home.proof.total')}</span>
          <Roll className="figure proof__sum" value={q.total} format={money} />
        </div>
        <div>
          <Roll className="figure" value={Math.round(q.total / Math.min(people, maxPeople))} format={money} />
          <span className="label">{t('home.proof.each')}</span>
        </div>
        <Link className="btn btn--yellow" to={to(`/fleet/${vehicle.slug}`)} viewTransition>
          {t('home.proof.calcCta')}
          <ArrowRight />
        </Link>
      </div>
      <p className="muted" aria-live="polite">
        {q.saving > 0 ? t('home.proof.saving', { amount: money(q.saving) }) : t('home.proof.noSaving')}
      </p>
    </div>
  );
}

// Ways into the fleet, built from what the fleet holds. A mood with no car is not shown.
const MOODS = [
  { key: 'electric', match: (v) => v.fuel_type === 'Electric', query: 'fuel=Electric' },
  { key: 'suv', match: (v) => v.body_type === 'SUV', query: 'body=SUV' },
  { key: 'coupe', match: (v) => v.body_type === 'Coupe', query: 'body=Coupe' },
  { key: 'manual', match: (v) => v.gearbox === 'Manual', query: 'gearbox=Manual' },
];

function Moods({ vehicles }) {
  const { t } = useTranslation();
  const { money } = usePrefs();
  const to = useTo();
  const moods = MOODS.map((mood) => {
    const cars = vehicles.filter(mood.match);
    // The most expensive car of the group gives the tile its photo.
    const lead = [...cars].sort((a, b) => b.price_day - a.price_day)[0];
    return { ...mood, cars, lead, from: Math.min(...cars.map((v) => v.price_day)) };
  }).filter((mood) => mood.lead?.images[0]);
  if (moods.length < 2) return null;
  return (
    <section className="moods section wrap">
      <div className="section__head">
        <h2 className="coverline section__title">{t('home.moods.title')}</h2>
      </div>
      <div className="moods__grid">
        {moods.map((mood) => (
          <Link key={mood.key} className="mood" to={`${to('/fleet')}?${mood.query}`} viewTransition>
            <img src={mood.lead.images[0].url} alt="" loading="lazy" decoding="async" />
            <span className="mood__text">
              <span className="coverline mood__name">{t(`home.moods.${mood.key}`)}</span>
              <span className="mood__meta">
                {t('home.moods.count', { count: mood.cars.length })} · {t('home.moods.from', { amount: money(mood.from) })}
              </span>
            </span>
            <span className="mood__go" aria-hidden="true">
              <ArrowUpRight />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

// The whole fleet in one horizontal pass. On a large screen the page pins and the scroll drives the row.
function Parade({ vehicles }) {
  const { t, i18n } = useTranslation();
  const { money } = usePrefs();
  const to = useTo();
  return (
    <section className="parade section">
      <div className="parade__pin">
        <div className="wrap parade__head">
          <h2 className="coverline section__title">{t('home.parade.title')}</h2>
          <div className="parade__progress" aria-hidden="true">
            <span />
          </div>
        </div>
        <div className="parade__track">
          {vehicles.map((vehicle) => (
            <Link key={vehicle.id} className="parade__item" to={to(`/fleet/${vehicle.slug}`)} viewTransition>
              <span className="parade__frame">
                {vehicle.images[0] && <img className="parade__img" src={vehicle.images[0].url} alt="" loading="lazy" decoding="async" />}
              </span>
              <span className="parade__info glass">
                <span className="figure parade__no">{issueNo(vehicle)}</span>
                <span className="coverline parade__name">{vehicleName(vehicle)}</span>
                <span className="parade__facts">
                  {[vehicle.power_bhp && power(vehicle.power_bhp, i18n.language), vehicle.seats && `${vehicle.seats} ${t('vehicle.seats').toLowerCase()}`, vehicle.gearbox && t(`enums.gearbox.${vehicle.gearbox}`)]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
                <span className="parade__price">
                  <span className="figure">{money(vehicle.price_day)}</span> {t('common.perDay')}
                </span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

// The fleet in four figures, read from the data. They count up when they come into view.
function Numbers({ vehicles, seen }) {
  const { t, i18n } = useTranslation();
  const { money, number } = usePrefs();
  const maxBhp = Math.max(...vehicles.map((v) => v.power_bhp || 0));
  const items = [
    { value: vehicles.length, format: number, label: t('home.numbers.cars', { count: vehicles.length }) },
    { value: Math.min(...vehicles.map((v) => v.price_day)), format: money, label: t('home.numbers.from') },
    { value: i18n.language === 'en' ? maxBhp : Math.round(maxBhp * 1.01387), format: number, label: t('home.numbers.power') },
    { value: new Set(vehicles.map((v) => v.make)).size, format: number, label: t('home.numbers.makes') },
  ];
  return (
    <section className="numbers section wrap" aria-label={t('home.numbers.title')}>
      <dl className="numbers__row">
        {items.map((item) => (
          <div key={item.label} className="numbers__item">
            <dd>
              <Roll className="figure numbers__value" value={seen ? item.value : 0} format={item.format} duration={1.6} />
            </dd>
            <dt>{item.label}</dt>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default function Home() {
  const { t, i18n } = useTranslation();
  const { money, number } = usePrefs();
  const to = useTo();
  const root = useRef(null);
  const [flood, setFlood] = useState(!introPlayed);
  const [numbersSeen, setNumbersSeen] = useState(false);
  const { data: vehicles, error } = useApi('/vehicles');
  const ready = !!vehicles || !!error;
  const cover = vehicles?.find((v) => v.cutout) || vehicles?.[0];
  const latest = vehicles ? [...vehicles].sort((a, b) => b.id - a.id).slice(0, 5) : [];
  const makes = vehicles ? [...new Set(vehicles.map((v) => v.make))] : [];

  useGSAP(
    () => {
      if (!ready) return;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const first = flood;
        const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: () => setFlood(false) });
        if (first) tl.to('.flood', { yPercent: -100, duration: 1.1, ease: 'expo.inOut' });
        tl.from('.cover__mast span', { yPercent: 118, duration: first ? 1.2 : 0.9, stagger: 0.05 }, first ? 0.45 : 0)
          .from('.cover__car', { xPercent: first ? 65 : 18, skewX: first ? -8 : 0, autoAlpha: 0, duration: first ? 1.5 : 1 }, first ? 0.7 : 0.1)
          .from('.cover [data-rise]', { y: 32, autoAlpha: 0, duration: 0.9, stagger: 0.08 }, first ? 1.15 : 0.2)
          .from('.cover__bar', { y: 24, autoAlpha: 0, scale: 0.98, duration: 1 }, '<0.25');
        introPlayed = true;

        const coverScroll = { trigger: '.cover', start: 'top top', end: 'bottom top', scrub: true };
        gsap.to('.cover__car', { yPercent: -14, ease: 'none', scrollTrigger: coverScroll });
        gsap.to('.cover__mast', { yPercent: 24, ease: 'none', scrollTrigger: coverScroll });

        gsap.from('.latest .vcard, .latest__list li', { y: 50, autoAlpha: 0, duration: 1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.latest__grid', start: 'top 82%' } });
        gsap.to('.strip__line', { xPercent: -22, ease: 'none', scrollTrigger: { trigger: '.strip', start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
        gsap.from('.proof__grid > *', { y: 60, scale: 0.96, autoAlpha: 0, duration: 1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.proof__grid', start: 'top 80%' } });
        gsap.utils.toArray('.step').forEach((band) => ScrollTrigger.create({ trigger: band, start: 'top 62%', end: 'bottom 62%', toggleClass: 'is-current' }));
        // The line beside the steps fills as the visitor reads down.
        gsap.from('.steps__fill', { scaleY: 0, ease: 'none', scrollTrigger: { trigger: '.steps__list', start: 'top 62%', end: 'bottom 62%', scrub: true } });

        // Section titles rise in as they arrive.
        gsap.utils.toArray('.section__title').forEach((title) => gsap.from(title, { y: 50, autoAlpha: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: title, start: 'top 88%' } }));

        // Moods: each tile opens from the bottom, its photo settles from a slight zoom.
        gsap.utils.toArray('.mood').forEach((tile, i) => {
          gsap.from(tile, { clipPath: 'inset(100% 0 0 0 round 24px)', duration: 1.2, ease: 'expo.out', delay: (i % 2) * 0.12, scrollTrigger: { trigger: tile, start: 'top 88%' } });
          gsap.fromTo(tile.querySelector('img'), { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: tile, start: 'top bottom', end: 'bottom top', scrub: true } });
        });

        // Figures count up once, when the row comes into view.
        ScrollTrigger.create({ trigger: '.numbers', start: 'top 78%', once: true, onEnter: () => setNumbersSeen(true) });
        gsap.from('.numbers__item', { y: 40, autoAlpha: 0, duration: 1, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.numbers', start: 'top 78%' } });

        // The cover line and figures drift up slightly as the cover leaves.
        gsap.to('.cover__lede', { yPercent: -30, autoAlpha: 0.2, ease: 'none', scrollTrigger: { trigger: '.cover__lede', start: 'top 40%', end: 'bottom top', scrub: true } });
        gsap.from('.close__title', { xPercent: 6, ease: 'none', scrollTrigger: { trigger: '.close', start: 'top bottom', end: 'top 55%', scrub: true } });
      });
      // The parade pins only where there is room for it. On a phone it stays a row the thumb can swipe.
      mm.add('(prefers-reduced-motion: no-preference) and (min-width: 900px)', () => {
        const section = root.current.querySelector('.parade');
        const track = section?.querySelector('.parade__track');
        if (!track) return;
        section.classList.add('is-pinned');
        const distance = () => Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
        const pass = gsap.to(track, {
          x: () => -distance(),
          ease: 'none',
          scrollTrigger: { trigger: '.parade__pin', start: 'top top', end: () => `+=${distance()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true },
        });
        gsap.fromTo('.parade__progress span', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.parade__pin', start: 'top top', end: () => `+=${distance()}`, scrub: 0.6, invalidateOnRefresh: true } });
        // Inside each frame the photo travels a little slower than the row.
        gsap.utils.toArray('.parade__img').forEach((img) =>
          gsap.fromTo(img, { xPercent: -8 }, { xPercent: 8, ease: 'none', scrollTrigger: { trigger: img.parentNode, containerAnimation: pass, start: 'left right', end: 'right left', scrub: true } }),
        );
        return () => section.classList.remove('is-pinned');
      });
      mm.add('(prefers-reduced-motion: reduce)', () => setNumbersSeen(true));
      // The parade pin adds scroll length above the later sections: recompute every trigger in document order.
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
      // Without motion the flood is hidden by CSS and nothing needs to run.
    },
    { scope: root, dependencies: [ready], revertOnUpdate: true },
  );

  return (
    <div ref={root} className="home">
      <Seo title={t('seo.home.title')} description={t('seo.home.description')} />
      {flood && (
        <div className="flood" aria-hidden="true">
          <Mark size={72} />
        </div>
      )}

      <section className="cover wrap">
        <div className="cover__stage">
          <p className="masthead cover__mast" aria-hidden="true">
            {'Cavale'.split('').map((char, i) => (
              <span key={i}>{char}</span>
            ))}
          </p>
          {cover && (
            <div className="cover__car">
              {cover.cutout ? (
                <img className="cover__cutout" src={cover.cutout} alt={vehicleName(cover)} fetchPriority="high" />
              ) : (
                cover.images[0] && <img className="cover__photo" src={cover.images[0].url} alt={vehicleName(cover)} fetchPriority="high" />
              )}
            </div>
          )}
          {cover && (
            <>
              <Link className="cover__issue" data-rise to={to(`/fleet/${cover.slug}`)} viewTransition aria-label={t('home.seeCar', { name: vehicleName(cover) })}>
                <span className="figure">{issueNo(cover)}</span>
                <span className="cover__name">
                  {vehicleName(cover)}
                  <ArrowUpRight aria-hidden="true" />
                </span>
              </Link>
              <div className="cover__price" data-rise>
                <Roll className="figure" value={cover.price_day} format={money} />
                <span className="label">{t('common.perDay')}</span>
                <span className="cover__week">
                  {money(cover.price_week)} {t('common.perWeek')}
                </span>
              </div>
            </>
          )}
        </div>

        <div className="cover__lede">
          <div data-rise>
            <h1 className="coverline">{t('home.coverline')}</h1>
            <p className="muted">
              {t('home.sub')} {vehicles?.length > 0 && t('home.fromPrice', { amount: money(Math.min(...vehicles.map((v) => v.price_day))) })}
            </p>
          </div>
          {cover && (
            <dl className="cover__specs" data-rise>
              {[
                [cover.power_bhp && power(cover.power_bhp, i18n.language), t('home.power')],
                [cover.accel_0_100 && `${number(cover.accel_0_100)} s`, t('home.accel')],
                [cover.seats, t('home.seats')],
              ]
                .filter(([value]) => value)
                .map(([value, label]) => (
                  <div key={label}>
                    <dd className="figure">{value}</dd>
                    <dt className="label">{label}</dt>
                  </div>
                ))}
            </dl>
          )}
        </div>

        <div className="cover__bar glass">
          <DateBar />
        </div>
      </section>

      {error && (
        <div className="wrap page-state">
          <p className="printed">{t('common.error')}</p>
        </div>
      )}

      {latest.length > 0 && (
        <section className="latest section wrap">
          <div className="section__head">
            <h2 className="coverline section__title">{t('home.latest.title')}</h2>
            <Link className="btn btn--line" to={to('/fleet')} viewTransition>
              {t('home.latest.all', { count: vehicles.length })}
              <ArrowRight />
            </Link>
          </div>
          <div className="latest__grid">
            <VehicleCard vehicle={latest[0]} className="vcard--lead" />
            <ul className="latest__list">
              {latest.slice(1).map((vehicle) => (
                <li key={vehicle.id}>
                  <Link className="latest__row" to={to(`/fleet/${vehicle.slug}`)} viewTransition>
                    <span className="latest__thumb">{vehicle.images[0] && <img src={vehicle.images[0].url} alt="" loading="lazy" decoding="async" />}</span>
                    <span className="latest__text">
                      <span className="figure latest__no">{issueNo(vehicle)}</span>
                      <span className="coverline latest__name">{vehicleName(vehicle)}</span>
                      <span className="latest__facts">
                        {[vehicle.power_bhp && power(vehicle.power_bhp, i18n.language), vehicle.seats && `${vehicle.seats} ${t('vehicle.seats').toLowerCase()}`, vehicle.gearbox && t(`enums.gearbox.${vehicle.gearbox}`)]
                          .filter(Boolean)
                          .join(' · ')}
                      </span>
                    </span>
                    <span className="latest__price">
                      <span className="figure">{money(vehicle.price_day)}</span>
                      <span>{t('common.perDay')}</span>
                    </span>
                    <ArrowUpRight className="latest__go" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {makes.length > 1 && (
        <div className="strip section" aria-hidden="true">
          <p className="strip__line coverline">
            {[...makes, ...makes, ...makes].map((make, i) => (
              <span key={i}>{make}</span>
            ))}
          </p>
        </div>
      )}

      {vehicles?.length > 0 && (
        <>
          <Moods vehicles={vehicles} />
          <Parade vehicles={vehicles} />
          <Numbers vehicles={vehicles} seen={numbersSeen} />
        </>
      )}

      {cover && (
        <section className="proof section wrap">
          <div className="section__head">
            <h2 className="coverline section__title">{t('home.proof.title')}</h2>
          </div>
          <div className="proof__grid bento">
            <ProofCalc vehicle={cover} />

            <div className="cell proof__sheet">
              <h3 className="coverline proof__h">{t('home.proof.sheetTitle')}</h3>
              <p className="muted">{t('home.proof.sheetBody')}</p>
              <dl className="billing billing--mini">
                {[
                  [t('vehicle.power'), cover.power_bhp && power(cover.power_bhp, i18n.language)],
                  [t('specs.torqueNm'), cover.torque_nm && `${cover.torque_nm} Nm`],
                  [t('vehicle.topSpeed'), cover.top_speed_kph && `${cover.top_speed_kph} km/h`],
                  [t('vehicle.range'), cover.range_km && `${cover.range_km} km`],
                ]
                  .filter(([, value]) => value)
                  .map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
              </dl>
            </div>

            <div className="cell proof__extras">
              <h3 className="coverline proof__h">{t('home.proof.extrasTitle')}</h3>
              <ul>
                {Object.entries(EXTRAS).map(([key, extra]) => (
                  <li key={key}>
                    <span>{t(`extras.${key}`)}</span>
                    <span className="figure">
                      {money(extra.flat ?? extra.perDay)} <small className="label">{extra.flat ? t('home.proof.flat') : t('common.perDay')}</small>
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className={`cell proof__visit ${cover.images[1] ? 'has-photo' : ''}`}>
              {cover.images[1] && <img src={cover.images[1].url} alt="" loading="lazy" decoding="async" />}
              <div className="proof__visit-text glass">
                <h3 className="coverline proof__h">{t('home.proof.visitTitle')}</h3>
                <p>{t('home.proof.visitBody')}</p>
                <Link className="btn btn--yellow" to={to('/fleet')} viewTransition>
                  {t('home.proof.visitCta')}
                  <ArrowRight />
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      <section className="steps section wrap">
        <div className="section__head">
          <h2 className="coverline section__title">{t('home.steps.title')}</h2>
        </div>
        <ol className="steps__list">
          <span className="steps__fill" aria-hidden="true" />
          {['one', 'two', 'three'].map((key, i) => (
            <li key={key} className="step">
              <span className="figure step__n">{i + 1}</span>
              <h3 className="coverline step__title">{t(`home.steps.${key}`)}</h3>
              <p className="step__body">{t(`home.steps.${key}Body`)}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="close section wrap">
        <div className="plate close__plate">
          <h2 className="coverline close__title" style={{ '--chars': t('home.close.title').length }}>
            {t('home.close.title')}
          </h2>
          <div className="close__bar">
            <DateBar />
          </div>
        </div>
      </section>
    </div>
  );
}
