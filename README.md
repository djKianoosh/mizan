# Mizan

Mizan is a contemplative training studio for **grounded positivity**—the trained capacity to spot concrete, workable possibilities inside ambiguous situations without denying difficulty or settling for forced cheerfulness.

Instead of handing over affirmations or listing silver linings, Mizan treats perception like a physical discipline: you examine a scene, name one grounded opening and why it holds up, and a calm mentor tests your observation with a single focused question.

---

## Philosophy

Most "positivity" tools slip into denial, clichés, or passive consumption. Mizan takes the opposite stance:

- **Grounded, not toxic:** Hardship and tension stay on the table. Value has to connect to facts actually present in the scene.
- **Earned, not handed over:** The mentor never lists the positive aspects first—even when asked for the answer or when you feel stuck. You get a direction of inquiry, not a solution.
- **Subtle lineages, no lectures:** Prompts and reflections draw quietly from Persian mysticism (Rumi, Hafez, Attar), Taoism and *wu wei*, Bahá'í principles of detachment and unity in variety, and martial balance—shaping the pacing without quoting textbooks.

---

## How the Studio Works

1. **Training Floor** — Read one ambiguous scenario at a time, write a concrete observation (`⌘↵` / `Ctrl+Enter` to submit), or request a directional hint if you are stuck. Once you identify a grounded angle, you can refine it further or record the study and advance.
2. **Perception Triad** — Every evaluated response is scored quietly from `1.0` to `5.0` across three axes:
   - **Groundedness:** Anchored in observable details rather than wishful rescues.
   - **Depth:** Moves past clichés toward a specific leverage point or opening.
   - **Alignment:** Clear-eyed composure rather than anxious denial or forced optimism.
3. **Range & Balance (4 Scales × 5 Ambiguity Tiers)** — Scenarios rotate across *Intimate*, *Interpersonal*, *Organizational*, and *Speculative & Historical* scales, and adapt upward or downward across five ambiguity tiers (*Clear Ground* → *Still Center*).
4. **Five Degrees of Steadiness** — Progression from *Novice Observer* to *Clear Mirror* requires breadth across scales, refined multi-turn studies, and sustained triad calibration—not raw volume.
5. **Study Ledger** — Keeps a local archive of every completed study, expandable dialogue transcripts, Markdown export, and JSON backup/restore.

---

## Architecture & Local-First Storage

Mizan is built to start with zero friction—no account wall in front of Study 01.

- **Client-side storage (`lib/storage.ts`):** All state lives locally in the browser using **IndexedDB** (`mizan-studio`), with automatic one-time migration from legacy `localStorage['mizan.studio.v1']` and transparent fallback to `localStorage` in restricted environments.
- **Backups:** Users can export their full studio state as JSON (and import it back on another browser or device), or export a readable Markdown ledger.
- **Future-ready boundary:** Persistence runs behind the `StudioStorageAdapter` interface (`load`, `save`, `clear`), leaving room for optional account-based cloud sync later without refactoring UI components or committing to a hosting/database provider today.
- **Packaging:** Configured for web-first deployment on **Vercel** (with `output: 'standalone'` also ready for self-hosted Docker) and ships a web app manifest (`app/manifest.ts`) and geometric emblem (`app/icon.svg`) for home-screen installation as a PWA.

---

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) (recommended) or Node.js 20+
- A [Gemini API key](https://aistudio.google.com/apikey)

### Local Setup

```bash
bun install
cp .env.example .env.local
```

Edit `.env.local` and set `GEMINI_API_KEY`:

```env
GEMINI_API_KEY="your-gemini-api-key"

# Optional model overrides
# GEMINI_MODEL="gemini-4-hydrogen"
# GEMINI_FALLBACK_MODEL="gemini-3.1-flash-lite"
```

Start the development server:

```bash
bun run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Scripts

| Command | Purpose |
| --- | --- |
| `bun run dev` | Start Next.js dev server |
| `bun run build` | Production build |
| `bun run start` | Run built production server |
| `bun test` | Run unit tests (`progression`, `gemini`, `storage`) |
| `bun run typecheck` | Run `tsc --noEmit` |
| `bun run lint` | Run ESLint across the repository |

### Deployment

- **Vercel:** Connect the repository, configure `GEMINI_API_KEY` (and optional `GEMINI_MODEL` / `GEMINI_FALLBACK_MODEL`) in Environment Variables, and deploy.
- **Docker / Self-Hosted:** `next.config.ts` sets `output: 'standalone'` so the production bundle runs cleanly in a minimal Node/Bun container.

---

## Repository Map

```text
app/
  api/mentor/evaluate/route.ts   # Evaluates observations & hint requests (JSON schema)
  api/mentor/scenario/route.ts   # Composes adaptive scenarios across scales & tiers
  globals.css                    # Semantic design tokens (Daylight & Evening themes)
  icon.svg                       # Minimal plumb/balance emblem
  layout.tsx                     # Font loading, metadata, no-flash theme bootstrap
  manifest.ts                    # PWA manifest
  page.tsx                       # Studio entry route
components/
  MizanStudio.tsx                # Top-level state, storage, URL sync, theme control
  TopBar.tsx                     # Header navigation & theme toggle
  TrainingFloor.tsx              # Active study folio, mentor thread, composer, rail
  RangeBalanceView.tsx           # Triad detail, interactive 4×5 matrix, five degrees
  StudyLedgerView.tsx            # Filterable archive, Markdown export, JSON backup/import
  MethodView.tsx                 # Calibration criteria, lineages, ambiguity tiers
  TriadDiagram.tsx               # SVG triangular radar instrument
  RangeMatrix.tsx                # Scale × tier grid component
  EditorialPlate.tsx             # Framed editorial photography plates
lib/
  curriculum.ts                  # Opening scenario, scales, tiers, degrees, lineages
  gemini.ts                      # Gemini client, system prompt, schemas, fallback logic
  progression.ts                 # Validation, triad averages, adaptive tiering, export
  storage.ts                     # IndexedDB + legacy migration + backup helpers
  types.ts                       # Core domain types
  *.test.ts                      # Unit test suites
```

---

## Roadmap

- **Curated Scenario Anthology:** Hand-edited core studies across all 4 scales × 5 tiers blended with adaptive generation to prevent repetitive tropes and cut API costs.
- **Bring Your Own Situation:** Apply the same non-toxic, no-handed-answers inquiry to real situations from your day with clear privacy and non-therapy boundaries.
- **One Shared Daily Study:** A single daily scene for everyone that unlocks anonymized perspectives from other practitioners *only after* you submit your own.
- **Spaced Revisit:** Resurface earlier studies after 30 days to compare Day 1 and Day 30 perception side by side.
- **Public API Guardrails:** Rate limiting, turn caps, and streaming responses before opening to wide public traffic.
- **Optional Cloud Sync:** Plug a remote adapter into `StudioStorageAdapter` for users who want cross-device sync without breaking local-first defaults.
