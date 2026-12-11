import fs from 'node:fs';

const p = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const anchor = `    [/^(.+) смотрит верх колоды: (.+)\\.$/, '$1 looks at the top of the deck: $2.'],`;
if (!s.includes(anchor)) throw new Error('не найдено правило просмотра колоды');

if (s.includes('and takes')) {
  console.log('уже есть');
} else {
  const extra =
    `    [/^(.+) смотрит верх колоды и берёт (.+), остальные возвращаются в колоду\\.$/, '$1 looks at the top of the deck, takes $2, and puts the rest back.'],\n` +
    `    [/^(.+) берёт (.+), остальные карты возвращаются в колоду\\.$/, '$1 takes $2, and the rest go back into the deck.'],\n` +
    `    [/^(.+): колода пуста\\.$/, '$1: the deck is empty.'],\n`;

  s = s.replace(anchor, extra + anchor);
  fs.writeFileSync(p, s, 'utf8');
  console.log('добавлены правила сканера');
}
