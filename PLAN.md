# PLAN.md — Nexus AI on Android, iPhone, Windows, macOS and Browser

STATUS: **Phase 1 (API address + backend files), Phase 2 (Android debug APK) and Phase 4 (laptop: Electron + PWA) built — awaiting your device tests. See README.md / TESTING.md.**
Everything below is a proposal. Per Rule 2, nothing marked "NEEDS APPROVAL" is done until approved.

---------------------------------------------------------------------------

## 0. Owner decisions (from the MCQ round)

| Q | Decision |
|---|---|
| 1 Laptop | Both Windows and macOS -> Electron installers for both (built via GitHub Actions). |
| 2 Apple | No Mac -> **iOS postponed** (Phase 5 stays last; revisit when a Mac / cloud Mac + Apple account exists). |
| 3, 22 Android | APK shared directly, **debug-signed** (testing only; not for Play Store). |
| 4 Test phones | Android 13+ and Android 12 or older. No iPhone for now. |
| 5 Backend host | Owner: "you choose". **My recommendation: Google Cloud Run** (same place AI Studio runs it, keeps Express/SSE as-is, secrets in Secret Manager). Needs a billing account - to confirm. |
| 6 Firebase | Keep two projects: Auth/Firestore (`triple-droplet-46shk`) and a separate sensor project (`test123-b1f7d`). |
| 7 Login | Yes: propose cloud accounts (Firebase Auth) for sync **and keep the 1-click demo accounts**. Each change still needs approval. |
| 8 AI keys | **Gemini only**, as backend secret. OpenAI path stays in code but unused/unlisted unless you say otherwise (to confirm). |
| 11 Firmware | Owner: "choose what is best". **My recommendation:** Arduino IDE (most common, easiest to flash); ESP32 writes readings to Firebase RTDB (works from anywhere and offline-tolerant for the apps) AND serves a small local `/readings` JSON endpoint for Local mode. No firmware is written until the hardware is confirmed. |
| 13 Stale limit | Decide with firmware. Placeholder: 15 s. |
| 14 Fonts | Show a side-by-side comparison first, then decide. |
| 15 Images | Bundle copies of Unsplash/avatar images into the app (same look, works offline). |
| 16 Small screens | Keep the original mobile layout exactly. |
| 17 Print | Mobile only: replace `window.print()` with Save PDF / Share. Desktop/browser unchanged. |
| 18 Notifications | Real push for **fire alarms and urgent alerts** (Android FCM, desktop OS notifications; iOS later). |
| 19 Fake labels | Make the sync badge show the **real** online/offline state; add small **DEMO** tags to simulated items (voice, face/ANPR, "98.4% / 6/6 online"). |
| 20 Leftovers | Move `patch_*.js`, `test_*.js`, `bun.lock`, `metadata.json` to `/tools` (nothing deleted). |
| 23 Mode selector | Show a **mock-up of both placements** first (Readings header strip vs Settings panel). |
| 24 Next | Update this plan, then wait for the owner's go. |

### Still open (will ask again)
- **Q9 ESP32 board, Q10 fire sensor, Q12 local HTTP endpoint**: owner does not know yet; ask again later. Phase 6 (firmware) is blocked until then.
- **Q21 Offline feature list** was skipped. My proposed list (not yet approved): sign-in with a previously used account; resident dashboard and invoices; complaints / visitor passes / bookings queued and synced later; 3D Digital Twin and last-known sensor values marked stale.
- Billing account for Cloud Run / Firebase Blaze plan (needed for Q5, push notifications and Cloud Functions).
- Whether to keep OpenAI code or remove it (removing = change; needs approval).

### Next actions after your go (nothing started yet)
1. Move leftover files to `/tools`; run baseline `npm run lint` + `npm run build`; commit.
2. Produce the font comparison images and the mode-selector mock-ups for you to pick from.
3. Phase 1: API base URL + hosted backend plan, then Phase 2 Android debug APK.

