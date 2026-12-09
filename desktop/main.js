'use strict';
/* Exatas + Labs for Windows.
   The page is served from the fixed origin app://exatas so that study progress
   (localStorage) persists between versions and the tutor server can recognise
   the app. The page has no access to Node.js or to the file system. */
const {app, BrowserWindow, protocol, net, shell, session, Menu} = require('electron');
const path = require('node:path');
const {pathToFileURL} = require('node:url');

const SCHEME = 'app';
const HOST = 'exatas';
const WEB = path.join(__dirname, 'web');

protocol.registerSchemesAsPrivileged([{
  scheme: SCHEME,
  privileges: {standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true}
}]);

if (!app.requestSingleInstanceLock()) app.quit();

let win = null;

function isAppUrl(value) {
  try { const u = new URL(value); return u.protocol === SCHEME + ':' && u.host === HOST; } catch { return false; }
}
function isExternal(value) {
  try { const u = new URL(value); return u.protocol === 'https:' || u.protocol === 'mailto:'; } catch { return false; }
}

function serve(request) {
  const url = new URL(request.url);
  if (url.host !== HOST) return new Response('Not found', {status: 404});
  let rel = decodeURIComponent(url.pathname);
  if (rel === '' || rel === '/') rel = '/index.html';
  const file = path.resolve(WEB, '.' + rel);
  if (!file.startsWith(WEB + path.sep)) return new Response('Forbidden', {status: 403});
  return net.fetch(pathToFileURL(file).toString());
}

function createWindow() {
  win = new BrowserWindow({
    width: 1360,
    height: 880,
    minWidth: 880,
    minHeight: 600,
    show: false,
    backgroundColor: '#0b1020',
    title: 'Exatas + Labs',
    autoHideMenuBar: true,
    webPreferences: {contextIsolation: true, sandbox: true, nodeIntegration: false, webSecurity: true, spellcheck: true}
  });
  win.once('ready-to-show', () => win.show());
  // Links to websites open in the default browser; nothing else may open a window.
  win.webContents.setWindowOpenHandler(({url}) => {
    if (isExternal(url)) shell.openExternal(url);
    return {action: 'deny'};
  });
  win.webContents.on('will-navigate', (event, url) => {
    if (isAppUrl(url)) return;
    event.preventDefault();
    if (isExternal(url)) shell.openExternal(url);
  });
  win.loadURL(`${SCHEME}://${HOST}/index.html`);
}

app.on('second-instance', () => {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.focus();
});

app.whenReady().then(() => {
  protocol.handle(SCHEME, serve);
  // The platform needs no camera, microphone, location or notifications.
  session.defaultSession.setPermissionRequestHandler((_wc, permission, callback) => callback(permission === 'clipboard-sanitized-write'));
  Menu.setApplicationMenu(null);
  createWindow();
});

app.on('window-all-closed', () => app.quit());
