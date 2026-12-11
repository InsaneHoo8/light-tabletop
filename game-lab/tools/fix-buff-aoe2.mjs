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

/* 1. прибавка на всё действие */
rep(`function applyOps(s, actor, ops, ctx, events) {
  for (var i = 0; i < ops.length; i++) {`,
  `function applyOps(s, actor, ops, ctx, events) {
  /* прибавка к урону одна на всё действие: срабатывает на каждый урон, кроме своего */
  var actionBuff = actor.buff > 0 ? actor.buff : 0;
  var buffUsed = false;

  function useBuff() {
    if (!actionBuff) return 0;
    buffUsed = true;
    return actionBuff;
  }

  for (var i = 0; i < ops.length; i++) {`,
  'прибавка на всё действие');

rep(`        var opBonus = 0;
        if (actor.buff > 0 && op.who !== 'self') {
          opBonus = actor.buff;
          actor.buff = 0;
          events.push('Прибавка к урону: +' + opBonus + '.');
        }`,
  `        var opBonus = 0;
        if (actionBuff > 0 && op.who !== 'self') opBonus = useBuff();`,
  'общий урон с прибавкой');

for (const name of ['buffMissing', 'buffMental', 'buffDiff', 'buffArtBonus', 'buffArt', 'buffBreaker']) {
  const oldLine = `var ${name} = takeBuff(actor, events);`;
  if (s.includes(oldLine)) {
    s = s.replace(oldLine, `var ${name} = useBuff();`);
    n++;
    console.log('ok: ' + name);
  }
}

/* 2. в конце действия обнуляем прибавку и сообщаем один раз */
rep(`      default:
        break;
    }
  }
}

function resolveTargets(s, actor, op, ctx) {`,
  `      default:
        break;
    }
  }

  if (buffUsed) {
    events.push('Прибавка к урону: +' + actionBuff + '.');
    actor.buff = 0;
  }
}

function resolveTargets(s, actor, op, ctx) {`,
  'сброс прибавки в конце');

/* 3. «все остальные» без выбранной цели */
rep(`  if (who === 'neighbors') return neighbors(s, actor.idx);`,
  `  if (who === 'othersNotTarget') {
    var rest = [];
    for (var j = 0; j < s.players.length; j++) {
      if (j === actor.idx || !s.players[j].alive) continue;
      if (ctx.target !== null && ctx.target !== undefined && j === ctx.target) continue;
      rest.push(j);
    }
    return rest;
  }

  if (who === 'neighbors') return neighbors(s, actor.idx);`,
  'цели «все, кроме выбранной»');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
