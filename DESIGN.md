---
name: SchoolConnect Portal
description: Dignified, accessible, and high-density public school community portal.
colors:
  primary: "#0B2240"
  primary-hover: "#1B365D"
  secondary: "#1B365D"
  neutral-bg: "#FBFBFA"
  panel-bg: "#F8F7F4"
  card-bg: "#FFFFFF"
  border-subtle: "#E2E1DC"
  border-strong: "#D6D3CB"
  text-primary: "#0F172A"
  text-secondary: "#334155"
  text-muted: "#64748B"
  status-present: "#059669"
  status-tardy: "#D97706"
  status-absent: "#DC2626"
  status-gold: "#C29B38"
typography:
  display:
    fontFamily: "Source Serif 4, Georgia, serif"
    fontSize: "1.75rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.005em"
  headline:
    fontFamily: "Source Serif 4, Georgia, serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.005em"
  title:
    fontFamily: "Public Sans, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "normal"
  body:
    fontFamily: "Public Sans, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "normal"
  label:
    fontFamily: "Public Sans, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0.025em"
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "14px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#FFFFFF"
    rounded: "{rounded.md}"
    padding: "10px 16px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "#FFFFFF"
    rounded: "{rounded.md}"
    padding: "10px 16px"
  card:
    backgroundColor: "{colors.card-bg}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.md}"
    padding: "16px 20px"
  badge:
    backgroundColor: "{colors.panel-bg}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.md}"
    padding: "2px 10px"
---

# Design System: SchoolConnect Portal

## Overview

**Creative North Star: "The Dignified Public-Sector Registrar"**

SchoolConnect serves elementary school communities as an authoritative, calm, and trustworthy administrative registry and communications bridge. Moving decisively away from toy skeuomorphism, cartoon badges, and saturated "AI vibe-coded" dashboard templates, the system embodies the quiet, dependable permanence of an official civic records desk.

The visual language uses high contrast, glare-free parchment tones, deep institutional navy anchors, and clean hairline structural borders. Every piece of student information, attendance tally, and statutory report card is presented with dignity, clarity, and uncompromising precision.

**Key Characteristics:**
- **Authoritative & Legitimate**: Feels like an official government registry, records desk, and communications terminal.
- **Typographically Dignified**: Clean editorial hierarchy with `Source Serif 4` display titles and humanistic, crisp `Public Sans` body typography.
- **Restrained & Trust-First**: Deep navy anchor (`#0B2240`) with neutral paper backgrounds (`#FBFBFA`) and high-density, accessible tabular rosters.
- **Calm Administrative Status**: Absolute elimination of full-bleed neon cards and traffic-light pill buttons in favor of isolated, high-signal status dots.

## Colors

The palette draws from traditional civic archives, official document parchment, and deep institutional navy ink.

### Primary
- **Institutional Navy** (`#0B2240`): The authoritative anchor. Used for primary masthead accents, top-level navigation, primary buttons, active segmented tabs, and main titles.
- **Navy Interactive** (`#1B365D`): Secondary hover state for buttons, authoritative text links, and focused elements.

### Secondary
- **Administrative Slate** (`#334155`): Secondary body text, table column labels, and metadata subtitles.
- **Institutional Gold** (`#C29B38`): Academic honors, official seal accents, and statutory caution badges. Used sparingly and with intention.

### Neutral
- **Document Canvas** (`#FBFBFA`): The warm paper base for page bodies. Eliminates bright-white screen glare.
- **Desk Surface** (`#F8F7F4`): Panel backgrounds, table headers, sidebar fills, and badge foundations.
- **Card Surface** (`#FFFFFF`): Isolated student records, modal surfaces, and data container bodies.
- **Hairline Border** (`#E2E1DC`): Clean 1px structural dividing borders.
- **Segmented Border** (`#D6D3CB`): High-definition control borders for buttons and tab groups.
- **Deep Ink Text** (`#0F172A`): Maximum readability contrast for learner records and primary text.

