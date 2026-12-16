# PIC Industries – DESIGN.md (Konzept "Quiet Machine", Dez 2026)

Direction: calm, precise, product-first. A near-black neutral canvas, big confident type,
real product screens, and motion that is driven by scroll (the page "plays" as you read).
No glass everywhere, no gradient headings, no three identical cards, not everything centred.

## Color
| Token | Value | Role |
|---|---|---|
| --ink-0 | #07070A | page background |
| --ink-1 | #0E0E13 | raised surfaces (device frames, panels) |
| --line | rgba(255,255,255,.08) | rules, borders |
| --text | #EDEDF0 | headings, body (contrast 17:1) |
| --muted | #8B8B96 | secondary text (contrast 5.9:1) |
| --peach | #FF7A45 | brand + the one primary action, links, focus ring |
| --taglock | #7B5CFF | only inside TagLock scenes (glow, highlights) |
| --belego | #4C6BFF | only inside Belego scenes |
| --ok | #4ADE80 | "available" status |
Accent glow behind the stage interpolates --taglock -> --belego with scroll.

## Typography
- Display: PIC Sans (Space Grotesk + leaf dots), 600, tracking -0.04em. Labels: PIC Sans 500, uppercase, +0.14em.
- Body: system UI (SF Pro on Apple), 17/1.6.
- Scale: 13 · 15 · 17 · 21 · 28 · 44 · 72 · clamp(56px, 9vw, 128px) for the hero.
- Max line length 60ch.

## Spacing & layout
8px base: 8 · 16 · 24 · 32 · 48 · 64 · 96 · 160. Content width 1200px, 12-col grid, gutters 24px.
Sections are left-aligned on a grid; only the closing line is centred.

## Shape & depth
Radius 10 (buttons, chips) · 22 (panels) · 44 (phone). One shadow: 0 40px 80px -30px rgba(0,0,0,.7).
Depth comes from devices and light, not from blurred glass cards.

## Components
- Primary button: peach fill, ink text. Secondary: text link with arrow. Focus: 2px peach ring.
- Nav: logo left, 3 links right, thin scroll-progress line underneath.
- Chapter index: "01 / 02" counter + rule that fills with scroll.
- Stat row: huge number, small label, thin top rule.

## Motion
Scroll-scrubbed (no autoplay loops except a slow ambient glow). Pinned "stage" for the apps.
Everything off under prefers-reduced-motion (content shown statically).

## Imagery
Real TagLock screenshots in a precise iPhone frame. Belego as a real Mac window
(the site uses a drawn mock until real screenshots exist). Icons: none decorative.
