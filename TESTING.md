# Testing checklist (simple steps)

Legend: ✅ tested by me · ⬜ please test on your phone · ❌ known not working

## What I tested (in the sandbox)
- ✅ `npm run lint` (type check): 0 errors. `npm run build`: OK.
- ✅ Web app unchanged: landing screen of the mobile-app web build is **pixel-identical** to the original at 390×844 and 1440×900.
- ✅ Production server starts with `PORT`, `/api/health` works, CORS answers `https://localhost` and refuses unknown origins.
- ✅ APK builds, package `com.nexusai.smartcommunity`, name "Nexus AI", permissions: internet, network state, camera, microphone; app files are inside the APK; no server code or API keys inside.

## Laptop phase — what I tested (Linux sandbox)
- ✅ Electron desktop shell started under a virtual screen and loaded the real app: login works, session survives restart, 3D Digital Twin renders (WebGL), no JavaScript errors.
- ✅ Screens compared with the original at 1440×900: landing, Super Admin dashboard and Smart Water differ by only 0.05–0.2 % of pixels (live clocks/counters). 3D Twin shows the same scene.
- ✅ Packaged app (asar 4.4 MB, no stray libraries) launched from the packaged folder.
- ✅ Browser (PWA): service worker active, manifest valid, page reopens with the network off, `/api` not cached.
- ⬜ Windows `.exe` and macOS `.dmg` are built by GitHub Actions — see the run result in the final report; I could not run them on real Windows/Mac.

### Please test on your laptop
1. Download the installer (README.md → "Install the desktop app"), install, open.
2. Enter as System, visit every tab; open 3D Digital Twin (as Priya or Facility Manager).
3. AI Gate & Security → allow camera → check preview. (macOS: allow camera when macOS asks.)
4. Export PDF (Executive Analytics) → a "save" is expected; CSV export needs the backend.
5. Close and reopen: you stay signed in. Disconnect Wi-Fi and reopen: it still opens.
6. Tell me Windows/macOS version and anything that looks different from AI Studio.

### Desktop limits
- ❌ "Sign in with Google" popup — same limitation as Android (needs a separate approved fix).
- ❌ Local ESP32 over http:// from the desktop app — Phase 6 (will use the app's own networking).
- ⚠ Installers are **unsigned**: Windows SmartScreen and macOS Gatekeeper will warn (steps in README). Signing needs a Windows certificate / Apple Developer account.
- ⚠ Desktop and PDF/CSV: files download normally (no Share sheet needed).

## NOT tested (no phone/emulator here)
- ⬜ Installing and opening the APK. ⬜ Every screen on a real phone (3D Digital Twin speed!).
- ⬜ Camera / microphone permission prompt and face sign-in / AI Security webcam.
- ⬜ Saving PDF (Executive Analytics → Export PDF) and CSV (Export Reports) → Share sheet.
- ⬜ Payments → statement / receipt "Print / Save as PDF" → makes a PDF and opens Share.
- ⬜ Offline opening (no Wi-Fi): app should open and show demo data.
- ❌ "Sign in with Google" — will not work yet inside the app (Google blocks pop-ups in app web views). Needs a native sign-in plugin + your Firebase console steps (Phase 2b, needs your input). Demo / registered-account login works.
- ❌ Push notifications, Local ESP32 over Wi-Fi, real offline sync — later phases.

## Test on your Android phone (≈10 minutes)
1. Install the APK (README.md) and open it. You should see the same landing page as the web app.
2. Tap **Enter as System** (Super Admin). Open the menu (burger icon) and visit every tab. Note any tab that is blank, slow or looks different from the web.
3. Open **3D Digital Twin**. Rotate with one finger, zoom with two. Note if it is very slow.
4. Sign out → **Enter as Harsh** → Resident Today. Check it loads.
5. **Executive Analytics → Export PDF** and **Export Reports → CSV**: a Share sheet should appear.
6. **Payments** → open a receipt → **Download** button: a Share sheet with a PDF should appear.
7. **AI Gate & Security**: allow the camera when asked; check the camera preview.
8. Turn on Airplane mode, close and reopen the app: it should still open.
9. Tell me: phone model, Android version, and anything that looked or behaved differently.

Features that need the hosted backend (AI Copilot, server ESP32 readings, camera pairing, CSV) only work after `DEPLOY_BACKEND.md` is done and the APK is rebuilt with the URL.
