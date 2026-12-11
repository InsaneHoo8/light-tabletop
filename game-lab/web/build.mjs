/* Собирает браузерный бандл из модулей движка.
   cards.js, game-data.js и engine.js написаны под Node (require/module.exports),
   поэтому здесь они заворачиваются в крошечный загрузчик и склеиваются в один файл.
   Запуск: node game-lab/web/build.mjs
*/

import fs from 'node:fs';
import path from 'node:path';

const SRC = 'game-lab/arena';
const OUT = 'game-lab/web/bundle.js';

const modules = ['cards.js', 'game-data.js', 'engine.js'];
const parts = [];

parts.push('/* Собрано из game-lab/arena. Не править руками: пересобирается командой node game-lab/web/build.mjs */');
parts.push('(function () {');
parts.push('  var defined = {};');
parts.push('  var cache = {};');
parts.push('  function define(name, factory) { defined[name] = factory; }');
parts.push('  function require(name) {');
parts.push('    name = name.replace(/^\\.\\//, "");');
parts.push('    if (cache[name]) return cache[name].exports;');
parts.push('    if (!defined[name]) throw new Error("Нет модуля " + name);');
parts.push('    var module = { exports: {} };');
parts.push('    cache[name] = module;');
parts.push('    defined[name](module, module.exports);');
parts.push('    return module.exports;');
parts.push('  }');

for (const file of modules) {
  const full = path.join(SRC, file);
  const code = fs.readFileSync(full, 'utf8');
  parts.push('');
  parts.push('  /* ---------- ' + file + ' ---------- */');
  parts.push('  define("' + file + '", function (module, exports) {');
  parts.push(code);
  parts.push('  });');
}

parts.push('');
parts.push('  window.GameData = require("game-data.js");');
parts.push('  window.Engine = require("engine.js");');
parts.push('})();');

fs.writeFileSync(OUT, parts.join('\n'), 'utf8');

/* cache-stamp: метка версии, чтобы браузер не держал старые файлы */
var stamp = Date.now().toString(36);
var indexFile = 'game-lab/web/index.html';
if (fs.existsSync(indexFile)) {
  var html = fs.readFileSync(indexFile, 'utf8');
  html = html.replace(/\?v=[^"]*/g, '?v=' + stamp);
  fs.writeFileSync(indexFile, html, 'utf8');
}
const size = fs.statSync(OUT).size;
console.log('бандл собран: ' + OUT + ' — ' + Math.round(size / 1024) + ' КБ');
