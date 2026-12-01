import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Trash2 } from 'lucide-react';
import { errorText } from './util.js';

// Screen heading plus the document title. Actions sit on the same line.
export function Page({ title, actions, children }) {
  return (
    <>
      <title>{`${title} · Cavale Admin`}</title>
      <header className="adm-head">
        <h1 className="coverline">{title}</h1>
        {actions && <div className="adm-head__actions">{actions}</div>}
      </header>
      {children}
    </>
  );
}

// A failed load, printed where the content would be, with a way to try again.
export function LoadError({ error, reload }) {
  const { t } = useTranslation('admin');
  return (
    <div className="adm-note" role="alert">
      <p className="field-error">{errorText(t, error)}</p>
      {reload && error.status !== 401 && (
        <button type="button" className="btn btn--line btn--s" onClick={reload}>
          {t('common.retry')}
        </button>
      )}
    </div>
  );
}

export function Skeleton({ rows = 4 }) {
  const { t } = useTranslation('admin');
  return (
    <div className="adm-skel" role="status" aria-label={t('common.loading')}>
      {Array.from({ length: rows }, (_, i) => (
        <span key={i} />
      ))}
    </div>
  );
}

// Delete with an inline confirmation: the button turns into a question, in place.
export function ConfirmDelete({ label, question, onConfirm }) {
  const { t } = useTranslation('admin');
  const [state, setState] = useState('idle');
  const [error, setError] = useState(null);

  if (state === 'idle') {
    return (
      <button type="button" className="adm-icon adm-icon--danger" aria-label={label} title={label} onClick={() => setState('asking')}>
        <Trash2 aria-hidden="true" />
      </button>
    );
  }

  const confirm = async () => {
    setState('busy');
    setError(null);
    try {
      await onConfirm();
    } catch (err) {
      setError(err);
      setState('asking');
    }
  };

  return (
    <span className="adm-confirm" role="group" aria-label={label}>
      <span>{question || t('common.confirmDelete')}</span>
      <button type="button" className="btn btn--s adm-btn-danger" disabled={state === 'busy'} onClick={confirm}>
        {t('common.delete')}
      </button>
      <button type="button" className="btn btn--line btn--s" autoFocus disabled={state === 'busy'} onClick={() => setState('idle')}>
        {t('common.cancel')}
      </button>
      {error && (
        <span className="field-error" role="alert">
          {errorText(t, error)}
        </span>
      )}
    </span>
  );
}

// Request status as a coloured dot plus its name. The name carries the meaning, the dot only helps scanning.
export function StatusDot({ status }) {
  return <span className={`adm-dot adm-dot--${status}`} aria-hidden="true" />;
}
