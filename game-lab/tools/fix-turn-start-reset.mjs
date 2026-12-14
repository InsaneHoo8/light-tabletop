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

/* 1. Общий сброс на начало хода */
rep(`function endTurn(s, events) {`,
  `/* сброс состояния, которое живёт один ход: вызывается на старте чьего-то хода */
function resetTurnStart(p) {
  p.passiveUsed = {};
  p.grantedThisAction = false;
  p.tookArtifact = false;
  if (p.restrictTarget !== null) p.restrictArmed = true;
  if (p.reduceTurns > 0) {
    p.reduceTurns--;
    if (p.reduceTurns === 0) p.reduce = 0;
  }
}

function endTurn(s, events) {`,
  'функция сброса хода');

rep(`  var nextP = s.players[s.turn];
  nextP.passiveUsed = {};
  nextP.grantedThisAction = false;
  nextP.tookArtifact = false;
  if (nextP.restrictTarget !== null) nextP.restrictArmed = true;
  if (nextP.reduceTurns > 0) {
    nextP.reduceTurns--;
    if (nextP.reduceTurns === 0) nextP.reduce = 0;
  }`,
  `  resetTurnStart(s.players[s.turn]);`,
  'сброс через функцию');

/* 2. Пропуск хода: сбрасываем и следующего, иначе флаг «уже брал» переживает пропуск */
rep(`      cur.skipNext = 0;
      events.push(cur.name + ' пропускает ход.');
      s.turn = nextAlive(s, s.turn);`,
  `      cur.skipNext = 0;
      cur.noTakeArtifacts = 0;
      events.push(cur.name + ' пропускает ход.');
      s.turn = nextAlive(s, s.turn);
      resetTurnStart(s.players[s.turn]);`,
  'сброс после пропуска');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
