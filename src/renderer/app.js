'use strict';

/* =====================================================================
   Lumen Player - interface (renderer)
   ===================================================================== */

const $ = (selector) => document.querySelector(selector);
const appApi = window.api;
let audio = $('#audio');
let audioRouted = false; // true quando o elemento atual foi ligado ao grafo de Web Audio (EQ)

const els = {
  // lista
  list: $('#track-list'),
  header: $('#track-header'),
  empty: $('#empty'),
  search: $('#search'),
  clear: $('#btn-clear'),
  count: $('#track-count'),
  statDuration: $('#stat-duration'),
  statArtists: $('#stat-artists'),
  // destaque / barra
  heroTitle: $('#hero-title'),
  heroSub: $('#hero-sub'),
  heroCover: $('#hero-cover-img'),
  heroNote: $('#hero-note'),
  heroEq: $('#hero-eq'),
  barTitle: $('#bar-title'),
  barArtist: $('#bar-artist'),
  barCover: $('#bar-cover-img'),
  barNote: $('#bar-note'),
  // transporte
  play: $('#btn-play'),
  prev: $('#btn-prev'),
  next: $('#btn-next'),
  shuffle: $('#btn-shuffle'),
  repeat: $('#btn-repeat'),
  speed: $('#btn-speed'),
  sleep: $('#btn-sleep'),
  sleepLabel: $('#sleep-label'),
  seek: $('#seek'),
  timeNow: $('#time-now'),
  timeTotal: $('#time-total'),
  volume: $('#volume'),
  mute: $('#btn-mute'),
  // ações
  addFiles: $('#btn-add-files'),
  addFolder: $('#btn-add-folder'),
  version: $('#version'),
  drop: $('#drop-overlay'),
  toast: $('#toast'),
  theme: $('#btn-theme'),
  defaultApp: $('#btn-default-app'),
  // atualizações
  updDialog: $('#updates-dialog'),
  updCurrent: $('#upd-current'),
  updUrl: $('#upd-url'),
  updAuto: $('#upd-auto'),
  updStatus: $('#upd-status'),
  updNotes: $('#upd-notes'),
  updProgress: $('#upd-progress'),
  updProgressFill: $('#upd-progress-fill'),
  updCheck: $('#upd-check'),
  updInstall: $('#upd-install'),
  updCloseX: $('#upd-close-x'),
  updPill: $('#update-pill'),
  updPillText: $('#update-pill-text'),
  updPopup: $('#update-popup'),
  updPopupSub: $('#update-popup-sub'),
  updPopupGo: $('#update-popup-go'),
  updPopupLater: $('#update-popup-later'),
  btnUpdates: $('#btn-updates'),
  // equalizador
  eqPreset: $('#eq-preset'),
  eqGenre: $('#eq-genre'),
  eqStatus: $('#eq-status'),
  eqBars: $('#eq-bars'),
  eqSliders: $('#eq-sliders'),
  eqSliderInputs: [],
  // abas / biblioteca / playlists / online
  viewTabs: [...document.querySelectorAll('.view-tab')],
  libTabs: [...document.querySelectorAll('.lib-tab')],
  views: {
    library: $('#view-library'),
    playlists: $('#view-playlists'),
    online: $('#view-online'),
    podcasts: $('#view-podcasts'),
    youtube: $('#view-youtube'),
    config: $('#view-config'),
  },
  emptyTitle: $('#empty-title'),
  emptyText: $('#empty-text'),
  selectionBar: $('#selection-bar'),
  selectionCount: $('#selection-count'),
  btnSelRemove: $('#btn-sel-remove'),
  btnSelClear: $('#btn-sel-clear'),
  btnQueueToPlaylist: $('#btn-queue-to-playlist'),
  playlistName: $('#playlist-name'),
  btnCreatePlaylist: $('#btn-create-playlist'),
  playlistGrid: $('#playlist-grid'),
  playlistsEmpty: $('#playlists-empty'),
  playlistDetail: $('#playlist-detail'),
  playlistDetailName: $('#playlist-detail-name'),
  playlistTrackList: $('#playlist-track-list'),
  btnPlaylistPlay: $('#btn-playlist-play'),
  btnPlaylistAddQueue: $('#btn-playlist-add-queue'),
  btnPlaylistRename: $('#btn-playlist-rename'),
  btnPlaylistExport: $('#btn-playlist-export'),
  btnPlaylistImport: $('#btn-playlist-import'),
  btnPlaylistDelete: $('#btn-playlist-delete'),
  onlineGrid: $('#online-grid'),
  onlineHint: $('#online-hint'),
  // configurações / sobre
  setThemeDark: $('#set-theme-dark'),
  setThemeLight: $('#set-theme-light'),
  setThemeSystem: $('#set-theme-system'),
  accentPicker: $('#accent-picker'),
  setBlur: $('#set-blur'),
  setEqMode: $('#set-eq-mode'),
  setVersion: $('#set-version'),
  setAutoInstall: $('#set-auto-install'),
  setCheckUpdates: $('#set-check-updates'),
  setDefaultApp: $('#set-default-app'),
  aboutVersion: $('#about-version'),
  aboutGithub: $('#about-github'),
  aboutReleases: $('#about-releases'),
  // youtube
  youtubeUrl: $('#youtube-url'),
  youtubeFrame: $('#youtube-frame'),
  youtubePlaceholder: $('#youtube-placeholder'),
  youtubeControls: $('#youtube-controls'),
  ytPlay: $('#yt-play'),
  ytBack: $('#yt-back'),
  ytFwd: $('#yt-fwd'),
  ytSeek: $('#yt-seek'),
  ytTime: $('#yt-time'),
  ytDur: $('#yt-dur'),
  ytMute: $('#yt-mute'),
  ytVolume: $('#yt-volume'),
  btnYoutubePlay: $('#btn-youtube-play'),
  btnYoutubeMusic: $('#btn-youtube-music'),
  btnMini: $('#btn-mini'),
  setFade: $('#set-fade'),
  btnBackup: $('#btn-backup'),
  btnRestore: $('#btn-restore'),
  onlineFilterAll: $('#online-filter-all'),
  onlineFilterFav: $('#online-filter-fav'),
  sortButtons: [...document.querySelectorAll('.th.sortable')],
  // letras
  lyricsPanel: $('#lyrics-panel'),
  lyricsTrack: $('#lyrics-track'),
  lyricsBody: $('#lyrics-body'),
  btnLyrics: $('#btn-lyrics'),
  btnLyricsRefresh: $('#btn-lyrics-refresh'),
  btnLyricsEdit: $('#btn-lyrics-edit'),
  btnLyricsClose: $('#btn-lyrics-close'),
  // podcasts
  podcastShow: $('#podcast-show'),
  podcastShowName: $('#podcast-show-name'),
  podcastShowDesc: $('#podcast-show-desc'),
  podcastShowImg: $('#podcast-show-img'),
  btnPodcastSpotify: $('#btn-podcast-spotify'),
  podcastHint: $('#podcast-hint'),
  podcastEpisodes: $('#podcast-episodes'),
  podcastMore: $('#podcast-more'),
  btnPodcastMore: $('#btn-podcast-more'),
  btnPodcastSite: $('#btn-podcast-site'),
  podcastEmpty: $('#podcast-empty'),
  podcastEmptyTitle: $('#podcast-empty-title'),
  podcastEmptyText: $('#podcast-empty-text'),
};

const state = {
  tracks: [],
  index: -1,
  selected: -1,
  multi: new Set(),
  playing: false,
  shuffle: false,
  repeat: 'off',
  speed: 1,
  history: [],
  query: '',
  volume: 0.8,
  muted: false,
  theme: 'dark',
  themeMode: 'dark',
  eqPreset: 'auto',
  eqCustom: [0, 0, 0, 0, 0, 0, 0, 0],
  eqByGenre: {},
  accent: 'lumen',
  blur: true,
  fade: true,
  mini: false,
  view: 'library',
  libFilter: 'all',
  sortBy: '',
  sortDir: 1,
  favorites: new Set(),
  radioFavorites: new Set(),
  onlineFilter: 'all',
  playlists: [],
  activePlaylist: null,
  positions: {},
  podcast: null,
  podcastShown: 60,
  lyricsLines: [],
  lyricsSynced: false,
  lyricsText: '',
  cover: null,
  coverCache: new Map(),
};

let info = { name: 'Lumen Player', version: '1.0.0' };
let updateState = null;
let toastTimer = null;
let saveTimer = null;
let seeking = false;
let errorStreak = 0;
const dismissedUpdateVersions = new Set();
let updatePopupVersion = '';

// --------------------------------------------------------------- áudio / EQ
const EQ_FREQS = [60, 170, 310, 600, 1000, 3000, 6000, 12000];
const PLAYBACK_SPEEDS = [0.75, 1, 1.25, 1.5, 2];
const SLEEP_OPTIONS = [15, 30, 60, 90];
let sleepEndsAt = 0;
let sleepTimer = null;
let sleepLabelTimer = null;
let pendingResume = 0;
let lastPositionSave = 0;
let lyricsActiveLine = -1;
let fadeTimer = null;
let fadingOut = false;
let fadePending = false;
let positionsDirty = false;
let lastRemoval = null;
let bootReady = false;
const pendingOpenPaths = [];
const EQ_PRESETS = {
  flat:      { label: 'Flat',                 gains: [0, 0, 0, 0, 0, 0, 0, 0] },
  pop:       { label: 'Pop',                  gains: [-1, 2, 4, 4, 2, 0, -1, -1] },
  rock:      { label: 'Rock',                 gains: [4, 3, 1, -1, -1, 1, 3, 4] },
  mpb:       { label: 'MPB',                  gains: [1, 1, 2, 2, 1, 1, 2, 2] },
  samba:     { label: 'Samba / Pagode',       gains: [3, 4, 2, 0, -1, 0, 2, 3] },
  sertanejo: { label: 'Sertanejo / Forró',    gains: [3, 2, 1, 1, 0, 1, 2, 3] },
  funk:      { label: 'Funk',                 gains: [6, 5, 2, 0, -1, 0, 2, 3] },
  eletronica:{ label: 'Eletrônica / Dance',   gains: [5, 4, 1, 0, -1, 1, 3, 4] },
  hiphop:    { label: 'Hip Hop / Rap',        gains: [5, 4, 1, 0, -1, 1, 2, 3] },
  jazz:      { label: 'Jazz / Lo-Fi',         gains: [2, 1, 0, 2, 2, 1, 2, 2] },
  classica:  { label: 'Clássica',             gains: [3, 2, 0, 0, 0, 0, 2, 3] },
  gospel:    { label: 'Gospel',               gains: [1, 1, 2, 3, 2, 1, 1, 2] },
  reggae:    { label: 'Reggae',               gains: [4, 3, 0, -1, 0, 1, 2, 3] },
  metal:     { label: 'Metal',                gains: [5, 4, 1, -1, 0, 2, 4, 5] },
  voz:       { label: 'Voz / Notícias',       gains: [-2, -1, 1, 4, 4, 2, 0, -2] },
};
const EQ_RULES = [
  ['sertanejo', /sertanej|moda de viola|arrocha|piseiro|forr[oó]|xote|bai[aã]o|vaquejada/],
  ['samba', /samba|pagode|ax[eé]|carnaval/],
  ['funk', /funk|trap brasil|mandel[aã]o|brega funk/],
  ['eletronica', /electro|eletr[oô]nica|dance|house|techno|trance|edm|drum.?n.?bass|dubstep/],
  ['hiphop', /hip.?hop|rap|r&b|rnb|soul|trap/],
  ['rock', /rock|punk|grunge|indie|alternative/],
  ['metal', /metal|hardcore/],
  ['jazz', /jazz|blues|lo-?fi|chill|bossa/],
  ['classica', /cl[aá]ssic|erudit|orchestra|symphon|piano|instrumental/],
  ['gospel', /gospel|crist|louvor|cat[oó]lic|evang[eé]lic|worship/],
  ['reggae', /reggae|ska/],
  ['mpb', /mpb|musica popular|m[uú]sica brasileira/],
  ['pop', /pop|top 40|hits|teen|k-?pop/],
  ['voz', /not[ií]cia|news|talk|podcast|radio jornal|entrevista|esporte/],
];

