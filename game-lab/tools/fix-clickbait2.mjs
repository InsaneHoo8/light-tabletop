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

/* 1. поле: кого нельзя бить */
rep(`    forceAttack: null,`, `    forceAttack: null,
    forceNot: null,`, 'поле forceNot');

/* 2. кликбейт: обязан атаковать соседа, но не Люсю */
rep(`          /* второй сосед Люси: не она сама и не сама цель */
          var pair = neighbors(s, actor.idx).filter(function (idx) {
            return idx !== tanb.idx;
          });
          var other = pair.length ? pair[0] : (neighbors(s, tanb.idx).filter(function (idx) {
            return idx !== actor.idx;
          })[0]);
          if (other === undefined) other = -1;
          tanb.forceAttack = other;
          events.push(tanb.name + ' на своём ходу обязан атаковать ' +
            (other >= 0 ? s.players[other].name : 'соседа') + ', но не ' + actor.name + '.');`,
  `          /* обязан ударить любого своего соседа, кроме Люси */
          tanb.forceAttack = -1;
          tanb.forceNot = actor.idx;
          events.push(tanb.name + ' на своём ходу обязан атаковать соседа, но не ' + actor.name + '.');`,
  'кликбейт: сосед, но не Люся');

/* 3. проверка при атаке */
rep(`      if (p.forceAttack === -1 && neighbors(s, p.idx).indexOf(picks.target) === -1) {
        return { ok: false, text: 'Вас обязали атаковать соседа.' };
      }`,
  `      if (p.forceAttack === -1 && neighbors(s, p.idx).indexOf(picks.target) === -1) {
        return { ok: false, text: 'Вас обязали атаковать соседа.' };
      }
      if (p.forceNot !== null && picks.target === p.forceNot) {
        return { ok: false, text: 'Кликбейт: ' + s.players[p.forceNot].name + ' бить нельзя.' };
      }`,
  'запрет бить Люсю');

/* 4. сброс */
rep(`  p.forceAttack = null;`, `  p.forceAttack = null;
  p.forceNot = null;`, 'сброс forceNot');

/* 5. бот не бьёт запрещённую цель */
rep(`      var forcedBonus = 0;
      if (p.forceAttack === nb[i]) forcedBonus = 100;
      else if (p.forceAttack !== null && p.forceAttack !== undefined && p.forceAttack !== -1 && p.forceAttack !== nb[i]) continue;`,
  `      var forcedBonus = 0;
      if (p.forceNot !== null && nb[i] === p.forceNot) continue;
      if (p.forceAttack === nb[i]) forcedBonus = 100;
      else if (p.forceAttack !== null && p.forceAttack !== undefined && p.forceAttack !== -1 && p.forceAttack !== nb[i]) continue;`,
  'бот не бьёт запрещённую цель');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
