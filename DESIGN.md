---
name: YoLearn.AI
description: A quiet study desk where the question box is the centre and the margins fill with pencil notes.
colors:
  ground: "#f6f6f8"
  surface: "#ffffff"
  surface-hover: "#f4f5f7"
  line: "#ececef"
  line-strong: "#dedee3"
  ink: "#0f0f12"
  ink-2: "#2b2b31"
  ink-muted: "#727275"
  ink-faint: "#737379"
  teal: "#05b9b9"
  teal-ink: "#078f8f"
  teal-tint: "#dcf7f7"
  teal-tint-2: "#c9f1f1"
  graphite: "#b1b5bd"
  graphite-soft: "#d3d5da"
  grid-line: "rgba(120, 124, 135, 0.075)"
typography:
  display:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "2.3rem"
    fontWeight: 470
    lineHeight: 1.25
    letterSpacing: "-0.012em"
    fontVariation: "'opsz' 72"
  title:
    fontFamily: "Poppins, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.4
  body:
    fontFamily: "Poppins, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  body-sm:
    fontFamily: "Poppins, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label-strong:
    fontFamily: "Poppins, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 500
    letterSpacing: "-0.005em"
  label:
    fontFamily: "Poppins, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1
  hand:
    fontFamily: "Kalam, Poppins, cursive"
    fontSize: "1.6rem"
    fontWeight: 300
    lineHeight: 1.1
rounded:
  item: "0.75rem"
  chip: "0.625rem"
  menu: "1rem"
  card: "1.375rem"
  panel: "1.5rem"
  composer: "2rem"
  pill: "999px"
spacing:
  sidebar-inset-x: "0.9375rem"
  sidebar-inset-y: "1.25rem"
  sidebar-width: "14.0625rem"
  column-width: "42.625rem"
  card-gap: "1.0625rem"
  nav-gap: "0.625rem"
  stack-gap: "1.25rem"
  headline-gap: "1.75rem"
components:
  sidebar:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.panel}"
    width: "{spacing.sidebar-width}"
    padding: "1rem 0.9375rem"
  nav-item:
    backgroundColor: "transparent"
    textColor: "{colors.ink-muted}"
    typography: "{typography.label}"
    rounded: "{rounded.item}"
    height: "2.5rem"
    padding: "0 0.5rem"
  nav-item-hover:
    backgroundColor: "{colors.surface-hover}"
    textColor: "{colors.ink-2}"
  nav-item-active:
    backgroundColor: "{colors.teal-tint}"
    textColor: "{colors.teal-ink}"
  tool-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.title}"
    rounded: "{rounded.card}"
    width: "9.5rem"
    height: "5.5625rem"
  composer:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.composer}"
    padding: "1.03rem 1.25rem 0.6875rem"
  subject-select:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    typography: "{typography.label-strong}"
    rounded: "{rounded.pill}"
    height: "2.25rem"
  subject-select-hover:
    backgroundColor: "{colors.surface-hover}"
  icon-button:
    backgroundColor: "transparent"
    textColor: "{colors.ink-muted}"
    rounded: "{rounded.pill}"
    size: "2.25rem"
  icon-button-hover:
    backgroundColor: "{colors.surface-hover}"
    textColor: "{colors.ink-2}"
  icon-button-on:
    backgroundColor: "{colors.teal-tint}"
    textColor: "{colors.teal-ink}"
  button-send:
    backgroundColor: "{colors.teal}"
    textColor: "{colors.surface}"
    rounded: "{rounded.pill}"
    size: "2.25rem"
  button-send-hover:
    backgroundColor: "{colors.teal-ink}"
  menu:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.menu}"
    padding: "0.375rem"
  menu-option:
    textColor: "{colors.ink-2}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.chip}"
    height: "2.375rem"
    padding: "0 0.75rem"
  menu-option-selected:
    textColor: "{colors.teal-ink}"
  attachment-chip:
    backgroundColor: "{colors.surface-hover}"
    textColor: "{colors.ink-2}"
    typography: "{typography.label}"
    rounded: "{rounded.chip}"
    height: "2rem"
    padding: "0 0.25rem 0 0.625rem"
---

# Design System: YoLearn.AI

## Overview

**Creative North Star: "The Study Desk Margin"**

A pale, quiet desk under soft daylight. White panels float a hair above a cool gray ground, the composer sits at the centre as the one thing that asks for attention, and the empty space around it fills slowly with the residue of studying: graph paper, graphite sketches, and handwritten formulas that draw themselves on, rest, and fade. The brand look (teal accent, serif headline, glossy 3D tool icons, the YoLearn.AI wordmark) is fixed by the supplied reference screen and is reproduced, not reinterpreted.

