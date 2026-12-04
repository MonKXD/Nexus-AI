/**
 * Nexus AI desktop shell (Windows + macOS) — Electron.
 * Loads the SAME built web app as the browser and Android (folder "dist-app") through a private
 * "app://nexus" address, so nothing is downloaded at start and the app opens offline.
 * No design code lives here: this file only opens a window and grants camera/mic permission.
 */
const { app, BrowserWindow, protocol, net, shell, session } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');
const fs = require('fs');

const APP_ORIGIN = 'app://nexus';
const WEB_ROOT = path.join(__dirname, '..', 'dist-app');

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true } },
]);

// Allow only one copy of the app.
if (!app.requestSingleInstanceLock()) {
  app.quit();
}

let mainWindow = null;

function resolveWebFile(requestUrl) {
  const { pathname } = new URL(requestUrl);
  const clean = decodeURIComponent(pathname).replace(/^\/+/, '');
  const target = path.normalize(path.join(WEB_ROOT, clean || 'index.html'));
  // Block path tricks such as ../../
  if (!target.startsWith(WEB_ROOT)) return null;
  if (fs.existsSync(target) && fs.statSync(target).isFile()) return target;
  return path.join(WEB_ROOT, 'index.html'); // single-page-app fallback
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 360,
    minHeight: 600,
    backgroundColor: '#070b14',
    title: 'NexusOS Smart Community',
    icon: path.join(__dirname, '..', 'resources', 'icon.png'),
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.loadURL(`${APP_ORIGIN}/index.html`);

  // Links that leave the app open in the normal browser.
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  mainWindow.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith(APP_ORIGIN)) {
      event.preventDefault();
      if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    }
  });
  mainWindow.on('closed', () => (mainWindow = null));
}

app.whenReady().then(() => {
  // Serve the built web app from the "app://nexus" address.
  protocol.handle('app', (request) => {
    const { pathname } = new URL(request.url);
    // No backend configured / reachable through this address: answer like a server error, not with the page.
    if (pathname.startsWith('/api/')) {
      return new Response(JSON.stringify({ error: 'No backend configured. Rebuild with VITE_API_BASE_URL.' }), {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    const file = resolveWebFile(request.url);
    if (!file) return new Response('Forbidden', { status: 403 });
    return net.fetch(pathToFileURL(file).toString());
  });

  // Camera / microphone (face sign-in, AI Security, remote camera) and clipboard — for our own pages only.
  const allowed = new Set(['media', 'clipboard-sanitized-write', 'fullscreen', 'notifications']);
  session.defaultSession.setPermissionRequestHandler((wc, permission, callback, details) => {
    const fromApp = (details.requestingUrl || '').startsWith(APP_ORIGIN);
    callback(fromApp && allowed.has(permission));
  });
  session.defaultSession.setPermissionCheckHandler((wc, permission, requestingOrigin) =>
    requestingOrigin.startsWith(APP_ORIGIN) && allowed.has(permission)
  );

  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
