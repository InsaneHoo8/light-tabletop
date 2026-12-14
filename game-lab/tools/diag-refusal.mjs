/* Ищем партию с отказом движка, как в самопроверке. */

import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');

const check = (function () {
  return null;
})();

for (let i = 0; i < 400; i++) {
  const seed = 555000 + i;
  const s = E.newGame({ count: 4, seed: seed, chars: ['grog', 'hrom', 'lyusya', 'mag'] });
  E.runBotsPick(s, -1);

  let guard = 0;
  while (!E.isOver(s) && guard++ < 2000) {
    const mv = E.botMove(s, 1);
    if (!mv) break;
    const res = E.apply(s, mv.action, mv.picks);
    if (!res.ok) {
      console.log('сид ' + seed + ': отказ на ' + JSON.stringify(mv) + ' -> ' + res.text);
      console.log('игрок ' + s.players[s.turn].name + ', менталка ' + s.players[s.turn].mental + ', рука ' + JSON.stringify(s.players[s.turn].hand));
      process.exit(0);
    }
  }
}
console.log('отказов не найдено');
