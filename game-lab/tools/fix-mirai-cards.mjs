import fs from 'node:fs';

const p = 'game-lab/arena/cards.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* Подкуп: не тратит действие */
rep("{ id: 'podkup', name: 'Подкуп', cost: 2, target: true, desc: 'выбранная цель не может атаковать Мирай ни обычной атакой, ни способностями до своего следующего хода'",
  "{ id: 'podkup', name: 'Подкуп', cost: 2, target: true, freeAction: true, desc: 'не расходует действие; выбранная цель не может атаковать Мирай ни обычной атакой, ни способностями до своего следующего хода'",
  'подкуп без действия');

/* Контракт: описание про срок */
rep("{ id: 'kontrakt', name: 'Контракт на устранение', cost: 2, target: true, desc: 'метка на цели: любой, кто нанесёт ей урон до вашего следующего хода, восстановит три здоровья'",
  "{ id: 'kontrakt', name: 'Контракт на устранение', cost: 2, target: true, desc: 'метка на цели до конца вашего следующего хода: любой, кто нанесёт ей урон, восстановит три здоровья'",
  'контракт: срок');

/* Системный аудит: метка на урон от Мирай */
rep("{ id: 'audit', name: 'Системный аудит', cost: 1, target: true, desc: 'цель теряет одну менталку; вы видите её артефакты, а если их нет — способности', ops: [{ t: 'mental', who: 'target', n: -1 }, { t: 'look', who: 'target' }] }",
  "{ id: 'audit', name: 'Системный аудит', cost: 1, target: true, desc: 'метка на цели до конца вашего следующего хода: получаемый от Мирай урон увеличен на 2, любым источником', ops: [{ t: 'auditMark', who: 'target', n: 2 }] }",
  'системный аудит');

/* Враждебное поглощение: два артефакта */
rep("{ id: 'vrazhdebnoe', name: 'Враждебное поглощение', cost: 3, target: true, desc: 'четыре урона цели и кража одного её артефакта', ops: [{ t: 'dmg', who: 'target', n: 4 }, { t: 'stealArtifact', who: 'target', n: 1 }] }",
  "{ id: 'vrazhdebnoe', name: 'Враждебное поглощение', cost: 3, target: true, desc: 'четыре урона цели и кража двух её артефактов', ops: [{ t: 'dmg', who: 'target', n: 4 }, { t: 'stealArtifact', who: 'target', n: 2 }] }",
  'враждебное поглощение: 2 артефакта');

/* Инсайдерская сделка: без действия, выбор из пула и сбросов */
rep("{ id: 'insayd', name: 'Инсайдерская сделка', cost: 1, target: false, desc: 'сбрасывает свой артефакт и берёт две карты способностей из колоды', ops: [{ t: 'discardArtifact', who: 'self' }, { t: 'drawAbility', n: 2 }] }",
  "{ id: 'insayd', name: 'Инсайдерская сделка', cost: 1, target: false, freeAction: true, desc: 'не расходует действие; сбрасывает свой артефакт и берёт две способности на выбор из свежего пула, нового и старого сброса', ops: [{ t: 'discardArtifact', who: 'self' }, { t: 'chooseAbility', n: 2 }] }",
  'инсайдерская сделка');

/* Корпоративный шантаж: 4 менталки, кража менталки, условия выбора */
rep("{ id: 'shantazh', name: 'Корпоративный шантаж', cost: 4, target: true, desc: 'цель выбирает: отдать три менталки, артефакт и получить два урона — или получить шесть урона', ops: [{ label: 'цель отдаёт ресурсы', cost: 4, target: true, ops: [{ t: 'mental', who: 'target', n: -3 }, { t: 'stealArtifact', who: 'target', n: 1 }, { t: 'dmg', who: 'target', n: 2 }] }, { label: 'цель получает шесть урона', cost: 4, target: true, ops: [{ t: 'dmg', who: 'target', n: 6 }] }] }",
  "{ id: 'shantazh', name: 'Корпоративный шантаж', cost: 4, target: true, desc: 'цель выбирает: отдать Мирай 4 менталки и артефакт, получив 2 урона, — или получить 6 урона; отдать ресурсы можно, только если у цели есть хотя бы 1 менталка и артефакт', ops: [{ label: 'цель отдаёт ресурсы', cost: 4, target: true, ops: [{ t: 'stealMental', who: 'target', n: 4 }, { t: 'stealArtifact', who: 'target', n: 1 }, { t: 'dmg', who: 'target', n: 2 }] }, { label: 'цель получает шесть урона', cost: 4, target: true, ops: [{ t: 'dmg', who: 'target', n: 6 }] }] }",
  'корпоративный шантаж');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
