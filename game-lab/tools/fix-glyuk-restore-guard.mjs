import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = "  if (p.charId === 'glyuk' && !p.abilities.length && !p.passiveUsed.restore) {";
const neu = "  if (p.charId === 'glyuk' && !p.abilities.length && !p.passiveUsed.restore && (p.pool.length || p.oldDiscard.length)) {";

if (!s.includes(old)) throw new Error('не найдено условие Глюка');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('Глюк не пытается брать из пустоты');
