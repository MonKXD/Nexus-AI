# Hosting the backend (Google Cloud Run) — NOT YET DONE, needs your Google Cloud account

The Android/desktop apps call the same `/api/*` routes as the web app, so `server.ts` must run on the internet.
Nothing below has been run for you (no Google Cloud access from my side).

## One-time steps
1. Create/choose a Google Cloud project with billing on. Install the `gcloud` CLI and run `gcloud auth login`.
2. Enable services:
   ```bash
   gcloud services enable run.googleapis.com cloudbuild.googleapis.com secretmanager.googleapis.com
   ```
3. Store the Gemini key as a secret (never inside the app):
   ```bash
   printf '%s' 'YOUR_GEMINI_KEY' | gcloud secrets create GEMINI_API_KEY --data-file=-
   ```
4. Deploy from this folder:
   ```bash
   gcloud run deploy nexus-api --source . --region asia-south1 --allow-unauthenticated \
     --set-secrets GEMINI_API_KEY=GEMINI_API_KEY:latest \
     --min-instances 1 --max-instances 1 --timeout 3600
   ```
   (Grant the Cloud Run service account the "Secret Manager Secret Accessor" role if asked.)
5. Copy the service URL, then rebuild the APK with it:
   ```bash
   export VITE_API_BASE_URL=https://nexus-api-xxxxx.a.run.app
   npm run android:apk
   ```

## Why one instance
`server.ts` keeps ESP32 readings, camera frames and hardware state **in memory** (original behaviour). With one always-on instance this works, but data resets on every redeploy/restart. Moving that to a database is a later phase and needs your approval.

## Known limits (unchanged original behaviour, flagged for later approval)
- Hardware / gate / pump / ESP32 / camera endpoints have **no authentication**: anyone with the URL can call them. Do not expose a real gate or pump until this is fixed.
- CORS allows the app origins (`https://localhost`, `capacitor://localhost`); add more with the `CORS_ORIGINS` env var.
