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

/* 1. Запоминаем карту ещё на этапе выбора сброса */
rep(`      s.pendingDiscard = {
        actor: p.idx,
        target: needT ? picks.target : null,
        ops: def.ops,
        name: ab.name
      };`,
  `      s.pendingDiscard = {
        actor: p.idx,
        target: needT ? picks.target : null,
        ops: def.ops,
        name: ab.name,
        excludeId: ab.id
      };`,
  'pendingDiscard хранит id карты');

/* 2. После выбора сброса переносим исключение */
rep(`    applyOps(s, pdActor, pd.ops, { target: pd.target, discardIndex: pdIdx }, events);
  } else if (actionId === 'psyhoz') {`,
  `    applyOps(s, pdActor, pd.ops, { target: pd.target, discardIndex: pdIdx }, events);

    if (s.pendingAbility && !s.pendingAbility.excludeId) {
      s.pendingAbility.excludeId = pd.excludeId || null;
    }
  } else if (actionId === 'psyhoz') {`,
  'исключение после выбора сброса');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
