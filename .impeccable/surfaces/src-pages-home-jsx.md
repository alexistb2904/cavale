---
version: 1
slug: "src-pages-home-jsx"
primary_target: "src/pages/Home.jsx"
related_targets: ["src/pages/Fleet.jsx","src/pages/Vehicle.jsx","src/pages/Contact.jsx"]
---

# Public site (home, fleet, vehicle, contact)

Mode: Persuade. Audience: Gen Z and young adults renting a premium car for a day, a weekend or a week, phone first. Job: pick a car, see the real price, send a booking or appointment request. Proof: manufacturer spec sheets, live price calculation, EUR or USD at the daily rate. Constraints: dark and light themes from system preference, gradients sparing, GSAP motion, FR and EN, no invented claims, no wording that calls the site a demo.

Admin screens are Operate mode and inherit this world's tokens with restraint.

Revised on 2026-12-01 after the user's second brief: the first build read as cartoonish (flat electric blue, flat yellow slabs, heavy condensed type, boxes everywhere). The world stays, its rendition moved to premium.

## Direction contract

THESIS: Every vehicle is the cover of an issue. On the home cover the car passes in front of the masthead. Refuses the category default of a centred headline over a car with a floating search bar on near-black with a neon accent.

OWN-WORLD: Night issue ground in blue-black #090b10, quiet cells #12151d with a hairline and 24px radius. The masthead alone stays flat bleu de France (#3360ff dark, #1f4bff light). Prices and main actions sit on a midnight field (navy gradient #17224c to #0c1330), with headlamp gold #f6c544 kept small: the action button and the key total. Ivory #ece7dc marks selected states. Glass (translucent, blurred, hairline) is for floating layers only: the navigation capsule, pickers, controls over photos, the phone booking shortcut. Day issue: paper #f3f3f1, white cells, the same navy field. One family, Archivo variable: expanded black masthead, a firm semi-condensed display at weight 700, regular width body, small tracked labels. Buttons are pills. Bento is used once per page at most (the proof section on the home), the rest is set on the ground with hairlines. Vehicle issue numbers (N°07) as ornament. Each vehicle page ends in a billing block: the full spec sheet set like film credits. Form states print in place as set text, no toasts. Booking advances band by band, each change of step unfolds. Selects and calendars are drawn by the site, in glass panels.

STORY: The visitor sees a car and a price in the first second, understands this is a rental agency with real numbers, sets dates in the glass bar, lands in the fleet, opens a car, plays with the calculator, books or asks for an appointment.

FIRST VIEWPORT: A glass navigation bar floats at the top, as wide as the content column, links in the exact centre. Masthead CAVALE in blue across the full width. A cut-out car overlaps the lower half of the masthead, centred. The issue number and car name sit bottom left, the daily and weekly price bottom right, both straight on the ground with no box. Under a hairline: the cover line on the left, three key figures on the right. At the foot: a glass booking bar with pick-up, return, body type and the gold button.

SIGNATURE INTERACTION: On load the viewport opens flooded in blue, the flood lifts, masthead letters rise, the car drives in from the right and settles, the texts rise in stagger, the bar lands. On scroll the car and masthead part at different speeds. Page changes use the View Transitions API: the page lifts away, the next one rises, the navigation holds still, a car photo morphs from its card to its gallery. Motion grammar: exponential ease-out, numbers roll when a price changes.

FORM: Car magazine cover, candidate 4 of 7 on the grounded list. seed:9f866bd9748ef59d

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
