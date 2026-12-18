import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');
const D = require('../arena/cards.js');

function fresh(charId) {
  const s = E.newGame({ count: 4, seed: 4001, chars: [charId, 'grog', 'hrom', 'lyusya'], humanIdx: 0 });
  E.runBotsPick(s, -1);
  return s;
}
function card(charId, id) {
  return JSON.parse(JSON.stringify(D.CHARACTERS.find(function (c) { return c.id === charId; }).abilities.find(function (a) { return a.id === id; })));
}

/* 1. Жюльен: удар от двух авторов, выбор одного */
{
  const s = fresh('zhulien');
  const p = s.players[0];
  p.hp = 25;
  s.players[1].dmg = 5;
  s.players[2].dmg = 3;
  s.turn = 1; s.phase = 'main'; E.apply(s, 'attack', { target: 0 });
  s.turn = 2; s.phase = 'main'; E.apply(s, 'attack', { target: 0 });
  console.log('жюльен: lastHitBy=' + JSON.stringify(p.lastHitBy) + ', хп ' + p.hp);
  p.abilities = [card('zhulien', 'parirovanie')];
  p.mana = 9;
  const bad = E.apply(s, 'ability', { ability: 0, target: 3 });
  console.log('  парирование на Люсю (не била): ' + JSON.stringify(bad));
  s.turn = 0; s.phase = 'main';
  const hp1 = s.players[1].hp;
  const r = E.apply(s, 'ability', { ability: 0, target: 1 });
  console.log('  парирование на Грога: ' + (r.ok ? r.text.slice(0, 200) : r.text));
  console.log('  хп Жюльена ' + p.hp + ', Грог ' + hp1 + ' -> ' + s.players[1].hp + ', осталось lastHitBy ' + JSON.stringify(p.lastHitBy));
}

/* 2. Боря: выбирает автора, лечится, бьёт двух других */
{
  const s = fresh('borya');
  const p = s.players[0];
  p.hp = 20;
  s.players[1].dmg = 5;
  s.players[2].dmg = 3;
  s.turn = 1; s.phase = 'main'; E.apply(s, 'attack', { target: 0 });
  s.turn = 2; s.phase = 'main'; E.apply(s, 'attack', { target: 0 });
  console.log('боря: lastHitBy=' + JSON.stringify(p.lastHitBy) + ', хп ' + p.hp);
  p.abilities = [card('borya', 'pyanaya')];
  p.mana = 9;
  const hpBefore = s.players.map(function (q) { return q.hp; });
  s.turn = 0; s.phase = 'main';
  const r = E.apply(s, 'ability', { ability: 0, target: 1 });
  console.log('  траектория через Грога: ' + (r.ok ? r.text.slice(0, 260) : r.text));
  console.log('  хп: ' + hpBefore.join('/') + ' -> ' + s.players.map(function (q) { return q.hp; }).join('/'));
}
