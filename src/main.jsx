import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource-variable/archivo/wdth.css';
import './styles/tokens.css';
import './styles/base.css';
import './i18n.js';
import { PrefsProvider } from './lib/prefs.jsx';
import App from './App.jsx';

// The server prints head tags for crawlers. React owns them from here on.
document.querySelectorAll('head [data-seo], head > title').forEach((node) => node.remove());

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <PrefsProvider>
        <App />
      </PrefsProvider>
    </BrowserRouter>
  </StrictMode>,
);
