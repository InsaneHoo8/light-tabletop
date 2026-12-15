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

/* ---------- 1. discardArtifact понимает список выбранных индексов ---------- */
rep(`      case 'discardArtifact':
        var dcountA = op.n || 1;
        var forcedDiscard = ctx && ctx.discardIndex !== undefined ? ctx.discardIndex : null;
        for (var dca = 0; dca < targets.length; dca++) {
          var tdc = s.players[targets[dca]];
          if (!tdc.hand.length) {
            events.push(tdc.name + ': сбрасывать нечего.');
            continue;
          }
          for (var dcA = 0; dcA < dcountA; dcA++) {`,
  `      case 'discardArtifact':
        var dcountA = op.n || 1;
        var forcedDiscard = ctx && ctx.discardIndex !== undefined ? ctx.discardIndex : null;
        var forcedList = ctx && ctx.discardIndices !== undefined ? ctx.discardIndices : null;
        for (var dca = 0; dca < targets.length; dca++) {
          var tdc = s.players[targets[dca]];
          if (!tdc.hand.length) {
            events.push(tdc.name + ': сбрасывать нечего.');
            continue;
          }
          if (forcedList && forcedList.length) {
            var idxCopy = forcedList.slice().sort(function (a, b) { return b - a; });
            for (var fi = 0; fi < idxCopy.length && fi < dcountA; fi++) {
              var fIdx = idxCopy[fi];
              if (fIdx < 0 || fIdx >= tdc.hand.length) continue;
              var fDropped = tdc.hand.splice(fIdx, 1)[0];
              pileArtifact(s, fDropped);
              events.push(tdc.name + ' сбрасывает ' + artifactById(fDropped).name + '.');
            }
            continue;
          }
          for (var dcA = 0; dcA < dcountA; dcA++) {`,
  'сброс по списку индексов');

/* ---------- 2. Стоимость и проверки: закуска требует 2 артефакта ---------- */
rep(`    if ((def.ops || []).some(function (o) { return o.t === 'skip'; }) && p.skipGivenThisTurn) {
      return { ok: false, text: 'Пропуск хода уже наложен в этом ходу.' };
    }`,
  `    if (ab.requireArtifacts && p.hand.length < ab.requireArtifacts) {
      return { ok: false, text: 'Нужно минимум ' + ab.requireArtifacts + ' артефакта в руке.' };
    }
    if ((def.ops || []).some(function (o) { return o.t === 'skip'; }) && p.skipGivenThisTurn) {
      return { ok: false, text: 'Пропуск хода уже наложен в этом ходу.' };
    }`,
  'проверка артефактов до оплаты');

/* ---------- 3. Бот: выбрать нужное число артефактов ---------- */
rep(`    var discardForChoice = null;
    if (ab.chooseDiscard && p.hand.length > 1) {
      /* бот сбрасывает самую дешёвую карту */
      discardForChoice = 0;
      for (var cdI = 1; cdI < p.hand.length; cdI++) {
        if (artifactById(p.hand[cdI]).cost < artifactById(p.hand[discardForChoice]).cost) discardForChoice = cdI;
      }
    }`,
  `    var discardForChoice = null;
    var discardListBot = null;
    if (ab.chooseDiscard && p.hand.length > 1) {
      /* бот сбрасывает самые дешёвые карты */
      var botNeed = Math.min(ab.chooseDiscardCount || 1, p.hand.length);
      var pairs = [];
      for (var cdI = 0; cdI < p.hand.length; cdI++) {
        pairs.push({ i: cdI, cost: artifactById(p.hand[cdI]).cost });
      }
      pairs.sort(function (a, b) { return a.cost - b.cost; });
      if (botNeed > 1) {
        discardListBot = pairs.slice(0, botNeed).map(function (x) { return x.i; });
      } else {
        discardForChoice = pairs[0].i;
      }
    }`,
  'бот выбирает несколько артефактов');

/* ---------- 4. Передача списка в applyOps ---------- */
rep(`      applyOps(s, p, def.ops, {
        target: needT ? picks.target : null,
        victim: picks.victim === undefined ? null : picks.victim,
        discardIndex: discardForChoice === null ? undefined : discardForChoice
      }, events);`,
  `      applyOps(s, p, def.ops, {
        target: needT ? picks.target : null,
        victim: picks.victim === undefined ? null : picks.victim,
        discardIndex: discardForChoice === null ? undefined : discardForChoice,
        discardIndices: discardListBot || undefined
      }, events);`,
  'список сброса уходит в applyOps');

/* ---------- 5. castChoice: выбор у цели и несколько своих ---------- */
rep(`  } else if (actionId === 'castChoice') {
    if (!s.pendingDiscard) return { ok: false, text: 'Сейчас нечего выбирать.' };

    var pd = s.pendingDiscard;
    s.pendingDiscard = null;

    var pdActor = s.players[pd.actor];
    var pdIdx = Number(picks.artifact);
    if (isNaN(pdIdx) || pdIdx < 0 || pdIdx >= pdActor.hand.length) {
      return { ok: false, text: 'Нет такого артефакта.' };
    }

    applyOps(s, pdActor, pd.ops, { target: pd.target, discardIndex: pdIdx }, events);`,
  `  } else if (actionId === 'castChoice') {
    if (!s.pendingDiscard) return { ok: false, text: 'Сейчас нечего выбирать.' };

    var pd = s.pendingDiscard;
    var pdActor = s.players[pd.actor];
    var pdIdx = Number(picks.artifact);
    var pdSource = pd.pickFrom !== undefined && pd.pickFrom !== null ? s.players[pd.pickFrom] : pdActor;

    if (isNaN(pdIdx) || pdIdx < 0 || pdIdx >= pdSource.hand.length) {
      return { ok: false, text: 'Нет такого артефакта.' };
    }

    var pdTake = pd.take || 1;

    if (pdTake > 1) {
      if (!pd.chosenIndices) pd.chosenIndices = [];
      if (pd.chosenIndices.indexOf(pdIdx) >= 0) return { ok: false, text: 'Этот артефакт уже выбран.' };
      pd.chosenIndices.push(pdIdx);
      events.push(pdActor.name + ' отметил ' + E_NAME(artifactById(pdSource.hand[pdIdx])) + ' к сбросу.');

      if (pd.chosenIndices.length < pdTake) {
        s.events = events;
        return { ok: true, text: events.join(' ') };
      }

      s.pendingDiscard = null;
      applyOps(s, pdActor, pd.ops, { target: pd.target, discardIndices: pd.chosenIndices }, events);
    } else {
      /* подмена трафика: чужой артефакт выбираем и сбрасываем вручную */
      if (pd.pickFrom !== undefined && pd.pickFrom !== null) {
        var chosenT = pdSource.hand.splice(pdIdx, 1)[0];
        pileArtifact(s, chosenT);
        events.push(pdSource.name + ' сбрасывает ' + artifactById(chosenT).name + '.');
        applyOps(s, pdActor, pd.ops, { target: pd.target, discardIndex: undefined, skipDiscard: true }, events);
      } else {
        s.pendingDiscard = null;
        applyOps(s, pdActor, pd.ops, { target: pd.target, discardIndex: pdIdx }, events);
      }
    }`,
  'castChoice для цели и нескольких карт');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
