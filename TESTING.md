# Testing checklist (simple steps)

Legend: ✅ tested by me · ⬜ please test on your phone · ❌ known not working

## What I tested (in the sandbox)
- ✅ `npm run lint` (type check): 0 errors. `npm run build`: OK.
- ✅ Web app unchanged: landing screen of the mobile-app web build is **pixel-identical** to the original at 390×844 and 1440×900.
- ✅ Production server starts with `PORT`, `/api/health` works, CORS answers `https://localhost` and refuses unknown origins.
- ✅ APK builds, package `com.nexusai.smartcommunity`, name "Nexus AI", permissions: internet, network state, camera, microphone; app files are inside the APK; no server code or API keys inside.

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
