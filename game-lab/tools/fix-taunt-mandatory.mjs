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

/* 1. Под рёвом нельзя ничего, кроме атаки на обидчика */
rep(`  if (s.pendingPsyhoz && actionId !== 'psyhoz') {
    return { ok: false, text: 'Сначала разберите подчинённых.' };
  }`,
  `  if (s.pendingPsyhoz && actionId !== 'psyhoz') {
    return { ok: false, text: 'Сначала разберите подчинённых.' };
  }

  /* рёв: единственное допустимое действие — удар по обидчику */
  if (p.tauntDamage > 0 && p.forceAttack !== null && p.forceAttack !== undefined && p.forceAttack >= 0) {
    var tauntOwnerP = s.players[p.forceAttack];
    var canReach = neighbors(s, p.idx).indexOf(p.forceAttack) >= 0;

    if (tauntOwnerP && tauntOwnerP.alive && canReach) {
      if (actionId !== 'attack') {
        return { ok: false, text: 'Под рёвом можно только ударить ' + tauntOwnerP.name + '.' };
      }
    } else {
      /* дотянуться нельзя — рёв снимается */
      p.tauntDamage = 0;
      p.tauntFrom = null;
      p.forceAttack = null;
      events.push('Рёв снят: дотянуться до обидчика нельзя.');
    }
  }`,
  'запрет прочих действий под рёвом');

/* 2. Смерть обидчика снимает рёв */
rep(`  } else if (actionId === 'taunt') {`, `  } else if (actionId === 'taunt') {`, 'проверка заглушки');

/* 3. Боты: под рёвом только атака по обидчику */
rep(`  if (!p.tookArtifact && !p.noTakeArtifacts && (s.deck.length || s.oldDiscard.length || s.newDiscard.length) && p.hand.length < p.artifactLimit) {
    /* взятие артефакта не тратит действие, поэтому бот ценит его выше */
    out.push({ action: 'take', picks: {}, score: 3.4 });
  }
  return out;`,
  `  if (!p.tookArtifact && !p.noTakeArtifacts && (s.deck.length || s.oldDiscard.length || s.newDiscard.length) && p.hand.length < p.artifactLimit) {
    /* взятие артефакта не тратит действие, поэтому бот ценит его выше */
    out.push({ action: 'take', picks: {}, score: 3.4 });
  }

  /* под рёвом бот может только ударить обидчика */
  if (p.tauntDamage > 0 && p.forceAttack !== null && p.forceAttack !== undefined && p.forceAttack >= 0) {
    var onlyAttack = out.filter(function (c) { return c.action === 'attack' && c.picks && c.picks.target === p.forceAttack; });
    if (onlyAttack.length) return onlyAttack;
    out = [{ action: 'attack', picks: { target: p.forceAttack }, score: 999 }];
  }

  return out;`,
  'бот под рёвом');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
