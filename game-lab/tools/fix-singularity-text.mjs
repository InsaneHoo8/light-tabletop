import fs from 'node:fs';

let n = 0;
function edit(file, old, neu, label) {
  let s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  fs.writeFileSync(file, s.replace(old, neu), 'utf8');
  n++;
  console.log('ok: ' + label);
}

/* описание карты */
edit('game-lab/arena/cards.js',
  "desc: 'восемь урона цели, по два всем остальным, два себе'",
  "desc: 'восемь урона цели, по два всем остальным, кроме цели, и два себе'",
  'описание сингулярности');

/* русский генератор описаний */
edit('game-lab/tools/desc-from-ops.mjs',
  "    if (who === 'others') return 'всем остальным';",
  "    if (who === 'others') return 'всем остальным';\n    if (who === 'othersNotTarget') return 'всем остальным, кроме цели';",
  'русское описание целей');

/* английский генератор описаний */
edit('game-lab/tools/en/desc-en.mjs',
  "  if (who === 'others') return 'everyone else';",
  "  if (who === 'others') return 'everyone else';\n  if (who === 'othersNotTarget') return 'everyone else except the target';",
  'английское описание целей');

/* английский текст описания сингулярности уже собирается из операций, отдельно не нужен */
console.log('правок: ' + n);
