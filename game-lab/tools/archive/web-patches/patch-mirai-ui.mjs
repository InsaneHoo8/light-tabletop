import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `    if (a.kind === 'trade') {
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
    }`;

const neu = `    if (a.kind === 'trade') {
      var candidates = state.players.filter(function (q) {
        return q.idx !== p.idx && q.alive && q.hand.length > 0;
      });
      menu(candidates.map(function (q) {
        return {
          label: q.name + ', артефактов ' + q.hand.length,
          run: function () { pickTradeGive(q.idx); }
        };
      }), 'С кем поменяться?');
      return;
    }`;

if (!s.includes(old)) throw new Error('не найден выбор цели обмена');
s = s.replace(old, neu);

/* добавляем шаги выбора своих и чужих карт */
const anchor = `  function pickExchangeMode(index) {`;
const helpers = `  /* пассивка Мирай: сначала выбираем свой артефакт, потом чужой */
  function pickTradeGive(target) {
    var p = state.players[human];
    menu(p.hand.map(function (id) {
      var art = E.artifactById(id);
      return {
        label: 'Отдать: ' + art.name,
        run: function () { pickTradeTake(target, p.hand.indexOf(id)); }
      };
    }), 'Какой артефакт отдать?');
  }

  function pickTradeTake(target, give) {
    var tp = state.players[target];
    menu(tp.hand.map(function (id) {
      var art = E.artifactById(id);
      return {
        label: 'Взять: ' + art.name,
        run: function () { doApply('trade', { target: target, give: give, take: tp.hand.indexOf(id) }); }
      };
    }), 'Что взять у ' + tp.name + '?');
  }

  function pickExchangeMode(index) {`;

if (!s.includes(anchor)) throw new Error('не найдена функция обмена');
s = s.replace(anchor, helpers);

fs.writeFileSync(p, s, 'utf8');
console.log('интерфейс: выбор своих и чужих карт при обмене Мирай');
