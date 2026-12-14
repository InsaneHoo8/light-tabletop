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

/* ---------- 1. Поля состояния ---------- */
rep(`    pendingPsyhoz: null`, `    pendingPsyhoz: null,
    pendingAbility: null`, 'поле выбора способностей');

rep(`    marked: 0,`, `    marked: 0,
    markOwner: null,
    markDelay: 0,
    auditBonus: 0,
    auditOwner: null,
    auditDelay: 0,`, 'поля меток');

/* ---------- 2. Урон: метка аудита усиливает урон Мирай ---------- */
rep(`  /* Маг: усиление всех своих эффектов на два хода */
  if (opts && opts.attacker !== undefined && opts.attacker !== null) {
    var atkP = s.players[opts.attacker];
    if (atkP && atkP.buffAll) dmg = dmg + atkP.buffAll;
  }`,
  `  /* Маг: усиление всех своих эффектов на два хода */
  if (opts && opts.attacker !== undefined && opts.attacker !== null) {
    var atkP = s.players[opts.attacker];
    if (atkP && atkP.buffAll) dmg = dmg + atkP.buffAll;
  }

  /* Системный аудит: помеченная цель получает от Мирай на 2 больше */
  if (opts && opts.attacker !== undefined && opts.attacker !== null &&
      t.auditBonus > 0 && t.auditOwner === opts.attacker) {
    dmg = dmg + t.auditBonus;
    events.push('Аудит: урон по ' + t.dat + ' увеличен на ' + t.auditBonus + '.');
  }`,
  'аудит: бонус к урону');

/* ---------- 3. Операции меток и кражи менталки ---------- */
rep(`      case 'mark':
        for (var mk = 0; mk < targets.length; mk++) s.players[targets[mk]].marked = op.heal;
        break;`,
  `      case 'mark':
        for (var mk = 0; mk < targets.length; mk++) {
          var markedP = s.players[targets[mk]];
          markedP.marked = op.heal;
          markedP.markOwner = actor.idx;
          markedP.markDelay = 1;
          events.push('Метка контракта на ' + markedP.acc + ': урон по ней лечит на ' + op.heal + '.');
        }
        break;`,
  'метка контракта');

rep(`      case 'mark':`, `      case 'auditMark':
        for (var am = 0; am < targets.length; am++) {
          var auditP = s.players[targets[am]];
          auditP.auditBonus = op.n || 2;
          auditP.auditOwner = actor.idx;
          auditP.auditDelay = 1;
          events.push('Аудит: ' + auditP.name + ' получает от ' + actor.gen + ' на ' + (op.n || 2) + ' больше урона.');
        }
        break;

      case 'stealMental': {
        for (var sm = 0; sm < targets.length; sm++) {
          var smTarget = s.players[targets[sm]];
          var smAmount = Math.min(smTarget.mental, op.n || 1);
          if (smAmount <= 0) continue;
          smTarget.mental -= smAmount;
          actor.mental = Math.min(actor.maxMental, actor.mental + smAmount);
          events.push(actor.name + ' забирает ' + smAmount + ' менталки у ' + smTarget.gen + '.');
        }
        break;
      }

      case 'mark':`, 'аудит и кража менталки');

/* ---------- 4. Снятие меток в конце хода владельца ---------- */
rep(`  p.marked = 0;`, ``, 'старый сброс метки у самой цели');

rep(`  resetTurnStart(s.players[s.turn]);`,
  `  /* метки Мирай живут до конца её следующего хода */
  for (var mi2 = 0; mi2 < s.players.length; mi2++) {
    var mq = s.players[mi2];
    if (mq.markOwner === p.idx) {
      if (mq.markDelay > 0) mq.markDelay--;
      else { mq.marked = 0; mq.markOwner = null; }
    }
    if (mq.auditOwner === p.idx) {
      if (mq.auditDelay > 0) mq.auditDelay--;
      else { mq.auditBonus = 0; mq.auditOwner = null; }
    }
  }

  resetTurnStart(s.players[s.turn]);`,
  'метки до следующего хода владельца');

/* ---------- 5. Способности без траты действия ---------- */
rep(`    var usedAt = p.abilities.indexOf(ab);
    if (usedAt >= 0) {
      p.abilities.splice(usedAt, 1);
      pileAfterUse(s, p, ab);
    }
  } else if (actionId === 'useArtifact') {`,
  `    var usedAt = p.abilities.indexOf(ab);
    if (usedAt >= 0) {
      p.abilities.splice(usedAt, 1);
      pileAfterUse(s, p, ab);
    }

    if (ab.freeAction) freeAction = true;
  } else if (actionId === 'useArtifact') {`,
  'способность без траты действия');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