### Semantic Status Colors (Isolated Signals)
- **Narito (Present)**: Emerald dot (`#059669`) inside a neutral parchment badge.
- **Huli (Tardy)**: Amber dot (`#D97706`) inside a neutral parchment badge.
- **Liban (Absent)**: Crimson dot (`#DC2626`) or subdued crimson text (`#8A1C2B`).
- **May Paumanhin (Excused)**: Deep navy dot (`#1B365D`).

### Named Rules
**The Status Isolation Rule.** Status colors must never coat entire cards, large banners, or button fills. Red, green, amber, and blue are strictly isolated to subtle 6px status dots or discreet text labels.

**The No-Rainbow Rule.** Never stack adjacent colored pills of different hues. A student record has one neutral parchment tag with an isolated status dot.

## Typography

**Display Font:** `Source Serif 4` (with `Georgia, serif` fallback)
**Body Font:** `Public Sans` (with `sans-serif` fallback)
**Tabular Figures:** `tabular-nums` applied to all numerical data, LRNs, grades, and counts.

**Character:** A pairing of editorial dignity and administrative precision. The serif display conveys statutory gravity, while the sans-serif body ensures razor-sharp legibility at dense administrative scales.

### Hierarchy
- **Display** (Bold 700, `1.75rem / 28px`, line-height 1.2, tracking `-0.005em`): Page titles, masthead headings.
- **Headline** (Semibold 600, `1.25rem / 20px`, line-height 1.3, tracking `-0.005em`): Section headings, modal titles.
- **Title** (Semibold 600, `1rem / 16px`, line-height 1.4): Card titles, student names, summary metric labels.
- **Body** (Regular 400, `0.875rem / 14px`, line-height 1.5): Main content, form labels, communication messages.
- **Label** (Semibold 600, `0.75rem / 12px`, tracking `0.025em`): Badges, table headers, timestamp metadata.

### Named Rules
**The Tabular Data Rule.** Every learner LRN (12-digit DepEd identifier), grade score, attendance percentage, timestamp, and monetary value must use `tabular-nums` to guarantee vertical column alignment.

**The No-Eyebrow Rule.** Ban decorative tracked uppercase micro-labels floating above headings (e.g. `TAGLINE // OVERVIEW`). Headings must speak clearly for themselves.

## Layout

Layout follows a disciplined desktop-first density that fluidly adapts to a strict 375px mobile minimum viewport.

- **Maximum Content Container:** `max-w-6xl` or `max-w-7xl` with responsive horizontal gutters (`px-4 sm:px-6 lg:px-8`).
- **Spacing Rhythm:** Based on a 4px/8px baseline grid (`gap-3`, `gap-4`, `gap-6`, `p-4`, `p-6`).
- **Responsive Tables:** Every data table is housed in an `overflow-x-auto` wrapper with `min-w-[600px]` to ensure zero horizontal blowout on mobile viewports.
- **Metric Bars:** Formatted as `<dl>` description list grids with `divide-x divide-[#E2E1DC]` on desktop, stacking seamlessly on small viewports.

## Elevation & Depth

SchoolConnect relies on tonal layering and crisp 1px hairline boundaries rather than dramatic box shadows.

Surfaces rest flat against the parchment background. Visual hierarchy is established by the contrast between `#FBFBFA` canvas, `#F8F7F4` administrative panels, and `#FFFFFF` record cards.

### Shadow Vocabulary
- **Flat Rest (Default):** `box-shadow: none`. Hairline border `border-[#E2E1DC]` provides separation.
- **Subtle Surface Lift:** `box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.04)`. Used exclusively for active modals and floating dropdown menus.

### Named Rules
**The Flat-By-Default Rule.** Surfaces are completely flat at rest. Depth is communicated through hairline borders (`#E2E1DC`) and parchment background contrast, never through heavy drop shadows.

## Shapes

