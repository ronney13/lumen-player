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
    return settings;
  };

  const saveSettings = (data) => {
    if (!data || typeof data !== 'object') return;
    const merged = { ...loadSettings(), ...data };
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
      resolve(paths);
    }, { once: true });
    input.click();
  });

  const readMetadata = async (paths) => {
    const tracks = [];
    for (const filePath of paths || []) {
      const file = pendingFiles.get(filePath);
      if (!file) continue;
      tracks.push({
        path: filePath,
        url: URL.createObjectURL(file),
        title: file.name.replace(/\.[^.]+$/, ''),
        artist: '',
        album: '',
        duration: 0,
        ext: (file.name.split('.').pop() || '').toLowerCase(),
        genre: '',
      });
    }
    return tracks;
  };

  const PODCAST_FEEDS = {
    diocast: 'https://anchor.fm/s/4c177cd4/podcast/rss',
  };

  window.api = {
    appInfo: async () => ({ name: 'Lumen Player', version: '__LUMEN_VERSION__', platform: 'mobile' }),

    pickFiles: () => pickWithInput(),
    pickFolder: () => pickWithInput({ directory: true }),
    expandPaths: async (paths) => (paths || []).filter((key) => pendingFiles.has(key)),
    readMetadata,
    getCover: async () => null,
    pathForFile: (file) => (file && file.name) || '',

    loadSettings: async () => loadSettings(),
    saveSettings: async (data) => saveSettings(data),
    setTheme: async () => true,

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