const RADIO_STATIONS = [
  // pop & rock
  { id: 'mix',      group: 'Pop & Rock',              name: 'Rádio Mix FM',          genre: 'Pop / Rock',            genreKey: 'pop',        url: 'https://playerservices.streamtheworld.com/api/livestream-redirect/MIXFM_SAOPAULOAAC.aac' },
  { id: 'cidade',   group: 'Pop & Rock',              name: 'Rádio Cidade',          genre: 'Rock / Pop',            genreKey: 'rock',       url: 'https://playerservices.streamtheworld.com/api/livestream-redirect/RADIOCIDADEAAC.aac' },
  { id: 'rock89',   group: 'Pop & Rock',              name: 'Rádio Rock 89,1 FM',    genre: 'Rock',                  genreKey: 'rock',       url: 'https://playerservices.streamtheworld.com/api/livestream-redirect/RADIO_89FM_ADP.aac?dist=site-89fm' },
  { id: 'kiss',     group: 'Pop & Rock',              name: 'Kiss FM 92.5',          genre: 'Rock / Pop',            genreKey: 'rock',       url: 'https://playerservices.streamtheworld.com/api/livestream-redirect/RADIO_KISSFM_ADP.aac' },
  { id: 'classicr', group: 'Pop & Rock',              name: 'BR Classic Rock',       genre: 'Rock clássico',         genreKey: 'rock',       url: 'https://stream.zeno.fm/nbq1aq62gd0uv' },
  { id: 'disney',   group: 'Pop & Rock',              name: 'Rádio Disney 91.3',     genre: 'Pop',                   genreKey: 'pop',        url: 'https://playerservices.streamtheworld.com/api/livestream-redirect/DISNEY_BRA_SP.mp3' },
  // mpb & samba
  { id: 'jbfm',     group: 'MPB & Samba',             name: 'JB FM',                 genre: 'MPB / Adulto',          genreKey: 'mpb',        url: 'https://playerservices.streamtheworld.com/api/livestream-redirect/JBFMAAC.aac' },
  { id: 'nova',     group: 'MPB & Samba',             name: 'NovaBrasil FM',         genre: 'MPB',                   genreKey: 'mpb',        url: 'https://playerservices.streamtheworld.com/api/livestream-redirect/NOVABRASIL_SPAAC.aac' },
  { id: 'alphampb', group: 'MPB & Samba',             name: 'Alpha MPB',             genre: 'MPB',                   genreKey: 'mpb',        url: 'https://playerservices.streamtheworld.com/api/livestream-redirect/ALPHAMPBAAC.aac' },
  { id: 'batuta',   group: 'MPB & Samba',             name: 'Rádio Batuta MPB',      genre: 'MPB / Instrumental',    genreKey: 'mpb',        url: 'http://radioims.out.airtime.pro:8000/radioims_a' },
  { id: 'samba',    group: 'MPB & Samba',             name: 'FM O Dia',              genre: 'Samba / Pagode',        genreKey: 'samba',      url: 'https://wz7.servidoresbrasil.com:8274/stream' },
  { id: 'gerasamba',group: 'MPB & Samba',             name: 'Geração Samba e Pagode', genre: 'Samba / Pagode',        genreKey: 'samba',      url: 'https://stream.geracaoradios.com.br/listen/samba/radio' },
  // sertanejo & forró
  { id: 'sert',     group: 'Sertanejo & Forró',       name: 'Rádio Sertaneja',       genre: 'Sertanejo',             genreKey: 'sertanejo',  url: 'https://sc4s.cdn.upx.com:8067/stream' },
  { id: 'forro',    group: 'Sertanejo & Forró',       name: 'Riacho FM',             genre: 'Forró / Sertanejo',     genreKey: 'sertanejo',  url: 'https://stm23.srvaudio.com.br:10974/stream' },
  { id: 'buteco',   group: 'Sertanejo & Forró',       name: 'Buteco Sertanejo',      genre: 'Sertanejo',             genreKey: 'sertanejo',  url: 'https://stream.zeno.fm/6kumndewqbruv' },
  { id: 'bhfm',     group: 'Sertanejo & Forró',       name: 'BH FM 102.1',           genre: 'Popular / Sertanejo',   genreKey: 'sertanejo',  url: 'https://playerservices.streamtheworld.com/api/livestream-redirect/BHFMAAC.aac' },
  { id: 'nordeste', group: 'Sertanejo & Forró',       name: 'Nordeste FM 95.3',      genre: 'Forró',                 genreKey: 'sertanejo',  url: 'https://cast.radiu.live:9988/stream' },
  // funk, dance & rap
  { id: 'band',     group: 'Funk, Dance & Rap',       name: 'Band FM',              genre: 'Funk / Pop',            genreKey: 'funk',       url: 'https://playerservices.streamtheworld.com/api/livestream-redirect/BANDFM_SPAAC.aac' },
  { id: 'furacao',  group: 'Funk, Dance & Rap',       name: 'Rádio Furacão 2000',    genre: 'Funk',                  genreKey: 'funk',       url: 'https://servidor24-1.brlogic.com:7516/live?source=website' },
  { id: 'jovem',    group: 'Funk, Dance & Rap',       name: 'Jovem Pan FM',          genre: 'Pop / Dance',           genreKey: 'eletronica', url: 'https://live.paineldj.com.br/proxy/jfloripa?mp=/stream' },
  { id: 'flashhits',group: 'Funk, Dance & Rap',       name: 'Flash Hits',            genre: 'Dance / Hits',          genreKey: 'eletronica', url: 'https://radio.flashhits.com.br/mp3' },
  { id: 'dance2000',group: 'Funk, Dance & Rap',       name: 'Dance Music Anos 2000', genre: 'Dance / Eletrônica',    genreKey: 'eletronica', url: 'https://cloud1.cdnseguro.com:2190/;' },
  { id: 'rap',      group: 'Funk, Dance & Rap',       name: 'Rádio Rap Brasil',      genre: 'Rap / Hip Hop',         genreKey: 'hiphop',     url: 'https://stream.zeno.fm/7c83b37e32quv' },
  { id: 'rcp',      group: 'Funk, Dance & Rap',       name: 'Rádio RCP',             genre: 'Rap / Hip Hop',         genreKey: 'hiphop',     url: 'https://paineldj5.com.br:2199/proxy/rcpfm?mp=/stream' },
  // gospel
  { id: 'gospel',   group: 'Gospel',                  name: 'MGT Gospel',            genre: 'Gospel',                genreKey: 'gospel',     url: 'https://cast.mgtradio.net/radio/8040/aac' },
  { id: 'melodia',  group: 'Gospel',                  name: 'Rádio Melodia 97.5',    genre: 'Gospel',                genreKey: 'gospel',     url: 'https://playerservices.streamtheworld.com/api/livestream-redirect/MELODIAFMAAC.aac' },
  // jazz, lo-fi & clássica
  { id: 'lofi',     group: 'Jazz, Lo-Fi & Clássica',  name: 'Hunter.FM Lo-Fi',       genre: 'Lo-Fi / Chill',         genreKey: 'jazz',       url: 'https://live.hunter.fm/lofi_normal' },
  { id: 'smoothjazz',group: 'Jazz, Lo-Fi & Clássica', name: 'Smooth Jazz Lounge',    genre: 'Jazz / Smooth',         genreKey: 'jazz',       url: 'https://radio4.vip-radios.fm:18060/stream-128kmp3-SmoothJazzLounge' },
  { id: 'tropicaljazz',group: 'Jazz, Lo-Fi & Clássica',name: 'Tropical Smooth Jazz', genre: 'Jazz',                  genreKey: 'jazz',       url: 'https://servidor32-3.brlogic.com:8230/live' },
  { id: 'class',    group: 'Jazz, Lo-Fi & Clássica',  name: 'Antena 1',              genre: 'Clássica / Light',      genreKey: 'classica',   url: 'https://antenaone.crossradio.com.br/stream/1;' },
  { id: 'novainst', group: 'Jazz, Lo-Fi & Clássica',  name: 'Nova Instrumental',     genre: 'Instrumental / Clássica', genreKey: 'classica', url: 'https://streaming.radioempresabrasil.com.br/proxy/novainstrumental/stream' },
  // reggae
  { id: 'reggae',   group: 'Reggae',                  name: 'Planeta Reggae',        genre: 'Reggae',                genreKey: 'reggae',     url: 'https://stream3.svrdedicado.org:8302/stream' },
  { id: 'reggaebr', group: 'Reggae',                  name: 'Reggae Brasil',         genre: 'Reggae',                genreKey: 'reggae',     url: 'https://casthttps.suaradionanet.net/13805/stream' },
  // notícias
  { id: 'cbn',      group: 'Notícias',                name: 'CBN Notícias',          genre: 'Notícias',              genreKey: 'voz',        url: 'https://playerservices.streamtheworld.com/api/livestream-redirect/CBN_SPAAC.aac' },
  { id: 'bandnews', group: 'Notícias',                name: 'BandNews FM',           genre: 'Notícias',              genreKey: 'voz',        url: 'https://playerservices.streamtheworld.com/api/livestream-redirect/BANDNEWSFM_SPAAC_SC' },
  // católicas
  { id: 'aparecida',  group: 'Católicas', name: 'Rádio Aparecida 104.3',  genre: 'Católica',           genreKey: 'gospel', url: 'https://aparecida.jmvstream.com/stream' },
  { id: 'cancaonova', group: 'Católicas', name: 'Canção Nova',            genre: 'Católica',           genreKey: 'gospel', url: 'https://cloud1.cdnseguro.com:20038/stream' },
  { id: 'mariabrasil',group: 'Católicas', name: 'Rádio Maria Brasil',     genre: 'Católica',           genreKey: 'gospel', url: 'http://dreamsiteradiocp.com:8064/stream' },
  { id: 'catedral',   group: 'Católicas', name: 'Rádio Catedral 106.7',    genre: 'Católica',           genreKey: 'gospel', url: 'https://hts10.brascast.com:13728/live' },
  { id: 'imaculada',  group: 'Católicas', name: 'Imaculada 92,3 Maceió',  genre: 'Católica',           genreKey: 'gospel', url: 'https://radio.saopaulo01.com.br:10862/stream' },
  { id: 'adore',      group: 'Católicas', name: 'Adore 89,3 Maceió',      genre: 'Católica',           genreKey: 'gospel', url: 'https://03.painelstreaming.com.br:27014/stream' },
  { id: 'agnusdei',   group: 'Católicas', name: 'Agnus Dei FM',           genre: 'Católica',           genreKey: 'gospel', url: 'https://hts03.brascast.com:9144/live' },
  { id: 'boanova',    group: 'Católicas', name: 'Boa Nova',               genre: 'Católica',           genreKey: 'gospel', url: 'https://servidor27-2.brlogic.com:8016/live' },
  { id: 'verbodivino',group: 'Católicas', name: 'Verbo Divino',           genre: 'Católica / Oração',  genreKey: 'gospel', url: 'https://radioverbodivino.com.br/radio.mp3' },
  { id: 'tradicao',   group: 'Católicas', name: 'Tradição Católica',      genre: 'Católica',           genreKey: 'gospel', url: 'https://servidor17-1.brlogic.com:7126/live' },
  { id: 'olinda',     group: 'Católicas', name: 'Rádio Olinda 105,3',     genre: 'Católica',           genreKey: 'gospel', url: 'https://radio.saopaulo01.com.br:10771/stream' },
  { id: 'colmeia',    group: 'Católicas', name: 'Rádio Colméia 98.7',     genre: 'Católica / Popular', genreKey: 'gospel', url: 'https://stm04.virtualcast.com.br:8024/colmeiamaringa' },
  { id: 'arauto',     group: 'Católicas', name: 'Arauto da Imaculada',    genre: 'Católica',           genreKey: 'gospel', url: 'https://servidor34-1.brlogic.com:8090/live' },
  { id: 'escuta',     group: 'Católicas', name: 'Escuta FM',             genre: 'Católica',           genreKey: 'gospel', url: 'http://stm3.srvif.com:8054/stream' },
  { id: 'catolica',   group: 'Católicas', name: 'Rádio Católica',         genre: 'Católica',           genreKey: 'gospel', url: 'https://stm5.painelcast.com:7574/stream' },
];

let audioCtx = null;
let sourceNode = null;
let eqFilters = [];
let analyser = null;
let analyserConnected = false;
let eqAnimFrame = null;

// ------------------------------------------------------------------- tema
function applyTheme(theme, { persist = true } = {}) {
  state.theme = theme === 'light' ? 'light' : 'dark';
  document.documentElement.dataset.theme = state.theme;
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) meta.setAttribute('content', state.theme === 'light' ? 'light dark' : 'dark light');
  const iconName = state.theme === 'light' ? 'i-moon' : 'i-sun';
  const use = els.theme.querySelector('use');
  if (use) use.setAttribute('href', `#${iconName}`);
  const label = state.theme === 'light' ? 'Ativar modo escuro' : 'Ativar modo claro';
  els.theme.title = label;
  els.theme.setAttribute('aria-label', label);
  if (appApi.setTheme) appApi.setTheme(state.theme).catch(() => {});
  syncThemeButtons();
  if (persist) persistSoon();
}

function toggleTheme() {
  applyThemeMode(state.theme === 'light' ? 'dark' : 'light');
}

// ------------------------------------------------------------------ utils
// ------------------------------------------------------- transição / mini
function stopFade() {
  clearInterval(fadeTimer);
  fadeTimer = null;
}

function fadeTo(target, ms, done) {
  stopFade();
  const from = audio.volume;
  const steps = Math.max(1, Math.round(ms / 50));
  let step = 0;
  fadeTimer = setInterval(() => {
    step += 1;
    const t = Math.min(1, step / steps);
    audio.volume = Math.max(0, Math.min(1, from + (target - from) * t));
    if (t >= 1) {
      stopFade();
      if (done) done();
    }
  }, 50);
}

function fadeInCurrent() {
  fadingOut = false;
  const track = currentTrack();
  if (!state.fade || state.muted || !track || isRemoteTrack(track)) return;
  if (!(audio.duration > 10)) return;
  audio.volume = 0;
  fadeTo(state.volume, 1200);
}

function maybeFadeOut() {
  const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
  if (!duration || duration < 10) return;
  const remaining = duration - (audio.currentTime || 0);
  if (remaining > 4) {
    fadingOut = false; // voltou para o meio da faixa: permite novo fade no fim
    return;
  }
  if (!state.fade || state.muted || fadingOut) return;
  if (remaining > 3 || remaining < 0.4) return;
  fadingOut = true;
  fadeTo(0, Math.max(300, remaining * 1000), () => {
    fadingOut = false;
    fadePending = true;
  });
}

