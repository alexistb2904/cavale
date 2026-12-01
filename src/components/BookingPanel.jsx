import { useLayoutEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import gsap from 'gsap';
import { ArrowRight, Check, Lock, Minus, Plus } from 'lucide-react';
import { usePrefs } from '../lib/prefs.jsx';
import { EXTRAS, MAX_DAYS, overlaps, quote, rentalDays } from '../lib/pricing.js';
import { addDays, formatDay, isDate, today } from '../lib/dates.js';
import Roll from './Roll.jsx';
import { DateField, DateRangeField } from './DatePicker.jsx';
import { contactErrors, Honeypot, sendRequest, SLOTS, TextField } from './forms.jsx';

const EMPTY_CONTACT = { name: '', email: '', phone: '', message: '', website: '' };
const EMPTY_CARD = { number: '', expiry: '', code: '', holder: '' };

// Luhn check, the checksum every real card number carries.
function validCardNumber(value) {
  const digits = value.replace(/\D/g, '');
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let n = +digits[digits.length - 1 - i];
    if (i % 2 && (n *= 2) > 9) n -= 9;
    sum += n;
  }
  return sum % 10 === 0;
}

function cardErrors(card) {
  const errors = {};
  if (!validCardNumber(card.number)) errors.number = 'vehicle.errCard';
  const [month, year] = card.expiry.split('/').map(Number);
  const now = new Date();
  const expired = !month || month > 12 || year == null || 2000 + year < now.getFullYear() || (2000 + year === now.getFullYear() && month < now.getMonth() + 1);
  if (!/^\d{2}\/\d{2}$/.test(card.expiry) || expired) errors.expiry = 'vehicle.errExpiry';
  if (!/^\d{3,4}$/.test(card.code)) errors.code = 'vehicle.errCode';
  if (card.holder.trim().length < 2) errors.holder = 'vehicle.errName';
  return errors;
}

