import fs from 'node:fs';

const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function rep(old, neu, label) {
  if (!a.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  a = a.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

rep(`    turnInfo: document.getElementById('turn-info'),`,
  `    turnInfo: document.getElementById('turn-info'),
    turnHeading: document.getElementById('turn-h'),`,
  'ссылка на заголовок');

rep(`    var owner = E.pickOwner(state);
    if (owner !== human) {
      el.turnInfo.textContent = 'Соперники собирают руку: ' + state.players[owner].name + '.';
      E.runBotsPick(state, human);
      setTimeout(renderDraft, 250);
      return;
    }`,
  `    el.turnHeading.textContent = 'Сбор руки';

    var owner = E.pickOwner(state);
    if (owner !== human) {
      el.turnInfo.textContent = 'Соперники выбирают способности.';
      E.runBotsPick(state, human);
      setTimeout(renderDraft, 250);
      return;
    }`,
  'драфт: без имени соперника');

rep(`    el.turnInfo.textContent = 'Сбор руки: осталось взять ' + (me.handLimit - me.abilities.length) + '.';`,
  `    el.turnHeading.textContent = 'Сбор руки';
    el.turnInfo.textContent = 'Осталось взять способностей: ' + (me.handLimit - me.abilities.length) + '.';`,
  'драфт: осталось взять');

rep(`function render() {
    if (!state) return;
    var p = state.players[human];`,
  `function render() {
    if (!state) return;
    var p = state.players[human];

    if (el.turnHeading) el.turnHeading.textContent = state.phase === 'pick' ? 'Сбор руки' : 'Ваш ход';`,
  'заголовок в бою');

fs.writeFileSync(ap, a, 'utf8');
console.log('правок: ' + n);
