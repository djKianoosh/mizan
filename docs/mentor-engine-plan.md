# Local-First Mentor Engine Plan

## The problem

Storage in Mizan is already free and local. Study history, drafts, and progress stay inside the browser through IndexedDB (`lib/storage.ts`), with JSON backup export and import for moving between devices.

Inference is where local-first gets tricky. Right now both API routes (`/api/mentor/scenario` and `/api/mentor/evaluate`) require a single server-side `GEMINI_API_KEY`. That works fine for a personal deployment, but it creates two problems if anyone should be able to open Mizan on a phone or tablet for free:

1. **Cost and abuse risk:** Leaving an unauthenticated LLM endpoint open to the public exposes the owner's API key to unbounded usage.
2. **Offline and mobile fragility:** A visitor on a train or plane loses the ability to load the next scenario or receive a directional hint.

## Why a tiny in-browser model is not enough by itself

Running a quantized 1B to 3B parameter model inside the browser is possible through WebLLM (`@mlc-ai/web-llm`) or Transformers.js (ONNX Runtime Web), and Chrome exposes its built-in `LanguageModel` API (Gemini Nano) on supported devices. Even so, making a bundled browser model the default engine falls short for mobile visitors for two reasons:

- **Mobile memory limits and download size:** Quantized 1.5B to 3B models require an 800 MB to 2 GB download plus substantial runtime memory. Mobile browsers, especially iOS Safari, aggressively terminate tabs that cross roughly 1.5 GB to 2 GB of RAM.
- **Model restraint on the core task:** Mizan asks the mentor to withhold answers even when asked directly, avoid clichés and forced cheerfulness, keep prose concise, and emit valid structured JSON scores across Groundedness, Depth, and Alignment. Models in the 1B to 2B range struggle with restraint and often slip into sycophancy or bulleted silver linings.

An in-browser model belongs as an opt-in offline option on capable devices, while everyday mobile and tablet visitors need a lighter path that works immediately.

## Architecture: a pluggable `MentorEngine`

Just as persistence sits behind `StudioStorageAdapter` in `lib/storage.ts`, inference should sit behind a single interface (planned path: `lib/mentor/engine.ts`). Components call the interface instead of calling `/api/mentor/*` directly.

```ts
export type MentorEngineId =
  | 'hosted-free'
  | 'offline-self'
  | 'browser-builtin'
  | 'webgpu-local'
  | 'byok'
  | 'local-http';

export interface MentorCapabilities {
  canGenerateScenarios: boolean;
  canEvaluateObservations: boolean;
  requiresNetwork: boolean;
  estimatedDownloadMb?: number;
}

export interface MentorEngine {
  id: MentorEngineId;
  label: string;
  isAvailable(): Promise<boolean>;
  getCapabilities(): MentorCapabilities;
  getNextScenario(input: ScenarioRequest): Promise<Scenario>;
  getDirectionHint(input: HintRequest): Promise<DirectionHint>;
  evaluateObservation(input: EvaluationRequest): Promise<EvaluationPayload>;
}
```

## Five-layer strategy

Combining five small layers lets anyone open Mizan on a phone and practice right away while keeping hosting costs near zero.

### 1. Curated local scenario anthology with built-in hints

Currently, `/api/mentor/scenario` spends an LLM call just to invent each new scene. Shipping 40 to 60 hand-edited scenarios across all four scales and five ambiguity tiers removes that call for most sessions. Each curated scenario includes two prewritten directional hints that nudge attention without giving away an answer.

- Works on phones, tablets, and offline sessions at $0.
- Keeps writing quality consistent and avoids repetitive generated tropes.
- Lets the app fall back to generated scenarios only after a user works through the local bank or explicitly requests a fresh scene.

### 2. Free hosted daily tier

One Mizan evaluation sends roughly 600 input tokens and returns roughly 220 output tokens. On a Flash-Lite tier model, 1,000 evaluations cost roughly $0.15 to $0.25. Putting a modest daily allowance (5 to 8 evaluated observations per day per visitor) behind server-side rate limiting and bot protection keeps public hosting affordable.

