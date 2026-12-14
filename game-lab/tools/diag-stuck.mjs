/* Смотрим, что происходит в зависшей партии. */

import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');

const s = E.newGame({ count: 4, seed: 300011 });
E.runBotsPick(s, -1);

let guard = 0;
const log = [];
while (!E.isOver(s) && guard++ < 600) {
  const mv = E.botMove(s, 1);
  if (!mv) break;
  const r = E.apply(s, mv.action, mv.picks);
  log.push(s.players[s.turn].name + ' -> ' + mv.action + ': ' + (r.ok ? r.text.slice(0, 90) : 'ОТКАЗ ' + r.text));
  if (!r.ok) break;
}

console.log('действий: ' + guard + ', круг ' + s.round);
log.slice(-12).forEach(function (l) { console.log('  ' + l); });
console.log('живые: ' + s.players.map(function (p) { return p.name + ' ' + (p.alive ? p.hp : 'выбыл') + ' щит ' + p.shield + ' ловушка ' + p.noTargetIdx; }).join(' | '));
