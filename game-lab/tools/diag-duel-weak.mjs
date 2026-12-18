/* Разбор слабых дуэльных пар: чем занимаются персонажи и почему проигрывают. */
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');
const D = require('../arena/cards.js');

const N = Number(process.argv[2] || 200);
const PAIRS = [
  ['omnis', 'etkora'],
  ['omnis', 'borya'],
  ['omnis', 'grigori'],
  ['heil', 'etkora'],
  ['grigori', 'etkora'],
  ['mirai', 'etkora'],
  ['mirai', 'zhulien'],
  ['hrom', 'mirai'],
  ['glyuk', 'mag'],
  ['grog', 'zhulien'],
  ['borya', 'zhulien'],
  ['lyusya', 'zhulien'],
  ['heil', 'zhulien'],
  ['omnis', 'zhulien'],
  ['hrom', 'zhulien'],
  ['etkora', 'zhulien']
];

function charName(id) { return D.CHARACTERS.find(function (c) { return c.id === id; }).name; }

function runPair(a, b, startSeed) {
  const chars = D.CHARACTERS;
  const names = [chars.find(function (c) { return c.id === a; }).name, chars.find(function (c) { return c.id === b; }).name];
  const agg = {};
  for (const nm of names) agg[nm] = { wins: 0, games: 0, acts: { attack: 0, useArtifact: 0, ability: 0, exchange: 0, take: 0, pass: 0 }, dmg: 0, heal: 0, breaks: 0, abilUses: {}, hpEnd: 0, rounds: 0 };

  let seed = startSeed;
  for (let g = 0; g < N; g++) {
    const flip = g % 2 === 1;
    const s = E.newGame({ count: 2, seed: seed++, chars: flip ? [b, a] : [a, b], humanIdx: -1 });
    E.runBotsPick(s, -1);
    let guard = 0;
    let dmg = [0, 0], heal = [0, 0];
    while (!E.isOver(s) && guard++ < 4000) {
      const mv = E.botMove(s, 0.2);
      if (!mv) break;
      const before = s.players.map(function (p) { return p.hp; });
      const actorIdx = s.turn;
      const r = E.apply(s, mv.action, mv.picks);
      if (!r || !r.ok) break;
      for (let i = 0; i < s.players.length; i++) {
        const delta = s.players[i].hp - before[i];
        if (delta < 0) dmg[1 - i] += -delta;
        else if (delta > 0) heal[i] += delta;
      }
      const who = s.players[actorIdx];
      const key = mv.action;
      if (who && who.name && agg[who.name] && agg[who.name].acts[key] !== undefined) {
        agg[who.name].acts[key]++;
      }
      if (mv.action === 'ability' && who && agg[who.name]) {
        const ab = (who.abilities || [])[mv.picks.ability];
        if (ab) agg[who.name].abilUses[ab.name] = (agg[who.name].abilUses[ab.name] || 0) + 1;
      }
    }
    if (!E.isOver(s) || s.winner === null || s.winner === undefined) continue;
    for (let i = 0; i < 2; i++) {
      const nm = s.players[i].name;
      agg[nm].games++;
      agg[nm].dmg += dmg[i];
      agg[nm].heal += heal[i];
      agg[nm].hpEnd += s.players[i].hp;
      agg[nm].rounds += s.round;
      if (s.winner === i) agg[nm].wins++;
      else agg[nm].breaks++;
    }
  }
  return agg;
}

let seed = 2000000;
for (const pair of PAIRS) {
  const agg = runPair(pair[0], pair[1], seed);
  seed += 100000;
  console.log('\n=== ' + charName(pair[0]) + ' vs ' + charName(pair[1]) + ' (' + N + ' партий)');
  for (const nm of Object.keys(agg)) {
    const x = agg[nm];
    const g = x.games || 1;
    const acts = x.acts;
    const totalActs = acts.attack + acts.useArtifact + acts.ability + acts.exchange + acts.pass;
    const abilityTop = Object.entries(x.abilUses).sort(function (p, q) { return q[1] - p[1]; }).slice(0, 5)
      .map(function (p) { return p[0] + ' ' + (p[1] / g).toFixed(1); }).join(', ');
    console.log('  ' + nm + ': побед ' + Math.round(x.wins / g * 100) + '% | кругов ' + (x.rounds / g).toFixed(1) +
      ' | ходов ' + totalActs / g + ': атак ' + (acts.attack / g).toFixed(1) + ', способн ' + (acts.ability / g).toFixed(1) +
      ', артеф ' + (acts.useArtifact / g).toFixed(1) + ', обмен ' + (acts.exchange / g).toFixed(1) +
      ', пропуск ' + (acts.pass / g).toFixed(1) +
      ' | урон ' + (x.dmg / g).toFixed(1) + ', лечение ' + (x.heal / g).toFixed(1) + ', хп в конце ' + (x.hpEnd / g).toFixed(1));
    if (abilityTop) console.log('      способности: ' + abilityTop);
  }
}
