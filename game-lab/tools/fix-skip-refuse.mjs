import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* 1. Способность с пропуском: отказ, если пропуск уже наложен */
rep(`    if (s.forbidExpensive && cost >= s.forbidExpensive) return { ok: false, text: 'Запретительный указ: карта слишком дорогая.' };
    if (s.forbidAbilityMin && cost >= s.forbidAbilityMin) return { ok: false, text: 'Способности такой стоимости запрещены.' };`,
  `    if ((def.ops || []).some(function (o) { return o.t === 'skip'; }) && p.skipGivenThisTurn) {
      return { ok: false, text: 'Пропуск хода уже наложен в этом ходу.' };
    }
    if (s.forbidExpensive && cost >= s.forbidExpensive) return { ok: false, text: 'Запретительный указ: карта слишком дорогая.' };
    if (s.forbidAbilityMin && cost >= s.forbidAbilityMin) return { ok: false, text: 'Способности такой стоимости запрещены.' };`,
  'способность с пропуском');

/* 2. Артефакт с пропуском */
rep(`    if (p.mental < payMental) return { ok: false, text: 'Не хватает менталки: нужно ' + payMental + '.' };`,
  `    if ((art.ops || []).some(function (o) { return o.t === 'skip'; }) && p.skipGivenThisTurn) {
      return { ok: false, text: 'Пропуск хода уже наложен в этом ходу.' };
    }
    if (p.mental < payMental) return { ok: false, text: 'Не хватает менталки: нужно ' + payMental + '.' };`,
  'артефакт с пропуском');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
