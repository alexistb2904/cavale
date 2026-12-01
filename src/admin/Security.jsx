import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { browserSupportsWebAuthn, startRegistration } from '@simplewebauthn/browser';
import { KeyRound, Plus } from 'lucide-react';
import { api, useApi } from '../lib/api.js';
import { ConfirmDelete, LoadError, Page, Skeleton } from './ui.jsx';
import { dateTime, errorText } from './util.js';

export default function Security() {
  const { t, i18n } = useTranslation('admin');
  const { data, error, reload } = useApi('/auth/passkeys');
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState(null);
  const supported = browserSupportsWebAuthn();

  const add = async (event) => {
    event.preventDefault();
    setBusy(true);
    setNote(null);
    try {
      const optionsJSON = await api('/auth/passkey/register/options', { method: 'POST' });
      const response = await startRegistration({ optionsJSON });
      await api('/auth/passkey/register/verify', { method: 'POST', body: { response, name: name.trim() || t('security.defaultName') } });
      setName('');
      setNote({ ok: true, text: t('security.added') });
      reload();
    } catch (err) {
      // InvalidStateError: this device already holds a passkey for the account. NotAllowedError: prompt dismissed.
      const text =
        err.name === 'InvalidStateError'
          ? t('security.exists')
          : err.name === 'NotAllowedError' || err.name === 'AbortError'
            ? t('security.cancelled')
            : 'status' in err
              ? errorText(t, err)
              : t('security.failed');
      setNote({ ok: false, text });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page title={t('nav.security')}>
      <div className="adm-stack">
        <section className="cell" aria-labelledby="s-passkeys">
          <h2 id="s-passkeys" className="adm-h2">
            {t('security.title')}
          </h2>
          <p className="prose muted">{t('security.what')}</p>

          {error && <LoadError error={error} reload={reload} />}
          {!data && !error && <Skeleton rows={2} />}
          {data?.length === 0 && <p className="adm-passkeys__empty">{t('security.empty')}</p>}
          {data?.length > 0 && (
            <ul className="adm-passkeys">
              {data.map((key) => (
                <li key={key.id}>
                  <KeyRound aria-hidden="true" />
                  <span>
                    <span className="adm-passkeys__name">{key.name}</span>
                    <span className="muted">{t('security.addedOn', { date: dateTime(key.created_at, i18n.language) })}</span>
                  </span>
                  <ConfirmDelete
                    label={t('security.delete', { name: key.name })}
                    question={t('security.confirmDelete')}
                    onConfirm={() => api(`/auth/passkeys/${encodeURIComponent(key.id)}`, { method: 'DELETE' }).then(reload)}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="cell" aria-labelledby="s-add-passkey">
          <h2 id="s-add-passkey" className="adm-h2">
            {t('security.addTitle')}
          </h2>
          {supported ? (
            <form className="adm-passkey-form" onSubmit={add}>
              <div className="field">
                <label htmlFor="passkey-name">{t('security.name')}</label>
                <input id="passkey-name" className="input" type="text" value={name} maxLength={60} placeholder={t('security.namePlaceholder')} autoComplete="off" onChange={(e) => setName(e.target.value)} />
              </div>
              <button type="submit" className="btn btn--yellow btn--s" disabled={busy}>
                <Plus aria-hidden="true" />
                {busy ? t('security.waiting') : t('security.add')}
              </button>
            </form>
          ) : (
            <p className="muted">{t('security.unsupported')}</p>
          )}
          <p className={note && !note.ok ? 'field-error' : 'adm-ok'} role="status" aria-live="polite">
            {note?.text}
          </p>
        </section>
      </div>
    </Page>
  );
}
