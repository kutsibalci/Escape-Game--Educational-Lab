const { app, BrowserWindow, Menu, net, protocol, shell } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const DIST_DIR = path.resolve(__dirname, '../dist');
const APP_SCHEME = 'app';
const APP_HOST = '-';
const APP_ORIGIN = `${APP_SCHEME}://${APP_HOST}`;

// Allow game audio without extra browser autoplay blocks on desktop.
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

// Register custom privileged scheme before app is ready so fetch(), ES modules,
// audio streaming, localStorage, and Pointer Lock behave like a standard HTTPS origin.
protocol.registerSchemesAsPrivileged([
  {
    scheme: APP_SCHEME,
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true,
    },
  },
]);

let mainWindow = null;

// Geliştirme adresi: ELECTRON_DEV_URL ortam değişkeni ya da --dev-url=... argümanı (Windows'ta da çalışır)
const DEV_URL =
  process.env.ELECTRON_DEV_URL ||
  (process.argv.find((a) => a.startsWith('--dev-url=')) || '').slice('--dev-url='.length) ||
  '';
// Paketli sürümde geliştirici araçları kapalı (Faz 5)
const ALLOW_DEVTOOLS = !app.isPackaged || !!DEV_URL;

function resolveDistFile(requestUrl) {
  const parsed = new URL(requestUrl);
  let pathname = decodeURIComponent(parsed.pathname || '/');
  if (pathname === '/' || pathname === '') {
    pathname = '/index.html';
  }

  const relativePath = pathname.replace(/^\/+/, '');
  const candidate = path.resolve(DIST_DIR, relativePath);

  // Prevent path traversal outside dist/
  if (!candidate.startsWith(DIST_DIR + path.sep) && candidate !== DIST_DIR) {
    return null;
  }

  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    return candidate;
  }

  // Fallback to index.html if a directory or unknown route is requested
  if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) {
    const dirIndex = path.join(candidate, 'index.html');
    if (fs.existsSync(dirIndex)) return dirIndex;
  }

  return null;
}

function registerAppProtocol() {
  protocol.handle(APP_SCHEME, async (request) => {
    try {
      const filePath = resolveDistFile(request.url);
      if (!filePath) {
        return new Response('Not Found', { status: 404 });
      }
      return net.fetch(pathToFileURL(filePath).toString(), {
        headers: request.headers,
      });
    } catch (err) {
      return new Response(`Internal Error: ${err.message}`, { status: 500 });
    }
  });
}

function setupMenu() {
  if (process.platform === 'darwin') {
    const template = [
      {
        label: app.name,
        submenu: [
          { role: 'about' },
          { type: 'separator' },
          { role: 'hide' },
          { role: 'hideOthers' },
          { role: 'unhide' },
          { type: 'separator' },
          { role: 'quit' },
        ],
      },
      {
        label: 'View',
        submenu: [
          { role: 'reload' },
          { role: 'forceReload' },
          { type: 'separator' },
          { role: 'togglefullscreen' },
          ...(ALLOW_DEVTOOLS ? [{ role: 'toggleDevTools' }] : []),
        ],
      },
      {
        label: 'Window',
        submenu: [
          { role: 'minimize' },
          { role: 'zoom' },
          { role: 'close' },
        ],
      },
    ];
    Menu.setApplicationMenu(Menu.buildFromTemplate(template));
  } else {
    Menu.setApplicationMenu(null);
  }
}

function createMainWindow() {
  const iconPath = path.resolve(
    __dirname,
    '../build',
    process.platform === 'win32' ? 'icon.ico' : 'icon.png'
  );

  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 640,
    title: 'Last Pulse — Vadi Kaçışı 2035',
    backgroundColor: '#111613',
    autoHideMenuBar: true,
    show: false,
    icon: fs.existsSync(iconPath) ? iconPath : undefined,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false,
      devTools: ALLOW_DEVTOOLS,
    },
  });

  win.once('ready-to-show', () => {
    win.show();
    win.focus();
  });

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  // Uygulama yalnızca kendi kökeninde gezinir; dış bağlantılar sistem tarayıcısında açılır,
  // paketli sürümde test laboratuvarına (lab.html) geçilmez (Faz 5)
  win.webContents.on('will-navigate', (event, url) => {
    const allowedOrigin = DEV_URL ? new URL(DEV_URL).origin : APP_ORIGIN;
    let target;
    try {
      target = new URL(url);
    } catch {
      event.preventDefault();
      return;
    }
    const sameOrigin = target.origin === allowedOrigin || url.startsWith(`${APP_ORIGIN}/`);
    const isLab = /\/lab\.html$/i.test(target.pathname);
    if (!sameOrigin || (isLab && !ALLOW_DEVTOOLS)) {
      event.preventDefault();
      if (!sameOrigin && (url.startsWith('http://') || url.startsWith('https://'))) shell.openExternal(url);
    }
  });

  // Fullscreen (F11) & DevTools (F12 / Ctrl+Shift+I) shortcuts on Windows/Linux
  win.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') {
      event.preventDefault();
      win.setFullScreen(!win.isFullScreen());
    } else if (
      ALLOW_DEVTOOLS &&
      (input.key === 'F12' ||
        ((input.control || input.meta) && input.shift && input.key.toLowerCase() === 'i'))
    ) {
      event.preventDefault();
      win.webContents.toggleDevTools();
    }
  });

  win.on('closed', () => {
    if (mainWindow === win) {
      mainWindow = null;
    }
  });

  if (DEV_URL) {
    win.loadURL(DEV_URL);
  } else {
    win.loadURL(`${APP_ORIGIN}/index.html`);
  }

  mainWindow = win;
  return win;
}

const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    registerAppProtocol();
    setupMenu();
    createMainWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createMainWindow();
      }
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });
}
