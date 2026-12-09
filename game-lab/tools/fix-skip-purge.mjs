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

/* 1. поля состояния */
rep(`      pickOrder: [],
      pickIndex: 0`, `      pickOrder: [],
      pickIndex: 0,
      humanIdx: opts.humanIdx === undefined ? -1 : opts.humanIdx,
      pendingSkip: null`, 'поля pendingSkip и humanIdx');

/* 2. поиск карты, снимающей пропуск */
rep(`function nextAlive(s, from) {`,
  `/* карта, которая снимает пропуск: способность или артефакт с операцией purge */
function findSkipPurge(s, p) {
  if (p.noAbilities === 0) {
    for (var i = 0; i < p.abilities.length; i++) {
      var ab = p.abilities[i];
      var lists = ab.modes ? ab.modes.map(function (m) { return m.ops || []; }) : [ab.ops || []];
      var hasPurge = lists.some(function (ops) {
        return ops.some(function (op) { return op.t === 'purge'; });
      });
      if (hasPurge && p.mana >= (ab.cost || 0)) {
        return { kind: 'ability', index: i, name: ab.name, mana: ab.cost || 0, mental: 0 };
      }
    }
  }

  if (p.noArtifacts === 0) {
    for (var j = 0; j < p.hand.length; j++) {
      var art = artifactById(p.hand[j]);
      var hasPurgeArt = (art.ops || []).some(function (op) { return op.t === 'purge'; });
      if (!hasPurgeArt) continue;
      var pay = art.world === p.world ? 0 : (art.mentalCost || art.cost);
      if (p.mental >= pay) {
        return { kind: 'artifact', index: j, name: art.name, mana: 0, mental: pay };
      }
    }
  }

  return null;
}

/* применяем карту против пропуска */
function useSkipPurge(s, p, choice, events) {
  if (choice.kind === 'ability') {
    var ab = p.abilities[choice.index];
    p.mana -= choice.mana;
    p.abilities.splice(choice.index, 1);
    pileAfterUse(s, p, ab);
  } else {
    var cardId = p.hand[choice.index];
    var art = artifactById(cardId);
    p.mental -= choice.mental;
    p.hand.splice(choice.index, 1);
    pileArtifact(s, cardId);
    if (art && art.freeAction) { /* ход и так остаётся у игрока */ }
  }

  p.skipNext = 0;
  p.noAttack = 0;
  p.noAbilities = 0;
  p.noArtifacts = 0;
  events.push(p.name + ' играет ' + choice.name + ' и не пропускает ход.');
}

function nextAlive(s, from) {`,
  'функции карты против пропуска');

/* 3. при переходе хода: если пропуск есть — даём человеку решить */
rep(`  if (cur.skipNext > 0) {
    cur.skipNext = 0;
    events.push(cur.name + ' пропускает ход.');
    s.turn = nextAlive(s, s.turn);
  }`,
  `  if (cur.skipNext > 0) {
    var purgeChoice = findSkipPurge(s, cur);

    if (purgeChoice && s.humanIdx === cur.idx) {
      /* человек решает сам: сыграть карту против пропуска или пропустить */
      s.pendingSkip = { idx: cur.idx, choice: purgeChoice };
      events.push(cur.name + ': ход под пропуском, есть карта против пропуска.');
    } else {
      cur.skipNext = 0;
      events.push(cur.name + ' пропускает ход.');
      s.turn = nextAlive(s, s.turn);
    }
  }`,
  'решение о пропуске');

/* 4. новое действие: решить судьбу пропуска */
rep(`  } else if (actionId === 'restore') {`,
  `  } else if (actionId === 'releaseSkip') {
    if (!s.pendingSkip) return { ok: false, text: 'Сейчас нечего решать.' };
    if (s.pendingSkip.idx !== s.turn) return { ok: false, text: 'Сейчас не ваш ход.' };

    var pending = s.pendingSkip;
    s.pendingSkip = null;

    if (picks.use) {
      useSkipPurge(s, p, pending.choice, events);
      s.events = events;
      return { ok: true, text: events.join(' ') };
    }

    p.skipNext = 0;
    events.push(p.name + ' пропускает ход.');
    s.turn = nextAlive(s, s.turn);

    var nextAfterSkip = s.players[s.turn];
    nextAfterSkip.passiveUsed = {};
    nextAfterSkip.grantedThisAction = false;
    if (s.turn === 0) s.round++;

    s.events = events;
    return { ok: true, text: events.join(' ') };
  } else if (actionId === 'restore') {`,
  'действие releaseSkip');

/* 5. пока не решено — другие действия запрещены */
rep(`  if (s.phase === 'over') return { ok: false, text: 'Партия окончена.' };`,
  `  if (s.phase === 'over') return { ok: false, text: 'Партия окончена.' };

  if (s.pendingSkip && actionId !== 'releaseSkip') {
    return { ok: false, text: 'Сначала решите, играть ли карту против пропуска.' };
  }`,
  'запрет прочих действий');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
