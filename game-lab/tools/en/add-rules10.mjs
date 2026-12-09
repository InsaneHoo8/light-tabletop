import fs from 'node:fs';

const p = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const anchor = `    [/^(.+) берёт артефактов: (\\d+)\\.$/, '$1 draws artifacts: $2.'],`;
if (!s.includes(anchor)) throw new Error('не найдено место вставки');

if (s.includes('no damage')) {
  console.log('уже есть');
} else {
  const extra = `    [/^(.+): артефактов (\\d+) из нужных (\\d+), урона нет\\.$/, '$1: has $2 of the $3 artifacts required, no damage.'],\n`;
  s = s.replace(anchor, extra + anchor);
  fs.writeFileSync(p, s, 'utf8');
  console.log('добавлено правило дедлайна');
}
