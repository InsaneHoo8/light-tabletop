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

/* 1. поле состояния */
rep(`      pendingSkip: null`, `      pendingSkip: null,
      pendingChoice: null`, 'поле pendingChoice');

/* 2. выбор цели-бота: отдаёт ресурсы или получает урон */
rep(`function findSkipPurge(s, p) {`,
  `/* как бот-цель отвечает на выбор «ресурсы или урон» */
function pickTargetModeForBot(s, targetIdx, modes) {
  var t = s.players[targetIdx];
  for (var i = 0; i < modes.length; i++) {
    var isResources = (modes[i].ops || []).some(function (op) { return op.t === 'mental' && op.n < 0; });
    if (isResources) {
      if (t.mental >= 3 && t.hand.length > 0) return i;
      return i === 0 ? 1 : 0;
    }
  }
  return 0;
}

function findSkipPurge(s, p) {`,
  'выбор ответа бота');

/* 3. способность, где решает цель: не требовать вариант у применяющего */
rep(`    var def = ab;
    var cost = ab.cost;
    if (ab.modes) {`,
  `    var def = ab;
    var cost = ab.cost;
    var byTarget = !!ab.byTarget && !!ab.modes;

    if (ab.modes && !byTarget) {`,
  'вариант выбирает цель');

rep(`    events.push(p.name + ' применяет «' + ab.name + '»' + (ab.modes ? ' — ' + def.label : '') + '.');
    applyOps(s, p, def.ops, { target: needT ? picks.target : null }, events);`,
  `    events.push(p.name + ' применяет «' + ab.name + '»' + (ab.modes && !byTarget ? ' — ' + def.label : '') + '.');

    if (byTarget) {
      /* карта уходит сразу, решение остаётся за целью */
      var btAt = p.abilities.indexOf(ab);
      if (btAt >= 0) {
        p.abilities.splice(btAt, 1);
        pileAfterUse(s, p, ab);
      }

      if (s.humanIdx === picks.target) {
        s.pendingChoice = { actor: p.idx, target: picks.target, modes: ab.modes, name: ab.name };
        s.events = events;
        return { ok: true, text: events.join(' ') + ' Цель решает: отдать ресурсы или получить шесть урона.' };
      }

      var botMode = pickTargetModeForBot(s, picks.target, ab.modes);
      events.push(s.players[picks.target].name + ' выбирает: ' + ab.modes[botMode].label + '.');
      applyOps(s, p, ab.modes[botMode].ops, { target: picks.target }, events);
    } else {
      applyOps(s, p, def.ops, { target: needT ? picks.target : null }, events);
    }`,
  'решение цели');

/* 4. действие: цель выбрала */
rep(`  } else if (actionId === 'releaseSkip') {`,
  `  } else if (actionId === 'targetChoice') {
    if (!s.pendingChoice) return { ok: false, text: 'Сейчас нечего решать.' };

    var pc = s.pendingChoice;
    s.pendingChoice = null;

    var pcActor = s.players[pc.actor];
    var pcMode = pc.modes[picks.choice ? 1 : 0];
    if (!pcMode) return { ok: false, text: 'Нет такого варианта.' };

    events.push(pcActor.name + ': ' + s.players[pc.target].name + ' выбирает — ' + pcMode.label + '.');
    applyOps(s, pcActor, pcMode.ops, { target: pc.target }, events);
  } else if (actionId === 'releaseSkip') {`,
  'действие targetChoice');

/* 5. пока цель не ответила, другие действия запрещены */
rep(`  if (s.pendingSkip && actionId !== 'releaseSkip') {
    return { ok: false, text: 'Сначала решите, играть ли карту против пропуска.' };
  }`,
  `  if (s.pendingSkip && actionId !== 'releaseSkip') {
    return { ok: false, text: 'Сначала решите, играть ли карту против пропуска.' };
  }

  if (s.pendingChoice && actionId !== 'targetChoice') {
    return { ok: false, text: 'Сначала цель выбирает, отдать ресурсы или получить урон.' };
  }`,
  'запрет действий до ответа цели');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
