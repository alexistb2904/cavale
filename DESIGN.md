---
name: Cavale
description: Premium car rental set as a car magazine. Every vehicle is the cover of an issue.
colors:
  ground: "#0e0f12"
  cell: "#191b21"
  cell-raised: "#23262e"
  ink: "#f4f5f7"
  muted: "#a3a9b8"
  line: "#2e313a"
  blue: "#3360ff"
  on-blue: "#ffffff"
  yellow: "#ffd100"
  on-yellow: "#0e0f12"
  danger: "#ff6b5e"
  ok: "#4fd08a"
  ground-day: "#f4f5f7"
  cell-day: "#ffffff"
  cell-raised-day: "#e9ebf0"
  ink-day: "#0e0f12"
  muted-day: "#555b6b"
  line-day: "#d5d8df"
  blue-day: "#1f4bff"
  danger-day: "#c4281c"
  ok-day: "#0f7a43"
typography:
  masthead:
    fontFamily: "'Archivo Variable', 'Archivo', system-ui, sans-serif"
    fontSize: "18.3cqi"
    fontWeight: 900
    lineHeight: 0.8
    letterSpacing: "-0.04em"
    fontVariation: "'wdth' 125"
  coverline:
    fontFamily: "'Archivo Variable', 'Archivo', system-ui, sans-serif"
    fontSize: "clamp(2.9rem, 1.6rem + 6vw, 6rem)"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-0.005em"
    fontVariation: "'wdth' 62"
  title:
    fontFamily: "'Archivo Variable', 'Archivo', system-ui, sans-serif"
    fontSize: "clamp(1.6rem, 1.3rem + 1.4vw, 2.5rem)"
    fontWeight: 800
    lineHeight: 0.98
    letterSpacing: "-0.005em"
    fontVariation: "'wdth' 62"
  figure:
    fontFamily: "'Archivo Variable', 'Archivo', system-ui, sans-serif"
    fontSize: "clamp(2.2rem, 1.5rem + 3.2vw, 4.25rem)"
    fontWeight: 800
    lineHeight: 0.95
    fontFeature: "'tnum'"
    fontVariation: "'wdth' 62"
  printed:
    fontFamily: "'Archivo Variable', 'Archivo', system-ui, sans-serif"
    fontSize: "clamp(1.6rem, 1.3rem + 1.4vw, 2.5rem)"
    fontWeight: 800
    lineHeight: 1
    fontVariation: "'wdth' 62"
  lede:
    fontFamily: "'Archivo Variable', 'Archivo', system-ui, sans-serif"
    fontSize: "clamp(1.2rem, 1.1rem + 0.5vw, 1.5rem)"
    fontWeight: 400
    lineHeight: 1.4
  body:
    fontFamily: "'Archivo Variable', 'Archivo', system-ui, sans-serif"
    fontSize: "clamp(0.97rem, 0.94rem + 0.14vw, 1.06rem)"
    fontWeight: 400
    lineHeight: 1.55
    fontFeature: "'tnum'"
  button:
    fontFamily: "'Archivo Variable', 'Archivo', system-ui, sans-serif"
    fontSize: "clamp(1.2rem, 1.1rem + 0.5vw, 1.5rem)"
    fontWeight: 800
    lineHeight: 1
    fontVariation: "'wdth' 75"
  label:
    fontFamily: "'Archivo Variable', 'Archivo', system-ui, sans-serif"
    fontSize: "clamp(0.78rem, 0.76rem + 0.1vw, 0.84rem)"
    fontWeight: 600
    letterSpacing: "0.12em"
    fontVariation: "'wdth' 75"
rounded:
  radius: "22px"
  radius-s: "12px"
  control: "14px"
  control-s: "10px"
  tag: "8px"
  pill: "999px"
spacing:
  gap: "14px"
  gutter: "clamp(16px, 2.8vw, 40px)"
  cell: "clamp(18px, 2vw, 28px)"
  section: "clamp(72px, 10vw, 150px)"
