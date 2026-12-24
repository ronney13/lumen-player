'use strict';

const { app, BrowserWindow, dialog, ipcMain, nativeTheme, net, shell } = require('electron');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const { createStore } = require('./store');
const { createUpdater, AUDIO_EXTENSIONS, isNewer, parseManifest } = require('./updater');

const APP_NAME = 'Lumen Player';
const SMOKE_TEST = process.argv.includes('--smoke-test');

// CatÃ¡logo de podcasts embutidos no app (feeds RSS pÃºblicos).
const PODCAST_CATALOG = [
  {
    id: 'diocast',
    name: 'Diocast',
    author: 'Diolinux',
    description: 'O podcast do Diolinux sobre Linux, open source e tecnologia.',
    feed: 'https://anchor.fm/s/4c177cd4/podcast/rss',
    site: 'https://diolinux.com.br/podcast',
  },
];

app.setAppUserModelId('com.lumen.player');
if (SMOKE_TEST) {
  app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
}

let mainWindow = null;
let updater = null;
let webReady = false;
const openPaths = [];
let store = null;
const coverCache = new Map();
const COVER_CACHE_MAX = 80;
const lyricsCache = new Map();
const SETTINGS_KEYS = [
  'playlist', 'index', 'volume', 'muted', 'shuffle', 'repeat', 'speed',
  'history', 'positions', 'theme', 'themeMode', 'sortBy', 'sortDir', 'accent',
  'eqPreset', 'eqCustom', 'eqByGenre', 'blur', 'fade', 'favorites',
  'radioFavorites', 'playlists',
];

// ------------------------------------------------------------- utilidades
function isAudioFile(filePath) {
  return AUDIO_EXTENSIONS.includes(path.extname(filePath).toLowerCase().slice(1));
}

// Nunca devolve o próprio arquivo de áudio (ex.: arquivo sem extensão).
function lrcPathFor(filePath) {
  return /\.([^.\\/]+)$/.test(filePath)
    ? filePath.replace(/\.[^.\\/]+$/, '.lrc')
    : `${filePath}.lrc`;
}

async function scanFolder(folder) {
  const found = [];
  async function walk(dir) {
    let entries = [];
    try {
      entries = await fsp.readdir(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) await walk(full);
      else if (entry.isFile() && isAudioFile(full)) found.push(full);
    }
  }
  await walk(folder);
  return found.sort((a, b) => a.localeCompare(b, 'pt-BR', { numeric: true }));
}

async function expandPaths(paths) {
  const out = [];
  for (const p of paths || []) {
    try {
      const stat = await fsp.stat(p);
      if (stat.isDirectory()) out.push(...await scanFolder(p));
      else if (stat.isFile() && isAudioFile(p)) out.push(p);
    } catch {
      /* caminho invÃ¡lido: ignora */
    }
  }
  return [...new Set(out)];
}

let metadataModule = null;
function loadMetadata() {
  if (!metadataModule) metadataModule = import('music-metadata');
  return metadataModule;
}

async function readMetadata(paths) {
  const { parseFile } = await loadMetadata();
  const tracks = new Array(paths.length);

  async function readOne(filePath) {
    const fallbackTitle = path.basename(filePath, path.extname(filePath));
    const track = {
      path: filePath,
      url: pathToFileURL(filePath).href,
      title: fallbackTitle,
      artist: '',
      album: '',
      duration: 0,
      ext: path.extname(filePath).toLowerCase().slice(1),
      genre: '',
    };
    try {
      const meta = await parseFile(filePath, { duration: true, skipCovers: true });
      const common = meta.common || {};
      track.title = common.title || fallbackTitle;
      track.artist = common.artist
        || (Array.isArray(common.artists) ? common.artists.join(', ') : '')
        || '';
      track.album = common.album || '';
      track.duration = (meta.format && meta.format.duration) || 0;
      const genre = common.genre;
      track.genre = Array.isArray(genre) ? (genre[0] || '') : (genre || '');
    } catch {
      /* arquivo sem metadados ou corrompido: toca com o nome do arquivo */
    }
    return track;
  }

  // LÃª os metadados em paralelo (limitado) para acelerar pastas grandes,
  // mantendo a ordem original dos arquivos.
  const CONCURRENCY = 8;
  let cursor = 0;
  async function worker() {
    while (cursor < paths.length) {
      const index = cursor;
      cursor += 1;
      tracks[index] = await readOne(paths[index]);
    }
  }
  const workers = Math.min(CONCURRENCY, paths.length);
  await Promise.all(Array.from({ length: workers }, () => worker()));
  return tracks;
}

