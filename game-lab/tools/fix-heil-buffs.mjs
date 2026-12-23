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

rep(`world: 'space', hp: 27, dmg: 1, mental: 4, mana: 4, handLimit: 4, artifactLimit: 999, passive: 'Складывает до двух карт щита, в сумме до десяти единиц.', shieldCap: 10,`,
  `world: 'space', hp: 27, dmg: 1, mental: 5, mana: 5, handLimit: 4, artifactLimit: 999, passive: 'Складывает до двух карт щита, в сумме до десяти единиц.', shieldCap: 10,`,
  'Хейл: 5 энергии и 5 менталки');

rep(`{ id: 'protivooskol', name: 'Противоосколочный протокол', cost: 2, desc: 'снижает любой получаемый урон на 4 на 2 хода', ops: [{ t: 'dmgReduce', n: 4, turns: 2 }] },`,
  `{ id: 'protivooskol', name: 'Противоосколочный протокол', cost: 2, freeAction: true, desc: 'не расходует действие; снижает любой получаемый урон на 4 на 2 хода', ops: [{ t: 'dmgReduce', n: 4, turns: 2 }] },`,
  'Противоосколочный протокол без действия');

rep(`{ id: 'reaktor', name: 'Резервный реактор дредноута', cost: 0, desc: 'даёт три менталки и три энергии', ops: [{ t: 'mental', who: 'self', n: 3 }, { t: 'energy', who: 'self', n: 3 }] }`,
  `{ id: 'reaktor', name: 'Резервный реактор дредноута', cost: 0, freeAction: true, desc: 'не расходует действие; даёт три менталки и три энергии', ops: [{ t: 'mental', who: 'self', n: 3 }, { t: 'energy', who: 'self', n: 3 }] }`,
  'Резервный реактор без действия');

rep(`{ id: 'peregruppirovka', name: 'Тактическая перегруппировка', cost: 1, desc: 'снимает все негативные эффекты, включая пропуск хода, и лечит четыре здоровья', ops: [{ t: 'purge' }, { t: 'heal', who: 'self', n: 4 }] },`,
  `{ id: 'peregruppirovka', name: 'Тактическая перегруппировка', cost: 1, desc: 'снимает все негативные эффекты, включая пропуск хода, и лечит пять здоровья', ops: [{ t: 'purge' }, { t: 'heal', who: 'self', n: 5 }] },`,
  'Тактическая перегруппировка лечит 5');

fs.writeFileSync(p, s, 'utf8');
console.log('правок карт: ' + n);
