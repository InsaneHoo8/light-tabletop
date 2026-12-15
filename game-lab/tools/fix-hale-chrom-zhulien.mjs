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

/* Хром: 4 способности в руке */
rep("world: 'cyber', hp: 26, dmg: 2, mental: 4, mana: 4, handLimit: 3, artifactLimit: 999, passive: 'Пока у него есть хотя бы одна единица щита, способности и артефакты стоят на одну единицу меньше.', shieldCap: 5,",
  "world: 'cyber', hp: 26, dmg: 2, mental: 4, mana: 4, handLimit: 4, artifactLimit: 999, passive: 'Пока у него есть хотя бы одна единица щита, способности и артефакты стоят на одну единицу меньше.', shieldCap: 5,",
  'хром: 4 способности');

/* Хейл: 4 способности в руке */
rep("world: 'space', hp: 27, dmg: 1, mental: 4, mana: 4, handLimit: 3, artifactLimit: 999, passive: 'Складывает до двух карт щита, в сумме до десяти единиц.', shieldCap: 10,",
  "world: 'space', hp: 27, dmg: 1, mental: 4, mana: 4, handLimit: 4, artifactLimit: 999, passive: 'Складывает до двух карт щита, в сумме до десяти единиц.', shieldCap: 10,",
  'хейл: 4 способности');

/* Хейл: перехватчик не тратит действие */
rep("{ id: 'perehvatchik', name: 'Бортовой перехватчик', cost: 1, target: true, desc: 'цель не может атаковать вас обычной атакой', ops: [{ t: 'noAttack', who: 'target' }] },",
  "{ id: 'perehvatchik', name: 'Бортовой перехватчик', cost: 1, target: true, freeAction: true, desc: 'не расходует действие; цель не может атаковать вас обычной атакой', ops: [{ t: 'noAttack', who: 'target' }] },",
  'хейл: перехватчик');

/* Хейл: таран — 2 сквозь щит и 4 по щиту */
rep("{ id: 'taran', name: 'Энергетический таран', cost: 2, target: true, desc: 'четыре урона и минус два щита у цели', ops: [{ t: 'dmg', who: 'target', n: 4 }, { t: 'shieldDown', who: 'target', n: 2 }] },",
  "{ id: 'taran', name: 'Энергетический таран', cost: 2, target: true, desc: 'два урона сквозь щит и четыре по щиту; без щита — два урона', ops: [{ t: 'shieldBreaker', who: 'target', through: 2, toShield: 4, plain: 2 }] },",
  'хейл: таран');

/* Хейл: веерный залп — 2 энергии */
rep("{ id: 'veer', name: 'Веерный залп турелей', cost: 3, desc: 'по три урона обоим соседям', ops: [{ t: 'dmg', who: 'neighbors', n: 3 }] },",
  "{ id: 'veer', name: 'Веерный залп турелей', cost: 2, desc: 'по три урона обоим соседям', ops: [{ t: 'dmg', who: 'neighbors', n: 3 }] },",
  'хейл: веер');

/* Жюльен: удар исподтишка — 3 сквозь щит, 2 по щиту, без щита 5 */
rep("{ id: 'ispodtishka', name: 'Удар исподтишка', cost: 3, target: true, desc: 'если у цели есть щит — два урона сквозь щит и три по щиту, иначе пять урона', ops: [{ t: 'shieldBreaker', who: 'target', through: 4, toShield: 2, plain: 6 }] },",
  "{ id: 'ispodtishka', name: 'Удар исподтишка', cost: 3, target: true, desc: 'если у цели есть щит — три урона сквозь щит и два по щиту, иначе пять урона', ops: [{ t: 'shieldBreaker', who: 'target', through: 3, toShield: 2, plain: 5 }] },",
  'жюльен: удар исподтишка');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
