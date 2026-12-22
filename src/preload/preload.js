'use strict';

const { contextBridge, ipcRenderer, webUtils } = require('electron');

contextBridge.exposeInMainWorld('api', {
  // informações do app
  appInfo: () => ipcRenderer.invoke('app:info'),

  // biblioteca
  pickFiles: () => ipcRenderer.invoke('dialog:open-files'),
  pickFolder: () => ipcRenderer.invoke('dialog:open-folder'),
  saveM3u: (payload) => ipcRenderer.invoke('dialog:save-m3u', payload),
  openM3u: () => ipcRenderer.invoke('dialog:open-m3u'),
  expandPaths: (paths) => ipcRenderer.invoke('library:expand', paths),
  scanFolder: (folder) => ipcRenderer.invoke('library:scan', folder),
  readMetadata: (paths) => ipcRenderer.invoke('library:metadata', paths),
  getCover: (filePath) => ipcRenderer.invoke('library:cover', filePath),
  getLyrics: (payload) => ipcRenderer.invoke('library:lyrics', payload),
  saveLyrics: (payload) => ipcRenderer.invoke('library:save-lyrics', payload),
  pathForFile: (file) => webUtils.getPathForFile(file),

  // preferências
  loadSettings: () => ipcRenderer.invoke('settings:load'),
  saveSettings: (data) => ipcRenderer.invoke('settings:save', data),
  setTheme: (theme) => ipcRenderer.invoke('ui:set-theme', theme),
  getSystemTheme: () => ipcRenderer.invoke('theme:system'),
  setMini: (enabled) => ipcRenderer.invoke('window:mini', enabled),
  onSystemThemeChanged: (callback) => {
    const listener = (_event, theme) => callback(theme);
    ipcRenderer.on('theme:system-changed', listener);
    return () => ipcRenderer.removeListener('theme:system-changed', listener);
  },
  exportSettings: () => ipcRenderer.invoke('settings:export'),
  importSettings: () => ipcRenderer.invoke('settings:import'),

  // atualizações
  checkUpdates: () => ipcRenderer.invoke('updates:check'),
  downloadUpdate: () => ipcRenderer.invoke('updates:download'),
  installUpdate: () => ipcRenderer.invoke('updates:install'),
  updateState: () => ipcRenderer.invoke('updates:state'),
  updateConfig: () => ipcRenderer.invoke('updates:get-config'),
  setUpdateConfig: (config) => ipcRenderer.invoke('updates:set-config', config),
  onUpdateEvent: (callback) => {
    const listener = (_event, data) => callback(data);
    ipcRenderer.on('updates:event', listener);
    return () => ipcRenderer.removeListener('updates:event', listener);
  },

  // podcasts
  podcastCatalog: () => ipcRenderer.invoke('podcasts:catalog'),
  podcastFeed: (id) => ipcRenderer.invoke('podcasts:feed', id),

  // arquivos abertos pelo Windows / segunda instância
  onOpenPaths: (callback) => {
    const listener = (_event, paths) => callback(paths);
    ipcRenderer.on('app:open-paths', listener);
    return () => ipcRenderer.removeListener('app:open-paths', listener);
  },

  openExternal: (url) => ipcRenderer.invoke('shell:open-external', url),
  openDefaultApps: () => ipcRenderer.invoke('shell:open-default-apps'),
});
