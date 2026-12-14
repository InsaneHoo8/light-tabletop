/* Проверка новых механик Мирай */

import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');
const D = require('../arena/cards.js');

const mirai = D.CHARACTERS.find(function (c) { return c.id === 'mirai'; });
const ab = function (id) { return JSON.parse(JSON.stringify(mirai.abilities.find(function (a) { return a.id === id; }))); };

function fresh() {
  const s = E.newGame({ count: 4, seed: 1400, chars: ['mirai', 'grog', 'hrom', 'lyusya'], humanIdx: 0 });
  E.runBotsPick(s, -1);
  return s;
}

/* 1. Подкуп не тратит действие */
{
  const s = fresh();
  const p = s.players[0];
  p.abilities = [ab('podkup')];
  p.mana = 8;
  s.turn = 0; s.phase = 'main';
  const r = E.apply(s, 'ability', { ability: 0, target: 1 });
  console.log('подкуп: ' + r.text.slice(0, 70) + ' | ход ' + s.turn);
}

/* 2. Системный аудит: +2 к урону Мирай, снимается после её следующего хода */
{
  const s = fresh();
  const p = s.players[0];
  p.abilities = [ab('audit')];
  p.mana = 8;
  s.turn = 0; s.phase = 'main';
  const r = E.apply(s, 'ability', { ability: 0, target: 1 });
  console.log('аудит: ' + r.text.slice(0, 80));
  const target = s.players[1];
  console.log('  метка: бонус ' + target.auditBonus + ', владелец ' + target.auditOwner);

  /* атака с уроном 2 должна нанести 4 */
  s.turn = 0; s.phase = 'main';
  const hpBefore = target.hp;
  const atk = E.apply(s, 'attack', { target: 1 });
  console.log('  атака по метке: ' + (out(), '') + hpBefore + ' -> ' + target.hp + ' (ожидали минус 4)');
}
function out() {}

/* 3. Контракт: метка живёт до конца следующего хода Мирай */
{
  const s = fresh();
  const p = s.players[0];
  p.abilities = [ab('kontrakt')];
  p.mana = 8;
  s.turn = 0; s.phase = 'main';
  E.apply(s, 'ability', { ability: 0, target: 1 });
  console.log('контракт: метка ' + s.players[1].marked + ', задержка ' + s.players[1].markDelay);
}

/* 4. Враждебное поглощение: 2 артефакта */
{
  const s = fresh();
  const p = s.players[0];
  p.abilities = [ab('vrazhdebnoe')];
  p.mana = 8;
  s.players[1].hand = ['klinok', 'berserk', 'skaner'];
  s.turn = 0; s.phase = 'main';
  const r = E.apply(s, 'ability', { ability: 0, target: 1 });
  console.log('враждебное: ' + r.text.slice(0, 90));
  console.log('  у цели артефактов: ' + s.players[1].hand.length + ', у Мирай: ' + p.hand.length);
}

/* 5. Инсайдерская сделка: выбор из пулов */
{
  const s = fresh();
  const p = s.players[0];
  p.abilities = [ab('insayd')];
  p.mana = 8;
  p.hand = ['klinok'];
  p.oldDiscard = [{ id: 'x1', name: 'Старая', cost: 1, ops: [] }];
  p.newDiscard = [{ id: 'x2', name: 'Новая', cost: 1, ops: [] }];
  const poolBefore = p.pool.length;
  s.turn = 0; s.phase = 'main';
  const r = E.apply(s, 'ability', { ability: 0 });
  console.log('инсайд: ' + r.text.slice(0, 60) + ' | ожидание: ' + !!s.pendingAbility + ', ход ' + s.turn);
  const r1 = E.apply(s, 'abilityChoice', { card: 0 });
  console.log('  первый выбор: ' + (r1.ok ? r1.text : r1.text));
  const r2 = E.apply(s, 'abilityChoice', { card: 0 });
  console.log('  второй выбор: ' + (r2.ok ? r2.text : r2.text));
  console.log('  пул: было ' + poolBefore + ', стало ' + p.pool.length + '; способностей в руке ' + p.abilities.length);
}

/* 6. Шантаж */
{
  const s = fresh();
  const p = s.players[0];
  p.abilities = [ab('shantazh')];
  p.mana = 8;
  s.players[1].mental = 1;
  s.players[1].hand = ['klinok'];
  s.turn = 0; s.phase = 'main';
  const r = E.apply(s, 'ability', { ability: 0, target: 1 });
  console.log('шантаж (у цели 1 менталка и артефакт): ' + (r.ok ? r.text.slice(0, 80) : r.text));
  console.log('  выбор доступен: ' + JSON.stringify(s.pendingChoice && s.pendingChoice.available));
  const r2 = E.apply(s, 'targetChoice', { choice: 0 });
  console.log('  отдаёт: ' + (r2.ok ? r2.text : r2.text));
  console.log('  менталка Мирай ' + p.mental + ', цели ' + s.players[1].mental);
}

{
  const s = fresh();
  const p = s.players[0];
  p.abilities = [ab('shantazh')];
  p.mana = 8;
  s.players[1].mental = 0;
  s.players[1].hand = ['klinok'];
  s.turn = 0; s.phase = 'main';
  const r = E.apply(s, 'ability', { ability: 0, target: 1 });
  console.log('шантаж (нет менталки): ' + (r.ok ? r.text.slice(0, 110) : r.text));
}
