import fs from 'node:fs';

let p = 'game-lab/tools/gen-web-pages.mjs';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n').replace(/pages-nav\.js\?v=\d+/g, 'pages-nav.js?v=4');
fs.writeFileSync(p, s, 'utf8');

let h = fs.readFileSync('game-lab/web/index.html', 'utf8').replace(/\r\n/g, '\n');
h = h.replace(/pages-nav\.js\?v=[^"]*/g, 'pages-nav.js?v=4');
fs.writeFileSync('game-lab/web/index.html', h, 'utf8');
console.log('версия 4');
