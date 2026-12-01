import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check } from 'lucide-react';
import { SITE } from '../lib/site.js';
import { addDays, today } from '../lib/dates.js';
import Seo from '../components/Seo.jsx';
import { contactErrors, Honeypot, sendRequest, SLOTS, TextField } from '../components/forms.jsx';
import '../styles/contact.css';

const EMPTY = { name: '', email: '', phone: '', message: '', website: '' };

export default function Contact() {
  const { t } = useTranslation();
  const [values, setValues] = useState(EMPTY);
  const [wantsVisit, setWantsVisit] = useState(false);
  const [visit, setVisit] = useState({ day: '', time: '' });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState('');
  const [sentTo, setSentTo] = useState('');
  const [mailed, setMailed] = useState(true);
  const field = (key) => ({ value: values[key], onChange: (e) => setValues({ ...values, [key]: e.target.value }), error: errors[key] && t(errors[key]) });

  const submit = async (event) => {
    event.preventDefault();
    const found = contactErrors(values, { needMessage: !wantsVisit });
    const at = wantsVisit && visit.day && visit.time ? new Date(`${visit.day}T${visit.time}`) : null;
    if (wantsVisit && (!at || at < new Date())) found.slot = 'vehicle.errSlot';
    setErrors(found);
    if (Object.keys(found).length) return;
    setSending(true);
    setFailure('');
    const result = await sendRequest({ type: wantsVisit ? 'appointment' : 'contact', appointment_at: at?.toISOString(), ...values });
    setSending(false);
    if (!result.ok) return setFailure(t(result.messageKey));
    setMailed(result.mailed);
    setSentTo(values.email);
    setValues(EMPTY);
  };

  return (
    <div className="contact wrap">
      <Seo title={t('seo.contact.title')} description={t('seo.contact.description')} path="/contact" />
      <h1 className="coverline contact__title">{t('contact.title')}</h1>

      <div className="bento contact__grid">
        {sentTo ? (
          <div className="cell contact__form contact__done" aria-live="polite">
            <span className="panel__check">
              <Check />
            </span>
            <p className="printed">{t('contact.doneTitle')}</p>
            <p>{mailed ? t('contact.doneBody', { email: sentTo }) : t('vehicle.noMail')}</p>
            <button type="button" className="btn btn--line" onClick={() => setSentTo('')}>
              {t('contact.again')}
            </button>
          </div>
        ) : (
          <form className="cell contact__form" onSubmit={submit} noValidate>
            <p className="lede">{t('contact.lede')}</p>
            <div className="contact__row">
              <TextField label={t('vehicle.name')} autoComplete="name" required {...field('name')} />
              <TextField label={t('vehicle.email')} type="email" autoComplete="email" required {...field('email')} />
            </div>
            <TextField label={t('vehicle.phoneOptional')} type="tel" autoComplete="tel" {...field('phone')} />
            <TextField label={wantsVisit ? t('vehicle.messageOptional') : t('vehicle.message')} textarea rows={5} required={!wantsVisit} {...field('message')} />

            <label className="extra contact__toggle">
              <input type="checkbox" checked={wantsVisit} onChange={(e) => setWantsVisit(e.target.checked)} />
              <span>{t('contact.visitToggle')}</span>
            </label>
            {wantsVisit && (
              <fieldset className="contact__visit">
                <legend className="sr-only">{t('vehicle.tabVisit')}</legend>
                <label className="field">
                  <span>{t('vehicle.visitDay')}</span>
                  <input className="input" type="date" min={addDays(today(), 1)} value={visit.day} onChange={(e) => setVisit({ ...visit, day: e.target.value })} />
                </label>
                <div className="field">
                  <span>{t('vehicle.visitTime')}</span>
                  <div className="chips">
                    {SLOTS.map((time) => (
                      <button key={time} type="button" className="chip" aria-pressed={visit.time === time} onClick={() => setVisit({ ...visit, time })}>
                        {time}
                      </button>
                    ))}
                  </div>
                </div>
                {errors.slot && <span className="field-error">{t(errors.slot)}</span>}
              </fieldset>
            )}

            <Honeypot value={values.website} onChange={(e) => setValues({ ...values, website: e.target.value })} />
            <button type="submit" className="btn btn--yellow" disabled={sending}>
              {sending ? t('vehicle.sending') : t(wantsVisit ? 'contact.submitVisit' : 'contact.submit')}
            </button>
            <p className="field-error" aria-live="polite">
              {failure}
            </p>
          </form>
        )}

        <div className="cell blue-field contact__card">
          <h2 className="label">{t('contact.byMail')}</h2>
          <a className="coverline" href={`mailto:${SITE.email}`}>
            {SITE.email}
          </a>
        </div>
        <div className="cell contact__card">
          <h2 className="label">{t('contact.byPhone')}</h2>
          <a className="coverline" href={`tel:${SITE.phoneHref}`}>
            {SITE.phone}
          </a>
        </div>
        <div className="cell contact__card">
          <h2 className="label">{t('contact.hours')}</h2>
          <p className="coverline">{t('contact.hoursValue')}</p>
          <p className="muted">{t('contact.demo')}</p>
        </div>
      </div>
    </div>
  );
}
