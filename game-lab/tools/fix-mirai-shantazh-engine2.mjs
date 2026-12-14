import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `      if (s.humanIdx === picks.target) {
        s.pendingChoice = { actor: p.idx, target: picks.target, modes: ab.modes, name: ab.name };
        s.events = events;
        return { ok: true, text: events.join(' ') + ' Цель решает: отдать ресурсы или получить шесть урона.' };
      }

      var botMode = pickTargetModeForBot(s, picks.target, ab.modes);
      events.push(s.players[picks.target].name + ' выбирает: ' + ab.modes[botMode].label + '.');
      applyOps(s, p, ab.modes[botMode].ops, { target: picks.target }, events);`;

const neu = `      var tgtCard = s.players[picks.target];
      var choiceAvailable = ab.modes.map(function () { return true; });
      var giveMode = ab.modes.findIndex(function (m) {
        return (m.ops || []).some(function (o) { return o.t === 'stealMental' || (o.t === 'mental' && o.n < 0); });
      });
      if (giveMode >= 0) {
        choiceAvailable[giveMode] = tgtCard.mental >= 1 && tgtCard.hand.length > 0;
      }

      if (giveMode >= 0 && !choiceAvailable[giveMode]) {
        var forcedMode = ab.modes.findIndex(function (m, i) { return i !== giveMode && choiceAvailable[i]; });
        if (forcedMode >= 0) {
          events.push(tgtCard.name + ' не может отдать ресурсы: только шесть урона.');
          applyOps(s, p, ab.modes[forcedMode].ops, { target: picks.target }, events);
        }
      } else if (s.humanIdx === picks.target) {
        s.pendingChoice = { actor: p.idx, target: picks.target, modes: ab.modes, name: ab.name, available: choiceAvailable };
        s.events = events;
        return { ok: true, text: events.join(' ') + ' Цель решает: отдать ресурсы или получить шесть урона.' };
      } else {
        var botMode = pickTargetModeForBot(s, picks.target, ab.modes);
        events.push(s.players[picks.target].name + ' выбирает: ' + ab.modes[botMode].label + '.');
        applyOps(s, p, ab.modes[botMode].ops, { target: picks.target }, events);
      }`;

if (!s.includes(old)) throw new Error('не найден блок решения цели');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('шантаж: доступность вариантов');