components:
  cell:
    backgroundColor: "{colors.cell}"
    textColor: "{colors.ink}"
    rounded: "{rounded.radius}"
    padding: "{spacing.cell}"
  plate:
    backgroundColor: "{colors.yellow}"
    textColor: "{colors.on-yellow}"
    rounded: "{rounded.radius}"
  blue-field:
    backgroundColor: "{colors.blue}"
    textColor: "{colors.on-blue}"
    rounded: "{rounded.radius}"
  button-ink:
    backgroundColor: "{colors.on-yellow}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "0 1.5em"
    height: "52px"
  button-yellow:
    backgroundColor: "{colors.yellow}"
    textColor: "{colors.on-yellow}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "0 1.5em"
    height: "52px"
  button-blue:
    backgroundColor: "{colors.blue}"
    textColor: "{colors.on-blue}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "0 1.5em"
    height: "52px"
  button-line:
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "0 1.5em"
    height: "52px"
  button-small:
    rounded: "{rounded.control-s}"
    padding: "0 1em"
    height: "40px"
  input:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    rounded: "{rounded.radius-s}"
    padding: "12px 16px"
    height: "52px"
  chip:
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "40px"
  chip-on:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
    rounded: "{rounded.pill}"
  segmented-on:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground}"
    rounded: "{rounded.pill}"
    height: "34px"
  icon-button:
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    size: "44px"
  vehicle-card:
    backgroundColor: "{colors.cell}"
    textColor: "{colors.ink}"
    rounded: "{rounded.radius}"
    padding: "10px 10px 18px"
  vehicle-card-hover:
    backgroundColor: "{colors.cell-raised}"
  issue-tag:
    backgroundColor: "{colors.cell}"
    textColor: "{colors.ink}"
    typography: "{typography.figure}"
    rounded: "{rounded.tag}"
    padding: "7px 10px 5px"
---

# Design System: Cavale

## Overview

**Creative North Star: "Le Numéro"**

Cavale is laid out like a car magazine. Every vehicle is the cover of an issue: its make is the masthead, set in expanded black capitals across the full width, and the car passes in front of the letters. Around it, bento cells carry the cover lines: the issue number (N°07), the price per day, three key figures and one condensed sentence. A yellow plate at the foot of the cover holds the booking bar. The vehicle page closes on its spec sheet, set centred like the billing block of a film poster.

The site ships two issues from one set of tokens. The night issue is the default: matte ink ground with slightly lighter cells. The day issue is cool paper with white cells. Both follow the system preference and can be forced with `data-theme`. Surfaces are solid colour in both. The build ships no gradient, no blur and no glass.

Motion is exponential ease-out throughout (`cubic-bezier(0.16, 1, 0.3, 1)` in CSS, `expo.out` in GSAP). On the first visit the home opens flooded in blue, the flood lifts, the masthead letters rise, the car drives in from the right, the cells land in stagger and the yellow bar wipes in from the left. On scroll the car and the masthead part at different speeds. State changes cut in 0.2s. Prices and totals roll to their new value in 0.7s. Every animation is skipped under `prefers-reduced-motion`.

The admin is an Operate surface. It uses the same tokens and type voices on a fixed rem scale, denser and quieter: no hover lift, no entrance animation, 44px controls.

**Key Characteristics:**

- The make as masthead, the car in front of it.
- One yellow plate per screen, for the price and the primary action.
- Blue for mastheads, page titles and large fields.
- One family, Archivo variable, voiced by width.
- Bento cells at 22px radius on a 12 column grid with a 14px gap.
- Issue numbers (N°07) as ornament on every vehicle.
- Form outcomes printed in place as set text.

## Colors

Three roles on a neutral ground: ink for reading, blue for the masthead, yellow for the money.

### Primary
- **Bleu de France** (`blue`, `blue-day`): the masthead, the page titles (fleet, contact, spec sheet), the issue number on the vehicle page, large fields (the intro flood, the exchange rate cell, the contact mail card, the step band being read) and the blue button. It also draws the thin 2px rules of the system: the nav underline, link underlines, the caret, checkboxes and range sliders, equipment icons. The day issue uses a deeper value so it holds on paper.

### Secondary
- **Headlamp Yellow** (`yellow`, with `on-yellow` text): the plate. It carries the booking bar, the running total and the closing call on the home. It is the same value in both issues.

