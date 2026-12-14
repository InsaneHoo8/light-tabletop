import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `      s.events = events;
      return { ok: true, text: events.join(' ') + ' Выберите артефакт для сброса.' };`;
const neu = `      if (ab.freeAction) s.freeActionPending = p.idx;

      s.events = events;
      return { ok: true, text: events.join(' ') + ' Выберите артефакт для сброса.' };`;

if (!s.includes(old)) throw new Error('не найдено раннее возвращение при выборе сброса');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('флаг ставится и при выборе сброса');