---------------------------------------------------------------------------

## 1. What I did (Before-coding steps)

| Step | Result |
|---|---|
| Read the project | Done: `server.ts` fully; services, Firebase lib, hooks, sensor module, auth, sidebar, types, data files; others skimmed by search (37,800 lines total). |
| Ran the original | `npm install` OK, `tsc --noEmit` passes with **0 errors**, server starts, all screens render. |
| Design reference | `design-reference/` — 48 PNGs (landing, every sidebar tab on desktop + mobile, 3D Twin, one default screen per role). **Limits:** sandbox has no internet, so Unsplash/dicebear images are broken and Firebase live data shows "Connecting…". Please send your own AI Studio screenshots for those (see questions). |
| `npm run build` of original | Not yet run (will do as the Phase-0 baseline). |

## 2. Recommended packaging (and why)

| Target | Tool | Why |
|---|---|---|
| Android APK + iPhone | **Capacitor** | Wraps your existing Vite/React build in a native shell. Same HTML/CSS/JS, so the design stays identical. Plugins for camera, push notifications, file saving, native Google sign-in, and native HTTP (needed for the local ESP32). |
| Windows + macOS | **Electron** (recommended) over Tauri | Electron ships its own Chromium, so it renders exactly like Chrome: fonts, WebGL 3D Twin, CSS all match your AI Studio view (Rule 1). Tauri uses each OS's built-in web view (Edge WebView2 / Safari WebKit) → small rendering differences and a higher risk for the 3D scene. Cost: bigger installer (~100 MB vs ~10 MB). |
| Browser | Same Vite build as an installable **PWA** (service worker) | One host; works on any laptop; offline shell. |
| Backend | `server.ts` logic moves to a **hosted backend** (e.g. Google Cloud Run — where AI Studio already runs it — or Firebase Functions) | Phones and desktop apps cannot run Express. AI keys, ingest endpoint and camera relay must live on a server. |
| Builds | **GitHub Actions** | Windows/macOS installers and the iOS build need Windows/macOS machines; Linux (where I work) cannot produce them. |

Alternatives considered: React Native / Flutter (would require rewriting every screen → violates Rule 1); Tauri (see above); Cordova (older Capacitor).

## 3. What depends on the internet or on `server.ts`

**Needs `server.ts` (must be hosted; app needs a configurable API base URL):**
- AI Copilot chat + AI forecasts: `/api/ai/chat`, `/api/ai/models`, `/api/ai/predict` (Gemini/OpenAI keys live only on server — good, keep that).
- ESP32 ingest + readings: `/api/esp32/telemetry` (+6 aliases), `latest`, `history`, `monthly-power`, `tank-config`, `live-packets`, `test-reading`, `simulate-feed`, SSE `/api/esp32/stream`.
- Hardware prototype: `/api/hardware/state|telemetry|gate-control|pump-control`.
- Camera relay + QR pairing: `/api/camera/*` (frames stored in server memory).
- RTDB proxy `/api/sensor/rtdb`, CSV export `/api/reports/export`.
- **All of the above is in-memory** — it resets on every restart and cannot be shared by 2 server instances.

**Needs the internet (no server of yours):**
- Firebase Firestore (community data), Firebase RTDB (`test123-b1f7d`, sensor path `devices/ESP32-001`), Firebase Auth (Google sign-in only).
- Google Workspace Hub: Gmail/Calendar/Drive/Docs APIs via OAuth popup.
- External images: Unsplash (40+ URLs), dicebear avatars.
- Camera relay pages opened by QR on another phone.

**Works with no internet already:** the whole UI, 3D Digital Twin (three.js is bundled), demo accounts + login, mock/seed data, parking slots (localStorage), alarm sound (`public/emergency-alarm.wav`), PDF (jsPDF, client-side).

## 4. What may behave differently per platform

