import { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Car, ExternalLink, Inbox, LayoutDashboard, LogOut, Mail, Menu, Moon, ShieldCheck, Sun, X } from 'lucide-react';
import { api, useApi } from '../lib/api.js';
import { usePrefs } from '../lib/prefs.jsx';
import Logo from '../components/Logo.jsx';
import { LoadError, Page } from './ui.jsx';
import Login from './Login.jsx';
import Dashboard from './Dashboard.jsx';
import Vehicles from './Vehicles.jsx';
import VehicleForm from './VehicleForm.jsx';
import Requests from './Requests.jsx';
import Mails from './Mails.jsx';
import Security from './Security.jsx';
import '../styles/controls.css';
import './admin.css';

const NAV = [
  { to: '/admin', key: 'dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/vehicles', key: 'vehicles', icon: Car },
  { to: '/admin/requests', key: 'requests', icon: Inbox },
  { to: '/admin/mails', key: 'mails', icon: Mail },
  { to: '/admin/security', key: 'security', icon: ShieldCheck },
];

const savedLang = () => {
  try {
    return localStorage.getItem('cavale-admin-lang');
  } catch {
    return null;
  }
};

export default function AdminApp() {
  const { i18n } = useTranslation('admin');
  const me = useApi('/auth/me');

  // The admin has no language in its URL, so the last choice is kept in the browser.
  useEffect(() => {
    const lang = savedLang();
    if ((lang === 'fr' || lang === 'en') && lang !== i18n.language) i18n.changeLanguage(lang);
  }, [i18n]);
  useEffect(() => {
    document.documentElement.lang = i18n.language;
  }, [i18n.language]);

  let screen;
  if (me.loading) screen = null;
  else if (me.error)
    screen = (
      <main className="adm-login">
        <LoadError error={me.error} reload={me.reload} />
      </main>
    );
  else if (!me.data?.admin) screen = <Login onSignedIn={me.reload} />;
  else screen = <Shell admin={me.data.admin} onSignedOut={me.reload} />;

  return (
    <div className="adm">
      <meta name="robots" content="noindex" />
      {screen}
    </div>
  );
}

function Shell({ admin, onSignedOut }) {
  const { t, i18n } = useTranslation('admin');
  const { theme, setTheme } = usePrefs();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState(null);

  // The mobile menu closes when a link takes the admin to another screen.
  useEffect(() => setOpen(false), [pathname]);

  const setLang = (lang) => {
    i18n.changeLanguage(lang);
    try {
      localStorage.setItem('cavale-admin-lang', lang);
    } catch {
      // private mode: the choice lasts for this visit only
    }
  };

  const signOut = () =>
    api('/auth/logout', { method: 'POST' }).then(onSignedOut, (err) => setError(err.status == null ? t('errors.network') : t('errors.generic')));

  return (
    <div className="adm-shell">
      <a className="adm-skip" href="#adm-main">
        {t('shell.skip')}
      </a>
      <header className="adm-rail">
        <div className="adm-rail__top">
          <Link to="/admin" aria-label={t('shell.home')}>
            <Logo size={32} />
          </Link>
          <button type="button" className="adm-icon adm-rail__menu" aria-expanded={open} aria-controls="adm-nav" onClick={() => setOpen(!open)}>
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            <span className="sr-only">{open ? t('shell.closeMenu') : t('shell.openMenu')}</span>
          </button>
        </div>
        <div className="adm-rail__body" id="adm-nav" data-open={open}>
          <nav aria-label={t('shell.nav')}>
            <ul>
              {NAV.map(({ to, key, icon: Icon, end }) => (
                <li key={key}>
                  <NavLink to={to} end={end} className="adm-nav">
                    <Icon aria-hidden="true" />
                    {t(`nav.${key}`)}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="adm-rail__foot">
            <Link className="adm-nav" to={`/${i18n.language}`}>
              <ExternalLink aria-hidden="true" />
              {t('shell.site')}
            </Link>
            <div className="adm-rail__prefs">
              <div className="adm-seg" role="group" aria-label={t('shell.language')}>
                {['fr', 'en'].map((lang) => (
                  <button key={lang} type="button" lang={lang} aria-pressed={i18n.language === lang} onClick={() => setLang(lang)}>
                    {lang.toUpperCase()}
                    <span className="sr-only">{lang === 'fr' ? 'Français' : 'English'}</span>
                  </button>
                ))}
              </div>
              <button type="button" className="adm-icon" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
                {theme === 'dark' ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
                <span className="sr-only">{theme === 'dark' ? t('shell.themeLight') : t('shell.themeDark')}</span>
              </button>
            </div>
            <p className="adm-rail__who" title={admin.email}>
              {admin.email}
            </p>
            <button type="button" className="adm-nav" onClick={signOut}>
              <LogOut aria-hidden="true" />
              {t('shell.signOut')}
            </button>
            {error && (
              <p className="field-error" role="alert">
                {error}
              </p>
            )}
          </div>
        </div>
      </header>
      <main className="adm-main" id="adm-main" tabIndex={-1}>
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="vehicles" element={<Vehicles />} />
          <Route path="vehicles/new" element={<VehicleForm />} />
          <Route path="vehicles/:id" element={<VehicleForm />} />
          <Route path="requests" element={<Requests />} />
          <Route path="mails" element={<Mails />} />
          <Route path="security" element={<Security />} />
          <Route
            path="*"
            element={
              <Page title={t('notFound.title')}>
                <p>
                  <Link className="link" to="/admin">
                    {t('notFound.back')}
                  </Link>
                </p>
              </Page>
            }
          />
        </Routes>
      </main>
    </div>
  );
}
