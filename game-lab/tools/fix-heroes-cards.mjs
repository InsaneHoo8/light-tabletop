import fs from 'node:fs';

const p = 'game-lab/arena/cards.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) { console.log('ПРОПУСК: ' + label); return; }
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* Хром */
rep("{ id: 'overdrive', name: 'Овердрайв', cost: 1, desc: 'на следующем ходу добавляет две единицы к урону атаки или боевой способности', ops: [{ t: 'buff', n: 2 }] }",
  "{ id: 'overdrive', name: 'Овердрайв', cost: 1, desc: 'на следующем ходу добавляет 2 единицы к урону обычной атаки и своих способностей; на артефакты, кроме киберпанка, не действует', ops: [{ t: 'buff', n: 2 }] }",
  'Хром: овердрайв');

/* Глюк */
rep("{ id: 'vzlom', name: 'Взлом протокола', cost: 2, target: true, desc: 'цель сбрасывает одну способность, у неё минус одна энергия'",
  "{ id: 'vzlom', name: 'Взлом протокола', cost: 2, target: true, freeAction: true, desc: 'не расходует действие; цель сбрасывает одну способность, у неё минус одна энергия'",
  'Глюк: взлом протокола');

rep("{ id: 'faervol', name: 'Фаервол', cost: 2, desc: 'пять щита; когда щит разрушают, все игроки теряют по одной энергии', ops: [{ t: 'shield', n: 5, punishAll: 1 }] }",
  "{ id: 'faervol', name: 'Фаервол', cost: 2, desc: 'три щита; когда щит разрушают, все игроки теряют по одной энергии', ops: [{ t: 'shield', n: 3, punishAll: 1 }] }",
  'Глюк: фаервол');

rep("{ id: 'virus', name: 'Вирусная инъекция', cost: 2, target: true, desc: 'цель не может применять артефакты и способности до вашего следующего хода'",
  "{ id: 'virus', name: 'Вирусная инъекция', cost: 2, target: true, freeAction: true, desc: 'не расходует действие; цель не может применять артефакты и способности до вашего следующего хода'",
  'Глюк: вирусная инъекция');

rep("{ id: 'podmena', name: 'Подмена трафика', cost: 1, target: true, desc: 'цель сбрасывает выбранный артефакт', ops: [{ t: 'discardArtifact', who: 'target' }, { t: 'look', who: 'target' }] }",
  "{ id: 'podmena', name: 'Подмена трафика', cost: 1, target: true, freeAction: true, chooseTargetDiscard: true, desc: 'не расходует действие; цель сбрасывает выбранный артефакт', ops: [{ t: 'discardArtifact', who: 'target' }, { t: 'look', who: 'target' }] }",
  'Глюк: подмена трафика');

rep("{ id: 'perezagruzka', name: 'Аварийная перезагрузка', cost: 1, desc: 'снимает контроль и запреты, даёт три энергии', ops: [{ t: 'purge' }, { t: 'energy', who: 'self', n: 3 }] }",
  "{ id: 'perezagruzka', name: 'Аварийная перезагрузка', cost: 2, desc: 'снимает пропуск хода и все дебаффы, даёт 4 энергии', ops: [{ t: 'purge', all: true }, { t: 'energy', who: 'self', n: 4 }] }",
  'Глюк: аварийная перезагрузка');

/* Боря */
rep("{ id: 'zakuska', name: 'Закуска', cost: 1, needArtifacts: 2, desc: 'сбрасывает два артефакта, лечит четыре здоровья и одну менталку', ops: [{ t: 'discardArtifact', who: 'self', n: 2 }, { t: 'heal', who: 'self', n: 4 }, { t: 'mental', who: 'self', n: 1 }] }",
  "{ id: 'zakuska', name: 'Закуска', cost: 1, needArtifacts: 2, chooseDiscard: true, chooseDiscardCount: 2, desc: 'выберите и сбросьте 2 артефакта: лечит 5 здоровья и 2 менталки', ops: [{ t: 'discardArtifact', who: 'self', n: 2 }, { t: 'heal', who: 'self', n: 5 }, { t: 'mental', who: 'self', n: 2 }] }",
  'Боря: закуска');

