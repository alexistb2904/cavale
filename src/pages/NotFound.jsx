import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight } from 'lucide-react';
import { useTo } from '../components/SiteLayout.jsx';
import Seo from '../components/Seo.jsx';

export default function NotFound() {
  const { t } = useTranslation();
  const to = useTo();
  return (
    <div className="wrap page-state">
      <Seo title={t('seo.notFound.title')} noindex />
      <h1 className="coverline section__title">{t('notFound.title')}</h1>
      <p className="lede">{t('notFound.body')}</p>
      <Link className="btn btn--yellow" to={to('/fleet')} viewTransition>
        {t('notFound.cta')}
        <ArrowRight />
      </Link>
    </div>
  );
}
