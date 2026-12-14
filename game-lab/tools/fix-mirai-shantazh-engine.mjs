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

/* 1. Бот: отдать ресурсы можно при одной менталке и артефакте */
rep(`function pickTargetModeForBot(s, targetIdx, modes) {
  var t = s.players[targetIdx];
  for (var i = 0; i < modes.length; i++) {
    var isResources = (modes[i].ops || []).some(function (op) { return op.t === 'mental' && op.n < 0; });
    if (isResources) {
      if (t.mental >= 3 && t.hand.length > 0) return i;
      return i === 0 ? 1 : 0;
    }
  }
  return 0;
}`,
  `function pickTargetModeForBot(s, targetIdx, modes) {
  var t = s.players[targetIdx];
  for (var i = 0; i < modes.length; i++) {
    var isResources = (modes[i].ops || []).some(function (op) {
      return (op.t === 'mental' && op.n < 0) || op.t === 'stealMental';
    });
    if (isResources) {
      if (t.mental >= 1 && t.hand.length > 0) return i;
      return i === 0 ? 1 : 0;
    }
  }
  return 0;
}`,
  'бот: выбор варианта шантажа');

/* 2. Доступность вариантов для человека */
rep(`      if (s.humanIdx === picks.target) {
        s.pendingChoice = { actor: p.idx, target: picks.target, modes: ab.modes, name: ab.name };
        s.events = events;
        return { ok: true, text: events.join(' ') + ' Цель решает: отдать ресурсы или получить шесть урона.' };
      }`,
  `      var choiceAvailable = ab.modes.map(function () { return true; });
      var giveMode = ab.modes.findIndex(function (m) {
        return (m.ops || []).some(function (o) { return o.t === 'stealMental' || (o.t === 'mental' && o.n < 0); });
      });
      if (giveMode >= 0) {
        var tgtCard = s.players[picks.target];
        choiceAvailable[giveMode] = tgtCard.mental >= 1 && tgtCard.hand.length > 0;

        if (!choiceAvailable[giveMode]) {
          var forcedMode = ab.modes.findIndex(function (m, i) { return i !== giveMode && choiceAvailable[i]; });
          if (forcedMode >= 0) {
            events.push(tgtCard.name + ' не может отдать ресурсы: только шесть урона.');
            applyOps(s, p, ab.modes[forcedMode].ops, { target: picks.target }, events);
          }
          applyOpsDone = true;
        }
      }

      if (!applyOpsDone && s.humanIdx === picks.target) {
        s.pendingChoice = { actor: p.idx, target: picks.target, modes: ab.modes, name: ab.name, available: choiceAvailable };
        s.events = events;
        return { ok: true, text: events.join(' ') + ' Цель решает: отдать ресурсы или получить шесть урона.' };
      }`,
  'доступность вариантов шантажа');

/* 3. Проверка при выборе */
rep(`    var pcMode = pc.modes[picks.choice ? 1 : 0];
    if (!pcMode) return { ok: false, text: 'Нет такого варианта.' };`,
  `    var pcIndex = picks.choice ? 1 : 0;
    var pcMode = pc.modes[pcIndex];
    if (!pcMode) return { ok: false, text: 'Нет такого варианта.' };
    if (pc.available && pc.available[pcIndex] === false) {
      return { ok: false, text: 'Этот вариант недоступен: у цели нет нужных ресурсов.' };
    }`,
  'проверка доступности при выборе');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
