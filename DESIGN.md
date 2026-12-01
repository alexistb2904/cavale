---
name: Cavale
description: Premium car rental set as a night-issue car magazine. Every vehicle is the cover of an issue.
colors:
  masthead-blue: "#3360ff"
  masthead-blue-day: "#1f4bff"
  blue-tint: "#a8bbff"
  headlamp-gold: "#f6c544"
  headlamp-gold-day: "#f3bf35"
  on-gold: "#0b0d12"
  midnight-top: "#17224c"
  midnight-deep: "#0c1330"
  midnight-flat: "#111a3c"
  on-midnight-muted: "#a9b4cf"
  ivory-chosen: "#ece7dc"
  night-ground: "#090b10"
  night-cell: "#12151d"
  night-cell-raised: "#1a1f2b"
  night-ink: "#f2f3f6"
  night-muted: "#98a1b3"
  night-hairline: "rgb(255 255 255 / 0.09)"
  night-hairline-strong: "rgb(255 255 255 / 0.2)"
  day-ground: "#f3f3f1"
  day-cell: "#ffffff"
  day-cell-raised: "#ecebe8"
  day-ink: "#0b0d12"
  day-muted: "#565d6d"
  day-hairline: "rgb(11 13 18 / 0.1)"
  day-hairline-strong: "rgb(11 13 18 / 0.26)"
  night-glass: "rgb(16 23 48 / 0.58)"
  night-glass-strong: "rgb(15 21 44 / 0.9)"
  day-glass: "rgb(255 255 255 / 0.8)"
  photo-glass: "rgb(9 11 16 / 0.5)"
  danger: "#ff7366"
  danger-day: "#c4281c"
  ok: "#4fd08a"
  ok-day: "#0f7a43"
typography:
  masthead:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "18.3cqi"
    fontWeight: 900
    lineHeight: 0.8
    letterSpacing: "-0.04em"
    fontVariation: "'wdth' 125"
  headline:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "clamp(2.4rem, 1.5rem + 4.2vw, 4.8rem)"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.018em"
    fontVariation: "'wdth' 84"
  title:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "clamp(1.45rem, 1.25rem + 0.9vw, 2rem)"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.018em"
    fontVariation: "'wdth' 84"
  figure:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "clamp(1.9rem, 1.4rem + 2.2vw, 3.2rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.02em"
    fontFeature: "'tnum' 1"
    fontVariation: "'wdth' 80"
  lede:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "clamp(1.15rem, 1.08rem + 0.36vw, 1.4rem)"
    fontWeight: 400
    lineHeight: 1.4
  body:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "clamp(0.97rem, 0.94rem + 0.14vw, 1.06rem)"
    fontWeight: 400
    lineHeight: 1.55
    fontFeature: "'tnum' 1"
  button:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "clamp(0.97rem, 0.94rem + 0.14vw, 1.06rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.005em"
    fontVariation: "'wdth' 94"
  label:
    fontFamily: "Archivo Variable, Archivo, system-ui, sans-serif"
    fontSize: "clamp(0.78rem, 0.76rem + 0.1vw, 0.84rem)"
    fontWeight: 600
    letterSpacing: "0.13em"
    fontVariation: "'wdth' 88"
rounded:
  check: "7px"
  thumb: "12px"
  field: "14px"
  media: "16px"
  popover: "20px"
  cell: "24px"
  sheet: "26px"
  pill: "999px"
spacing:
  gap: "14px"
  gutter: "clamp(16px, 2.8vw, 40px)"
  cell-padding: "clamp(18px, 2vw, 28px)"
  section: "clamp(72px, 10vw, 150px)"