Density is low and the geometry is exact. Everything is sized from a 1440px reference frame in rem, and the root size scales with the viewport (`clamp(87.5%, 1.1111vw, 125%)`), so the composition keeps its proportions from laptop to 1920 wide. Chrome is minimal: no borders on panels, near-invisible resting shadows, one accent hue. Colour does work only where state lives (the active nav item, the send button, focus).

The margin is alive and the content is not. Ambient motion belongs to the backdrop; content moves only on entry and in response to the hand. On load, content rises into place: each element comes up 10px from transparent with the ease-out curve over about 520ms (headline first, tool cards staggered 55ms apart from 70ms, the composer at 300ms over 560ms; attachment chips and toasts use their own short scale-in). Under reduced motion every entrance (headline, tool cards, composer, chips, toast) becomes an opacity-only fade with no movement or position change.

**Key Characteristics:**
- Cool off-white ground, white floating panels, a single teal accent.
- Serif (Newsreader) for the page headline only; Poppins for every piece of UI, including tool-card titles (500, 0.875rem / 14px); Kalam only for the pencil margin.
- Large, soft corners that differ by role (12 / 22 / 24 / 32).
- Glossy 3D raster icons that bleed off the card corner.
- A graph-paper and graphite-doodle backdrop that never enters the content zones.

## Colors

A near-neutral cool gray family carrying one saturated teal, plus a graphite pair reserved for the backdrop.

### Primary
- **YoLearn Teal** (`teal`): the brand accent. Fill of the send button, the active nav icon, the composer caret, the focus outline (2px, offset 2px), the mic's listening ring, the selected-option check.
- **Deep Teal Ink** (`teal-ink`): teal as text. Active nav label, selected menu option, listening placeholder, the send button's hover fill. Use it whenever teal must be read, since `teal` itself is too light for text on white.
- **Teal Mist** (`teal-tint`): the active nav item's pill and the mic's "on" fill.
- **Teal Haze** (`teal-tint-2`): text selection and the 1px focus-within ring around the composer.

### Neutral
- **Study Ground** (`ground`): the page itself, beneath the graph paper.
- **Paper White** (`surface`): every panel (sidebar, tool cards, composer, menu) and the text on the send button.
- **Hover Wash** (`surface-hover`): hover fill for nav items, icon buttons and the subject selector; the attachment chip's background; the keyboard-active menu option.
- **Hairline** (`line`) and **Firm Hairline** (`line-strong`): the menu and chip 1px borders; scrollbar thumb.
- **Desk Ink** (`ink`): headline, card titles, composer text, subject name.
- **Soft Ink** (`ink-2`): hovered nav labels, menu options, chip text.
- **Muted Ink** (`ink-muted`): resting nav labels, icon buttons, chevrons. **Faint Ink** (`ink-faint`): the composer placeholder.

### Tertiary
- **Graphite** (`graphite`): stroke and label colour of the margin doodles.
- **Soft Graphite** (`graphite-soft`): the underline drawn beneath handwritten formulas.
- **Graph Rule** (`grid-line`): the 1.75rem graph-paper grid.

### Named Rules
**The State-Only Teal Rule.** Teal marks state and the single primary action: the current place, the send action, focus, listening. It is never decoration, never a background block, never a heading colour.

**The Readable Teal Rule.** Teal that must be read as text is `teal-ink`; `teal` is for fills, icons, rings and the caret.

**The Graphite Stays Out Rule.** The graphite pair belongs to the backdrop. UI text and icons use the ink family.

## Typography

**Display Font:** Newsreader (with Georgia, serif), self-hosted variable, optical size set per role
**Body Font:** Poppins (with ui-sans-serif, system-ui), self-hosted at 300 / 400 / 500
**Hand Font:** Kalam (with Poppins, cursive), self-hosted at 300 / 400

**Character:** A bookish, slightly warm serif speaks the one question on the page and names the tools; a round geometric sans runs everything you operate. The hand font exists only in the pencil margin, so writing on the page reads as a student's notes, never as interface.

### Hierarchy
- **Display** (470, 2.3rem, 1.25, opsz 72): the single page headline, centred, `text-wrap: balance`. Steps down to 2rem under 600px.
- **Title** (480, 1.25rem, 1.2, opsz 24): tool-card names, set top-left in the card.
- **Body** (400, 1rem, 1.5): the composer's input text and placeholder.
- **Body small** (400, 0.875rem, 1.5): the document default; menu options.
- **Label strong** (500, 0.9375rem): the subject selector name.
- **Label** (400, 0.8125rem, line-height 1): nav items, attachment chips, toasts.
- **Hand** (300 for formulas, 400 for doodle labels; 1.3 to 1.9rem): margin formulas and small labels inside drawings.

### Named Rules
**The One Serif Moment Rule.** Newsreader appears only for the page question. Tool-card titles, buttons, nav, inputs, menus and chips are Poppins.