### Neutral
- **Matte Ink** (`ground`): page background of the night issue, and the inside of inputs.
- **Cell** (`cell`): bento cells, vehicle cards, issue tags.
- **Raised Cell** (`cell-raised`): hover state of a card or a cell, admin callouts, the marquee of makes.
- **Paper Ink** (`ink`): text. Also the fill of a selected chip or segment, with `ground` text.
- **Muted** (`muted`): labels, captions, placeholders, inactive steps.
- **Line** (`line`): 2px outlines of inputs, chips and line buttons, 1px dividers inside cells.
- **Constant Ink** (`on-yellow`): the one dark that never flips with the theme. It sets text on yellow, fills the ink button and tints the admin dialog backdrop.
- **Danger** and **Ok** (`danger`, `ok`): invalid fields and error text, the saving line of the estimate, admin status. Never a surface on the public site.
- **Day issue**: every neutral has a `-day` value. Cool paper ground, white cells, ink text.

### Named Rules
**The One Plate Rule.** One yellow plate per screen, reserved for the price and the primary action. On a plate everything is constant ink: text, dividers, the ink button, the focus ring. A screen with no plate in view may carry a single yellow button as its primary action instead (contact submit, visit request, empty fleet reset). When a plate is present, the next action down is blue or a line button.

**The Blue Is Display Rule.** Blue text is always display size: mastheads, page titles, the issue number, the open menu's current page. Running text is never blue. At reading sizes blue appears only as a 2px rule, as a small icon tint or as a field behind white text.

**The Ring Flips Rule.** The focus ring is 3px, offset 3px. It is yellow in the night issue and blue in the day issue. On a yellow plate it turns to constant ink, on a blue field it turns white.

## Typography

**Display Font:** Archivo Variable (with Archivo, system-ui, sans-serif)
**Body Font:** Archivo Variable, same family at regular width
**Label/Mono Font:** none. Labels are Archivo at 75% width. Figures use tabular numerals site wide.

**Character:** One family carries the whole magazine by changing width. Expanded and black for the masthead, condensed and bold for cover lines and figures, regular for reading.

### Hierarchy
- **Masthead** (900, 125% width, 18.3cqi, line-height 0.8, -0.04em, uppercase, blue): the word CAVALE on the home and in the footer, the make on a vehicle page. Decorative, hidden from assistive tech, the real h1 lives in a cell.
- **Cover line** (800, 62% width, line-height 0.98): section titles at `step-4`, page titles up to 8.5rem, step titles at `step-3`. Balanced wrapping.
- **Title** (cover line voice at `step-2`): vehicle names on cards, cell headings.
- **Figure** (800, 62% width, line-height 0.95, tabular): prices, totals, key specs, issue numbers. From `step-1` in a list to `step-4` for the home total.
- **Lede** (400, `step-1`, line-height 1.4, max 46ch): one sentence under a cover line.
- **Body** (400, `step-0`, line-height 1.55, max 68ch for prose).
- **Button** (800, 75% width, `step-1`, line-height 1): buttons and the values in the booking bar.
- **Label** (600, 75% width, `step--1`, 0.12em, uppercase, muted): captions a figure or names a field (PAR JOUR, PUISSANCE, DÉPART).
- **Printed** (800, 62% width, `step-2`, line-height 1): the outcome of a form, an error or an empty state, set where the content would be.

### Named Rules
**The One Family Rule.** Archivo variable only, voiced by width: 125% for the masthead and the logo word, 100% for reading, condensed for everything loud or small (62% for cover lines, figures and the billing block, 75% for labels, buttons and controls). No second family, no italic.

**The Fitted Masthead Rule.** The masthead is sized in container inline units from the length of the word, never in fixed pixels. The home word is 18.3cqi. A make is `min(18.3cqi, 106cqi / characters)`, so LOTUS and LAMBORGHINI both hold on one line. The closing sentence of the home is fitted the same way in the condensed voice (`205cqi / characters`), so every language holds on one line.

**The Caption Rule.** A label captions a value or names a field. Section titles stand alone with no small line above them.

## Layout

Content sits in a wrap of `min(100% - 2 × gutter, 1480px)`. Inside it, a 12 column bento grid with a 14px gap. A cell is the unit: 22px radius, padding `clamp(18px, 2vw, 28px)`. Sections are separated by `clamp(72px, 10vw, 150px)`. The header is sticky, 68px, solid ground.

The home cover is a container: masthead and car are sized in cqi so the composition scales as one piece. The issue cell sits bottom left of the stage, the price cell bottom right, then a row of key figures (5 columns) and the cover line (7 columns), then the full width yellow bar.

