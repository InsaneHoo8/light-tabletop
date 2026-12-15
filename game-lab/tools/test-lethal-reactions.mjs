import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');
const D = require('../arena/cards.js');

function fresh(charId) {
  const s = E.newGame({ count: 4, seed: 2601, chars: [charId, 'grog', 'hrom', 'lyusya'], humanIdx: 0 });
  E.runBotsPick(s, -1);
  return s;
}
const ab = function (charId, id) {
  return JSON.parse(JSON.stringify(D.CHARACTERS.find(function (c) { return c.id === charId; }).abilities.find(function (a) { return a.id === id; })));
};

/* Жюльен: смертельный и несмертельный */
{
  const s = fresh('zhulien');
  const p = s.players[0];
  p.abilities = [ab('zhulien', 'parirovanie')];
  p.mana = 5; p.hp = 3;
  s.players[1].dmg = 5;
  s.turn = 1; s.phase = 'main';
  const r = E.apply(s, 'attack', { target: 0 });
  console.log('жюльен летальный: ' + (r.ok ? r.text : r.text));
  console.log('  HP ' + p.hp + ', энергия ' + p.mana + ', способностей ' + p.abilities.length + ', у атакующего HP ' + s.players[1].hp);
}

{
  const s = fresh('zhulien');
  const p = s.players[0];
  p.abilities = [ab('zhulien', 'parirovanie')];
  p.mana = 5; p.hp = 10;
  s.players[1].dmg = 5;
  s.turn = 1; s.phase = 'main';
  const r = E.apply(s, 'attack', { target: 0 });
  console.log('жюльен несмертельный 5 при 10 хп: HP ' + p.hp + ', способностей ' + p.abilities.length);
}

/* Боря */
{
  const s = fresh('borya');
  const p = s.players[0];
  p.abilities = [ab('borya', 'pyanaya')];
  p.mana = 5; p.hp = 4;
  s.players[1].dmg = 5;
  s.turn = 1; s.phase = 'main';
  const r = E.apply(s, 'attack', { target: 0 });
  console.log('боря летальный: ' + (r.ok ? r.text : r.text));
  console.log('  HP ' + p.hp + ', энергия ' + p.mana + ', способностей ' + p.abilities.length);
}

{
  const s = fresh('borya');
  const p = s.players[0];
  p.abilities = [ab('borya', 'pyanaya')];
  p.mana = 5; p.hp = 10;
  s.players[1].dmg = 5;
  s.turn = 1; s.phase = 'main';
  const r = E.apply(s, 'attack', { target: 0 });
  console.log('боря несмертельный: HP ' + p.hp + ', способностей ' + p.abilities.length);
}
