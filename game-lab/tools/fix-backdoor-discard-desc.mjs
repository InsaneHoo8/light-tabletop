import fs from 'node:fs';

function patch(file, old, neu, label) {
  let s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  s = s.replace(old, neu);
  fs.writeFileSync(file, s, 'utf8');
  console.log('ok: ' + label);
}

patch('game-lab/arena/cards.js',
  "art('bekdor', 'Бэкдор', 'cyber', 2, 'возвращает до двух способностей из сброса в руку, но не выше лимита руки; не тратит ход'",
  "art('bekdor', 'Бэкдор', 'cyber', 2, 'возвращает до двух способностей из старого сброса в руку, но не выше лимита руки; не тратит ход'",
  'подробное описание Бэкдора');
patch('game-lab/arena/cards.js',
  '"Бэкдор": "не тратит ход; возвращает до 2 способностей из сброса"',
  '"Бэкдор": "не тратит ход; возвращает до 2 способностей из старого сброса"',
  'краткое описание Бэкдора');
patch('game-lab/tools/desc-from-ops.mjs',
  "return `возвращает ${NUM(n)} ${ABIL(n)} из сброса в руку`;",
  "return `возвращает ${NUM(n)} ${ABIL(n)} из старого сброса в руку`;",
  'RU генератор возврата способностей');
patch('game-lab/tools/en/desc-en.mjs',
  "return `returns ${NUM(n)} ${ABIL(n)} from the discard pile`;",
  "return `returns ${NUM(n)} ${ABIL(n)} from the old discard pile`;",
  'EN генератор возврата способностей');