function toggleMini() {
  state.mini = !state.mini;
  document.body.classList.toggle('mini', state.mini);
  if (appApi.setMini) appApi.setMini(state.mini).catch(() => {});
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function icon(name, className = 'icon') {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', className);
  const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
  use.setAttribute('href', `#${name}`);
  svg.append(use);
  return svg;
}

function fmtTime(seconds) {
  let total = Number(seconds);
  if (!Number.isFinite(total) || total < 0) total = 0;
  total = Math.round(total);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return h
    ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
    : `${m}:${String(s).padStart(2, '0')}`;
}

function setFill(range, percent) {
  range.style.setProperty('--fill', `${Math.max(0, Math.min(100, percent))}%`);
}

function hideToast() {
  clearTimeout(toastTimer);
  toastTimer = null;
  els.toast.classList.add('hidden');
}

function showToast(message, action = null) {
  els.toast.replaceChildren();
  els.toast.append(el('span', 'toast-text', message));
  if (action && action.label) {
    const button = el('button', 'toast-action', action.label);
    button.type = 'button';
    button.addEventListener('click', () => {
      hideToast();
      if (typeof action.onClick === 'function') action.onClick();
    });
    els.toast.append(button);
  }
  els.toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(hideToast, action && action.label ? 6000 : 3200);
}

function currentTrack() {
  return state.tracks[state.index] || null;
}

// --------------------------------------------------------------- playlist
function renderStats() {
  const total = state.tracks.reduce((sum, track) => sum + (track.duration || 0), 0);
  const artists = new Set(
    state.tracks.map((track) => (track.artist || '').trim().toLowerCase()).filter(Boolean),
  );
  els.count.textContent = String(state.tracks.length);
  els.statDuration.textContent = total >= 3600
    ? `${Math.round(total / 3600)} h`
    : `${Math.round(total / 60)} min`;
  els.statArtists.textContent = String(artists.size);
}

function trackKey(track) {
  return track ? String(track.path || track.url || '') : '';
}

function createTrackRow(track, index, displayNum) {
  const row = el('div', 'track');
  row.dataset.index = String(index);
  row.setAttribute('role', 'option');
  row.setAttribute('aria-selected',
    index === state.selected || state.multi.has(index) ? 'true' : 'false');
  if (index === state.index) row.classList.add('active');
  if (index === state.selected || state.multi.has(index)) row.classList.add('selected');

  const num = el('div', 'track-num');
  num.append(
    el('span', 'num-text', String(displayNum || index + 1).padStart(2, '0')),
    icon(index === state.index && state.playing ? 'i-pause' : 'i-play', 'icon num-icon'),
  );
  num.addEventListener('click', (event) => {
    event.stopPropagation();
    if (index < 0) playHistoryTrack(track);
    else if (index === state.index) togglePlay();
    else playIndex(index);
  });

  const trackInfo = el('div', 'track-info');
  trackInfo.append(
    el('div', 'track-title', track.title || 'Sem título'),
    el('div', 'track-artist', track.artist || 'Artista desconhecido'),
  );

  const album = el('div', 'track-album', track.album || '—');
  const duration = el('div', 'track-duration', fmtTime(track.duration));

  const actions = el('div', 'row-actions');
  const fav = el('button', 'row-fav');
  fav.type = 'button';
  const isFav = state.favorites.has(trackKey(track));
  fav.classList.toggle('on', isFav);
  fav.title = isFav ? 'Remover das curtidas' : 'Curtir';
  fav.append(icon(isFav ? 'i-heart-fill' : 'i-heart'));
  fav.addEventListener('click', (event) => {
    event.stopPropagation();
    toggleFavorite(track);
  });

  const remove = el('button', 'row-remove');
  remove.type = 'button';
  remove.title = 'Remover da fila';
  remove.append(icon('i-close'));
  remove.addEventListener('click', (event) => {
    event.stopPropagation();
    removeTrack(index);
  });
  actions.append(fav);
  if (index >= 0) {
    const queueNext = el('button', 'row-next');
    queueNext.type = 'button';
    queueNext.title = 'Tocar em seguida';
    queueNext.append(icon('i-next'));
    queueNext.addEventListener('click', (event) => {
      event.stopPropagation();
      playNext(index);
    });
    actions.prepend(queueNext);
    actions.append(remove);
  }

  row.append(num, trackInfo, album, duration, actions);
  row.addEventListener('click', (event) => {
    selectTrack(index, {
      toggle: event.ctrlKey || event.metaKey,
      range: event.shiftKey,
    });
  });
  row.addEventListener('dblclick', () => (index >= 0 ? playIndex(index) : playHistoryTrack(track)));
  return row;
}

// Índices da seleção múltipla são da fila (nunca do histórico, que usa -1).
// Qualquer mudança na lista deve limpar a seleção para evitar índices órfãos.
function clearSelection() {
  state.multi.clear();
  state.selected = -1;
  syncSelection();
}

function selectTrack(index, { toggle = false, range = false } = {}) {
  if (!Number.isInteger(index) || index < 0 || index >= state.tracks.length) return;
  if (range && state.selected >= 0 && state.selected < state.tracks.length) {
    const from = Math.min(state.selected, index);
    const to = Math.max(state.selected, index);
    state.multi.clear();
    for (let i = from; i <= to; i += 1) state.multi.add(i);
    state.selected = index;
  } else if (toggle) {
    // Primeiro Ctrl+clique preserva a faixa já selecionada e acumula a nova.
    if (!state.multi.size && state.selected >= 0 && state.selected < state.tracks.length) {
      state.multi.add(state.selected);
    }
    if (state.multi.has(index)) state.multi.delete(index);
    else state.multi.add(index);
    state.selected = index;
  } else {
    state.multi.clear();
    state.selected = index;
  }
  syncSelection();
}

function syncSelection() {
  if (els.list) {
    for (const row of els.list.querySelectorAll('.track')) {
      const index = Number(row.dataset.index);
      const selected = index === state.selected || state.multi.has(index);
      row.classList.toggle('selected', selected);
      row.setAttribute('aria-selected', selected ? 'true' : 'false');
    }
  }
  const count = state.multi.size;
  if (els.selectionBar) els.selectionBar.classList.toggle('hidden', count === 0);
  if (els.selectionCount) {
    els.selectionCount.textContent = `${count} selecionada${count === 1 ? '' : 's'}`;
  }
}

function removeSelected() {
  if (!state.multi.size) return;
  const indices = [...state.multi]
    .filter((index) => Number.isInteger(index) && index >= 0 && index < state.tracks.length)
    .sort((a, b) => a - b);
  if (!indices.length) {
    clearSelection();
    return;
  }
  const removedSet = new Set(indices);
  const current = state.tracks[state.index] || null;
  const currentRemoved = current !== null && removedSet.has(state.index);
  const removedBeforeCurrent = indices.filter((index) => index < state.index).length;
  for (const index of [...indices].sort((a, b) => b - a)) state.tracks.splice(index, 1);
  if (currentRemoved) {
    stopFade();
    fadingOut = false;
    fadePending = false;
    pendingResume = 0;
    state.playing = false;
    audio.pause();
    audio.volume = state.volume;
    const nextIndex = Math.min(
      Math.max(0, state.index - removedBeforeCurrent),
      state.tracks.length - 1,
    );
    state.index = state.tracks.length ? nextIndex : -1;
    state.cover = null;
    const track = state.tracks[state.index] || null;
    if (track) {
      if (isRemoteTrack(track) && audioRouted) freshAudioElement();
      audio.src = track.url;
      audio.load();
      loadCover(track);
    } else {
      audio.removeAttribute('src');
      audio.load();
    }
    syncEqualizer();
  } else if (current) {
    state.index = state.tracks.indexOf(current);
  }
  lastRemoval = null;
  clearSelection();
  if (state.selected < 0 && state.tracks.length) {
    state.selected = Math.min(indices[0], state.tracks.length - 1);
    syncSelection();
  }
  renderAll();
  persistSoon();
  showToast(`${indices.length} faixa(s) removida(s).`);
}

function saveQueueAsPlaylist() {
  const tracks = state.tracks
    .filter((track) => !isRemoteTrack(track))
    .map((track) => ({ ...track }));
  if (!tracks.length) {
    showToast('A fila está vazia.');
    return;
  }
  const stamp = new Date().toLocaleString('pt-BR', {
    day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit',
  });
  const playlist = { id: playlistId(), name: `Fila ${stamp}`, tracks, createdAt: Date.now() };
  state.playlists.push(playlist);
  state.activePlaylist = playlist.id;
  renderPlaylists();
  persistSoon();
  showToast(`Playlist "${playlist.name}" criada com ${tracks.length} música(s).`);
}

function visibleTracks() {
  const query = state.query.trim().toLowerCase();
  let entries = state.tracks.map((track, index) => ({ track, index }));
  if (state.libFilter === 'fav') {
    entries = entries.filter(({ track }) => state.favorites.has(trackKey(track)));
  } else if (state.libFilter === 'recent') {
    const anyStamp = entries.some(({ track }) => track.addedAt);
    entries = anyStamp
      ? [...entries].sort((a, b) => (b.track.addedAt || 0) - (a.track.addedAt || 0))
      : [...entries].reverse();
  } else if (state.libFilter === 'history') {
    entries = state.history.map((track) => ({
      track,
      index: state.tracks.findIndex((item) => trackKey(item) === trackKey(track)),
    }));
  }
  if (query) {
    entries = entries.filter(({ track }) => `${track.title} ${track.artist} ${track.album}`
      .toLowerCase().includes(query));
  }
  if (state.sortBy) {
    const direction = state.sortDir < 0 ? -1 : 1;
    entries = [...entries].sort((a, b) => {
      if (state.sortBy === 'duration') {
        return ((a.track.duration || 0) - (b.track.duration || 0)) * direction;
      }
      const valueA = String(a.track[state.sortBy] || '').toLocaleLowerCase('pt-BR');
      const valueB = String(b.track[state.sortBy] || '').toLocaleLowerCase('pt-BR');
      return valueA.localeCompare(valueB, 'pt-BR') * direction;
    });
  }
  return entries;
}

function renderList() {
  const entries = visibleTracks();
  const fragment = document.createDocumentFragment();
  entries.forEach(({ track, index }, position) => {
    fragment.append(createTrackRow(track, index, position + 1));
  });
  els.list.replaceChildren(fragment);
  const empty = entries.length === 0;
  els.empty.classList.toggle('hidden', !empty);
  els.list.classList.toggle('hidden', empty);
  els.header.classList.toggle('hidden', empty);

  if (empty) {
    const searching = Boolean(state.query.trim());
    const messages = {
      all: ['Sua fila está vazia', 'Arraste arquivos ou pastas de música para cá,<br>ou use os botões ao lado.'],
      fav: ['Nenhuma música curtida', 'Clique no coração de uma música<br>para ela aparecer aqui.'],
      recent: ['Nada por aqui ainda', 'As músicas adicionadas recentemente<br>aparecem nesta aba.'],
      history: ['Nenhum histórico', 'As músicas que você tocar<br>aparecem aqui.'],
    };
    const [title, text] = messages[state.libFilter] || messages.all;
    els.emptyTitle.textContent = searching ? 'Nada encontrado' : title;
    els.emptyText.innerHTML = searching ? 'Tente outro termo de busca.' : text;
  }
}

function toggleFavorite(track) {
  const key = trackKey(track);
  if (!key) return;
  if (state.favorites.has(key)) {
    state.favorites.delete(key);
    showToast('Removida das curtidas.');
  } else {
    state.favorites.add(key);
    showToast('Adicionada às curtidas.');
  }
  renderList();
  persistSoon();
}

function setLibFilter(filter) {
  state.libFilter = ['all', 'fav', 'recent', 'history'].includes(filter) ? filter : 'all';
  clearSelection();
  for (const tab of els.libTabs) {
    tab.classList.toggle('active', tab.dataset.libFilter === state.libFilter);
  }
  renderList();
}

function syncSortButtons() {
  for (const button of els.sortButtons) {
    const active = button.dataset.sort === state.sortBy;
    button.classList.toggle('sorted', active);
    button.dataset.direction = active ? (state.sortDir < 0 ? 'desc' : 'asc') : '';
  }
}

function setView(view) {
  const previousView = state.view;
  state.view = ['library', 'playlists', 'online', 'podcasts', 'youtube', 'config']
    .includes(view) ? view : 'library';
  // O iframe do YouTube continua tocando mesmo escondido: pausa ao sair da aba.
  if (previousView === 'youtube' && state.view !== 'youtube') pauseYouTube();
  for (const tab of els.viewTabs) {
    const active = tab.dataset.viewTab === state.view;
    tab.classList.toggle('active', active);
    tab.setAttribute('aria-selected', active ? 'true' : 'false');
  }
  for (const [name, section] of Object.entries(els.views)) {
    section.classList.toggle('hidden', name !== state.view);
  }
  if (state.view === 'playlists') renderPlaylists();
  if (state.view === 'online') renderOnline();
  if (state.view === 'podcasts') loadPodcast();
  if (state.view === 'library') renderList();
  if (state.view === 'config') refreshConfigView().catch(() => {});
}

// ------------------------------------------------------------ configurações
const ACCENT_THEMES = [
  { id: 'lumen', label: 'Lumen', colors: ['#8b5cf6', '#22d3ee'] },
  { id: 'oceano', label: 'Oceano', colors: ['#3b82f6', '#22d3ee'] },
  { id: 'floresta', label: 'Floresta', colors: ['#22c55e', '#a3e635'] },
  { id: 'sunset', label: 'Sunset', colors: ['#f97316', '#f43f5e'] },
  { id: 'neon', label: 'Neon', colors: ['#d946ef', '#22d3ee'] },
  { id: 'rosa', label: 'Rosa', colors: ['#ec4899', '#a78bfa'] },
  { id: 'ambar', label: 'Âmbar', colors: ['#f59e0b', '#fb7185'] },
  { id: 'mono', label: 'Mono', colors: ['#94a3b8', '#e2e8f0'] },
];

function applyAccent(accent, { persist = true } = {}) {
  state.accent = ACCENT_THEMES.some((theme) => theme.id === accent) ? accent : 'lumen';
  document.documentElement.dataset.accent = state.accent;
  if (els.accentPicker) {
    for (const button of els.accentPicker.querySelectorAll('.accent-swatch')) {
      button.classList.toggle('active', button.dataset.accent === state.accent);
    }
  }
  if (persist) persistSoon();
}

function buildAccentPicker() {
  if (!els.accentPicker || els.accentPicker.childElementCount) return;
  for (const theme of ACCENT_THEMES) {
    const button = el('button', 'accent-swatch');
    button.type = 'button';
    button.dataset.accent = theme.id;
    button.title = theme.label;
    button.setAttribute('aria-label', theme.label);
    const dot = el('span', 'accent-dot');
    dot.style.background = `linear-gradient(135deg, ${theme.colors[0]}, ${theme.colors[1]})`;
    button.append(dot, el('span', 'accent-label', theme.label));
    button.addEventListener('click', () => applyAccent(theme.id));
    els.accentPicker.append(button);
  }
}

function syncThemeButtons() {
  if (els.setThemeDark) els.setThemeDark.classList.toggle('active', state.themeMode === 'dark');
  if (els.setThemeLight) els.setThemeLight.classList.toggle('active', state.themeMode === 'light');
  if (els.setThemeSystem) els.setThemeSystem.classList.toggle('active', state.themeMode === 'system');
}

async function applyThemeMode(mode, { persist = true } = {}) {
  state.themeMode = ['dark', 'light', 'system'].includes(mode) ? mode : 'dark';
  let effective = state.themeMode;
  if (effective === 'system') {
    try {
      effective = (appApi.getSystemTheme && await appApi.getSystemTheme()) || state.theme;
    } catch {
      effective = state.theme;
    }
  }
  applyTheme(effective || state.theme, { persist: false });
  if (persist) persistSoon();
}

function applyBlur(enabled, { persist = true } = {}) {
  state.blur = Boolean(enabled);
  document.documentElement.dataset.blur = state.blur ? 'on' : 'off';
  if (els.setBlur) els.setBlur.checked = state.blur;
  if (persist) persistSoon();
}

async function refreshConfigView() {
  if (els.setVersion) els.setVersion.textContent = `Lumen Player ${info.version}`;
  if (els.aboutVersion) els.aboutVersion.textContent = `v${info.version}`;
  if (els.setEqMode) els.setEqMode.value = state.eqPreset === 'manual' ? 'manual' : 'auto';
  if (els.setBlur) els.setBlur.checked = state.blur;
  if (els.setFade) els.setFade.checked = state.fade;
  syncThemeButtons();
  applyAccent(state.accent, { persist: false });
  try {
    const config = await appApi.updateConfig();
    if (els.setAutoInstall) els.setAutoInstall.checked = Boolean(config.autoInstall);
  } catch { /* ignora */ }
}

function renderNowPlaying() {
  const track = currentTrack();
  els.heroTitle.textContent = track ? track.title : 'Nada tocando';
  els.heroSub.textContent = track
    ? ([track.artist, track.album, track.genre].filter(Boolean).join(' · ') || 'Lumen Player')
    : 'Adicione músicas para começar';
  els.barTitle.textContent = track ? track.title : 'Nada tocando';
  els.barArtist.textContent = track
    ? (track.artist || (isRadioTrack(track) ? 'Rádio online' : 'Artista desconhecido'))
    : 'Lumen Player';
  document.title = track ? `${track.title} · Lumen Player` : 'Lumen Player';
  els.heroEq.classList.toggle('paused', !state.playing);
  els.play.querySelector('use').setAttribute('href', state.playing ? '#i-pause' : '#i-play');
  els.play.title = state.playing ? 'Pausar (Espaço)' : 'Reproduzir (Espaço)';

  for (const [image, note] of [
    [els.heroCover, els.heroNote],
    [els.barCover, els.barNote],
  ]) {
    if (state.cover) {
      image.src = state.cover;
      image.classList.remove('hidden');
      note.classList.add('hidden');
    } else {
      image.removeAttribute('src');
      image.classList.add('hidden');
      note.classList.remove('hidden');
    }
  }
  updateMediaSession(track);
}

function renderAll() {
  renderActiveView();
  renderNowPlaying();
  renderStats();
}

// Re-renderiza apenas a aba visível (evita reconstruir DOM escondido).
function renderActiveView() {
  if (state.view === 'library') renderList();
  else if (state.view === 'online') renderOnline();
  else if (state.view === 'playlists') renderPlaylists();
  else if (state.view === 'podcasts' && state.podcast) renderPodcastEpisodes();
}

// ------------------------------------------------------------------ capas
async function loadCover(track) {
  if (!track) return;
  if (track.coverUrl) {
    if (currentTrack() !== track) return;
    state.cover = track.coverUrl;
    renderNowPlaying();
    return;
  }
  let cover = state.coverCache.get(track.path);
  if (cover === undefined) {
    cover = await appApi.getCover(track.path);
    state.coverCache.set(track.path, cover);
    // mantém o cache pequeno (evita crescer a memória sem limite)
    if (state.coverCache.size > 120) {
      state.coverCache.delete(state.coverCache.keys().next().value);
    }
  }
  if (currentTrack() !== track) return;
  state.cover = cover;
  renderNowPlaying();
}

// ------------------------------------------------------------ equalizador
// Recria o elemento <audio> limpo (sem grafo de Web Audio). Necessário ao
// trocar de música local (com EQ) para stream remoto (rádio/podcast): um
// MediaElementSource sobre áudio cross-origin sem CORS deixaria o som mudo.
function freshAudioElement() {
  const old = audio;
  try {
    old.pause();
    old.removeAttribute('src');
    old.load();
  } catch { /* ignora */ }
  const next = document.createElement('audio');
  next.id = 'audio';
  next.preload = 'metadata';
  old.replaceWith(next);
  audio = next;
  audioRouted = false;
  sourceNode = null;
  audio.volume = state.volume;
  audio.muted = state.muted;
  audio.playbackRate = state.speed;
  audio.defaultPlaybackRate = state.speed;
  bindAudioEvents();
}

function ensureAudioGraph() {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  if (!audioCtx) audioCtx = new Ctx();
  if (!analyser) {
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 64;
  }
  if (!eqFilters.length) {
    eqFilters = EQ_FREQS.map((freq, i) => {
      const f = audioCtx.createBiquadFilter();
      if (i === 0) f.type = 'lowshelf';
      else if (i === EQ_FREQS.length - 1) f.type = 'highshelf';
      else { f.type = 'peaking'; f.Q.value = 1.05; }
      f.frequency.value = freq;
      f.gain.value = 0;
      return f;
    });
  }
  if (sourceNode) return;
  sourceNode = audioCtx.createMediaElementSource(audio);
  audioRouted = true;
  let node = sourceNode;
  for (const f of eqFilters) { node.connect(f); node = f; }
  node.connect(analyser);
  if (!analyserConnected) {
    analyser.connect(audioCtx.destination);
    analyserConnected = true;
  }
}

async function resumeAudioGraph() {
  ensureAudioGraph();
  if (audioCtx && audioCtx.state === 'suspended') {
    try { await audioCtx.resume(); } catch { /* ignore */ }
  }
}

function detectGenreKey(track) {
  if (!track) return 'flat';
  if (track.genreKey && EQ_PRESETS[track.genreKey]) return track.genreKey;
  const text = (`${track.genre || ''} ${track.title || ''} ${track.artist || ''} ${track.album || ''}`).toLowerCase();
  for (const [key, re] of EQ_RULES) {
    if (re.test(text)) return key;
  }
  return 'flat';
}

function applyEqPreset(key, { label, reason } = {}) {
  const track = currentTrack();
  // O grafo de Web Audio só é seguro para arquivos locais: streams remotos
  // (rádio/podcast) sem CORS ficariam mudos se passassem por ele.
  const canUseGraph = Boolean(track && !isRemoteTrack(track));
  if (canUseGraph) ensureAudioGraph();
  const preset = key === 'manual'
    ? { label: 'Manual', gains: state.eqCustom }
    : (EQ_PRESETS[key] || EQ_PRESETS.flat);
  if (eqFilters.length) {
    eqFilters.forEach((f, i) => { f.gain.value = (preset.gains[i] || 0); });
  }
  renderEqSliders(preset.gains);
  if (els.eqGenre) els.eqGenre.textContent = preset.label;
  if (els.eqStatus) {
    const why = reason || (key === 'flat' ? 'Som neutro.' : `Preset ${preset.label} ativo.`);
    const radioNote = (track && isRemoteTrack(track))
      ? ' (stream online: equalização visual; áudio original preservado)'
      : '';
    els.eqStatus.textContent = why + radioNote;
  }
  drawEqBars();
}

function syncEqualizer() {
  const track = currentTrack();
  if (state.eqPreset === 'manual') {
    const genreKey = detectGenreKey(track);
    const saved = state.eqByGenre[genreKey];
    if (saved) {
      state.eqCustom = [...saved];
      const label = (EQ_PRESETS[genreKey] || {}).label || genreKey;
      applyEqPreset('manual', { reason: `Ajuste manual salvo para ${label}.` });
    } else {
      applyEqPreset('manual', { reason: 'Ajuste manual (não segue o gênero).' });
    }
    return;
  }
  if (state.eqPreset && state.eqPreset !== 'auto') {
    const preset = EQ_PRESETS[state.eqPreset] || EQ_PRESETS.flat;
    applyEqPreset(state.eqPreset, { reason: `Preset manual: ${preset.label}.` });
    return;
  }
  const key = detectGenreKey(track);
  const preset = EQ_PRESETS[key] || EQ_PRESETS.flat;
  const g = (track && track.genre) ? ` · gênero: ${track.genre}` : '';
  const reason = track
    ? (key === 'flat'
      ? `Gênero não identificado${g}. Usando som neutro.`
      : `Automático: ${preset.label}${g}.`)
    : 'Automático: pronto para sincronizar com o gênero da música.';
  applyEqPreset(key, { reason });
}

function buildEqSliders() {
  if (!els.eqSliders || els.eqSliderInputs.length) return;
  const labels = ['60', '170', '310', '600', '1k', '3k', '6k', '12k'];
  EQ_FREQS.forEach((freq, i) => {
    const wrap = el('label', 'eq-band');
    const input = document.createElement('input');
    input.type = 'range';
    input.className = 'eq-band-range';
    input.min = '-12';
    input.max = '12';
    input.step = '0.5';
    input.value = String(state.eqCustom[i] || 0);
    input.title = `${freq} Hz`;
    input.addEventListener('input', () => {
      state.eqPreset = 'manual';
      state.eqCustom[i] = Number(input.value) || 0;
      // memoriza o ajuste manual por gênero da faixa atual
      const genreKey = detectGenreKey(currentTrack());
      state.eqByGenre[genreKey] = [...state.eqCustom];
      if (els.eqPreset) els.eqPreset.value = 'manual';
      if (els.eqGenre) els.eqGenre.textContent = 'Manual';
      if (els.eqStatus) {
        const label = (EQ_PRESETS[genreKey] || {}).label || genreKey;
        els.eqStatus.textContent = `Ajuste manual salvo para ${label}.`;
      }
      if (eqFilters.length) eqFilters[i].gain.value = Number(input.value) || 0;
      persistSoon();
    });
    wrap.append(input, el('span', 'eq-band-label', labels[i]));
    els.eqSliders.append(wrap);
    els.eqSliderInputs.push(input);
  });
}

function renderEqSliders(gains) {
  if (!els.eqSliderInputs || !els.eqSliderInputs.length) return;
  els.eqSliderInputs.forEach((input, i) => {
    input.value = String((gains && gains[i]) || 0);
  });
}

function drawEqBars() {
  if (!els.eqBars) return;
  const bars = [...els.eqBars.querySelectorAll('span')];
  if (!bars.length) return;
  let data = null;
  const draw = () => {
    if (!analyser || !audioRouted || !state.playing) {
      bars.forEach((b, i) => { b.style.height = `${10 + (i % 3) * 4}px`; });
      eqAnimFrame = null;
      return;
    }
    if (!data || data.length !== analyser.frequencyBinCount) {
      data = new Uint8Array(analyser.frequencyBinCount);
    }
    analyser.getByteFrequencyData(data);
    const step = Math.max(1, Math.floor(data.length / bars.length));
    bars.forEach((b, i) => {
      const start = i * step;
      let sum = 0;
      for (let j = 0; j < step && (start + j) < data.length; j++) sum += data[start + j];
      const v = sum / step / 255;
      b.style.height = `${8 + Math.round(v * 100)}%`;
    });
    eqAnimFrame = requestAnimationFrame(draw);
  };
  if (eqAnimFrame) cancelAnimationFrame(eqAnimFrame);
  if (state.playing) eqAnimFrame = requestAnimationFrame(draw);
  else draw();
}

// ------------------------------------------------------------------ rádios
function isRadioTrack(track) {
  return Boolean(track && track.isRadio);
}

function isRemoteTrack(track) {
  return Boolean(track && /^https?:/i.test(String(track.url || '')));
}

function syncOnlineFilter() {
  if (els.onlineFilterAll) els.onlineFilterAll.classList.toggle('active', state.onlineFilter === 'all');
  if (els.onlineFilterFav) els.onlineFilterFav.classList.toggle('active', state.onlineFilter === 'fav');
  renderOnline();
}

function renderOnline() {
  if (!els.onlineGrid) return;
  if (els.onlineHint) {
    els.onlineHint.textContent = `${RADIO_STATIONS.length} estações · clique para tocar`;
  }
  els.onlineGrid.replaceChildren();
  const frag = document.createDocumentFragment();
  const cur = currentTrack();
  const stations = RADIO_STATIONS.filter(
    (station) => state.onlineFilter !== 'fav' || state.radioFavorites.has(station.id),
  );
  if (!stations.length) {
    frag.append(el('div', 'online-empty',
      'Nenhuma rádio favorita ainda. Toque no coração de uma estação para salvar aqui.'));
    els.onlineGrid.append(frag);
    return;
  }
  const groups = new Map();
  for (const station of stations) {
    const group = station.group || 'Outras';
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push(station);
  }
  for (const [group, list] of groups) {
    const section = el('section', 'online-section');
    section.append(el('h3', 'online-section-title', group));
    const grid = el('div', 'online-grid-inner');
    for (const station of list) {
      const card = el('div', 'online-card');
      card.setAttribute('role', 'button');
      card.tabIndex = 0;
      const isCurrent = Boolean(cur && cur.radioId === station.id);
      const playing = isCurrent && state.playing;
      card.classList.toggle('active', isCurrent);
      card.classList.toggle('playing', playing);

      const head = el('div', 'online-head');
      const isFav = state.radioFavorites.has(station.id);
      const fav = el('button', 'online-fav');
      fav.type = 'button';
      fav.classList.toggle('on', isFav);
      fav.title = isFav ? 'Remover dos favoritos' : 'Favoritar estação';
      fav.append(icon(isFav ? 'i-heart-fill' : 'i-heart'));
      fav.addEventListener('click', (event) => {
        event.stopPropagation();
        if (isFav) state.radioFavorites.delete(station.id);
        else state.radioFavorites.add(station.id);
        renderOnline();
        persistSoon();
      });
      head.append(el('span', 'radio-dot'), el('span', 'radio-live', 'AO VIVO'), fav);

      const name = el('div', 'online-name', station.name);
      const genre = el('div', 'online-genre', station.genre);

      const action = el('span', 'online-play');
      action.append(icon(playing ? 'i-pause' : 'i-play'));

      card.append(head, name, genre, action);
      card.addEventListener('click', () => playRadio(station));
      card.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          playRadio(station);
        }
      });
      grid.append(card);
    }
    section.append(grid);
    frag.append(section);
  }
  els.onlineGrid.append(frag);
}

