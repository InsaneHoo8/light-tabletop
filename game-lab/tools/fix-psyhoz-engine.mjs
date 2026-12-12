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

/* 1. Поле состояния */
rep(`    forbidOwner: null`, `    forbidOwner: null,
    pendingPsyhoz: null`, 'поле психоза');

/* 2. Заменяем реализацию massControl на очередь подчинённых */
const start = s.indexOf("      case 'massControl': {");
const end = s.indexOf("      case 'taxAll': {");
if (start < 0 || end < 0) throw new Error('не найден блок массового психоза');

const newCase = `      case 'massControl': {
        var controlled = [];
        for (var mc = 0; mc < s.players.length; mc++) {
          if (s.players[mc].alive && mc !== actor.idx) controlled.push(mc);
        }

        if (!controlled.length) {
          events.push('Подчинять некого.');
          break;
        }

        events.push(actor.name + ' подчиняет: ' + controlled.map(function (i) { return s.players[i].name; }).join(', ') + '.');

        if (s.humanIdx === actor.idx) {
          s.pendingPsyhoz = { actor: actor.idx, remaining: controlled };
          break;
        }

        /* бот разбирает очередь сам */
        for (var cq = 0; cq < controlled.length; cq++) {
          var botVictim = s.players[controlled[cq]];
          if (!botVictim.alive) continue;
          var botTarget = psyhozTarget(s, controlled[cq], actor.idx);
          var botAb = null;
          var botVal = 0;
          for (var ba = 0; ba < botVictim.abilities.length; ba++) {
            var cand = botVictim.abilities[ba];
            if (cand.modes) continue;
            var val = 0;
            (cand.ops || []).forEach(function (o) {
              if (o.t === 'dmg' && o.who !== 'self') val += o.n || 0;
              if (o.t === 'dmgMissingMental' || o.t === 'dmgDiff') val += o.max || 5;
              if (o.t === 'shieldBreaker') val += o.plain || 4;
            });
            if (val > botVal) { botVal = val; botAb = cand; }
          }

          if (botAb) {
            var botIdx = botVictim.abilities.indexOf(botAb);
            botVictim.abilities.splice(botIdx, 1);
            pileAfterUse(s, botVictim, botAb);
            events.push('Психоз: ' + botVictim.name + ' бьёт способностью «' + botAb.name + '».');
            applyOps(s, botVictim, botAb.ops, { target: botTarget }, events);
          } else {
            events.push('Психоз: ' + botVictim.name + ' бьёт обычной атакой.');
            damage(s, botTarget, botVictim.dmg + 1, events, { attacker: botVictim.idx, directed: true });
          }
        }
        break;
      }

`;

s = s.slice(0, start) + newCase + s.slice(end);
n++;
console.log('ok: реализация психоза');

/* 3. Помощник выбора жертвы удара под психозом */
rep(`function pickWeakest(s, excludeIdx, excludeIdx2) {`,
  `/* кого бьёт подчинённый: слабейший, кроме него и Эт'Коры; если некого — себя */
function psyhozTarget(s, victimIdx, actorIdx) {
  var best = -1;
  var bestHp = Infinity;
  for (var i = 0; i < s.players.length; i++) {
    if (!s.players[i].alive) continue;
    if (i === victimIdx || i === actorIdx) continue;
    if (s.players[i].hp < bestHp) { bestHp = s.players[i].hp; best = i; }
  }
  return best >= 0 ? best : victimIdx;
}

function pickWeakest(s, excludeIdx, excludeIdx2) {`,
  'помощник выбора цели');

/* 4. Новое действие: разобрать одного подчинённого */
rep(`  } else if (actionId === 'targetChoice') {`,
  `  } else if (actionId === 'psyhoz') {
    if (!s.pendingPsyhoz) return { ok: false, text: 'Сейчас никто не подчинён.' };

    var pp = s.pendingPsyhoz;
    var vicIdx = Number(picks.victim);
    if (pp.remaining.indexOf(vicIdx) < 0) return { ok: false, text: 'Этот игрок уже сходил или не подчинён.' };

    var vic = s.players[vicIdx];
    if (!vic || !vic.alive) return { ok: false, text: 'Этот игрок уже выбыл.' };

    var psyTarget = psyhozTarget(s, vicIdx, pp.actor);

    if (picks.ability === undefined || picks.ability === null) {
      events.push('Психоз: ' + vic.name + ' бьёт обычной атакой на ' + (vic.dmg + 1) + '.');
      damage(s, psyTarget, vic.dmg + 1, events, { attacker: vicIdx, directed: true });
    } else {
      var abIdx = Number(picks.ability);
      var ab = vic.abilities[abIdx];
      if (!ab) return { ok: false, text: 'Нет такой способности.' };
      vic.abilities.splice(abIdx, 1);
      pileAfterUse(s, vic, ab);
      events.push('Психоз: ' + vic.name + ' бьёт способностью «' + ab.name + '».');
      applyOps(s, vic, ab.ops || [], { target: psyTarget }, events);
    }

    pp.remaining.splice(pp.remaining.indexOf(vicIdx), 1);
    if (!pp.remaining.length) s.pendingPsyhoz = null;
  } else if (actionId === 'targetChoice') {`,
  'действие психоза');

/* 5. Пока очередь не разобрана — другие действия нельзя */
rep(`  if (s.pendingChoice && actionId !== 'targetChoice') {`,
  `  if (s.pendingPsyhoz && actionId !== 'psyhoz') {
    return { ok: false, text: 'Сначала разберите подчинённых.' };
  }

  if (s.pendingChoice && actionId !== 'targetChoice') {`,
  'запрет других действий');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
