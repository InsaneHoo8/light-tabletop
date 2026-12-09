import fs from 'node:fs';

const p = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const anchor = `    [/^(.+) берёт артефактов: (\\d+)\\.$/, '$1 draws artifacts: $2.'],`;
if (!s.includes(anchor)) throw new Error('не найдено правило взятия');

if (s.includes('and may still act')) {
  console.log('уже есть');
} else {
  const extra = `    [/^(.+) берёт артефактов: (\\d+) и может ещё действовать\\.$/, '$1 takes an artifact ($2) and may still act.'],\n`;
  s = s.replace(anchor, extra + anchor);
  fs.writeFileSync(p, s, 'utf8');
  console.log('добавлено правило взятия с продолжением хода');
}
