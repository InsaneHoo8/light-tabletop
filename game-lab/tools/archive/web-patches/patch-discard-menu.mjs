import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `    if (state.pendingDiscard && !step) {
      var meDiscard = state.players[human];
      menu(meDiscard.hand.map(function (id, i) {
        var art = E.artifactById(id);
        return {
          label: 'Сбросить: ' + art.name,
          run: function () { doApply('castChoice', { artifact: i }); }
        };
      }), 'Какой артефакт сбросить?', true);
      return;
    }`;

const neu = `    if (state.pendingDiscard && !step) {
      var pd = state.pendingDiscard;
      var pdOwner = pd.pickFrom !== undefined && pd.pickFrom !== null ? state.players[pd.pickFrom] : state.players[human];
      var pdTaken = pd.chosenIndices || [];
      var pdLeft = (pd.take || 1) - pdTaken.length;

      menu(pdOwner.hand.map(function (id, i) {
        if (pdTaken.indexOf(i) >= 0) return null;
        var art = E.artifactById(id);
        return {
          label: 'Сбросить: ' + art.name,
          run: function () { doApply('castChoice', { artifact: i }); }
        };
      }).filter(Boolean), (pd.take && pd.take > 1
        ? 'Какой артефакт сбросить? Осталось выбрать: ' + pdLeft
        : (pd.pickFrom !== undefined && pd.pickFrom !== null
          ? 'Какой артефакт сбросить у ' + pdOwner.gen + '?'
          : 'Какой артефакт сбросить?')), true);
      return;
    }`;

if (!s.includes(old)) throw new Error('не найден блок выбора сброса');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('меню сброса: цель и несколько карт');
