import { useParams } from 'react-router-dom';

// Head tags for the current page. React 19 hoists them into <head>.
// The Express server prints the same tags for crawlers (server/seo.js).
export default function Seo({ title, description, path = '', noindex = false }) {
  const { lang } = useParams();
  const url = (code) => `${window.location.origin}/${code}${path}`;
  return (
    <>
      <title>{title}</title>
      {description && <meta name="description" content={description} />}
      {noindex ? (
        <meta name="robots" content="noindex" />
      ) : (
        <>
          <link rel="canonical" href={url(lang)} />
          <link rel="alternate" hrefLang="fr" href={url('fr')} />
          <link rel="alternate" hrefLang="en" href={url('en')} />
        </>
      )}
    </>
  );
}