The vehicle page is two columns (`1.55fr` and a side column of at least 340px). The fleet page is a sticky filter column (260 to 320px) beside an auto-fill grid of cards (300px minimum).

Responsive behaviour:

- Under 760px the home cover stacks. The car becomes wider than the screen (128%) and bleeds past both edges, the masthead stays readable above the roof. The cover line and the booking bar move ahead of the key figures.
- Under 860px the nav, preferences and header button fold into a full screen menu that wipes down, with links at `step-4`. On the home the logo word hides because the masthead already says it.
- Under 960px the vehicle and fleet pages go to one column. On the vehicle page the order becomes photos, title, key figures, booking panel, then description. A small yellow plate with the day price sticks to the bottom until the booking panel is in view, so there is still only one plate on screen.
- Admin tables stack by container width under 720px, each value carrying its column name.

### Named Rules
**The Cover Rule.** A vehicle with a transparent cut-out opens with the car in front of the make: the roof bites 42% of the masthead height into the letters. Without a cut-out, the photo gallery covers only the foot of the letters (22%) and the make stays readable. The home picks the first vehicle that has a cut-out for its cover.

## Elevation & Depth

Depth is tonal. Ground, cell and raised cell are three steps of the same neutral, and a cell answers hover by moving to the raised step. Cells are flat and carry no shadow and no border.

One ambient shadow exists for things that sit over photographs or float over the page.

### Shadow Vocabulary
- **Ambient** (`--shadow`, `0 24px 48px -24px rgb(0 0 0 / 0.7)` at night, `0 24px 48px -28px rgb(14 15 18 / 0.28)` by day): the gallery stage, the fallback cover photo, the sticky mobile price plate, the admin save bar and dialog.
- **Ground contact** (`drop-shadow(0 36px 28px rgb(0 0 0 / 0.5))` on the home, `drop-shadow(0 26px 20px rgb(0 0 0 / 0.4))` on the vehicle page): under a cut-out car only, so it sits on the page instead of floating.

### Named Rules
**The Flat Cell Rule.** Cells, cards, plates and buttons never cast a shadow. Outlines are drawn inside the shape (`inset 0 0 0 2px`), so nothing changes size on hover.

## Shapes

Round and solid. Cells, plates and the gallery use the large radius (22px). Inputs and small panels use 12px. Buttons use 14px, small buttons 10px, tags on a photo 8px. Chips, segmented controls and icon buttons are full pills. The logo mark is a rounded square (12 of 48) holding a C drawn as an open ring with a yellow headlamp in its opening.

Dividers are either 2px (the structure of a plate, the booking bands, field outlines) or 1px (rows inside a cell). Photos are always clipped by their container, 4:3 on cards and 3:2 in the gallery.

## Components

### Buttons
Heavy condensed type in a rounded block, 52px tall (40px small).

- **Shape:** softly squared (14px, small 10px).
- **Ink:** constant ink fill, light text. The action that sits on a yellow plate.
- **Yellow:** yellow fill, ink text. The primary action on a screen with no plate.
- **Blue:** blue fill, white text. The next step inside a flow.
- **Line:** transparent with a 2px inset line that turns to ink on hover. Secondary actions.
- **Hover / Active:** lifts 2px over 0.5s on the system ease, presses back to 0.98 scale. Disabled is 45% opacity. In the admin the lift is replaced by a slight darkening of the fill.

### Chips
- **Style:** pill, 40px tall, 2px inset line, 600 weight at label size.
- **State:** selected fills with ink and takes ground text, the line disappears. Used for fleet filters and time slots.

### Segmented control
A pill with a 2px inset line holding two or three options (language, currency, booking or visit). The current option is an ink pill with ground text. On a blue field it inverts to a white pill with blue text.

### Cards / Containers
- **Cell:** cell colour, 22px radius, fluid padding, no border, no shadow.
- **Plate:** yellow cell. See the One Plate Rule.
- **Blue field:** blue cell with white text and lightened labels.
- **Vehicle card:** a cell with 10px padding around a 4:3 photo (14px radius). The issue number sits top left of the photo as a tag. Name in the title voice, facts in muted small text, price per day pinned bottom right so a row of cards lines up. On hover the cell rises one tone, the photo scales to 1.05 over 1.2s and a yellow round arrow slides up from the bottom right corner. When filters change, cards move to their new place with a 0.7s Flip.

