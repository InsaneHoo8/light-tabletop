import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');
const D = require('../arena/cards.js');

function fresh(charId) {
  const s = E.newGame({ count: 4, seed: 2701, chars: [charId, 'grog', 'hrom', 'lyusya'], humanIdx: 0 });
  E.runBotsPick(s, -1);
  return s;
}
const ab = function (charId, id) {
  return JSON.parse(JSON.stringify(D.CHARACTERS.find(function (c) { return c.id === charId; }).abilities.find(function (a) { return a.id === id; })));
};

/* Жюльен: ручное парирование после несмертельного урона */
{
  const s = fresh('zhulien');
  const p = s.players[0];
  p.abilities = [ab('zhulien', 'parirovanie')];
  p.mana = 5; p.hp = 20;
  s.players[1].dmg = 5;
  s.turn = 1; s.phase = 'main';
  E.apply(s, 'attack', { target: 0 });
  console.log('жюльен после удара: HP ' + p.hp + ', lastDamage ' + p.lastDamage + ', lastAttacker ' + p.lastAttacker);
  s.turn = 0; s.phase = 'main';
  const r = E.apply(s, 'ability', { ability: 0 });
  console.log('ручное парирование: ' + (r.ok ? r.text.slice(0, 130) : r.text));
  console.log('  HP Жюльена ' + p.hp + ', HP Грога ' + s.players[1].hp + ', ход ' + s.turn);
}

/* Боря: ручная пьяная траектория */
{
  const s = fresh('borya');
  const p = s.players[0];
  p.abilities = [ab('borya', 'pyanaya')];
  p.mana = 5; p.hp = 20;
  s.players[1].dmg = 5;
  s.turn = 1; s.phase = 'main';
  E.apply(s, 'attack', { target: 0 });
  console.log('боря после удара: HP ' + p.hp + ', lastDamage ' + p.lastDamage);
  s.turn = 0; s.phase = 'main';
  const r = E.apply(s, 'ability', { ability: 0, target: 2 });
  console.log('ручная траектория: ' + (r.ok ? r.text.slice(0, 130) : r.text));
  console.log('  HP Бори ' + p.hp + ', HP Хрома ' + s.players[2].hp);
}

/* Авто на смертельном всё ещё работает */
{
  const s = fresh('borya');
  const p = s.players[0];
  p.abilities = [ab('borya', 'pyanaya')];
  p.mana = 5; p.hp = 3;
  s.players[1].dmg = 5;
  s.turn = 1; s.phase = 'main';
  const r = E.apply(s, 'attack', { target: 0 });
  console.log('авто на смертельном: ' + (r.ok ? r.text.slice(0, 100) : r.text) + ' | HP ' + p.hp);
}
