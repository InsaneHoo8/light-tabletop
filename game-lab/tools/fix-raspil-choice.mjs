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

/* 1. сброс по выбору игрока: индекс передаётся через opts */
rep(`      case 'discardArtifact':
        var dcountA = op.n || 1;`,
  `      case 'discardArtifact':
        var dcountA = op.n || 1;
        var forcedDiscard = opts && opts.discardIndex !== undefined ? opts.discardIndex : null;`,
  'приём выбранного индекса');

rep(`            var dropped = tdc.hand.splice(Math.floor(rand(s) * tdc.hand.length), 1)[0];`,
  `            var dropIdx = Math.floor(rand(s) * tdc.hand.length);
            if (forcedDiscard !== null && forcedDiscard >= 0 && forcedDiscard < tdc.hand.length) dropIdx = forcedDiscard;
            var dropped = tdc.hand.splice(dropIdx, 1)[0];`,
  'сброс выбранной карты');

/* 2. поле состояния */
rep(`    pendingChoice: null`, `    pendingChoice: null,
    pendingDiscard: null`, 'поле pendingDiscard');

/* 3. в способности Григория выбор за игроком */
rep(`    if (byTarget) {`,
  `    if (ab.chooseDiscard && s.humanIdx === p.idx && p.hand.length > 1) {
      /* карта уже оплачена и убрана, осталось выбрать артефакт для сброса */
      var cdAt = p.abilities.indexOf(ab);
      if (cdAt >= 0) {
        p.abilities.splice(cdAt, 1);
        pileAfterUse(s, p, ab);
      }
      s.pendingDiscard = {
        actor: p.idx,
        target: needT ? picks.target : null,
        ops: def.ops,
        name: ab.name
      };
      s.events = events;
      return { ok: true, text: events.join(' ') + ' Выберите артефакт для сброса.' };
    }

    var discardForChoice = null;
    if (ab.chooseDiscard && p.hand.length > 1) {
      /* бот сбрасывает самую дешёвую карту */
      discardForChoice = 0;
      for (var cdI = 1; cdI < p.hand.length; cdI++) {
        if (artifactById(p.hand[cdI]).cost < artifactById(p.hand[discardForChoice]).cost) discardForChoice = cdI;
      }
    }

    if (byTarget) {`,
  'выбор артефакта у Григория');

/* 4. применение с выбранным индексом */
rep(`    } else {
      applyOps(s, p, def.ops, { target: needT ? picks.target : null }, events);
    }`,
  `    } else {
      applyOps(s, p, def.ops, {
        target: needT ? picks.target : null,
        discardIndex: discardForChoice === null ? undefined : discardForChoice
      }, events);
    }`,
  'передача выбранного индекса в эффекты');

/* 5. действие: игрок выбрал артефакт */
rep(`  } else if (actionId === 'targetChoice') {`,
  `  } else if (actionId === 'castChoice') {
    if (!s.pendingDiscard) return { ok: false, text: 'Сейчас нечего выбирать.' };

    var pd = s.pendingDiscard;
    s.pendingDiscard = null;

    var pdActor = s.players[pd.actor];
    var pdIdx = Number(picks.artifact);
    if (isNaN(pdIdx) || pdIdx < 0 || pdIdx >= pdActor.hand.length) {
      return { ok: false, text: 'Нет такого артефакта.' };
    }

    applyOps(s, pdActor, pd.ops, { target: pd.target, discardIndex: pdIdx }, events);
  } else if (actionId === 'targetChoice') {`,
  'действие castChoice');

/* 6. пока не выбрано — другие действия запрещены */
rep(`  if (s.pendingChoice && actionId !== 'targetChoice') {`,
  `  if (s.pendingDiscard && actionId !== 'castChoice') {
    return { ok: false, text: 'Сначала выберите артефакт для сброса.' };
  }

  if (s.pendingChoice && actionId !== 'targetChoice') {`,
  'запрет действий до выбора артефакта');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
