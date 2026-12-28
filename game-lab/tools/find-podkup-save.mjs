import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');
const humanPicks = ['overdrive', 'titan', 'shoker', 'sudnyi'];
for (let seed = 1000; seed < 3000; seed += 4) {
  const s = E.newGame({ count: 4, seed, chars: ['mirai', 'hrom', 'grog', 'heil'], fairBots: true, humanIdx: 1 });
  let pi = 0;
  let guard = 0;
  while (s.phase === 'pick' && guard++ < 200) {
    const owner = E.pickOwner(s);
    if (owner === 1) {
      if (pi >= humanPicks.length) break;
      const r = E.pickAbility(s, humanPicks[pi++]);
      if (!r.ok) break;
    } else {
      E.runBotsPick(s, 1);
    }
  }
  if (s.phase !== 'main') continue;
  const mi = s.players[0].abilities.findIndex(a => a.id === 'podkup');
  if (mi < 0) continue;
  s.turn = Math.abs(seed) % 4;
  if (s.turn !== 0) continue;
  const r = E.apply(s, 'ability', { ability: mi, target: 1 });
  if (!r.ok) continue;
  const p = E.apply(s, 'pass', {});
  if (!p.ok) continue;
  if (s.turn !== 1) continue;
  const save = {
    seed,
    chars: ['mirai', 'hrom', 'grog', 'heil'],
    seat: 1,
    picks: humanPicks.slice(0, pi),
    history: [
      { a: 'ability', p: { ability: mi, target: 1 } },
      { a: 'pass', p: {} }
    ],
    stamp: Date.now()
  };
  console.log('FOUNDSEED=' + seed);
  console.log(JSON.stringify(save));
  console.log('HROM noAttack=' + s.players[1].noAttack + ' noAttackAt=' + s.players[1].noAttackAt + ' armed=' + s.players[1].noAttackAtArmed + ' turn=' + s.turn);
  console.log('HROM_ABILITIES=' + s.players[1].abilities.map(a => a.id).join(','));
  break;
}
