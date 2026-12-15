/* Проверка новых механик героев */

import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');
const D = require('../arena/cards.js');

function fresh(chars, humanIdx) {
  const s = E.newGame({ count: 4, seed: 2201, chars: chars, humanIdx: humanIdx });
  E.runBotsPick(s, -1);
  return s;
}

/* 1. Закуска: выбор двух артефактов */
{
  const s = fresh(['borya', 'grog', 'hrom', 'mag'], 0);
  const p = s.players[0];
  p.abilities = [JSON.parse(JSON.stringify(D.CHARACTERS.find(c => c.id === 'borya').abilities.find(a => a.id === 'zakuska')))];
  p.mana = 5;
  p.hand = ['klinok', 'berserk', 'skaner'];
  p.hp = 20; p.mental = 2;
  s.turn = 0; s.phase = 'main';
  const r = E.apply(s, 'ability', { ability: 0 });
  console.log('закуска: ' + (r.ok ? r.text.slice(0, 70) : r.text));
  console.log('  ожидание выбора: ' + !!s.pendingDiscard + ', взять ' + (s.pendingDiscard && s.pendingDiscard.take));
  E.apply(s, 'castChoice', { artifact: 0 });
  const r2 = E.apply(s, 'castChoice', { artifact: 2 });
  console.log('  выбор двух: ' + (r2.ok ? r2.text.slice(0, 130) : r2.text));
  console.log('  HP ' + p.hp + ', менталка ' + p.mental + ', артефактов ' + p.hand.length);
}

/* 2. Закуска без двух артефактов */
{
  const s = fresh(['borya', 'grog', 'hrom', 'mag'], 0);
  const p = s.players[0];
  p.abilities = [JSON.parse(JSON.stringify(D.CHARACTERS.find(c => c.id === 'borya').abilities.find(a => a.id === 'zakuska')))];
  p.mana = 5; p.hand = ['klinok'];
  s.turn = 0; s.phase = 'main';
  console.log('закуска с 1 артефактом: ' + JSON.stringify(E.apply(s, 'ability', { ability: 0 })));
}

/* 3. Подмена трафика: выбор у цели */
{
  const s = fresh(['glyuk', 'grog', 'hrom', 'mag'], 0);
  const p = s.players[0];
  p.abilities = [JSON.parse(JSON.stringify(D.CHARACTERS.find(c => c.id === 'glyuk').abilities.find(a => a.id === 'podmena')))];
  p.mana = 5;
  s.players[1].hand = ['klinok', 'berserk', 'skaner'];
  s.turn = 0; s.phase = 'main';
  const r = E.apply(s, 'ability', { ability: 0, target: 1 });
  console.log('подмена: ' + (r.ok ? r.text.slice(0, 80) : r.text));
  console.log('  ожидание выбора у цели: ' + !!s.pendingDiscard + ', from ' + (s.pendingDiscard && s.pendingDiscard.pickFrom));
  const r2 = E.apply(s, 'castChoice', { artifact: 1 });
  console.log('  сброс: ' + (r2.ok ? r2.text.slice(0, 120) : r2.text));
  console.log('  у цели осталось: ' + s.players[1].hand.join(', '));
}

/* 4. Пьяная траектория */
{
  const s = fresh(['borya', 'grog', 'hrom', 'mag'], 0);
  const p = s.players[0];
  p.abilities = [JSON.parse(JSON.stringify(D.CHARACTERS.find(c => c.id === 'borya').abilities.find(a => a.id === 'pyanaya')))];
  p.mana = 8;
  p.hp = 20;
  s.players[1].dmg = 3;
  s.turn = 1; s.phase = 'main';
  E.apply(s, 'attack', { target: 0 });
  console.log('Боря получил урон, lastDamage=' + p.lastDamage + ', lastAttacker=' + p.lastAttacker);

  s.turn = 0; s.phase = 'main';
  const r = E.apply(s, 'ability', { ability: 0, target: 1 });
  console.log('траектория в автора: ' + JSON.stringify(r).slice(0, 100));
  const r2 = E.apply(s, 'ability', { ability: 0, target: 2 });
  console.log('траектория в другого: ' + (r2.ok ? r2.text.slice(0, 140) : r2.text));
  console.log('  HP Бори ' + p.hp + ', HP Хрома ' + s.players[2].hp);
}

/* 5. Овердрайв и артефакты */
{
  const s = fresh(['hrom', 'grog', 'lyusya', 'mag'], 0);
  const p = s.players[0];
  p.abilities = [JSON.parse(JSON.stringify(D.CHARACTERS.find(c => c.id === 'hrom').abilities.find(a => a.id === 'overdrive')))];
  p.mana = 8;
  s.turn = 0; s.phase = 'main';
  E.apply(s, 'ability', { ability: 0 });
  console.log('овердрайв: бафф ' + p.buff);
  /* кибер-артефакт */
  p.hand = ['roy', 'klinok'];
  p.mental = 8;
  const before = s.players.map(x => x.hp);
  const r = E.apply(s, 'useArtifact', { artifact: 0 });
  console.log('рой (кибер) при баффе: ' + (r.ok ? r.text.slice(0, 100) : r.text));
  console.log('  урон остальным: ' + s.players.map((x, i) => before[i] - x.hp).join('/'));
}

/* 6. Перезагрузка снимает дебаффы */
{
  const s = fresh(['glyuk', 'grog', 'hrom', 'mag'], 0);
  const p = s.players[0];
  p.abilities = [JSON.parse(JSON.stringify(D.CHARACTERS.find(c => c.id === 'glyuk').abilities.find(a => a.id === 'perezagruzka')))];
  p.mana = 5;
  p.skipNext = 1; p.noAttack = 1; p.noAbilities = 1; p.weakened = 2; p.tax = 1;
  s.turn = 0; s.phase = 'main';
  const r = E.apply(s, 'ability', { ability: 0 });
  console.log('перезагрузка: ' + (r.ok ? r.text.slice(0, 120) : r.text));
  console.log('  после: skip ' + p.skipNext + ', noAttack ' + p.noAttack + ', noAbilities ' + p.noAbilities + ', weakened ' + p.weakened + ', энергия ' + p.mana);
}
