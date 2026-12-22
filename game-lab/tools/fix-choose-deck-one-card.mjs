import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const old = `    /* нужно взять ещё? показываем оставшиеся верхние карты */
    var takenCount = (pdDeck.chosen || 0) + 1;
    if (takenCount < pdDeck.take) {
      s.pendingDeck = {
        actor: pdDeck.actor,
        cards: s.deck.slice(0, pdDeck.cards.length - 1),
        take: pdDeck.take,
        chosen: takenCount,
        name: pdDeck.name
      };
    } else {
      events.push('Остальные карты вернулись в колоду.');
    }`;
const neu = `    /* нужно взять ещё? показываем оставшиеся верхние карты */
    var takenCount = (pdDeck.chosen || 0) + 1;
    var remainingCD = s.deck.slice(0, pdDeck.cards.length - 1);
    if (takenCount < pdDeck.take && remainingCD.length > 0) {
      s.pendingDeck = {
        actor: pdDeck.actor,
        cards: remainingCD,
        take: pdDeck.take,
        chosen: takenCount,
        name: pdDeck.name
      };
    } else if (remainingCD.length > 0) {
      events.push('Остальные карты вернулись в колоду.');
    }`;
if (!s.includes(old)) throw new Error('не найден блок выбора из колоды');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('выбор из колоды: пустой повторный выбор больше не открывается');
