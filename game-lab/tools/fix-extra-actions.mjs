import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* 1. поле: действие, которое выдало дополнительные действия */
rep(`    extraActions: 0,`, `    extraActions: 0,
    grantedThisAction: false,`, 'поле grantedThisAction');

/* 2. выдача дополнительных действий */
rep(`        actor.extraActions += (op.n || 1);`, `        actor.extraActions += (op.n || 1);
        actor.grantedThisAction = true;`, 'пометка при выдаче');

/* 3. конец хода: карта, выдавшая действия, сама их не тратит */
rep(`  if (p.extraActions > 0) {
    p.extraActions--;
    return;
  }`, `  /* карта, которая выдала дополнительные действия, не тратит ни одно из них */
  if (p.grantedThisAction) {
    p.grantedThisAction = false;
    return;
  }

  if (p.extraActions > 0) {
    p.extraActions--;
    return;
  }`, 'расход дополнительных действий');

/* 4. сброс пометки на новом ходу */
rep(`    nextP.passiveUsed = {};`, `    nextP.passiveUsed = {};
    nextP.grantedThisAction = false;`, 'сброс пометки');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
