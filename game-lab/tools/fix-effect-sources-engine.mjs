import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) { console.log('ПРОПУСК: ' + label); return; }
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* 1. Подпись источника эффекта */
rep(`function applyOps(s, actor, ops, ctx, events) {`,
  `function effectSource(ctx, actor) {
  var name = ctx && ctx.sourceName ? ctx.sourceName : '';
  var who = actor && actor.name ? actor.name : '';
  if (name && who) return name + ' (' + who + ')';
  return name || who;
}

function applyOps(s, actor, ops, ctx, events) {`,
  'подпись источника');

/* 2. Запреты запоминают, откуда они */
rep(`      case 'noAttack':
        for (var na = 0; na < targets.length; na++) s.players[targets[na]].noAttack = 1;
        events.push('Запрет обычной атаки.');
        break;`,
  `      case 'noAttack':
        for (var na = 0; na < targets.length; na++) {
          s.players[targets[na]].noAttack = 1;
          s.players[targets[na]].noAttackBy = effectSource(ctx, actor);
        }
        events.push('Запрет обычной атаки.');
        break;`,
  'источник запрета атаки');

rep(`      case 'noAbilities':
        for (var nab = 0; nab < targets.length; nab++) s.players[targets[nab]].noAbilities = 1;
        events.push('Запрет способностей.');
        break;`,
  `      case 'noAbilities':
        for (var nab = 0; nab < targets.length; nab++) {
          s.players[targets[nab]].noAbilities = 1;
          s.players[targets[nab]].noAbilitiesBy = effectSource(ctx, actor);
        }
        events.push('Запрет способностей.');
        break;`,
  'источник запрета способностей');

rep(`      case 'noArtifacts':
        for (var nar = 0; nar < targets.length; nar++) s.players[targets[nar]].noArtifacts = 1;
        events.push('Запрет артефактов.');
        break;`,
  `      case 'noArtifacts':
        for (var nar = 0; nar < targets.length; nar++) {
          s.players[targets[nar]].noArtifacts = 1;
          s.players[targets[nar]].noArtifactsBy = effectSource(ctx, actor);
        }
        events.push('Запрет артефактов.');
        break;`,
  'источник запрета артефактов');

/* 3. Название карты передаём в операции */
rep(`      p._actingKind = 'ability';
      applyOps(s, p, def.ops, {
        target: needT ? picks.target : null,
        victim: picks.victim === undefined ? null : picks.victim,
        discardIndex: discardForChoice === null ? undefined : discardForChoice,
        discardIndices: discardListBot || undefined
      }, events);`,
  `      p._actingKind = 'ability';
      applyOps(s, p, def.ops, {
        target: needT ? picks.target : null,
        victim: picks.victim === undefined ? null : picks.victim,
        discardIndex: discardForChoice === null ? undefined : discardForChoice,
        discardIndices: discardListBot || undefined,
        sourceName: ab.name
      }, events);`,
  'источник у способности');

rep(`applyOps(s, p, art.ops, { target: needTA ? picks.target : null, sourceKind: 'artifact', sourceWorld: art.world }, events);`,
  `applyOps(s, p, art.ops, { target: needTA ? picks.target : null, sourceKind: 'artifact', sourceWorld: art.world, sourceName: art.name }, events);`,
  'источник у артефакта');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
