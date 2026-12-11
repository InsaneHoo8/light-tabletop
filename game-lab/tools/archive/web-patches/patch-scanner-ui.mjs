import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const anchor = `    /* выбор артефакта для сброса (Распил бюджета) */`;

const insert = `    /* выбор из верхних карт колоды (Орбитальный сканер) */
    if (state.pendingDeck && !step && state.pendingDeck.actor === human) {
      menu(state.pendingDeck.cards.map(function (id, i) {
        var art = E.artifactById(id);
        var price = art.world === state.players[human].world ? 0 : art.cost;
        return {
          label: 'Взять: ' + art.name + ', ' + price + ' менталки' + (art.desc ? '. ' + digits(art.desc) : ''),
          run: function () { doApply('deckChoice', { card: i }); }
        };
      }), 'Верх колоды: какую карту взять?', true);
      return;
    }

    /* выбор артефакта для сброса (Распил бюджета) */`;

if (!s.includes(anchor)) throw new Error('не найдено место вставки');
s = s.replace(anchor, insert);
fs.writeFileSync(p, s, 'utf8');
console.log('интерфейс: выбор карты из верхних трёх');
