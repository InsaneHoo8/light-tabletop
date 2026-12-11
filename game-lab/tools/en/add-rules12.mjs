import fs from 'node:fs';

const p = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const anchor = `    [/^(.+) смотрит верх колоды: колода пуста\\.$/, '$1 looks at the top of the deck: the deck is empty.'],`;
if (!s.includes(anchor)) throw new Error('не найдено правило пустой колоды');

if (s.includes('puts the rest back')) {
  console.log('правила уже есть');
} else {
  const extra =
    `    [/^(.+) смотрит верх колоды и берёт (.+), остальные возвращаются в колоду\\.$/, '$1 looks at the top of the deck, takes $2, and puts the rest back.'],\n` +
    `    [/^(.+) берёт (.+), остальные карты возвращаются в колоду\\.$/, '$1 takes $2, and the rest go back into the deck.'],\n`;

  s = s.replace(anchor, extra + anchor);
  fs.writeFileSync(p, s, 'utf8');
  console.log('добавлены правила сканера');
}
