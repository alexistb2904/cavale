import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Menu, Moon, Sun, X } from 'lucide-react';
import i18n, { LANGS } from '../i18n.js';
import { usePrefs } from '../lib/prefs.jsx';
import { SITE } from '../lib/site.js';
import Logo from './Logo.jsx';
import '../styles/site.css';

// Builds links inside the current language: to('/fleet') gives /fr/fleet.
export function useTo() {
  const { lang } = useParams();
  return (path = '') => `/${lang}${path}`;
}

export function Prefs() {
  const { t } = useTranslation();
  const { lang } = useParams();
  const { pathname, search } = useLocation();
  const { theme, setTheme, currency, setCurrency } = usePrefs();
  const rest = pathname.replace(/^\/[^/]+/, '');
  return (
    <div className="prefs">
      <div className="seg" role="group" aria-label={t('prefs.language')}>
        {LANGS.map((code) => (
          <Link key={code} to={`/${code}${rest}${search}`} hrefLang={code} aria-current={code === lang ? 'true' : undefined}>
            {code.toUpperCase()}
          </Link>
        ))}
      </div>
      <div className="seg" role="group" aria-label={t('prefs.currency')}>
        {['EUR', 'USD'].map((code) => (
          <button key={code} type="button" aria-pressed={currency === code} onClick={() => setCurrency(code)}>
            {code === 'EUR' ? '€' : '$'}
          </button>
        ))}
      </div>
      <button
        type="button"
        className="icon-btn"
        aria-label={t(theme === 'dark' ? 'prefs.toLight' : 'prefs.toDark')}
        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      >
        {theme === 'dark' ? <Sun /> : <Moon />}
      </button>
    </div>
  );
}

const LICENSE_URLS = { 'CC BY-SA 4.0': 'https://creativecommons.org/licenses/by-sa/4.0/' };

// Attribution for the demo photos, read from the seed manifest: author, licence and a link to every source page.
function Credits() {
  const { t } = useTranslation();
  const [cars, setCars] = useState(null);
  const load = (event) => {
    if (!event.currentTarget.open || cars) return;
    fetch('/uploads/seed/manifest.json')
      .then((res) => res.json())
      .then(setCars)
      .catch(() => setCars([]));
  };
  return (
    <details className="credits" onToggle={load}>
      <summary className="link">{t('footer.credits')}</summary>
      <p>{t('footer.creditsIntro')}</p>
      <ul>
        {(cars || []).map((car) => {
          const { author, license } = car.images[0];
          return (
            <li key={car.slug}>
              {car.make} {car.model}: {author},{' '}
              {LICENSE_URLS[license] ? (
                <a className="link" href={LICENSE_URLS[license]} rel="license noreferrer">
                  {license}
                </a>
              ) : (
                license
              )}
              {' ('}
              {car.images.map((image, i) => (
                <a key={image.file} className="link" href={image.source} rel="noreferrer" aria-label={`${car.model}, ${t('vehicle.photo', { n: i + 1, total: car.images.length })}`}>
                  {i + 1}
                </a>
              ))}
              )
            </li>
          );
        })}
      </ul>
    </details>
  );
}

export default function SiteLayout() {
  const { t } = useTranslation();
  const { lang } = useParams();
  const { pathname } = useLocation();
  const to = useTo();
  const menu = useRef(null);
  const valid = LANGS.includes(lang);

  // Before paint, so a language switch never flashes the previous language.
  useLayoutEffect(() => {
    if (!valid) return;
    if (i18n.language !== lang) i18n.changeLanguage(lang);
    document.documentElement.lang = lang;
  }, [lang, valid]);

  useEffect(() => {
    window.scrollTo(0, 0);
    menu.current?.close();
  }, [pathname]);

  if (!valid) return <Navigate to={`/fr${pathname}`} replace />;

  const links = (
    <>
      <NavLink to={to('/fleet')}>{t('nav.fleet')}</NavLink>
      <NavLink to={to('/contact')}>{t('nav.contact')}</NavLink>
    </>
  );

  return (
    <>
      <a className="skip" href="#main">
        {t('nav.skip')}
      </a>
      <header className={`site-header ${pathname.replace(/\/$/, '') === `/${lang}` ? 'site-header--home' : ''}`}>
        <div className="wrap site-header__in">
          <Link to={to()} aria-label={t('nav.home')} className="site-header__logo">
            <Logo />
          </Link>
          <nav className="site-nav" aria-label={t('nav.main')}>
            {links}
          </nav>
          <div className="site-header__prefs">
            <Prefs />
          </div>
          <Link className="btn btn--line btn--s site-header__cta" to={to('/fleet')}>
            {t('nav.book')}
          </Link>
          <button type="button" className="icon-btn menu-btn" aria-label={t('nav.menu')} onClick={() => menu.current.showModal()}>
            <Menu />
          </button>
        </div>
        <dialog ref={menu} className="menu" aria-label={t('nav.menu')}>
          <div className="menu__top">
            <Logo />
            <button type="button" className="icon-btn" aria-label={t('nav.close')} onClick={() => menu.current.close()}>
              <X />
            </button>
          </div>
          <nav className="menu__nav coverline" aria-label={t('nav.main')}>
            {links}
          </nav>
          <Prefs />
        </dialog>
      </header>

      <main id="main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="wrap">
          <div className="bento">
            <div className="cell site-footer__brand">
              <Logo size={44} />
              <p className="lede">{t('footer.tagline')}</p>
              <p className="muted">{t('footer.demo')}</p>
            </div>
            <div className="cell site-footer__col">
              <h2 className="label">{t('footer.nav')}</h2>
              <Link className="link" to={to('/fleet')}>
                {t('nav.fleet')}
              </Link>
              <Link className="link" to={to('/contact')}>
                {t('nav.contact')}
              </Link>
              <a className="link" href="/admin">
                {t('footer.admin')}
              </a>
            </div>
            <div className="cell site-footer__col">
              <h2 className="label">{t('footer.contact')}</h2>
              <a className="link" href={`mailto:${SITE.email}`}>
                {SITE.email}
              </a>
              <a className="link" href={`tel:${SITE.phoneHref}`}>
                {SITE.phone}
              </a>
              <span className="muted">{t('contact.hoursValue')}</span>
            </div>
            <div className="cell site-footer__col">
              <h2 className="label">{t('footer.prefs')}</h2>
              <Prefs />
            </div>
          </div>
          <p className="masthead site-footer__mast" aria-hidden="true">
            Cavale
          </p>
          <div className="site-footer__legal">
            <span>{t('footer.rights', { year: new Date().getFullYear() })}</span>
            <Credits />
          </div>
        </div>
      </footer>
    </>
  );
}
