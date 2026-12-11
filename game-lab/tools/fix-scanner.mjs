import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* 1. поле состояния */
rep(`    pendingDiscard: null`, `    pendingDiscard: null,
    pendingDeck: null`, 'поле pendingDeck');

/* 2. операция: посмотреть верх колоды и взять одну карту */
rep(`      case 'lookDeck': {`,
  `      case 'chooseFromDeck': {
        var takeCountCD = op.take || 1;
        var lookCountCD = op.n || 3;

        if (!s.deck.length) reshuffleDeck(s, events);
        var topCards = s.deck.slice(0, lookCountCD);

        if (!topCards.length) {
          events.push(actor.name + ': колода пуста.');
          break;
        }

        if (s.humanIdx === actor.idx) {
          s.pendingDeck = { actor: actor.idx, cards: topCards, take: takeCountCD, name: 'Орбитальный сканер' };
          events.push(actor.name + ' смотрит верх колоды: ' +
            topCards.map(function (id) { return artifactById(id).name; }).join(', ') + '.');
          break;
        }

        /* бот берёт самую дорогую карту, остальные остаются в колоде */
        var bestCD = 0;
        for (var cdI = 1; cdI < topCards.length; cdI++) {
          if (artifactById(topCards[cdI]).cost > artifactById(topCards[bestCD]).cost) bestCD = cdI;
        }
        var takenCD = s.deck.splice(bestCD, 1)[0];
        actor.hand.push(takenCD);
        events.push(actor.name + ' смотрит верх колоды и берёт ' + artifactById(takenCD).name + ', остальные возвращаются в колоду.');
        break;
      }

      case 'lookDeck': {`,
  'операция выбора из колоды');

/* 3. действие: игрок выбрал карту */
rep(`  } else if (actionId === 'castChoice') {`,
  `  } else if (actionId === 'deckChoice') {
    if (!s.pendingDeck) return { ok: false, text: 'Сейчас нечего выбирать.' };

    var pdDeck = s.pendingDeck;
    s.pendingDeck = null;

    var pdIdx = Number(picks.card);
    if (isNaN(pdIdx) || pdIdx < 0 || pdIdx >= pdDeck.cards.length) {
      return { ok: false, text: 'Нет такой карты.' };
    }

    var chosenCD = s.deck.splice(pdIdx, 1)[0];
    p.hand.push(chosenCD);
    events.push(p.name + ' берёт ' + artifactById(chosenCD).name + ', остальные карты возвращаются в колоду.');
  } else if (actionId === 'castChoice') {`,
  'действие deckChoice');

/* 4. запрет прочих действий */
rep(`  if (s.pendingDiscard && actionId !== 'castChoice') {`,
  `  if (s.pendingDeck && actionId !== 'deckChoice') {
    return { ok: false, text: 'Сначала выберите артефакт из верхних карт колоды.' };
  }

  if (s.pendingDiscard && actionId !== 'castChoice') {`,
  'запрет действий до выбора из колоды');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
