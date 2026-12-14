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

/* Инсайдерская сделка */
rep("{ id: 'insayd', name: 'Инсайдерская сделка', cost: 1, desc: 'сбрасывает свой артефакт и берёт две карты способностей из колоды', ops: [{ t: 'discardArtifact', who: 'self' }, { t: 'drawAbility', n: 2 }] },",
  "{ id: 'insayd', name: 'Инсайдерская сделка', cost: 1, freeAction: true, desc: 'не расходует действие; сбрасывает свой артефакт и берёт две способности на выбор из свежего пула, нового и старого сброса', ops: [{ t: 'discardArtifact', who: 'self' }, { t: 'chooseAbility', n: 2 }] },",
  'инсайдерская сделка');

/* Корпоративный шантаж: описание и варианты */
const start = s.indexOf("{ id: 'shantazh'");
const end = s.indexOf('\n', s.indexOf('] },', start));
if (start < 0 || end < 0) throw new Error('не найден блок шантажа');

const replacement = "{ id: 'shantazh', name: 'Корпоративный шантаж', cost: 4, target: true, byTarget: true, desc: 'цель выбирает: отдать Мирай 4 менталки и артефакт, получив 2 урона, — или получить 6 урона; отдать ресурсы можно, только если у цели есть хотя бы 1 менталка и артефакт', modes: [\n      { label: 'цель отдаёт ресурсы', cost: 4, target: true, ops: [{ t: 'stealMental', who: 'target', n: 4 }, { t: 'stealArtifact', who: 'target', n: 1 }, { t: 'dmg', who: 'target', n: 2 }] },\n      { label: 'цель получает шесть урона', cost: 4, target: true, ops: [{ t: 'dmg', who: 'target', n: 6 }] }\n    ] },";

s = s.slice(0, start) + replacement + s.slice(end + 1);
n++;
console.log('ok: корпоративный шантаж');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