async function readCover(filePath) {
  const cached = coverCache.get(filePath);
  if (cached !== undefined) return cached;
  let cover = null;
  try {
    const { parseFile } = await loadMetadata();
    const meta = await parseFile(filePath, { duration: false });
    const picture = meta.common && meta.common.picture && meta.common.picture[0];
    if (picture && picture.data) {
      cover = `data:${picture.format || 'image/jpeg'};base64,${
        Buffer.from(picture.data).toString('base64')}`;
    }
  } catch {
    cover = null;
  }
  coverCache.set(filePath, cover);
  if (coverCache.size > COVER_CACHE_MAX) {
    coverCache.delete(coverCache.keys().next().value);
  }
  return cover;
}

function themeColors(theme) {
  const light = theme === 'light';
  return {
    backgroundColor: light ? '#f4f6fb' : '#080a0f',
    titleBarOverlay: {
      color: light ? '#f4f6fb' : '#080a0f',
      symbolColor: light ? '#1a1f2b' : '#e6e9f0',
      height: 46,
    },
  };
}

function applyThemeToWindow(theme) {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  const colors = themeColors(theme);
  mainWindow.setBackgroundColor(colors.backgroundColor);
  try {
    if (typeof mainWindow.setTitleBarOverlay === 'function') {
      mainWindow.setTitleBarOverlay(colors.titleBarOverlay);
    }
  } catch {
    /* plataforma sem suporte a titleBarOverlay */
  }
}

