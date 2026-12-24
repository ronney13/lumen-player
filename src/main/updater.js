'use strict';

const { app, net, shell } = require('electron');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFile, spawn } = require('node:child_process');

const USER_AGENT = 'LumenPlayer-Updater';

// Endereço padrão do manifesto de atualização. Pode ser configurado no app
// (menu de atualizações) ou pela variável de ambiente LUMEN_UPDATE_URL.
const DEFAULT_UPDATE_URL = 'https://github.com/ronney13/lumen-player/releases/latest/download/update.json';

const AUDIO_EXTENSIONS = [
  'mp3', 'm4a', 'm4b', 'aac', 'wav', 'flac', 'ogg', 'oga', 'opus',
  'webm', 'weba', 'wma', 'aif', 'aiff', 'alac', 'ape', 'wv', 'mpc',
];

// --------------------------------------------------------------- versões
function parseVersion(text) {
  return String(text || '')
    .trim()
    .replace(/^v/i, '')
    .split('-')[0]
    .split('.')
    .map((part) => parseInt(part, 10) || 0)
    .slice(0, 4);
}

function isNewer(remote, current) {
  const a = parseVersion(remote);
  const b = parseVersion(current);
  const length = Math.max(a.length, b.length);
  while (a.length < length) a.push(0);
  while (b.length < length) b.push(0);
  for (let i = 0; i < length; i += 1) {
    if (a[i] !== b[i]) return a[i] > b[i];
  }
  return false;
}

