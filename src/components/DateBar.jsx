import { useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { BODY_TYPES } from '../lib/vehicle.js';
import { addDays, formatDay, nextWeekend, today } from '../lib/dates.js';
import { useTo } from './SiteLayout.jsx';

// A date set in words ("ven. 4 déc."). The native date input lies invisible on top of it:
// a tap or click opens the system picker, and the keyboard still types into the real field.
function DateField({ id, label, value, min, onChange }) {
  const { i18n } = useTranslation();
  const input = useRef(null);
  const openPicker = () => {
    try {
      input.current.showPicker();
    } catch {
      // older browsers: the input still takes focus and typing works
    }
  };
  return (
    <label className="datebar__field" onClick={openPicker}>
      <span className="label">{label}</span>
      <span className="datebar__value" aria-hidden="true">
        {formatDay(value, i18n.language)}
      </span>
      <input ref={input} id={id} className="datebar__native" type="date" required min={min} value={value} onChange={(e) => e.target.value && onChange(e.target.value)} />
    </label>
  );
}

// Pick-up, return and body type. Submitting opens the fleet with those choices applied.
// It sets no background of its own: the yellow plate around it does.
export default function DateBar({ id = 'search' }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const to = useTo();
  const [dates, setDates] = useState(nextWeekend);
  const [body, setBody] = useState('');

  const submit = (event) => {
    event.preventDefault();
    const params = new URLSearchParams({ from: dates.from, to: dates.to });
    if (body) params.set('body', body);
    navigate(`${to('/fleet')}?${params}`);
  };

  return (
    <form className="datebar" onSubmit={submit} aria-label={t('home.bar.title')}>
      {/* Moving the pick-up past the return pushes the return along. */}
      <DateField id={`${id}-from`} label={t('home.bar.pickup')} value={dates.from} min={today()} onChange={(from) => setDates((d) => ({ from, to: d.to > from ? d.to : addDays(from, 2) }))} />
      <DateField id={`${id}-to`} label={t('home.bar.return')} value={dates.to} min={addDays(dates.from, 1)} onChange={(end) => setDates((d) => ({ ...d, to: end }))} />
      <label className="datebar__field">
        <span className="label">{t('home.bar.body')}</span>
        <select id={`${id}-body`} value={body} onChange={(e) => setBody(e.target.value)}>
          <option value="">{t('home.bar.any')}</option>
          {BODY_TYPES.map((type) => (
            <option key={type} value={type}>
              {t(`enums.body.${type}`)}
            </option>
          ))}
        </select>
        <ChevronDown className="datebar__chevron" aria-hidden="true" />
      </label>
      <button type="submit" className="btn btn--ink">
        {t('home.bar.submit')}
        <ArrowRight />
      </button>
    </form>
  );
}
