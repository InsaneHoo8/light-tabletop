import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* 1. пассивки Мирай и Глюка становятся действиями в меню */
rep(`    list.push({ id: 'pass', label: 'Пропустить ход (закончит ход)', disabled: false, kind: 'pass' });`,
  `    list.push({ id: 'pass', label: 'Пропустить ход (закончит ход)', disabled: false, kind: 'pass' });

    /* пассивки, которые игрок включает сам */
    if (p.charId === 'mirai' && !p.passiveUsed.trade) {
      var othersWithCards = state.players.some(function (q) {
        return q.idx !== p.idx && q.alive && q.hand.length > 0;
      });
      list.push({
        id: 'trade',
        label: 'Поменяться артефактом (пассивка, ход не тратит)',
        disabled: !othersWithCards,
        kind: 'trade'
      });
    }

    if (p.charId === 'glyuk' && !p.abilities.length && !p.passiveUsed.restore) {
      list.push({
        id: 'restore',
        label: 'Вернуть две способности (пассивка, ход не тратит)',
        disabled: false,
        kind: 'restore'
      });
    }`,
  'действия пассивок');

/* 2. обработка выбора */
rep(`    if (a.kind === 'take') { doApply('take', {}); return; }`,
  `    if (a.kind === 'take') { doApply('take', {}); return; }

    if (a.kind === 'trade') {
      var candidates = state.players.filter(function (q) {
        return q.idx !== p.idx && q.alive && q.hand.length > 0;
      });
      menu(candidates.map(function (q) {
        return {
          label: q.name + ', артефактов ' + q.hand.length,
          run: function () { doApply('trade', { target: q.idx }); }
        };
      }), 'С кем поменяться?');
      return;
    }

    if (a.kind === 'restore') { doApply('restore', {}); return; }`,
  'выбор пассивок');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
