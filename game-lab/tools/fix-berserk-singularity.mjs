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

/* зелье берсерка: плюс 2 к урону */
rep("art('berserk', 'Зелье берсерка', 'fantasy', 2, 'на следующем ходу плюс три к урону', [{ t: 'buff', n: 3 }])",
  "art('berserk', 'Зелье берсерка', 'fantasy', 2, 'на следующем ходу плюс 2 к урону', [{ t: 'buff', n: 2 }])",
  'зелье берсерка: +2');

/* сингулярность: 7 урона цели */
rep("{ t: 'dmg', who: 'target', n: 8 }, { t: 'dmg', who: 'othersNotTarget', n: 2 }",
  "{ t: 'dmg', who: 'target', n: 7 }, { t: 'dmg', who: 'othersNotTarget', n: 2 }",
  'сингулярность: 7 урона');

rep("desc: 'восемь урона цели, по два всем остальным, кроме цели, и два себе'",
  "desc: 'семь урона цели, по два всем остальным, кроме цели, и два себе'",
  'описание сингулярности');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
