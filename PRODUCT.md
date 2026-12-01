# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Chosen by the user: Vite + React (front), Express (back), SQLite (database), GSAP (animation), i18n in French and English, mail through an SMTP server (Gmail for example) or Resend, vehicle photos stored on the server disk. Admin login by email + password and by passkey (WebAuthn).

## Users

- Visitors: Gen Z and young adults who want to rent a premium vehicle for a day, a weekend or a week. They browse on a phone first, compare a few cars, and expect a clear price before they talk to anyone.
- Admins: agency staff who add, edit and delete vehicles, and follow contact requests, appointments, rentals and sent mails.

## Product Purpose

Cavale is the website of a premium vehicle rental agency (name proposed by Claude at the user's request, the user may rename it). Visitors discover the fleet, filter it, read a full spec sheet per vehicle, estimate a price, then book an appointment or reserve the vehicle. Success: a visitor sends a booking or appointment request, and the agency receives it by mail and in the admin.

This is a development project. Payment is a placeholder. Mail sending is real.

## Positioning

Every vehicle page carries a real manufacturer spec sheet (pulled from the Fleet Catalog API when the admin creates the vehicle) and a live price calculation by day and by week, in EUR or USD at the current exchange rate.

## Operating Context

- Admin creates a vehicle by picking make, model, year and variant in a modal. The Fleet Catalog API (https://fleetcatalog.disturbingbyte.pt/v1) pre-fills the characteristics. The admin then sets prices, description, features and uploads photos.
- Public search filters: seats, range, gearbox (manual or automatic), price, fuel, body type.
- Booking request and appointment request both send a mail through Resend and are logged in the admin.

## Capabilities and Constraints

- Public pages: home, fleet search, vehicle detail (photo swiper, specs, description, features, price calculator, booking and appointment forms), contact.
- Admin: login (email + password, passkey), dashboard, vehicles CRUD with image upload, contact requests, appointments, rentals, mail log.
- Prices per day and per week, stored in EUR. USD shown through a free real-time exchange rate API.
- Dark theme by default feel, light theme available, following the user's system preference.
- French and English from day one, more languages later.
- SEO compatible: per-page meta, structured data, sitemap, hreflang.
- Payment is a placeholder only.

## Brand Commitments

- Name: Cavale (proposed, not yet confirmed by the user).
- Bento-style layout, premium feel, Gen Z audience, premium animations with GSAP.
- Gradients used sparingly.
- Second brief from the user (2026-12-01): premium over cartoonish. Glass on floating layers, starting with a navigation bar that does not span the full width. A richer palette than three flat tints. Bento used with restraint, not on every block.
- No wording anywhere on the site that says it is a demo, fictitious or fake.
- Selects and date pickers are drawn by the site, never the browser defaults.
- Page changes use the View Transitions API.
- No cut-out car above the photo gallery on vehicle pages. The cut-out belongs to the home cover only.
- Must look professional, never amateur. A wow effect on first load.
- Text rule from the user: no semicolon and no em dash in user-facing text or code comments.
- Reference boards supplied by the user: dark automotive sites with one strong accent color, large display type overlapping the car, bento cards.

## Evidence on Hand

- No real fleet, customers, reviews or figures exist. Demo vehicles are synthetic listings with royalty-free photos (one single vehicle per listing, several angles and interior).
- No testimonials, customer counts or ratings may be invented as fact.

## Product Principles

1. The car is the hero. Interface recedes behind the vehicle and its numbers.
2. Price is never hidden. The estimate updates as the visitor changes dates.
3. Real specs over adjectives.
4. Admin work is fast: a vehicle goes online in a couple of minutes thanks to the pre-fill.
