/* Играет партию за Григория разумной политикой и печатает весь ход событий.

   node game-lab/tools/play-grigori.mjs [зерно]
*/

import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');
const D = require('../arena/cards.js');

const seed = Number(process.argv[2] || 424242);

const s = E.newGame({ count: 4, seed: seed, chars: ['grigori', 'hrom', 'glyuk', 'mag'] });
const me = 0;

E.runBotsPick(s, -1);
while (s.phase === 'pick' && E.pickOwner(s) !== me) E.runBotsPick(s, me);

/* сбор руки: берём самое полезное по простой оценке */
function pickBest() {
  const pool = E.pickOptions(s);
  let best = 0;
  for (let i = 1; i < pool.length; i++) {
    const a = score(pool[i], s.players[me]);
    const b = score(pool[best], s.players[me]);
    if (a > b) best = i;
  }
  const res = E.pickAbility(s, pool[best].id);
  if (!res.ok) throw new Error('не смог взять карту: ' + res.text);
  while (s.phase === 'pick' && E.pickOwner(s) !== me) E.runBotsPick(s, me);
}

function score(ab, p) {
  let v = 0;
  const ops = ab.modes ? ab.modes.flatMap(function (m) { return m.ops || []; }) : (ab.ops || []);
  for (const op of ops) {
    if (op.t === 'dmg') v += (op.n || 0) * 2;
    if (op.t === 'heal') v += (op.n || 0) * 1.5;
    if (op.t === 'shield') v += (op.n || 0) * 1.2;
    if (op.t === 'extraAction') v += 6;
    if (op.t === 'skip') v += 5;
    if (op.t === 'stealArtifact' || op.t === 'drawArtifact') v += 3;
    if (op.t === 'energy' && (op.who === 'self' || !op.who)) v += (op.n || 0) * 1.2;
    if (op.t === 'buff') v += (op.n || 0) * 2;
  }
  v -= (ab.cost || 0) * 0.7;
  return v;
}

while (s.phase === 'pick') pickBest();

let step = 0;
const log = [];

function snapshot(label) {
  const row = s.players.map(function (p) {
    return p.name + ' ' + p.hp + '/' + p.maxHp + ' э' + p.mana + ' м' + p.mental + ' щ' + p.shield + ' арт' + p.hand.length + ' сп' + p.abilities.length;
  }).join(' | ');
  console.log('\n== ' + label + ' (круг ' + s.round + ', ход ' + s.players[s.turn].name + ')');
  console.log('   ' + row);
}

snapshot('начало');

while (!E.isOver(s) && step < 200) {
  step++;
  const p = s.players[s.turn];

  /* свои ходы играем политикой, чужие — движком */
  if (s.turn !== me) {
    const mv = E.botMove(s, 0.6);
    if (!mv) break;
    const res = E.apply(s, mv.action, mv.picks);
    if (!res.ok) { console.log('ОТКАЗ бота: ' + res.text); break; }
    console.log(p.name + ': ' + res.text);
    continue;
  }

  /* сначала бесплатный артефакт */
  if (!p.tookArtifact && (s.deck.length || s.oldDiscard.length) && p.hand.length < p.artifactLimit) {
    const takeRes = E.apply(s, 'take', {});
    if (takeRes.ok) { console.log('Вы: ' + takeRes.text); continue; }
  }

  const move = chooseMove(p);
  if (!move) { const r = E.apply(s, 'pass', {}); console.log('Вы: ' + r.text); continue; }

  const res = E.apply(s, move.action, move.picks);
  if (!res.ok) {
    console.log('ОТКАЗ: ' + res.text + ' (' + JSON.stringify(move) + ')');
    /* если политика предложила недопустимое — просто пропускаем ход */
    const pass = E.apply(s, 'pass', {});
    console.log('Вы: ' + (pass.ok ? pass.text : 'не смог даже пропустить'));
  } else {
    console.log('Вы: ' + res.text);
  }

  /* разбираем отложенные выборы */
  let guard = 0;
  while (guard++ < 10) {
    if (s.pendingDeck) {
      const cards = s.pendingDeck.cards.map(function (id) { return E.artifactById(id); });
      let bestIdx = 0;
      for (let i = 1; i < cards.length; i++) if (cards[i].cost > cards[bestIdx].cost) bestIdx = i;
      const r = E.apply(s, 'deckChoice', { card: bestIdx });
      console.log('  выбор из колоды: ' + (r.ok ? r.text : r.text));
      continue;
    }
    if (s.pendingDiscard) {
      const r = E.apply(s, 'castChoice', { artifact: p.hand.length - 1 });
      console.log('  выбор сброса: ' + (r.ok ? r.text : r.text));
      continue;
    }
    if (s.pendingChoice && s.pendingChoice.target === me) {
      /* отдать ресурсы дешевле, если они есть */
      const useResources = p.mental >= 3 && p.hand.length > 0;
      const r = E.apply(s, 'targetChoice', { choice: useResources ? 0 : 1 });
      console.log('  шантаж: ' + (r.ok ? r.text : r.text));
      continue;
    }
    if (s.pendingSkip) {
      const r = E.apply(s, 'releaseSkip', { use: false });
      console.log('  пропуск: ' + (r.ok ? r.text : r.text));
      continue;
    }
    break;
  }
}

