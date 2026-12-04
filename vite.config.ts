import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// mode "app" = build for the Android / desktop shells (no service worker needed there).
export default defineConfig(({ mode }) => {
  const isAppShell = mode === 'app';
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Browser install ("Install app" button) + offline app shell. Not used in the Android/desktop shells.
      ...(isAppShell
        ? []
        : [
            VitePWA({
              registerType: 'autoUpdate',
              includeAssets: ['icons/apple-touch-icon.png', 'favicon.png', 'emergency-alarm.wav'],
              manifest: {
                name: 'NexusOS Smart Community',
                short_name: 'Nexus AI',
                description:
                  'Nexus AI Smart Community Operating System with 3D Digital Twin, ESP32 telemetry, AI Security and role-based dashboards.',
                theme_color: '#070b14',
                background_color: '#070b14',
                display: 'standalone',
                start_url: '/',
                icons: [
                  { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
                  { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
                  { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
                ],
              },
              workbox: {
                maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
                // Never serve the app page for server calls (API, SSE stream).
                navigateFallbackDenylist: [/^\/api\//],
                globPatterns: ['**/*.{js,css,html,png,svg,wav,webmanifest}'],
              },
            }),
          ]),
    ],
    define: {
      __HMR_ENABLE_OVERLAY__: 'false',
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: {
        overlay: false,
      },
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
