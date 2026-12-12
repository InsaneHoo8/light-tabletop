import fs from 'node:fs';

/* 1. Движок: без точки в середине сообщения, чтобы перевод видел его целиком */
const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');

const old = `        beforePass + ' стало ' + p.mental + ' из ' + p.maxMental +
        '. Осталось дополнительных действий: ' + (p.extraActions - 1) + '.');`;
const neu = `        beforePass + ' стало ' + p.mental + ' из ' + p.maxMental +
        '; осталось дополнительных действий: ' + (p.extraActions - 1) + '.');`;

if (!e.includes(old)) throw new Error('не найдено сообщение пропуска');
e = e.replace(old, neu);
fs.writeFileSync(ep, e, 'utf8');
console.log('движок: сообщение одним предложением');

/* 2. Правило перевода под новую формулировку */
const pp = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(pp, 'utf8').replace(/\r\n/g, '\n');

const oldRule = `[/^(.+) тратит действие на пропуск и восстанавливает менталку: (\\d+) стало (\\d+) из (\\d+)\\. Осталось дополнительных действий: (\\d+)\\.$/,`;
const newRule = `[/^(.+) тратит действие на пропуск и восстанавливает менталку: (\\d+) стало (\\d+) из (\\d+); осталось дополнительных действий: (\\d+)\\.$/,`;

if (s.includes(oldRule)) {
  s = s.replace(oldRule, newRule);
  fs.writeFileSync(pp, s, 'utf8');
  console.log('правило обновлено');
} else {
  console.log('правило не найдено, проверяю вручную');
}
