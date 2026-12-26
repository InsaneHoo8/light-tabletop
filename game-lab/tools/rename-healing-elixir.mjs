import fs from 'node:fs';
let n = 0;
function patch(file, old, neu, label) {
  let s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  s = s.replace(old, neu);
  fs.writeFileSync(file, s, 'utf8');
  n++;
  console.log('ok: ' + label);
}
patch('game-lab/arena/cards.js',
  "art('eliksir', 'Эликсир Бездны', 'fantasy', 2",
  "art('eliksir', 'Лечебный эликсир', 'fantasy', 2",
  'русское название');
patch('game-lab/i18n/en-cards.js',
  "eliksir: 'Abyss Elixir',",
  "eliksir: 'Healing Elixir',",
  'английское название');
console.log('правок: ' + n);
