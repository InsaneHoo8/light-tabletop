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

/* 1. Характеристики */
rep("world: 'space', hp: 26, dmg: 1, mental: 6, mana: 10, handLimit: 6, artifactLimit: 999, passive: 'Ворованные способности стоят на одну энергию меньше.', shieldCap: 5,",
  "world: 'space', hp: 26, dmg: 1, mental: 5, mana: 8, handLimit: 5, artifactLimit: 999, passive: 'Ворованные способности стоят на одну энергию меньше.', shieldCap: 5,",
  'эткора: характеристики');

/* 2. Ментальный клинок: 4 урона */
rep("{ id: 'klinok', name: 'Ментальный клинок', cost: 2, target: true, desc: 'пять урона сквозь щит', ops: [{ t: 'dmg', who: 'target', n: 5, pierce: true }] },",
  "{ id: 'klinok', name: 'Ментальный клинок', cost: 2, target: true, desc: 'четыре урона сквозь щит', ops: [{ t: 'dmg', who: 'target', n: 4, pierce: true }] },",
  'эткора: ментальный клинок');

/* 3. Волна ужаса: ещё и минус менталка */
rep("{ id: 'volna', name: 'Волна ужаса', cost: 4, desc: 'по три урона всем, минус энергия и кража способности у каждого', ops: [{ t: 'dmg', who: 'others', n: 3 }, { t: 'energy', who: 'others', n: -1 }, { t: 'stealAbility', who: 'others', n: 1 }] },",
  "{ id: 'volna', name: 'Волна ужаса', cost: 4, desc: 'по три урона всем остальным, минус 1 энергия и 1 менталка, кража способности у каждого', ops: [{ t: 'dmg', who: 'others', n: 3 }, { t: 'energy', who: 'others', n: -1 }, { t: 'mental', who: 'others', n: -1 }, { t: 'stealAbility', who: 'others', n: 1 }] },",
  'эткора: волна ужаса');

/* 4. Массовый психоз: описание про одиночную цель */
rep("{ id: 'psihkoz', name: 'Массовый психоз', cost: 4, desc: 'подчиняет всех: каждый по выбору Эт’Коры бьёт обычной атакой на 1 больше или способностью; в дуэли бьёт себя', ops: [{ t: 'massControl' }] }",
  "{ id: 'psihkoz', name: 'Массовый психоз', cost: 4, desc: 'подчиняет всех: каждый по выбору Эт’Коры бьёт обычной атакой на 1 больше или способностью; если на столе остался один противник, он бьёт себя', ops: [{ t: 'massControl' }] }",
  'эткора: массовый психоз');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
