import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { api, useApi } from '../lib/api.js';
import { usePrefs } from '../lib/prefs.jsx';
import { ConfirmDelete, LoadError, Page, Skeleton, StatusDot } from './ui.jsx';
import { dateTime, day, errorText } from './util.js';

const TYPES = ['contact', 'appointment', 'booking'];
const STATUSES = ['new', 'confirmed', 'done', 'cancelled'];

export default function Requests() {
  const { t, i18n } = useTranslation(['admin', 'translation']);
  const { money } = usePrefs();
  const [params] = useSearchParams();
  const type = TYPES.includes(params.get('type')) ? params.get('type') : 'contact';
  const { data, error, reload } = useApi('/admin/requests');
  const [failed, setFailed] = useState(null);

  const setStatus = async (request, status) => {
    setFailed(null);
    try {
      await api(`/admin/requests/${request.id}`, { method: 'PATCH', body: { status } });
    } catch (err) {
      setFailed({ id: request.id, text: errorText(t, err) });
    }
    reload();
  };

  const rows = data?.filter((r) => r.type === type);

  let body;
  if (error) body = <LoadError error={error} reload={reload} />;
  else if (!data) body = <Skeleton rows={5} />;
  else if (rows.length === 0)
    body = (
      <div className="cell adm-empty">
        <h2 className="adm-h2">{t(`requests.empty.${type}.title`)}</h2>
        <p className="prose">{t(`requests.empty.${type}.text`)}</p>
      </div>
    );
  else
    body = (
      <div className="cell adm-tablecell">
        <table className="adm-table adm-table--requests">
          <thead>
            <tr>
              <th scope="col">{t('requests.col.received')}</th>
              <th scope="col">{t('requests.col.client')}</th>
              <th scope="col">{t('requests.col.vehicle')}</th>
              <th scope="col">{t(`requests.col.detail.${type}`)}</th>
              <th scope="col">{t('requests.col.status')}</th>
              <th scope="col">
                <span className="sr-only">{t('common.actions')}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td data-label={t('requests.col.received')} className="adm-nowrap">
                  <time dateTime={r.created_at}>{dateTime(r.created_at, i18n.language)}</time>
                </td>
                <th scope="row" data-label={t('requests.col.client')}>
                  <span className="adm-client">
                    <span>{r.name}</span>
                    <a className="link" href={`mailto:${r.email}`}>
                      {r.email}
                    </a>
                    {r.phone && (
                      <a className="link" href={`tel:${r.phone.replace(/[^\d+]/g, '')}`}>
                        {r.phone}
                      </a>
                    )}
                  </span>
                </th>
                <td data-label={t('requests.col.vehicle')}>{r.vehicle_label || <span className="muted">{t('common.none')}</span>}</td>
                <td data-label={t(`requests.col.detail.${type}`)} className="adm-detail">
                  {type === 'booking' && (
                    <>
                      <p>
                        {t('requests.range', { from: day(r.start_date, i18n.language), to: day(r.end_date, i18n.language) })}
                      </p>
                      {r.quote && (
                        <>
                          <p>
                            <strong>{money(r.quote.total)}</strong> {t('requests.days', { count: r.quote.days })}
                          </p>
                          {r.quote.extras?.length > 0 && (
                            <p className="muted">
                              {t('requests.extras')} {r.quote.extras.map((line) => `${t(`extras.${line.key}`, { ns: 'translation', defaultValue: line.key })} (${money(line.amount)})`).join(', ')}
                            </p>
                          )}
                        </>
                      )}
                    </>
                  )}
                  {type === 'appointment' && (
                    <p>
                      <strong>{dateTime(r.appointment_at, i18n.language)}</strong>
                    </p>
                  )}
                  {r.message ? <p className="adm-message">{r.message}</p> : type === 'contact' && <span className="muted">{t('common.none')}</span>}
                </td>
                <td data-label={t('requests.col.status')}>
                  <span className="adm-status">
                    <StatusDot status={r.status} />
                    <select className="input" value={r.status} aria-label={t('requests.statusOf', { name: r.name })} onChange={(e) => setStatus(r, e.target.value)}>
                      {STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {t(`requests.status.${status}`)}
                        </option>
                      ))}
                    </select>
                  </span>
                  {failed?.id === r.id && (
                    <span className="field-error" role="alert">
                      {failed.text}
                    </span>
                  )}
                </td>
                <td className="adm-actions">
                  <ConfirmDelete
                    label={t('requests.delete', { name: r.name })}
                    question={t('requests.confirmDelete')}
                    onConfirm={() => api(`/admin/requests/${r.id}`, { method: 'DELETE' }).then(reload)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );

  return (
    <Page title={t('nav.requests')}>
      <nav className="adm-tabs" aria-label={t('requests.tabs')}>
        {TYPES.map((key) => (
          <Link key={key} to={`?type=${key}`} replace aria-current={key === type ? 'page' : undefined}>
            {t(`requests.tab.${key}`)}
            {data && <span className="adm-tabs__count">{data.filter((r) => r.type === key).length}</span>}
          </Link>
        ))}
      </nav>
      {body}
    </Page>
  );
}
