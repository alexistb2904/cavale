import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Menu, Moon, Sun, X } from 'lucide-react';
import i18n, { LANGS } from '../i18n.js';
import { usePrefs } from '../lib/prefs.jsx';
import { SITE } from '../lib/site.js';
import Logo from './Logo.jsx';
import '../styles/site.css';
import '../styles/controls.css';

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

// Attribution for the photos, read from the seed manifest: author, licence and a link to every source page.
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
      <summary>{t('footer.credits')}</summary>
      <p>{t('footer.creditsIntro')}</p>
      <ul>
        {(cars || []).map((car) => {
          const { author, license } = car.images[0];
          return (
            <li key={car.slug}>
              {car.make} {car.model}: {author},{' '}
              {LICENSE_URLS[license] ? (
                <a href={LICENSE_URLS[license]} rel="license noreferrer">
                  {license}
                </a>
              ) : (
                license
              )}
              {' ('}
              {car.images.map((image, i) => (
                <a key={image.file} href={image.source} rel="noreferrer" aria-label={`${car.model}, ${t('vehicle.photo', { n: i + 1, total: car.images.length })}`}>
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
  const main = useRef(null);
  const firstPage = useRef(true);
  const valid = LANGS.includes(lang);

  // Before paint, so a language switch never flashes the previous language.
  useLayoutEffect(() => {
    if (!valid) return;
    if (i18n.language !== lang) i18n.changeLanguage(lang);
    document.documentElement.lang = lang;
  }, [lang, valid]);

  // Layout effect: the scroll reset lands inside the view transition, so the new page is captured from its top.
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
    menu.current?.close();
  }, [pathname]);

  // A page change moves keyboard and screen reader focus to the new content.
  useEffect(() => {
    if (firstPage.current) firstPage.current = false;
    else main.current?.focus({ preventScroll: true });
  }, [pathname]);

  if (!valid) return <Navigate to={`/fr${pathname}`} replace />;

  const links = (
    <>
      <NavLink to={to('/fleet')} viewTransition>
        {t('nav.fleet')}
      </NavLink>
      <NavLink to={to('/contact')} viewTransition>
        {t('nav.contact')}
      </NavLink>
    </>
  );

  return (
    <>
      <a className="skip" href="#main">
        {t('nav.skip')}
      </a>
      <header className="site-header">
        <div className="site-header__in glass">
          <Link to={to()} viewTransition aria-label={t('nav.home')} className="site-header__logo">
            <Logo size={32} />
          </Link>
          <nav className="site-nav" aria-label={t('nav.main')}>
            {links}
          </nav>
          <div className="site-header__end">
            <div className="site-header__prefs">
              <Prefs />
            </div>
            <Link className="btn btn--yellow btn--s site-header__cta" to={to('/fleet')} viewTransition>
              {t('nav.book')}
            </Link>
            <button type="button" className="icon-btn menu-btn" aria-label={t('nav.menu')} onClick={() => menu.current.showModal()}>
              <Menu />
            </button>
          </div>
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
          <Link className="btn btn--yellow" to={to('/fleet')} viewTransition>
            {t('nav.book')}
          </Link>
          <Prefs />
        </dialog>
      </header>

      <main id="main" ref={main} tabIndex={-1}>
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="wrap">
          <div className="site-footer__top">
            <div className="site-footer__brand">
              <Logo size={40} />
              <p className="lede">{t('footer.tagline')}</p>
            </div>
            <div className="site-footer__col">
              <h2 className="label">{t('footer.nav')}</h2>
              <Link to={to('/fleet')} viewTransition>
                {t('nav.fleet')}
              </Link>
              <Link to={to('/contact')} viewTransition>
                {t('nav.contact')}
              </Link>
              <a href="/admin">{t('footer.admin')}</a>
            </div>
            <div className="site-footer__col">
              <h2 className="label">{t('footer.contact')}</h2>
              <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
              <a href={`tel:${SITE.phoneHref}`}>{SITE.phone}</a>
              <span>{t('contact.hoursValue')}</span>
            </div>
            <div className="site-footer__col">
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