function playRadio(station) {
  if (!station) return;
  const existing = state.tracks.findIndex((t) => t.radioId === station.id);
  if (existing !== -1 && existing === state.index) {
    togglePlay();
    renderOnline();
    return;
  }
  let index = existing;
  if (index === -1) {
    const track = {
      path: `radio:${station.id}`,
      url: station.url,
      title: station.name,
      artist: 'Rádio online',
      album: station.genre,
      duration: 0,
      ext: 'radio',
      genre: station.genre,
      genreKey: station.genreKey,
      isRadio: true,
      radioId: station.id,
      addedAt: Date.now(),
    };
    state.tracks.push(track);
    index = state.tracks.length - 1;
  }
  playIndex(index);
  showToast(`Tocando ${station.name}`);
}

// --------------------------------------------------------------- playlists
function playlistId() {
  return `pl_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function activePlaylist() {
  return state.playlists.find((playlist) => playlist.id === state.activePlaylist) || null;
}

function createPlaylist() {
  const name = (els.playlistName.value || '').trim();
  if (!name) {
    showToast('Digite um nome para a playlist.');
    els.playlistName.focus();
    return;
  }
  const playlist = { id: playlistId(), name, tracks: [], createdAt: Date.now() };
  state.playlists.push(playlist);
  els.playlistName.value = '';
  state.activePlaylist = playlist.id;
  renderPlaylists();
  persistSoon();
  showToast(`Playlist "${name}" criada.`);
}

function addQueueToPlaylist(playlist) {
  if (!playlist) return;
  const have = new Set(playlist.tracks.map(trackKey));
  const fresh = state.tracks.filter((track) => !isRemoteTrack(track) && !have.has(trackKey(track)));
  playlist.tracks.push(...fresh.map((track) => ({ ...track })));
  renderPlaylists();
  persistSoon();
  showToast(fresh.length
    ? `${fresh.length} música(s) adicionada(s) à playlist.`
    : 'A fila já está nessa playlist.');
}

function playPlaylist(playlist, startIndex = 0) {
  if (!playlist || !playlist.tracks.length) {
    showToast('Playlist vazia.');
    return;
  }
  state.tracks = playlist.tracks.map((track) => ({ ...track }));
  state.index = -1;
  clearSelection();
  lastRemoval = null;
  renderAll();
  playIndex(Math.max(0, Math.min(startIndex, state.tracks.length - 1)));
}

function deletePlaylist(playlist) {
  if (!playlist) return;
  if (!window.confirm(`Excluir a playlist "${playlist.name}"?`)) return;
  state.playlists = state.playlists.filter((item) => item.id !== playlist.id);
  if (state.activePlaylist === playlist.id) state.activePlaylist = null;
  renderPlaylists();
  persistSoon();
  showToast('Playlist excluída.');
}

function renamePlaylist(playlist) {
  if (!playlist || !els.playlistDetailName) return;
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'text-input playlist-rename';
  input.maxLength = 60;
  input.value = playlist.name;
  let done = false;
  const commit = (apply) => {
    if (done) return;
    done = true;
    input.replaceWith(els.playlistDetailName);
    if (apply) {
      const name = input.value.trim();
      if (name && name !== playlist.name) {
        playlist.name = name;
        persistSoon();
        showToast('Playlist renomeada.');
      }
    }
    renderPlaylists();
  };
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') commit(true);
    else if (event.key === 'Escape') commit(false);
  });
  input.addEventListener('blur', () => commit(true));
  els.playlistDetailName.replaceWith(input);
  input.focus();
  input.select();
}

function renderPlaylists() {
  if (!els.playlistGrid) return;
  els.playlistGrid.replaceChildren();
  const frag = document.createDocumentFragment();
  for (const playlist of state.playlists) {
    const card = el('button', 'playlist-card');
    card.type = 'button';
    card.classList.toggle('active', playlist.id === state.activePlaylist);
    const cover = el('span', 'playlist-cover');
    cover.append(icon('i-list'));
    const meta = el('span', 'playlist-meta');
    meta.append(
      el('span', 'playlist-name', playlist.name),
      el('span', 'playlist-count', `${playlist.tracks.length} música(s)`),
    );
    card.append(cover, meta);
    card.addEventListener('click', () => {
      state.activePlaylist = playlist.id === state.activePlaylist ? null : playlist.id;
      renderPlaylists();
    });
    frag.append(card);
  }
  els.playlistGrid.append(frag);

  const empty = state.playlists.length === 0;
  els.playlistsEmpty.classList.toggle('hidden', !empty);
  els.playlistGrid.classList.toggle('hidden', empty);

  const playlist = activePlaylist();
  els.playlistDetail.classList.toggle('hidden', !playlist);
  if (!playlist) return;
  els.playlistDetailName.textContent = playlist.name;
  els.playlistTrackList.replaceChildren();
  if (!playlist.tracks.length) {
    els.playlistTrackList.append(
      el('div', 'playlist-empty', 'Playlist vazia — use "Adicionar fila atual" para incluir músicas.'),
    );
    return;
  }
  playlist.tracks.forEach((track, position) => {
    const row = el('div', 'track');
    const num = el('div', 'track-num');
    num.append(
      el('span', 'num-text', String(position + 1).padStart(2, '0')),
      icon('i-play', 'icon num-icon'),
    );
    num.addEventListener('click', (event) => {
      event.stopPropagation();
      playPlaylist(playlist, position);
    });
    const info = el('div', 'track-info');
    info.append(
      el('div', 'track-title', track.title || 'Sem título'),
      el('div', 'track-artist', track.artist || 'Artista desconhecido'),
    );
    const remove = el('button', 'row-remove');
    remove.type = 'button';
    remove.title = 'Remover da playlist';
    remove.append(icon('i-close'));
    remove.addEventListener('click', (event) => {
      event.stopPropagation();
      playlist.tracks.splice(position, 1);
      renderPlaylists();
      persistSoon();
    });
    row.append(
      num, info,
      el('div', 'track-album', track.album || '—'),
      el('div', 'track-duration', fmtTime(track.duration)),
      remove,
    );
    row.addEventListener('dblclick', () => playPlaylist(playlist, position));
    els.playlistTrackList.append(row);
  });
}

// ---------------------------------------------------- importar/exportar M3U
function playlistToM3u(playlist) {
  const lines = ['#EXTM3U', `#PLAYLIST:${playlist.name}`];
  const mobile = document.body.classList.contains('platform-mobile');
  for (const track of playlist.tracks) {
    if (!track.path || isRemoteTrack(track)) continue;
    // No desktop só exportamos caminhos absolutos; no celular, caminhos relativos.
    if (!mobile && !/^([a-zA-Z]:[\\/]|\\\\|\/)/.test(track.path)) continue;
    lines.push(`#EXTINF:${Math.round(track.duration || 0)},${track.artist || 'Desconhecido'} - ${track.title || ''}`);
    lines.push(track.path);
  }
  return `${lines.join('\n')}\n`;
}

