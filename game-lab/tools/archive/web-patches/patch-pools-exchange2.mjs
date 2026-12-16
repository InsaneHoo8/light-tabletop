import fs from 'node:fs';

const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function rep(old, neu, label) {
  if (!a.includes(old)) { console.log('ПРОПУСК: ' + label); return; }
  a = a.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

rep(`    var handFull = p.abilities.length >= p.handLimit;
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
    }`,
  `    var handFull = p.abilities.length >= p.handLimit;
    var nextCard = p.pool.length ? p.pool[p.pool.length - 1] : (p.oldDiscard.length ? p.oldDiscard[p.oldDiscard.length - 1] : null);
    var nextFrom = p.pool.length ? 'свежий пул' : (p.oldDiscard.length ? 'старый сброс' : '');

    var options = [
      { label: 'Взять энергию', run: function () { doApply('exchange', { artifact: index, mode: 0 }); } }
    ];

    if (!handFull && nextCard) {
      options.push({
        label: 'Вернуть способность: ' + nextCard.name + ' (' + nextFrom + ')',
        run: function () { doApply('exchange', { artifact: index, mode: 1 }); }
      });
    } else {
      var why = handFull ? 'сначала сыграйте способность, рука заполнена' : 'возвращать пока нечего';
      options.push({
        label: 'Вернуть способность нельзя: ' + why,
        run: function () { say('Вернуть способность нельзя: ' + why + '.'); renderActions(); }
      });
    }

    if (p.newDiscard.length) {
      var newCount = p.newDiscard.length;
      options.push({
        label: 'В новом сбросе ' + newCount + ' — обменом вернуть нельзя',
        run: function () { say('В новом сбросе ' + newCount + ' карт: обменом их вернуть нельзя.'); renderActions(); }
      });
    }`,
  'возврат: имя и пул');

rep(`{ arr: state.players[human].oldDiscard, label: 'доступный сброс' },`,
  `{ arr: state.players[human].oldDiscard, label: 'старый сброс' },`,
  'старый сброс');

rep(`{ arr: state.players[human].newDiscard, label: 'недоступный сброс' }`,
  `{ arr: state.players[human].newDiscard, label: 'новый сброс' }`,
  'новый сброс');

fs.writeFileSync(ap, a, 'utf8');
console.log('правок: ' + n);