- **Corners:** Controlled administrative radii. `rounded-md` (6px) for cards, buttons, dialogs, and segmented groups. `rounded-sm` (4px) for micro-badges.
- **Pill Ban:** Round pill shapes (`rounded-full`) are banned for cards and buttons. They are permitted only for 6px status indicator dots and student profile avatars.
- **Borders:** 1px solid hairline (`#E2E1DC` or `#D6D3CB`). No dashed or heavy decorative borders.

## Components

### Buttons
- **Shape:** `rounded-md` (6px).
- **Primary:** Background `#0B2240`, text `#FFFFFF`, padding `10px 16px`, font `Public Sans` Semibold 600 `text-sm`.
- **Hover / Focus:** Hover background `#1B365D`, focus ring `ring-2 ring-[#0B2240] ring-offset-1`.
- **Secondary / Administrative:** Background `#FFFFFF`, border `border-[#D6D3CB]`, text `text-slate-800`, hover background `#F8F7F4`.
- **Destructive:** Background `#FFFFFF`, border `border-rose-300`, text `text-rose-700`, hover background `bg-rose-50`.

### Badges & Status Chips
- **Container:** Background `#F8F7F4`, border `border-[#E2E1DC]`, padding `2px 10px`, radius `rounded-md`.
- **Typography:** `text-xs font-semibold text-slate-800`.
- **Status Dot:** 6px circle with isolated semantic color (green, amber, crimson, navy, gold).

### Cards & Record Panels
- **Container:** Background `#FFFFFF`, border `border-[#E2E1DC]`, radius `rounded-md`, padding `16px 20px`.
- **Header:** `Source Serif 4` Semibold 600 heading with hairline bottom divider `#E2E1DC`.
- **Nested Card Ban:** Content inside cards is organized via divided lists (`divide-y divide-[#E2E1DC]`) or description grids (`<dl>`), never cards inside cards.

### Segmented Controls (Tab Filters)
- **Container:** `inline-flex rounded-md border border-[#D6D3CB] bg-white divide-x divide-[#D6D3CB]`.
- **Active Tab:** `bg-[#0B2240] text-white font-semibold`.
- **Inactive Tab:** `text-slate-700 hover:bg-[#F8F7F4] font-medium`.

### Form Fields & Inputs
- **Container:** `rounded-md border border-[#D6D3CB] bg-white px-3.5 py-2 text-sm text-slate-900`.
- **Focus:** `focus:border-[#0B2240] focus:ring-1 focus:ring-[#0B2240] outline-none`.

### Notice Banners
- **Container:** `rounded-md border border-[#E2E1DC] bg-[#F8F7F4] p-3.5 text-xs sm:text-sm`.
- **Accent:** Lucide icon in institutional navy or gold, with high-contrast text.

## Do's and Don'ts

### Do:
- **Do** format all 12-digit LRNs, grades, counts, dates, and times with `tabular-nums`.
- **Do** isolate semantic status colors to small 6px status dots inside calm `#F8F7F4` badges.
- **Do** use `Source Serif 4` for page titles and section headers, and `Public Sans` for body copy.
- **Do** ensure every interactive element meets the 44x44px touch target guideline on mobile viewports.
- **Do** wrap every data table in an `overflow-x-auto` container to maintain 375px mobile stability.
- **Do** maintain the 3-route triad (list, detail `[id]`, export/action) for all core school workflows.

### Don't:
- **Don't** use em-dashes (`—`) or en-dashes (`–`) anywhere in code or copy. Use hyphens (`-`), periods (`.`), or `&middot;`.
- **Don't** use emojis as interface icons (e.g. 🏆, 🎒, 📍, 📋). Use official Lucide SVG icons.
- **Don't** paint full cards or action buttons in saturated traffic-light colors (`bg-emerald-100`, `bg-rose-100`, `bg-amber-100`).
- **Don't** use decorative uppercase eyebrow kickers above headings.
- **Don't** wrap cards inside cards with double borders and nested shadows.
- **Don't** introduce toy skeuomorphic textures (fake wood trims, fake brass rivets, chalkboard gradients).
