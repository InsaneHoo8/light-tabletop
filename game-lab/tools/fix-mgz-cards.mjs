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

/* ---------- Безумный Маг ---------- */
rep("{ id: 'vspyshka', name: 'Вспышка Бездны', cost: 2, target: true, desc: 'шесть урона цели и два себе', ops: [{ t: 'dmg', who: 'target', n: 6 }, { t: 'dmg', who: 'self', n: 2, pierce: true }] }",
  "{ id: 'vspyshka', name: 'Вспышка Бездны', cost: 2, target: true, desc: 'пять урона цели и два себе', ops: [{ t: 'dmg', who: 'target', n: 5 }, { t: 'dmg', who: 'self', n: 2, pierce: true }] }",
  'маг: вспышка');

rep("{ id: 'mutaciya', name: 'Мутация', cost: 2, target: true, desc: 'либо цель бьёт на три меньше, либо вы получаете семь и прибавку к максимуму здоровья', modes: [{ label: 'ослабить цель', cost: 2, target: true, ops: [{ t: 'weaken', who: 'target', n: 2, turns: 2 }] }, { label: 'усилить себя', cost: 2, ops: [{ t: 'magBuff', n: 1, turns: 2 }] }] }",
  "{ id: 'mutaciya', name: 'Мутация', cost: 2, freeAction: true, desc: 'не расходует действие; выбранный (или вы сами) наносит и получает на 2 меньше до конца круга', modes: [{ label: 'на себя', cost: 2, ops: [{ t: 'mutate', who: 'self' }] }, { label: 'на цель', cost: 2, target: true, ops: [{ t: 'mutate', who: 'target' }] }] }",
  'маг: мутация');

/* ---------- Грог ---------- */
rep("passive: 'При одиннадцати здоровья и меньше получает на одну единицу больше лечения, при семи и меньше наносит на одну единицу больше урона.'",
  "passive: 'При 12 здоровья и меньше получает на 1 больше лечения, при 9 и меньше наносит на 1 больше урона.'",
  'грог: пассивка');

rep("{ id: 'prevozmoganie', name: 'Превозмогание боли', cost: 1, desc: 'снимает контроль и запреты, весь урон до следующего хода снижен на три', ops: [{ t: 'purge' }, { t: 'dmgReduce', n: 3 }] }",
  "{ id: 'prevozmoganie', name: 'Превозмогание боли', cost: 1, freeAction: true, desc: 'не расходует действие; снимает пропуск хода и все дебаффы, получаемый урон снижен на 3 до следующего хода', ops: [{ t: 'purge', all: true }, { t: 'dmgReduce', n: 3 }] }",
  'грог: превозмогание');

rep("desc: 'три урона плюс один за каждые четыре недостающие единицы здоровья'",
  "desc: 'три урона плюс 1 за каждые 4 недостающие единицы здоровья самого Грога'",
  'грог: смертельный раж');

/* ---------- Жюльен ---------- */
rep("passive: 'Обычной атакой может украсть один артефакт вместо удара.'",
  "passive: 'При обычной атаке выбирает: нанести 3 урона или 1 урон и украсть случайный артефакт цели.'",
  'жюльен: пассивка');

rep("{ id: 'lovkost', name: 'Ловкость рук', cost: 1, target: true, desc: 'забирает случайный артефакт у цели'",
  "{ id: 'lovkost', name: 'Ловкость рук', cost: 1, target: true, freeAction: true, desc: 'не расходует действие; забирает случайный артефакт у цели'",
  'жюльен: ловкость рук');

rep("{ id: 'parirovanie', name: 'Парирование рапирой', cost: 1, reaction: true, desc: 'реакция: полностью отменяет входящий удар и возвращает весь урон нападающему', ops: [] }",
  "{ id: 'parirovanie', name: 'Парирование рапирой', cost: 1, reaction: true, freeAction: true, desc: 'не расходует действие; реакция: отменяет последний полученный урон и возвращает его нападающему', ops: [] }",
  'жюльен: парирование');

rep("{ id: 'dymovaya', name: 'Дымовая шашка', cost: 2, desc: 'до вашего следующего хода вас нельзя бить атакой и способностями, снимает контроль и даёт дополнительное действие', ops: [{ t: 'purge' }, { t: 'extraAction', n: 1 }] }",
  "{ id: 'dymovaya', name: 'Дымовая шашка', cost: 2, desc: 'снимает пропуск хода и запреты; до вашего следующего хода Жюльена нельзя достать обычной атакой и способностями, артефакты по нему работают', ops: [{ t: 'purge', all: true }, { t: 'smoke' }] }",
  'жюльен: дымовая шашка');

