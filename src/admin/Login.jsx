import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { browserSupportsWebAuthn, startAuthentication } from '@simplewebauthn/browser';
import { KeyRound } from 'lucide-react';
import { api } from '../lib/api.js';
import Logo from '../components/Logo.jsx';
import { errorText } from './util.js';

export default function Login({ onSignedIn }) {
  const { t, i18n } = useTranslation('admin');
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState('');

  const withPassword = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy('password');
    setError('');
    try {
      await api('/auth/login', { method: 'POST', body: { email: form.get('email'), password: form.get('password') } });
      onSignedIn();
    } catch (err) {
      setError(err.message === 'credentials' || err.message === 'invalid' ? t('login.badPassword') : errorText(t, err));
      setBusy(null);
    }
  };

  const withPasskey = async () => {
    setBusy('passkey');
    setError('');
    try {
      const optionsJSON = await api('/auth/passkey/login/options', { method: 'POST' });
      const response = await startAuthentication({ optionsJSON });
      await api('/auth/passkey/login/verify', { method: 'POST', body: response });
      onSignedIn();
    } catch (err) {
      // The browser throws NotAllowedError when the prompt is dismissed or times out.
      if (err.name === 'NotAllowedError' || err.name === 'AbortError') setError(t('login.passkeyCancelled'));
      else if (err.message === 'credentials') setError(t('login.passkeyUnknown'));
      else if ('status' in err) setError(errorText(t, err));
      else setError(t('login.passkeyFailed'));
      setBusy(null);
    }
  };

  return (
    <main className="adm-login">
      <title>{`${t('login.title')} · Cavale Admin`}</title>
      <Logo size={40} />
      <h1 className="coverline">{t('login.title')}</h1>
      <form className="adm-login__form" onSubmit={withPassword}>
        <label className="field">
          <span>{t('login.email')}</span>
          <input className="input" type="email" name="email" autoComplete="username" autoFocus required />
        </label>
        <label className="field">
          <span>{t('login.password')}</span>
          <input className="input" type="password" name="password" autoComplete="current-password" required />
        </label>
        <button type="submit" className="btn btn--yellow" disabled={!!busy}>
          {busy === 'password' ? t('login.signingIn') : t('login.submit')}
        </button>
      </form>
      {browserSupportsWebAuthn() && (
        <button type="button" className="btn btn--line" disabled={!!busy} onClick={withPasskey}>
          <KeyRound aria-hidden="true" />
          {busy === 'passkey' ? t('login.passkeyWaiting') : t('login.passkey')}
        </button>
      )}
      <p className="field-error adm-login__error" role="alert">
        {error}
      </p>
      <Link className="link" to={`/${i18n.language}`}>
        {t('shell.site')}
      </Link>
    </main>
  );
}