### Inputs / Fields
- **Style:** 52px tall, 12px radius, 2px line, ground fill, label above in the label voice.
- **Focus:** the border takes the focus colour, no outer ring. Hover takes the muted colour.
- **Error:** danger border and a short 600 weight danger line under the field.

### Navigation
Sticky solid header: mark and word left, text links at 600 weight, then language, currency, theme and a small line button. Links draw a 2px blue underline from the left over 0.5s on hover and keep it when current. The footer repeats the links in columns and ends on the masthead again at full width.

### Booking bar
Lives on the cover plate. Three fields (pick-up, return, body type) separated by 2px ink dividers, then the ink button. Each field shows a label and a value in the button voice. The native date input covers the field invisibly, so the picker, the keyboard and validation are the browser's own.

### Booking panel
Two modes behind a segmented control: book or ask for a visit. Booking advances band by band. Each band opens with a 2px top line, a number and a title. The current band is inked, the others are muted and show a one line summary with an edit link. The total sits on a yellow plate with the ink button. Payment is drawn as a dashed 2px box because it is a placeholder.

### Billing block
The spec sheet, centred under a blue title. Pairs of tiny tracked name (0.6em, 500, 0.16em, muted) and heavy value (800), all uppercase at 62% width, wrapping like film credits. Pairs rise in with a 0.025s stagger when the block enters the screen. A compact left aligned variant exists for cells.

### Rolling numbers
Any price or total that can change rolls to its new value over 0.7s. Under reduced motion it swaps at once.

### Admin
Same cells, fields and buttons at 44px. Navigation is a left rail (236px) that becomes a top bar under 900px. The current item is a raised cell with a blue icon. Tabs are underlined with 3px of blue. Status is a 9px dot beside a word: blue for confirmed, ok for done or sent, danger for failed, hollow for draft. Deleting asks its question in place of the button. Save feedback prints beside the save button in a floating bar. Fields the catalogue just filled are tinted blue until touched. The admin also spends yellow on three marks (new request dot, cover photo tag, featured star). These sit outside the One Plate Rule and should not be extended.

### Named Rules
**The Printed In Place Rule.** The outcome of a form is set as text where the form was: a condensed line, a sentence, a way back. Errors, empty lists and failed loads are printed the same way. There are no toasts, no banners and no modals for feedback.

**The Current Band Rule.** In a sequence, only the step being read is inked. On the home the current step band floods blue as it crosses 60% of the screen. In the booking panel the current band takes the ink line and the others recede to muted.

**The Issue Number Rule.** Every vehicle carries its number as N° and two digits, set in the figure voice: a tag on the card photo, a cell on the home cover, blue beside the name on its page. It is ornament and identity, never a rank.

**The Billing Block Rule.** Full specifications are never a table on the public site. They are set as a billing block, with the source of the data printed under it.

## Do's and Don'ts

### Do:
- **Do** put the price and the primary action on the yellow plate, with an ink button.
- **Do** keep one plate in view at a time. Hide a secondary plate when the main one enters the screen, as the mobile price bar does.
- **Do** size a masthead in cqi from the number of characters, on one line.
- **Do** let a cut-out car overlap the masthead and give it a ground contact shadow.
- **Do** set every number in the figure voice with tabular numerals, and roll it when it changes.
- **Do** caption figures with a small tracked label in muted.
- **Do** draw outlines as 2px inset lines and answer hover with a tone change or the 2px lift.
- **Do** use `expo.out` or `--ease` for entrances and 0.2s for colour changes, and skip all of it under reduced motion.
- **Do** check both issues. A new colour needs a night and a day value.
- **Do** write visible text and code comments without semicolons and without em dashes.

### Don't:
- **Don't** put two yellow plates in the same screen, or a yellow button next to a plate.
- **Don't** set running text in blue, or use yellow as a text colour.
- **Don't** add a second typeface or an italic.
- **Don't** add a shadow or a border to a cell.
- **Don't** report a form outcome in a toast, a banner or a modal.
- **Don't** set public specifications as a table.
- **Don't** let a photo without a cut-out cover more than the foot of the masthead.
- **Don't** invent figures, ratings or testimonials to fill a cell. Cells carry real specs and live prices.
