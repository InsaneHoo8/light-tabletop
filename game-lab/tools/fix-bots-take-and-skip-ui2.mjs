import fs from 'node:fs';

/* 1. Движок: бот сначала берёт артефакт */
const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');

const old = `function botMove(s, noise) {
  if (s.phase !== 'main') return null;
  var p = me(s);`;

const neu = `function botMove(s, noise) {
  if (s.phase !== 'main') return null;
  var p = me(s);

  /* бот всегда берёт бесплатный артефакт перед своим действием */
  var tauntBlocks = p.tauntDamage > 0 && p.forceAttack !== null && p.forceAttack !== undefined &&
    p.forceAttack >= 0 && neighbors(s, p.idx).indexOf(p.forceAttack) >= 0;
  if (!p.tookArtifact && !p.noTakeArtifacts && !tauntBlocks &&
      (s.deck.length || s.oldDiscard.length || s.newDiscard.length) && p.hand.length < p.artifactLimit) {
    return [{ action: 'take', picks: {}, score: 99 }];
  }`;

if (!e.includes(old)) throw new Error('не найдено начало botMove');
e = e.replace(old, neu);
fs.writeFileSync(ep, e, 'utf8');
console.log('ok: бот берёт артефакт первым');

/* 2. Интерфейс: меню пропуска всегда выше остальных выборов */
const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');

const oldA = `  function maybeStep() {
    render();
    if (!state || E.isOver(state)) { renderActions(); return; }`;

const neuA = `  function maybeStep() {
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
    }`;

if (!a.includes(oldA)) throw new Error('не найдено начало maybeStep');
a = a.replace(oldA, neuA);
fs.writeFileSync(ap, a, 'utf8');
console.log('ok: пропуск показывается первым');