components:
  button-primary:
    backgroundColor: "{colors.headlamp-gold}"
    textColor: "{colors.on-gold}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: "0 1.5em"
    height: "50px"
  button-primary-small:
    backgroundColor: "{colors.headlamp-gold}"
    textColor: "{colors.on-gold}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: "0 1.1em"
    height: "40px"
  button-line:
    backgroundColor: "transparent"
    textColor: "{colors.night-ink}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: "0 1.5em"
    height: "50px"
  button-ink:
    backgroundColor: "{colors.night-ink}"
    textColor: "{colors.night-ground}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: "0 1.1em"
    height: "40px"
  chip:
    backgroundColor: "transparent"
    textColor: "{colors.night-ink}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "40px"
  chip-selected:
    backgroundColor: "{colors.ivory-chosen}"
    textColor: "{colors.on-gold}"
    rounded: "{rounded.pill}"
    padding: "0 14px"
    height: "40px"
  input:
    backgroundColor: "transparent"
    textColor: "{colors.night-ink}"
    typography: "{typography.body}"
    rounded: "{rounded.field}"
    padding: "12px 16px"
    height: "52px"
  cell:
    backgroundColor: "{colors.night-cell}"
    textColor: "{colors.night-ink}"
    rounded: "{rounded.cell}"
    padding: "{spacing.cell-padding}"
  midnight-field:
    backgroundColor: "{colors.midnight-flat}"
    textColor: "{colors.night-ink}"
    rounded: "{rounded.cell}"
    padding: "18px 18px 18px 22px"
  nav-bar:
    backgroundColor: "{colors.night-glass}"
    textColor: "{colors.night-muted}"
    rounded: "{rounded.pill}"
    padding: "8px 8px 8px 20px"
    height: "62px"
  popover:
    backgroundColor: "{colors.night-glass-strong}"
    textColor: "{colors.night-ink}"
    rounded: "{rounded.popover}"
    padding: "8px"
  issue-chip:
    backgroundColor: "{colors.photo-glass}"
    textColor: "{colors.night-ink}"
    typography: "{typography.figure}"
    rounded: "{rounded.pill}"
    padding: "7px 12px 6px"
---

# Design System: Cavale

## Overview

**Creative North Star: "The Night Issue"**

Cavale is a car magazine printed for the night. Every vehicle is the cover of an issue: on the home cover the car drives in front of a flat blue masthead, and on each vehicle page the make becomes the masthead with the photos set at its feet. The rest of the system recedes so the car and its numbers lead. Surfaces are quiet blue-black, structure comes from hairlines, and colour is spent in three deliberate places: the blue masthead, the navy field that carries prices, and a small amount of headlamp gold on the action.

Density is editorial, not dashboard. Sections breathe with large vertical gaps, figures are set large and tabular, and most content sits straight on the ground between hairlines rather than inside boxes. Floating layers (navigation, pickers, captions and controls over photos) are glass, so they read as above the page instead of part of it. A day issue on warm paper uses the same structure, the same navy field and the same gold.

The previous rendition (flat electric blue and yellow slabs, heavy condensed type in boxes everywhere) was rejected by the user as cartoonish. This system is its premium replacement and should never drift back toward large flat colour slabs.

**Key Characteristics:**

- One variable family, Archivo, used in four widths: an expanded black masthead, a semi-condensed display, condensed figures, regular text.
- Night ground by default, day ground from the system preference or the theme toggle.
- Content on the ground with hairlines. Boxes only where a group must hold together.
- Midnight field under every price that leads to an action.
- Gold used small: one action pill per view, key totals, progress lines.
- Glass for floating layers only.
- Pills for every control.
- Exponential ease-out motion, rolling numbers, View Transitions between pages.

## Colors

A blue-black night with one flat blue voice, a navy field for money, and a spark of headlamp gold.

### Primary
- **Bleu de France Masthead** (masthead-blue, masthead-blue-day in the day issue): the masthead word on the home cover, the make on vehicle pages, the footer sign-off and the full-screen flood that opens the site on first load. Smaller functional uses carry the same hue: selected calendar days and their range band, the duration slider on the home calculator, the logo mark and every third make in the drifting makes strip.
- **Soft Blue Tint** (blue-tint): small accents on dark surfaces only. Link underlines, the tick beside a chosen option, the equipment icons, today's dot in the calendar, the active link in the phone menu. In the day issue it collapses to the masthead blue.

### Secondary
- **Headlamp Gold** (headlamp-gold, headlamp-gold-day): the action colour. The main action pill, the key total in the booking panel and the home calculator, the steps progress line and the parade progress bar, the drawn checkbox when ticked, the arrow buttons revealed on hover, text selection and, in the night issue, the focus ring. Text on gold is always on-gold.
- **Midnight Field** (a 140 degree gradient from midnight-top to midnight-deep, midnight-flat as its solid equivalent): the surface that carries prices and actions. The booking panel, the total plates, the current step in the home steps, the closing field and the phone booking shortcut. It is navy in both issues.

