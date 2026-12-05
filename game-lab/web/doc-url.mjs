import fs from 'node:fs';

const p = 'README.md';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = 'Открыть `game-lab/web/index.html` двойным щелчком — этого достаточно, сборка не нужна: `bundle.js` уже собран из движка.';
const neu = '**Играть онлайн:** https://insanehoo8.github.io/light-tabletop/\n\nЛокально: открыть `game-lab/web/index.html` двойным щелчком — этого достаточно, сборка не нужна: `bundle.js` уже собран из движка.';

if (!s.includes(old)) throw new Error('не найдена строка про локальный запуск');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('README: добавлен адрес игры');
