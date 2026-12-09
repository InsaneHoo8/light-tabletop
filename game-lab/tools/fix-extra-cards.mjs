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

rep(
  "art('neyrostim', 'Нейростимулятор', 'cyber', 2, 'два действия подряд', [{ t: 'extraAction', n: 1 }], { mentalCost: 2 })",
  "art('neyrostim', 'Нейростимулятор', 'cyber', 2, 'два действия после этого', [{ t: 'extraAction', n: 2 }], { mentalCost: 2 })",
  'нейростимулятор: два действия после'
);

rep(
  "{ t: 'dmg', who: 'self', n: 5, pierce: true }, { t: 'energy', who: 'self', n: 5 }, { t: 'extraAction', n: 2 }",
  "{ t: 'dmg', who: 'self', n: 5, pierce: true }, { t: 'energy', who: 'self', n: 5 }, { t: 'extraAction', n: 3 }",
  'алтарь: три действия после'
);

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
