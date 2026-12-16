import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) { console.log('ПРОПУСК: ' + label); return; }
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* ---------- 1. Ловушка: запоминаем владельца и снимаем на его следующем ходу ---------- */
rep(`          var trapped = s.players[nb[nn]];
          trapped.noTargetIdx = actor.idx;`,
  `          var trapped = s.players[nb[nn]];
          trapped.noTargetIdx = actor.idx;
          trapped.noTargetOwner = actor.idx;`,
  'ловушка: владелец');

rep(`  /* мутация заканчивается, когда круг дошёл до мага */
  for (var mu2 = 0; mu2 < s.players.length; mu2++) {
    if (s.players[mu2].mutated && s.players[mu2].mutateOwner === s.turn) {
      s.players[mu2].mutated = false;
      s.players[mu2].mutateOwner = null;
      events.push('Мутация спадает с ' + s.players[mu2].name + '.');
    }
  }`,
  `  /* мутация заканчивается, когда круг дошёл до мага */
  for (var mu2 = 0; mu2 < s.players.length; mu2++) {
    if (s.players[mu2].mutated && s.players[mu2].mutateOwner === s.turn) {
      s.players[mu2].mutated = false;
      s.players[mu2].mutateOwner = null;
      events.push('Мутация спадает с ' + s.players[mu2].name + '.');
    }
  }

  /* гравитационная ловушка держит соседей до следующего хода её владельца */
  for (var tr = 0; tr < s.players.length; tr++) {
    var qtr = s.players[tr];
    if (qtr.noTargetIdx !== null && qtr.noTargetIdx !== undefined && qtr.noTargetOwner === s.turn) {
      qtr.noTargetIdx = null;
      qtr.noTargetOwner = null;
      events.push('Гравитационная ловушка ослабла: ' + qtr.name + ' снова может наносить урон.');
    }
  }`,
  'ловушка: снятие на ходу владельца');

rep(`          actor.noTargetIdx = null;
          actor.marked = 0;`,
  `          actor.noTargetIdx = null;
          actor.noTargetOwner = null;
          actor.marked = 0;`,
  'очистка снимает владельца ловушки');

/* ---------- 2. Оценка атаки: меньше перекоса в её сторону ---------- */
rep(`score: forcedBonus + 1.5 + eff * 2.0 + (t.hp <= 4 ? 2 : 0) });`,
  `score: forcedBonus + 0.8 + eff * 1.3 + (t.hp <= 4 ? 2 : 0) + (s.round > 30 ? 3 : 0) });`,
  'оценка атаки');

/* ---------- 3. Способности: стоимость не так сильно занижает ---------- */
rep(`      var sc = scoreOps(def.ops || [], s, p, needT ? weak : null);
      var value = sc / Math.max(1, cost);`,
  `      var sc = scoreOps(def.ops || [], s, p, needT ? weak : null);
      var value = sc / Math.sqrt(Math.max(1, cost));`,
  'оценка способностей');