rep("{ id: 'pyanaya', name: 'Пьяная траектория', cost: 2, reaction: true, desc: 'реакция: входящий направленный урон перенаправляется в соседа атакующего', ops: [{ t: 'redirect' }] }",
  "{ id: 'pyanaya', name: 'Пьяная траектория', cost: 2, target: true, reflectLast: true, desc: 'возвращает здоровье на величину последнего полученного урона и направляет этот урон в выбранную цель, кроме автора урона', ops: [{ t: 'reflectLast' }] }",
  'Боря: пьяная траектория');

rep("{ id: 'draka', name: 'Драка со столбом', cost: 2, desc: 'по четыре урона обоим соседям и два себе', ops: [{ t: 'dmg', who: 'neighbors', n: 4 }, { t: 'dmg', who: 'self', n: 2, pierce: true }] }",
  "{ id: 'draka', name: 'Драка со столбом', cost: 2, desc: 'по 5 урона обоим соседям и 2 себе', ops: [{ t: 'dmg', who: 'neighbors', n: 5 }, { t: 'dmg', who: 'self', n: 2, pierce: true }] }",
  'Боря: драка со столбом');

rep("{ id: 'sindrom', name: 'Похмельный синдром', cost: 3, target: true, desc: 'четыре урона цели и минус две менталки', ops: [{ t: 'dmg', who: 'target', n: 4 }, { t: 'mental', who: 'target', n: -2 }] }",
  "{ id: 'sindrom', name: 'Похмельный синдром', cost: 3, target: true, desc: 'четыре урона цели и минус 3 менталки', ops: [{ t: 'dmg', who: 'target', n: 4 }, { t: 'mental', who: 'target', n: -3 }] }",
  'Боря: похмельный синдром');

/* Люся */
rep("{ id: 'strim', name: 'Стрим на миллион', cost: 2, desc: 'все остальные теряют по две энергии и по две менталки', ops: [{ t: 'energy', who: 'others', n: -1 }, { t: 'mental', who: 'others', n: -1 }] }",
  "{ id: 'strim', name: 'Стрим на миллион', cost: 2, freeAction: true, desc: 'не расходует действие; все остальные теряют по 3 энергии и по 2 менталки', ops: [{ t: 'energy', who: 'others', n: -3 }, { t: 'mental', who: 'others', n: -2 }] }",
  'Люся: стрим');

rep("{ id: 'donat', name: 'Донатный щит', cost: 2, desc: 'шесть щита при двух артефактах в руке, иначе три', ops: [{ t: 'shield', n: 6, lessIfFewArtifacts: 3, richAt: 2 }] }",
  "{ id: 'donat', name: 'Донатный щит', cost: 2, desc: 'шесть щита при 4 артефактах в руке, иначе три', ops: [{ t: 'shield', n: 6, lessIfFewArtifacts: 3, richAt: 4 }] }",
  'Люся: донатный щит');

/* Григорий */
rep("{ id: 'mirny', name: 'Мирный договор', cost: 1, target: true, desc: 'цель не может атаковать вас на своём ходу, а вы не можете бить её на следующем своём'",
  "{ id: 'mirny', name: 'Мирный договор', cost: 1, target: true, freeAction: true, desc: 'не расходует действие; цель не может атаковать вас на своём ходу, а вы не можете бить её на следующем своём'",
  'Григорий: мирный договор');

rep("{ id: 'ukaz', name: 'Запретительный указ', cost: 3, desc: 'до вашего следующего хода нельзя играть способности и артефакты стоимостью 2 и выше'",
  "{ id: 'ukaz', name: 'Запретительный указ', cost: 3, freeAction: true, desc: 'не расходует действие; до вашего следующего хода нельзя играть способности и артефакты стоимостью 2 и выше'",
  'Григорий: запретительный указ');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