**The Fractional Weight Rule.** Newsreader is set at 470 to 480 with an explicit `opsz`, matching the reference's text colour weight; do not round it to 400 or 500.

## Layout

The desktop frame is a fixed floating sidebar plus one centred content column.

- **Sidebar:** fixed, inset `sidebar-inset-x` from the left and `sidebar-inset-y` from the top, `sidebar-width` wide, height `min(43.375rem, 100dvh - 2 × inset)`.
- **Column:** `column-width` wide, centred in the width that remains after the sidebar (main padding `7.6rem 2.75rem 4rem`, left padding = inset + sidebar width).
- **Stack:** headline, `headline-gap`, a row of four tool cards (9.5rem each, `card-gap` between), `stack-gap`, then the composer, which spans the full column and so runs past the card row on the right. That overhang is in the reference and is kept.
- **Root scaling:** 1rem = 16px at 1440; the root clamps between 87.5% and 125% with viewport width, so values in rem hold the reference proportions.

Responsive:
- **≤ 960px:** root fixed at 100%; the sidebar becomes an off-canvas drawer (slides from the left, `sh-pop`, scrim `rgba(18,19,24,.22)`), a sticky 3.5rem top bar with a translucent blurred ground carries the logo and menu button; main padding `3.5rem 1.25rem 4rem`.
- **≤ 600px:** tool cards go to a 2 × 2 grid with 0.75rem gaps; headline 2rem; composer radius eases to 1.75rem.

**The Avoid Zone Rule.** Every content region (sidebar, top bar, column, composer, toast zone) carries `data-avoid`. The backdrop places doodles only outside those rectangles (22px clearance) and at least 36px from each other, and drops any doodle a resize pushes under content.

## Elevation & Depth

Depth is a whisper. Panels separate from the ground by tone first (white on `#f6f6f8`) and by a resting shadow so faint it reads as a paper edge. Shadows deepen only as a response: hover lifts a card, focus lifts the composer, menus and the mobile drawer pop. All shadows are soft, negatively spread and tinted toward a cool near-black, never pure black, never hard-edged.

### Shadow Vocabulary
- **Rest** (`0 1px 2px rgba(20,22,30,.03)`): sidebar, tool cards, composer at rest.
- **Lift** (`0 10px 24px -12px rgba(20,22,30,.18), 0 2px 6px -2px rgba(20,22,30,.06)`): hovered tool card; focused composer.
- **Pop** (`0 18px 40px -16px rgba(20,22,30,.22), 0 4px 10px -4px rgba(20,22,30,.08)`): dropdown menu, toast, mobile drawer.

Backdrop depth is atmospheric rather than structural: two very large radial glows (white, and a pale gray) drift on 38s and 46s cycles, and the graph paper is masked away under the centre of the content so the column sits on a clean pool of light.

### Named Rules
**The Paper Edge Rule.** At rest, panels carry only the Rest shadow. Lift and Pop are earned by hover, focus or overlay.

## Shapes

Generous, soft, role-specific corners; no borders on primary panels.

- **Composer** 2rem: the softest, largest shape, the centre of gravity.
- **Panel** 1.5rem: the sidebar.
- **Card** 1.375rem: tool cards. The card clips its 3D icon, so the icon is cut by the rounded corner.
- **Menu** 1rem, **item** 0.75rem (nav pill), **chip** 0.625rem (attachment chip, menu option).
- **Pill** for every circular control: icon buttons, send, subject selector. Avatars are full circles.
- Hairline 1px borders appear only on floating overlays (menu) and attachment chips. Line icons come from Hugeicons (free stroke-rounded set via @hugeicons/react, wrapped in src/components/icons.tsx): 1.5px strokes on a 24 grid (send arrow and tick at 2px), never mixed with another icon library; doodle strokes hold about 1.5px on screen at any doodle size.

## Components

### Buttons
Round, quiet, and only coloured when they matter.
- **Shape:** pill, 2.25rem square.
- **Send (primary):** teal fill, white arrow, appears only when there is something to send: it grows from zero width and scale 0.6 to full. Hover deepens to `teal-ink`; press scales to 0.92.
- **Icon button (attach, mic, drawer controls):** transparent, `ink-muted` 1.375rem Hugeicons glyph; hover takes the Hover Wash and `ink-2`; press scales to 0.94.
- **Mic, listening:** Teal Mist fill, `teal-ink` icon, and a 1.5px teal ring that pulses outward (1.4s).
- **Focus:** global 2px teal outline, offset 2px.

### Chips
- **Attachment chip:** Hover Wash background, 1px Hairline border, 0.625rem corners, 2rem tall; file icon in `ink-muted`, name truncates at 15rem, a small rounded remove button that takes the Hairline fill on hover. Enters with a short scale-in.

