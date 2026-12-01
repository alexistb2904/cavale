---
version: 1
slug: "src-pages-home-jsx"
primary_target: "src/pages/Home.jsx"
related_targets: ["src/pages/Fleet.jsx","src/pages/Vehicle.jsx","src/pages/Contact.jsx"]
---

# Public site (home, fleet, vehicle, contact)

Mode: Persuade. Audience: Gen Z and young adults renting a premium car for a day, a weekend or a week, phone first. Job: pick a car, see the real price, send a booking or appointment request. Proof: manufacturer spec sheets, live price calculation, live EUR/USD rate. Constraints: bento layout, dark and light themes from system preference, gradients sparing, GSAP motion, FR and EN, no invented claims.

Admin screens are Operate mode and inherit this world's tokens with restraint.

## Direction contract

THESIS: Every vehicle is the cover of an issue. The car passes in front of the masthead. Refuses the category default of a centred headline over a car with a floating search bar on near-black with a neon accent.

OWN-WORLD: Night issue ground in matte ink #0E0F12, cells #191B21 at 22px radius. Masthead and display fields in bleu de France (#3360FF dark, #1F4BFF light). One inverted plate per screen in headlamp yellow #FFD100 with ink text, reserved for price and primary action. Day issue: cool paper #F4F5F7 with white cells. One family, Archivo variable: expanded black masthead, condensed bold cover lines, regular width body, small tracked condensed labels. Vehicle issue numbers (N°07) as ornament. Each vehicle page ends in a dense billing block: the full spec sheet set like film credits. Form states print in place as set text, no toasts. Booking advances band by band, only the current step inked.

STORY: The visitor sees a car and a price in the first second, understands this is a rental agency with real numbers, sets dates in the yellow bar, lands in the fleet, opens a cover, plays with the calculator, books or asks for an appointment.

FIRST VIEWPORT: Masthead CAVALE in blue across the full width at about 22vw. A cut-out car overlaps the lower half of the masthead, centred. Bento cells around it as cover lines: issue number (left), price per day (right), three key figures (bottom left), one condensed cover line (bottom right). Full-width yellow booking bar at the foot: pick-up, return, type, and the ink button "Voir les voitures". Header above: mark, nav, language, currency, theme.

SIGNATURE INTERACTION: On load the viewport opens flooded in blue, the flood lifts, masthead letters rise, the car drives in from the right and settles, cover lines land in stagger, the yellow bar wipes in. On scroll the car and masthead part at different speeds. Motion grammar: exponential ease-out, hard cuts for state changes, numbers roll when a price changes.

FORM: Car magazine cover, candidate 4 of 7 on the grounded list. seed:9f866bd9748ef59d

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
