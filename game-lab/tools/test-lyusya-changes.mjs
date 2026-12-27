import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');

function fresh(chars, humanIdx) {
  const s = E.newGame({ count: 4, seed: 77, chars, humanIdx: humanIdx === undefined ? -1 : humanIdx });
  E.runBotsPick(s, -1);
  s.turn = 0;
  return s;
}

const ability = id => JSON.parse(JSON.stringify(E.abilityById(id)));

// 1. Хайповый взрыв, Токсичный коммент, Отмена
let s = fresh(['lyusya', 'grigori', 'hrom', 'mirai']);
s.players[0].abilities = [ability('hayp'), ability('toksich'), ability('otmena')];
s.players[0].mana = 8;
const abilityIndex = id => s.players[0].abilities.findIndex(a => a.id === id);
const hp1 = s.players[1].hp;
let r = E.apply(s, 'ability', { ability: abilityIndex('hayp'), target: 1 });
console.log('hayp_ok=' + r.ok + ' dmg=' + (hp1 - s.players[1].hp));
s.turn = 0;
s.players[0].mana = 8;
const hp2 = s.players[1].hp, mana2 = s.players[1].mana, mental2 = s.players[1].mental;
r = E.apply(s, 'ability', { ability: abilityIndex('toksich'), target: 1 });
console.log('toksich_ok=' + r.ok + ' dmg=' + (hp2 - s.players[1].hp) + ' energy=' + (mana2 - s.players[1].mana) + ' mental=' + (mental2 - s.players[1].mental));
s.turn = 0;
s.players[0].mana = 8;
const hp3 = s.players[1].hp;
r = E.apply(s, 'ability', { ability: abilityIndex('otmena'), target: 1 });
console.log('otmena_ok=' + r.ok + ' dmg=' + (hp3 - s.players[1].hp));

// 2. Охота за лайками: 2 урона всем и лечение на фактически снятое здоровье.
s = fresh(['lyusya', 'grigori', 'hrom', 'mirai']);
s.players[0].abilities = [ability('ohota')];
s.players[0].mana = 5;
s.players[0].hp = 10;
s.players[1].shield = 0; s.players[2].shield = 0; s.players[3].shield = 0;
const beforeHp = s.players[0].hp;
const targetHp = [s.players[1].hp, s.players[2].hp, s.players[3].hp];
r = E.apply(s, 'ability', { ability: 0 });
console.log('ohota_ok=' + r.ok + ' heal=' + (s.players[0].hp - beforeHp) + ' damage=' + targetHp.map((hp, i) => hp - s.players[i + 1].hp).join(','));

// 3. Распаковка на стриме: человек выбирает артефакт, затем берёт 3 из колоды.
s = fresh(['lyusya', 'grigori', 'hrom', 'mirai'], 0);
s.players[0].abilities = [ability('raspakovka')];
s.players[0].hand = ['klinok', 'eliksir', 'shchit_drevnih'];
s.players[0].mana = 1;
const beforeHand = s.players[0].hand.slice();
r = E.apply(s, 'ability', { ability: 0 });
console.log('raspakovka_start_ok=' + r.ok + ' pending=' + !!s.pendingDiscard + ' hand=' + s.players[0].hand.join(','));
const chosen = 1;
r = E.apply(s, 'castChoice', { artifact: chosen });
console.log('raspakovka_choice_ok=' + r.ok + ' hand_count=' + s.players[0].hand.length + ' discarded=' + beforeHand[chosen] + ' pending=' + !!s.pendingDiscard);
console.log('raspakovka_hand=' + s.players[0].hand.join(','));
