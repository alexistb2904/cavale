import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { preferredLang } from './i18n.js';
import SiteLayout from './components/SiteLayout.jsx';
import Home from './pages/Home.jsx';
import Fleet from './pages/Fleet.jsx';
import Vehicle from './pages/Vehicle.jsx';
import Contact from './pages/Contact.jsx';
import NotFound from './pages/NotFound.jsx';

// The admin is a separate chunk, visitors never download it.
const AdminApp = lazy(() => import('./admin/AdminApp.jsx'));

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to={`/${preferredLang()}`} replace />} />
      <Route
        path="/admin/*"
        element={
          <Suspense fallback={null}>
            <AdminApp />
          </Suspense>
        }
      />
      <Route path="/:lang" element={<SiteLayout />}>
        <Route index element={<Home />} />
        <Route path="fleet" element={<Fleet />} />
        <Route path="fleet/:slug" element={<Vehicle />} />
        <Route path="contact" element={<Contact />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
