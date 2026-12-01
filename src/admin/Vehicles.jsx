import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ExternalLink, Pencil, Plus, Star } from 'lucide-react';
import { api, useApi } from '../lib/api.js';
import { usePrefs } from '../lib/prefs.jsx';
import { issueNo } from '../lib/vehicle.js';
import { ConfirmDelete, LoadError, Page, Skeleton } from './ui.jsx';

export default function Vehicles() {
  const { t, i18n } = useTranslation('admin');
  const { money } = usePrefs();
  const { data, error, loading, reload } = useApi('/admin/vehicles');

  const add = (
    <Link className="btn btn--yellow btn--s" to="/admin/vehicles/new">
      <Plus aria-hidden="true" />
      {t('vehicles.add')}
    </Link>
  );

  let body;
  if (loading) body = <Skeleton rows={5} />;
  else if (error) body = <LoadError error={error} reload={reload} />;
  else if (data.length === 0)
    body = (
      <div className="cell adm-empty">
        <h2 className="adm-h2">{t('vehicles.emptyTitle')}</h2>
        <p className="prose">{t('vehicles.emptyText')}</p>
        {add}
      </div>
    );
  else
    body = (
      <div className="cell adm-tablecell">
        <table className="adm-table adm-table--vehicles">
          <thead>
            <tr>
              <th scope="col">{t('vehicles.col.vehicle')}</th>
              <th scope="col">{t('vehicles.col.year')}</th>
              <th scope="col" className="adm-num">
                {t('vehicles.col.day')}
              </th>
              <th scope="col" className="adm-num">
                {t('vehicles.col.week')}
              </th>
              <th scope="col">{t('vehicles.col.status')}</th>
              <th scope="col">
                <span className="sr-only">{t('common.actions')}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {data.map((v) => (
              <tr key={v.id}>
                <th scope="row">
                  <span className="adm-vehicle">
                    {v.images[0] ? <img src={v.images[0].url} alt="" width="72" height="48" loading="lazy" /> : <span className="adm-vehicle__nophoto" />}
                    <span>
                      <Link className="adm-vehicle__name" to={`/admin/vehicles/${v.id}`}>
                        {v.make} {v.model}
                      </Link>
                      <span className="muted adm-vehicle__meta">
                        {issueNo(v)}
                        {v.variant ? ` · ${v.variant}` : ''}
                        {v.images.length === 0 ? ` · ${t('vehicles.noPhoto')}` : ''}
                      </span>
                    </span>
                  </span>
                </th>
                <td data-label={t('vehicles.col.year')}>{v.year || <span className="muted">{t('common.none')}</span>}</td>
                <td data-label={t('vehicles.col.day')} className="adm-num">
                  {money(v.price_day)}
                </td>
                <td data-label={t('vehicles.col.week')} className="adm-num">
                  {money(v.price_week)}
                </td>
                <td data-label={t('vehicles.col.status')}>
                  <span className="adm-state">
                    <span className={`adm-dot adm-dot--${v.status}`} aria-hidden="true" />
                    {t(`vehicles.status.${v.status}`)}
                    {v.featured && (
                      <span className="adm-star" title={t('vehicles.featured')}>
                        <Star aria-hidden="true" />
                        <span className="sr-only">{t('vehicles.featured')}</span>
                      </span>
                    )}
                  </span>
                </td>
                <td className="adm-actions">
                  <Link className="adm-icon" to={`/admin/vehicles/${v.id}`} title={t('common.edit')} aria-label={`${t('common.edit')} ${v.make} ${v.model}`}>
                    <Pencil aria-hidden="true" />
                  </Link>
                  {v.status === 'published' && (
                    <a className="adm-icon" href={`/${i18n.language}/fleet/${v.slug}`} target="_blank" rel="noreferrer" title={t('vehicles.view')} aria-label={`${t('vehicles.view')} (${v.make} ${v.model})`}>
                      <ExternalLink aria-hidden="true" />
                    </a>
                  )}
                  <ConfirmDelete
                    label={`${t('common.delete')} ${v.make} ${v.model}`}
                    question={t('vehicles.confirmDelete')}
                    onConfirm={() => api(`/admin/vehicles/${v.id}`, { method: 'DELETE' }).then(reload)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );

  return (
    <Page title={t('nav.vehicles')} actions={data?.length > 0 && add}>
      {body}
    </Page>
  );
}
