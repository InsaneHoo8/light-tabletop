import fs from 'node:fs';

let n = 0;
function edit(file, old, neu, label) {
  let s = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  fs.writeFileSync(file, s.replace(old, neu), 'utf8');
  n++;
  console.log('ok: ' + label);
}

/* русский генератор: подпись целей и урон по ним */
edit('game-lab/tools/desc-from-ops.mjs',
  "  if (who === 'others') return 'всем остальным';",
  "  if (who === 'others') return 'всем остальным';\n  if (who === 'othersNotTarget') return 'всем остальным, кроме цели';",
  'русская подпись целей');

edit('game-lab/tools/desc-from-ops.mjs',
  "        if (w === 'others') return `наносит по ${NUM(n)} урона всем остальным`;",
  "        if (w === 'others') return `наносит по ${NUM(n)} урона всем остальным`;\n        if (w === 'othersNotTarget') return `наносит по ${NUM(n)} урона всем остальным, кроме цели`;",
  'русский урон по остальным');

/* английский генератор */
edit('game-lab/tools/en/desc-en.mjs',
  "  if (who === 'others') return 'everyone else';",
  "  if (who === 'others') return 'everyone else';\n  if (who === 'othersNotTarget') return 'everyone else except the target';",
  'английская подпись целей');

edit('game-lab/tools/en/desc-en.mjs',
  "      if (w === 'others') return `deals ${NUM(n)} damage to everyone else`;",
  "      if (w === 'others') return `deals ${NUM(n)} damage to everyone else`;\n      if (w === 'othersNotTarget') return `deals ${NUM(n)} damage to everyone else except the target`;",
  'английский урон по остальным');

console.log('правок: ' + n);
