import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `          var candList = abilityCandidates(actor, pendingExclude);`;
const neu = `          var candList = abilityCandidates(actor, null);`;

if (!s.includes(old)) throw new Error('не найден вызов для бота');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('бот: кандидаты без исключения');
