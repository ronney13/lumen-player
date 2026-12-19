'use strict';

/*
 * Gera docs/screenshot.png com uma captura real da interface atual.
 * Uso: npx electron tools/capture-screenshot.js --user-data-dir=<perfil temporário>
 * (o perfil temporário evita tocar nas configurações reais do usuário)
 */

const { app, BrowserWindow, ipcMain } = require('electron');
const fs = require('node:fs');
const path = require('node:path');

const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'));

// Handlers mínimos para a interface iniciar fora do processo principal real.
ipcMain.handle('app:info', () => ({
  name: 'Lumen Player', version: pkg.version, platform: process.platform,
}));
ipcMain.handle('settings:load', () => ({}));
ipcMain.handle('settings:save', () => true);
ipcMain.handle('ui:set-theme', () => true);
ipcMain.handle('updates:state', () => ({
  status: 'idle', currentVersion: pkg.version, info: null, progress: 0,
}));
ipcMain.handle('updates:get-config', () => ({ url: '', auto: false, autoInstall: false }));
ipcMain.handle('library:cover', () => null);
ipcMain.handle('shell:open-external', () => true);

const DEMO = [
  ['A Noite Serena', 'Clara Mendes', 'Luz & Sombra', 222, 'MPB'],
  ['Horizonte Azul', 'Banda Aurora', 'Caminhos', 255, 'Rock'],
  ['Vento Leve', 'João Reis', 'Acústico', 178, 'MPB'],
  ['Cidade em Paz', 'Clara Mendes', 'Luz & Sombra', 207, 'Pop'],
  ['Maré', 'Os Atlânticos', 'Verão', 301, 'Jazz'],
  ['Luz do Sol', 'Marina Costa', 'Dia Claro', 190, 'Sertanejo'],
  ['Noite de Neon', 'Davi Luz', 'Metrópole', 236, 'Eletrônica'],
  ['Serra Azul', 'Trio Cerrado', 'Raízes', 268, 'Samba'],
];

async function capture() {
  const win = new BrowserWindow({
    width: 1400,
    height: 860,
    show: false,
    backgroundColor: '#080a0f',
    webPreferences: {
      preload: path.join(__dirname, '..', 'src', 'preload', 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      backgroundThrottling: false,
    },
  });

  await win.loadFile(path.join(__dirname, '..', 'src', 'renderer', 'index.html'));
  const injected = await win.webContents.executeJavaScript(`(async () => {
    const started = Date.now();
    while (!window.__lumenReady && Date.now() - started < 6000) {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    const demo = ${JSON.stringify(DEMO)};
    state.tracks = demo.map(([title, artist, album, duration, genre], position) => ({
      path: 'C:\\\\Music\\\\Lumen\\\\demo-' + position + '.mp3',
      url: 'file:///C:/Music/Lumen/demo-' + position + '.mp3',
      title, artist, album,
      duration,
      ext: 'mp3',
      genre,
      addedAt: Date.now() + position
    }));
    state.index = 0;
    state.selected = 0;
    state.playing = true;
    renderAll();
    return { tracks: state.tracks.length, rows: document.querySelectorAll('#track-list .track').length };
  })()`);
  console.log('INJETADO:', JSON.stringify(injected));

  // Captura via DevTools Protocol: força o raster da página mesmo sem janela visível.
  win.webContents.debugger.attach('1.3');
  await win.webContents.debugger.sendCommand('Page.enable');
  const shot = await win.webContents.debugger.sendCommand('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: false,
  });
  win.webContents.debugger.detach();
  const out = path.join(__dirname, '..', 'docs', 'screenshot.png');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, Buffer.from(shot.data, 'base64'));
  console.log('OK:', out);
  app.exit(0);
}

app.whenReady().then(capture).catch((error) => {
  console.error('ERRO:', error);
  app.exit(1);
});
