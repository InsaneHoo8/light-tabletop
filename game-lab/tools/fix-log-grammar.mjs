import fs from 'node:fs';

/* 1. Движок: грамматика в сообщениях */
const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!e.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  e = e.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

rep(`          events.push(actor.name + ' смотрит карты ' + lt.name + '. Артефакты: ' +`,
  `          events.push(actor.name + ' смотрит карты ' + lt.gen + '. Артефакты: ' +`,
  'просмотр: падеж');

rep(`        if (!tdc.hand.length) {
          events.push('Артефактов нет.');
          continue;
        }`,
  `        if (!tdc.hand.length) {
          events.push(tdc.name + ': сбрасывать нечего.');
          continue;
        }`,
  'сброс: нет артефактов');

fs.writeFileSync(ep, e, 'utf8');
console.log('правок в движке: ' + n);

/* 2. Сообщение о возврате способности */
let e2 = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');
const returnOld = "events.push(p.name + ' возвращает «' + taken.name + '».');";
if (e2.includes(returnOld)) {
  e2 = e2.replace(returnOld, "events.push(p.name + ' возвращает способность «' + taken.name + '» в руку.');");
  fs.writeFileSync(ep, e2, 'utf8');
  console.log('ok: возврат способности');
}

/* 3. Интерфейс: запрет атаки виден сразу */
const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');

const attackOld = "list.push({ id: 'attack', label: 'Атаковать соседа — ' + p.dmg + ' урона (закончит ход)', disabled: nb.length === 0, kind: 'attack', targets: nb });";
const attackNew = `if (p.noAttack > 0) {
      list.push({
        id: 'attack',
        label: 'Атаковать нельзя: запрет обычной атаки',
        disabled: true,
        kind: 'attack',
        targets: []
      });
    } else {
      list.push({ id: 'attack', label: 'Атаковать соседа — ' + p.dmg + ' урона (закончит ход)', disabled: nb.length === 0, kind: 'attack', targets: nb });
    }`;

if (!a.includes(attackOld)) throw new Error('не найдена кнопка атаки');
a = a.replace(attackOld, attackNew);
fs.writeFileSync(ap, a, 'utf8');
console.log('ok: запрет атаки показывается в меню');
