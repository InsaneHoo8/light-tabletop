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

/* 1. Баф Хрома: только атака, способности и кибер-артефакты */
rep(`function applyOps(s, actor, ops, ctx, events) {
  /* прибавка к урону одна на всё действие: срабатывает на каждый урон, кроме своего */
  var actionBuff = actor.buff > 0 ? actor.buff : 0;
  var buffUsed = false;`,
  `function applyOps(s, actor, ops, ctx, events) {
  /* прибавка к урону одна на всё действие: срабатывает на каждый урон, кроме своего */
  var buffAllowed = !(actor.charId === 'hrom' && ctx && ctx.sourceKind === 'artifact' && ctx.sourceWorld !== 'cyber');
  var actionBuff = actor.buff > 0 && buffAllowed ? actor.buff : 0;
  var buffUsed = false;`,
  'баф Хрома');

rep(`    applyOps(s, p, art.ops, { target: needTA ? picks.target : null }, events);`,
  `    applyOps(s, p, art.ops, { target: needTA ? picks.target : null, sourceKind: 'artifact', sourceWorld: art.world }, events);`,
  'источник у артефакта');

/* 2. Закуска: pending знает, сколько карт выбрать */
rep(`        ops: def.ops,
        name: ab.name,
        excludeId: ab.id
      };`,
  `        ops: def.ops,
        name: ab.name,
        excludeId: ab.id,
        take: ab.chooseDiscardCount || 1,
        chosenIndices: []
      };`,
  'ожидание нескольких карт');

/* 3. Подмена трафика: выбор артефакта у цели */
rep(`    var discardForChoice = null;
    var discardListBot = null;`,
  `    if (ab.chooseTargetDiscard && s.humanIdx === p.idx && picks.target !== undefined && picks.target !== null) {
      var tgtPD = s.players[picks.target];
      if (tgtPD && tgtPD.hand.length > 1) {
        var pdAt = p.abilities.indexOf(ab);
        if (pdAt >= 0) {
          p.abilities.splice(pdAt, 1);
          pileAfterUse(s, p, ab);
        }
        s.pendingDiscard = {
          actor: p.idx,
          target: picks.target,
          ops: def.ops,
          name: ab.name,
          pickFrom: picks.target,
          excludeId: ab.id
        };
        if (ab.freeAction) s.freeActionPending = p.idx;
        s.events = events;
        return { ok: true, text: events.join(' ') + ' Выберите, какой артефакт сбросить у цели.' };
      }
    }

    var discardForChoice = null;
    var discardListBot = null;`,
  'подмена: выбор у цели');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