async function exportPlaylist(playlist) {
  if (!playlist) return;
  if (!playlist.tracks.length) {
    showToast('Playlist vazia.');
    return;
  }
  const saved = await appApi.saveM3u({ name: playlist.name, content: playlistToM3u(playlist) });
  if (saved) showToast('Playlist exportada.');
}

async function importPlaylist() {
  const file = await appApi.openM3u();
  if (!file) return;
  const paths = Array.isArray(file.paths) && file.paths.length
    ? file.paths
    : String(file.content || '')
      .split(/\r?\n/)
      .map((line) => line.trim().replace(/^\uFEFF/, ''))
      .filter((line) => line && !line.startsWith('#'));
  if (!paths.length) {
    showToast('Nenhuma música encontrada na playlist.');
    return;
  }
  const name = (String(file.path).split(/[\\/]/).pop() || 'Importada').replace(/\.m3u8?$/i, '');
  const playlist = { id: playlistId(), name, tracks: [], createdAt: Date.now() };
  state.playlists.push(playlist);
  state.activePlaylist = playlist.id;
  await addPaths(paths);
  const mobile = document.body.classList.contains('platform-mobile');
  const wanted = new Set(paths.map((item) => item.toLowerCase()));
  const wantedNames = mobile
    ? new Set(paths.map((item) => item.split(/[\\/]/).pop().toLowerCase()))
    : new Set();
  playlist.tracks = state.tracks
    .filter((track) => {
      const trackPath = String(track.path || '').toLowerCase();
      return wanted.has(trackPath)
        || (mobile && wantedNames.has(trackPath.split(/[\\/]/).pop()));
    })
    .map((track) => ({ ...track }));
  renderPlaylists();
  persistSoon();
  showToast(`Playlist "${name}" importada (${playlist.tracks.length} música(s)).`);
}

// ------------------------------------------------------------- reprodução
function playIndex(index, { autoplay = true } = {}) {
  const track = state.tracks[index];
  if (!track) return;
  const remote = isRemoteTrack(track);
  if (remote && audioRouted) freshAudioElement();
  seeking = false;
  errorStreak = 0;
  state.index = index;
  clearSelection();
  state.cover = null;
  const saved = state.positions[trackKey(track)];
  pendingResume = !isRadioTrack(track) && saved && saved.t > 5 ? saved.t : 0;
  fadePending = true;
  recordHistory(track);
  audio.src = track.url;
  audio.load();
  syncEqualizer();
  if (autoplay) {
    if (!remote) resumeAudioGraph();
    audio.play().catch(() => { /* o evento error trata */ });
  }
  renderAll();
  loadCover(track);
  if (els.lyricsPanel && !els.lyricsPanel.classList.contains('hidden')) loadLyrics();
  persistSoon();
}

function togglePlay() {
  if (!currentTrack()) {
    if (state.tracks.length) playIndex(Math.max(0, state.index));
    else addFiles();
    return;
  }
  if (audio.paused) {
    if (audio.volume === 0 && state.volume > 0 && !state.muted) {
      stopFade();
      fadingOut = false;
      audio.volume = state.volume;
    }
    if (!isRemoteTrack(currentTrack())) resumeAudioGraph();
    audio.play().catch(() => { /* o evento error trata */ });
  } else {
    audio.pause();
  }
}

function randomIndex() {
  if (state.tracks.length <= 1) return 0;
  let index = state.index;
  while (index === state.index) {
    index = Math.floor(Math.random() * state.tracks.length);
  }
  return index;
}

function next(auto = false) {
  if (!state.tracks.length) return;
  if (state.shuffle) {
    playIndex(randomIndex());
    return;
  }
  const last = state.index >= state.tracks.length - 1;
  if (last && auto && state.repeat === 'off') {
    audio.pause();
    return;
  }
  playIndex(last ? 0 : state.index + 1);
}

function prev() {
  if (!state.tracks.length) return;
  if (isRadioTrack(currentTrack())) {
    playIndex(state.index); // reinicia a sintonia da rádio
    return;
  }
  if (audio.currentTime > 3) {
    audio.currentTime = 0;
    return;
  }
  if (state.shuffle) {
    playIndex(randomIndex());
    return;
  }
  playIndex(state.index <= 0 ? state.tracks.length - 1 : state.index - 1);
}

function onEnded() {
  if (isRadioTrack(currentTrack())) return; // rádio ao vivo não avança a fila
  const endedKey = trackKey(currentTrack());
  if (endedKey && state.positions[endedKey]) {
    delete state.positions[endedKey];
    persistSoon();
  }
  if (state.repeat === 'one') {
    // O fade-out zerou o volume: restaura antes de repetir a mesma faixa.
    stopFade();
    fadingOut = false;
    fadePending = false;
    audio.volume = state.muted ? 0 : state.volume;
    audio.currentTime = 0;
    audio.play().catch(() => {});
    return;
  }
  next(true);
}

function seekBy(seconds) {
  if (!currentTrack()) return;
  if (isRadioTrack(currentTrack())) return; // rádio ao vivo: sem busca
  const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
  if (!duration) return;
  audio.currentTime = Math.max(0, Math.min(duration, audio.currentTime + seconds));
}

function updateProgress() {
  if (seeking) return;
  const track = currentTrack();
  const live = isRadioTrack(track) && !Number.isFinite(audio.duration);
  const duration = (!live && Number.isFinite(audio.duration))
    ? audio.duration
    : (track ? track.duration : 0);
  const position = audio.currentTime || 0;
  els.timeNow.textContent = fmtTime(position);
  els.timeTotal.textContent = live ? 'AO VIVO' : fmtTime(duration);
  const fraction = duration ? position / duration : 0;
  els.seek.value = live ? '0' : String(Math.round(fraction * 1000));
  els.seek.disabled = live;
  setFill(els.seek, live ? 0 : fraction * 100);
  if (!live) {
    updatePositionState(duration, position);
    maybeSavePosition();
    maybeFadeOut();
  }
  updateLyricsHighlight(position);
}

function applyVolume(value, { mute = null } = {}) {
  stopFade();
  const volume = Math.max(0, Math.min(1, Number(value) || 0));
  state.volume = volume;
  audio.volume = volume;
  if (mute !== null) state.muted = Boolean(mute);
  audio.muted = state.muted;
  els.volume.value = String(Math.round(volume * 100));
  setFill(els.volume, volume * 100);
  els.mute.querySelector('use').setAttribute(
    'href', state.muted || volume === 0 ? '#i-mute' : '#i-volume',
  );
  persistSoon();
}

function syncShuffle() {
  els.shuffle.classList.toggle('on', state.shuffle);
}

// ------------------------------------------------- velocidade / dormir
function applySpeed(speed, { persist = true } = {}) {
  const value = PLAYBACK_SPEEDS.includes(Number(speed)) ? Number(speed) : 1;
  state.speed = value;
  audio.playbackRate = value;
  audio.defaultPlaybackRate = value;
  if (els.speed) els.speed.textContent = `${value}x`;
  if (persist) persistSoon();
}

function cycleSpeed() {
  const position = PLAYBACK_SPEEDS.indexOf(state.speed);
  const nextSpeed = PLAYBACK_SPEEDS[(position + 1) % PLAYBACK_SPEEDS.length];
  applySpeed(nextSpeed);
  showToast(`Velocidade ${nextSpeed}x`);
}

function updateSleepLabel() {
  if (!els.sleepLabel || !els.sleep) return;
  if (!sleepEndsAt) {
    els.sleepLabel.textContent = '';
    els.sleep.classList.remove('on');
    els.sleep.title = 'Temporizador para dormir';
    return;
  }
  const minutes = Math.max(1, Math.ceil((sleepEndsAt - Date.now()) / 60000));
  els.sleepLabel.textContent = `${minutes}m`;
  els.sleep.classList.add('on');
  els.sleep.title = `Dormir em ${minutes} min (clique para mudar)`;
}

function stopSleepTimer() {
  sleepEndsAt = 0;
  clearTimeout(sleepTimer);
  clearInterval(sleepLabelTimer);
  sleepTimer = null;
  sleepLabelTimer = null;
  updateSleepLabel();
}

function pauseYouTube() {
  if (!yt.videoId || yt.fallback) return;
  ytPost('pauseVideo');
  yt.playing = false;
  clearInterval(yt.tick);
  yt.tick = null;
  if (state.view === 'youtube') renderYtControls();
}

function onSleepEnd() {
  audio.pause();
  pauseYouTube();
  stopSleepTimer();
  showToast('Temporizador concluído: reprodução pausada.');
}

function setSleep(minutes) {
  sleepEndsAt = Date.now() + minutes * 60000;
  clearTimeout(sleepTimer);
  clearInterval(sleepLabelTimer);
  sleepTimer = setTimeout(onSleepEnd, minutes * 60000);
  sleepLabelTimer = setInterval(updateSleepLabel, 30000);
  updateSleepLabel();
  showToast(`Dormir em ${minutes} min.`);
}

function cycleSleep() {
  if (!sleepEndsAt) {
    setSleep(SLEEP_OPTIONS[0]);
    return;
  }
  const remaining = Math.ceil((sleepEndsAt - Date.now()) / 60000);
  const nextOption = SLEEP_OPTIONS.find((option) => option > remaining);
  if (!nextOption) {
    stopSleepTimer();
    showToast('Temporizador desligado.');
    return;
  }
  setSleep(nextOption);
}

// --------------------------------------------------- reordenar / histórico
function moveSelected(delta) {
  const from = state.selected;
  const to = from + delta;
  if (from < 0 || to < 0 || to >= state.tracks.length) return;
  const current = state.tracks[state.index] || null;
  const [moved] = state.tracks.splice(from, 1);
  state.tracks.splice(to, 0, moved);
  state.selected = to;
  state.multi.clear();
  if (current) state.index = state.tracks.indexOf(current);
  syncSelection();
  renderList();
  persistSoon();
}

function recordHistory(track) {
  if (!track) return;
  const key = trackKey(track);
  if (!key) return;
  if (state.history[0] && trackKey(state.history[0]) === key) {
    state.history[0].playedAt = Date.now();
  } else {
    state.history.unshift({ ...track, playedAt: Date.now() });
    state.history = state.history.slice(0, 100);
  }
  persistSoon();
}

function playHistoryTrack(track) {
  const existing = state.tracks.findIndex((item) => trackKey(item) === trackKey(track));
  if (existing !== -1) {
    playIndex(existing);
    return;
  }
  state.tracks.push({ ...track, addedAt: Date.now() });
  playIndex(state.tracks.length - 1);
}

// ------------------------------------------------- retomar / tocar em seguida
function savePosition() {
  const track = currentTrack();
  if (!track || isRadioTrack(track)) return;
  const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
  if (!duration || duration < 30) return;
  const key = trackKey(track);
  if (!key) return;
  const position = audio.currentTime || 0;
  if (position < 5 || position > duration - 10) {
    delete state.positions[key];
  } else {
    state.positions[key] = { t: position, at: Date.now() };
  }
  const keys = Object.keys(state.positions);
  if (keys.length > 300) {
    keys.sort((a, b) => (state.positions[a].at || 0) - (state.positions[b].at || 0));
    for (const oldKey of keys.slice(0, keys.length - 300)) delete state.positions[oldKey];
  }
  positionsDirty = true;
}

function flushPositions() {
  if (!positionsDirty) return;
  positionsDirty = false;
  persistSoon();
}

function maybeSavePosition() {
  const now = Date.now();
  if (now - lastPositionSave < 5000) return;
  lastPositionSave = now;
  savePosition();
}

function resumePosition() {
  if (!pendingResume) return;
  const target = pendingResume;
  pendingResume = 0;
  const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
  const position = duration ? Math.min(target, duration - 2) : target;
  if (!(position > 1)) return;
  try {
    audio.currentTime = position;
    showToast(`Retomando de ${fmtTime(position)}`);
  } catch {
    /* stream sem busca */
  }
}

function playNext(index) {
  if (index < 0 || index >= state.tracks.length || index === state.index) return;
  const current = state.tracks[state.index] || null;
  const [moved] = state.tracks.splice(index, 1);
  if (current) {
    const currentIndex = state.tracks.indexOf(current);
    state.tracks.splice(currentIndex + 1, 0, moved);
    state.index = currentIndex;
  } else {
    state.tracks.unshift(moved);
  }
  clearSelection();
  renderList();
  persistSoon();
  showToast('Toca em seguida.');
}

