import fs from 'node:fs';

const p = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const anchor = "    [/^(.+) восстанавливает (\\d+), теперь (\\d+)\\.$/, '$1 restores $2, now at $3.'],";

if (!s.includes(anchor)) throw new Error('не найдено правило лечения');
if (s.includes('per target hit')) {
  console.log('уже есть');
} else {
  const neu = "    [/^(.+) восстанавливает (\\d+) за задетую цель\\.$/, '$1 restores $2 per target hit.'],\n" + anchor;
  s = s.replace(anchor, neu);
  fs.writeFileSync(p, s, 'utf8');
  console.log('добавлено правило лечения за цель');
}
