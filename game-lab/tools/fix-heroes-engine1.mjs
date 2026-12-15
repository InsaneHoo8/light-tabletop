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

/* ---------- 1. Овердрайв: бонус к урону только для атаки, способностей и кибер-артефактов ---------- */
rep(`      case 'dmg':
        /* прибавка к урону работает от любого источника: атака, способность, артефакт */
        var opBonus = 0;`,
  `      case 'dmg':
        /* прибавка к урону: атака, способности и артефакты своего мира */
        var opBonus = 0;`,
  'комментарий к прибавке урона');

/* ---------- 2. Баф в applyOps ---------- */
rep(`function applyOps(s, actor, ops, ctx, events) {
  /* прибавка к урону одна на всё действие: срабатывает на каждый урон, кроме своего */
  var actionBuff = actor.buff > 0 ? actor.buff : 0;
  var buffUsed = false;`,
  `function applyOps(s, actor, ops, ctx, events) {
  /* прибавка к урону одна на всё действие: срабатывает на каждый урон, кроме своего */
  var buffAllowed = !(actor.charId === 'hrom' && ctx && ctx.sourceKind === 'artifact' && ctx.sourceWorld !== 'cyber');
  var actionBuff = actor.buff > 0 && buffAllowed ? actor.buff : 0;
  var buffUsed = false;`,
  'баф Хрома и артефакты');

/* ---------- 3. Применение артефакта: передаем источник ---------- */
rep(`    applyOps(s, p, art.ops, { target: needTA ? picks.target : null }, events);`,
  `    applyOps(s, p, art.ops, { target: needTA ? picks.target : null, sourceKind: 'artifact', sourceWorld: art.world }, events);`,
  'источник у артефакта');

/* ---------- 4. Подмена трафика: выбор артефакта у цели ---------- */
rep(`    var discardForChoice = null;
    if (ab.chooseDiscard && p.hand.length > 1) {`,
  `    /* Подмена трафика: человек выбирает, какой артефакт цели сбросить */
    if (ab.chooseTargetDiscard && s.humanIdx === p.idx && picks.target !== undefined && picks.target !== null) {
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
    if (ab.chooseDiscard && p.hand.length > 1) {`,
  'подмена: выбор у цели');

/* ---------- 5. Закуска: обязательный выбор двух своих артефактов ---------- */
rep(`    if (ab.chooseDiscard && s.humanIdx === p.idx && p.hand.length > 1) {`,
  `    if (ab.requireArtifacts && p.hand.length < ab.requireArtifacts) {
      return { ok: false, text: 'Нужно минимум ' + ab.requireArtifacts + ' артефакта в руке.' };
    }

    if (ab.chooseDiscard && s.humanIdx === p.idx && p.hand.length > 1) {`,
  'закуска: проверка наличия артефактов');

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
  'закуска: ожидание двух карт');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
