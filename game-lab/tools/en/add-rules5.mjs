import fs from 'node:fs';

const p = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const anchor = `    [/^(.+) играет реакцию «(.+)»\\.$/, '$1 plays the reaction "$2".'],`;
if (!s.includes(anchor)) throw new Error('не найдено правило реакции');

if (s.includes('does not skip the turn')) {
  console.log('уже есть');
} else {
  const extra =
    `    [/^(.+) играет (.+) и не пропускает ход\\.$/, '$1 plays $2 and does not skip the turn.'],\n` +
    `    [/^(.+): ход под пропуском, есть карта против пропуска\\.$/, '$1: turn under a skip, and there is a card against it.'],\n`;

  s = s.replace(anchor, extra + anchor);
  fs.writeFileSync(p, s, 'utf8');
  console.log('добавлены правила о пропуске');
}
