import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, ChevronRight, X } from 'lucide-react';
import { api } from '../lib/api.js';
import { usePrefs } from '../lib/prefs.jsx';
import { fromCatalog } from '../lib/vehicle.js';
import { Skeleton } from './ui.jsx';
import { errorText, hexColor, titleCase } from './util.js';

// Form fields the catalogue can fill, in the order the summary lists them.
const SHEET_FIELDS = ['variant', 'body_type', 'fuel_type', 'gearbox', 'drive_type', 'seats', 'doors', 'power_bhp', 'torque_nm', 'accel_0_100', 'top_speed_kph', 'range_km', 'consumption', 'battery_kwh', 'boot_litres'];
const ENUMS = { body_type: 'body', fuel_type: 'fuel', gearbox: 'gearbox', drive_type: 'drive' };

export default function CatalogDialog({ open, onClose, onPick }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) {
      dialog.showModal();
      // React focuses autoFocus inputs on mount, which is before the dialog opens, so the search field is focused here.
      dialog.querySelector('input')?.focus();
    }
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // closedby="any" closes on a backdrop click. Browsers without it get the same behaviour from this handler.
  const backdropClick = (event) => {
    if ('closedBy' in HTMLDialogElement.prototype || event.target !== ref.current) return;
    const box = ref.current.getBoundingClientRect();
    const inside = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
    if (!inside) ref.current.close();
  };

  return (
    <dialog ref={ref} className="adm-dialog" closedby="any" aria-labelledby="catalog-title" onClose={onClose} onClick={backdropClick}>
      {open && <Flow onClose={onClose} onPick={onPick} />}
    </dialog>
  );
}

function useDebounced(value, delay = 250) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

// Like useApi, but it knows which path its data belongs to, so a list never shows up under the wrong search.
function useCatalog(path) {
  const [state, setState] = useState({});
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let live = true;
    api(`/admin/catalog${path}`).then(
      (data) => live && setState({ path, data, last: data }),
      (error) => live && setState({ path, error }),
    );
    return () => {
      live = false;
    };
  }, [path, tick]);
  const fresh = state.path === path;
  return {
    data: fresh ? state.data : undefined,
    last: state.last,
    error: fresh ? state.error : undefined,
    loading: !fresh,
    reload: () => {
      setState({});
      setTick((n) => n + 1);
    },
  };
}

function Flow({ onClose, onPick }) {
  const { t } = useTranslation('admin');
  const [make, setMake] = useState(null);
  const [model, setModel] = useState(null);
  const [variant, setVariant] = useState(null);
  const [year, setYear] = useState('');

  const crumbs = [
    make && { label: titleCase(make.name), back: () => (setMake(null), setModel(null), setVariant(null)) },
    model && { label: model.name, back: () => (setModel(null), setVariant(null)) },
    variant && { label: variant.name, back: () => setVariant(null) },
  ].filter(Boolean);

  return (
    <>
      <header className="adm-dialog__head">
        <h2 id="catalog-title" className="adm-h2">
          {t('catalog.title')}
        </h2>
        <button type="button" className="adm-icon" onClick={onClose}>
          <X aria-hidden="true" />
          <span className="sr-only">{t('common.close')}</span>
        </button>
      </header>
      {crumbs.length > 0 && (
        <nav className="adm-crumbs" aria-label={t('catalog.path')}>
          <ol>
            {crumbs.map((crumb, i) => (
              <li key={i}>
                {i > 0 && <ChevronRight aria-hidden="true" />}
                <button type="button" className="link" onClick={crumb.back} title={t('catalog.change')}>
                  {crumb.label}
                </button>
              </li>
            ))}
          </ol>
        </nav>
      )}
      {!make && <MakeStep onPick={setMake} />}
      {make && !model && <ModelStep key={make.id} make={make} onPick={setModel} />}
      {model && !variant && <VariantStep key={model.id} model={model} year={year} setYear={setYear} onPick={setVariant} />}
      {variant && <ConfirmStep key={variant.id} make={make} model={model} variant={variant} year={year} onPick={onPick} />}
    </>
  );
}