function syncRepeat() {
  els.repeat.classList.toggle('on', state.repeat !== 'off');
  els.repeat.querySelector('use').setAttribute(
    'href', state.repeat === 'one' ? '#i-repeat-one' : '#i-repeat',
  );
  els.repeat.title = state.repeat === 'off'
    ? 'Repetir: desligado'
    : state.repeat === 'all' ? 'Repetir: fila' : 'Repetir: faixa atual';
}

function toggleShuffle() {
  state.shuffle = !state.shuffle;
  syncShuffle();
  persistSoon();
  showToast(state.shuffle ? 'Aleatório ligado' : 'Aleatório desligado');
}

function cycleRepeat() {
  state.repeat = state.repeat === 'off' ? 'all'
    : state.repeat === 'all' ? 'one' : 'off';
  syncRepeat();
  persistSoon();
}

// ----------------------------------------------------------- biblioteca
async function addFiles() {
  await addPaths(await appApi.pickFiles());
}

async function addFolder() {
  const folder = await appApi.pickFolder();
  if (folder) await addPaths([folder]);
}

async function addPaths(paths) {
  if (!paths || !paths.length) return;
  const files = await appApi.expandPaths(paths);
  if (!files.length) {
    showToast('Nenhum arquivo de áudio encontrado.');
    return;
  }
  const known = new Set(
    state.tracks.map((track) => (track.path || '').toLowerCase()).filter(Boolean),
  );
  const fresh = files.filter((file) => !known.has(file.toLowerCase()));
  if (!fresh.length) {
    showToast('Essas músicas já estão na fila.');
    return;
  }
  showToast(`Lendo ${fresh.length} música(s)…`);
  const tracks = await appApi.readMetadata(fresh);
  const now = Date.now();
  tracks.forEach((track, position) => { track.addedAt = now + position; });
  state.tracks.push(...tracks);
  clearSelection();
  renderAll();
  persistSoon();
  showToast(`${tracks.length} música(s) adicionada(s).`);
}

function removeTrack(index) {
  if (index < 0 || index >= state.tracks.length) return;
  const removed = state.tracks[index];
  const wasCurrent = index === state.index;
  state.tracks.splice(index, 1);
  lastRemoval = wasCurrent ? null : { track: removed, index };
  clearSelection();
  if (wasCurrent) {
    stopFade();
    fadingOut = false;
    fadePending = false;
    pendingResume = 0;
    state.playing = false;
    audio.pause();
    audio.volume = state.volume;
    state.index = state.tracks.length ? Math.min(index, state.tracks.length - 1) : -1;
    state.cover = null;
    const track = state.tracks[state.index] || null;
    if (track) {
      if (isRemoteTrack(track) && audioRouted) freshAudioElement();
      audio.src = track.url;
      audio.load();
      loadCover(track);
    } else {
      audio.removeAttribute('src');
      audio.load();
    }
    syncEqualizer();
  } else if (index < state.index) {
    state.index -= 1;
  }
  if (state.selected >= state.tracks.length) state.selected = -1;
  renderAll();
  persistSoon();
  if (lastRemoval) {
    showToast(`"${removed.title || 'Faixa'}" removida da fila.`, {
      label: 'Desfazer',
      onClick: undoRemove,
    });
  }
}

function undoRemove() {
  if (!lastRemoval) return;
  const { track, index } = lastRemoval;
  lastRemoval = null;
  const at = Math.max(0, Math.min(index, state.tracks.length));
  state.tracks.splice(at, 0, track);
  if (at <= state.index) state.index += 1;
  clearSelection();
  state.selected = at;
  syncSelection();
  renderAll();
  persistSoon();
  showToast('Remoção desfeita.');
}

function clearAll() {
  if (!state.tracks.length) return;
  if (!window.confirm('Limpar toda a fila de reprodução?')) return;
  stopFade();
  fadingOut = false;
  fadePending = false;
  pendingResume = 0;
  state.playing = false;
  audio.pause();
  audio.volume = state.volume;
  audio.removeAttribute('src');
  audio.load();
  state.tracks = [];
  state.index = -1;
  lastRemoval = null;
  clearSelection();
  state.cover = null;
  renderAll();
  persist();
}

// ------------------------------------------------------------ persistência
function persistSoon() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(persist, 400);
}

function persist() {
  appApi.saveSettings({
    playlist: state.tracks,
    index: state.index,
    volume: state.volume,
    muted: state.muted,
    shuffle: state.shuffle,
    repeat: state.repeat,
    theme: state.theme,
    eqPreset: state.eqPreset,
    eqCustom: state.eqCustom,
    eqByGenre: state.eqByGenre,
    accent: state.accent,
    blur: state.blur,
    fade: state.fade,
    themeMode: state.themeMode,
    sortBy: state.sortBy,
    sortDir: state.sortDir,
    speed: state.speed,
    history: state.history,
    positions: state.positions,
    favorites: [...state.favorites],
    radioFavorites: [...state.radioFavorites],
    playlists: state.playlists,
  }).catch(() => {});
}

// Ao fechar a janela, salva imediatamente qualquer alteração pendente.
window.addEventListener('beforeunload', () => {
  if (saveTimer || positionsDirty) {
    clearTimeout(saveTimer);
    saveTimer = null;
    positionsDirty = false;
    persist();
  }
});

// ------------------------------------------------------- media session
function updateMediaSession(track) {
  if (!('mediaSession' in navigator)) return;
  if (!track) {
    navigator.mediaSession.metadata = null;
    return;
  }
  try {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title || '',
      artist: track.artist || '',
      album: track.album || '',
      artwork: state.cover ? [{ src: state.cover, sizes: '512x512' }] : [],
    });
  } catch {
    /* metadados inválidos: ignora */
  }
}

function updatePositionState(duration, position) {
  if (!('mediaSession' in navigator)
    || typeof navigator.mediaSession.setPositionState !== 'function') return;
  if (!(duration > 0)) return;
  try {
    navigator.mediaSession.setPositionState({
      duration,
      position: Math.min(position, duration),
      playbackRate: audio.playbackRate || 1,
    });
  } catch {
    /* posição inválida: ignora */
  }
}

function setupMediaSession() {
  if (!('mediaSession' in navigator)) return;
  const handlers = {
    play: () => audio.play().catch(() => {}),
    pause: () => { audio.pause(); pauseYouTube(); },
    previoustrack: prev,
    nexttrack: () => next(),
    seekto: (details) => {
      try {
        if (Number.isFinite(details.seekTime) && !isRadioTrack(currentTrack())) {
          audio.currentTime = details.seekTime;
        }
      } catch { /* stream ao vivo: ignora */ }
    },
  };
  for (const [action, handler] of Object.entries(handlers)) {
    try {
      navigator.mediaSession.setActionHandler(action, handler);
    } catch {
      /* ação não suportada */
    }
  }
}

// ------------------------------------------------------------------ letras
function parseLyricsText(text) {
  const raw = String(text || '').replace(/\r/g, '');
  const lines = [];
  let synced = false;
  for (const line of raw.split('\n')) {
    const stamps = [...line.matchAll(/\[(\d+):(\d+)(?:[.:](\d+))?\]/g)];
    const content = line.replace(/\[[^\]]*\]/g, '').trim();
    if (!content) continue;
    if (stamps.length) {
      synced = true;
      for (const stamp of stamps) {
        const minutes = Number(stamp[1]) || 0;
        const seconds = Number(stamp[2]) || 0;
        const fraction = stamp[3] ? Number(`0.${stamp[3]}`) : 0;
        lines.push({ time: minutes * 60 + seconds + fraction, text: content });
      }
    } else {
      lines.push({ time: null, text: content });
    }
  }
  if (synced) lines.sort((a, b) => (a.time ?? 0) - (b.time ?? 0));
  return { lines, synced };
}

function setLyricsMessage(message) {
  if (!els.lyricsBody) return;
  els.lyricsBody.replaceChildren(el('div', 'lyrics-message', message));
  state.lyricsLines = [];
  state.lyricsSynced = false;
  state.lyricsText = '';
  lyricsActiveLine = -1;
}

function renderLyrics(result) {
  state.lyricsText = result.text;
  const parsed = parseLyricsText(result.text);
  if (!parsed.lines.length) {
    setLyricsMessage('Letra não encontrada.');
    return;
  }
  state.lyricsLines = parsed.lines;
  state.lyricsSynced = parsed.synced;
  lyricsActiveLine = -1;
  els.lyricsBody.replaceChildren();
  parsed.lines.forEach((line, position) => {
    const node = el('div', 'lyrics-line', line.text);
    node.dataset.position = String(position);
    if (line.time !== null) {
      node.classList.add('clickable');
      node.addEventListener('click', () => {
        const track = currentTrack();
        if (!track || isRadioTrack(track)) return;
        try {
          audio.currentTime = line.time;
        } catch { /* ignora */ }
      });
    }
    els.lyricsBody.append(node);
  });
  els.lyricsBody.scrollTop = 0;
  updateLyricsHighlight(audio.currentTime || 0);
}

function updateLyricsHighlight(position) {
  if (!state.lyricsSynced || !els.lyricsPanel
    || els.lyricsPanel.classList.contains('hidden')) return;
  const lines = state.lyricsLines;
  let active = -1;
  for (let i = 0; i < lines.length; i += 1) {
    if (lines[i].time === null) continue;
    if (lines[i].time <= position + 0.25) active = i;
    else break;
  }
  if (active === lyricsActiveLine) return;
  const previous = els.lyricsBody.querySelector('.lyrics-line.active');
  if (previous) previous.classList.remove('active');
  lyricsActiveLine = active;
  const node = active >= 0
    ? els.lyricsBody.querySelector(`.lyrics-line[data-position="${active}"]`)
    : null;
  if (node) {
    node.classList.add('active');
    node.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }
}

async function loadLyrics({ force = false } = {}) {
  const track = currentTrack();
  if (!track) {
    setLyricsMessage('Nada tocando.');
    if (els.lyricsTrack) els.lyricsTrack.textContent = '';
    return;
  }
  if (els.lyricsTrack) {
    els.lyricsTrack.textContent = [track.title, track.artist].filter(Boolean).join(' · ');
  }
  if (isRemoteTrack(track)) {
    setLyricsMessage('Letras estão disponíveis para músicas da sua biblioteca.');
    return;
  }
  setLyricsMessage('Buscando letra…');
  try {
    const result = await appApi.getLyrics({
      path: track.path,
      title: track.title,
      artist: track.artist,
      album: track.album,
      duration: track.duration,
      force,
    });
    if (currentTrack() !== track) return;
    if (!result || !result.text) {
      setLyricsMessage('Letra não encontrada.');
      return;
    }
    renderLyrics(result);
  } catch {
    setLyricsMessage('Não foi possível buscar a letra.');
  }
}

function toggleLyrics() {
  if (!els.lyricsPanel) return;
  const willOpen = els.lyricsPanel.classList.contains('hidden');
  els.lyricsPanel.classList.toggle('hidden', !willOpen);
  if (willOpen) loadLyrics();
}

function editLyrics() {
  const track = currentTrack();
  if (!track || isRemoteTrack(track)) {
    showToast('Edição de letra disponível para músicas locais.');
    return;
  }
  els.lyricsBody.replaceChildren();
  const area = document.createElement('textarea');
  area.className = 'lyrics-editor';
  area.value = state.lyricsText || '';
  area.placeholder = 'Cole a letra aqui (aceita .lrc com [00:00.00]).';
  const actions = el('div', 'lyrics-edit-actions');
  const save = el('button', 'btn primary', 'Salvar');
  save.type = 'button';
  save.addEventListener('click', async () => {
    if (!appApi.saveLyrics) {
      showToast('Edição de letra indisponível nesta plataforma.');
      return;
    }
    const ok = await appApi.saveLyrics({ path: track.path, text: area.value });
    if (!ok) {
      showToast('Não foi possível salvar a letra.');
      return;
    }
    showToast('Letra salva (.lrc).');
    renderLyrics({ text: area.value });
  });
  const cancel = el('button', 'btn', 'Cancelar');
  cancel.type = 'button';
  cancel.addEventListener('click', () => {
    if (state.lyricsText) renderLyrics({ text: state.lyricsText });
    else setLyricsMessage('Sem letra.');
  });
  actions.append(save, cancel);
  els.lyricsBody.append(area, actions);
  area.focus();
}

// ----------------------------------------------------------------- podcast
function parsePodcastDuration(value) {
  const text = String(value || '').trim();
  if (!text) return 0;
  if (/^\d+$/.test(text)) return Number(text);
  return text.split(':')
    .map((part) => Number(part) || 0)
    .reduce((total, part) => total * 60 + part, 0);
}

function fmtPodcastDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}

function parsePodcastFeed(xml) {
  const doc = new DOMParser().parseFromString(xml, 'text/xml');
  if (doc.querySelector('parsererror')) throw new Error('Feed de podcast inválido.');
  const text = (node, tag) => {
    const found = node.getElementsByTagName(tag)[0];
    return found ? (found.textContent || '').trim() : '';
  };
  const imageOf = (node) => {
    const itunes = node.getElementsByTagName('itunes:image')[0];
    if (itunes && itunes.getAttribute('href')) return itunes.getAttribute('href');
    const plain = node.getElementsByTagName('image')[0];
    const url = plain && plain.getElementsByTagName('url')[0];
    return url ? (url.textContent || '').trim() : '';
  };
  const channel = doc.getElementsByTagName('channel')[0] || doc;
  const episodes = [];
  for (const item of doc.getElementsByTagName('item')) {
    const enclosure = item.getElementsByTagName('enclosure')[0];
    const url = enclosure ? enclosure.getAttribute('url') : '';
    if (!url) continue;
    episodes.push({
      guid: text(item, 'guid') || url,
      title: text(item, 'title') || 'Episódio',
      url,
      date: text(item, 'pubDate'),
      duration: parsePodcastDuration(text(item, 'itunes:duration')),
      image: imageOf(item),
      description: text(item, 'itunes:summary') || text(item, 'description'),
    });
  }
  return {
    title: text(channel, 'title') || 'Podcast',
    description: text(channel, 'description') || '',
    image: imageOf(channel),
    episodes,
  };
}

function showPodcastMessage(title, message) {
  if (els.podcastShow) els.podcastShow.classList.add('hidden');
  if (els.podcastEmpty) els.podcastEmpty.classList.remove('hidden');
  if (els.podcastEmptyTitle) els.podcastEmptyTitle.textContent = title;
  if (els.podcastEmptyText) els.podcastEmptyText.textContent = message;
}

async function loadPodcast({ force = false } = {}) {
  if (state.podcast && !force) {
    renderPodcastEpisodes();
    return;
  }
  showPodcastMessage('Carregando episódios…', 'Buscando o feed do podcast.');
  try {
    const result = await appApi.podcastFeed('diocast');
    state.podcast = parsePodcastFeed(result.xml);
    els.podcastShow.classList.remove('hidden');
    els.podcastEmpty.classList.add('hidden');
    if (els.podcastShowName) {
      els.podcastShowName.textContent = `${state.podcast.title} · Diolinux`;
    }
    if (els.podcastShowImg) {
      if (state.podcast.image) {
        els.podcastShowImg.src = state.podcast.image;
        els.podcastShowImg.classList.remove('hidden');
      } else {
        els.podcastShowImg.classList.add('hidden');
      }
    }
    renderPodcastEpisodes();
  } catch (error) {
    showPodcastMessage('Não foi possível carregar o podcast', 'Verifique sua conexão e tente novamente.');
    console.error(error);
  }
}

