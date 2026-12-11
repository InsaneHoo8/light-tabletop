import fs from 'node:fs';

/* 1. Карта: посмотреть три и взять одну */
const cp = 'game-lab/arena/cards.js';
let c = fs.readFileSync(cp, 'utf8').replace(/\r\n/g, '\n');

const old = "art('skaner', 'Орбитальный сканер', 'space', 1, 'смотрит три карты колоды и берёт одну', [{ t: 'drawArtifact', n: 1 }, { t: 'lookDeck' }])";
const neu = "art('skaner', 'Орбитальный сканер', 'space', 1, 'смотрит три верхние карты колоды и берёт одну, остальные остаются в колоде', [{ t: 'chooseFromDeck', n: 3, take: 1 }])";

if (!c.includes(old)) throw new Error('не найдена карта сканера');
c = c.replace(old, neu);
fs.writeFileSync(cp, c, 'utf8');
console.log('карта: сканер с выбором из трёх');

/* 2. Русский генератор описаний */
const rp = 'game-lab/tools/desc-from-ops.mjs';
let r = fs.readFileSync(rp, 'utf8').replace(/\r\n/g, '\n');

const oldRu = "      case 'lookDeck':";
const newRu = `      case 'chooseFromDeck':
        return \`смотрит \${NUM(op.n || 3)} верхние карты колоды и берёт одну, остальные остаются в колоде\`;

      case 'lookDeck':`;

if (r.includes(oldRu) && !r.includes('chooseFromDeck')) {
  r = r.replace(oldRu, newRu);
  fs.writeFileSync(rp, r, 'utf8');
  console.log('русские описания: добавлен выбор из колоды');
}

/* 3. Английский генератор описаний */
const ep = 'game-lab/tools/en/desc-en.mjs';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');

const oldEn = "    case 'lookDeck':";
const newEn = `    case 'chooseFromDeck':
      return \`looks at the top \${NUM(op.n || 3)} cards of the deck and takes one, the rest stay in the deck\`;

    case 'lookDeck':`;

if (e.includes(oldEn) && !e.includes('chooseFromDeck')) {
  e = e.replace(oldEn, newEn);
  fs.writeFileSync(ep, e, 'utf8');
  console.log('английские описания: добавлен выбор из колоды');
}
