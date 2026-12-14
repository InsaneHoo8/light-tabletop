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

rep(`    pendingPsyhoz: null\n`, `    pendingPsyhoz: null,
    pendingAbility: null,
    freeActionPending: null\n`, 'поля состояния');

rep(`    if (ab.freeAction) freeAction = true;`,
  `    if (ab.freeAction) {
      freeAction = true;
      if (s.pendingDiscard || s.pendingAbility || s.pendingDeck) s.freeActionPending = p.idx;
    }`,
  'запоминаем карту без действия');

rep(`  if (freeAction) return { ok: true, text: events.join(' ') };
  endTurn(s, events);`,
  `  if (s.freeActionPending === p.idx) {
    s.freeActionPending = null;
    return { ok: true, text: events.join(' ') };
  }

  if (freeAction) return { ok: true, text: events.join(' ') };
  endTurn(s, events);`,
  'ход остаётся после цепочки');

rep(`function endTurn(s, events) {
  var p = me(s);`,
  `function endTurn(s, events) {
  var p = me(s);
  s.freeActionPending = null;`,
  'сброс при смене хода');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