rep("{ id: 'podmena', name: 'Подмена карманов', cost: 1, target: true, desc: 'отдаёт свой артефакт и забирает два чужих', ops: [{ t: 'giveArtifact', who: 'target' }, { t: 'stealArtifact', who: 'target', n: 2 }] }",
  "{ id: 'podmena', name: 'Подмена карманов', cost: 1, target: true, requireArtifacts: 1, chooseDiscard: true, desc: 'сбрасывает выбранный свой артефакт и крадёт 2 артефакта у выбранной цели', ops: [{ t: 'discardArtifact', who: 'self' }, { t: 'stealArtifact', who: 'target', n: 2 }] }",
  'жюльен: подмена карманов');

rep("desc: 'восемь урона любой цели без правила соседей'",
  "desc: 'восемь урона выбранной цели'",
  'жюльен: выстрел из лука');

/* ---------- Омнис ---------- */
rep("world: 'space', hp: 27, dmg: 1, mental: 8, mana: 6, handLimit: 5, artifactLimit: 999, passive: 'Артефакты чужих миров стоят на одну менталку меньше.', shieldCap: 6,",
  "world: 'space', hp: 27, dmg: 1, mental: 6, mana: 6, handLimit: 5, artifactLimit: 999, passive: 'Артефакты чужих миров стоят на одну менталку меньше.', shieldCap: 5,",
  'омнис: характеристики');

rep("{ id: 'scan', name: 'Аналитический скан', cost: 1, target: true, desc: 'цель теряет две менталки; вы видите и артефакты, и способности цели'",
  "{ id: 'scan', name: 'Аналитический скан', cost: 1, target: true, freeAction: true, desc: 'не расходует действие; цель теряет две менталки; вы видите и артефакты, и способности цели'",
  'омнис: скан');

rep("{ id: 'pole', name: 'Силовое поле', cost: 2, desc: 'шесть единиц щита', ops: [{ t: 'shield', n: 6 }] }",
  "{ id: 'pole', name: 'Силовое поле', cost: 2, desc: 'пять единиц щита', ops: [{ t: 'shield', n: 5 }] }",
  'омнис: силовое поле');

rep("{ id: 'pereliv', name: 'Энергетический перелив', cost: 0, desc: 'две менталки в три энергии или две энергии в три менталки, плюс дополнительное действие', modes: [{ label: 'менталка в энергию', cost: 0, ops: [{ t: 'mental', who: 'self', n: -2 }, { t: 'energy', who: 'self', n: 3 }, { t: 'extraAction', n: 1 }] }, { label: 'энергия в менталку', cost: 0, ops: [{ t: 'energy', who: 'self', n: -2 }, { t: 'mental', who: 'self', n: 3 }, { t: 'extraAction', n: 1 }] }] }",
  "{ id: 'pereliv', name: 'Энергетический перелив', cost: 0, freeAction: true, desc: 'не расходует действие; две менталки в три энергии или две энергии в три менталки', modes: [{ label: 'менталка в энергию', cost: 0, ops: [{ t: 'mental', who: 'self', n: -2 }, { t: 'energy', who: 'self', n: 3 }] }, { label: 'энергия в менталку', cost: 0, ops: [{ t: 'energy', who: 'self', n: -2 }, { t: 'mental', who: 'self', n: 3 }] }] }",
  'омнис: перелив');

rep("{ id: 'fazovyi', name: 'Фазовый сдвиг', cost: 2, reaction: true, desc: 'реакция: полностью игнорирует входящий урон без затрат менталки', ops: [{ t: 'negate' }] }",
  "{ id: 'fazovyi', name: 'Фазовый сдвиг', cost: 2, reaction: true, freeAction: true, desc: 'не расходует действие; реакция: отменяет полученный урон', ops: [{ t: 'negate' }] }",
  'омнис: фазовый сдвиг');

rep("{ id: 'veroyatnosti', name: 'Вычисление вероятностей', cost: 1, desc: 'смотрит три верхние карты колоды артефактов и берёт две, третья остаётся в колоде', ops: [{ t: 'chooseFromDeck', n: 3, take: 2 }] }",
  "{ id: 'veroyatnosti', name: 'Вычисление вероятностей', cost: 1, freeAction: true, desc: 'не расходует действие; смотрит три верхние карты колоды артефактов и берёт две, третья остаётся в колоде', ops: [{ t: 'chooseFromDeck', n: 3, take: 2 }] }",
  'омнис: вероятности');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
