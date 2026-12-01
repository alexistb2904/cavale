import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Plus } from 'lucide-react';
import { useApi } from '../lib/api.js';
import { usePrefs } from '../lib/prefs.jsx';
import { LoadError, Page, Skeleton, StatusDot } from './ui.jsx';
import { dateTime } from './util.js';

export default function Dashboard() {
  const { t, i18n } = useTranslation('admin');
  const { money, number } = usePrefs();
  const { data: s, error, loading, reload } = useApi('/admin/stats');

  if (loading) return <Page title={t('nav.dashboard')}><Skeleton rows={6} /></Page>;
  if (error) return <Page title={t('nav.dashboard')}><LoadError error={error} reload={reload} /></Page>;

  return (
    <Page title={t('nav.dashboard')}>
      <div className="bento adm-dash">
        <section className="plate adm-dash__new" aria-labelledby="dash-new">
          <p className="figure adm-figure adm-figure--xl">{number(s.newRequests)}</p>
          <h2 id="dash-new" className="adm-h2">
            {t('dashboard.newRequests', { count: s.newRequests })}
          </h2>
          <p>{s.newRequests ? t('dashboard.newHint') : t('dashboard.newNone')}</p>
          <Link className="btn btn--ink btn--s" to="/admin/requests">
            {t('dashboard.openRequests')}
            <ArrowRight aria-hidden="true" />
          </Link>
        </section>

        <section className="cell adm-dash__revenue" aria-labelledby="dash-revenue">
          <p className="figure adm-figure adm-figure--l">{money(s.revenue)}</p>
          <h2 id="dash-revenue" className="adm-h2">
            {t('dashboard.revenue')}
          </h2>
          <p className="muted">{t('dashboard.revenueHint', { count: s.bookings })}</p>
        </section>

        <section className="cell adm-dash__fleet" aria-labelledby="dash-fleet">
          <p className="figure adm-figure adm-figure--l">
            {number(s.published)}
            <span className="muted"> / {number(s.vehicles)}</span>
          </p>
          <h2 id="dash-fleet" className="adm-h2">
            {t('dashboard.online')}
          </h2>
          <Link className="link" to="/admin/vehicles/new">
            <Plus aria-hidden="true" className="adm-inline-icon" />
            {t('vehicles.add')}
          </Link>
        </section>

        <section className="cell adm-dash__counts" aria-labelledby="dash-counts">
          <h2 id="dash-counts" className="adm-h2">
            {t('dashboard.activity')}
          </h2>
          <dl className="adm-counts">
            <div>
              <dt>
                <Link className="link" to="/admin/requests?type=booking">
                  {t('dashboard.bookings')}
                </Link>
              </dt>
              <dd>{number(s.bookings)}</dd>
            </div>
            <div>
              <dt>
                <Link className="link" to="/admin/requests?type=appointment">
                  {t('dashboard.appointments')}
                </Link>
              </dt>
              <dd>{number(s.appointments)}</dd>
            </div>
            <div>
              <dt>
                <Link className="link" to="/admin/mails">
                  {t('dashboard.mails')}
                </Link>
              </dt>
              <dd>{number(s.mails)}</dd>
            </div>
            <div>
              <dt>{t('dashboard.mailsFailed')}</dt>
              <dd className={s.mailsFailed ? 'adm-bad' : undefined}>{number(s.mailsFailed)}</dd>
            </div>
          </dl>
        </section>

        <section className="cell adm-dash__latest" aria-labelledby="dash-latest">
          <h2 id="dash-latest" className="adm-h2">
            {t('dashboard.latest')}
          </h2>
          {s.latest.length === 0 ? (
            <p className="muted">{t('dashboard.latestEmpty')}</p>
          ) : (
            <ul className="adm-latest">
              {s.latest.map((r) => (
                <li key={r.id}>
                  <Link to={`/admin/requests?type=${r.type}`}>
                    <span className="adm-latest__name">{r.name}</span>
                    <span className="muted">
                      {t(`requests.kind.${r.type}`)}
                      {r.vehicle_label ? `, ${r.vehicle_label}` : ''}
                    </span>
                    <span className="adm-latest__status">
                      <StatusDot status={r.status} />
                      {t(`requests.status.${r.status}`)}
                    </span>
                    <time className="muted" dateTime={r.created_at}>
                      {dateTime(r.created_at, i18n.language)}
                    </time>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </Page>
  );
}
