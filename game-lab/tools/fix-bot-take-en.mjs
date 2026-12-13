import fs from 'node:fs';

/* 1. Движок: бот берёт даже последнюю карту и не пишет пустое имя */
let e = fs.readFileSync('game-lab/arena/engine.js', 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!e.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  e = e.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

rep(`          if (s.deck.length < 2) break;`, `          if (!s.deck.length) break;`, 'бот берёт последнюю карту');

rep(`        events.push(actor.name + ' смотрит верх колоды и берёт ' + takenNames.join(', ') + ', остальные возвращаются в колоду.');`,
  `        if (takenNames.length) {
          events.push(actor.name + ' смотрит верх колоды и берёт ' + takenNames.join(', ') + ', остальные возвращаются в колоду.');
        } else {
          events.push(actor.name + ' смотрит верх колоды, но брать нечего.');
        }`,
  'пустой добор');

fs.writeFileSync('game-lab/arena/engine.js', e, 'utf8');
console.log('правок в движке: ' + n);

/* 2. Правила перевода для психоза и добора */
const ep = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');

if (!s.includes('controls:')) {
  const anchor = `  rules: [`;
  const rules =
    `  rules: [
    [/^(.+) подчиняет: (.+)\\.$/, '$1 controls: $2.'],
    [/^Психоз: (.+) бьёт способностью «(.+)»\\.$/, 'Psychosis: $1 strikes with the ability "$2".'],
    [/^Психоз: (.+) бьёт обычной атакой на (\\d+)\\.$/, 'Psychosis: $1 strikes with a basic attack for $2.'],
    [/^(.+) смотрит верх колоды, но брать нечего\\.$/, '$1 looks at the top of the deck, but there is nothing to take.'],
`;
  s = s.replace(anchor, rules);
  fs.writeFileSync(ep, s, 'utf8');
  console.log('правила психоза добавлены');
} else {
  console.log('правила уже есть');
}
