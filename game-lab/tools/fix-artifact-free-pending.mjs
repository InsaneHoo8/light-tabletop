import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const old = `    if (art.freeAction) freeAction = true;
  } else if (actionId === 'trade') {`;
const neu = `    if (art.freeAction) freeAction = true;
    if (art.freeAction && (s.pendingDeck || s.pendingChoice || s.pendingDiscard || s.pendingAbility || s.pendingPsyhoz || s.pendingPyanaya)) s.freeActionPending = p.idx;
  } else if (actionId === 'trade') {`;
if (!s.includes(old)) throw new Error('не найден конец ветки артефакта');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('свободное действие артефакта с отложенным выбором сохраняется');