function playPodcastEpisode(episode) {
  if (!episode) return;
  const key = `podcast:${episode.guid}`;
  let index = state.tracks.findIndex((track) => track.path === key);
  if (index !== -1 && index === state.index) {
    togglePlay();
    renderPodcastEpisodes();
    return;
  }
  if (index === -1) {
    state.tracks.push({
      path: key,
      url: episode.url,
      title: episode.title,
      artist: 'Diocast · Diolinux',
      album: 'Diocast',
      duration: episode.duration,
      ext: 'mp3',
      coverUrl: episode.image || (state.podcast && state.podcast.image) || '',
      addedAt: Date.now(),
    });
    index = state.tracks.length - 1;
  }
  playIndex(index);
}

function renderPodcastEpisodes() {
  if (!els.podcastEpisodes || !state.podcast) return;
  const current = currentTrack();
  els.podcastEpisodes.replaceChildren();
  const episodes = state.podcast.episodes.slice(0, state.podcastShown);
  episodes.forEach((episode, position) => {
    const row = el('div', 'track');
    const isCurrent = Boolean(current && current.path === `podcast:${episode.guid}`);
    if (isCurrent) row.classList.add('active');
    const num = el('div', 'track-num');
    num.append(
      el('span', 'num-text', String(position + 1).padStart(2, '0')),
      icon(isCurrent && state.playing ? 'i-pause' : 'i-play', 'icon num-icon'),
    );
    num.addEventListener('click', (event) => {
      event.stopPropagation();
      playPodcastEpisode(episode);
    });
    const info = el('div', 'track-info');
    info.append(
      el('div', 'track-title', episode.title),
      el('div', 'track-artist', ['Diocast', fmtPodcastDate(episode.date)].filter(Boolean).join(' · ')),
    );
    row.append(
      num,
      info,
      el('div', 'track-album', 'Diocast'),
      el('div', 'track-duration', episode.duration ? fmtTime(episode.duration) : '—'),
    );
    row.addEventListener('dblclick', () => playPodcastEpisode(episode));
    if (episode.description) row.title = episode.description;
    els.podcastEpisodes.append(row);
  });
  if (els.podcastMore) {
    els.podcastMore.classList.toggle('hidden', state.podcastShown >= state.podcast.episodes.length);
  }
  if (els.podcastHint) {
    els.podcastHint.textContent = `${state.podcast.episodes.length} episódios`;
  }
}


// ----------------------------------------------------------------- youtube
// Extrai o ID de vídeo de links do YouTube / YouTube Music.
function youTubeId(value) {
  const text = String(value || '').trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(text)) return text;
  const match = text.match(
    /(?:youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/|music\.youtube\.com\/watch\?(?:[^#]*&)?v=)([a-zA-Z0-9_-]{11})/,
  );
  return match ? match[1] : '';
}

function playYouTube() {
  if (!els.youtubeUrl || !els.youtubeFrame) return;
  const id = youTubeId(els.youtubeUrl.value);
  if (!id) {
    showToast('Cole um link válido do YouTube ou YouTube Music.');
    els.youtubeUrl.focus();
    return;
  }
  yt.ready = false;
  yt.fallback = false;
  yt.playing = false;
  yt.current = 0;
  yt.duration = 0;
  yt.updatedAt = Date.now();
  yt.videoId = id;
  els.youtubeFrame.src = `https://www.youtube.com/embed/${id}?autoplay=1&rel=0&enablejsapi=1&controls=0`;
  els.youtubeFrame.classList.remove('hidden');
  if (els.youtubePlaceholder) els.youtubePlaceholder.classList.add('hidden');
  els.youtubeControls.classList.remove('hidden');
  renderYtControls();
  clearTimeout(yt.fallbackTimer);
  yt.fallbackTimer = setTimeout(ytFallback, 6000);
  clearInterval(yt.tick);
  yt.tick = setInterval(() => {
    if (state.view === 'youtube') renderYtControls();
  }, 500);
  showToast('Tocando no player do YouTube.');
}

// Controles do Lumen sobre o player oficial do YouTube (postMessage).
const yt = {
  ready: false,
  fallback: false,
  playing: false,
  current: 0,
  duration: 0,
  volume: 100,
  muted: false,
  updatedAt: 0,
  videoId: '',
  tick: null,
  fallbackTimer: null,
};

function ytPost(func, args = []) {
  const frame = els.youtubeFrame;
  if (!frame || !frame.contentWindow) return;
  frame.contentWindow.postMessage(
    JSON.stringify({ event: 'command', func, args }),
    'https://www.youtube.com',
  );
}

function ytListen() {
  const frame = els.youtubeFrame;
  if (!frame || !frame.contentWindow) return;
  frame.contentWindow.postMessage(
    JSON.stringify({ event: 'listening', id: 'lumen-yt', channel: 'widget' }),
    'https://www.youtube.com',
  );
}

function onYouTubeMessage(event) {
  if (!/^https:\/\/(www\.)?youtube(-nocookie)?\.com$/.test(event.origin || '')) return;
  if (els.youtubeFrame && event.source && event.source !== els.youtubeFrame.contentWindow) return;
  let data;
  try {
    data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
  } catch {
    return;
  }
  if (!data || data.event !== 'infoDelivery' || !data.info) return;
  const info = data.info;
  yt.ready = true;
  if (typeof info.currentTime === 'number') yt.current = info.currentTime;
  if (typeof info.duration === 'number' && info.duration > 0) yt.duration = info.duration;
  if (typeof info.playerState === 'number') yt.playing = info.playerState === 1;
  if (typeof info.volume === 'number') {
    yt.volume = info.volume;
    yt.muted = info.muted === true;
  }
  yt.updatedAt = Date.now();
  renderYtControls();
}

function ytPosition() {
  if (!yt.playing) return yt.current;
  const elapsed = (Date.now() - yt.updatedAt) / 1000;
  return Math.min(yt.duration || Infinity, yt.current + Math.max(0, elapsed));
}

function renderYtControls() {
  if (!els.youtubeControls) return;
  const position = ytPosition();
  if (els.ytTime) els.ytTime.textContent = fmtTime(position);
  if (els.ytDur) els.ytDur.textContent = yt.duration ? fmtTime(yt.duration) : '--:--';
  if (els.ytSeek && yt.duration) {
    els.ytSeek.value = String(Math.round((position / yt.duration) * 1000));
    setFill(els.ytSeek, (position / yt.duration) * 100);
  }
  if (els.ytPlay) {
    els.ytPlay.querySelector('use').setAttribute('href', yt.playing ? '#i-pause' : '#i-play');
  }
  if (els.ytMute) {
    els.ytMute.querySelector('use').setAttribute(
      'href', yt.muted || !yt.volume ? '#i-mute' : '#i-volume',
    );
  }
  if (els.ytVolume && document.activeElement !== els.ytVolume) {
    els.ytVolume.value = String(yt.muted ? 0 : yt.volume);
  }
}

function ytSeekBy(seconds) {
  const target = Math.max(0, Math.min(yt.duration || Infinity, ytPosition() + seconds));
  ytPost('seekTo', [target, true]);
  yt.current = target;
  yt.updatedAt = Date.now();
  renderYtControls();
}

function ytFallback() {
  if (yt.ready || yt.fallback || state.view !== 'youtube') return;
  const id = yt.videoId;
  if (!id) return;
  yt.fallback = true;
  els.youtubeFrame.src = `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`;
  if (els.youtubeControls) els.youtubeControls.classList.add('hidden');
  clearInterval(yt.tick);
  yt.tick = null;
  showToast('Usando os controles do próprio YouTube.');
}

// -------------------------------------------------------------- atualizações
function showUpdatePopup(update) {
  if (!els.updPopup || !update || !update.info) return;
  const version = update.info.version;
  if (!version || dismissedUpdateVersions.has(version)) return;
  if (els.updDialog && els.updDialog.open) return;
  updatePopupVersion = version;
  els.updPopupSub.textContent = `Versão ${version} pronta para instalar.`;
  els.updPopup.classList.remove('hidden');
}

function hideUpdatePopup({ dismiss = false } = {}) {
  if (dismiss && updatePopupVersion) dismissedUpdateVersions.add(updatePopupVersion);
  if (els.updPopup) els.updPopup.classList.add('hidden');
}

async function updateNow() {
  hideUpdatePopup({ dismiss: true });
  await openUpdates();
  if (!updateState) return;
  if (updateState.status === 'available') {
    if (!hasChecksum(updateState)) {
      const installer = Object.values(updateState.info?.installers || {})[0];
      if (installer) appApi.openExternal(installer.url);
      return;
    }
    applyUpdateState(await appApi.downloadUpdate());
  }
  if (updateState && updateState.status === 'ready') {
    const confirmed = window.confirm(
      'Instalar a atualização agora?\n\nO player será fechado e reaberto automaticamente.');
    if (confirmed) await appApi.installUpdate();
  }
}

function applyUpdateState(update) {
  if (!update) return;
  updateState = update;
  const status = update.status;
  els.updCurrent.textContent = update.currentVersion || info.version;

  const labels = {
    'idle': 'Pronto para verificar.',
    'no-url': 'Configure o servidor de atualizações abaixo.',
    'checking': 'Procurando atualizações…',
    'up-to-date': `Você está na versão mais recente (${update.currentVersion || info.version}).`,
    'available': update.info ? `Nova versão disponível: ${update.info.version}` : 'Nova versão disponível.',
    'downloading': `Baixando… ${Math.round((update.progress || 0) * 100)}%`,
    'ready': 'Atualização baixada e pronta para instalar.',
    'installing': 'Instalando… o player vai fechar e abrir de novo.',
    'unsupported': 'Atualizações automáticas disponíveis no Windows; baixe pelo GitHub.',
    'error': `Erro: ${update.error || 'falha desconhecida'}`,
  };
  els.updStatus.textContent = labels[status] || '';

  const notes = update.info && update.info.notes ? update.info.notes : '';
  els.updNotes.textContent = notes;
  els.updNotes.classList.toggle('hidden', !notes);

  const showProgress = status === 'downloading' || status === 'ready';
  els.updProgress.classList.toggle('hidden', !showProgress);
  els.updProgressFill.style.width = `${Math.round((update.progress || 0) * 100)}%`;

  els.updCheck.disabled = ['checking', 'downloading', 'installing'].includes(status);
  els.updInstall.classList.toggle('hidden', !['available', 'ready'].includes(status));
  if (status === 'available') {
    els.updInstall.textContent = hasChecksum(update) ? 'Baixar e instalar' : 'Abrir download';
  } else if (status === 'ready') {
    els.updInstall.textContent = 'Instalar e reiniciar';
  }

  const pillVisible = ['available', 'downloading', 'ready'].includes(status) && update.info;
  if (pillVisible) {
    els.updPillText.textContent = `Nova versão ${update.info.version}`;
    els.updPill.classList.remove('hidden');
  } else {
    els.updPill.classList.add('hidden');
  }

  // Popup de "nova versão" ao abrir o app (ou quando a verificação encontra update).
  if (status === 'available' && update.info) {
    showUpdatePopup(update);
  } else if (['downloading', 'ready', 'installing'].includes(status)) {
    hideUpdatePopup();
  } else if (status === 'up-to-date') {
    hideUpdatePopup();
  }
}

function hasChecksum(update) {
  if (!update || !update.info) return false;
  return Object.values(update.info.installers || {})
    .some((installer) => Boolean(installer.sha256));
}

async function openUpdates() {
  hideUpdatePopup();
  if (!els.updDialog.open) els.updDialog.showModal();
  const config = await appApi.updateConfig();
  els.updUrl.value = config.url;
  els.updAuto.checked = config.auto;
  applyUpdateState(await appApi.updateState());
  if (config.url && (!updateState
    || ['idle', 'no-url', 'error', 'up-to-date', 'unsupported'].includes(updateState.status))) {
    applyUpdateState(await appApi.checkUpdates());
  }
}

async function saveUpdateConfig() {
  return appApi.setUpdateConfig({
    url: els.updUrl.value.trim(),
    auto: els.updAuto.checked,
  });
}

// ----------------------------------------------------------------- eventos
function bindAudioEvents() {
  audio.addEventListener('play', () => {
    state.playing = true;
    if (fadePending) {
      fadePending = false;
      fadeInCurrent();
    }
    renderNowPlaying();
    renderActiveView();
    drawEqBars();
  });
  audio.addEventListener('pause', () => {
    state.playing = false;
    stopFade();
    audio.volume = state.volume;
    flushPositions();
    renderNowPlaying();
    renderActiveView();
    drawEqBars();
  });
  audio.addEventListener('timeupdate', updateProgress);
  audio.addEventListener('loadedmetadata', () => {
    const track = currentTrack();
    if (track && !(track.duration > 0)
      && Number.isFinite(audio.duration) && audio.duration > 0) {
      track.duration = audio.duration;
      renderStats();
      persistSoon();
    }
    resumePosition();
    updateProgress();
  });
  audio.addEventListener('ended', onEnded);
  audio.addEventListener('playing', () => { errorStreak = 0; });
  audio.addEventListener('error', () => {
    if (!audio.getAttribute('src')) return;
    const track = currentTrack();
    if (isRadioTrack(track)) {
      showToast(`Rádio indisponível: "${track.title}". Tente outra estação.`);
      state.playing = false;
      renderNowPlaying();
      renderOnline();
      return;
    }
    showToast(`Não foi possível tocar "${track ? track.title : 'a faixa'}" (formato não suportado).`);
    errorStreak += 1;
    const failedIndex = state.index;
    const failedKey = trackKey(track);
    if (state.tracks.length > 1 && errorStreak < state.tracks.length) {
      setTimeout(() => {
        const cur = currentTrack();
        if (state.index === failedIndex && cur && trackKey(cur) === failedKey) next(true);
      }, 700);
    } else {
      state.playing = false;
      renderNowPlaying();
    }
  });
}

function bindEvents() {
  bindAudioEvents();
  els.play.addEventListener('click', togglePlay);
  els.prev.addEventListener('click', prev);
  els.next.addEventListener('click', () => next());
  els.shuffle.addEventListener('click', toggleShuffle);
  els.repeat.addEventListener('click', cycleRepeat);
  els.speed.addEventListener('click', cycleSpeed);
  els.sleep.addEventListener('click', cycleSleep);
  els.btnMini.addEventListener('click', toggleMini);
  els.setFade.addEventListener('change', () => {
    state.fade = els.setFade.checked;
    persistSoon();
  });
  els.btnLyrics.addEventListener('click', toggleLyrics);
  els.btnLyricsClose.addEventListener('click', () => els.lyricsPanel.classList.add('hidden'));
  els.btnLyricsRefresh.addEventListener('click', () => loadLyrics({ force: true }));
  els.btnLyricsEdit.addEventListener('click', editLyrics);
  els.addFiles.addEventListener('click', addFiles);
  els.addFolder.addEventListener('click', addFolder);
  els.clear.addEventListener('click', clearAll);
  let searchTimer = null;
  els.search.addEventListener('input', () => {
    state.query = els.search.value;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(renderList, 140);
  });

  // abas e filtros
  for (const tab of els.viewTabs) {
    tab.addEventListener('click', () => setView(tab.dataset.viewTab));
  }
  for (const tab of els.libTabs) {
    tab.addEventListener('click', () => setLibFilter(tab.dataset.libFilter));
  }
  for (const button of els.sortButtons) {
    button.addEventListener('click', () => {
      const key = button.dataset.sort;
      if (state.sortBy !== key) {
        state.sortBy = key;
        state.sortDir = 1;
      } else if (state.sortDir === 1) {
        state.sortDir = -1;
      } else {
        state.sortBy = '';
        state.sortDir = 1;
      }
      syncSortButtons();
      clearSelection();
      renderList();
      persistSoon();
    });
  }

  // playlists
  els.btnCreatePlaylist.addEventListener('click', createPlaylist);
  els.playlistName.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') createPlaylist();
  });
  els.btnPlaylistPlay.addEventListener('click', () => playPlaylist(activePlaylist()));
  els.btnPlaylistAddQueue.addEventListener('click', () => addQueueToPlaylist(activePlaylist()));
  els.btnPlaylistDelete.addEventListener('click', () => deletePlaylist(activePlaylist()));
  els.btnPlaylistExport.addEventListener('click', () => exportPlaylist(activePlaylist()));
  els.btnPlaylistImport.addEventListener('click', importPlaylist);
  els.btnPlaylistRename.addEventListener('click', () => renamePlaylist(activePlaylist()));
  els.btnQueueToPlaylist.addEventListener('click', saveQueueAsPlaylist);
  els.btnSelRemove.addEventListener('click', removeSelected);
  els.btnSelClear.addEventListener('click', clearSelection);

  // podcasts
  els.btnPodcastMore.addEventListener('click', () => {
    state.podcastShown += 60;
    renderPodcastEpisodes();
  });
  els.btnPodcastSite.addEventListener('click', () => appApi.openExternal('https://diolinux.com.br/podcast'));
  els.btnPodcastSpotify.addEventListener('click', () => appApi.openExternal('https://open.spotify.com/show/1kcAbYFSTkfbwm01y4g7vR'));

  els.seek.addEventListener('input', () => {
    seeking = true;
    const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
    els.timeNow.textContent = fmtTime(duration * (Number(els.seek.value) / 1000));
    setFill(els.seek, Number(els.seek.value) / 10);
  });
  els.seek.addEventListener('change', () => {
    seeking = false;
    if (isRadioTrack(currentTrack())) return; // rádio ao vivo: sem busca
    const duration = Number.isFinite(audio.duration) ? audio.duration : 0;
    if (duration) audio.currentTime = duration * (Number(els.seek.value) / 1000);
  });

  els.volume.addEventListener('input', () => {
    applyVolume(Number(els.volume.value) / 100, { mute: false });
  });
  els.mute.addEventListener('click', () => {
    applyVolume(state.volume, { mute: !state.muted });
  });

  // atualizações
  els.btnUpdates.addEventListener('click', openUpdates);
  els.updPill.addEventListener('click', openUpdates);
  els.updPopupGo.addEventListener('click', updateNow);
  els.updPopupLater.addEventListener('click', () => hideUpdatePopup({ dismiss: true }));
  els.updCloseX.addEventListener('click', () => els.updDialog.close());
  els.updCheck.addEventListener('click', async () => {
    await saveUpdateConfig();
    applyUpdateState(await appApi.checkUpdates());
  });
  els.updAuto.addEventListener('change', saveUpdateConfig);
  els.updUrl.addEventListener('change', saveUpdateConfig);
  els.defaultApp.addEventListener('click', async () => {
    const ok = await appApi.openDefaultApps();
    if (!ok) showToast('Abra Configurações > Aplicativos > Aplicativos padrão e escolha o Lumen Player.');
  });

  // configurações / sobre
  els.setThemeDark.addEventListener('click', () => applyThemeMode('dark'));
  els.setThemeLight.addEventListener('click', () => applyThemeMode('light'));
  els.setThemeSystem.addEventListener('click', () => applyThemeMode('system'));
  els.btnBackup.addEventListener('click', async () => {
    const saved = await appApi.exportSettings();
    if (saved) showToast('Backup salvo.');
  });
  els.btnRestore.addEventListener('click', async () => {
    const result = await appApi.importSettings();
    if (!result) return;
    if (!result.ok) {
      showToast(result.error || 'Falha ao restaurar o backup.');
      return;
    }
    if (window.confirm('Backup restaurado. Recarregar o app agora?')) window.location.reload();
  });
  els.onlineFilterAll.addEventListener('click', () => {
    state.onlineFilter = 'all';
    syncOnlineFilter();
  });
  els.onlineFilterFav.addEventListener('click', () => {
    state.onlineFilter = 'fav';
    syncOnlineFilter();
  });
  els.setBlur.addEventListener('change', () => applyBlur(els.setBlur.checked));
  els.setEqMode.addEventListener('change', () => {
    state.eqPreset = els.setEqMode.value === 'manual' ? 'manual' : 'auto';
    if (els.eqPreset) els.eqPreset.value = state.eqPreset;
    syncEqualizer();
    persistSoon();
  });
  els.setCheckUpdates.addEventListener('click', openUpdates);
  els.setAutoInstall.addEventListener('change', async () => {
    await appApi.setUpdateConfig({ autoInstall: els.setAutoInstall.checked });
    showToast(els.setAutoInstall.checked
      ? 'Atualizações automáticas ligadas.'
      : 'Atualizações automáticas desligadas.');
  });
  els.setDefaultApp.addEventListener('click', () => els.defaultApp.click());
  els.aboutGithub.addEventListener('click', () => appApi.openExternal('https://github.com/ronney13/lumen-player'));
  els.aboutReleases.addEventListener('click', () => appApi.openExternal('https://github.com/ronney13/lumen-player/releases'));
  els.updInstall.addEventListener('click', async () => {
    if (!updateState) return;
    if (updateState.status === 'available') {
      if (!hasChecksum(updateState)) {
        const installer = Object.values(updateState.info?.installers || {})[0];
        if (installer) appApi.openExternal(installer.url);
        return;
      }
      applyUpdateState(await appApi.downloadUpdate());
    } else if (updateState.status === 'ready') {
      const confirmed = window.confirm(
        'Instalar a atualização agora?\n\nO player será fechado e reaberto automaticamente.');
      if (confirmed) await appApi.installUpdate();
    }
  });

  // youtube
  els.btnYoutubePlay.addEventListener('click', playYouTube);
  els.youtubeUrl.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') playYouTube();
  });
  els.btnYoutubeMusic.addEventListener('click', () => appApi.openExternal('https://music.youtube.com/'));
  window.addEventListener('message', onYouTubeMessage);
  els.youtubeFrame.addEventListener('load', () => {
    if (!yt.fallback && !els.youtubeFrame.classList.contains('hidden')) ytListen();
  });
  els.ytPlay.addEventListener('click', () => {
    ytPost(yt.playing ? 'pauseVideo' : 'playVideo');
    yt.playing = !yt.playing;
    yt.updatedAt = Date.now();
    renderYtControls();
  });
  els.ytBack.addEventListener('click', () => ytSeekBy(-10));
  els.ytFwd.addEventListener('click', () => ytSeekBy(10));
  els.ytSeek.addEventListener('change', () => {
    if (!yt.duration) return;
    const seconds = yt.duration * (Number(els.ytSeek.value) / 1000);
    ytPost('seekTo', [seconds, true]);
    yt.current = seconds;
    yt.updatedAt = Date.now();
    renderYtControls();
  });
  els.ytVolume.addEventListener('input', () => {
    const volume = Number(els.ytVolume.value);
    yt.volume = volume;
    yt.muted = volume === 0;
    ytPost('setVolume', [volume]);
    if (volume > 0) ytPost('unMute');
    renderYtControls();
  });
  els.ytMute.addEventListener('click', () => {
    yt.muted = !yt.muted;
    ytPost(yt.muted ? 'mute' : 'unMute');
    renderYtControls();
  });

  // arrastar e soltar
  let dragDepth = 0;
  document.addEventListener('dragenter', (event) => {
    event.preventDefault();
    dragDepth += 1;
    els.drop.classList.remove('hidden');
  });
  document.addEventListener('dragover', (event) => event.preventDefault());
  document.addEventListener('dragleave', (event) => {
    event.preventDefault();
    dragDepth = Math.max(0, dragDepth - 1);
    if (!dragDepth) els.drop.classList.add('hidden');
  });
  document.addEventListener('drop', async (event) => {
    event.preventDefault();
    dragDepth = 0;
    els.drop.classList.add('hidden');
    const files = [...(event.dataTransfer?.files || [])];
    const paths = files.map((file) => appApi.pathForFile(file)).filter(Boolean);
    await addPaths(paths);
  });

  // teclado
  document.addEventListener('keydown', (event) => {
    const target = event.target;
    const typing = target instanceof Element
      && target.closest('input, textarea, select, [contenteditable]');
    if (event.key === 'Escape') {
      if (els.updDialog && els.updDialog.open) els.updDialog.close();
      return;
    }
    // Com a janela de atualizações aberta, não acionar atalhos do player.
    if (els.updDialog && els.updDialog.open) return;
    if (typing) return;
    switch (event.code) {
      case 'Space':
        if (document.activeElement && document.activeElement.tagName === 'BUTTON') break;
        event.preventDefault();
        togglePlay();
        break;
      case 'ArrowRight':
        event.preventDefault();
        if (event.ctrlKey) next(); else seekBy(5);
        break;
      case 'ArrowLeft':
        event.preventDefault();
        if (event.ctrlKey) prev(); else seekBy(-5);
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (event.altKey) moveSelected(-1);
        else applyVolume(state.volume + 0.05, { mute: false });
        break;
      case 'ArrowDown':
        event.preventDefault();
        if (event.altKey) moveSelected(1);
        else applyVolume(state.volume - 0.05, { mute: false });
        break;
      case 'KeyO':
        if (event.ctrlKey) {
          event.preventDefault();
          addFiles();
        }
        break;
      case 'Delete':
        if (state.multi.size) removeSelected();
        else if (state.selected >= 0) removeTrack(state.selected);
        break;
      default:
        break;
    }
  });
}

