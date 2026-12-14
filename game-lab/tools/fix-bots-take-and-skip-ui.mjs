import fs from 'node:fs';

/* 1. Движок: бот сначала берёт артефакт */
const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!e.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  e = e.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

rep(`function botMove(s, noise) {
  var p = s.players[s.turn];`,
  `function botMove(s, noise) {
  var p = s.players[s.turn];

  /* бот всегда берёт бесплатный артефакт перед своим действием */
  var tauntBlocks = p.tauntDamage > 0 && p.forceAttack !== null && p.forceAttack !== undefined &&
    p.forceAttack >= 0 && neighbors(s, p.idx).indexOf(p.forceAttack) >= 0;
  if (!p.tookArtifact && !p.noTakeArtifacts && !tauntBlocks &&
      (s.deck.length || s.oldDiscard.length || s.newDiscard.length) && p.hand.length < p.artifactLimit) {
    return [{ action: 'take', picks: {}, score: 99 }];
  }`,
  'бот берёт артефакт первым');

fs.writeFileSync(ep, e, 'utf8');
console.log('правок в движке: ' + n);

/* 2. Интерфейс: меню пропуска всегда выше остальных выборов */
const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');

let m = 0;
function arep(old, neu, label) {
  if (!a.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  a = a.replace(old, neu);
  m++;
  console.log('ok: ' + label);
}

arep(`  function maybeStep() {
    render();
    if (!state || E.isOver(state)) { renderActions(); return; }`,
  `  function maybeStep() {
    render();
    if (!state || E.isOver(state)) { renderActions(); return; }

    /* ход под пропуском важнее любых незакрытых выборов */
    if (state.pendingSkip && state.pendingSkip.idx === human) {
      step = null;
      var skipNow = state.pendingSkip.choice;
      menu([
        {
          label: 'Сыграть ' + skipNow.name + ' и не пропускать ход',
          run: function () { doApply('releaseSkip', { use: true }); }
        },
        {
          label: 'Пропустить ход',
          run: function () { doApply('releaseSkip', { use: false }); }
        }
      ], 'Ваш ход под пропуском. Сыграть карту, снимающую пропуск?', true);
      return;
    }`,
  'пропуск показывается первым');

fs.writeFileSync(ap, a, 'utf8');
console.log('правок в интерфейсе: ' + m);
