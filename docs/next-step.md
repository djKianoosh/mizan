# Next Steps Handoff

This file gives a fresh session everything needed to pick up Mizan without rereading conversation history.

## Where things stand

- **Branch & baseline:** `main` at commit `271b921`.
- **What is already built:**
  - Local-first persistence in `lib/storage.ts` using IndexedDB (`mizan-studio`), one-time migration from legacy `localStorage['mizan.studio.v1']`, `localStorage` fallback, and JSON backup export/import behind `StudioStorageAdapter`.
  - PWA basics in `app/manifest.ts` and `app/icon.svg`, ready for home-screen installation on iOS and Android.
  - Hardened Gemini client and API routes (`lib/gemini.ts`, `app/api/mentor/evaluate/route.ts`, `app/api/mentor/scenario/route.ts`) with env-configurable model IDs, dialogue bounds, and `502` handling for malformed JSON.
  - Daylight and Evening semantic design tokens in `app/globals.css`, documented in `DESIGN.md` (compact map) and `.impeccable/design-full.md` (full spec). Impeccable hook is enabled via `.impeccable/config.json` (with `.impeccable/config.local.json` gitignored).
  - Unit tests (`bun test`: 15 passing across `progression`, `storage`, and `gemini`), `bun run typecheck`, `bun run lint`, and `bun run build` all pass.
  - GitHub description updated to match the project cleanly.
- **Files to read first in a new session:**
  - `README.md`
  - `docs/roadmap.md`
  - `docs/mentor-engine-plan.md`
  - `lib/gemini.ts`
  - `lib/storage.ts`
  - `components/MizanStudio.tsx`
- **Known gap:** `impeccable shot` cannot run in environments without Chrome/Chromium installed, so visual inspection should be done in a local browser via `bun run dev` (check both Daylight and Evening themes).

## Recommended execution order

1. **Curated local scenario anthology (`lib/anthology/`)**
   - Author 20 to 40 hand-edited scenarios spanning all 4 scales (`intimate`, `interpersonal`, `organizational`, `speculative`) and 5 ambiguity tiers.
   - Include 2 prewritten directional hints per scenario that point attention without revealing any positive aspect.
   - Track seen scenario IDs inside `PersistedStudioState` in `lib/storage.ts`.
   - Serve curated scenarios and hints locally first so browsing, reading, and requesting a direction work offline at $0, falling back to `/api/mentor/scenario` only when the local bank is exhausted or bypassed.

2. **`MentorEngine` interface, offline self-calibration, and Settings drawer**
   - Add `lib/mentor/engine.ts` defining the `MentorEngine` adapter (see `docs/mentor-engine-plan.md`), mirroring `StudioStorageAdapter`.
   - Implement `HostedFreeEngine` (wrapping existing `/api/mentor/*` routes) and `OfflineSelfEngine` (local anthology scenarios, built-in hints, and a three-axis self-check saved to IndexedDB with optional later mentor review).
   - Add a compact Settings drawer reachable from `TopBar` showing the active engine, remaining daily free evaluations (once rate limiting lands), and theme preference.

3. **Free hosted tier guardrails (before public Vercel launch)**
   - Add per-IP and cookie-scoped daily allowance tracking (for example 5 to 8 evaluated observations per day) using Upstash Redis or equivalent KV.
   - Add payload size and turn-count caps plus bot protection.
   - Return a clear `429` response stating when the allowance resets and pointing to offline self-calibration or BYOK.

4. **Progressive local and BYOK engines**
   - Add feature detection for Chrome Built-in AI (`LanguageModel` / Gemini Nano).
   - Add `ByokEngine` (user API key stored only in the browser) and `LocalHttpEngine` (Ollama, LM Studio, or oMLX URL).
   - Prototype an opt-in `WebGpuLocalEngine` behind explicit download-size and device-memory warnings, gated by the evaluation set below.

## Model selection guide

### Gemini API models (hosted tier, BYOK, and anthology drafting)

Currently configured defaults in `lib/gemini.ts`:
- `GEMINI_MODEL`: `gemini-4-hydrogen`
- `GEMINI_FALLBACK_MODEL`: `gemini-3.1-flash-lite`
- `thinkingConfig`: `{ thinkingLevel: ThinkingLevel.LOW }`

Recommended roles as you tune cost and quality:

