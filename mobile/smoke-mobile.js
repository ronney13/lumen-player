'use strict';

/* Teste rápido do modo mobile: carrega mobile/www sem preload do Electron
   (como no Capacitor) e confere se a ponte mobile iniciou a interface. */

const { app, BrowserWindow } = require('electron');
const path = require('node:path');

app.whenReady().then(async () => {
  const win = new BrowserWindow({
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });
  win.webContents.on('did-fail-load', (_event, code, description) => {
    console.error('MOBILE_SMOKE_LOAD_FAIL', code, description);
    app.exit(1);
  });
  try {
    await win.loadFile(path.join(__dirname, 'www', 'index.html'));
    const result = await win.webContents.executeJavaScript(`(async () => {
      const started = Date.now();
      while (!window.__lumenReady && Date.now() - started < 6000) {
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
      const api = window.api || {};
      const settings = api.loadSettings ? await api.loadSettings() : null;
      const lyrics = api.getLyrics ? await api.getLyrics({ path: 'smoke' }) : null;
      const theme = api.getSystemTheme ? await api.getSystemTheme() : null;
      const m3u = api.saveM3u ? await api.saveM3u({ name: 'smoke', content: '#EXTM3U\\n' }) : null;
      const backup = api.exportSettings ? await api.exportSettings() : null;
      return {
        ready: Boolean(window.__lumenReady),
        hasApi: Boolean(api.appInfo),
        bridge: Boolean(api.loadSettings && api.getLyrics && api.saveLyrics
          && api.saveM3u && api.openM3u && api.exportSettings && api.importSettings
          && api.getSystemTheme && api.onSystemThemeChanged && api.setMini),
        settingsOk: Boolean(settings && typeof settings === 'object'),
        lyricsOk: Boolean(lyrics && typeof lyrics.text === 'string'),
        themeOk: theme === 'dark' || theme === 'light',
        m3uOk: m3u === 'smoke.m3u8',
        backupOk: backup === 'lumen-backup.json',
        platformClass: document.body.className,
      };
    })()`);
    console.log('MOBILE_SMOKE ' + JSON.stringify(result));
    const ok = result.ready && result.hasApi && result.bridge
      && result.settingsOk && result.lyricsOk && result.themeOk
      && result.m3uOk && result.backupOk;
    app.exit(ok ? 0 : 1);
  } catch (error) {
    console.error('MOBILE_SMOKE_ERROR', error);
    app.exit(1);
  }
});
