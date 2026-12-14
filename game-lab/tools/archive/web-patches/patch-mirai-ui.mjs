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

/* 1. Меню выбора способностей из пула и сбросов */
rep(`    /* выбор артефакта для сброса (Распил бюджета) */`,
  `    /* выбор способностей из пула и сбросов (Инсайдерская сделка) */
    if (state.pendingAbility && !step && state.pendingAbility.actor === human) {
      var cands = [];
      var srcLists = [
        { arr: state.players[human].pool, label: 'свежий пул' },
        { arr: state.players[human].oldDiscard, label: 'доступный сброс' },
        { arr: state.players[human].newDiscard, label: 'недоступный сброс' }
      ];
      srcLists.forEach(function (src) {
        src.arr.forEach(function (card) {
          cands.push({ id: card.id, card: card, label: src.label });
        });
      });

      menu(cands.map(function (c, i) {
        return {
          label: c.card.name + ' (' + c.label + ')',
          run: function () { doApply('abilityChoice', { card: i }); }
        };
      }), 'Какую способность взять? Осталось: ' + (state.pendingAbility.take - state.pendingAbility.chosen), true);
      return;
    }

    /* выбор артефакта для сброса (Распил бюджета) */`,
  'меню выбора способностей');

/* 2. Шантаж: только доступные варианты */
rep(`      menu(state.pendingChoice.modes.map(function (m, i) {
        return { label: m.label, run: function () { doApply('targetChoice', { choice: i }); } };
      }), 'Вас шантажируют: отдать ресурсы или получить шесть урона?', true);`,
  `      menu(state.pendingChoice.modes.map(function (m, i) {
        return { label: m.label, run: function () { doApply('targetChoice', { choice: i }); } };
      }).filter(function (opt, i) {
        return !state.pendingChoice.available || state.pendingChoice.available[i];
      }), 'Вас шантажируют: отдать ресурсы или получить шесть урона?', true);`,
  'шантаж: только доступные варианты');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