### Tertiary
- **Ivory Choice** (ivory-chosen): selected state for chips, segmented controls (language, currency) and filters in the night issue. In the day issue the selected state is solid day-ink with day-ground text.

### Neutral
- **Night Ground** (night-ground): the page in the night issue, and the lightbox background in both.
- **Night Cell** (night-cell) and **Raised Cell** (night-cell-raised): the quiet surface of a grouped block and its hover state.
- **Night Ink** (night-ink) and **Night Muted** (night-muted): text and secondary text. On the midnight field secondary text becomes on-midnight-muted.
- **Paper Ground** (day-ground), **White Cell** (day-cell), **Raised Paper** (day-cell-raised), **Day Ink** (day-ink), **Day Muted** (day-muted): the same roles in the day issue.
- **Hairlines** (night-hairline, night-hairline-strong, day-hairline, day-hairline-strong): every divider, cell border and pill outline. The strong hairline outlines controls, the soft one separates content.
- **Glass** (night-glass, night-glass-strong, day-glass, photo-glass): see Elevation & Depth.
- **Danger** and **Ok** (danger, ok and their day values): field errors and the saving line in the price breakdown. Nothing else.

### Named Rules
**The Masthead Blue Rule.** Flat bleu de France at display size belongs to the masthead and the opening flood. Everywhere else blue is a small functional mark. It never fills a card, a section, a panel or a button on the public site.

**The Small Gold Rule.** Gold marks the one thing to press and the one number that matters. It never fills a surface larger than a pill or a total, and never colours a headline.

**The Midnight Field Rule.** A price that leads to an action sits on the midnight field. The field resets the theme to light on navy in both issues, so its contents never change with the theme. A plate nested inside a field becomes a 6% white pane, never a second field.

## Typography

**Display Font:** Archivo Variable (with Archivo, system-ui, sans-serif)
**Body Font:** Archivo Variable, same family
**Label/Mono Font:** Archivo Variable at 88% width, tracked capitals

**Character:** One family carries every voice by moving along its width axis. The expanded black masthead shouts the name, the semi-condensed bold display sets cover lines and titles with magazine firmness, the condensed figures make numbers read like a spec sheet, and the regular width keeps body text easy.

### Hierarchy
- **Masthead** (900, width 125%, sized to the container at 18.3cqi on the home cover and footer, fitted to the make length on vehicle pages, line-height 0.8, uppercase, masthead blue): the brand word and the vehicle make. Never a sentence.
- **Headline** (700, width 84%, step 4, line-height 1.02, balanced): section titles, capped near 18ch. The closing line on the home is fitted to one line from its character count.
- **Title** (700, width 84%, step 2 to step 3): card names, panel titles, the vehicle h1, bento cell headings.
- **Figure** (700, width 80%, line-height 1, tabular): prices, totals, key specs, N° issue numbers, step numbers. Sizes run from step 1 in lists to step 4 for the totals.
- **Lede** (400, step 1, line-height 1.4, 46ch): the sentence that follows a headline.
- **Body** (400, step 0, line-height 1.55, prose capped at 68ch, tabular numerals site-wide).
- **Label** (600, width 88%, step -1, letter-spacing 0.13em, uppercase, muted): names a value or a field. Under a figure, above a form field, at the head of a footer or contact column.
- **Billing** (width 72%, uppercase, 0.05em tracking, small muted terms beside bold values): the full spec sheet set like film credits at the foot of each vehicle page, and a mini version in the home proof.

### Named Rules
**The One Family Rule.** Every voice is Archivo at a different width. No second family, no system display face.

**The Label Names a Value Rule.** A tracked label always names the figure or field it belongs to. It never floats above a headline as an eyebrow.

**The Figures Roll Rule.** Numbers are tabular everywhere, and a price that changes rolls to its new value rather than swapping.

## Layout

The content column is min(100% minus two gutters, 1480px), with a fluid gutter (spacing.gutter). Sections are separated by spacing.section and open with a head row: the title on the left, at most one line pill on the right. Grouped blocks use a 12 column grid with spacing.gap.

