'use strict';

/* =====================================================================
   Lumen Player - ponte mobile (Capacitor / navegador)
   Substitui a API do Electron quando ela não existe. Mantém o app
   funcionando no celular: arquivos locais via seletor do sistema,
   rádios, podcasts e preferências no armazenamento local.
   ===================================================================== */

(() => {
  if (window.api) return; // no Electron a API real já existe

  const pendingFiles = new Map(); // caminho -> File escolhido pelo usuário
  const SETTINGS_KEY = 'lumen-settings-v1';

  const loadSettings = () => {
    let settings = {};
    try {
      settings = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}') || {};
    } catch {
      settings = {};
    }
    // URLs de arquivos locais (blob:) não sobrevivem ao reinício do app.
    if (Array.isArray(settings.playlist)) {
      const alive = settings.playlist.filter(
        (track) => track && !String(track.url || '').startsWith('blob:'),
      );
      settings.playlist = alive;
      if (!(Number.isInteger(settings.index) && settings.index >= 0 && settings.index < alive.length)) {
        settings.index = alive.length ? 0 : -1;
      }
    }
    // Playlists e histórico também não podem manter blobs mortos após reiniciar o app.
    if (Array.isArray(settings.playlists)) {
      settings.playlists = settings.playlists.map((playlist) => (playlist && Array.isArray(playlist.tracks)
        ? { ...playlist, tracks: playlist.tracks.filter(
          (track) => track && !String(track.url || '').startsWith('blob:'),
        ) }
        : playlist)).filter((playlist) => playlist && typeof playlist.id === 'string');
    }
    if (Array.isArray(settings.history)) {
      settings.history = settings.history.filter(
        (track) => track && !String(track.url || '').startsWith('blob:'),
      );
    }
    return settings;
  };

  const stripDeadBlobs = (data) => {
    if (!data || typeof data !== 'object') return data;
    const clean = { ...data };
    const purge = (list) => (Array.isArray(list)
      ? list.filter((track) => track && !String(track.url || '').startsWith('blob:'))
      : list);
    clean.playlist = purge(data.playlist);
    clean.history = purge(data.history);
    if (Array.isArray(data.playlists)) {
      clean.playlists = data.playlists.map((playlist) => (playlist && Array.isArray(playlist.tracks)
        ? { ...playlist, tracks: purge(playlist.tracks) }
        : playlist));
    }
    return clean;
  };

  const saveSettings = (data) => {
    if (!data || typeof data !== 'object') return;
    const merged = { ...loadSettings(), ...stripDeadBlobs(data) };
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(merged));
    } catch {
      /* armazenamento cheio: ignora */
    }
  };

  const pickWithInput = (options = {}) => new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    input.accept = 'audio/*,.mp3,.flac,.wav,.ogg,.opus,.m4a,.aac,.webm,.wma,.aiff';
    if (options.directory) input.webkitdirectory = true;
    input.addEventListener('change', () => {
      const files = [...(input.files || [])];
      const paths = files.map((file, position) => {
        const key = file.webkitRelativePath || file.name || `file-${position}`;
        pendingFiles.set(key, file);
        return key;
      });
      input.remove();
      resolve(paths);
    }, { once: true });
    input.addEventListener('cancel', () => {
      input.remove();
      resolve([]);
    }, { once: true });
    document.body.append(input);
    input.click();
  });

  const probeDuration = (file) => new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const probe = document.createElement('audio');
    let done = false;
    let timer;
    const finish = (duration) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      probe.removeAttribute('src');
      probe.load();
      URL.revokeObjectURL(url);
      resolve(duration);
    };
    timer = setTimeout(() => finish(0), 2500);
    probe.preload = 'metadata';
    probe.addEventListener('loadedmetadata', () => finish(
      Number.isFinite(probe.duration) ? probe.duration : 0,
    ), { once: true });
    probe.addEventListener('error', () => finish(0), { once: true });
    probe.src = url;
  });

  const readMetadata = async (paths) => {
    const entries = (paths || [])
      .map((filePath) => ({ filePath, file: pendingFiles.get(filePath) }))
      .filter((entry) => entry.file);
    const tracks = new Array(entries.length);
    let cursor = 0;
    const workers = Array.from({ length: Math.min(6, entries.length) }, async () => {
      while (cursor < entries.length) {
        const position = cursor++;
        const { filePath, file } = entries[position];
        const base = file.name.replace(/\.[^.]+$/, '');
        const parts = base.split(/\s+-\s+/);
        const artist = parts.length > 1 ? parts.shift().trim() : '';
        const title = parts.join(' - ').trim() || base;
        tracks[position] = {
          path: filePath,
          url: URL.createObjectURL(file),
          title,
          artist,
          album: '',
          duration: await probeDuration(file),
          ext: (file.name.split('.').pop() || '').toLowerCase(),
          genre: '',
        };
      }
    });
    await Promise.all(workers);
    return tracks;
  };

  const PODCAST_FEEDS = {
    diocast: 'https://anchor.fm/s/4c177cd4/podcast/rss',
  };

  const LYRICS_KEY = 'lumen-lyrics-v1:';

  const pickTextFile = (accept) => new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = accept;
    input.addEventListener('change', async () => {
      const file = input.files && input.files[0];
      if (!file) {
        input.remove();
        resolve(null);
        return;
      }
      try {
        const content = await file.text();
        input.remove();
        resolve({ path: file.name, content });
      } catch {
        input.remove();
        resolve(null);
      }
    }, { once: true });
    input.addEventListener('cancel', () => {
      input.remove();
      resolve(null);
    }, { once: true });
    document.body.append(input);
    input.click();
  });

  const downloadText = (name, content, mime) => {
    const url = URL.createObjectURL(new Blob([content], { type: mime }));
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    return name;
  };

  window.api = {
    appInfo: async () => ({ name: 'Lumen Player', version: '__LUMEN_VERSION__', platform: 'mobile' }),

    pickFiles: () => pickWithInput(),
    pickFolder: () => pickWithInput({ directory: true }),
    expandPaths: async (paths) => (paths || []).map((requested) => {
      if (pendingFiles.has(requested)) return requested;
      const norm = String(requested || '').replace(/\\/g, '/').toLowerCase();
      if (!norm) return null;
      const base = norm.split('/').pop();
      for (const key of pendingFiles.keys()) {
        const candidate = key.replace(/\\/g, '/').toLowerCase();
        if (candidate === norm || candidate.endsWith(`/${norm}`)
          || candidate.split('/').pop() === base) return key;
      }
      return null;
    }).filter(Boolean),
    readMetadata,
    getCover: async () => null,
    pathForFile: (file) => {
      if (!file || !file.name) return '';
      let key = file.name;
      let suffix = 1;
      while (pendingFiles.has(key)) {
        key = `${suffix++}-${file.name}`;
      }
      pendingFiles.set(key, file);
      return key;
    },

    loadSettings: async () => loadSettings(),
    saveSettings: async (data) => saveSettings(data),
    setTheme: async () => true,
    getSystemTheme: async () => (
      window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches
        ? 'light' : 'dark'
    ),
    onSystemThemeChanged: (callback) => {
      const query = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');
      if (!query || !query.addEventListener) return () => {};
      const listener = () => callback(query.matches ? 'dark' : 'light');
      query.addEventListener('change', listener);
      return () => query.removeEventListener('change', listener);
    },
    setMini: async () => false,

    saveM3u: async ({ name, content } = {}) => downloadText(
      `${String((name && name.trim()) || 'playlist').replace(/[^\w .-]/g, '_')}.m3u8`,
      String(content || ''),
      'audio/x-mpegurl',
    ),
    openM3u: () => pickTextFile('.m3u,.m3u8,text/plain'),

    getLyrics: async (payload) => {
      const key = payload && payload.path ? LYRICS_KEY + payload.path : '';
      let text = '';
      try {
        text = key ? (localStorage.getItem(key) || '') : '';
      } catch {
        text = '';
      }
      return { text, source: text ? 'local' : 'none' };
    },
    saveLyrics: async (payload) => {
      const key = payload && payload.path ? LYRICS_KEY + payload.path : '';
      if (!key) return false;
      try {
        const text = String((payload && payload.text) || '');
        if (text.trim()) localStorage.setItem(key, text);
        else localStorage.removeItem(key);
        return true;
      } catch {
        return false;
      }
    },

    exportSettings: async () => downloadText(
      'lumen-backup.json',
      JSON.stringify(loadSettings(), null, 2),
      'application/json',
    ),
    importSettings: async () => {
      const file = await pickTextFile('.json,application/json');
      if (!file) return null;
      try {
        const parsed = JSON.parse(file.content);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          return { ok: false, error: 'Arquivo de backup inválido.' };
        }
        saveSettings(parsed);
        return { ok: true, keys: Object.keys(parsed).length };
      } catch (error) {
        return { ok: false, error: String(error.message || error) };
      }
    },

    checkUpdates: async () => ({ status: 'no-url' }),
    downloadUpdate: async () => ({ status: 'error', error: 'Atualizações pelo app são só no desktop.' }),
    installUpdate: async () => ({ status: 'idle' }),
    updateState: async () => ({ status: 'idle', currentVersion: '__LUMEN_VERSION__' }),
    updateConfig: async () => ({ url: '', auto: false, autoInstall: false }),
    setUpdateConfig: async () => ({ url: '', auto: false, autoInstall: false }),
    onUpdateEvent: () => () => {},

    podcastCatalog: async () => [],
    podcastFeed: async (id) => {
      const feed = PODCAST_FEEDS[id];
      if (!feed) throw new Error('Podcast desconhecido.');
      const response = await fetch(feed);
      if (!response.ok) throw new Error(`O feed respondeu HTTP ${response.status}.`);
      return { id, xml: await response.text() };
    },

    onOpenPaths: () => () => {},

    openExternal: async (url) => {
      window.open(url, '_blank', 'noopener');
      return true;
    },
    openDefaultApps: async () => false,
  };
})();
