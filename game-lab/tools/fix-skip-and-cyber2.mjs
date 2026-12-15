import fs from 'node:fs';

const p = 'game-lab/arena/cards.js';
let c = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!c.includes(old)) { console.log('пропуск: ' + label); return; }
  c = c.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

rep("desc: 'пропуск хода; если у цели больше здоровья, она получает разницу до восьми', ops: [{ t: 'skip', who: 'target' }, { t: 'dmgDiff', who: 'target', max: 8 }] }",
  "freeAction: true, desc: 'не расходует действие; пропуск хода; если у цели больше здоровья, она получает разницу до восьми', ops: [{ t: 'skip', who: 'target' }, { t: 'dmgDiff', who: 'target', max: 8 }] }",
  'принуждение к миру');

rep("{ id: 'peregruzka', name: 'Перегрузка систем', cost: 2, target: true, desc: 'цель пропускает свой следующий ход', ops: [{ t: 'skip', who: 'target' }] }",
  "{ id: 'peregruzka', name: 'Перегрузка систем', cost: 2, target: true, freeAction: true, desc: 'не расходует действие; цель пропускает свой следующий ход', ops: [{ t: 'skip', who: 'target' }] }",
  'перегрузка систем');

rep("{ id: 'boli', name: 'Иллюзия боли', cost: 3, target: true, desc: 'пропуск хода и три урона', ops: [{ t: 'skip', who: 'target' }, { t: 'dmg', who: 'target', n: 3 }] }",
  "{ id: 'boli', name: 'Иллюзия боли', cost: 3, target: true, freeAction: true, desc: 'не расходует действие; пропуск хода и три урона', ops: [{ t: 'skip', who: 'target' }, { t: 'dmg', who: 'target', n: 3 }] }",
  'иллюзия боли');

rep("art('roy', 'Рой дронов', 'cyber', 3, 'два урона всем остальным', [{ t: 'dmg', who: 'others', n: 2 }])",
  "art('roy', 'Рой дронов', 'cyber', 3, 'три урона всем остальным', [{ t: 'dmg', who: 'others', n: 3 }])",
  'рой дронов');

rep("art('zamorozka', 'Протокол «Заморозка»', 'cyber', 2, 'цель пропускает ход', [{ t: 'skip', who: 'target' }], { target: true })",
  "art('zamorozka', 'Протокол «Заморозка»', 'cyber', 2, 'не тратит ход; цель пропускает ход', [{ t: 'skip', who: 'target' }], { target: true, freeAction: true })",
  'заморозка');

rep("art('glushilka', 'Глушилка связи', 'cyber', 2, 'цель не может применять способности', [{ t: 'noAbilities', who: 'target' }], { target: true })",
  "art('glushilka', 'Глушилка связи', 'cyber', 2, 'не тратит ход; цель не может применять способности', [{ t: 'noAbilities', who: 'target' }], { target: true, freeAction: true })",
  'глушилка');

rep("art('neyrostim', 'Нейростимулятор', 'cyber', 2, 'два действия после этого', [{ t: 'extraAction', n: 2 }], { mentalCost: 2 })",
  "art('neyrostim', 'Нейростимулятор', 'cyber', 2, 'даёт +2 действия на ход', [{ t: 'extraAction', n: 2 }], { mentalCost: 2 })",
  'нейростимулятор');

rep("art('sozvon', 'Бесконечный созвон', 'earth404', 2, 'пропуск хода и минус две энергии', [{ t: 'skip', who: 'target' }, { t: 'energy', who: 'target', n: -2 }], { target: true })",
  "art('sozvon', 'Бесконечный созвон', 'earth404', 2, 'не тратит ход; пропуск хода и минус две энергии', [{ t: 'skip', who: 'target' }, { t: 'energy', who: 'target', n: -2 }], { target: true, freeAction: true })",
  'бесконечный созвон');

fs.writeFileSync(p, c, 'utf8');
console.log('правок: ' + n);
