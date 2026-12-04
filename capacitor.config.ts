import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.nexusai.smartcommunity',
  appName: 'Nexus AI',
  // Mobile web build (no server code inside the app). See "build:app" in package.json.
  webDir: 'dist-app',
  // Same dark colour as the app background, so there is no white flash while loading.
  backgroundColor: '#070b14',
  android: {
    // The web page is served from https://localhost inside the app.
    // Local ESP32 over plain http:// is handled in a later phase (needs cleartext + native HTTP).
    allowMixedContent: false,
  },
};

export default config;
