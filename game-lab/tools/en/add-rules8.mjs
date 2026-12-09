import fs from 'node:fs';

const p = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const anchor = `    [/^(.+) пропускает ход\\.$/, '$1 skips a turn.'],`;
if (!s.includes(anchor)) throw new Error('не найдено правило пропуска');

if (s.includes('recovers mental')) {
  console.log('уже есть');
} else {
  const extra =
    `    [/^(.+) пропускает ход и восстанавливает менталку: (\\d+) стало (\\d+) из (\\d+)\\.$/, '$1 skips the turn and recovers mental: $2 to $3 of $4.'],\n` +
    `    [/^Щит разрушен: все теряют по (\\d+) энергии\\.$/, 'Shield broken: everyone loses $1 energy.'],\n` +
    `    [/^Щит разрушен: (.+) теряет (\\d+) энергии\\.$/, 'Shield broken: $1 loses $2 energy.'],\n`;

  s = s.replace(anchor, extra + anchor);
  fs.writeFileSync(p, s, 'utf8');
  console.log('добавлены правила пропуска с менталкой и разрушения щита');
}
