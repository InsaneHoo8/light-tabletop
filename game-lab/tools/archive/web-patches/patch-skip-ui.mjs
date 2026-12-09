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

/* 1. движок должен знать, кто человек */
rep(`state = E.newGame({ count: 4, seed: seed, chars: lineup, fairBots: true });`,
  `state = E.newGame({ count: 4, seed: seed, chars: lineup, fairBots: true, humanIdx: seat });`,
  'новый параметр при старте');

rep(`state = E.newGame({ count: 4, seed: data.seed, chars: data.chars, fairBots: true });`,
  `state = E.newGame({ count: 4, seed: data.seed, chars: data.chars, fairBots: true, humanIdx: data.seat === undefined ? 0 : data.seat });`,
  'новый параметр при восстановлении');

/* 2. вопрос о пропуске */
rep(`  function maybeStep() {
    render();
    if (!state || E.isOver(state)) { renderActions(); return; }`,
  `  function maybeStep() {
    render();
    if (!state || E.isOver(state)) { renderActions(); return; }

    /* ход под пропуском: спрашиваем, играть ли карту против пропуска */
    if (state.pendingSkip && !step) {
      var skipChoice = state.pendingSkip.choice;
      menu([
        {
          label: 'Сыграть ' + skipChoice.name + ' и не пропускать ход',
          run: function () { doApply('releaseSkip', { use: true }); }
        },
        {
          label: 'Пропустить ход',
          run: function () { doApply('releaseSkip', { use: false }); }
        }
      ], 'Ваш ход под пропуском. Сыграть карту, снимающую пропуск?');
      return;
    }`,
  'вопрос о пропуске');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
