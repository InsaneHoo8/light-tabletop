/* Ищем партию с отказом движка на сидах самопроверки. */

import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');

for (let i = 0; i < 200; i++) {
  const seed = 300000 + i;
  const s = E.newGame({ count: 4, seed: seed });
  E.runBotsPick(s, -1);

  let guard = 0;
  while (!E.isOver(s) && guard++ < 2000) {
    const mv = E.botMove(s, 1);
    if (!mv) break;
    const r = E.apply(s, mv.action, mv.picks);
    if (!r.ok) {
      const p = s.players[s.turn];
      console.log('сид ' + seed + ': отказ "' + r.text + '" на ' + JSON.stringify(mv));
      console.log('игрок ' + p.name + ', менталка ' + p.mental + ', энергия ' + p.mana + ', рука ' + JSON.stringify(p.hand) + ', способности ' + JSON.stringify(p.abilities.map(function (a) { return a.name; })));
      process.exit(0);
    }
  }
}
console.log('отказов не найдено');