// ------------------------------------------------------------------ janela
function createWindow() {
  const initialTheme = store && store.get('theme', 'dark') === 'light' ? 'light' : 'dark';
  const colors = themeColors(initialTheme);

  mainWindow = new BrowserWindow({
    width: 1180,
    height: 760,
    minWidth: 940,
    minHeight: 600,
    show: false,
    icon: path.join(__dirname, '..', 'assets', 'icon.png'),
    backgroundColor: colors.backgroundColor,
    title: APP_NAME,
    titleBarStyle: 'hidden',
    titleBarOverlay: colors.titleBarOverlay,
    webPreferences: {
      preload: path.join(__dirname, '..', 'preload', 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      spellcheck: false,
      backgroundThrottling: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, '..', 'renderer', 'index.html'));
  mainWindow.webContents.once('did-finish-load', () => {
    webReady = true;
    if (openPaths.length) mainWindow.webContents.send('app:open-paths', openPaths.splice(0));
  });
  mainWindow.once('ready-to-show', () => {
    if (SMOKE_TEST) return;
    mainWindow.show();
  });
  mainWindow.on('closed', () => {
    mainWindow = null;
    webReady = false;
  });

  if (SMOKE_TEST) runSmokeTest();
}

// Só envia caminhos depois que o renderer terminou de carregar; caso contrário
// acumula para não perder arquivos abertos por "Abrir com" / segunda instância.
function sendOpenPaths(paths) {
  if (!paths || !paths.length) return;
  if (mainWindow && !mainWindow.isDestroyed() && webReady) {
    mainWindow.webContents.send('app:open-paths', paths);
  } else {
    openPaths.push(...paths);
  }
}

function collectCliPaths() {
  const args = process.argv.slice(1);
  for (const arg of args) {
    if (arg.startsWith('-')) continue;
    try {
      if (fs.existsSync(arg) && isAudioFile(arg)) openPaths.push(path.resolve(arg));
    } catch {
      /* argumento nÃ£o Ã© caminho */
    }
  }
}

// ----------------------------------------------------------- IPC do app
function registerIpc() {
  ipcMain.handle('app:info', () => ({
    name: APP_NAME,
    version: app.getVersion(),
    platform: process.platform,
  }));

  ipcMain.handle('dialog:open-files', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      title: 'Adicionar mÃºsicas',
      properties: ['openFile', 'multiSelections'],
      filters: [
        { name: 'Ãudio', extensions: AUDIO_EXTENSIONS },
        { name: 'Todos os arquivos', extensions: ['*'] },
      ],
    });
    return result.canceled ? [] : result.filePaths;
  });

  ipcMain.handle('dialog:open-folder', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      title: 'Adicionar pasta de mÃºsicas',
      properties: ['openDirectory'],
    });
    return result.canceled ? null : result.filePaths[0];
  });

  ipcMain.handle('dialog:save-m3u', async (_event, payload) => {
    const name = String((payload && payload.name) || 'playlist');
    const result = await dialog.showSaveDialog(mainWindow, {
      title: 'Exportar playlist',
      defaultPath: `${name}.m3u8`,
      filters: [{ name: 'Playlist M3U', extensions: ['m3u', 'm3u8'] }],
    });
    if (result.canceled || !result.filePath) return null;
    await fsp.writeFile(result.filePath, String((payload && payload.content) || ''), 'utf8');
    return result.filePath;
  });

  ipcMain.handle('dialog:open-m3u', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      title: 'Importar playlist',
      properties: ['openFile'],
      filters: [{ name: 'Playlist M3U', extensions: ['m3u', 'm3u8'] }],
    });
    if (result.canceled || !result.filePaths.length) return null;
    const filePath = result.filePaths[0];
    const content = await fsp.readFile(filePath, 'latin1');
    const dir = path.dirname(filePath);
    const lines = content.split(/\r?\n/)
      .map((line) => line.trim().replace(/^\uFEFF/, ''))
      .filter((line) => line && !line.startsWith('#'));
    // Caminhos relativos em M3U são resolvidos em relação à pasta do arquivo.
    const paths = lines.map((line) => {
      if (/^([a-zA-Z]:[\\/]|\\\\|\/)/.test(line) || /^https?:\/\//i.test(line)) return line;
      try {
        return path.resolve(dir, line);
      } catch {
        return line;
      }
    });
    return { path: filePath, content, paths };
  });

  ipcMain.handle('library:expand', (_event, paths) => expandPaths(paths));
  ipcMain.handle('library:scan', (_event, folder) => scanFolder(folder));
  ipcMain.handle('library:metadata', (_event, paths) => readMetadata(paths || []));
  ipcMain.handle('library:cover', (_event, filePath) => readCover(filePath));

  ipcMain.handle('library:lyrics', async (_event, payload) => {
    const filePath = payload && typeof payload.path === 'string' ? payload.path : '';
    if (!filePath || !fs.existsSync(filePath)) return { text: '', source: 'none' };
    if (!payload.force && lyricsCache.has(filePath)) return lyricsCache.get(filePath);

    let result = { text: '', source: 'none' };

    // 1) letra sincronizada ao lado do arquivo (.lrc)
    try {
      const lrcPath = lrcPathFor(filePath);
      if (fs.existsSync(lrcPath)) {
        result = { text: await fsp.readFile(lrcPath, 'utf8'), source: 'lrc' };
      }
    } catch {
      /* ignora */
    }

    // 2) letra embutida nos metadados
    if (!result.text) {
      try {
        const { parseFile } = await loadMetadata();
        const meta = await parseFile(filePath, { duration: false, skipCovers: true });
        const lyrics = meta.common && meta.common.lyrics;
        const first = Array.isArray(lyrics) ? lyrics[0] : lyrics;
        const text = first && typeof first === 'object' ? first.text : first;
        if (text && String(text).trim()) result = { text: String(text), source: 'embedded' };
      } catch {
        /* sem metadados */
      }
    }

    // 3) busca online (LRCLIB - base pública e aberta de letras)
    if (!result.text && payload.title) {
      try {
        const params = new URLSearchParams({
          track_name: String(payload.title),
          artist_name: String(payload.artist || ''),
        });
        if (payload.album) params.set('album_name', String(payload.album));
        if (payload.duration) params.set('duration', String(Math.round(payload.duration)));
        const headers = {
          'User-Agent': 'LumenPlayer (github.com/ronney13/lumen-player)',
        };
        const response = await net.fetch(`https://lrclib.net/api/get?${params}`, {
          headers,
          signal: AbortSignal.timeout(15000),
        });
        let data = null;
        if (response.ok) data = await response.json();
        if (!data || (!data.syncedLyrics && !data.plainLyrics)) {
          const search = new URLSearchParams({ track_name: String(payload.title) });
          if (payload.artist) search.set('artist_name', String(payload.artist));
          const found = await net.fetch(`https://lrclib.net/api/search?${search}`, {
            headers,
            signal: AbortSignal.timeout(15000),
          });
          if (found.ok) {
            const list = await found.json();
            data = Array.isArray(list)
              ? list.find((item) => item.syncedLyrics) || list[0] || null
              : null;
          }
        }
        const text = data ? (data.syncedLyrics || data.plainLyrics || '') : '';
        if (text.trim()) result = { text, source: 'lrclib' };
      } catch {
        /* sem internet: segue sem letra */
      }
    }

    lyricsCache.set(filePath, result);
    if (lyricsCache.size > 80) lyricsCache.delete(lyricsCache.keys().next().value);
    return result;
  });

  ipcMain.handle('library:save-lyrics', async (_event, payload) => {
    const filePath = payload && typeof payload.path === 'string' ? payload.path : '';
    if (!filePath || !fs.existsSync(filePath)) return false;
    const lrcPath = lrcPathFor(filePath);
    try {
      await fsp.writeFile(lrcPath, String((payload && payload.text) || ''), 'utf8');
      lyricsCache.delete(filePath);
      return true;
    } catch {
      return false;
    }
  });

  ipcMain.handle('settings:load', () => store.all());
  ipcMain.handle('settings:save', (_event, data) => {
    const patch = {};
    for (const key of SETTINGS_KEYS) {
      if (data && Object.prototype.hasOwnProperty.call(data, key)) patch[key] = data[key];
    }
    store.setMany(patch);
    store.save();
    if (patch.theme) applyThemeToWindow(patch.theme);
    return true;
  });

  ipcMain.handle('ui:set-theme', (_event, theme) => {
    const next = theme === 'light' ? 'light' : 'dark';
    store.set('theme', next);
    store.save();
    applyThemeToWindow(next);
    return next;
  });

  ipcMain.handle('theme:system', () => (nativeTheme.shouldUseDarkColors ? 'dark' : 'light'));

  ipcMain.handle('window:mini', (_event, enabled) => {
    if (!mainWindow || mainWindow.isDestroyed()) return false;
    const mini = Boolean(enabled);
    if (mainWindow.isMaximized()) mainWindow.unmaximize();
    mainWindow.setResizable(!mini);
    mainWindow.setAlwaysOnTop(mini, 'floating');
    if (mini) {
      mainWindow.setMinimumSize(360, 120);
      mainWindow.setSize(420, 132);
    } else {
      mainWindow.setMinimumSize(940, 600);
      mainWindow.setSize(1180, 760);
    }
    return mini;
  });

  // backup/restauração das configurações
  ipcMain.handle('settings:export', async () => {
    const result = await dialog.showSaveDialog(mainWindow, {
      title: 'Salvar backup das configurações',
      defaultPath: 'lumen-backup.json',
      filters: [{ name: 'Backup JSON', extensions: ['json'] }],
    });
    if (result.canceled || !result.filePath) return null;
    await fsp.writeFile(result.filePath, JSON.stringify(store.all(), null, 2), 'utf8');
    return result.filePath;
  });

  ipcMain.handle('settings:import', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      title: 'Restaurar backup das configurações',
      properties: ['openFile'],
      filters: [{ name: 'Backup JSON', extensions: ['json'] }],
    });
    if (result.canceled || !result.filePaths.length) return null;
    try {
      const parsed = JSON.parse(await fsp.readFile(result.filePaths[0], 'utf8'));
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return { ok: false, error: 'Arquivo de backup inválido.' };
      }
      // Restaura apenas chaves conhecidas: um backup adulterado não pode
      // alterar a URL de atualizações nem ativar a instalação automática.
      const patch = {};
      for (const key of SETTINGS_KEYS) {
        if (Object.prototype.hasOwnProperty.call(parsed, key)) patch[key] = parsed[key];
      }
      store.setMany(patch);
      store.save();
      if (patch.theme) applyThemeToWindow(patch.theme);
      return { ok: true, keys: Object.keys(patch).length };
    } catch (error) {
      return { ok: false, error: String(error.message || error) };
    }
  });

  ipcMain.handle('shell:open-external', (_event, url) => {
    if (typeof url === 'string' && /^https?:\/\//i.test(url)) return shell.openExternal(url);
    return false;
  });

  ipcMain.handle('shell:open-default-apps', async () => {
    // Abre as ConfiguraÃ§Ãµes do Windows na tela de apps padrÃ£o.
    // O deep-link por app registrado funciona no Windows 11; o fallback abre a tela geral.
    const candidates = [
      'ms-settings:defaultapps?registeredAppUser=LumenPlayer',
      'ms-settings:defaultapps',
    ];
    for (const uri of candidates) {
      try {
        await shell.openExternal(uri);
        return true;
      } catch {
        /* tenta o prÃ³ximo */
      }
    }
    return false;
  });

  ipcMain.handle('updates:check', () => updater.check());
  ipcMain.handle('updates:download', () => updater.download());
  ipcMain.handle('updates:install', () => updater.install());
  ipcMain.handle('updates:state', () => updater.state);
  ipcMain.handle('updates:get-config', () => ({
    url: updater.getUrl(),
    auto: Boolean(store.get('autoUpdate', true)),
    autoInstall: Boolean(store.get('autoInstallUpdates', false)),
  }));
  ipcMain.handle('updates:set-config', (_event, config) => {
    if (config && typeof config.url === 'string') store.set('updateUrl', config.url.trim());
    if (config && typeof config.auto === 'boolean') store.set('autoUpdate', config.auto);
    if (config && typeof config.autoInstall === 'boolean') {
      store.set('autoInstallUpdates', config.autoInstall);
    }
    store.save();
    return {
      url: updater.getUrl(),
      auto: Boolean(store.get('autoUpdate', true)),
      autoInstall: Boolean(store.get('autoInstallUpdates', false)),
    };
  });

  // podcasts (feeds RSS buscados pelo processo principal)
  ipcMain.handle('podcasts:catalog', () => PODCAST_CATALOG.map(
    ({ id, name, author, description, site }) => ({ id, name, author, description, site }),
  ));
  ipcMain.handle('podcasts:feed', async (_event, id) => {
    const show = PODCAST_CATALOG.find((item) => item.id === id);
    if (!show) throw new Error('Podcast desconhecido.');
    const response = await net.fetch(show.feed, {
      headers: { 'User-Agent': 'LumenPlayer', 'Cache-Control': 'no-cache' },
      signal: AbortSignal.timeout(30000),
    });
    if (!response.ok) throw new Error(`O feed respondeu HTTP ${response.status}.`);
    return { id: show.id, xml: await response.text() };
  });
}

