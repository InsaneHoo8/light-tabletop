import fs from 'node:fs';

/* 1. Интерфейс психоза */
const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!a.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  a = a.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

rep(`    /* выбор из верхних карт колоды (Орбитальный сканер) */`,
  `    /* массовый психоз: по очереди разбираем подчинённых */
    if (state.pendingPsyhoz && state.pendingPsyhoz.actor === human && !step) {
      var psy = state.pendingPsyhoz;
      menu(psy.remaining.map(function (idx) {
        var v = state.players[idx];
        return {
          label: v.name + ', ' + v.hp + ' ' + healthWord(v.hp),
          run: function () { pickPsyhozAction(idx); }
        };
      }), 'Кого подчинить?', true);
      return;
    }

    /* выбор из верхних карт колоды (Орбитальный сканер) */`,
  'меню подчинённых');

rep(`  /* контроль разума: выбираем, кого бьёт цель */`,
  `  /* массовый психоз: чем именно бьёт подчинённый */
  function pickPsyhozAction(idx) {
    var v = state.players[idx];
    var options = [{
      label: 'Обычная атака: ' + (v.dmg + 1) + ' ' + damageWord(v.dmg + 1),
      run: function () { doApply('psyhoz', { victim: idx }); }
    }];

    v.abilities.forEach(function (ab, i) {
      if (ab.modes) return;
      var dmg = 0;
      (ab.ops || []).forEach(function (o) {
        if (o.t === 'dmg' && o.who !== 'self') dmg += o.n || 0;
      });
      if (!dmg) return;
      options.push({
        label: ab.name + ': ' + dmg + ' ' + damageWord(dmg),
        run: function () { doApply('psyhoz', { victim: idx, ability: i }); }
      });
    });

    menu(options, 'Что делает ' + v.name + '?', true);
  }

  /* контроль разума: выбираем, кого бьёт цель */`,
  'выбор действия подчинённого');

fs.writeFileSync(ap, a, 'utf8');
console.log('правок: ' + n);

/* 2. Описание карты */
const cp = 'game-lab/arena/cards.js';
let c = fs.readFileSync(cp, 'utf8').replace(/\r\n/g, '\n');

const old = "desc: 'подчиняет всех: каждый игрок делает одно действие на выбор Эт’Коры, не тратя ресурсов'";
const neu = "desc: 'подчиняет всех: каждый по выбору Эт’Коры бьёт обычной атакой на 1 больше или способностью; в дуэли бьёт себя'";

if (!c.includes(old)) throw new Error('не найдено описание психоза');
c = c.replace(old, neu);
fs.writeFileSync(cp, c, 'utf8');
console.log('описание карты обновлено');