// -------------------------------------------------------------------- boot
async function init() {
  info = await appApi.appInfo();
  document.body.classList.add(`platform-${info.platform || 'win32'}`);
  els.version.textContent = `v${info.version}`;
  els.updCurrent.textContent = info.version;
  if (els.eqPreset) els.eqPreset.value = state.eqPreset || 'auto';

  const settings = await appApi.loadSettings();
  state.tracks = (Array.isArray(settings.playlist) ? settings.playlist : [])
    .filter((track) => track && typeof track.path === 'string' && typeof track.url === 'string');
  state.index = Number.isInteger(settings.index) && settings.index >= 0
    && settings.index < state.tracks.length ? settings.index : (state.tracks.length ? 0 : -1);
  // Rádios/streams não devem abrir conexão ao iniciar o app sem o usuário pedir.
  if (state.index >= 0 && isRemoteTrack(state.tracks[state.index])) state.index = -1;
  state.volume = typeof settings.volume === 'number' ? settings.volume : 0.8;
  state.muted = Boolean(settings.muted);
  state.shuffle = Boolean(settings.shuffle);
  state.repeat = ['off', 'all', 'one'].includes(settings.repeat) ? settings.repeat : 'off';
  state.theme = settings.theme === 'light' ? 'light' : 'dark';
  state.themeMode = ['dark', 'light', 'system'].includes(settings.themeMode)
    ? settings.themeMode
    : state.theme;
  state.sortBy = ['title', 'album', 'duration'].includes(settings.sortBy) ? settings.sortBy : '';
  state.sortDir = settings.sortDir === -1 ? -1 : 1;
  state.eqPreset = typeof settings.eqPreset === 'string' ? settings.eqPreset : 'auto';
  state.eqCustom = Array.isArray(settings.eqCustom) && settings.eqCustom.length === 8
    ? settings.eqCustom.map((value) => Math.max(-12, Math.min(12, Number(value) || 0)))
    : [0, 0, 0, 0, 0, 0, 0, 0];
  state.eqByGenre = settings.eqByGenre && typeof settings.eqByGenre === 'object'
    && !Array.isArray(settings.eqByGenre) ? settings.eqByGenre : {};
  state.accent = typeof settings.accent === 'string' ? settings.accent : 'lumen';
  state.blur = settings.blur !== false;
  state.fade = settings.fade !== false;
  state.speed = PLAYBACK_SPEEDS.includes(Number(settings.speed)) ? Number(settings.speed) : 1;
  state.history = Array.isArray(settings.history)
    ? settings.history.filter((track) => track && typeof track.url === 'string').slice(0, 100)
    : [];
  state.positions = {};
  if (settings.positions && typeof settings.positions === 'object' && !Array.isArray(settings.positions)) {
    for (const [key, value] of Object.entries(settings.positions)) {
      if (value && typeof value.t === 'number' && value.t > 0) {
        state.positions[key] = { t: value.t, at: Number(value.at) || 0 };
      }
    }
  }
  state.favorites = new Set(
    Array.isArray(settings.favorites)
      ? settings.favorites.filter((key) => typeof key === 'string') : [],
  );
  state.radioFavorites = new Set(
    Array.isArray(settings.radioFavorites)
      ? settings.radioFavorites.filter((id) => typeof id === 'string') : [],
  );
  state.playlists = Array.isArray(settings.playlists)
    ? settings.playlists.filter((playlist) => playlist
      && typeof playlist.id === 'string'
      && typeof playlist.name === 'string'
      && Array.isArray(playlist.tracks))
    : [];

  await applyThemeMode(state.themeMode, { persist: false });
  applyBlur(state.blur, { persist: false });
  buildAccentPicker();
  applyAccent(state.accent, { persist: false });
  applyVolume(state.volume, { mute: state.muted });
  applySpeed(state.speed, { persist: false });
  syncShuffle();
  syncRepeat();

  if (state.index >= 0) {
    const track = state.tracks[state.index];
    audio.src = track.url;
    loadCover(track);
  }

  bindEvents();
  setupMediaSession();
  buildEqSliders();
  if (els.eqPreset) {
    els.eqPreset.addEventListener('change', () => {
      state.eqPreset = els.eqPreset.value || 'auto';
      syncEqualizer();
      persistSoon();
    });
  }
  setView('library');
  setLibFilter('all');
  syncSortButtons();
  renderPlaylists();
  renderAll();
  syncEqualizer();

  if (appApi.onUpdateEvent) appApi.onUpdateEvent(applyUpdateState);
  if (appApi.onSystemThemeChanged) {
    appApi.onSystemThemeChanged((theme) => {
      if (state.themeMode === 'system') applyTheme(theme, { persist: false });
    });
  }
  if (appApi.onOpenPaths) {
    appApi.onOpenPaths((paths) => {
      if (bootReady) addPaths(paths);
      else pendingOpenPaths.push(...(paths || []));
    });
  }
  applyUpdateState(await appApi.updateState());
  bootReady = true;
  window.__lumenReady = true;
  if (pendingOpenPaths.length) addPaths(pendingOpenPaths.splice(0));
}

init().catch((error) => {
  showToast('Erro ao iniciar a interface.');
  console.error(error);
});