| Feature | Browser | Android (Capacitor) | iPhone (Capacitor) | Windows/macOS (Electron) |
|---|---|---|---|---|
| Relative `/api/...` and `EventSource` | works (same host) | **breaks** → needs API base URL | **breaks** | **breaks** |
| Google sign-in (`signInWithPopup`) | works | **popup does not work in WebView** → native plugin | same | needs external-browser/loopback flow |
| Google Workspace OAuth scopes (restricted Gmail scopes) | works for test users only | needs native token flow | same | needs flow; **Google app verification** required for public release |
| Local ESP32 `http://192.168.x.x` | blocked from an HTTPS page (mixed content / Private Network Access) | Allowed via native HTTP plugin + cleartext config | Needs App Transport Security exception + **Local Network permission prompt** | works (main-process fetch) |
| Camera (`getUserMedia`: face auth, AI Security, remote camera) | works (HTTPS) | needs manifest permission + runtime prompt | needs `NSCameraUsageDescription`; WKWebView OK on iOS ≥14.5 | needs permission handler; macOS entitlement |
| PDF export (`jsPDF.save`) | downloads | **download does not work in WebView** → save to file + Share sheet | same | save dialog |
| Print (`window.print()` in Payments) | works | **does nothing in WebView** | **does nothing** | works |
| Clipboard | works (HTTPS) | works | works | works |
| Alarm audio | needs a click first | needs a tap; **silent when app is in background** | same, stricter | works |
| Notifications | in-app only today | needs FCM push | needs APNs (Apple dev account) | native OS notifications |
| 3D Digital Twin (WebGL) | ok | performance risk on low-end phones | ok on recent iPhones | ok |
| QR / visitor-pass / camera-pair links (`getPublicAppOrigin`) | work | origin is `https://localhost` → links must use your public URL | `capacitor://localhost` → same issue | `file://`/custom → same issue |
| Fonts | system stack → **Segoe (Win), SF (Mac/iOS), Roboto (Android)** — each OS draws it differently | | | |
| Offline data | Firestore currently has **no offline cache** | | | |

## 5. What is only simulated today (not real)

- **Voice commands**: pick a random command from a list; no speech recognition.
- **Face recognition / ANPR / "AI" threat detection**: simulated matches using stock photos; "Simulate threat" buttons.
- **Sync status "SYNCED/CACHED"** in the header: toggles randomly every 15 s.
- **Payments**: "Simulate payment"; UPI QR is a display only; no gateway.
- **Gate/pump control**: changes a variable in server memory only; nothing reads it back to an ESP32.
- **Camera tiles** marked ONLINE for 5 cameras are hard-coded; only the phone-pairing relay carries real frames.
- **ESP32 server data**: seeded history for `ESP32-HARSH-001`; `simulate-feed` and `test-reading` generate fake readings; the ingest handler **fills missing fields with made-up defaults** (230.2 V, 5.4 A, fire=false, 78 %, turbidity 1698…). `monthly-power` falls back to 42.7 kWh.
- **Sensor dashboard**: the "4-Flat mapping" deliberately shows **0 / SAFE for the 3 sensors not assigned to that flat** (e.g. Flat 101 water "0%"). These are not measurements.
- **Hard-coded status labels**: "AI Health Score 98.4%", "6/6 ESP32 Online", "0.4s Latency".
- **AI fallback**: when no Gemini key/quota, canned text is returned.

## 6. Findings that need your decision (security / correctness)

1. **No real login security.** All 14 demo accounts and their passwords are in client code (`src/data/demoAccounts.ts`, e.g. `root`/`admin`). Anyone who opens the app can read them. Registered users live only in that device's localStorage → **they will not sync between devices** (conflicts with "sync data between devices").
2. **Likely Firestore problem (to verify):** `firestore.rules` require a Firebase-signed-in user and use role names like `'SUPER ADMIN'` while the app uses `SUPER_ADMIN`; demo logins don't sign in to Firebase, so cloud reads are probably rejected and the app silently falls back to built-in mock data. I have **not** verified this (no network here).
3. **Secrets in the client:** ESP32 `apiKey` (`esp32_harsh_sec_9941a87b`) is hard-coded in the browser code and `server.ts`; hardware/gate/pump/camera endpoints have **no authentication**. Firebase web config is public by design, but three different Firebase projects appear (`triple-droplet-46shk`, `test123-b1f7d`, `nexus-ai-production-acca9` in `.env.example`).
4. **Fire detection can falsely read SAFE** (see §8).

