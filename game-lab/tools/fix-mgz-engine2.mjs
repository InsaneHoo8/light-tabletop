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

/* 1. Грог пороги */
rep(`  if (th.charId === 'grog' && th.hp <= 11) healAmount += 1;`,
  `  if (th.charId === 'grog' && th.hp <= 12) healAmount += 1;`, 'грог: лечение 12');
rep(`    if (p.charId === 'grog' && p.hp <= 7) dmgVal += 1;`,
  `    if (p.charId === 'grog' && p.hp <= 9) dmgVal += 1;`, 'грог: урон 9');

/* 2. Урон: шашка и мутация */
rep(`function damage(s, targetIdx, amount, events, opts) {
  opts = opts || {};
  var t = s.players[targetIdx];
  if (!t || !t.alive || amount <= 0) return 0;

  var dmg = amount;`,
  `function damage(s, targetIdx, amount, events, opts) {
  opts = opts || {};
  var t = s.players[targetIdx];
  if (!t || !t.alive || amount <= 0) return 0;

  /* источник урона */
  var srcKind = opts.sourceKind;
  if (!srcKind && opts.attacker !== undefined && opts.attacker !== null) {
    var srcP = s.players[opts.attacker];
    srcKind = srcP && srcP._actingKind ? srcP._actingKind : 'ability';
  }
  srcKind = srcKind || 'ability';

  /* Дымовая шашка */
  if (t.smoke && srcKind !== 'artifact') {
    events.push('Дымовая шашка: удар не достигает ' + t.acc + '.');
    return 0;
  }

  var dmg = amount;

  /* Мутация */
  if (opts.attacker !== undefined && opts.attacker !== null) {
    var mutP = s.players[opts.attacker];
    if (mutP && mutP.mutated) {
      dmg = Math.max(1, dmg - 2);
      events.push('Мутация: ' + mutP.name + ' бьёт на 2 слабее.');
    }
  }
  if (t.mutated) {
    dmg = Math.max(1, dmg - 2);
    events.push('Мутация: ' + t.name + ' получает на 2 меньше.');
  }`, 'урон: шашка и мутация');

/* 3. Операции */
rep(`      case 'mark':`,
  `      case 'mutate': {
        var mutList = targets.length ? targets : [actor.idx];
        for (var mu = 0; mu < mutList.length; mu++) {
          var mutT = s.players[mutList[mu]];
          mutT.mutated = true;
          mutT.mutateOwner = actor.idx;
          events.push('Мутация: ' + mutT.name + ' наносит и получает на 2 меньше до конца круга.');
        }
        break;
      }

      case 'smoke': {
        actor.smoke = true;
        events.push('Дымовая шашка: ' + actor.name + ' нельзя ударить обычной атакой и способностями до его следующего хода.');
        break;
      }

      case 'mark':`, 'операции мутации и шашки');

/* 4. Спад мутации в начале хода владельца */
rep(`  resetTurnStart(s.players[s.turn]);

  var startP2 = s.players[s.turn];`,
  `  for (var mu2 = 0; mu2 < s.players.length; mu2++) {
    if (s.players[mu2].mutated && s.players[mu2].mutateOwner === s.turn) {
      s.players[mu2].mutated = false;
      s.players[mu2].mutateOwner = null;
      events.push('Мутация спадает с ' + s.players[mu2].name + '.');
    }
  }

  resetTurnStart(s.players[s.turn]);

  var startP2 = s.players[s.turn];`, 'спад мутации');

rep(`  p.blockNext = 0;`, `  p.blockNext = 0;
  p.smoke = false;`, 'спад шашки');

/* 5. Жюльен: урон при краже */
rep(`      var stolenCard = st.hand.splice(Math.floor(rand(s) * st.hand.length), 1)[0];
      p.hand.push(stolenCard);
      events.push(p.name + ' крадёт ' + artifactById(stolenCard).name + ' вместо удара.');
      s.events = events;
      endTurn(s, events);
      return { ok: true, text: events.join(' ') };`,
  `      events.push(p.name + ' атакует ' + st.acc + ' и крадёт артефакт.');
      damage(s, picks.target, 1, events, { attacker: p.idx, directed: true, sourceKind: 'attack' });
      var stolenCard = st.hand.splice(Math.floor(rand(s) * st.hand.length), 1)[0];
      p.hand.push(stolenCard);
      events.push(p.name + ' крадёт ' + artifactById(stolenCard).name + '.');
      s.events = events;
      endTurn(s, events);
      return { ok: true, text: events.join(' ') };`, 'жюльен: 1 урон и кража');

/* 6. Фазовый сдвиг без менталки */
rep(`    if (ab.id === 'fazovyi') {
      v.mental = Math.max(0, v.mental - 2);
      events.push(v.name + ' полностью игнорирует урон, теряя две менталки.');
      return 0;
    }`,
  `    if (ab.id === 'fazovyi') {
      events.push(v.name + ' отменяет полученный урон.');
      return 0;
    }`, 'фазовый сдвиг');

/* 7. Атака источник */
rep(`    events.push(p.name + ' атакует ' + s.players[target].acc + '.');
    p.buff = 0;
    damage(s, target, dmgVal, events, { attacker: p.idx, directed: true });`,
  `    events.push(p.name + ' атакует ' + s.players[target].acc + '.');
    p.buff = 0;
    damage(s, target, dmgVal, events, { attacker: p.idx, directed: true, sourceKind: 'attack' });`,
  'атака: источник');

/* 8. Вид действия у артефактов и способностей */
rep(`    events.push(p.name + ' применяет ' + art.name + '.');
    applyOps(s, p, art.ops, { target: needTA ? picks.target : null, sourceKind: 'artifact', sourceWorld: art.world }, events);`,
  `    events.push(p.name + ' применяет ' + art.name + '.');
    p._actingKind = 'artifact';
    applyOps(s, p, art.ops, { target: needTA ? picks.target : null, sourceKind: 'artifact', sourceWorld: art.world }, events);
    p._actingKind = null;`, 'артефакт: вид');

rep(`      applyOps(s, p, def.ops, {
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
        discardIndices: discardListBot || undefined
      }, events);
      p._actingKind = null;`, 'способность: вид');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
