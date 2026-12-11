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

/* 1. по умолчанию принуждения нет */
rep(`    forceAttack: 0,`, `    forceAttack: null,`, 'поле forceAttack по умолчанию пустое');

/* 2. кликбейт: цель бьёт второго соседа Люси, но не саму Люсю */
rep(`      case 'attackNeighbor':
        for (var anb = 0; anb < targets.length; anb++) {
          var tanb = s.players[targets[anb]];
          tanb.forceAttack = actor.idx;
        }
        events.push('Цель обязана ударить соседа.');
        break;`,
  `      case 'attackNeighbor':
        for (var anb = 0; anb < targets.length; anb++) {
          var tanb = s.players[targets[anb]];
          /* второй сосед Люси: не она сама и не сама цель */
          var pair = neighbors(s, actor.idx).filter(function (idx) {
            return idx !== tanb.idx;
          });
          var other = pair.length ? pair[0] : (neighbors(s, tanb.idx).filter(function (idx) {
            return idx !== actor.idx;
          })[0]);
          if (other === undefined) other = -1;
          tanb.forceAttack = other;
          events.push(tanb.name + ' на своём ходу обязан атаковать ' +
            (other >= 0 ? s.players[other].name : 'соседа') + ', но не ' + actor.name + '.');
        }
        break;`,
  'кликбейт бьёт второго соседа');

/* 3. запрет бить кого-то другого */
rep(`    if (p.restrictArmed && p.restrictTarget !== null && picks.target === p.restrictTarget) {
      return { ok: false, text: 'Мирный договор: эту цель бить нельзя до конца хода.' };
    }`,
  `    if (p.restrictArmed && p.restrictTarget !== null && picks.target === p.restrictTarget) {
      return { ok: false, text: 'Мирный договор: эту цель бить нельзя до конца хода.' };
    }

    if (p.forceAttack !== null && p.forceAttack !== undefined) {
      if (picks.target === undefined || picks.target === null) {
        return { ok: true, text: 'Сначала выберите цель, которую требует принуждение.' };
      }
      if (p.forceAttack >= 0 && picks.target !== p.forceAttack) {
        return { ok: false, text: 'Вас обязали атаковать ' + s.players[p.forceAttack].name + '.' };
      }
      if (p.forceAttack === -1 && neighbors(s, p.idx).indexOf(picks.target) === -1) {
        return { ok: false, text: 'Вас обязали атаковать соседа.' };
      }
    }`,
  'проверка принуждения при атаке');

/* 4. сброс принуждения в конце хода */
rep(`  p.forceAttack = 0;`, `  p.forceAttack = null;`, 'сброс принуждения');

/* 5. бот бьёт того, кого требует принуждение */
rep(`      out.push({ action: 'attack', picks: { target: nb[i] }, score: eff * 1.1 + (t.hp <= 4 ? 2 : 0) });`,
  `      var forcedBonus = 0;
      if (p.forceAttack === nb[i]) forcedBonus = 100;
      else if (p.forceAttack !== null && p.forceAttack !== undefined && p.forceAttack !== -1 && p.forceAttack !== nb[i]) continue;
      out.push({ action: 'attack', picks: { target: nb[i] }, score: forcedBonus + eff * 1.1 + (t.hp <= 4 ? 2 : 0) });`,
  'бот выбирает принуждённую цель');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
