import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Info } from 'lucide-react';
import { useApi } from '../lib/api.js';
import { LoadError, Page, Skeleton } from './ui.jsx';
import { dateTime } from './util.js';

export default function Mails() {
  const { t, i18n } = useTranslation('admin');
  const { data, error, reload } = useApi('/admin/mails');
  const [selected, setSelected] = useState(null);
  const mail = useApi(selected ? `/admin/mails/${selected}` : null);
  const preview = useRef(null);
  const shown = mail.data?.id === selected ? mail.data : null;

  // On a phone the preview sits under the list, so it is brought into view when a mail is picked.
  useEffect(() => {
    if (selected) preview.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [selected, shown]);

  let list;
  if (error) list = <LoadError error={error} reload={reload} />;
  else if (!data) list = <Skeleton rows={6} />;
  else if (data.length === 0)
    list = (
      <div className="cell adm-empty">
        <h2 className="adm-h2">{t('mails.emptyTitle')}</h2>
        <p className="prose">{t('mails.emptyText')}</p>
      </div>
    );
  else
    list = (
      <div className="cell adm-tablecell">
        <table className="adm-table adm-table--mails">
          <thead>
            <tr>
              <th scope="col">{t('mails.col.subject')}</th>
              <th scope="col">{t('mails.col.to')}</th>
              <th scope="col">{t('mails.col.date')}</th>
              <th scope="col">{t('mails.col.status')}</th>
            </tr>
          </thead>
          <tbody>
            {data.map((m) => (
              <tr key={m.id} data-selected={m.id === selected}>
                <th scope="row">
                  <button type="button" className="adm-rowbtn" aria-pressed={m.id === selected} onClick={() => setSelected(m.id)}>
                    {m.subject}
                  </button>
                </th>
                <td data-label={t('mails.col.to')} className="adm-break">
                  {m.to_email}
                </td>
                <td data-label={t('mails.col.date')} className="adm-nowrap">
                  <time dateTime={m.created_at}>{dateTime(m.created_at, i18n.language)}</time>
                </td>
                <td data-label={t('mails.col.status')}>
                  <span className="adm-state">
                    <span className={`adm-dot adm-dot--${m.status}`} aria-hidden="true" />
                    {t(`mails.status.${m.status}`, { defaultValue: m.status })}
                  </span>
                  {m.status === 'failed' && m.error && <span className="field-error adm-break">{m.error}</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );

  return (
    <Page title={t('nav.mails')}>
      {data?.some((m) => m.status === 'skipped') && (
        <p className="adm-callout">
          <Info aria-hidden="true" />
          {t('mails.skipped')}
        </p>
      )}
      <div className="adm-split">
        {list}
        {data?.length > 0 && (
          <section className="cell adm-preview" ref={preview} aria-labelledby="mail-preview" aria-live="polite">
            <h2 id="mail-preview" className="adm-h2">
              {shown ? shown.subject : t('mails.preview')}
            </h2>
            {!selected && <p className="muted">{t('mails.pick')}</p>}
            {selected && mail.error && <LoadError error={mail.error} reload={mail.reload} />}
            {selected && !shown && !mail.error && <Skeleton rows={4} />}
            {shown && (
              <>
                <p className="muted">{t('mails.sentTo', { to: shown.to_email, date: dateTime(shown.created_at, i18n.language) })}</p>
                {shown.status === 'failed' && (
                  <p className="field-error">
                    {t('mails.failed')} {shown.error}
                  </p>
                )}
                <iframe className="adm-mailframe" title={t('mails.frameTitle', { subject: shown.subject })} sandbox="" srcDoc={shown.html} />
              </>
            )}
          </section>
        )}
      </div>
    </Page>
  );
}
