import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import fr from './locales/fr.json';
import en from './locales/en.json';
import adminFr from './locales/admin.fr.json';
import adminEn from './locales/admin.en.json';

export const LANGS = ['fr', 'en'];

// The URL decides first (/fr/..., /en/...), then the browser language.
export function preferredLang() {
  const fromPath = window.location.pathname.split('/')[1];
  if (LANGS.includes(fromPath)) return fromPath;
  return navigator.language?.startsWith('fr') ? 'fr' : LANGS.includes(navigator.language?.slice(0, 2)) ? navigator.language.slice(0, 2) : 'fr';
}

i18n.use(initReactI18next).init({
  resources: {
    fr: { translation: fr, admin: adminFr },
    en: { translation: en, admin: adminEn },
  },
  lng: preferredLang(),
  fallbackLng: 'fr',
  interpolation: { escapeValue: false },
});

export default i18n;
