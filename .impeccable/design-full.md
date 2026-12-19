---
name: Mizan
description: Contemplative training studio for grounded perception inside ambiguous situations.
colors:
  celadon-pine: "#1b4d3e"
  celadon-pine-deep: "#143b2f"
  celadon-mist: "#e9f0ec"
  antique-ochre: "#865c22"
  terracotta-alert: "#9b3a2a"
  terracotta-wash: "#fbf4f2"
  stone-canvas: "#f6f7f4"
  paper-white: "#ffffff"
  linen-recessed: "#f2f4f0"
  pebble-subtle: "#eaece8"
  hairline-line: "#d8ddd7"
  hairline-subtle: "#e6eae5"
  hairline-strong: "#bfc7be"
  charcoal-ink: "#171a19"
  slate-ink: "#39403d"
  muted-sage-ink: "#525b57"
  subtle-sage-ink: "#646e69"
typography:
  display:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "2.25rem"
    fontWeight: 500
    lineHeight: 1.15
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "1.25rem"
    fontWeight: 500
    lineHeight: 1.3
  body:
    fontFamily: "Plus Jakarta Sans, system-ui, -apple-system, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.8
  label:
    fontFamily: "Plus Jakarta Sans, system-ui, -apple-system, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
  index:
    fontFamily: "IBM Plex Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
rounded:
  md: "6px"
  lg: "8px"
  xl: "12px"
  pill: "9999px"
spacing:
  tight: "8px"
  base: "16px"
  panel: "20px"
  folio: "24px"
  folio-lg: "32px"
components:
  button-primary:
    backgroundColor: "{colors.celadon-pine}"
    textColor: "{colors.paper-white}"
    rounded: "{rounded.pill}"
    padding: "10px 20px"
  button-primary-hover:
    backgroundColor: "{colors.celadon-pine-deep}"
  button-secondary:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.charcoal-ink}"
    rounded: "{rounded.pill}"
    padding: "8px 16px"
  surface-folio:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.charcoal-ink}"
    rounded: "{rounded.xl}"
    padding: "32px"
  surface-reflection:
    backgroundColor: "{colors.linen-recessed}"
    textColor: "{colors.charcoal-ink}"
    rounded: "{rounded.xl}"
    padding: "24px 32px"
  input-composer:
    backgroundColor: "{colors.linen-recessed}"
    textColor: "{colors.charcoal-ink}"
    rounded: "{rounded.lg}"
    padding: "12px 16px"
---

# Design System: Mizan

## Overview

**Creative North Star: "The Quiet Study Folio"**

Mizan is a contemplative training studio built around calm editorial precision: cool warm-stone paper surfaces, deep celadon-pine accents, antique ochre highlights reserved for refinement, and framed photographic stillness. Every screen serves the work directly—reading carefully, writing honestly, and tracking balance without dashboard noise or decorative flourishes.

**Key Characteristics:**
- Dual calibrated palettes (Daylight and Evening) mapped to CSS custom properties in `app/globals.css`.
- Flat, hairline-bordered paper surfaces with single elevation declaration.
- Editorial serif headings paired with comfortable sans prose capped at `65ch` and tabular monospace indices.
- Purposeful restraint: no eyebrow kickers, no decorative numbering, no one-sided colored border bars.

## Colors

A quiet natural palette anchored by warm stone paper, deep celadon-pine, and sparing antique ochre for refined effort. All tokens live in `app/globals.css` under `:root` (Daylight) and `[data-theme="dark"]` (Evening) and map into Tailwind v4 via `@theme inline`.

### Primary
- **Celadon Pine** (`#1b4d3e` light / `#6dbb9f` dark text, `#23614d` dark solid fill): Links, active navigation underline, triad stroke, primary filled buttons, and completed matrix cells.
- **Celadon Pine Deep** (`#143b2f` light / `#88ccb3` dark text, `#2b755d` dark solid hover): Hover state for primary controls and links.
- **Celadon Mist** (`#e9f0ec` light / `#1e2e28` dark): Active slot tint, current degree highlight, and success backup notice.

### Tertiary & Status
- **Antique Ochre** (`#865c22` light / `#d9ae6d` dark): Refined-study labels, ring highlights on refined matrix cells, and refined counts.
- **Terracotta Alert** (`#9b3a2a` light / `#e89382` dark) & **Terracotta Wash** (`#fbf4f2` light / `#261b19` dark): Validation errors, API failure notices, and destructive reset confirmations.

### Neutral
- **Stone Canvas** (`#f6f7f4` light / `#121614` dark): Page background.
- **Paper White** (`#ffffff` light / `#191f1c` dark): Scenario folio, composer, and companion cards.
- **Linen Recessed** (`#f2f4f0` light / `#151b18` dark): Mentor reflections, orientation note, and textarea rest background.
- **Pebble Subtle** (`#eaece8` light / `#202824` dark): Filter pill track, progress rail track, and image fallback surface.
- **Hairline Borders** (`#d8ddd7` / `#e6eae5` / `#bfc7be` light; `#2c3631` / `#232b27` / `#3e4b44` dark): Primary card borders, internal dividers, and stronger control hover borders.
- **Charcoal & Sage Inks** (`#171a19` / `#39403d` / `#525b57` / `#646e69` light; `#ecefe9` / `#c5cec8` / `#9aa69f` / `#839089` dark): Headings, body prose, metadata, and placeholders (all tuned for >= 4.5:1 contrast).

