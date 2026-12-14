import fs from 'node:fs';

const p = 'game-lab/arena/cards.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) { console.log('не найдено: ' + label); return; }
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

rep("{ id: 'podkup', name: 'Подкуп', cost: 2, target: true, desc: 'выбранная цель не может атаковать Мирай ни обычной атакой, ни способностями до своего следующего хода'",
  "{ id: 'podkup', name: 'Подкуп', cost: 2, target: true, freeAction: true, desc: 'не расходует действие; выбранная цель не может атаковать Мирай ни обычной атакой, ни способностями до своего следующего хода'",
  'подкуп');

rep("{ id: 'kontrakt', name: 'Контракт на устранение', cost: 2, target: true, desc: 'метка на цели: любой, кто нанесёт ей урон до вашего следующего хода, восстановит три здоровья'",
  "{ id: 'kontrakt', name: 'Контракт на устранение', cost: 2, target: true, desc: 'метка на цели до конца вашего следующего хода: любой, кто нанесёт ей урон, восстановит три здоровья'",
  'контракт');

rep("{ id: 'audit', name: 'Системный аудит', cost: 1, target: true, desc: 'цель теряет одну менталку; вы видите её артефакты, а если их нет — способности', ops: [{ t: 'mental', who: 'target', n: -1 }, { t: 'look', who: 'target' }] }",
  "{ id: 'audit', name: 'Системный аудит', cost: 1, target: true, desc: 'метка на цели до конца вашего следующего хода: получаемый от Мирай урон увеличен на 2, любым источником', ops: [{ t: 'auditMark', who: 'target', n: 2 }] }",
  'аудит');

rep("{ id: 'vrazhdebnoe', name: 'Враждебное поглощение', cost: 3, target: true, desc: 'четыре урона цели и кража одного её артефакта', ops: [{ t: 'dmg', who: 'target', n: 4 }, { t: 'stealArtifact', who: 'target', n: 1 }] }",
  "{ id: 'vrazhdebnoe', name: 'Враждебное поглощение', cost: 3, target: true, desc: 'четыре урона цели и кража двух её артефактов', ops: [{ t: 'dmg', who: 'target', n: 4 }, { t: 'stealArtifact', who: 'target', n: 2 }] }",
  'враждебное поглощение');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
