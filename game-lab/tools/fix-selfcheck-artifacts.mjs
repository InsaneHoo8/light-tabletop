import fs from 'node:fs';

const p = 'game-lab/arena/tools/self-check.mjs';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = "check('всем раздали по артефакту', s.players.every((x) => x.hand.length === 1), '');";
const neu = "check('все начинают без артефактов', s.players.every((x) => x.hand.length === 0), '');";

if (!s.includes(old)) throw new Error('не найдена проверка артефактов');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('самопроверка обновлена под новые правила');
