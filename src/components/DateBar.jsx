import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import { BODY_TYPES } from '../lib/vehicle.js';
import { nextWeekend } from '../lib/dates.js';
import { useTo } from './SiteLayout.jsx';
import { DateRangeField } from './DatePicker.jsx';
import Select from './Select.jsx';

// Pick-up, return and body type. Submitting opens the fleet with those choices applied.
// It sets no background of its own: the surface around it does.
export default function DateBar() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const to = useTo();
  const [dates, setDates] = useState(nextWeekend);
  const [body, setBody] = useState('');

  const submit = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    // Dates travel only as a complete pair.
    if (dates.from && dates.to) {
      params.set('from', dates.from);
      params.set('to', dates.to);
    }
    if (body) params.set('body', body);
    navigate(`${to('/fleet')}?${params}`, { viewTransition: true });
  };

  return (
    <form className="datebar" onSubmit={submit} aria-label={t('home.bar.title')}>
      <DateRangeField variant="bar" from={dates.from} to={dates.to} onChange={setDates} />
      <Select
        variant="bar"
        label={t('home.bar.body')}
        value={body}
        onChange={setBody}
        options={[{ value: '', label: t('home.bar.any') }, ...BODY_TYPES.map((type) => ({ value: type, label: t(`enums.body.${type}`) }))]}
      />
      <button type="submit" className="btn btn--yellow">
        {t('home.bar.submit')}
        <ArrowRight />
      </button>
    </form>
  );
}