## 7. Proposed phases (NEEDS APPROVAL — order Android → laptop → iOS)

| # | Phase | Output | Notes |
|---|---|---|---|
| 0 | Baseline | commit original source + `design-reference/`; `lint` + `build` results | no code changes |
| 1 | Backend & config | Hosted backend; API base URL setting; keys only on server; auth on hardware/ingest endpoints | **behaviour changes → approval per item** |
| 2 | Android | Capacitor project, debug+release APK, permissions (camera, local network, notifications), native Google sign-in, PDF save/share | needs Android SDK (not installed here — will check if the sandbox can download it; else CI) |
| 3 | Offline + sync | Firestore offline cache, PWA/service worker, bundle fonts/images if approved, queue-and-sync, "Needs internet" badges | |
| 4 | Laptop | Electron Windows (.exe) + macOS (.dmg), PWA in browser | macOS build via CI |
| 5 | iOS | Capacitor iOS project, push via APNs, App Store/TestFlight steps | requires Mac + Apple developer account |
| 6 | Live-sensor modes | Local / Firebase / Demo selector + states (§8); firmware | only after hardware confirmed |
| 7 | Docs & tests | README.md, TESTING.md | each phase also updates them |

After every phase: type check, build, screenshot compare vs `design-reference/`, test list for you, explicit "untested" list.

## 8. Live sensors — proposal (NEEDS APPROVAL)

**Mode selector (where):** inside the existing "Nexus Readings (ESP32)" screen, in the header strip that today shows "Firebase RTDB Stream Active" — a small 3-way switch **Local ESP32 · Firebase · Demo**. Local mode shows an editable address field (e.g. `http://192.168.1.50`) with a "Test connection" button. A permanent coloured badge shows the active mode everywhere sensor values appear. Choice is remembered per device. (This adds a control to the UI, so I need your OK on placement/look.)

**Never invent values (Local/Firebase):** remove the default-filling and 0/SAFE placeholders; show `--` for any value not received.

**Fire detection states:**

| State | When | Shows | Sound |
|---|---|---|---|
| ALARM | fresh reading, fire = true | red banner (existing) | siren (existing) |
| SAFE | fresh reading (≤ 15 s old), fire = false | green "SAFE • updated 3 s ago" | none |
| STALE | last reading older than threshold | amber "NO RECENT DATA — fire status UNKNOWN (last seen 2 min ago)" — **never green** | optional distinct "sensor lost" chime |
| DISCONNECTED | cannot reach ESP32/Firebase | grey "SENSOR OFFLINE — fire detection NOT active" | optional |
| NO DATA | field missing in payload | `--` "not reported" | none |
| DEMO | Demo mode | purple "DEMO DATA" ribbon on every card | siren only if you want it |

Same stale/unknown treatment for water, pressure and power cards (value greyed + age).

**Local ESP32 on each platform:** browser = only if the app page itself is plain `http://` on the same LAN (browsers block HTTPS→HTTP LAN); Android/iOS/Electron = supported via native networking. Firebase mode works everywhere. I will test what I can; real-device LAN tests need your phone/board.

## 9. Questions for you (please answer before I code)

**Laptop / accounts**
1. Your laptop OS — Windows or macOS (version)? Do you also have the other one?
2. Do you own a **Mac**? (iOS apps cannot be built without one, or a cloud Mac service.) Do you have an **Apple Developer account** (USD 99/yr)? Without it: iPhone testing is limited to 7-day installs on your own phone via Xcode, and no push notifications.
3. Do you have a **Google Play developer account** (one-time USD 25) or will you share the APK directly?
4. Which Android phones (model + Android version) and iPhones (model + iOS version) will you test on?

