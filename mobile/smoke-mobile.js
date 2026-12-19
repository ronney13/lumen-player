'use strict';

/* Teste rápido do modo mobile: carrega mobile/www sem preload do Electron
   (como no Capacitor) e confere se a ponte mobile iniciou a interface. */

const { app, BrowserWindow } = require('electron');
const path = require('node:path');

app.whenReady().then(() => {
  const win = new BrowserWindow({
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });
  win.loadFile(path.join(__dirname, 'www', 'index.html'));
  win.webContents.once('did-finish-load', async () => {
    try {
      const result = await win.webContents.executeJavaScript(`(async () => {
        const started = Date.now();
        while (!window.__lumenReady && Date.now() - started < 6000) {
          await new Promise((resolve) => setTimeout(resolve, 100));
        }
        return {
          ready: Boolean(window.__lumenReady),
          hasApi: Boolean(window.api),
          bridge: Boolean(window.api && window.api.appInfo),
          platformClass: document.body.className,
        };
      })()`);
      console.log('MOBILE_SMOKE ' + JSON.stringify(result));
      app.exit(result.ready && result.hasApi ? 0 : 1);
    } catch (error) {
      console.error('MOBILE_SMOKE_ERROR', error);
      app.exit(1);
    }
  });
});
