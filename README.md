# Nexus AI Smart Community — web, Android (and later desktop / iPhone)

One codebase (React + Vite). Original design is untouched — see `CLAUDE.md` for the rules.

## Status
| Platform | Status |
|---|---|
| Browser (web) | Works as before (`npm run dev`) |
| Android | Debug APK built: `releases/nexus-ai-debug.apk` (see TESTING.md — not yet tested on a phone) |
| Windows / macOS | Not started (Phase 4) |
| iPhone | Postponed (needs a Mac) |

## Install the Android app on your phone (easy way)
1. On the phone: **Settings → Security (or Apps) → allow "Install unknown apps"** for the app you use to open the file (Chrome, Files, Drive…).
2. Download `releases/nexus-ai-debug.apk` from GitHub (open the file page → **Download**) and send it to the phone (WhatsApp, Drive, USB, email).
3. Tap the file → **Install** → **Open**.
4. Allow **Camera** / **Microphone** when asked (needed for face sign-in and cameras).

This is a *debug-signed test build*. It is fine for your own phones, not for Google Play.

## Run the web app on your computer
1. Install Node.js 22.
2. `npm install`
3. `npm run dev` then open http://localhost:3000
4. Put your Gemini key in `.env.local` as `GEMINI_API_KEY=...` (server side only).

## Build the Android APK yourself
Needs: Node 22, Java 21, Android SDK (platform 36, build-tools 36.0.0).
1. `npm install`
2. Optional, to connect the app to your hosted backend (see `DEPLOY_BACKEND.md`):
   ```bash
   export VITE_API_BASE_URL=https://YOUR-BACKEND-URL
   ```
3. Set the SDK path: `echo "sdk.dir=/path/to/android-sdk" > android/local.properties`
4. Build:
   ```bash
   npm run android:apk
   ```
5. The APK is `android/app/build/outputs/apk/debug/app-debug.apk`.

## Important: the app needs a hosted backend for some features
Phones cannot run `server.ts`. Without `VITE_API_BASE_URL` the APK still opens and shows all screens and demo data, but these show fallbacks: AI Copilot/forecasts, server-based ESP32 readings, camera pairing, hardware control, CSV export. See `DEPLOY_BACKEND.md`.

## Folder guide
- `src/` — original app (only small, approved edits: API address, PDF/CSV save on phones)
- `src/platform/` — new helper code for phone/desktop (API address, save & share files)
- `android/` — Android project (Capacitor)
- `server.ts`, `Dockerfile` — backend
- `design-reference/` — screenshots of the original app
- `tools/` — old AI Studio helper scripts (moved, not deleted)
