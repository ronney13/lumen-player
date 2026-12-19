'use strict';

/* Atualiza versionCode/versionName do projeto Android a partir do package.json. */

const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
const [major = 0, minor = 0, patch = 0] = String(pkg.version)
  .split('-')[0]
  .split('.')
  .map((part) => parseInt(part, 10) || 0);
const code = major * 10000 + minor * 100 + patch;

const gradlePath = path.join(root, 'mobile', 'android', 'app', 'build.gradle');
let gradle = fs.readFileSync(gradlePath, 'utf8');
gradle = gradle
  .replace(/versionCode \d+/, `versionCode ${code}`)
  .replace(/versionName "[^"]*"/, `versionName "${pkg.version}"`);
fs.writeFileSync(gradlePath, gradle);
console.log(`Android: versionCode ${code}, versionName ${pkg.version}`);
