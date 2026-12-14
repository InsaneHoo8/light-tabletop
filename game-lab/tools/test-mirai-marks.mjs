/* Проверка срока меток Мирай */

import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');
const D = require('../arena/cards.js');

const mirai = D.CHARACTERS.find(function (c) { return c.id === 'mirai'; });
const ab = function (id) { return JSON.parse(JSON.stringify(mirai.abilities.find(function (a) { return a.id === id; }))); };

const s = E.newGame({ count: 4, seed: 1501, chars: ['mirai', 'grog', 'hrom', 'lyusya'], humanIdx: 0 });
E.runBotsPick(s, -1);

const p = s.players[0];
p.abilities = [ab('audit'), ab('kontrakt')];
p.mana = 10;
p.hp = 18;

s.turn = 0; s.phase = 'main';
E.apply(s, 'ability', { ability: 0, target: 1 });
console.log('после аудита: бонус ' + s.players[1].auditBonus + ', задержка ' + s.players[1].auditDelay + ', ход ' + s.turn);

/* чужие ходы */
for (let k = 0; k < 3; k++) {
  if (s.turn === 0) break;
  s.phase = 'main';
  if (s.pendingDeck || s.pendingChoice || s.pendingDiscard || s.pendingPsyhoz) break;
  E.apply(s, 'pass', {});
}

console.log('настал ход Мирай: ' + s.turn + ', бонус ' + s.players[1].auditBonus + ', задержка ' + s.players[1].auditDelay);

/* её ход: атака по цели, урон должен быть 4, а после хода метка исчезает */
s.phase = 'main';
const target = s.players[1];
const hpBefore = target.hp;
const atk = E.apply(s, 'attack', { target: 1 });
console.log('атака: ' + hpBefore + ' -> ' + target.hp + ' (ждали минус 4)');
console.log('после хода: бонус ' + target.auditBonus + ', владелец ' + target.auditOwner);
