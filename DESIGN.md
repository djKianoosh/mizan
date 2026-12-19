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

<!-- impeccable:design-map -->
Name: Mizan
Colors: celadon-pine #1b4d3e, celadon-pine-deep #143b2f, celadon-mist #e9f0ec, antique-ochre #865c22, terracotta-alert #9b3a2a, terracotta-wash #fbf4f2, stone-canvas #f6f7f4, paper-white #ffffff, linen-recessed #f2f4f0 (+8 more in the frontmatter)
Fonts: Fraunces (display, title); Plus Jakarta Sans (body, label); IBM Plex Mono (index)
Type sizes: display 2.25rem, title 1.25rem, body 1rem, label 0.75rem, index 0.75rem
Spacing: tight 8px, base 16px, panel 20px, folio 24px, folio-lg 32px
Radius: md 6px, lg 8px, xl 12px, pill 9999px
North Star: "The Quiet Study Folio"
Rules:
- The No-Hardcoded-Hex Rule. UI components reference semantic Tailwind utilities (`bg-canvas`, `bg-surface`, `text-ink`, `text-accent`, `border-line`, etc.) or CSS custom properties (`var(--accent)`), never raw hex values.
Don't:
- Don't add eyebrow kickers above page headings.
- Don't prefix non-sequential section headings with decorative `01. / 02. / 03.` numbers.
- Don't use one-sided colored accent bars on rounded cards or nest bordered cards inside bordered cards.
- Don't hardcode hex colors inside component JSX; update tokens in `app/globals.css` instead.
Do:
- Do declare elevation once (`border-line` without competing shadows) and preserve `max-w-[65ch]` reading measure.
- Do keep browser chrome themed (`::selection`, `caret-color`, `:focus-visible`, `underline-offset`, thin scrollbars).
- Do provide text legends and ARIA labels alongside color states on matrix cells and triad charts.
Map: app/globals.css
Map: components/TopBar.tsx
Map: components/TrainingFloor.tsx
Map: components/TriadDiagram.tsx
Map: components/RangeMatrix.tsx
Map: components/EditorialPlate.tsx
Map: components/StudyLedgerView.tsx
Full: .impeccable/design-full.md (read a section when you need its detail)