// ------------------------------------------------------------- manifesto
async function fetchManifest(url) {
  const response = await net.fetch(url, {
    headers: { 'User-Agent': USER_AGENT, 'Cache-Control': 'no-cache' },
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) throw new Error(`O servidor respondeu HTTP ${response.status}.`);
  try {
    return await response.json();
  } catch {
    throw new Error('O manifesto de atualização é inválido (JSON).');
  }
}

function parseManifest(data, baseUrl) {
  if (!data || typeof data !== 'object' || !String(data.version || '').trim()) {
    throw new Error('O manifesto de atualização não informa a versão.');
  }
  const installers = {};
  const raw = data.installers || {};
  for (const kind of ['exe', 'msi']) {
    let entry = raw[kind];
    if (!entry) continue;
    if (typeof entry === 'string') entry = { url: entry };
    if (!entry.url) continue;
    let resolved;
    try {
      resolved = new URL(String(entry.url), baseUrl);
    } catch {
      continue;
    }
    if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') continue;
    installers[kind] = {
      kind,
      url: resolved.href,
      sha256: String(entry.sha256 || '').toLowerCase(),
      size: Number(entry.size) || 0,
    };
  }
  if (Object.keys(installers).length === 0) {
    throw new Error('O manifesto não indica nenhum instalador.');
  }
  return {
    version: String(data.version).trim(),
    notes: String(data.notes || ''),
    published: String(data.published || ''),
    installers,
  };
}

// -------------------------------------------------------------- download
function downloadFile(installer, destDir, job, onProgress) {
  return new Promise((resolve, reject) => {
    fs.mkdirSync(destDir, { recursive: true });
    let urlName = '';
    try {
      urlName = decodeURIComponent(
        new URL(installer.url).pathname.split('/').pop() || '');
    } catch {
      urlName = '';
    }
    if (!/^[\w.-]+$/.test(urlName) || urlName === '.' || urlName === '..') {
      urlName = '';
    }
    const name = urlName || `LumenPlayer-Setup.${installer.kind}`;
    const target = path.join(destDir, name);
    const part = `${target}.part`;
    const hash = crypto.createHash('sha256');
    const out = fs.createWriteStream(part);
    let done = 0;
    let settled = false;

    const fail = (error) => {
      if (settled) return;
      settled = true;
      clearTimeout(stallTimer);
      out.destroy();
      try {
        fs.rmSync(part, { force: true });
      } catch {
        /* ignora */
      }
      reject(error);
    };

    const request = net.request({ url: installer.url, redirect: 'follow' });
    job.request = request;
    request.setHeader('User-Agent', USER_AGENT);

    let stallTimer = null;
    const armStall = () => {
      clearTimeout(stallTimer);
      stallTimer = setTimeout(() => {
        try {
          request.abort();
        } catch {
          /* ignora */
        }
        fail(new Error('O download demorou demais (conexão parada).'));
      }, 45000);
    };
    armStall();

    request.on('response', (response) => {
      if (response.statusCode !== 200) {
        fail(new Error(`O servidor respondeu HTTP ${response.statusCode}.`));
        try {
          request.abort();
        } catch {
          /* ignora */
        }
        return;
      }
      const total = installer.size || Number(response.headers['content-length']) || 0;
      out.on('drain', () => {
        if (!job.aborted) response.resume();
      });
      response.on('data', (chunk) => {
        if (job.aborted) return;
        armStall();
        if (!out.write(chunk)) response.pause();
        hash.update(chunk);
        done += chunk.length;
        onProgress(done, total);
      });
      response.on('end', () => {
        clearTimeout(stallTimer);
        out.end(() => {
          if (settled) return;
          if (job.aborted) {
            fail(new Error('Download cancelado.'));
            return;
          }
          const digest = hash.digest('hex');
          if (digest !== installer.sha256) {
            fail(new Error(
              'O instalador baixado está corrompido (SHA-256 não confere).'));
            return;
          }
          try {
            fs.renameSync(part, target);
          } catch (error) {
            fail(error);
            return;
          }
          settled = true;
          resolve(target);
        });
      });
      response.on('error', fail);
    });
    request.on('error', (error) => {
      fail(job.aborted ? new Error('Download cancelado.') : error);
    });
    request.end();
  });
}

// ------------------------------------------------------- detectar/e instalar
function detectInstallerKind() {
  return new Promise((resolve) => {
    const exeDir = path.dirname(process.execPath);
    if (fs.existsSync(path.join(exeDir, 'unins000.exe'))) {
      resolve('exe');
      return;
    }
    const script = [
      "$paths = @('HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*',",
      "'HKLM:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*',",
      "'HKLM:\\Software\\WOW6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*');",
      '$p = Get-ItemProperty $paths -ErrorAction SilentlyContinue |',
      " Where-Object { $_.DisplayName -like '*Lumen Player*' };",
      "if ($p | Where-Object { $_.WindowsInstaller -eq 1 }) { 'msi' }",
      "elseif ($p) { 'exe' } else { '' }",
    ].join(' ');
    execFile(
      'powershell.exe',
      ['-NoProfile', '-NonInteractive', '-Command', script],
      { windowsHide: true, timeout: 20000 },
      (error, stdout) => {
        const kind = String(stdout || '').trim();
        resolve(kind === 'msi' || kind === 'exe' ? kind : null);
      },
    );
  });
}

function launchInstaller(file, kind) {
  const appExe = process.execPath;
  const lines = ['@echo off', 'chcp 65001 >nul', 'timeout /t 3 /nobreak >nul'];
  if (kind === 'msi') {
    lines.push(`start "" /wait msiexec.exe /i "${file}" /qn /norestart`);
  } else {
    lines.push(
      `start "" /wait "${file}" /VERYSILENT /SUPPRESSMSGBOXES /NORESTART /CLOSEAPPLICATIONS`);
  }
  if (appExe && fs.existsSync(appExe)) {
    lines.push('timeout /t 2 /nobreak >nul', `start "" "${appExe}"`);
  }
  lines.push('del "%~f0"');
  const script = path.join(os.tmpdir(), `lumen_update_${process.pid}.cmd`);
  fs.writeFileSync(script, `${lines.join('\r\n')}\r\n`, 'utf8');
  const child = spawn('cmd.exe', ['/c', script], {
    detached: true,
    stdio: 'ignore',
    windowsHide: true,
  });
  child.unref();
}

// ---------------------------------------------------------------- serviço
function createUpdater({ currentVersion, userDataDir, getUpdateUrl, send }) {
  const state = {
    status: 'idle', // idle | no-url | checking | up-to-date | available |
    info: null,     // downloading | ready | installing | error
    progress: 0,
    done: 0,
    total: 0,
    downloaded: null,
    error: null,
  };
  let downloadJob = null;
  let lastProgressAt = 0;

  function snapshot() {
    return { ...state, currentVersion };
  }

  function emit(patch) {
    Object.assign(state, patch);
    send(snapshot());
  }

  function getUrl() {
    return String(
      getUpdateUrl() || process.env.LUMEN_UPDATE_URL || DEFAULT_UPDATE_URL,
    ).trim();
  }

  async function check(urlOverride) {
    // O manifesto publica instaladores Windows; em Linux/macOS o update é manual.
    if (process.platform !== 'win32') {
      emit({ status: 'unsupported', info: null, error: null });
      return snapshot();
    }
    const url = String(urlOverride || getUrl()).trim();
    if (!url) {
      emit({ status: 'no-url', info: null, error: null });
      return snapshot();
    }
    emit({ status: 'checking', error: null });
    try {
      const info = parseManifest(await fetchManifest(url), url);
      if (isNewer(info.version, currentVersion)) {
        emit({ status: 'available', info, error: null });
      } else {
        emit({ status: 'up-to-date', info: null, error: null });
      }
    } catch (error) {
      emit({ status: 'error', info: null, error: String(error.message || error) });
    }
    return snapshot();
  }

  async function download() {
    if (process.platform !== 'win32' || downloadJob || !state.info) return snapshot();
    const kind = await detectInstallerKind();
    const installer = state.info.installers[kind]
      || state.info.installers.exe
      || state.info.installers.msi;
    if (!installer) {
      emit({ status: 'error', error: 'Nenhum instalador disponível.' });
      return snapshot();
    }
    if (!installer.sha256) {
      emit({
        status: 'error',
        error: 'O manifesto não informa o SHA-256 do instalador; '
          + 'por segurança o download automático foi recusado.',
      });
      return snapshot();
    }

    const job = { aborted: false, request: null };
    downloadJob = job;
    lastProgressAt = 0;
    emit({
      status: 'downloading', progress: 0, done: 0,
      total: installer.size || 0, error: null,
    });
    try {
      const file = await downloadFile(
        installer,
        path.join(userDataDir, 'updates'),
        job,
        (done, total) => {
          const now = Date.now();
          if (now - lastProgressAt < 120 && done !== total) return;
          lastProgressAt = now;
          emit({ done, total, progress: total ? done / total : 0 });
        },
      );
      if (!job.aborted) emit({ status: 'ready', downloaded: file, progress: 1 });
    } catch (error) {
      if (!job.aborted) {
        emit({ status: 'error', error: String(error.message || error) });
      }
    } finally {
      downloadJob = null;
    }
    return snapshot();
  }

  function cancelDownload() {
    if (!downloadJob) return snapshot();
    downloadJob.aborted = true;
    try {
      if (downloadJob.request) downloadJob.request.abort();
    } catch {
      /* ignora */
    }
    emit({ status: 'available', progress: 0, done: 0, total: 0 });
    return snapshot();
  }

  async function install() {
    if (process.platform !== 'win32') return snapshot();
    if (!state.downloaded || !fs.existsSync(state.downloaded)) {
      emit({ status: 'error', error: 'Instalador não encontrado no disco.' });
      return snapshot();
    }
    const kind = await detectInstallerKind();
    if (!kind) {
      // sem instalação registrada (portátil/desenvolvimento): mostra o arquivo
      shell.showItemInFolder(state.downloaded);
      return snapshot();
    }
    emit({ status: 'installing' });
    launchInstaller(state.downloaded, kind);
    setTimeout(() => app.quit(), 400);
    return snapshot();
  }

  return {
    check,
    download,
    cancelDownload,
    install,
    getUrl,
    get state() {
      return snapshot();
    },
  };
}

module.exports = {
  AUDIO_EXTENSIONS,
  DEFAULT_UPDATE_URL,
  createUpdater,
  isNewer,
  parseManifest,
  parseVersion,
};
