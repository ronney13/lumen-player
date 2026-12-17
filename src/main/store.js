'use strict';

const fs = require('node:fs');
const path = require('node:path');

/**
 * Armazenamento simples em JSON, com escrita atômica e gravação adiada.
 */
function createStore(file) {
  let data = {};
  try {
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) data = parsed;
  } catch {
    /* primeira execução ou arquivo corrompido: começa vazio */
  }

  let timer = null;

  const store = {
    get(key, fallback) {
      return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : fallback;
    },
    set(key, value) {
      data[key] = value;
      store.saveSoon();
    },
    setMany(patch) {
      Object.assign(data, patch);
      store.saveSoon();
    },
    all() {
      return { ...data };
    },
    save() {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      try {
        fs.mkdirSync(path.dirname(file), { recursive: true });
        const tmp = `${file}.tmp`;
        fs.writeFileSync(tmp, JSON.stringify(data, null, 1), 'utf8');
        fs.renameSync(tmp, file);
      } catch {
        /* sem permissão/disco cheio: o player continua funcionando */
      }
    },
    saveSoon() {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        timer = null;
        store.save();
      }, 400);
    },
  };

  return store;
}

module.exports = { createStore };
