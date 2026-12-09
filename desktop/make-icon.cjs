'use strict';
/* Renders icon.svg to build/icon.png (512x512) with Electron's offscreen renderer.
   Run: npx electron make-icon.cjs  (always exits; fails after 20 s). */
const {app, BrowserWindow} = require('electron');
const fs = require('node:fs');
const path = require('node:path');

app.disableHardwareAcceleration();
const fail = message => { console.error(message); app.exit(1); };
setTimeout(() => fail('Icon rendering timed out'), 20000).unref?.();

app.whenReady().then(async () => {
  const svg = fs.readFileSync(path.join(__dirname, 'icon.svg'), 'utf8');
  const win = new BrowserWindow({width: 512, height: 512, show: false, frame: false, transparent: true, useContentSize: true,
    webPreferences: {offscreen: true, sandbox: true, contextIsolation: true}});
  let done = false, frames = 0;
  win.webContents.setFrameRate(10);
  win.webContents.on('paint', (_event, _dirty, image) => {
    if (done || image.isEmpty() || ++frames < 3) return; // let the SVG settle for a few frames
    done = true;
    fs.mkdirSync(path.join(__dirname, 'build'), {recursive: true});
    fs.writeFileSync(path.join(__dirname, 'build', 'icon.png'), image.resize({width: 512, height: 512, quality: 'best'}).toPNG());
    console.log('build/icon.png', JSON.stringify(image.getSize()));
    app.exit(0);
  });
  await win.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(`<!doctype html><html><body style="margin:0;background:transparent;overflow:hidden">${svg}</body></html>`));
}).catch(error => fail(String(error)));
