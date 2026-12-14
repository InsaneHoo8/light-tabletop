import fs from 'node:fs';

const p = 'game-lab/arena/cards.js';
const s = fs.readFileSync(p, 'utf8');

const i = s.indexOf("art('bekdor'");
if (i < 0) throw new Error('не найден бэкдор');
console.log(JSON.stringify(s.slice(i, i + 260)));
