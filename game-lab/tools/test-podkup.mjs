import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');

function podkupState(grogAbilityIds) {
  const s = E.newGame({ count: 4, seed: 31, chars: ['mirai', 'grog', 'hrom', 'grigori'], humanIdx: -1 });
  E.runBotsPick(s, -1);
  s.turn = 0;
  s.players[0].abilities = [JSON.parse(JSON.stringify(E.abilityById('podkup')))];
  s.players[0].mana = 5;
  s.players[1].abilities = grogAbilityIds.map(id => JSON.parse(JSON.stringify(E.abilityById(id))));
  s.players[1].mana = 5;
  const r = E.apply(s, 'ability', { ability: 0, target: 1 });
  if (!r.ok) throw new Error('podkup: ' + r.text);
  const end = E.apply(s, 'pass', {});
  if (!end.ok) throw new Error('pass: ' + end.text);
  return s;
}

let s = podkupState(['rev']);
console.log('after_podkup turn=' + s.turn + ' noAttackAt=' + s.players[1].noAttackAt + ' armed=' + s.players[1].noAttackAtArmed + ' noAbilityAt=' + s.players[1].noAbilityAt + ' abilityArmed=' + s.players[1].noAbilityAtArmed);
let r = E.apply(s, 'attack', { target: 0 });
console.log('attack_mirai=' + r.ok + ' ' + r.text);
r = E.apply(s, 'ability', { ability: 0, target: 0 });
console.log('ability_mirai=' + r.ok + ' ' + r.text);
r = E.apply(s, 'pass', {});
console.log('pass=' + r.ok + ' noAbilityAfterEnd=' + s.players[1].noAbilityAt + ' noAttackAfterEnd=' + s.players[1].noAttackAt);

s = podkupState([]);
r = E.apply(s, 'attack', { target: 2 });
console.log('attack_other=' + r.ok + ' ' + r.text);

s = podkupState(['kus']);
r = E.apply(s, 'ability', { ability: 0, target: 2 });
console.log('ability_other=' + r.ok + ' ' + r.text);

s = podkupState(['razmashistyi']);
r = E.apply(s, 'ability', { ability: 0 });
console.log('ability_aoe=' + r.ok + ' ' + r.text);

// 4. Целевая аое-способность Мага: Мирай под Подкупом — можно бить другую цель,
//    даже если аое задевает Мирай.
s = E.newGame({ count: 4, seed: 32, chars: ['mirai', 'mag', 'hrom', 'grigori'], humanIdx: -1 });
E.runBotsPick(s, -1);
s.turn = 0;
s.players[0].abilities = [JSON.parse(JSON.stringify(E.abilityById('podkup')))];
s.players[0].mana = 5;
s.players[1].abilities = [JSON.parse(JSON.stringify(E.abilityById('singulyarnost')))];
s.players[1].mana = 5;
E.apply(s, 'ability', { ability: 0, target: 1 });
E.apply(s, 'pass', {});
const hpMiraiBefore = s.players[0].hp;
r = E.apply(s, 'ability', { ability: 0, target: 2 });
console.log('ability_targeted_aoe_other=' + r.ok + ' mirai_damage=' + (hpMiraiBefore - s.players[0].hp) + ' ' + r.text);