**Hosting / data**
5. Where should the backend live? Recommendation: keep it on Google Cloud (Cloud Run). Do you have a Google Cloud/Firebase billing account (Blaze plan)?
6. Which Firebase project is the real one: `triple-droplet-46shk` (Auth/Firestore), `test123-b1f7d` (sensors) or `nexus-ai-production-acca9`? Can I keep the sensor project separate?
7. Login: for sync between devices, registered users must live in the cloud (Firebase Auth). May I propose that change after approval? Should the 14 demo accounts stay for demos?
8. AI keys: confirm Gemini (and OpenAI?) keys will be set only as backend secrets.

**ESP32**
9. Which ESP32 board (DevKit V1 / S3 / C3…)? Is the hardware already built?
10. Sensors + pins: PZEM-004T (RX/TX pins?), flow sensor model + pin, pressure sensor (analog pin, range), flame/fire sensor model (digital/analog pin, active-high/low), ultrasonic (JSN-SR04T? TRIG/ECHO pins), turbidity sensor model + pin. Supply voltage and ADC resolution.
11. Current firmware: Arduino IDE or PlatformIO? Please send the sketch if you have one. Does it write to Firebase RTDB (path `devices/ESP32-001`?) or POST to the server, or both? Wi-Fi only?
12. Does the ESP32 expose a local HTTP endpoint today (path, JSON format)? Static IP or mDNS name (`esp32.local`)?
13. Stale threshold: is **15 s** OK (send interval?) and should "sensor lost" make a sound?

**Design decisions that touch Rule 1 (I will not do any of these unless you say yes)**
14. **Fonts:** keep the system font stack (looks native on each OS, slightly different per OS) or bundle one font file everywhere (identical look; adds a font)? What font does AI Studio show on your screen?
15. **External images** (Unsplash/dicebear) don't load offline: bundle copies into the app (same look) or leave as-is?
16. **Small screens:** the original mobile layout (burger menu + slide-in sidebar) already exists and I captured it; I will change nothing unless you ask. OK?
17. **`window.print()` in Payments** does nothing in a mobile app: replace with "save PDF / share" on mobile only?
18. **Notifications:** today only in-app. Do you want real push (Android: Firebase Cloud Messaging; iOS: APNs; desktop: OS notifications) — especially for fire alarms?
19. **Fake data labels:** may I label the random "SYNCED/CACHED" indicator, voice/face/ANPR simulations and hard-coded "98.4% / 6/6 online" as DEMO, or replace the sync indicator with the real online/offline state?
20. **Leftover files** `patch_*.js`, `test_*.js`, `bun.lock`, `metadata.json`: keep, move to `/tools`, or delete?
21. **Screenshots:** please send AI Studio screenshots of (a) login + role cards with images, (b) Nexus Readings with live Firebase data, (c) any screen that looks different from my captures.

**Priority**
22. Which features must work **offline**? Proposed core list: sign-in with a previously used account, resident dashboard, complaints/visitor passes/amenity bookings (queued), invoices view, 3D Digital Twin, last-known sensor values (marked stale). Needs internet: AI Copilot, Google Workspace, live sensors via Firebase, camera relay. Correct?
23. Should an APK be signed with your own key (I'll generate a keystore and you must back it up) or is a debug-signed APK fine for testing?

## 10. Not yet tested / risks I can already see

- Nothing has been built for a phone or desktop yet — all items in §4 are from code reading and platform knowledge, not tests.
- I could not verify Firebase connectivity, Firestore rules behaviour, Google OAuth, or any live ESP32 (no internet/hardware in the sandbox).
- iOS cannot be built or tested in this environment (Linux). Windows/macOS installers need CI runners. Android SDK availability in the sandbox is unchecked.
- 3D scene performance on mid/low phones is unknown until tested.
