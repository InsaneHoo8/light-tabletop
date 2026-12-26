import fs from 'node:fs';

let n = 0;
function patch(file, old, neu, label) {
  let s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label + ' (' + file + ')');
  s = s.replace(old, neu);
  fs.writeFileSync(file, s, 'utf8');
  n++;
  console.log('ok: ' + label);
}

/* карта */
patch('game-lab/arena/cards.js',
  "{ id: 'virus', name: 'Вирусная инъекция'",
  "{ id: 'virus', name: 'Цифровое заражение'",
  'название способности');
patch('game-lab/arena/cards.js',
  '"Вирусная инъекция": "не тратит действие; запрещает цели артефакты и способности до вашего следующего хода"',
  '"Цифровое заражение": "не тратит действие; запрещает цели артефакты и способности до вашего следующего хода"',
  'краткое описание под новым названием');

/* английское название */
patch('game-lab/i18n/en-cards.js',
  "virus: 'Virus Injection',",
  "virus: 'Digital Infection',",
  'английское название');
console.log('правок: ' + n);