// One searchable list. Enter in the search field picks the first result.
function SearchStep({ label, placeholder, path, empty, count, onPick, children, extra }) {
  const { t } = useTranslation('admin');
  const [search, setSearch] = useState('');
  const debounced = useDebounced(search.trim());
  const q = useCatalog(path(debounced));
  const items = (q.data || q.last)?.items;
  const settled = q.data && debounced === search.trim();

  let results;
  if (q.error)
    results = (
      <div className="adm-note" role="alert">
        <p className="field-error">{errorText(t, q.error)}</p>
        <button type="button" className="btn btn--line btn--s" onClick={q.reload}>
          {t('common.retry')}
        </button>
      </div>
    );
  else if (!items) results = <Skeleton rows={5} />;
  else if (items.length === 0) results = <p className="muted">{empty(debounced)}</p>;
  else
    results = (
      <ul className="adm-picks" aria-busy={q.loading}>
        {items.map((item) => (
          <li key={item.id}>
            <button type="button" onClick={() => onPick(item)}>
              {children(item)}
              <ChevronRight aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    );

  return (
    <div className="adm-dialog__body">
      <div className="adm-dialog__search">
        <label className="field">
          <span>{label}</span>
          <input
            className="input"
            type="search"
            value={search}
            placeholder={placeholder}
            autoFocus
            autoComplete="off"
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter') return;
              e.preventDefault();
              if (settled && items.length) onPick(items[0]);
            }}
          />
        </label>
        {extra}
      </div>
      <p className="adm-dialog__count muted" role="status">
        {settled ? count(q.data) : ''}
      </p>
      {results}
    </div>
  );
}

function MakeStep({ onPick }) {
  const { t } = useTranslation('admin');
  return (
    <SearchStep
      label={t('catalog.make')}
      placeholder={t('catalog.makePlaceholder')}
      path={(search) => `/makes?${new URLSearchParams({ search, pageSize: 20 })}`}
      empty={(search) => t('catalog.noMake', { search })}
      count={(data) => (data.total > data.items.length ? t('catalog.moreMakes', { shown: data.items.length, total: data.total }) : '')}
      onPick={onPick}
    >
      {(make) => <span className="adm-picks__name">{titleCase(make.name)}</span>}
    </SearchStep>
  );
}

function ModelStep({ make, onPick }) {
  const { t } = useTranslation('admin');
  return (
    <SearchStep
      label={t('catalog.model', { make: titleCase(make.name) })}
      placeholder={t('catalog.modelPlaceholder')}
      path={(search) => `/makes/${make.id}/models?${new URLSearchParams({ search, pageSize: 100 })}`}
      empty={(search) => (search ? t('catalog.noModel', { search }) : t('catalog.noModels'))}
      count={(data) => (data.total > data.items.length ? t('catalog.moreModels', { shown: data.items.length, total: data.total }) : t('catalog.models', { count: data.total }))}
      onPick={onPick}
    >
      {(model) => <span className="adm-picks__name">{model.name}</span>}
    </SearchStep>
  );
}

function VariantStep({ model, year, setYear, onPick }) {
  const { t } = useTranslation(['admin', 'translation']);
  const validYear = /^(19|20)\d{2}$/.test(year) ? year : '';
  const q = useCatalog(`/models/${model.id}/variants?${new URLSearchParams({ ...(validYear && { year: validYear }), pageSize: 100 })}`);
  const items = (q.data || q.last)?.items;

  let results;
  if (q.error)
    results = (
      <div className="adm-note" role="alert">
        <p className="field-error">{errorText(t, q.error)}</p>
        <button type="button" className="btn btn--line btn--s" onClick={q.reload}>
          {t('common.retry')}
        </button>
      </div>
    );
  else if (!items) results = <Skeleton rows={3} />;
  else if (items.length === 0) results = <p className="muted">{validYear ? t('catalog.noVariantYear', { year: validYear }) : t('catalog.noVariant')}</p>;
  else
    results = (
      <ul className="adm-picks" aria-busy={q.loading}>
        {items.map((v) => (
          <li key={v.id}>
            <button type="button" onClick={() => onPick(v)}>
              <span>
                <span className="adm-picks__name">{v.name}</span>
                <span className="adm-picks__meta muted">
                  {[
                    v.fuelType && t(`enums.fuel.${v.fuelType}`, { ns: 'translation', defaultValue: v.fuelType }),
                    v.gearboxType && t(`enums.gearbox.${v.gearboxType}`, { ns: 'translation', defaultValue: v.gearboxType }),
                    v.powerBhp && t('catalog.bhp', { value: v.powerBhp }),
                    v.yearFrom && (v.yearTo ? t('catalog.years', { from: v.yearFrom, to: v.yearTo }) : t('catalog.since', { from: v.yearFrom })),
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              </span>
              <ChevronRight aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    );

  return (
    <div className="adm-dialog__body">
      <div className="adm-dialog__search">
        <label className="field adm-dialog__year">
          <span>{t('catalog.year')}</span>
          <input className="input" type="text" inputMode="numeric" maxLength={4} value={year} placeholder={t('catalog.yearPlaceholder')} autoFocus autoComplete="off" onChange={(e) => setYear(e.target.value.replace(/\D/g, ''))} />
        </label>
      </div>
      <p className="adm-dialog__count muted" role="status">
        {q.data ? t('catalog.variants', { count: q.data.total }) : ''}
      </p>
      {results}
    </div>
  );
}

function ConfirmStep({ make, model, variant, year, onPick }) {
  const { t } = useTranslation(['admin', 'translation']);
  const { number } = usePrefs();
  const sheet = useCatalog(`/variants/${variant.id}`);
  const colors = useCatalog(`/models/${model.id}/colors?pageSize=100`);
  const [color, setColor] = useState(null);

  if (sheet.error)
    return (
      <div className="adm-dialog__body">
        <div className="adm-note" role="alert">
          <p className="field-error">{errorText(t, sheet.error)}</p>
          <button type="button" className="btn btn--line btn--s" onClick={sheet.reload}>
            {t('common.retry')}
          </button>
        </div>
      </div>
    );
  if (!sheet.data)
    return (
      <div className="adm-dialog__body">
        <Skeleton rows={6} />
      </div>
    );

  const fields = fromCatalog(sheet.data);
  const pickedYear = /^(19|20)\d{2}$/.test(year) ? year : (sheet.data.yearFrom ?? '');
  const filled = SHEET_FIELDS.filter((key) => fields[key] !== '' && fields[key] != null);
  const missing = SHEET_FIELDS.filter((key) => !filled.includes(key));
  const show = (key) => (ENUMS[key] ? t(`enums.${ENUMS[key]}.${fields[key]}`, { ns: 'translation', defaultValue: fields[key] }) : typeof fields[key] === 'number' ? number(fields[key]) : fields[key]);
  const swatches = (colors.data?.items || []).filter((c) => c.name);

  const confirm = () =>
    onPick({
      ...fields,
      make: titleCase(make.name),
      model: model.name,
      year: pickedYear,
      ...(color && { color_name: color.name, color_hex: hexColor(color.hexCode) }),
    });

  return (
    <>
      <div className="adm-dialog__body">
        <p role="status">{t('catalog.summary', { count: filled.length + 2 + (pickedYear ? 1 : 0) })}</p>
        <dl className="adm-sheet">
          <div>
            <dt>{t('form.make')}</dt>
            <dd>{titleCase(make.name)}</dd>
          </div>
          <div>
            <dt>{t('form.model')}</dt>
            <dd>{model.name}</dd>
          </div>
          {pickedYear && (
            <div>
              <dt>{t('form.year')}</dt>
              <dd>{pickedYear}</dd>
            </div>
          )}
          {filled.map((key) => (
            <div key={key}>
              <dt>{t(`form.${key}`)}</dt>
              <dd>{show(key)}</dd>
            </div>
          ))}
        </dl>
        {missing.length > 0 && (
          <p className="muted">
            {t('catalog.missing')} {missing.map((key) => t(`form.${key}`)).join(', ')}.
          </p>
        )}
        {swatches.length > 0 && (
          <fieldset className="adm-swatches">
            <legend>{t('catalog.colour')}</legend>
            {swatches.map((c) => (
              <button key={c.id ?? c.name} type="button" className="chip" aria-pressed={color === c} onClick={() => setColor(color === c ? null : c)}>
                <span className="adm-swatch" style={{ background: hexColor(c.hexCode) || 'transparent' }} />
                {c.name}
              </button>
            ))}
          </fieldset>
        )}
      </div>
      <footer className="adm-dialog__foot">
        <button type="button" className="btn btn--yellow btn--s" autoFocus onClick={confirm}>
          <Check aria-hidden="true" />
          {t('catalog.confirm')}
        </button>
      </footer>
    </>
  );
}
