import fs from 'node:fs';

let n = 0;

/* 1. Описание сканера: колода артефактов */
let c = fs.readFileSync('game-lab/arena/cards.js', 'utf8').replace(/\r\n/g, '\n');
const oldSkaner = "'смотрит три верхние карты колоды и берёт одну, остальные остаются в колоде'";
const newSkaner = "'смотрит три верхние карты колоды артефактов и берёт одну, остальные остаются в колоде'";
if (c.includes(oldSkaner)) {
  c = c.replace(oldSkaner, newSkaner);
  fs.writeFileSync('game-lab/arena/cards.js', c, 'utf8');
  n++;
  console.log('ok: описание сканера');
}

/* 2. Русский генератор: выбор из колоды с числом карт */
let r = fs.readFileSync('game-lab/tools/desc-from-ops.mjs', 'utf8').replace(/\r\n/g, '\n');
const oldRu = "        return `смотрит ${NUM(op.n || 3)} верхние карты колоды и берёт одну, остальные остаются в колоде`;";
const newRu = `        var takeRu = op.take || 1;
        var wordRu = takeRu === 1 ? 'одну' : (takeRu === 2 ? 'две' : NUM(takeRu));
        return \`смотрит \${NUM(op.n || 3)} верхние карты колоды артефактов и берёт \${wordRu}, остальные остаются в колоде\`;`;
if (r.includes(oldRu)) {
  r = r.replace(oldRu, newRu);
  fs.writeFileSync('game-lab/tools/desc-from-ops.mjs', r, 'utf8');
  n++;
  console.log('ok: русское описание выбора');
}

/* 3. Английский генератор */
let e = fs.readFileSync('game-lab/tools/en/desc-en.mjs', 'utf8').replace(/\r\n/g, '\n');
const oldEn = "      return `looks at the top ${NUM(op.n || 3)} cards of the deck and takes one, the rest stay in the deck`;";
const newEn = `      var takeEn = op.take || 1;
      return \`looks at the top \${NUM(op.n || 3)} cards of the artifact deck and takes \${NUM(takeEn)}, the rest stay in the deck\`;`;
if (e.includes(oldEn)) {
  e = e.replace(oldEn, newEn);
  fs.writeFileSync('game-lab/tools/en/desc-en.mjs', e, 'utf8');
  n++;
  console.log('ok: английское описание выбора');
}

console.log('правок: ' + n);
