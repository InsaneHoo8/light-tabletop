import fs from 'node:fs';

const p = 'game-lab/tools/en/rules-en.md';
let e = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function rep(old, neu, label) {
  if (!e.includes(old)) { console.log('ПРОПУСК: ' + label); return; }
  e = e.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

rep('Heil has a capacity of ten: he can stack two shield cards, and the second is added to the first. Lyusya and Omnis have a capacity of six, everyone else five.',
  'Heil has a capacity of ten: he can stack two shield cards, and the second is added to the first. Lyusya has a capacity of six, everyone else five.',
  'ёмкость щита');

if (!e.includes('below 1 point')) {
  rep("First the defender's reaction triggers. Then the shield absorbs the damage. Then the remainder is subtracted from health, taking damage reduction into account. Death occurs at zero health: an eliminated player no longer takes turns and cannot be targeted.",
    "First the defender's reaction triggers. Then the shield absorbs the damage. Then the remainder is subtracted from health, taking damage reduction into account. Death occurs at zero health: an eliminated player no longer takes turns and cannot be targeted.\n\nAny damage reduction cannot lower a hit below 1 point: cards and abilities that reduce damage can cut it down to 1 at most, never to zero.",
    'минимум 1 урона');
}

fs.writeFileSync(p, e, 'utf8');
console.log('правок: ' + n);
