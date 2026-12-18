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

/* 1. Состояние pendingPyanaya */
rep(`    pendingAbility: null,
    freeActionPending: null`,
  `    pendingAbility: null,
    pendingPyanaya: null,
    freeActionPending: null`,
  'поле pendingPyanaya');

/* 2. Pyanaya: после выбора автора — выбор одной цели, кроме автора */
rep(`        /* урон летит двум другим игрокам, кроме автора и самого Бори */
        var bounceTargets = [];
        for (var bi = 0; bi < s.players.length && bounceTargets.length < 2; bi++) {
          if (bi === actor.idx || bi === reflectSrc || !s.players[bi].alive) continue;
          bounceTargets.push(bi);
        }
        for (var bt = 0; bt < bounceTargets.length; bt++) {
          events.push('Пьяная траектория: урон ' + reflectDmg + ' направлен в ' + s.players[bounceTargets[bt]].name + '.');
          damage(s, bounceTargets[bt], reflectDmg, events, { attacker: actor.idx, directed: true });
        }
        break;`,
  `        /* вторая цель выбирается отдельно, но не из автора урона */
        var bounceTargets = [];
        for (var bi = 0; bi < s.players.length; bi++) {
          if (bi === actor.idx || bi === reflectSrc || !s.players[bi].alive) continue;
          bounceTargets.push(bi);
        }
        if (s.humanIdx === actor.idx && bounceTargets.length > 0) {
          s.pendingPyanaya = { actor: actor.idx, source: reflectSrc, amount: reflectDmg, candidates: bounceTargets };
          break;
        }
        if (bounceTargets.length > 0) {
          events.push('Пьяная траектория: урон ' + reflectDmg + ' направлен в ' + s.players[bounceTargets[0]].name + '.');
          damage(s, bounceTargets[0], reflectDmg, events, { attacker: actor.idx, directed: true });
        }
        break;`,
  'пьяная траектория: выбор одной цели');

/* 3. Запрет других действий, пока ждём вторую цель */
rep(`  if (s.pendingPsyhoz && actionId !== 'psyhoz') {
    return { ok: false, text: 'Сначала разберите подчинённых.' };
  }`,
  `  if (s.pendingPsyhoz && actionId !== 'psyhoz') {
    return { ok: false, text: 'Сначала разберите подчинённых.' };
  }

  if (s.pendingPyanaya && actionId !== 'pyanayaTarget') {
    return { ok: false, text: 'Сначала выберите, кому направить урон.' };
  }`,
  'ожидание цели Пьяной траектории');

/* 4. Обработчик выбора цели */
rep(`  } else if (actionId === 'abilityChoice') {`,
  `  } else if (actionId === 'pyanayaTarget') {
    if (!s.pendingPyanaya) return { ok: false, text: 'Сейчас нечего выбирать.' };
    if (s.pendingPyanaya.actor !== p.idx) return { ok: false, text: 'Сейчас не ваш выбор.' };

    var pyState = s.pendingPyanaya;
    var pyTarget = Number(picks.target);
    if (pyState.candidates.indexOf(pyTarget) < 0) return { ok: false, text: 'Эту цель выбрать нельзя.' };
    s.pendingPyanaya = null;
    events.push('Пьяная траектория: урон ' + pyState.amount + ' направлен в ' + s.players[pyTarget].name + '.');
    damage(s, pyTarget, pyState.amount, events, { attacker: p.idx, directed: true });
  } else if (actionId === 'abilityChoice') {`,
  'обработчик pyanayaTarget');

/* 5. Учёт pending в конце действия и при смерти */
rep(`    if (s.pendingAbility && s.pendingAbility.actor === p.idx) s.pendingAbility = null;
    if (s.pendingSkip && s.pendingSkip.idx === p.idx) s.pendingSkip = null;`,
  `    if (s.pendingAbility && s.pendingAbility.actor === p.idx) s.pendingAbility = null;
    if (s.pendingPyanaya && s.pendingPyanaya.actor === p.idx) s.pendingPyanaya = null;
    if (s.pendingSkip && s.pendingSkip.idx === p.idx) s.pendingSkip = null;`,
  'очистка pending при смерти');

rep(`      (s.pendingPsyhoz && s.pendingPsyhoz.actor === p.idx) ||
      (s.pendingAbility && s.pendingAbility.actor === p.idx)) {
    s.events = events;
    return { ok: true, text: events.join(' ') };
  }`,
  `      (s.pendingPsyhoz && s.pendingPsyhoz.actor === p.idx) ||
      (s.pendingAbility && s.pendingAbility.actor === p.idx) ||
      (s.pendingPyanaya && s.pendingPyanaya.actor === p.idx)) {
    s.events = events;
    return { ok: true, text: events.join(' ') };
  }`,
  'ход не передаётся при pendingPyanaya');

rep(`      if (s.pendingDiscard || s.pendingAbility || s.pendingDeck) s.freeActionPending = p.idx;`,
  `      if (s.pendingDiscard || s.pendingAbility || s.pendingDeck || s.pendingPyanaya) s.freeActionPending = p.idx;`,
  'свободное действие с pendingPyanaya');

fs.writeFileSync(p, s, 'utf8');
console.log('правок движка: ' + n);
