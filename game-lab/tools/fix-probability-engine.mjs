import fs from 'node:fs';

/* 1. Движок: выбор нескольких карт из верхних */
const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!e.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  e = e.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

rep(`        if (s.humanIdx === actor.idx) {
          s.pendingDeck = { actor: actor.idx, cards: topCards, take: takeCountCD, name: 'Орбитальный сканер' };`,
  `        if (s.humanIdx === actor.idx) {
          s.pendingDeck = { actor: actor.idx, cards: topCards, take: takeCountCD, chosen: 0, name: op.cardName || 'выбор из колоды' };`,
  'ожидание выбора нескольких');

rep(`    var chosenCD = s.deck.splice(pdIdx, 1)[0];
    p.hand.push(chosenCD);
    events.push(p.name + ' берёт ' + artifactById(chosenCD).name + ', остальные карты возвращаются в колоду.');`,
  `    var chosenCD = s.deck.splice(pdIdx, 1)[0];
    p.hand.push(chosenCD);
    events.push(p.name + ' берёт ' + artifactById(chosenCD).name + '.');

    /* нужно взять ещё? показываем оставшиеся верхние карты */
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
    }`,
  'выбор по одной с продолжением');

fs.writeFileSync(ep, e, 'utf8');
console.log('правок: ' + n);

/* 2. Карта Омниса: выбрать две из трёх */
const cp = 'game-lab/arena/cards.js';
let c = fs.readFileSync(cp, 'utf8').replace(/\r\n/g, '\n');

const oldCard = c.match(/ab\('veroyatnost'[^)]*\)/);
const line = c.split('\n').find(function (l) { return l.indexOf("ab('veroyatnost'") >= 0; });
if (!line) throw new Error('не найдена способность вычисления вероятностей');
console.log('строка карты: ' + line.trim().slice(0, 160));
