# Cavale

Site de location de véhicules premium (projet de développement). Front Vite + React, back Express, base SQLite, mails par SMTP ou Resend, animations GSAP, français et anglais.

## Démarrer

Node 22.13 ou plus récent (le projet utilise `node:sqlite`, testé avec Node 24).

```bash
npm install
npm run seed     # crée les véhicules de démo (photos dans server/uploads/seed)
npm run dev      # API sur http://localhost:3001, site sur http://localhost:5173
```

Le premier lancement crée le compte admin à partir de `ADMIN_EMAIL` et `ADMIN_PASSWORD` dans `.env` (copiez `.env.example`). Sans mot de passe dans `.env`, un mot de passe aléatoire est affiché une fois dans la console.

Espace admin : http://localhost:5173/admin

## Production

```bash
npm run build    # compile le front dans dist/
npm start        # Express sert l'API, les photos et le front compilé sur le port 3001
```

En production, Express injecte dans le HTML les balises title, description, canonical, hreflang, Open Graph et JSON-LD propres à chaque URL (`server/seo.js`). Il sert aussi `/sitemap.xml` et `/robots.txt`. Pensez à régler `SITE_URL`, `RP_ID` et `ORIGIN` sur le vrai domaine, et `NODE_ENV=production` pour les cookies sécurisés.

## Variables d'environnement

| Variable | Rôle |
| --- | --- |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Compte admin créé au premier lancement |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Envoi par un serveur SMTP. Prioritaire sur Resend dès que `SMTP_HOST` est renseigné |
| `SMTP_SECURE` | Facultatif. `true` pour TLS direct, `false` pour STARTTLS. Par défaut : TLS direct sur le port 465, STARTTLS sinon |
| `RESEND_API_KEY` | Clé Resend, utilisée quand `SMTP_HOST` est vide |
| `MAIL_FROM` | Expéditeur. Par défaut l'adresse `SMTP_USER` en SMTP, ou `onboarding@resend.dev` avec Resend (Resend n'envoie alors qu'à l'adresse du compte) |
| `AGENCY_EMAIL` | Adresse qui reçoit les notifications de réservation, rendez-vous et contact |
| `SITE_URL` | URL publique, utilisée dans les mails, le sitemap et les liens canoniques |
| `RP_ID`, `ORIGIN` | Domaine et origines autorisées pour les passkeys |
| `PORT` | Port de l'API (3001 par défaut) |

### Envoyer les mails avec Gmail

1. Activez la validation en deux étapes sur le compte Google.
2. Créez un mot de passe d'application sur https://myaccount.google.com/apppasswords.
3. Dans `.env` : `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_USER=vous@gmail.com`, `SMTP_PASS=` le mot de passe d'application.
4. Redémarrez le serveur.

Sans `SMTP_HOST` ni `RESEND_API_KEY`, aucun mail ne part : les demandes sont enregistrées et les mails apparaissent "Non envoyé" dans l'admin.

## Ce que fait le site

- Accueil, flotte avec filtres (places, autonomie, boîte, énergie, carrosserie, budget), page véhicule (galerie, caractéristiques, calculateur, réservation, rendez-vous, fiche technique), contact.
- Prix par jour et par semaine stockés en euros. Affichage en euros ou en dollars au taux du jour (API Frankfurter, données BCE, mise en cache une heure côté serveur).
- Réservation : le serveur recalcule toujours le prix (`src/lib/pricing.js`, partagé avec le navigateur) et refuse les dates déjà prises. L'étape de paiement est un emplacement pour un prestataire de paiement : la carte est contrôlée dans le navigateur (format, clé de Luhn, date) et n'est jamais envoyée au serveur.
- Chaque demande envoie un mail au client et un mail à l'agence, et apparaît dans l'admin.
- Admin : connexion par mot de passe ou passkey, véhicules (création, modification, suppression, photos, pré-remplissage par l'API Fleet Catalog), demandes de contact, rendez-vous, locations, journal des mails.

## Structure

```
server/           API Express
  index.js        routes publiques, fichiers statiques, rendu SEO
  admin.js        routes admin (véhicules, photos, demandes, mails, proxy Fleet Catalog)
  auth.js         sessions, mot de passe (scrypt), passkeys (WebAuthn)
  mail.js         envoi Resend et gabarits de mails
  seo.js          balises par URL, sitemap
  seed.js         compte admin et véhicules de démo
  data/           base SQLite (ignorée par git)
  uploads/        photos envoyées depuis l'admin
src/              front React
  pages/          Home, Fleet, Vehicle, Contact
  components/     en-tête, galerie, panneau de réservation, cartes, select et calendrier personnalisés
  admin/          interface d'administration (chargée à part)
  lib/            client API, prix, dates, préférences (thème, devise)
  locales/        textes fr et en
  styles/         tokens (thèmes clair et sombre), styles par page
test/             tests du calcul de prix (npm test)
```

## Ajouter une langue

1. Copier `src/locales/fr.json` et `src/locales/admin.fr.json` vers le nouveau code de langue et traduire.
2. Déclarer la langue dans `src/i18n.js` (`LANGS` et `resources`) et dans `server/seo.js` (`LOCALES`, liens hreflang, sitemap).

## Données de démonstration

`npm run seed` crée 8 véhicules à partir de trois sources :

- `server/uploads/seed/manifest.json` et ses dossiers : les photos (une seule voiture réelle par annonce) avec leur source, leur auteur et leur licence.
- L'API Fleet Catalog : la fiche technique de chaque voiture, comme le fait la modale de l'admin.
- `server/seed-data.js` : prix, caution, descriptions en français et en anglais, équipements.

Le script peut être relancé, il ignore les véhicules déjà présents. Pour repartir de zéro, supprimez `server/data/cavale.db`.

### Photos et licence

Les 51 photos de démonstration viennent de Wikimedia Commons, toutes du même photographe (Damian B Oh), sous licence CC BY-SA 4.0. Cette licence impose de citer l'auteur et de garder la même licence pour les versions modifiées. Le site le fait dans "Crédits photo" en pied de page, qui lit le manifeste. Les fichiers `cutout.webp` sont des détourages de ces photos et restent sous la même licence.

### Image détourée de la une

La couverture de l'accueil affiche la première voiture "à la une" qui possède une image détourée (PNG ou WebP transparent). Elle s'ajoute dans l'admin, sur la fiche du véhicule. Sans image détourée, l'accueil montre la première photo dans un cadre.

## À remplacer avant une mise en ligne réelle

- Coordonnées de démonstration dans `src/lib/site.js`.
- Photos de démonstration (`server/uploads/seed`), descriptions et prix dans `server/seed-data.js`.
- L'étape de paiement dans `src/components/BookingPanel.jsx` (fonction `pay`), à brancher sur un vrai prestataire.
- L'image de partage `public/og.png`.
