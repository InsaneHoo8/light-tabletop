import fs from 'node:fs';

/* 1. русские правила: решение при пропуске */
const gp = 'game-lab/tools/gen-core-docs.mjs';
let g = fs.readFileSync(gp, 'utf8').replace(/\r\n/g, '\n');

const oldBullet = "add('- **Пропуск хода.** Цель теряет свой следующий ход.');";
const newBullet = "add('- **Пропуск хода.** Цель теряет свой следующий ход. Если у цели есть карта, снимающая пропуск (например, Свиток очищения или Превозмогание боли), она может сыграть её в начале своего хода и не пропускать.');";

if (g.includes(oldBullet)) {
  g = g.replace(oldBullet, newBullet);
  fs.writeFileSync(gp, g, 'utf8');
  console.log('правила: пропуск и карта против него');
} else {
  console.log('правила: строка про пропуск не найдена');
}

/* 2. английские правила */
const ep = 'game-lab/tools/en/rules-en.md';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');

const oldEn = '- **Skip.** The target loses their next turn.';
const newEn = '- **Skip.** The target loses their next turn. If the target holds a card that removes a skip (for example Scroll of Cleansing or Overcoming Pain), they may play it at the start of their turn and act normally.';

if (e.includes(oldEn)) {
  e = e.replace(oldEn, newEn);
  fs.writeFileSync(ep, e, 'utf8');
  console.log('английские правила: пропуск и карта против него');
} else {
  console.log('английские правила: строка не найдена');
}
