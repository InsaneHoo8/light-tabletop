import fs from 'node:fs';

/* 1. Русская сборка: обновлять метку версии в index.html */
const bp = 'game-lab/web/build.mjs';
let b = fs.readFileSync(bp, 'utf8').replace(/\r\n/g, '\n');

if (!b.includes('cache-stamp')) {
  const anchor = `fs.writeFileSync(OUT, parts.join('\\n'), 'utf8');`;

  const neu = `fs.writeFileSync(OUT, parts.join('\\n'), 'utf8');

/* cache-stamp: метка версии, чтобы браузер не держал старые файлы */
var stamp = Date.now().toString(36);
var indexFile = 'game-lab/web/index.html';
if (fs.existsSync(indexFile)) {
  var html = fs.readFileSync(indexFile, 'utf8');
  html = html.replace(/\\?v=[^"]*/g, '?v=' + stamp);
  fs.writeFileSync(indexFile, html, 'utf8');
}`;

  if (!b.includes(anchor)) throw new Error('не найдена запись бандла');
  b = b.replace(anchor, neu);
  fs.writeFileSync(bp, b, 'utf8');
  console.log('сборка: метка версии в index.html');
}

/* 2. Английская сборка: то же для index-en.html */
const ep = 'game-lab/tools/build-en.mjs';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');

if (!e.includes('cache-stamp-en')) {
  const anchor = `fs.writeFileSync(path.join(WEB, 'index-en.html'), htmlEn, 'utf8');`;

  const neu = `/* cache-stamp-en: метка версии для английской страницы */
var stampEn = Date.now().toString(36);
htmlEn = htmlEn.replace(/\\?v=[^"]*/g, '?v=' + stampEn);

fs.writeFileSync(path.join(WEB, 'index-en.html'), htmlEn, 'utf8');`;

  if (!e.includes(anchor)) throw new Error('не найдена запись английской страницы');
  e = e.replace(anchor, neu);
  fs.writeFileSync(ep, e, 'utf8');
  console.log('сборка: метка версии в index-en.html');
}
