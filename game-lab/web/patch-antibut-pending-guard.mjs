import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

rep(`      (state.pendingPsyhoz && state.pendingPsyhoz.actor === human) ||
      (state.pendingPyanaya && state.pendingPyanaya.actor === human)
    );`,
  `      (state.pendingPsyhoz && state.pendingPsyhoz.actor === human) ||
      (state.pendingPyanaya && state.pendingPyanaya.actor === human) ||
      (state.turn === human && state.players[human].antiChoicePending)
    );`,
  'анти-бутерброд в незакрытых выборах');

rep(`  function canCancelPending() {
    if (!state || !chainSnapshot) return false;`,
  `  function canCancelPending() {
    if (!state || !chainSnapshot) return false;
    if (state.players[human] && state.players[human].antiChoicePending) return false;`,
  'нельзя отменить выбор баффа');

fs.writeFileSync(p, s, 'utf8');
console.log('правок app: ' + n);