### Cards / Containers
- **Tool card:** Paper White, card radius, 9.5 × 5.5625rem at the reference frame; serif title top-left; a glossy 3D raster icon anchored bottom-right and clipped by the corner. Hover lifts 2px with the Lift shadow while the icon scales 1.07 and tilts −4°; press settles to scale 0.985 with the Rest shadow.
- **Sidebar panel:** Paper White, panel radius, Rest shadow, no border.
- **Background:** always Paper White on Study Ground; no tinted or gradient panels.

### Inputs / Fields
- **Composer:** a 2rem-radius white panel holding the subject selector, a borderless transparent textarea (Body, `ink`, teal caret, Faint Ink placeholder), and a footer with attach on the left and mic/send on the right.
- **Focus:** focus-within adds a 1px Teal Haze ring plus the Lift shadow. The textarea itself has no outline; the panel shows focus.
- **Listening:** the placeholder turns `teal-ink`.

### Navigation
- **Nav item:** 2.5rem tall, item radius, Label type in `ink-muted` with a 1.625rem line icon (sub-items indent 2rem with a 1.25rem icon). Hover takes the Hover Wash and `ink-2`, and the icon lifts 1px. Active takes Teal Mist with `teal-ink` text and a `teal` icon.
- **Group (Learn):** a chevron rotates −90° when collapsed; the sub-list opens by animating grid rows from 0fr to 1fr.
- **Mobile:** the same panel becomes a drawer behind a sticky top bar (see Layout).

### Subject Selector and Menu
- **Selector:** pill, 2.25rem tall, round avatar, Label-strong name, chevron that flips 180° when open; Hover Wash on hover and while open.
- **Menu:** Paper White, menu radius, 1px Hairline border, Pop shadow, 0.375rem inner padding. Opens from slightly above and smaller (−4px, 0.98) to rest. Options are 2.375rem tall with chip-radius highlight; the selected option is `teal-ink`, 500, with a teal check.

### Study Doodle (signature)
The margin's life. Graphite line drawings (pencil, book, atom, ruler, triangle, compass, graph, DNA and others) and handwritten formulas, chosen about 72% of the time from the current subject's set.
- **Drawing on:** each stroke reveals by dash offset over 1.5s, strokes staggered 230ms; labels fade in after; formulas are revealed left to right as if written (1.6s), then an underline draws beneath.
- **Life:** each doodle lives 6.8 to 9.8s: rises 6px into view out of a slight blur, holds, then drifts up and dissolves into a 6px blur. A new one replaces it after a short pause. Rotation ±16° (formulas −7° to 5°).
- **Population:** 3 under 720px wide, otherwise 5, 7 or 9 by viewport area.
- **Summoned by a click:** a primary click on open background (anything outside `[data-avoid]` regions and controls) drops a 6rem double-ring graphite ripple (2px #8d919a ring with a faint fill, then a second ring 140ms later) at the point and grows a doodle out of it (scale 0.35 → 1 from the click point, 6% of its life), nudged outward in 24px steps if it would clip the UI. Any doodle already under the new one is swept away (280ms fade to blur), so doodles never stack. Click doodles add to the ambient population, up to 6 extra.
- **Paused** when the tab is hidden.
- **Reduced motion:** no drawing, no writing, no drift: each doodle appears complete and crossfades in and out by opacity only; the backdrop glows hold still.

## Do's and Don'ts

### Do:
- **Do** keep panels Paper White on Study Ground with only the Rest shadow until hover, focus or overlay earns more.
- **Do** use `teal` for fills, icons, rings and the caret, and `teal-ink` whenever teal is text.
- **Do** set the headline in Newsreader at 470 with its optical size, and everything else, tool-card titles included (Poppins 500, 14px), in Poppins.
- **Do** size in rem from the 1440 reference frame so the root clamp keeps proportions.
- **Do** mark every new content region `data-avoid` so the doodles stay in the margins.
- **Do** keep the doodles graphite, thin (about 1.5px), hand-made and transient; give every new doodle a reduced-motion state that is complete and opacity-only.
- **Do** reuse the glossy 3D icon treatment, clipped by the card corner, for any new tool card.

### Don't:
- **Don't** put teal on headings, panel backgrounds or decorative fills.
- **Don't** add borders to the sidebar, cards or composer; only overlays and chips carry a hairline.
- **Don't** use hard, offset or pure-black shadows.
- **Don't** let a doodle, the grid or a glow sit under or in front of content, or animate anything inside the content column beyond entry and direct response.
- **Don't** use Kalam outside the backdrop, or Newsreader for controls.
- **Don't** replace the 3D tool icons with flat line icons, or the line icons in nav and controls with glossy ones.
