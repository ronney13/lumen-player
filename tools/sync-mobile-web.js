'use strict';

/*
 * Prepara a pasta mobile/www para o Capacitor:
 * copia a interface do Electron (src/renderer), injeta a ponte mobile
 * e deixa o index.html pronto para rodar no celular.
 */

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const source = path.join(root, 'src', 'renderer');
const target = path.join(root, 'mobile', 'www');

fs.mkdirSync(target, { recursive: true });
for (const file of ['index.html', 'styles.css', 'app.js']) {
  fs.copyFileSync(path.join(source, file), path.join(target, file));
}
const version = JSON.parse(
  fs.readFileSync(path.join(root, 'package.json'), 'utf8'),
).version;
const bridge = fs.readFileSync(
  path.join(root, 'mobile', 'bridge', 'mobile-bridge.js'), 'utf8',
).replaceAll('__LUMEN_VERSION__', version);
fs.writeFileSync(path.join(target, 'mobile-bridge.js'), bridge);

const indexPath = path.join(target, 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');
if (!html.includes('mobile-bridge.js')) {
  html = html.replace(
    '<script src="app.js"></script>',
    '<script src="mobile-bridge.js"></script>\n  <script src="app.js"></script>',
  );
  fs.writeFileSync(indexPath, html);
}
console.log(`OK: ${target}`);
