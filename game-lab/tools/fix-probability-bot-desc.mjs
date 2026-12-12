import fs from 'node:fs';

/* 1. Бот: берёт столько карт, сколько положено */
const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!e.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  e = e.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

rep(`        /* бот берёт самую дорогую карту, остальные остаются в колоде */
        var bestCD = 0;
        for (var cdI = 1; cdI < topCards.length; cdI++) {
          if (artifactById(topCards[cdI]).cost > artifactById(topCards[bestCD]).cost) bestCD = cdI;
        }
        var takenCD = s.deck.splice(bestCD, 1)[0];
        actor.hand.push(takenCD);
        events.push(actor.name + ' смотрит верх колоды и берёт ' + artifactById(takenCD).name + ', остальные возвращаются в колоду.');
        break;`,
  `        /* бот берёт несколько самых дорогих карт, остальные остаются в колоде */
        var takenNames = [];
        for (var cdT = 0; cdT < takeCountCD; cdT++) {
          if (s.deck.length < 2) break;
          var bestCD = 0;
          for (var cdI = 1; cdI < s.deck.length && cdI < topCards.length; cdI++) {
            if (artifactById(s.deck[cdI]).cost > artifactById(s.deck[bestCD]).cost) bestCD = cdI;
          }
          var takenCD = s.deck.splice(bestCD, 1)[0];
          actor.hand.push(takenCD);
          takenNames.push(artifactById(takenCD).name);
        }
        events.push(actor.name + ' смотрит верх колоды и берёт ' + takenNames.join(', ') + ', остальные возвращаются в колоду.');
        break;`,
  'бот берёт несколько карт');

fs.writeFileSync(ep, e, 'utf8');
console.log('правок в движке: ' + n);

/* 2. Описания в генераторах */
let r = fs.readFileSync('game-lab/tools/desc-from-ops.mjs', 'utf8').replace(/\r\n/g, '\n');
if (r.includes("'смотрит верхние карты колоды'")) {
  r = r.replace("'смотрит верхние карты колоды'", "'смотрит верхние карты колоды артефактов'");
  fs.writeFileSync('game-lab/tools/desc-from-ops.mjs', r, 'utf8');
  console.log('русское описание: колода артефактов');
}
if (r.includes('смотрит ${NUM(op.n || 3)} верхние карты колоды и берёт одну')) {
  r = r.replace('смотрит ${NUM(op.n || 3)} верхние карты колоды и берёт одну', 'смотрит ${NUM(op.n || 3)} верхние карты колоды артефактов и берёт одну');
  fs.writeFileSync('game-lab/tools/desc-from-ops.mjs', r, 'utf8');
  console.log('русское описание добора: колода артефактов');
}

let en = fs.readFileSync('game-lab/tools/en/desc-en.mjs', 'utf8').replace(/\r\n/g, '\n');
if (en.includes("'looks at the top of the deck'")) {
  en = en.replace("'looks at the top of the deck'", "'looks at the top of the artifact deck'");
  fs.writeFileSync('game-lab/tools/en/desc-en.mjs', en, 'utf8');
  console.log('английское описание: колода артефактов');
}
