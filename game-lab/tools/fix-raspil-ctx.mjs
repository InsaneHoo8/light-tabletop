import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = "        var forcedDiscard = opts && opts.discardIndex !== undefined ? opts.discardIndex : null;";
const neu = "        var forcedDiscard = ctx && ctx.discardIndex !== undefined ? ctx.discardIndex : null;";

if (!s.includes(old)) throw new Error('не найдена строка с opts');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('движок: индекс сброса берётся из ctx');