snapshot('конец');
console.log('\nитог: фаза ' + s.phase + ', победитель ' + (s.winner !== null ? s.players[s.winner].name : 'нет') + ', кругов ' + s.round);

/* политика */
function chooseMove(p) {
  const alive = s.players.filter(function (q) { return q.alive && q.idx !== p.idx; });
  if (!alive.length) return null;

  const neighborsNow = E.neighbors(s, p.idx);
  const targets = neighborsNow.filter(function (i) { return s.players[i].alive; });

  /* добить, если можем */
  const attackDmg = p.dmg + (p.hand.length >= 3 ? 1 : 0);
  for (const t of targets) {
    if (s.players[t].hp <= attackDmg) return { action: 'attack', picks: { target: t } };
  }

  /* сильная способность по слабейшему */
  let bestAbility = null;
  p.abilities.forEach(function (ab, i) {
    if (p.mana < (ab.cost || 0)) return;
    const def = ab.modes ? ab.modes[0] : ab;
    const ops = def.ops || [];
    const dmg = ops.filter(function (o) { return o.t === 'dmg' && o.who !== 'self'; })
      .reduce(function (sum, o) { return sum + (o.n || 0); }, 0);
    if (!dmg) return;
    const needTarget = ops.some(function (o) { return o.who === 'target'; });
    const victim = weakestTarget(needTarget);
    if (!victim) return;
    const value = dmg - (ab.cost || 0) - (ops.some(function (o) { return o.t === 'dmg' && o.who === 'self'; }) ? 2 : 0);
    if (!bestAbility || value > bestAbility.value) {
      bestAbility = {
        value: value,
        action: 'ability',
        picks: needTarget ? { ability: i, target: victim } : { ability: i }
      };
    }
  });

  if (bestAbility && bestAbility.value > 2) return { action: bestAbility.action, picks: bestAbility.picks };

  /* щит или лечение, если здоровья мало */
  if (p.hp <= p.maxHp * 0.5) {
    for (let i = 0; i < p.abilities.length; i++) {
      const ab = p.abilities[i];
      if (p.mana < (ab.cost || 0)) continue;
      const ops = (ab.modes ? ab.modes[0] : ab).ops || [];
      const heal = ops.some(function (o) { return o.t === 'heal'; });
      const shield = ops.some(function (o) { return o.t === 'shield'; });
      if (heal || shield) return { action: 'ability', picks: { ability: i } };
    }
  }

  /* артефакт по делу */
  for (let i = 0; i < p.hand.length; i++) {
    const art = E.artifactById(p.hand[i]);
    const ops = art.ops || [];
    const dmg = ops.filter(function (o) { return o.t === 'dmg' && o.who !== 'self'; })
      .reduce(function (sum, o) { return sum + (o.n || 0); }, 0);
    const needTarget = ops.some(function (o) { return o.who === 'target'; });
    const price = art.world === p.world ? 0 : (art.cost || 0);
    if (dmg && p.mental >= price) {
      const victim = weakestTarget(needTarget);
      if (victim) return { action: 'useArtifact', picks: needTarget ? { artifact: i, target: victim } : { artifact: i } };
    }
  }

  if (targets.length) {
    const victim = targets.slice().sort(function (a, b) { return s.players[a].hp - s.players[b].hp; })[0];
    return { action: 'attack', picks: { target: victim } };
  }

  return null;
}

function weakestTarget(needTarget) {
  const all = s.players.filter(function (q) { return q.alive && q.idx !== me; });
  if (!all.length) return null;
  if (needTarget) {
    all.sort(function (a, b) { return a.hp - b.hp; });
    return all[0].idx;
  }
  const nb = E.neighbors(s, me).filter(function (i) { return s.players[i].alive; });
  if (!nb.length) return null;
  return nb.slice().sort(function (a, b) { return s.players[a].hp - s.players[b].hp; })[0];
}