// --------------------------------------------------------- autoteste (CI)
function makeTestWav() {
  const sampleRate = 44100;
  const seconds = 2;
  const frames = sampleRate * seconds;
  const dataSize = frames * 2 * 2; // 16-bit estÃ©reo
  const buffer = Buffer.alloc(44 + dataSize);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(2, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * 4, 28);
  buffer.writeUInt16LE(4, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);
  for (let i = 0; i < frames; i += 1) {
    const sample = Math.round(Math.sin((2 * Math.PI * 440 * i) / sampleRate) * 9000);
    buffer.writeInt16LE(sample, 44 + i * 4);
    buffer.writeInt16LE(sample, 44 + i * 4 + 2);
  }
  const file = path.join(app.getPath('temp'), 'lumen_smoke.wav');
  fs.writeFileSync(file, buffer);
  return file;
}

function runSmokeTest() {
  const finish = (code, message) => {
    console.log(message);
    app.exit(code);
  };

  mainWindow.webContents.on('console-message', (...args) => {
    const first = args[0];
    const message = first && typeof first === 'object' && 'message' in first
      ? first.message
      : args[2];
    console.log('[renderer]', message);
  });
  mainWindow.webContents.on('preload-error', (_event, preloadPath, error) => {
    console.error('PRELOAD_ERROR', preloadPath, error);
  });

  mainWindow.webContents.once('did-finish-load', async () => {
    try {
      const wav = makeTestWav();
      const wavUrl = pathToFileURL(wav).href;
      const result = await mainWindow.webContents.executeJavaScript(`(async () => {
        const a = document.createElement('audio');
        const canPlay = {
          mp3: a.canPlayType('audio/mpeg'),
          flac: a.canPlayType('audio/flac'),
          wav: a.canPlayType('audio/wav'),
          ogg: a.canPlayType('audio/ogg; codecs=vorbis'),
          opus: a.canPlayType('audio/ogg; codecs=opus'),
          m4a: a.canPlayType('audio/mp4; codecs=mp4a.40.2'),
          aac: a.canPlayType('audio/aac'),
          webm: a.canPlayType('audio/webm; codecs=opus')
        };
        const hasApi = Boolean(window.api && window.api.readMetadata);
        const ready = await new Promise((resolve) => {
          const started = Date.now();
          const poll = () => {
            if (window.__lumenReady) resolve(true);
            else if (Date.now() - started > 5000) resolve(false);
            else setTimeout(poll, 100);
          };
          poll();
        });
        const hasUi = Boolean(document.querySelector('#track-list') && document.querySelector('#btn-play'));
        const sampleRss = '<?xml version="1.0"?><rss xmlns:itunes="http://www.itunes.com/dtds/podcast-1.0.dtd"><channel><title>Teste</title><item><title>Ep 1</title><enclosure url="https://example.com/ep1.mp3" type="audio/mpeg"/><pubDate>Thu, 10 Dec 2026 19:55:01 GMT</pubDate><itunes:duration>00:50:03</itunes:duration><guid>ep1</guid></item><item><title>Sem audio</title><guid>ep2</guid></item></channel></rss>';
        let podcast;
        try {
          const feed = parsePodcastFeed(sampleRss);
          podcast = {
            ok: feed.episodes.length === 1
              && feed.episodes[0].title === 'Ep 1'
              && feed.episodes[0].duration === 3003,
            count: feed.episodes.length,
            first: feed.episodes[0] && feed.episodes[0].title,
            duration: feed.episodes[0] && feed.episodes[0].duration
          };
        } catch (err) {
          podcast = { ok: false, error: String(err) };
        }
        const playback = await new Promise((resolve) => {
          const el = document.createElement('audio');
          el.muted = true;
          el.src = ${JSON.stringify(wavUrl)};
          const timer = setTimeout(() => resolve({ ok: false, why: 'timeout' }), 8000);
          el.addEventListener('error', () => {
            clearTimeout(timer);
            resolve({ ok: false, why: 'error ' + (el.error && el.error.code) });
          });
          el.addEventListener('canplay', async () => {
            try {
              await el.play();
              const started = Date.now();
              const poll = () => {
                if (el.currentTime > 0 || Date.now() - started > 4000) {
                  clearTimeout(timer);
                  resolve({ ok: el.currentTime > 0, currentTime: el.currentTime, duration: el.duration });
                  return;
                }
                setTimeout(poll, 150);
              };
              poll();
            } catch (err) {
              clearTimeout(timer);
              resolve({ ok: false, why: String(err) });
            }
          });
          el.load();
        });
        return { hasApi, hasUi, ready, canPlay, playback, podcast };
      })()`);
      console.log('SMOKE_UI ' + JSON.stringify({
        hasApi: result.hasApi, hasUi: result.hasUi, ready: result.ready,
      }));
      console.log('SMOKE_CANPLAY ' + JSON.stringify(result.canPlay));
      console.log('SMOKE_PLAYBACK ' + JSON.stringify(result.playback));
      console.log('SMOKE_PODCAST ' + JSON.stringify(result.podcast));

      const logic = await mainWindow.webContents.executeJavaScript(`(() => {
        const saved = {
          tracks: state.tracks, index: state.index, selected: state.selected,
          multi: new Set(state.multi), playing: state.playing, repeat: state.repeat,
          query: state.query, libFilter: state.libFilter, volume: state.volume,
          muted: state.muted, eqPreset: state.eqPreset,
        };
        const results = {};
        const mk = (name) => ({
          path: name, url: ${JSON.stringify(wavUrl)}, title: name, duration: 2,
        });
        try {
          state.tracks = [mk('a.mp3'), mk('b.mp3'), mk('c.mp3')];
          state.index = 2;
          state.selected = -1;
          state.multi.clear();

          // Histórico (índice -1) nunca pode entrar na seleção nem apagar a fila.
          selectTrack(-1);
          results.historySafe = state.multi.size === 0
            && state.selected === -1 && state.tracks.length === 3;

          // Remoção em lote: escolhe a faixa correta após a atual removida.
          selectTrack(0);
          selectTrack(2, { range: true });
          state.multi.delete(1);
          state.selected = 2;
          removeSelected();
          results.batchRemoval = state.tracks.length === 1
            && state.tracks[0].path === 'b.mp3'
            && state.index === 0 && state.multi.size === 0;

          // Desfazer remoção individual preserva o índice da faixa atual.
          state.tracks = [mk('a.mp3'), mk('b.mp3'), mk('c.mp3')];
          state.index = 2;
          state.multi.clear();
          removeTrack(1);
          const afterRemove = state.tracks.length === 2 && state.index === 1;
          undoRemove();
          results.undoRemove = afterRemove && state.tracks.length === 3
            && state.tracks[1].path === 'b.mp3' && state.index === 2;

          // Tocar uma faixa limpa a seleção múltipla residual.
          selectTrack(0);
          selectTrack(1, { toggle: true });
          const hadMulti = state.multi.size === 2;
          playIndex(1, { autoplay: false });
          results.playClearsSelection = hadMulti && state.multi.size === 0;

          // Extração de links e letras sincronizadas.
          results.youtube = youTubeId('https://music.youtube.com/watch?v=dQw4w9WgXcQ&list=1') === 'dQw4w9WgXcQ'
            && youTubeId('https://youtu.be/dQw4w9WgXcQ') === 'dQw4w9WgXcQ'
            && youTubeId('invalido') === '';
          const lyrics = parseLyricsText('[00:12.50] Linha B\\n[00:01.00] Linha A');
          results.lyrics = lyrics.synced && lyrics.lines.length === 2
            && lyrics.lines[0].time === 1 && lyrics.lines[0].text === 'Linha A';

          // Repetir a mesma faixa restaura o volume zerado pelo fade-out.
          state.repeat = 'one';
          state.tracks = [mk('loop.wav')];
          state.index = 0;
          audio.volume = 0;
          onEnded();
          results.repeatVolume = audio.volume === state.volume;
        } finally {
          Object.assign(state, saved);
          state.multi = new Set(saved.multi);
          clearTimeout(saveTimer);
          saveTimer = null;
          stopFade();
          audio.pause();
          audio.volume = state.volume;
          audio.removeAttribute('src');
          audio.load();
          renderAll();
        }
        results.ok = Object.values(results).every(Boolean);
        return results;
      })()`);
      console.log('SMOKE_LOGIC ' + JSON.stringify(logic));

      const parsedManifest = parseManifest({
        version: '99.0.0',
        installers: {
          exe: { url: 'https://example.com/setup.exe', sha256: 'a'.repeat(64) },
          msi: { url: 'file:///C:/evil.msi', sha256: 'b'.repeat(64) },
        },
      }, 'https://example.com/update.json');
      const manifestOk = parsedManifest.version === '99.0.0'
        && Boolean(parsedManifest.installers.exe)
        && !parsedManifest.installers.msi
        && isNewer('99.0.0', app.getVersion())
        && !isNewer(app.getVersion(), '99.0.0');
      console.log('SMOKE_MANIFEST ' + JSON.stringify({ ok: manifestOk }));

      const lrcOk = lrcPathFor('C:\\Musicas\\faixa') === 'C:\\Musicas\\faixa.lrc'
        && lrcPathFor('C:\\Musicas\\faixa.mp3') === 'C:\\Musicas\\faixa.lrc';
      console.log('SMOKE_LRC ' + JSON.stringify({ ok: lrcOk }));

      const tracks = await readMetadata([wav]);
      console.log('SMOKE_METADATA ' + JSON.stringify(tracks));

      // teste opcional do atualizador contra um servidor local
      const updateUrl = process.env.LUMEN_SMOKE_UPDATE_URL;
      let update = null;
      let updateOk = true;
      if (updateUrl) {
        const checked = await updater.check(updateUrl);
        update = { check: { status: checked.status, version: checked.info && checked.info.version } };
        if (checked.status === 'available') {
          const downloaded = await updater.download();
          update.download = { status: downloaded.status, file: downloaded.downloaded };
          updateOk = downloaded.status === 'ready'
            && Boolean(downloaded.downloaded)
            && fs.existsSync(downloaded.downloaded);
          if (downloaded.downloaded) fs.rmSync(downloaded.downloaded, { force: true });
        } else {
          updateOk = false;
        }
        console.log('SMOKE_UPDATE ' + JSON.stringify(update));
      }

      const ok = result.hasApi && result.hasUi && result.ready
        && result.playback.ok && result.podcast.ok && logic.ok && manifestOk && lrcOk
        && tracks.length === 1 && updateOk;
      finish(ok ? 0 : 1, ok ? 'SMOKE_OK' : 'SMOKE_FAILED');
    } catch (error) {
      finish(1, 'SMOKE_ERROR ' + error.stack);
    }
  });
}

