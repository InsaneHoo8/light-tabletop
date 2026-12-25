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
  "desc: 'тратит действие; цель теряет две менталки; вы видите её артефакты и способности; вы получаете дополнительное действие, которое можно потратить только на направленное действие (атаку, способность или артефакт) по этой цели'",
  "desc: 'тратит действие; цель теряет две менталки; вы видите её артефакты и способности; вы получаете дополнительное действие в этот ход, которое можно потратить только на направленное действие (атаку, способность или артефакт) по этой цели'",
  'подробное описание скана');
patch('game-lab/arena/cards.js',
  '"Аналитический скан": "цель теряет 2 менталки; вы видите её руку; вы получаете дополнительное действие, которое можно потратить только на направленное действие по этой цели"',
  '"Аналитический скан": "цель теряет 2 менталки; вы видите её руку; вы получаете дополнительное действие в этот ход, которое можно потратить только на направленное действие по этой цели"',
  'краткое описание скана');
patch('game-lab/tools/gen-rules-doc.mjs',
  "add('- **Скан.** «Аналитический скан» даёт вам дополнительное действие, которое можно потратить только на направленное действие (атаку, способность или артефакт) по выбранной цели.');",
  "add('- **Скан.** «Аналитический скан» даёт вам дополнительное действие в этот ход, которое можно потратить только на направленное действие (атаку, способность или артефакт) по выбранной цели.');",
  'правило скана RU');
patch('game-lab/tools/en/rules-en.md',
  '- **Scan.** Analytical Scan gives you an extra action that can only be spent on a directed action (attack, ability, or artifact) against the chosen target.',
  '- **Scan.** Analytical Scan gives you an extra action this turn that can only be spent on a directed action (attack, ability, or artifact) against the chosen target.',
  'правило скана EN');
console.log('правок: ' + n);
