import fs from 'node:fs';

const p = 'game-lab/arena/cards.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* 1. Энергоячейка: 1 менталка вместо 2 */
rep("art('energocell', 'Энергоячейка', 'cyber', 2,", "art('energocell', 'Энергоячейка', 'cyber', 1,", 'энергоячейка дешевле');

/* 2. Ловушка: описание */
rep("desc: 'соседи получают по два урона и не могут бить вас'",
  "desc: 'соседи получают по два урона и до своего хода не могут наносить вам урон ни атакой, ни картами'",
  'описание ловушки');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
