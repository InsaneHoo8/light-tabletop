/* Проверка ловушки: запрет только на владельца */

import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');

const s = E.newGame({ count: 4, seed: 152, chars: ['grog', 'hrom', 'lyusya', 'mag'], humanIdx: 0 });
E.runBotsPick(s, -1);

const g = s.players[0];
g.hand = ['gravitaciya'];
g.mental = 10;
s.turn = 0;
s.phase = 'main';
console.log('ловушка: ' + E.apply(s, 'useArtifact', { artifact: 0 }).text);

const nb = E.neighbors(s, 0)[0];
const v = s.players[nb];
console.log('под запретом: ' + v.name + ' -> ' + s.players[v.noTargetIdx].name);

function tryAs(target, label) {
  s.turn = nb;
  s.phase = 'main';
  s.pendingDeck = null;
  s.pendingChoice = null;
  s.pendingDiscard = null;
  s.pendingPsyhoz = null;
  v.abilities = [{ id: 'x', name: 'тест', cost: 1, target: true, ops: [{ t: 'dmg', who: 'target', n: 2 }] }];
  v.mana = 5;
  const r = E.apply(s, 'ability', { ability: 0, target: target });
  console.log(label + ': ' + (r.ok ? 'разрешено — ' + r.text : 'запрещено — ' + r.text));
}

tryAs(0, 'способность по Грогу (владелец ловушки)');

const other = s.players.filter(function (p) { return p.idx !== nb && p.idx !== 0; })[0].idx;
tryAs(other, 'способность по другому игроку');

/* атака */
s.turn = nb;
s.phase = 'main';
console.log('атака по Грогу: ' + JSON.stringify(E.apply(s, 'attack', { target: 0 })));

/* после хода запрет снимается */
s.turn = nb;
s.phase = 'main';
E.apply(s, 'pass', {});
console.log('после своего хода запрет: ' + v.noTargetIdx);
