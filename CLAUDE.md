# CLAUDE.md — Working rules for Nexus AI (multi-platform)

This project is **Nexus AI Smart Community**, originally built in Google AI Studio
(React 19 + Vite + TypeScript + Tailwind 4, Express `server.ts`, Firebase, three.js
Digital Twin, ESP32 telemetry). Goal: ONE shared codebase that runs as an Android app,
an iPhone app, a Windows/macOS desktop app, and in a browser — online with full
features, offline with core features.

## THE THREE RULES (from the owner — always apply)

1. **The design must be EXACTLY the same as the Google AI Studio version**: layout,
   colours, fonts, icons, animations, 3D Digital Twin, screens, navigation, features and
   user roles. Do not redesign or "improve" anything.
2. **Ask before making any change to the app's design, features or behaviour, and before
   acting on any suggestion of mine.** Explain *what*, *why* and the *effect*, then WAIT
   for approval. This includes layout changes for small screens, replacing a library or
   service, and removing anything.
3. **If anything is unclear, ask. Do not assume.**

## Scope decision

**iOS is SKIPPED (owner decision).** Targets are Android, Windows, macOS and the browser only. Do not add an iOS project or iOS-specific work unless the owner asks again.

## Hard requirements

- Never put API keys or secrets in the app bundle. AI calls go through a secure backend.
- Never invent sensor values in Local-ESP32 or Firebase mode. Missing/stale/disconnected
  must be shown as such (especially fire detection). Demo data must be labelled "DEMO".
- Do not say something works unless it was tested. Always state what is untested.
- Commit after each phase (once the owner has approved the plan). Build order:
  Android → laptop (Windows/macOS/browser) → iOS, unless the owner says otherwise.
- After every phase: run `npm run lint` (tsc) and `npm run build`, compare screens with
  `design-reference/`, and tell the owner what to test.
- Write README.md and TESTING.md in simple numbered steps — the owner is not a mobile expert.
- Write ESP32 firmware only after the owner confirms the hardware.

## Design reference

`design-reference/` holds screenshots of the ORIGINAL app (desktop 1440×900, mobile
390×844, plus one default screen per role). They were captured in a sandbox with no
internet, so external images (Unsplash avatars, dicebear) and live Firebase data are
missing in them — the owner's own AI Studio screenshots are the better reference for
those. The original source is the ground truth for everything else.

## Project facts (verified by reading the code)

- Entry: `src/main.tsx` → `src/App.tsx`. 17 sidebar tabs (`ActiveTab` in
  `src/components/Sidebar.tsx`), 8 roles (`UserRole` in `src/types.ts`), 3 societies
  (nexus-heights, skyline-residency, greenview-enclave).
- `server.ts` (Express, port 3000) serves the Vite app AND ~34 `/api/*` route registrations: AI chat/
  predict (Gemini + OpenAI), ESP32 ingest/latest/history/SSE stream, camera relay,
  hardware state/gate/pump, RTDB proxy, CSV export. Almost all state is **in memory**.
- Client uses relative URLs (`fetch('/api/...')`, `EventSource('/api/esp32/stream')`) —
  these will not work inside a mobile/desktop shell without a configurable API base URL.
- Sign-in for demo/registered users is **client-side only** (`src/data/demoAccounts.ts`,
  localStorage). Firebase Auth is used only for "Sign in with Google".
- Sensor data paths today: (a) server memory via `/api/esp32/*`, (b) Firebase RTDB project
  `test123-b1f7d` path `devices/ESP32-001` read directly + via `/api/sensor/rtdb`.
- Fonts: system font stack only (no web fonts) → looks different per OS unless decided.
- Leftover helper scripts `patch_*.js`, `test_*.js` in the root are AI Studio artefacts.
  Do not delete without asking (Rule 2).

## Conventions

- Keep the original files' structure; add platform code in new folders
  (`platform/`, `android/`, `ios/`, `desktop/`) so diffs to original UI files stay tiny.
- Any edit to an existing UI file must be justified and pre-approved.
