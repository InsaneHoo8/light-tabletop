import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');
const D = require('../arena/cards.js');

function baseState() {
  const s = E.newGame({ count: 4, seed: 91, chars: ['mirai', 'hrom', 'grog', 'heil'], humanIdx: -1 });
  E.runBotsPick(s, -1);
  s.turn = 1;
  return s;
}

function giveAbility(p, ownerId, abilityId) {
  const c = D.CHARACTERS.find(x => x.id === ownerId);
  const a = c.abilities.find(x => x.id === abilityId);
  p.abilities = [JSON.parse(JSON.stringify(a))];
  p.mana = 8;
  p.mental = 5;
}

// 1) Три разных героя: способность-пропуск, артефакт-пропуск, снова способность.
let s = baseState();
giveAbility(s.players[1], 'omnis', 'peregruzka');
let r = E.apply(s, 'ability', { ability: 0, target: 0 });
console.log('skip1=' + r.ok + ' ' + r.text + ' chain=' + JSON.stringify(s.players[0].antiChain));
E.apply(s, 'pass', {});
s.players[2].hand = ['zamorozka'];
s.players[2].mana = 8;
s.players[2].mental = 5;
r = E.apply(s, 'useArtifact', { artifact: 0, target: 0 });
console.log('skip_artifact=' + r.ok + ' ' + r.text + ' chain=' + JSON.stringify(s.players[0].antiChain));
E.apply(s, 'pass', {});
giveAbility(s.players[3], 'omnis', 'peregruzka');
r = E.apply(s, 'ability', { ability: 0, target: 0 });
console.log('skip3=' + r.ok + ' pend=' + s.players[0].antiPending + ' choice=' + s.players[0].antiChoicePending + ' chain=' + JSON.stringify(s.players[0].antiChain));

// 2) Одна карта бьёт и пропускает ход: должна считаться один раз.
s = baseState();
for (let i = 1; i <= 3; i++) giveAbility(s.players[i], 'etkora', 'boli');
for (let i = 1; i <= 3; i++) {
  r = E.apply(s, 'ability', { ability: 0, target: 0 });
  console.log('boli' + i + '=' + r.ok + ' turn=' + s.turn + ' chain=' + JSON.stringify(s.players[0].antiChain) + ' pend=' + s.players[0].antiPending + ' choice=' + s.players[0].antiChoicePending);
}
