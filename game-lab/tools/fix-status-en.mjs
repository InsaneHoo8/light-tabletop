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

/* Сводка о столе: каждое утверждение отдельным предложением, без «из» в списках */
rep(`  var others = [];
  for (var i = 0; i < s.players.length; i++) {
    var q = s.players[i];
    if (i === p.idx) continue;
    others.push(q.alive ? q.name + ': ' + q.hp + ' из ' + q.maxHp : q.name + ': выбыл');
  }
  parts.push('Остальные — ' + others.join('; ') + '.');
  parts.push('Артефактов в руке: ' + p.hand.length + '.');
  parts.push(p.abilities.length ? 'Способности: ' + p.abilities.map(function (a) { return a.name + ' за ' + a.cost; }).join('; ') + '.' : 'Способностей в руке нет.');`,
  `  parts.push('Остальные участники.');
  for (var i = 0; i < s.players.length; i++) {
    var q = s.players[i];
    if (i === p.idx) continue;
    parts.push(q.alive ? q.name + ': ' + q.hp + ' из ' + q.maxHp + '.' : q.name + ': выбыл.');
  }
  parts.push('Артефактов в руке: ' + p.hand.length + '.');
  parts.push(p.abilities.length
    ? 'Способности: ' + p.abilities.map(function (a) { return a.name + ' (' + a.cost + ')'; }).join('; ') + '.'
    : 'Способностей в руке нет.');`,
  'сводка стола по предложениям');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);

/* Правила перевода */
const ep = 'game-lab/i18n/en-engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');

if (!e.includes('Your turn, round')) {
  const anchor = `  rules: [`;
  const rules =
    `  rules: [
    [/^Ваш ход, круг (\\d+)\\.$/, 'Your turn, round $1.'],
    [/^Вы (.+)\\.$/, 'You are $1.'],
    [/^Здоровье (\\d+) из (\\d+)\\.$/, 'Health $1 of $2.'],
    [/^Менталка (\\d+) из (\\d+)\\.$/, 'Mental $1 of $2.'],
    [/^Энергия (\\d+) из (\\d+)\\.$/, 'Energy $1 of $2.'],
    [/^Остальные участники\\.$/, 'Other players.'],
    [/^(.+): (\\d+) из (\\d+)\\.$/, '$1: $2 of $3.'],
    [/^(.+): выбыл\\.$/, '$1: eliminated.'],
    [/^Артефактов в руке: (\\d+)\\.$/, 'Artifacts in hand: $1.'],
    [/^Способности: (.+)\\.$/, 'Abilities: $1.'],
    [/^Способностей в руке нет\\.$/, 'No abilities in hand.'],
`;
  e = e.replace(anchor, rules);
  fs.writeFileSync(ep, e, 'utf8');
  console.log('правила сводки добавлены');
}
