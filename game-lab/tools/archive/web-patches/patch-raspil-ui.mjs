import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const anchor = `    /* вас шантажируют: выбор за вами */`;

const insert = `    /* выбор артефакта для сброса (Распил бюджета) */
    if (state.pendingDiscard && !step) {
      var meDiscard = state.players[human];
      menu(meDiscard.hand.map(function (id, i) {
        var art = E.artifactById(id);
        return {
          label: 'Сбросить: ' + art.name,
          run: function () { doApply('castChoice', { artifact: i }); }
        };
      }), 'Какой артефакт сбросить?', true);
      return;
    }

    /* вас шантажируют: выбор за вами */`;

if (!s.includes(anchor)) throw new Error('не найдено место вставки');
s = s.replace(anchor, insert);
fs.writeFileSync(p, s, 'utf8');
console.log('интерфейс: выбор артефакта для распила');