/* ---------- 4. Артефакты: обмен доступен всегда, меньше штраф за большую руку ---------- */
rep(`  for (var k = 0; k < p.hand.length; k++) {
    var art = artifactById(p.hand[k]);
    var pay = art.world !== p.world ? art.cost : 0;
    if (p.mental < pay) continue;
    if (s.forbidArtifactMin && art.cost >= s.forbidArtifactMin) continue;
    if (p.noArtifacts > 0) continue;
    if (hasShieldOp(art) && shieldCardsFull(p)) continue;

    var opsArt = art.ops || [];
    var onlyHealArt = opsArt.length && opsArt.every(function (o) { return o.t === 'heal' || o.t === 'shield' || o.t === 'blockNext'; });
    var anyDamageArt = opsArt.some(function (o) { return o.t === 'dmg' || o.t === 'shieldBreaker' || o.t === 'dmgDiff'; });
    if (opsArt.some(function (o) { return o.t === 'blockNext'; }) && p.blockNext > 0) continue;
    if (onlyHealArt && !anyDamageArt && p.hp >= p.maxHp) continue;
    var needA = needsTarget(art);
    if (needA && weak === null) continue;
    var scA = scoreOps(art.ops, s, p, needA ? weak : null);

    /* при большой руке бот перестаёт тратить ходы на мелкие артефакты и чаще бьёт */
    var clutter = 1 / (1 + Math.max(0, p.hand.length - 3) * 0.25);

    out.push({
      action: 'useArtifact',
      picks: { artifact: k, target: needA ? weak : null },
      score: (scA / Math.max(1, pay + 1)) * clutter
    });

    var manaGap = p.maxMana - p.mana;
    if (manaGap > 0) {
      out.push({
        action: 'exchange',
        picks: { artifact: k, mode: 0 },
        score: Math.min(art.trade, manaGap) * 0.9
      });
    }
    var nextCard = nextExchangeCard(p);
    if (nextCard && p.abilities.length < p.handLimit) {
      var cv = scoreOps(nextCard.ops || [], s, p, weak) / Math.max(1, nextCard.cost);
      out.push({ action: 'exchange', picks: { artifact: k, mode: 1 }, score: cv * 0.85 });
    }
  }`,
  `  for (var k = 0; k < p.hand.length; k++) {
    var art = artifactById(p.hand[k]);
    var pay = art.world !== p.world ? art.cost : 0;

    /* обмен не требует менталки и не заканчивает ход: его стоит рассмотреть всегда */
    var manaGap = p.maxMana - p.mana;
    if (manaGap > 0) {
      var exScore = Math.min(art.trade, manaGap) * 1.2;
      var unlockBonus = 0;
      for (var ua = 0; ua < p.abilities.length; ua++) {
        var uab = p.abilities[ua];
        if (uab.reaction) continue;
        var ucost = (uab.modes ? Math.min.apply(null, uab.modes.map(function (m) { return m.cost; })) : uab.cost);
        if (ucost > p.mana && ucost <= p.mana + Math.min(art.trade, manaGap)) { unlockBonus = 5.0; break; }
      }
      out.push({
        action: 'exchange',
        picks: { artifact: k, mode: 0 },
        score: exScore + unlockBonus
      });
    }
    var nextCard = nextExchangeCard(p);
    if (nextCard && p.abilities.length < p.handLimit) {
      var cv = scoreOps(nextCard.ops || [], s, p, weak) / Math.sqrt(Math.max(1, nextCard.cost));
      out.push({ action: 'exchange', picks: { artifact: k, mode: 1 }, score: cv * 0.85 + (p.abilities.length === 0 ? 2.0 : 0) });
    }

    if (p.mental < pay) continue;
    if (s.forbidArtifactMin && art.cost >= s.forbidArtifactMin) continue;
    if (p.noArtifacts > 0) continue;
    if (hasShieldOp(art) && shieldCardsFull(p)) continue;

    var opsArt = art.ops || [];
    var onlyHealArt = opsArt.length && opsArt.every(function (o) { return o.t === 'heal' || o.t === 'shield' || o.t === 'blockNext'; });
    var anyDamageArt = opsArt.some(function (o) { return o.t === 'dmg' || o.t === 'shieldBreaker' || o.t === 'dmgDiff'; });
    if (opsArt.some(function (o) { return o.t === 'blockNext'; }) && p.blockNext > 0) continue;
    if (onlyHealArt && !anyDamageArt && p.hp >= p.maxHp) continue;
    var needA = needsTarget(art);
    if (needA && weak === null) continue;
    var scA = scoreOps(art.ops, s, p, needA ? weak : null);

    /* лёгкий штраф только за совсем большую руку */
    var clutter = 1 / (1 + Math.max(0, p.hand.length - 6) * 0.1);

    out.push({
      action: 'useArtifact',
      picks: { artifact: k, target: needA ? weak : null },
      score: (scA / Math.sqrt(Math.max(1, pay + 1))) * clutter + (s.round > 30 && anyDamageArt ? 2 : 0)
    });
  }`,
  'артефакты и обмен');

/* ---------- 5. Конец затянувшейся партии: не заставлять только бить, а усиливать урон ---------- */
rep(`  /* затянувшаяся партия: боты перестают копить мелочь и добивают */
  if (s.round > 30) {
    var finishers = out.filter(function (c) { return c.action === 'attack'; });
    if (finishers.length) return finishers;
    return { action: 'pass', picks: {}, score: 1 };
  }`,
  `  /* затянувшаяся партия: боты предпочитают действия с уроном, но не пропускают ход */
  if (s.round > 30) {
    var dmgActions = out.filter(function (c) {
      return c.action === 'attack' || c.action === 'useArtifact' || c.action === 'ability';
    });
    if (dmgActions.length) return dmgActions;
  }`,
  'затянувшаяся партия');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
