import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const old = `    if (ab.choosePuppet && s.humanIdx === p.idx) {`;
const neu = `    if (ab.choosePuppet && s.humanIdx === p.idx && (def.ops || []).some(function (o) { return o.t === 'puppet'; })) {`;
if (!s.includes(old)) throw new Error('не найдена проверка choosePuppet');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('выбор жертвы требуется только для варианта с подчинением');
