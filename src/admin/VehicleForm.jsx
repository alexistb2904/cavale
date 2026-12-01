import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ExternalLink, Search } from 'lucide-react';
import { api, useApi } from '../lib/api.js';
import { BODY_TYPES, DRIVE_TYPES, FEATURES, FUEL_TYPES, GEARBOXES } from '../lib/vehicle.js';
import { LoadError, Page, Skeleton } from './ui.jsx';
import { errorText } from './util.js';
import CatalogDialog from './CatalogDialog.jsx';
import Photos from './Photos.jsx';
import Select from '../components/Select.jsx';

const TEXT = ['make', 'model', 'variant', 'year', 'color_name', 'color_hex', 'body_type', 'fuel_type', 'gearbox', 'drive_type', 'seats', 'doors', 'power_bhp', 'torque_nm', 'accel_0_100', 'top_speed_kph', 'range_km', 'consumption', 'battery_kwh', 'boot_litres', 'price_day', 'price_week', 'deposit', 'km_per_day', 'description_fr', 'description_en'];
const HEX = /^#[0-9a-f]{6}$/i;

// Every input holds a string. A new vehicle starts as a draft because photos can only be added once it exists.
const toForm = (v) => ({
  ...Object.fromEntries(TEXT.map((key) => [key, v?.[key] == null ? '' : String(v[key])])),
  features: v?.features || [],
  specs: v?.specs || null,
  status: v?.status || 'draft',
  featured: !!v?.featured,
});

export default function VehicleForm() {
  const { id } = useParams();
  const { t } = useTranslation('admin');
  const list = useApi(id ? '/admin/vehicles' : null);

  if (!id) return <Editor key="new" initial={null} />;
  if (list.error) return <Page title={t('form.editTitle')}><LoadError error={list.error} reload={list.reload} /></Page>;
  if (!list.data) return <Page title={t('form.editTitle')}><Skeleton rows={8} /></Page>;
  const vehicle = list.data.find((v) => String(v.id) === id);
  if (!vehicle)
    return (
      <Page title={t('form.missingTitle')}>
        <p>
          <Link className="link" to="/admin/vehicles">
            {t('form.back')}
          </Link>
        </p>
      </Page>
    );
  return <Editor key={vehicle.id} initial={vehicle} />;
}