// The booking side of a vehicle page: price calculator, then details, then payment.
// The steps are bands, and only the band in hand is open.
export default function BookingPanel({ vehicle }) {
  const { t, i18n } = useTranslation();
  const { money, number } = usePrefs();
  const [params] = useSearchParams();
  const root = useRef(null);
  const [tab, setTab] = useState('booking');
  const [step, setStep] = useState(0);
  const [dates, setDates] = useState({
    from: isDate(params.get('from')) ? params.get('from') : '',
    to: isDate(params.get('to')) ? params.get('to') : '',
  });
  const [extras, setExtras] = useState([]);
  const [people, setPeople] = useState(1);
  const [contact, setContact] = useState(EMPTY_CONTACT);
  const [card, setCard] = useState(EMPTY_CARD);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState('');
  const [done, setDone] = useState(null);
  const [visit, setVisit] = useState({ day: '', time: '' });

  // Each change of step, tab or outcome unfolds instead of snapping.
  const view = done ? 'done' : `${tab}-${step}`;
  const firstView = useRef(true);
  useLayoutEffect(() => {
    if (firstView.current) {
      firstView.current = false;
      return;
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const target = root.current.querySelector('.band.is-current .band__body, .panel__visit, .panel__done');
    if (!target) return;
    const tween = gsap.from(target, { height: 0, autoAlpha: 0, y: 14, duration: 0.6, ease: 'expo.out', clearProps: 'height,opacity,visibility,transform' });
    return () => tween.progress(1).kill();
  }, [view]);

  const days = rentalDays(dates.from, dates.to);
  const q = quote(vehicle, dates.from, dates.to, extras);
  const maxPeople = vehicle.seats || 4;
  const field = (key) => ({ value: contact[key], onChange: (e) => setContact({ ...contact, [key]: e.target.value }), error: errors[key] && t(errors[key]) });

  let dateError = '';
  if (dates.from && dates.to) {
    if (dates.from < today()) dateError = t('vehicle.errPast');
    else if (!days) dateError = t('vehicle.errDatesOrder');
    else if (days > MAX_DAYS) dateError = t('vehicle.errTooLong', { max: MAX_DAYS });
    else if (overlaps(dates.from, dates.to, vehicle.booked)) dateError = t('vehicle.errUnavailable');
  }
  const canContinue = q && !dateError;

  const toggleExtra = (key) => setExtras(extras.includes(key) ? extras.filter((k) => k !== key) : [...extras, key]);

  const toPayment = (event) => {
    event.preventDefault();
    const found = contactErrors(contact);
    setErrors(found);
    if (!Object.keys(found).length) {
      setCard((c) => ({ ...c, holder: c.holder || contact.name }));
      setStep(2);
    }
  };

  // Payment placeholder: the card is checked in the browser and never leaves it.
  // A real payment provider plugs in here, before the booking request is sent.
  const pay = async (event) => {
    event.preventDefault();
    const found = cardErrors(card);
    setErrors(found);
    if (Object.keys(found).length) return;
    setSending(true);
    setFailure('');
    const result = await sendRequest({
      type: 'booking',
      vehicle_id: vehicle.id,
      start_date: dates.from,
      end_date: dates.to,
      extras,
      name: contact.name,
      email: contact.email,
      phone: contact.phone,
      website: contact.website,
    });
    setSending(false);
    if (result.ok) return setDone({ kind: 'booking', mailed: result.mailed, ref: `R-${String(result.id).padStart(4, '0')}` });
    setFailure(t(result.messageKey));
    // Someone else took the dates in the meantime: back to the calendar.
    if (result.fields.dates) {
      vehicle.booked.push({ start: dates.from, end: dates.to });
      setStep(0);
    }
  };

  const requestVisit = async (event) => {
    event.preventDefault();
    const found = contactErrors(contact);
    const at = visit.day && visit.time ? new Date(`${visit.day}T${visit.time}`) : null;
    if (!at || at < new Date()) found.slot = 'vehicle.errSlot';
    setErrors(found);
    if (Object.keys(found).length) return;
    setSending(true);
    setFailure('');
    const result = await sendRequest({
      type: 'appointment',
      vehicle_id: vehicle.id,
      appointment_at: at.toISOString(),
      name: contact.name,
      email: contact.email,
      phone: contact.phone,
      message: contact.message,
      website: contact.website,
    });
    setSending(false);
    result.ok ? setDone({ kind: 'visit', mailed: result.mailed }) : setFailure(t(result.messageKey));
  };

  if (done) {
    return (
      <div className="panel cell on-field" id="book" ref={root} aria-live="polite">
        <div className="panel__done">
          <span className="panel__check">
            <Check />
          </span>
          <p className="printed">{t(done.kind === 'booking' ? 'vehicle.doneTitle' : 'vehicle.visitDoneTitle')}</p>
          <p>
            {done.kind === 'booking' && `${t('vehicle.doneRef', { ref: done.ref })} `}
            {!done.mailed ? t('vehicle.noMail') : done.kind === 'booking' ? t('vehicle.doneBody', { email: contact.email }) : t('vehicle.visitDoneBody', { email: contact.email })}
          </p>
        </div>
      </div>
    );
  }

  const bandHead = (n, title, summary) => (
    <div className="band__head">
      <span className="figure band__n">{n}</span>
      <h3 className="coverline band__title">{title}</h3>
      {step > n - 1 && (
        <>
          <span className="band__summary muted">{summary}</span>
          <button type="button" className="link band__edit" onClick={() => setStep(n - 1)}>
            {t('vehicle.edit')}
          </button>
        </>
      )}
    </div>
  );
  const cardField = (key) => ({ value: card[key], error: errors[key] && t(errors[key]) });

  return (
    <div className="panel cell on-field" id="book" ref={root}>
      <div className="panel__prices">
        <p>
          <Roll className="figure" value={vehicle.price_day} format={money} />
          <span className="label">{t('common.perDay')}</span>
        </p>
        <p>
          <Roll className="figure" value={vehicle.price_week} format={money} />
          <span className="label">{t('common.perWeek')}</span>
        </p>
      </div>

      <div className="seg panel__tabs" role="group">
        {['booking', 'visit'].map((key) => (
          <button key={key} type="button" aria-pressed={tab === key} onClick={() => (setTab(key), setErrors({}), setFailure(''))}>
            {t(key === 'booking' ? 'vehicle.tabBooking' : 'vehicle.tabVisit')}
          </button>
        ))}
      </div>

      {tab === 'booking' ? (
        <ol className="bands">
          <li className={`band ${step === 0 ? 'is-current' : ''}`}>
            {bandHead(1, t('vehicle.stepDates'), q ? `${formatDay(dates.from, i18n.language)} / ${formatDay(dates.to, i18n.language)}` : '')}
            {step === 0 && (
              <div className="band__body">
                <DateRangeField from={dates.from} to={dates.to} onChange={setDates} booked={vehicle.booked} invalid={!!dateError} />
                <p className="field-error" aria-live="polite">
                  {dateError || failure}
                </p>

                <fieldset className="panel__extras">
                  <legend className="label">{t('vehicle.options')}</legend>
                  {Object.entries(EXTRAS).map(([key, extra]) => (
                    <label key={key} className="extra">
                      <input type="checkbox" checked={extras.includes(key)} onChange={() => toggleExtra(key)} />
                      <span>{t(`extras.${key}`)}</span>
                      <span className="muted">
                        {money(extra.flat ?? extra.perDay)}
                        {extra.flat ? '' : ` ${t('vehicle.perDayShort')}`}
                      </span>
                    </label>
                  ))}
                </fieldset>

                {q ? (
                  <>
                    <dl className="lines">
                      <div>
                        <dt>{t('common.days', { count: q.days })}</dt>
                        <dd>
                          <Roll value={q.base + q.saving} format={money} />
                        </dd>
                      </div>
                      {q.saving > 0 && (
                        <div className="lines__saving">
                          <dt>{t('vehicle.weekRate')}</dt>
                          <dd>
                            − <Roll value={q.saving} format={money} />
                          </dd>
                        </div>
                      )}
                      {q.extras.map((line) => (
                        <div key={line.key}>
                          <dt>{t(`extras.${line.key}`)}</dt>
                          <dd>
                            <Roll value={line.amount} format={money} />
                          </dd>
                        </div>
                      ))}
                      <div>
                        <dt>{t('vehicle.kmIncluded')}</dt>
                        <dd>{number(q.km)} km</dd>
                      </div>
                      {q.deposit > 0 && (
                        <div>
                          <dt>{t('vehicle.deposit')}</dt>
                          <dd>{money(q.deposit)}</dd>
                        </div>
                      )}
                    </dl>

                    <div className="panel__split">
                      <span className="label">{t('vehicle.split')}</span>
                      <div className="stepper">
                        <button type="button" className="icon-btn" aria-label={t('common.less')} disabled={people <= 1} onClick={() => setPeople(people - 1)}>
                          <Minus />
                        </button>
                        <span className="figure" aria-live="polite" aria-label={t('common.people', { count: people })}>
                          {people}
                        </span>
                        <button type="button" className="icon-btn" aria-label={t('common.more')} disabled={people >= maxPeople} onClick={() => setPeople(people + 1)}>
                          <Plus />
                        </button>
                      </div>
                    </div>

                    <div className="plate panel__total">
                      <div>
                        <span className="label">{t('vehicle.total')}</span>
                        <Roll className="figure panel__sum" value={q.total} format={money} />
                        {people > 1 && <span className="panel__each">{t('vehicle.splitEach', { amount: money(Math.round(q.total / people)) })}</span>}
                      </div>
                      <button type="button" className="btn btn--yellow" disabled={!canContinue} onClick={() => setStep(1)}>
                        {t('vehicle.continue')}
                        <ArrowRight />
                      </button>
                    </div>
                  </>
                ) : (
                  !dateError && <p className="muted">{t('vehicle.pickDates')}</p>
                )}
              </div>
            )}
          </li>

          <li className={`band ${step === 1 ? 'is-current' : ''}`}>
            {bandHead(2, t('vehicle.stepDetails'), contact.name)}
            {step === 1 && (
              <form className="band__body" onSubmit={toPayment} noValidate>
                <TextField label={t('vehicle.name')} autoComplete="name" required {...field('name')} />
                <TextField label={t('vehicle.email')} type="email" autoComplete="email" required {...field('email')} />
                <TextField label={t('vehicle.phoneOptional')} type="tel" autoComplete="tel" {...field('phone')} />
                <Honeypot value={contact.website} onChange={(e) => setContact({ ...contact, website: e.target.value })} />
                <button type="submit" className="btn btn--yellow">
                  {t('vehicle.continue')}
                  <ArrowRight />
                </button>
              </form>
            )}
          </li>

          <li className={`band ${step === 2 ? 'is-current' : ''}`}>
            {bandHead(3, t('vehicle.stepPayment'), '')}
            {step === 2 && q && (
              <form className="band__body" onSubmit={pay} noValidate autoComplete="off">
                <TextField
                  label={t('vehicle.cardNumber')}
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="0000 0000 0000 0000"
                  maxLength={23}
                  {...cardField('number')}
                  onChange={(e) => setErrors({}) || setCard({ ...card, number: e.target.value.replace(/\D/g, '').slice(0, 19).replace(/(.{4})(?=.)/g, '$1 ') })}
                />
                <div className="panel__dates">
                  <TextField
                    label={t('vehicle.cardExpiry')}
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="MM/AA"
                    maxLength={5}
                    {...cardField('expiry')}
                    onChange={(e) => setErrors({}) || setCard({ ...card, expiry: e.target.value.replace(/\D/g, '').slice(0, 4).replace(/^(\d{2})(?=\d)/, '$1/') })}
                  />
                  <TextField
                    label={t('vehicle.cardCode')}
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="123"
                    maxLength={4}
                    {...cardField('code')}
                    onChange={(e) => setErrors({}) || setCard({ ...card, code: e.target.value.replace(/\D/g, '').slice(0, 4) })}
                  />
                </div>
                <TextField label={t('vehicle.cardHolder')} autoComplete="off" {...cardField('holder')} onChange={(e) => setCard({ ...card, holder: e.target.value })} />
                <div className="plate panel__total">
                  <div>
                    <span className="label">{t('vehicle.total')}</span>
                    <span className="figure panel__sum">{money(q.total)}</span>
                  </div>
                  <button type="submit" className="btn btn--yellow" disabled={sending}>
                    <Lock />
                    {sending ? t('vehicle.sending') : t('vehicle.pay')}
                  </button>
                </div>
                <p className="field-error" aria-live="polite">
                  {failure}
                </p>
              </form>
            )}
          </li>
        </ol>
      ) : (
        <form className="panel__visit" onSubmit={requestVisit} noValidate>
          <p className="muted">{t('vehicle.visitIntro')}</p>
          <DateField label={t('vehicle.visitDay')} value={visit.day} min={addDays(today(), 1)} onChange={(day) => setVisit({ ...visit, day })} invalid={!!errors.slot} />
          <fieldset className="panel__slots">
            <legend className="label">{t('vehicle.visitTime')}</legend>
            <div className="chips">
              {SLOTS.map((time) => (
                <button key={time} type="button" className="chip" aria-pressed={visit.time === time} onClick={() => setVisit({ ...visit, time })}>
                  {time}
                </button>
              ))}
            </div>
            {errors.slot && <span className="field-error">{t(errors.slot)}</span>}
          </fieldset>
          <TextField label={t('vehicle.name')} autoComplete="name" required {...field('name')} />
          <TextField label={t('vehicle.email')} type="email" autoComplete="email" required {...field('email')} />
          <TextField label={t('vehicle.phoneOptional')} type="tel" autoComplete="tel" {...field('phone')} />
          <TextField label={t('vehicle.messageOptional')} textarea rows={3} {...field('message')} />
          <Honeypot value={contact.website} onChange={(e) => setContact({ ...contact, website: e.target.value })} />
          <button type="submit" className="btn btn--yellow" disabled={sending}>
            {sending ? t('vehicle.sending') : t('vehicle.visitSubmit')}
          </button>
          <p className="field-error" aria-live="polite">
            {failure}
          </p>
        </form>
      )}
    </div>
  );
}
