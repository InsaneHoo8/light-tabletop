import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');
const D = require('../arena/cards.js');

let shown = 0;
const chars = D.CHARACTERS.map(function (c) { return c.id; });
for (let seed = 501; seed < 551 && shown < 8; seed++) {
  const s = E.newGame({ count: 4, seed: seed, chars: [chars[(seed + 3) % 12], chars[seed % 12], chars[(seed + 1) % 12], chars[(seed + 2) % 12]], humanIdx: -1 });
  E.runBotsPick(s, -1);
  let guard = 0;
  while (!E.isOver(s) && guard++ < 3000) {
    const alive = s.players.filter(function (p) { return p.alive; });
    const p = s.players[s.turn];
    const mv = E.botMove(s, 0);
    if (!mv) break;
    if (alive.length === 2 && mv.action === 'pass' && shown < 8) {
      const cand = E.candidates(s, p);
      shown++;
      console.log('ПАС круг ' + s.round + ': ' + p.name + ' | хп ' + p.hp + ' эн ' + p.mana + ' мен ' + p.mental +
        ' | спос ' + p.abilities.map(function (a) { return a.name; }).join(',') +
        ' | арт ' + p.hand.length + ' | noAttack ' + p.noAttack + ' noAbilities ' + p.noAbilities + ' noArtifacts ' + p.noArtifacts +
        ' noTargetIdx ' + p.noTargetIdx + ' | кандидатов ' + cand.length + ' | действия ' + cand.map(function (c) { return c.action + ':' + Math.round(c.score * 10) / 10; }).slice(0, 12).join(', '));
    }
    const r = E.apply(s, mv.action, mv.picks || {});
    if (!r.ok) break;
  }
}
