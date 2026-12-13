import fs from 'node:fs';

/* 1. Таблица состояний: формулировки */
const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!a.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  a = a.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

rep(`    if (q.reduce > 0) list.push('получаемый урон минус ' + q.reduce);`,
  `    if (q.reduce > 0) list.push('получаемый урон уменьшен на ' + q.reduce);`,
  'формулировка снижения урона');

rep(`    if (q.forceAttack !== null && q.forceAttack !== undefined) {
      var forced = q.forceAttack >= 0 ? state.players[q.forceAttack].name : 'соседа';
      var notPart = (q.forceNot !== null && q.forceNot !== undefined)
        ? ', но не ' + state.players[q.forceNot].name
        : '';
      list.push('обязан атаковать ' + forced + notPart);
    }`,
  `    if (q.forceAttack !== null && q.forceAttack !== undefined) {
      var forced = q.forceAttack >= 0 ? state.players[q.forceAttack].name : 'соседа';
      var notPart = (q.forceNot !== null && q.forceNot !== undefined)
        ? ', но не ' + state.players[q.forceNot].name
        : '';
      var tauntPart = q.tauntDamage > 0 ? ', получит ' + q.tauntDamage + ' ' + damageWord(q.tauntDamage) + ' за удар' : '';
      list.push('обязан атаковать ' + forced + notPart + tauntPart);
    }`,
  'рёв в таблице состояний');

fs.writeFileSync(ap, a, 'utf8');
console.log('правок: ' + n);

/* 2. Описание способности */
const cp = 'game-lab/arena/cards.js';
let c = fs.readFileSync(cp, 'utf8').replace(/\r\n/g, '\n');

const oldDesc = "desc: 'цель на своём ходу обязана ударить Грога на единицу меньше и получает четыре урона'";
const newDesc = "desc: 'цель обязана ударить Грога и во время своего удара получает четыре урона'";

if (!c.includes(oldDesc)) throw new Error('не найдено описание рёва');
c = c.replace(oldDesc, newDesc);
fs.writeFileSync(cp, c, 'utf8');
console.log('описание рёва обновлено');
