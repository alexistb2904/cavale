import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from './api.js';

const PrefsContext = createContext(null);
export const usePrefs = () => useContext(PrefsContext);

const read = (key) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key, value) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    // private mode: the choice lasts for this page only
  }
};

const systemTheme = () => (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');

// Theme, currency and the live euro to dollar rate, shared by the site and the admin.
export function PrefsProvider({ children }) {
  const { i18n } = useTranslation();
  const [theme, setThemeState] = useState(() => document.documentElement.dataset.theme || systemTheme());
  const [currency, setCurrencyState] = useState(() => (read('cavale-currency') === 'USD' ? 'USD' : 'EUR'));
  const [rate, setRate] = useState({ USD: 1.08, date: null });

  useEffect(() => {
    api('/rates').then(setRate, () => {});
  }, []);

  // Follow the system until the visitor picks a theme by hand.
  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: light)');
    const onChange = () => !document.documentElement.dataset.theme && setThemeState(systemTheme());
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const setTheme = useCallback((next) => {
    document.documentElement.dataset.theme = next;
    write('cavale-theme', next);
    setThemeState(next);
  }, []);

  const setCurrency = useCallback((next) => {
    write('cavale-currency', next);
    setCurrencyState(next);
  }, []);

  const value = useMemo(() => {
    const locale = i18n.language === 'en' ? (currency === 'USD' ? 'en-US' : 'en-GB') : 'fr-FR';
    const format = new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 });
    const number = new Intl.NumberFormat(i18n.language === 'en' ? 'en-GB' : 'fr-FR');
    return {
      theme,
      setTheme,
      currency,
      setCurrency,
      rate,
      // Amounts are stored in euros and converted for display only.
      money: (euros) => format.format(currency === 'USD' ? euros * rate.USD : euros),
      number: (n, options) => (options ? new Intl.NumberFormat(i18n.language === 'en' ? 'en-GB' : 'fr-FR', options).format(n) : number.format(n)),
    };
  }, [theme, currency, rate, i18n.language, setTheme, setCurrency]);

  return <PrefsContext.Provider value={value}>{children}</PrefsContext.Provider>;
}