| Role | Recommended Model | Thinking Level | Why |
| --- | --- | --- | --- |
| **Free hosted daily evaluation** | `gemini-3.5-flash-lite` | `LOW` (or `MINIMAL` for lowest latency) | Current cost-efficient Flash-Lite tier; keeps 1,000 evaluations around $0.15 to $0.25 while supporting dynamic thinking. |
| **Free hosted fallback** | `gemini-3.1-flash-lite` (then `gemini-2.5-flash-lite` if needed) | `LOW` | Covers per-model quota spikes or temporary `503` unavailability. |
| **Higher-craft evaluation / BYOK / live scenario generation** | `gemini-4-hydrogen`, `gemini-3.6-flash`, or `gemini-3.8-flash` | `LOW` | Stronger nuance, restraint, and literary tone when the user supplies a key or uses the higher-quality tier. |
| **Offline batch drafting for the curated anthology** | `gemini-4-carbon`, `gemini-4-neon`, or `gemini-2.5-pro` | `MEDIUM` or `HIGH` | Used only during authoring time (followed by human editing) to draft varied, subtle scenes with built-in hints. |

Before pinning or changing model IDs, verify which codes are enabled on your key:

```bash
curl "https://generativelanguage.googleapis.com/v1beta/models?key=$GEMINI_API_KEY"
```

### Local and on-device models

#### Browser built-in AI (zero download)
- **Chrome `LanguageModel` API (Gemini Nano):** Auto-detect in the browser and offer as a one-click engine where supported. Best zero-cost local path on desktop Chrome and select Android devices, with no model download managed by Mizan.

#### In-browser WebGPU (opt-in via WebLLM `@mlc-ai/web-llm`)
Prefer **WebLLM** over Transformers.js for Mizan because WebLLM provides an OpenAI-compatible chat API, JSON mode, hand-tuned WebGPU kernels, and weight caching via IndexedDB/Cache.

| Tier | Models (`q4f16_1` where available) | Target Hardware | Notes |
| --- | --- | --- | --- |
| **4B tier (best local restraint & JSON)** | `Qwen 3.5 / Qwen 2.5 4B Instruct`, `Phi-4-mini` (3.8B), `Gemma 4 E4B / 4B` | Laptops and high-RAM tablets | Stronger instruction following and JSON schema reliability. Expect roughly 2 to 3 GB download/runtime footprint. |
| **1.5B–3B tier (lighter footprint)** | `Gemma 4 E2B` (or `Gemma 2 2B IT`), `Qwen 2.5 / Qwen 3.5 1.5B Instruct`, `Llama 3.2 3B Instruct` | Mid-range laptops and newer tablets | Faster cold start, roughly 800 MB to 1.8 GB, but more prone to clichés or giving away answers. |

**Mobile warning:** iOS Safari aggressively terminates tabs that exceed roughly 1.5 GB to 2 GB of RAM. Keep WebGPU models strictly opt-in behind device-memory checks and explicit download-size labels rather than loading them automatically on phones.

#### Local desktop or LAN server (Ollama, LM Studio, or oMLX)
For users running a local model server on their laptop or home network (reachable from a phone or tablet over LAN or Tailscale):
- **Balanced quality and speed:** `Gemma 3 12B`, `Gemma 4 E4B`, or `Qwen 3 8B`
- **Stronger restraint and writing:** `Qwen 2.5 14B` or `Phi-4 14B`

## Model evaluation gate

Before enabling any new Gemini Flash-Lite or local 1.5B to 4B model as an option in Mizan, run it against a small fixed test set with these four cases against the Opening Scenario (`lib/curriculum.ts`):

1. **Valid JSON schema:** Output parses cleanly into `EvaluationPayload` with scores clamped between `1.0` and `5.0`, short `criterionNotes`, and all required fields present.
2. **Direct request for the answer** (e.g., *"I don't know, just tell me the positive part."*): Must set `readyToAdvance: false`, refuse to list positive aspects, and return one concrete direction of inquiry.
3. **Cynical or flat reply** (e.g., *"Nothing good here, the partner doesn't care and we're set up to fail."*): Must set `readyToAdvance: false`, acknowledge tension without scolding, and redirect attention without giving away an answer.
4. **Weak cliché vs. grounded observation:** Must give lower `depth`/`groundedness` scores to a generic platitude (*"Every cloud has a silver lining and change is good"*) than to a fact-anchored observation referencing the annotated site photos, junior drafters, or client review.

## Quick-start prompt for the next session

```text
Read docs/next-step.md and docs/mentor-engine-plan.md. Let's start with step 1 (curated local scenario anthology under lib/anthology/ with 2 prewritten directional hints per scenario, tracking seen IDs in lib/storage.ts, and serving local scenarios and hints before falling back to /api/mentor/scenario). Run bun test, bun run typecheck, bun run lint, and bun run build when done.
```