Most content sits directly on the ground. Lists are rows between hairlines (latest arrivals, extras, contact details), key figures are one row split by vertical hairlines (home cover, vehicle facts), and vehicle description and equipment each open with a top hairline. The home cover stacks a masthead stage, a hairline, the cover line beside three figures, then the glass booking bar.

The vehicle page sets a wide gallery column beside a 340px minimum booking column. Under 960px both columns dissolve and the order becomes photos, title, facts, booking, description, with a glass shortcut to the booking panel floating at the foot of the screen.

Breakpoints observed in the build: 480px, 560px, 640px (pickers become bottom sheets), 760px (cover stacks), 860px (navigation collapses to the menu button), 900px (the parade pins above this width), 960px (two columns become one).

### Named Rules
**The One Bento Rule.** A page carries at most one bento grid of cells. On the home it is the proof section (calculator, spec sheet, extras, a wide visit photo). Everything else sits on the ground with hairlines.

**The Ground First Rule.** Before boxing a block, try a hairline. A cell is justified only when its contents must read as one unit.

## Elevation & Depth

Depth comes from three layers rather than shadows on content. The ground and its cells are flat. The midnight field is a tonal step forward. Glass floats above everything, blurred and saturated (blur 24px, saturate 170%) behind a fine glass hairline. Shadows appear only under things that float or stand out: the navigation bar, the booking bar, popovers, the gallery stage and the cut-out car.

### Shadow Vocabulary
- **Float** (`box-shadow: 0 30px 60px -30px rgb(0 0 0 / 0.8)` at night, `0 30px 60px -32px rgb(11 13 18 / 0.3)` by day): popovers, the gallery stage, the cover photo fallback.
- **Float small** (`box-shadow: 0 12px 32px -14px rgb(0 0 0 / 0.65)` at night, `0 12px 32px -16px rgb(11 13 18 / 0.25)` by day): the navigation bar, the home booking bar, the phone booking shortcut.
- **Gold glow** (`box-shadow: 0 10px 28px -10px` gold at 70%): the gold pill on hover only.
- **Car on the road** (`filter: drop-shadow(0 36px 28px rgb(0 0 0 / 0.5))`): the home cover cut-out.

### Named Rules
**The Floating Glass Rule.** Glass is reserved for layers that float: the navigation bar, the phone menu, select and calendar popovers, the booking bar over the cover, captions over photos in the parade and proof, controls over the gallery, and the phone booking shortcut. A block that sits in the page flow is never glass.

**The Photo Glass Rule.** Glass laid on a photo stays dark (photo-glass with a white 18% hairline and night ink) in both issues, because the photo, not the theme, sets its background.

## Shapes

Generous, soft corners on surfaces and full pills on every control. Cells, the midnight field, mood tiles, parade frames and the gallery stage share a 24px radius. Inputs, selects and date fields use 14px. Popovers use 20px, card media 16px, thumbnails 12px, the drawn checkbox 7px and the phone bottom sheet 26px on its top corners. Every button, chip, segmented control, icon button, navigation bar and issue chip is a full pill (999px). Borders are always 1px hairlines, and pill outlines are drawn as inset 1px shadows so they never shift layout.

## Components

### Buttons
Confident pills that lift on hover.

- **Shape:** full pill (999px), 50px tall, 40px in the small size.
- **Primary:** headlamp gold with on-gold text, weight 700 at 94% width. One per view, carrying the main action (Book, See the cars, Send). Inside the midnight field the ink button also turns gold.
- **Hover / Focus:** lifts 2px over 0.5s on the exponential ease, its trailing arrow slides 3px, gold gains its glow. Pressed it settles back and scales to 0.98. Focus is a 3px ring in the focus colour (gold at night, blue by day) with a 3px offset.
- **Line:** transparent with a strong hairline drawn inside, turning to ink on hover. Secondary actions such as See all, Reset filters, Write again.
- **Ink:** solid ink on ground text, used on light surfaces and in the admin dashboard.
- **Disabled:** 45% opacity, no pointer events.

### Chips
- **Style:** 40px pills outlined by an inside strong hairline, weight 600 at label size.
- **State:** selected fills with ivory choice (night) or ink (day) and drops the outline. Used for fleet filters, booking time slots and options. The same selected treatment applies to the language and currency segmented controls.