// ------------------------------------------------------------------- boot
// macOS: abrir arquivos de áudio pelo Finder / "Abrir com" (evento open-file).
app.on('open-file', (event, filePath) => {
  event.preventDefault();
  let target = filePath;
  try {
    if (!isAudioFile(target)) return;
    target = path.resolve(target);
  } catch {
    return;
  }
  sendOpenPaths([target]);
});

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', (_event, argv) => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
    const paths = argv
      .slice(1)
      .filter((arg) => !arg.startsWith('-') && fs.existsSync(arg) && isAudioFile(arg))
      .map((arg) => path.resolve(arg));
    sendOpenPaths(paths);
  });

  app.whenReady().then(() => {
    collectCliPaths();
    store = createStore(path.join(app.getPath('userData'), 'settings.json'));
    updater = createUpdater({
      currentVersion: app.getVersion(),
      userDataDir: app.getPath('userData'),
      getUpdateUrl: () => (store.get('updateUrl', '') || ''),
      send: (payload) => {
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('updates:event', payload);
        }
      },
    });
    registerIpc();
    createWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });

    nativeTheme.on('updated', () => {
      if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.webContents.send(
          'theme:system-changed',
          nativeTheme.shouldUseDarkColors ? 'dark' : 'light',
        );
      }
    });

    // Ao abrir o app (inclusive pelo atalho), verifica se hÃ¡ versÃ£o nova.
    // Com "instalar automaticamente" ligado, baixa e instala sozinho;
    // senÃ£o, o renderer mostra o popup com o botÃ£o "Atualizar agora".
    if (!SMOKE_TEST && store.get('autoUpdate', true) && updater.getUrl()) {
      setTimeout(async () => {
        try {
          const checked = await updater.check();
          if (store.get('autoInstallUpdates', false)
            && checked && checked.status === 'available') {
            const downloaded = await updater.download();
            if (downloaded && downloaded.status === 'ready') {
              await updater.install();
            }
          }
        } catch (err) {
          console.error('Auto-update:', err);
        }
      }, 3500);
    }
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
