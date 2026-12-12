import fs from 'node:fs';

const p = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const anchor = `  rules: [`;
if (s.includes('spends an action on the pass')) {
  console.log('уже есть');
} else {
  const extra =
    `  rules: [
    [/^(.+) тратит действие на пропуск и восстанавливает менталку: (\\d+) стало (\\d+) из (\\d+)\\. Осталось дополнительных действий: (\\d+)\\.$/,
      '$1 spends an action on the pass and recovers mental: $2 to $3 of $4. Extra actions left: $5.'],
`;
  s = s.replace(anchor, extra);
  fs.writeFileSync(p, s, 'utf8');
  console.log('правило добавлено');
}