### Cards / Containers
- **Corner Style:** 24px.
- **Background:** cell colour with a 1px hairline. The vehicle card turns raised cell with a strong hairline on hover while its photo scales to 1.05 over 1.2s.
- **Shadow Strategy:** none at rest (see Elevation & Depth).
- **Internal Padding:** spacing.cell-padding, 10px around a card photo.
- **Vehicle card:** a 4:3 photo at 16px radius, the N° glass chip top left, a gold arrow button that slides up from the bottom right on hover, then the name, the facts joined by middle dots and the day price pinned to the foot so a row lines up.

### Inputs / Fields
- **Style:** 52px tall, 14px radius, strong hairline, ink at 4% as fill, label above in tracked capitals.
- **Focus:** border turns to the focus colour and the fill deepens to 7%. No outer ring.
- **Error:** border in danger, a short message in danger below. Form outcomes print in place as set text at title size, never as a toast.
- **Drawn checkbox:** a 22px hairline square with 7px corners that fills gold with an on-gold tick drawn in CSS.

### Select and Calendar
Always drawn by the site, never the browser default. The trigger matches an input and its chevron turns 180 degrees when open. The panel is a glass popover in the top layer, tethered to its trigger with CSS anchor positioning and flipping at the screen edges, with a script fallback for browsers without it. Options are 44px rows, the active one tinted, the chosen one bold with a blue tint tick. The calendar shows two months on desktop with 44px round days, today marked by a blue tint dot, the chosen range as one blue band with solid ends, and unavailable days struck through. Under 640px the calendar rises as a bottom sheet over a dimmed screen.

### Navigation
A sticky glass bar 12px from the top, as wide as the content column, with the small float shadow. The logo sits left, the links sit in the exact centre as muted pills (active link on an ink 10% fill), and the language and currency switches, theme toggle and the small gold Book pill sit right. Under 860px the links collapse into a menu button that opens a full-screen strong glass menu with links at headline size. The bar holds still during page transitions.

### Booking bar
Pick-up, return and body type side by side without boxes, each a 62px tall area with a small tracked label and a bold value, hover tinted, followed by the gold pill. It sits on glass over the home cover and inside the midnight field at the end of the home. On a phone it stacks to one column.

### Booking panel
The signature conversion surface. A cell set on the midnight field holding the day and week prices as figures, a segmented switch between booking and visit, then numbered bands that unfold one at a time. The current band's top hairline turns to ink. The total sits in a nested pane with the sum in gold and the gold pill beneath.

### Issue chip
The N° number of each vehicle, set in figure type on a dark glass pill laid over the top left of its photo (cards, latest arrivals thumbnails, parade frames). On the home cover the N° of the cover car is set large on the ground beside the car, and on the vehicle page it sits as a hairline pill at the right of the title.

### Footer
Plain columns on the ground under a hairline, column heads as labels, and the masthead word set across the full width as the last line.

## Do's and Don'ts

### Do:
- **Do** keep flat bleu de France at display size for the masthead and the opening flood only.
- **Do** put every price that leads to an action on the midnight field, with the total in gold.
- **Do** keep gold to the main action pill, the key total and progress lines.
- **Do** set content on the ground between hairlines first, and use one bento at most per page.
- **Do** use glass for floating layers only, and keep glass over photos dark in both themes.
- **Do** draw every select and calendar with the site's own glass popover.
- **Do** print form outcomes in place as set text.
- **Do** set every number in tabular figures and roll prices when they change.
- **Do** use the exponential ease-out (cubic-bezier(0.16, 1, 0.3, 1)) for motion, and honour reduced motion.
- **Do** place the N° issue number on the photo as a glass chip.

### Don't:
- **Don't** fill cards, sections or buttons with flat blue or flat yellow slabs. That rendition was rejected as cartoonish.
- **Don't** box every block or repeat bento grids down a page.
- **Don't** set a label or an issue number above a heading as an eyebrow.
- **Don't** use toasts for form outcomes.
- **Don't** let the browser draw a select or a date picker.
- **Don't** add a second type family or a system display face.
- **Don't** put a cut-out car above the gallery on vehicle pages. The cut-out belongs to the home cover.
- **Don't** write anything that calls the site a demo, fictitious or fake.
- **Don't** use semicolons or em dashes in user-facing text.
