import fs from 'node:fs';

/* 1. Русский генератор правил */
const gp = 'game-lab/tools/gen-rules-doc.mjs';
let g = fs.readFileSync(gp, 'utf8').replace(/\r\n/g, '\n');

const old1 = `add('Способности — личные карты персонажа, собранные в его пул. Применённая карта уходит в сброс и в этой партии больше не возвращается сама по себе.');`;
const new1 = `add('Способности — личные карты персонажа, собранные в его пул. У каждого персонажа есть свежий пул и два сброса: старый и новый.');`;

const old2 = `add('Пул и сброс — разные списки: пул — это то, из чего собирали руку, сброс — то, что уже сыграно. Пополнить руку можно только обменом артефакта: вернуть одну карту из сброса в руку, если в руке есть место по лимиту.');`;
const new2 = `add('Свежий пул — карты, которые ещё не брали в руку. Пока свежий пул не пуст, применённые карты уходят в старый сброс. Когда свежий пул пуст, применённые карты уходят в новый сброс.');
add('');
add('Пополнить руку можно только обменом артефакта: вернуть одну карту из свежего пула, а когда он пуст — из старого сброса, если в руке есть место по лимиту. Из нового сброса обменом возвращать нельзя. Брать карты из нового сброса умеет только «Инсайдерская сделка» Мирай.');`;

if (g.includes(old1) && g.includes(old2)) {
  g = g.replace(old1, new1).replace(old2, new2);
  fs.writeFileSync(gp, g, 'utf8');
  console.log('правила RU: пулы и сбросы');
} else {
  console.log('ПРОПУСК: правила RU');
}

/* 2. Английские правила */
const ep = 'game-lab/tools/en/rules-en.md';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');

const oldE1 = `Abilities are a character's personal cards, collected in their pool. A used card goes to the discard pile and does not return by itself during the game.`;
const newE1 = `Abilities are a character's personal cards, collected in their pool. Each character has a fresh pool and two discard piles: old and new.`;

const oldE2 = `The pool and the discard pile are different lists: the pool is what you built your hand from, the discard pile is what has already been played. You can only refill your hand by exchanging an artifact: return one card from the discard pile to your hand if the hand limit allows.`;
const newE2 = `The fresh pool holds cards that have not been taken into the hand yet. While the fresh pool is not empty, played cards go to the old discard. When the fresh pool is empty, played cards go to the new discard.

You can only refill your hand by exchanging an artifact: return one card from the fresh pool, and when it is empty from the old discard, if the hand limit allows. Nothing can be returned from the new discard by exchange. Only a special ability, Mirai's "Insider Deal", can take cards from the new discard.`;

if (e.includes(oldE1) && e.includes(oldE2)) {
  e = e.replace(oldE1, newE1).replace(oldE2, newE2);
  fs.writeFileSync(ep, e, 'utf8');
  console.log('правила EN: пулы и сбросы');
} else {
  console.log('ПРОПУСК: правила EN');
}