A daily limit also fits the practice itself, since grounded perception improves through steady daily reps rather than bingeing dozens of scenarios at once.

### 3. Offline self-calibration mode

When a visitor is offline or hits the free daily limit without configuring a key, Mizan should still stay usable:

- Load the next curated scenario from the local bundle.
- Reveal either prewritten directional hint on request.
- Let the user save their observation in IndexedDB alongside a short three-axis self-check (Groundedness, Depth, Alignment).
- Offer a "Request Mentor Review" button on saved self-calibrated studies once the device is back online.

### 4. Progressive on-device browser AI

Where hardware allows, the app can offer zero-server evaluation without forcing every visitor to download weights:

- **Chrome Built-in AI (`LanguageModel` / Gemini Nano):** Auto-detect availability and offer a one-click option with zero extra download.
- **Opt-in WebGPU local model (WebLLM or Transformers.js):** Hide behind an explicit toggle in Settings that states the download size and checks WebGPU support and device memory before downloading.

### 5. BYOK and local HTTP endpoints

Power users who want unlimited evaluations or complete privacy can configure either:

- **Bring Your Own Key (BYOK):** Enter a Gemini, OpenAI, or OpenRouter API key stored only in the browser and sent directly from the client.
- **Local HTTP endpoint:** Point Mizan at an Ollama or LM Studio server running on the user's computer or home network.

## Implementation milestones

### Milestone 1: Curated anthology and hints
- Author an initial set of 20 to 40 scenarios spanning all four scales and five ambiguity tiers, each with two directional hints.
- Store them in a typed module under `lib/anthology/` and track seen scenario IDs inside `PersistedStudioState`.
- Serve scenarios and hints locally first, using `/api/mentor/scenario` only when the local bank is exhausted or bypassed.
- **Done when:** A visitor can start, read, request a hint, and advance across studies with no `GEMINI_API_KEY` set and no network requests for scenario generation.

### Milestone 2: Rate-limited free hosted tier
- Add per-IP and cookie-scoped daily allowance tracking on `/api/mentor/evaluate` and `/api/mentor/scenario` (using a lightweight store such as Upstash Redis or equivalent edge KV when deploying publicly).
- Add payload size and turn-count limits plus clear HTTP `429` responses stating when the daily allowance resets.
- Default the free hosted route to a low-cost Flash-Lite model while keeping `GEMINI_MODEL` configurable for self-hosters.
- **Done when:** Exceeding the daily allowance returns a calm message pointing users to offline self-calibration or BYOK rather than a generic error.

### Milestone 3: `MentorEngine` adapter, offline self-calibration, and Settings drawer
- Extract the existing `/api/mentor/*` client calls behind `MentorEngine` (`HostedFreeEngine` and `OfflineSelfEngine`).
- Add a compact Settings drawer (reachable from the header) displaying the active engine, remaining daily free evaluations, and theme preference.
- Support saving self-calibrated observations offline and marking them ready for later mentor review.
- **Done when:** Toggling airplane mode on a mobile viewport lets a user finish a curated study, self-check it, store it in the ledger, and optionally evaluate it once back online.

### Milestone 4: On-device AI and BYOK providers
- Add browser feature detection for `LanguageModel` (Gemini Nano) and register a `BrowserBuiltinEngine`.
- Add a `ByokEngine` (browser-only key storage) and an optional `LocalHttpEngine` for Ollama-compatible endpoints.
- Prototype an opt-in `WebGpuLocalEngine` behind explicit size and device warnings, testing prompt adherence on a small 3B-class model to verify it refuses to hand over answers.
- **Done when:** Users past the free daily allowance can switch engines in Settings without losing progress or reloading the page.

## Verification strategy

- Unit-test engine selection, anthology rotation without repetition, and offline-to-online review queue transitions with `bun test`.
- Build a small prompt-evaluation set (covering grounded answers, clichés, cynical replies, and requests for the answer) to check every candidate local or small model before enabling it in the UI.
- Verify memory behavior and layout on iOS Safari and Android Chrome before surfacing WebGPU downloads to mobile devices.