function Editor({ initial }) {
  const { t, i18n } = useTranslation(['admin', 'translation']);
  const navigate = useNavigate();
  const location = useLocation();
  const [vehicle, setVehicle] = useState(initial);
  const [form, setForm] = useState(() => toForm(initial));
  const [errors, setErrors] = useState({});
  const [marked, setMarked] = useState(() => new Set());
  const [catalogOpen, setCatalogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState(() => (location.state?.created ? { ok: true, text: t('form.created') } : null));
  const markTimer = useRef(null);
  useEffect(() => () => clearTimeout(markTimer.current), []);

  const set = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors(({ [key]: _, ...rest }) => rest);
    if (marked.has(key)) setMarked((m) => new Set([...m].filter((k) => k !== key)));
  };

  // Catalogue values replace what is in the form, but an empty catalogue field never erases something already typed.
  const prefill = (fields) => {
    const filled = Object.entries(fields).filter(([key, value]) => key !== 'specs' && value !== '' && value != null);
    setForm((f) => ({ ...f, ...Object.fromEntries(filled.map(([key, value]) => [key, String(value)])), specs: fields.specs }));
    setMarked(new Set(filled.map(([key]) => key)));
    clearTimeout(markTimer.current);
    markTimer.current = setTimeout(() => setMarked(new Set()), 12000);
    setErrors({});
    setCatalogOpen(false);
    setNote({ ok: true, text: t('form.prefilled', { count: filled.length }) });
  };

  const fieldErrors = () => {
    const found = {};
    if (!form.make.trim()) found.make = t('form.errors.make');
    if (!form.model.trim()) found.model = t('form.errors.model');
    if (!(+form.price_day > 0)) found.price_day = t('form.errors.price_day');
    if (!(+form.price_week > 0)) found.price_week = t('form.errors.price_week');
    return found;
  };

  const showErrors = (found) => {
    setErrors(found);
    setNote({ ok: false, text: t('form.errors.summary', { count: Object.keys(found).length }) });
    document.getElementById(`f-${Object.keys(found)[0]}`)?.focus();
  };

  const submit = async (event) => {
    event.preventDefault();
    const found = fieldErrors();
    if (Object.keys(found).length) return showErrors(found);
    setSaving(true);
    setNote(null);
    try {
      const saved = await api(vehicle ? `/admin/vehicles/${vehicle.id}` : '/admin/vehicles', { method: vehicle ? 'PUT' : 'POST', body: form });
      if (!vehicle) return navigate(`/admin/vehicles/${saved.id}`, { replace: true, state: { created: true } });
      setVehicle(saved);
      setForm(toForm(saved));
      setNote({ ok: true, text: t('form.saved', { time: new Date().toLocaleTimeString(i18n.language, { hour: '2-digit', minute: '2-digit' }) }) });
    } catch (err) {
      // The server names the same two rules. If it disagrees with the checks above, its answer is printed as is.
      const again = ['make_model_required', 'price_required'].includes(err.message) ? fieldErrors() : {};
      if (Object.keys(again).length) showErrors(again);
      else setNote({ ok: false, text: errorText(t, err) });
    } finally {
      setSaving(false);
    }
  };

  const control = (key, extra) => ({
    id: `f-${key}`,
    className: 'input',
    value: form[key],
    onChange: (e) => set(key, e.target.value),
    'aria-invalid': errors[key] ? 'true' : undefined,
    'aria-describedby': errors[key] ? `e-${key}` : undefined,
    ...extra,
  });
  const wrap = (key, child, required) => (
    <div className={`field${marked.has(key) ? ' is-filled' : ''}`} key={key}>
      <label htmlFor={`f-${key}`}>
        {t(`form.${key}`)}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {child}
      {errors[key] && (
        <span className="field-error" id={`e-${key}`}>
          {errors[key]}
        </span>
      )}
    </div>
  );
  const text = (key, extra, required) => wrap(key, <input type="text" {...control(key, { 'aria-required': required || undefined, ...extra })} />, required);
  const num = (key, extra, required) => text(key, { type: 'number', min: 0, inputMode: 'numeric', ...extra }, required);
  const dec = (key) => num(key, { step: 'any', inputMode: 'decimal' });
  const pick = (key, list, group) =>
    wrap(
      key,
      <Select
        id={`f-${key}`}
        label={t(`form.${key}`)}
        hideLabel
        value={form[key]}
        onChange={(value) => set(key, value)}
        invalid={!!errors[key]}
        options={[{ value: '', label: t('form.notSet') }, ...list.map((value) => ({ value, label: t(`enums.${group}.${value}`, { ns: 'translation', defaultValue: value }) }))]}
      />,
    );

  const title = vehicle ? `${vehicle.make} ${vehicle.model}` : t('form.newTitle');

  return (
    <Page
      title={title}
      actions={
        <>
          <Link className="btn btn--line btn--s" to="/admin/vehicles">
            <ArrowLeft aria-hidden="true" />
            {t('form.back')}
          </Link>
          {vehicle?.status === 'published' && (
            <a className="btn btn--line btn--s" href={`/${i18n.language}/fleet/${vehicle.slug}`} target="_blank" rel="noreferrer">
              <ExternalLink aria-hidden="true" />
              {t('vehicles.view')}
            </a>
          )}
        </>
      }
    >
      <form className="adm-form" onSubmit={submit} noValidate>
        <section className="cell adm-prefill" aria-labelledby="s-catalog">
          <div>
            <h2 id="s-catalog" className="adm-h2">
              {t('form.catalogTitle')}
            </h2>
            <p className="muted">{t('form.catalogText')}</p>
          </div>
          <button type="button" className="btn btn--blue btn--s" onClick={() => setCatalogOpen(true)}>
            <Search aria-hidden="true" />
            {t('form.catalogButton')}
          </button>
        </section>

        <section className="cell" aria-labelledby="s-identity">
          <h2 id="s-identity" className="adm-h2">
            {t('form.identity')}
          </h2>
          <p className="muted adm-form__hint">{t('form.requiredHint')}</p>
          <div className="adm-fields">
            {text('make', { autoComplete: 'off' }, true)}
            {text('model', { autoComplete: 'off' }, true)}
            {text('variant')}
            {num('year', { min: 1900, max: 2100 })}
            {text('color_name')}
            {wrap(
              'color_hex',
              <span className="adm-hex">
                <input type="color" aria-label={t('form.color_picker')} value={HEX.test(form.color_hex) ? form.color_hex : '#000000'} onChange={(e) => set('color_hex', e.target.value)} />
                <input type="text" {...control('color_hex', { placeholder: '#1f4bff', maxLength: 7, autoComplete: 'off' })} />
              </span>,
            )}
          </div>
        </section>

        <section className="cell" aria-labelledby="s-specs">
          <h2 id="s-specs" className="adm-h2">
            {t('form.specs')}
          </h2>
          <div className="adm-fields">
            {pick('body_type', BODY_TYPES, 'body')}
            {pick('fuel_type', FUEL_TYPES, 'fuel')}
            {pick('gearbox', GEARBOXES, 'gearbox')}
            {pick('drive_type', DRIVE_TYPES, 'drive')}
            {num('seats')}
            {num('doors')}
            {num('power_bhp')}
            {num('torque_nm')}
            {dec('accel_0_100')}
            {num('top_speed_kph')}
            {num('range_km')}
            {dec('consumption')}
            {dec('battery_kwh')}
            {num('boot_litres')}
          </div>
        </section>

        <section className="cell" aria-labelledby="s-pricing">
          <h2 id="s-pricing" className="adm-h2">
            {t('form.pricing')}
          </h2>
          <p className="muted adm-form__hint">{t('form.pricingHint')}</p>
          <div className="adm-fields">
            {num('price_day', null, true)}
            {num('price_week', null, true)}
            {num('deposit')}
            {num('km_per_day', { placeholder: '200' })}
          </div>
        </section>

        <section className="cell" aria-labelledby="s-content">
          <h2 id="s-content" className="adm-h2">
            {t('form.content')}
          </h2>
          <div className="adm-fields adm-fields--wide">
            {wrap('description_fr', <textarea {...control('description_fr', { lang: 'fr', rows: 5 })} />)}
            {wrap('description_en', <textarea {...control('description_en', { lang: 'en', rows: 5 })} />)}
          </div>
          <fieldset className="adm-chips">
            <legend>{t('form.features')}</legend>
            {FEATURES.map((key) => {
              const on = form.features.includes(key);
              return (
                <button key={key} type="button" className="chip" aria-pressed={on} onClick={() => set('features', on ? form.features.filter((f) => f !== key) : [...form.features, key])}>
                  {t(`features.${key}`, { ns: 'translation', defaultValue: key })}
                </button>
              );
            })}
          </fieldset>
        </section>

        <section className="cell" aria-labelledby="s-publish">
          <h2 id="s-publish" className="adm-h2">
            {t('form.publishing')}
          </h2>
          <div className="adm-publish">
            <fieldset className="adm-seg adm-seg--wide">
              <legend className="sr-only">{t('form.status')}</legend>
              {['draft', 'published'].map((status) => (
                <button key={status} type="button" aria-pressed={form.status === status} onClick={() => set('status', status)}>
                  {t(`vehicles.status.${status}`)}
                </button>
              ))}
            </fieldset>
            <p className="muted">{t(`form.statusHint.${form.status}`)}</p>
            <label className="adm-check">
              <input type="checkbox" checked={form.featured} onChange={(e) => set('featured', e.target.checked)} />
              <span>
                {t('form.featured')}
                <span className="muted">{t('form.featuredHint')}</span>
              </span>
            </label>
          </div>
        </section>

        <div className="adm-savebar">
          <p className={note && !note.ok ? 'field-error' : 'adm-savebar__note'} role="status" aria-live="polite">
            {note?.text}
          </p>
          <button type="submit" className="btn btn--yellow btn--s" disabled={saving}>
            {saving ? t('form.saving') : vehicle ? t('form.save') : t('form.create')}
          </button>
        </div>
      </form>

      {vehicle ? (
        <Photos vehicle={vehicle} onChange={setVehicle} />
      ) : (
        <section className="cell adm-after" aria-labelledby="s-photos-later">
          <h2 id="s-photos-later" className="adm-h2">
            {t('photos.title')}
          </h2>
          <p className="muted">{t('photos.afterCreate')}</p>
        </section>
      )}

      <CatalogDialog open={catalogOpen} onClose={() => setCatalogOpen(false)} onPick={prefill} />
    </Page>
  );
}
