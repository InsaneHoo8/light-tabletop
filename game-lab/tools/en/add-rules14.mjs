import fs from 'node:fs';

const p = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const anchor = `  rules: [`;

if (!s.includes(anchor)) throw new Error('не найдено начало правил');

if (s.includes('boosts its damage')) {
  console.log('уже есть');
} else {
  const extra =
    `  rules: [
    /* частные случаи раньше общих */
    [/^Цель бьёт слабее на (\\d+)\\.$/, 'The target hits $1 weaker.'],
    [/^(.+) бьёт слабее на (\\d+)\\.$/, '$1 hits $2 weaker.'],
    [/^(.+) усиливает свой урон на (\\d+) на (\\d+) хода\\.$/, '$1 boosts its damage by $2 for $3 turn.'],
    [/^Партия окончена, все выбыли\\.$/, 'The game is over: everyone was eliminated.'],
`;

  s = s.replace(anchor, extra);
  fs.writeFileSync(p, s, 'utf8');
  console.log('добавлены частные правила');
}
