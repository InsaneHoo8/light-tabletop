import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `  function pickExchangeMode(index) {
    menu([
      { label: 'Взять энергию', run: function () { doApply('exchange', { artifact: index, mode: 0 }); } },
      { label: 'Вернуть сброшенную способность', run: function () { doApply('exchange', { artifact: index, mode: 1 }); } }
    ], 'Что получить за артефакт?');
  }`;

const neu = `  function pickExchangeMode(index) {
    var p = state.players[human];
    var handFull = p.abilities.length >= p.handLimit;
    var hasCards = p.pool.length > 0 || p.oldDiscard.length > 0;

    var options = [
      { label: 'Взять энергию', run: function () { doApply('exchange', { artifact: index, mode: 0 }); } }
    ];

    if (!handFull && hasCards) {
      options.push({
        label: 'Вернуть сброшенную способность',
        run: function () { doApply('exchange', { artifact: index, mode: 1 }); }
      });
    } else {
      var why = handFull ? 'сначала сыграйте способность, рука заполнена' : 'возвращать пока нечего';
      options.push({
        label: 'Вернуть способность нельзя: ' + why,
        run: function () { say('Вернуть способность нельзя: ' + why + '.'); renderActions(); }
      });
    }

    menu(options, 'Что получить за артефакт?');
  }`;

if (!s.includes(old)) throw new Error('не найдена функция обмена');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('меню обмена объясняет причину отказа');
