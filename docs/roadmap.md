# Roadmap

Mizan is developed in small, practical phases. The priority is keeping the app useful, calm, and sustainable to run before adding accounts or social features.

## Already shipped

- Core Training Floor loop with calm, answer-withholding mentor evaluation across Groundedness, Depth, and Alignment.
- Adaptive progression across four life scales (*Intimate*, *Interpersonal*, *Organizational*, *Speculative & Historical*), five ambiguity tiers, and five mastery degrees.
- Local-first persistence using IndexedDB (`lib/storage.ts`) with automatic migration from legacy `localStorage`, JSON backup export/import, and Markdown ledger export.
- PWA manifest and geometric emblem (`app/manifest.ts`, `app/icon.svg`) ready for home-screen installation.
- Daylight and Evening themes mapped to semantic CSS tokens (`app/globals.css`), documented in `DESIGN.md`.
- URL-synced navigation across views, keyboard submission (`⌘↵` / `Ctrl+Enter`), and confirmation guards before discarding unfinished studies.

## Near-term priorities

Detailed architecture and milestones for keeping Mizan free and usable on phones and tablets live in [mentor-engine-plan.md](mentor-engine-plan.md).

- **Curated scenario anthology:** Hand-edited core studies across all 4 scales × 5 tiers with built-in directional hints, blended with generated scenes to keep writing sharp and reduce API cost.
- **Public API guardrails:** Daily free allowance, rate limiting, turn caps, and low-cost default routing before opening the hosted site to broad public traffic.
- **Offline self-calibration:** Complete curated studies without a connection using a three-axis self-check, with optional mentor review once back online.
- **Pluggable `MentorEngine` and Settings drawer:** Support free hosted evaluations, offline mode, browser built-in AI, BYOK, and opt-in WebGPU local models behind one interface.

## Product depth for daily practice

- **Bring Your Own Situation:** Apply the same grounded, non-sycophantic inquiry to real situations from your own day, paired with clear privacy defaults and non-therapy boundaries.
- **One Shared Daily Study:** Publish a single daily ambiguous scene for everyone. Anonymized perspectives from other practitioners unlock only after you submit your own observation.
- **Spaced revisit:** Resurface an earlier study after 30 days so you can answer fresh and compare your Day 1 and Day 30 observations side by side.
- **Ledger pattern reflections:** Periodic summaries highlighting which philosophical lenses and scales you rely on most and which areas remain underpracticed.

## Longer-term platform work

- **Streaming mentor responses:** Reduce perceived wait time during live evaluation turns.
- **Optional cloud sync:** Add an account-backed adapter implementing `StudioStorageAdapter` for practitioners who want automatic cross-device sync, without putting a login wall in front of Study 01.
- **Dedicated deployment hardening:** Structured error monitoring, automated end-to-end tests across mobile viewports, and visual regression checks.
