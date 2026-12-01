import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ArrowRight, ImagePlus, Trash2, Upload } from 'lucide-react';
import { api } from '../lib/api.js';
import { ConfirmDelete } from './ui.jsx';
import { errorText } from './util.js';

const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
const CUTOUT_TYPES = ['image/png', 'image/webp'];
const MAX_SIZE = 10 * 1024 * 1024;
const MAX_FILES = 12;

// Photos and the home cover cut-out. Every change is saved at once, so this sits outside the vehicle form.
export default function Photos({ vehicle, onChange }) {
  const { t } = useTranslation('admin');
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const [note, setNote] = useState(null);
  const [cutoutNote, setCutoutNote] = useState(null);
  const base = `/admin/vehicles/${vehicle.id}`;
  const images = vehicle.images;

  const upload = async (fileList) => {
    const all = [...fileList];
    const valid = all.filter((file) => PHOTO_TYPES.includes(file.type) && file.size <= MAX_SIZE).slice(0, MAX_FILES);
    const skipped = all.length - valid.length;
    if (!valid.length) return setNote({ ok: false, text: t('photos.noneValid') });
    const form = new FormData();
    valid.forEach((file) => form.append('images', file));
    setBusy(true);
    setNote({ ok: true, text: t('photos.uploading', { count: valid.length }) });
    try {
      onChange(await api(`${base}/images`, { method: 'POST', form }));
      setNote({ ok: !skipped, text: t('photos.added', { count: valid.length }) + (skipped ? ` ${t('photos.skipped', { count: skipped })}` : '') });
    } catch (err) {
      setNote({ ok: false, text: errorText(t, err) });
    } finally {
      setBusy(false);
    }
  };

  // The grid moves first, then the order is saved. A failed save puts the photos back.
  const move = async (index, step) => {
    const next = [...images];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    onChange({ ...vehicle, images: next });
    try {
      await api(`${base}/images/order`, { method: 'PUT', body: { order: next.map((image) => image.id) } });
      setNote({ ok: true, text: t('photos.orderSaved') });
    } catch (err) {
      onChange({ ...vehicle, images });
      setNote({ ok: false, text: errorText(t, err) });
    }
  };

  const remove = async (image) => {
    await api(`/admin/images/${image.id}`, { method: 'DELETE' });
    onChange({ ...vehicle, images: images.filter((other) => other.id !== image.id) });
    setNote({ ok: true, text: t('photos.deleted') });
  };

  const setCutout = async (file) => {
    if (!file) return;
    if (!CUTOUT_TYPES.includes(file.type) || file.size > MAX_SIZE) return setCutoutNote({ ok: false, text: t('cutout.invalid') });
    const form = new FormData();
    form.append('cutout', file);
    setCutoutNote({ ok: true, text: t('cutout.uploading') });
    try {
      onChange(await api(`${base}/cutout`, { method: 'POST', form }));
      setCutoutNote({ ok: true, text: t('cutout.saved') });
    } catch (err) {
      setCutoutNote({ ok: false, text: errorText(t, err) });
    }
  };

  const removeCutout = async () => {
    try {
      await api(`${base}/cutout`, { method: 'DELETE' });
      onChange({ ...vehicle, cutout: null });
      setCutoutNote({ ok: true, text: t('cutout.deleted') });
    } catch (err) {
      setCutoutNote({ ok: false, text: errorText(t, err) });
    }
  };

  return (
    <>
      <section className="cell adm-after" aria-labelledby="s-photos">
        <h2 id="s-photos" className="adm-h2">
          {t('photos.title')}
        </h2>
        <p className="muted">{t('photos.hint')}</p>
        <label
          className="adm-drop"
          data-over={over}
          aria-busy={busy}
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            if (!busy) upload(e.dataTransfer.files);
          }}
        >
          <Upload aria-hidden="true" />
          <span>{t('photos.drop')}</span>
          <input
            className="sr-only"
            type="file"
            multiple
            accept={PHOTO_TYPES.join(',')}
            disabled={busy}
            onChange={(e) => {
              upload(e.target.files);
              e.target.value = '';
            }}
          />
        </label>
        <p className={note && !note.ok ? 'field-error' : 'adm-ok'} role="status" aria-live="polite">
          {note?.text}
        </p>
        {images.length > 0 && (
          <ol className="adm-photos">
            {images.map((image, index) => (
              <li key={image.id}>
                <img src={image.url} alt={t('photos.alt', { n: index + 1 })} loading="lazy" />
                {index === 0 && <span className="adm-photos__cover">{t('photos.cover')}</span>}
                <span className="adm-photos__tools">
                  <button type="button" className="adm-icon" disabled={index === 0} onClick={() => move(index, -1)} aria-label={t('photos.moveBack', { n: index + 1 })} title={t('photos.moveBack', { n: index + 1 })}>
                    <ArrowLeft aria-hidden="true" />
                  </button>
                  <button type="button" className="adm-icon" disabled={index === images.length - 1} onClick={() => move(index, 1)} aria-label={t('photos.moveForward', { n: index + 1 })} title={t('photos.moveForward', { n: index + 1 })}>
                    <ArrowRight aria-hidden="true" />
                  </button>
                  <ConfirmDelete label={t('photos.delete', { n: index + 1 })} question={t('photos.confirmDelete')} onConfirm={() => remove(image)} />
                </span>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="cell adm-after adm-cutout" aria-labelledby="s-cutout">
        <div>
          <h2 id="s-cutout" className="adm-h2">
            {t('cutout.title')}
          </h2>
          <p className="muted">{t('cutout.hint')}</p>
          <div className="adm-cutout__actions">
            <label className="btn btn--line btn--s adm-filebtn">
              <ImagePlus aria-hidden="true" />
              {vehicle.cutout ? t('cutout.replace') : t('cutout.choose')}
              <input
                className="sr-only"
                type="file"
                accept={CUTOUT_TYPES.join(',')}
                onChange={(e) => {
                  setCutout(e.target.files[0]);
                  e.target.value = '';
                }}
              />
            </label>
            {vehicle.cutout && (
              <button type="button" className="btn btn--line btn--s" onClick={removeCutout}>
                <Trash2 aria-hidden="true" />
                {t('cutout.remove')}
              </button>
            )}
          </div>
          <p className={cutoutNote && !cutoutNote.ok ? 'field-error' : 'adm-ok'} role="status" aria-live="polite">
            {cutoutNote?.text}
          </p>
        </div>
        {vehicle.cutout && <img className="adm-cutout__preview" src={vehicle.cutout} alt={t('cutout.alt')} />}
      </section>
    </>
  );
}
