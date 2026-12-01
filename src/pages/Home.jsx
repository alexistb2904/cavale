import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowRight, Minus, Plus } from 'lucide-react';
import { useApi } from '../lib/api.js';
import { usePrefs } from '../lib/prefs.jsx';
import { EXTRAS, quote } from '../lib/pricing.js';
import { addDays, formatDay, today } from '../lib/dates.js';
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
        <Link className="btn btn--ink" to={to(`/fleet/${vehicle.slug}`)} viewTransition>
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

export default function Home() {
  const { t, i18n } = useTranslation();
  const { money, number, rate, currency, setCurrency } = usePrefs();
  const to = useTo();
  const root = useRef(null);
  const [flood, setFlood] = useState(!introPlayed);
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
          .from('.cover .cell', { y: 36, autoAlpha: 0, duration: 0.9, stagger: 0.07 }, first ? 1.15 : 0.2)
          .fromTo('.cover__bar', { clipPath: 'inset(0 100% 0 0 round 22px)' }, { clipPath: 'inset(0 0% 0 0 round 22px)', duration: 1, clearProps: 'clipPath' }, '<0.2');
        introPlayed = true;

        const coverScroll = { trigger: '.cover', start: 'top top', end: 'bottom top', scrub: true };
        gsap.to('.cover__car', { yPercent: -14, ease: 'none', scrollTrigger: coverScroll });
        gsap.to('.cover__mast', { yPercent: 24, ease: 'none', scrollTrigger: coverScroll });

        gsap.from('.latest .vcard', { y: 64, autoAlpha: 0, duration: 1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.latest__grid', start: 'top 82%' } });
        gsap.to('.strip__line', { xPercent: -22, ease: 'none', scrollTrigger: { trigger: '.strip', start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
        gsap.from('.proof__grid > *', { scale: 0.94, autoAlpha: 0, duration: 0.9, ease: 'expo.out', stagger: 0.07, scrollTrigger: { trigger: '.proof__grid', start: 'top 80%' } });
        gsap.utils.toArray('.step').forEach((band) => ScrollTrigger.create({ trigger: band, start: 'top 60%', end: 'bottom 60%', toggleClass: 'is-current' }));
        gsap.from('.close__title', { xPercent: 6, ease: 'none', scrollTrigger: { trigger: '.close', start: 'top bottom', end: 'top 55%', scrub: true } });
      });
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
              <Link className="cell cover__no" to={to(`/fleet/${cover.slug}`)} viewTransition aria-label={t('home.seeCar', { name: vehicleName(cover) })}>
                <span className="label">{t('home.featured')}</span>
                <span className="figure">{issueNo(cover)}</span>
                <span className="cover__name">{vehicleName(cover)}</span>
              </Link>
              <div className="cell cover__price">
                <Roll className="figure" value={cover.price_day} format={money} />
                <span className="label">{t('common.perDay')}</span>
                <span className="cover__week">
                  {money(cover.price_week)} {t('common.perWeek')}
                </span>
              </div>
            </>
          )}
        </div>

        {cover && (
          <dl className="cell cover__specs">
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
        <div className="cell cover__line">
          <h1 className="coverline">{t('home.coverline')}</h1>
          <p className="muted">
            {t('home.sub')} {vehicles?.length > 0 && t('home.fromPrice', { amount: money(Math.min(...vehicles.map((v) => v.price_day))) })}
          </p>
        </div>
        <div className="plate cover__bar">
          <DateBar id="cover" />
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
            <Link className="btn btn--line" to={to('/fleet')}>
              {t('home.latest.all', { count: vehicles.length })}
              <ArrowRight />
            </Link>
          </div>
          <div className="latest__grid bento">
            {latest.map((vehicle, i) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} className={i === 0 ? 'vcard--lead' : ''} />
            ))}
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

      {cover && (
        <section className="proof section wrap">
          <div className="section__head">
            <h2 className="coverline section__title">{t('home.proof.title')}</h2>
          </div>
          <div className="proof__grid bento">
            <ProofCalc vehicle={cover} />

            <div className="cell blue-field proof__rate">
              <p className="figure proof__rate-value">
                1 € = {number(rate.USD, { minimumFractionDigits: 4, maximumFractionDigits: 4 })} $
              </p>
              <p>
                {rate.date
                  ? t('home.proof.rateBody', { date: formatDay(rate.date, i18n.language, { day: 'numeric', month: 'long' }) })
                  : t('home.proof.rateFallback')}
              </p>
              <div className="seg" role="group" aria-label={t('prefs.currency')}>
                {['EUR', 'USD'].map((code) => (
                  <button key={code} type="button" aria-pressed={currency === code} onClick={() => setCurrency(code)}>
                    {code}
                  </button>
                ))}
              </div>
            </div>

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

            {cover.images[1] && (
              <div className="cell proof__photo">
                <img src={cover.images[1].url} alt="" loading="lazy" decoding="async" />
              </div>
            )}

            <div className="cell proof__visit">
              <h3 className="coverline proof__h">{t('home.proof.visitTitle')}</h3>
              <p className="muted">{t('home.proof.visitBody')}</p>
              <Link className="btn btn--line" to={to('/fleet')}>
                {t('home.proof.visitCta')}
                <ArrowRight />
              </Link>
            </div>
          </div>
        </section>
      )}

      <section className="steps section wrap">
        <div className="section__head">
          <h2 className="coverline section__title">{t('home.steps.title')}</h2>
        </div>
        <ol className="steps__list">
          {['one', 'two', 'three'].map((key, i) => (
            <li key={key} className="step cell">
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
          <DateBar id="close" />
        </div>
      </section>
    </div>
  );
}