**The No-Hardcoded-Hex Rule.** UI components reference semantic Tailwind utilities (`bg-canvas`, `bg-surface`, `text-ink`, `text-accent`, `border-line`, etc.) or CSS custom properties (`var(--accent)`), never raw hex values.

## Typography

**Display & Inquiry Font:** `Fraunces` (400, 500, 600) with Georgia fallback. Gives study titles and mentor questions an unhurried, literary presence.

**Body & UI Font:** `Plus Jakarta Sans` (400, 500, 600, 700) with system sans fallback. Clean, calm readability for scenario narratives, controls, and notes.

**Measurement Font:** `IBM Plex Mono` (400, 500) with `tabular-nums`. Strictly reserved for study numbers, tier numerals, word counts, timestamps, shortcut hints, and triad scores.

### Hierarchy
- **Display** (`Fraunces` 500, `text-3xl sm:text-4xl`, `leading-[1.15]`, `text-balance`): Page and active scenario titles.
- **Title** (`Fraunces` 500, `text-lg` to `text-2xl`): Section headings, degree titles, ledger study titles.
- **Inquiry** (`Fraunces` 400 italic, `17px`, `leading-relaxed`): Mentor deepening questions inside reflection entries.
- **Body** (`Plus Jakarta Sans` 400, `15px–16px`, `leading-[1.8]`, `max-w-[65ch]`): Scenario narratives, observations, and mentor reflections.
- **Label** (`Plus Jakarta Sans` 500, `12px–14px`): Navigation links, buttons, table headers, and metadata.
- **Index** (`IBM Plex Mono` 400–500, `11px–14px`, `tabular-nums`): Counts, scores, timestamps, and ambiguity numerals.

## Layout

- **Max Container:** `max-w-[1280px]` centered with `px-4 sm:px-8` horizontal padding.
- **Top Shell:** Sticky `56px` (`h-14`) header (`bg-canvas/95 backdrop-blur-sm border-b border-line`) containing wordmark, 4 navigation tabs (underline flush on bottom border), Daylight/Evening theme toggle, and a contextual primary pill button rendered only when actionable (`Next Scenario` or `Training Floor`). Mobile tabs sit in a scrollable strip with `min-h-[44px]` touch targets.
- **Training Floor Grid:** 12-column responsive layout (`lg:col-span-8` reading/writing column + `lg:col-span-4` sticky companion rail, `gap-7`).
- **Range & Ledger Views:** Full-width `1280px` container with `space-y-8` to `space-y-12` vertical cadence.
- **Editorial Plate Behavior:** `Plate I` renders in the desktop rail (`hidden lg:block`) so mobile stays centered on reading and writing.

## Elevation & Depth

Mizan uses flat tonal layering and crisp hairline borders rather than drop shadows. Elevation is declared once per container via a `1px` border (`border-line`); recessed reading moments shift surface tone (`bg-surface-recessed`) instead of adding nested borders or shadows.

## Shapes

- **Primary Containers (`rounded-xl`, `12px`):** Scenario folio, reflection thread, composer panel, triad/matrix panels, degree cards, and editorial plates.
- **Inputs (`rounded-lg`, `8px`):** Observation textarea.
- **Matrix Cells (`rounded-md`, `6px`):** Scale x Tier indicator tiles (`24px` compact, `36px` full).
- **Buttons, Filter Tracks & Toggle (`rounded-full`):** Primary and secondary actions, theme toggle button, and filter segmented control.

## Components

- **Navigation (`components/TopBar.tsx`):** Serif wordmark, centered tab strip with flush `2px` bottom active indicator (`bg-accent`), circular `36px` Daylight/Evening icon toggle, and contextual primary pill CTA.
- **Scenario Folio & Exchange (`components/TrainingFloor.tsx`):** Single-surface reading folio above an exchange thread where mentor replies use `bg-surface-recessed` with expandable calibration notes. Includes `⌘↵ / Ctrl+Enter` composer submission and dismissible first-run welcome note.
- **Perception Triad (`components/TriadDiagram.tsx`):** Equilateral SVG radar instrument driven solely by CSS custom properties (`var(--accent)`, `var(--line)`, `var(--canvas)`, `var(--ink-secondary)`) so it adapts automatically between themes.
- **Range Matrix (`components/RangeMatrix.tsx`):** 4 scales x 5 ambiguity tiers table with explicit text legend labels (Active slot, Completed, Refined) alongside ring/fill distinctions.
- **Editorial Plates (`components/EditorialPlate.tsx`):** Local static images (`still-tea`, `ink-balance`, `courtyard-light`) inside fixed aspect frames (`4/3` or `16/9`) with italic serif captions and graceful fallback UI on error.
- **Backup & Ledger Controls (`components/StudyLedgerView.tsx`):** Scale filter pills, expandable dialogue records, Markdown export, JSON backup export/import, and two-step reset confirmation.

## Do's and Don'ts

- **Do** declare elevation once (`border-line` without competing shadows) and preserve `max-w-[65ch]` reading measure.
- **Do** keep browser chrome themed (`::selection`, `caret-color`, `:focus-visible`, `underline-offset`, thin scrollbars).
- **Do** provide text legends and ARIA labels alongside color states on matrix cells and triad charts.
- **Don't** add eyebrow kickers above page headings.
- **Don't** prefix non-sequential section headings with decorative `01. / 02. / 03.` numbers.
- **Don't** use one-sided colored accent bars on rounded cards or nest bordered cards inside bordered cards.
- **Don't** hardcode hex colors inside component JSX; update tokens in `app/globals.css` instead.
