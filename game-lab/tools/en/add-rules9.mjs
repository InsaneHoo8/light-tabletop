import fs from 'node:fs';

const p = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const anchor = `    [/^(.+) пропускает ход\\.$/, '$1 skips a turn.'],`;
if (!s.includes(anchor)) throw new Error('не найдено правило пропуска');

if (s.includes('will skip the next turn')) {
  console.log('уже есть');
} else {
  const extra = `    [/^Пропуск хода: (.+) пропустит следующий ход\\.$/, 'Skip: $1 will miss the next turn.'],\n` +
    `    [/^Пропуск хода: цели нет\\.$/, 'Skip: no target.'],\n`;
  s = s.replace(anchor, extra + anchor);
  fs.writeFileSync(p, s, 'utf8');
  console.log('добавлено правило пропуска с именем');
}
