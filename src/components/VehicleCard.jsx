import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowUpRight } from 'lucide-react';
import { usePrefs } from '../lib/prefs.jsx';
import { issueNo, vehicleName } from '../lib/vehicle.js';
import { useTo } from './SiteLayout.jsx';

// One car as a magazine cover: photo, issue number, name, price.
// `total` ({ amount, days }) replaces the daily price when the visitor has picked dates.
export default function VehicleCard({ vehicle, total, search = '', className = '', eager = false, flipId }) {
  const { t } = useTranslation();
  const { money } = usePrefs();
  const to = useTo();
  const facts = [
    vehicle.seats && `${vehicle.seats} ${t('vehicle.seats').toLowerCase()}`,
    vehicle.gearbox && t(`enums.gearbox.${vehicle.gearbox}`),
    vehicle.range_km && `${vehicle.range_km} km`,
  ].filter(Boolean);

  return (
    <Link to={`${to(`/fleet/${vehicle.slug}`)}${search}`} viewTransition className={`vcard cell ${className}`} data-flip-id={flipId}>
      <div className="vcard__media">
        {vehicle.images[0] ? (
          <img
            src={vehicle.images[0].url}
            alt={[vehicleName(vehicle), vehicle.color_name && t(`colors.${vehicle.color_name}`, vehicle.color_name)].filter(Boolean).join(', ')}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            style={{ viewTransitionName: `cover-${vehicle.id}` }}
          />
        ) : (
          <span className="vcard__empty label">{t('vehicle.noPhoto')}</span>
        )}
        <span className="vcard__no figure">{issueNo(vehicle)}</span>
        <span className="vcard__go" aria-hidden="true">
          <ArrowUpRight />
        </span>
      </div>
      <div className="vcard__body">
        <h3 className="coverline vcard__name">{vehicleName(vehicle)}</h3>
        <p className="muted vcard__facts">
          {facts.map((fact) => (
            <span key={fact}>{fact}</span>
          ))}
        </p>
        <p className="vcard__price">
          <span className="figure">{money(total ? total.amount : vehicle.price_day)}</span>
          <span className="muted">{total ? t('common.days', { count: total.days }) : t('common.perDay')}</span>
        </p>
      </div>
    </Link>
  );
}
