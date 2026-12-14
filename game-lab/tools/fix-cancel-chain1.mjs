import fs from 'node:fs';

/* 1. Движок: помним исходное число подчинённых психоза */
let e = fs.readFileSync('game-lab/arena/engine.js', 'utf8').replace(/\r\n/g, '\n');
const oldPsy = `          s.pendingPsyhoz = { actor: actor.idx, remaining: controlled };`;
const newPsy = `          s.pendingPsyhoz = { actor: actor.idx, remaining: controlled, total: controlled.length };`;

if (e.includes(oldPsy)) {
  e = e.replace(oldPsy, newPsy);
  fs.writeFileSync('game-lab/arena/engine.js', e, 'utf8');
  console.log('ok: total у психоза');
} else {
  console.log('психоз: шаблон не найден');
}

/* 2. Интерфейс: отмена цепочки выбора до первого выбранного */
const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

rep(`  var history = [];        /* все применённые действия по порядку */`,
  `  var history = [];        /* все применённые действия по порядку */
  var chainSnapshot = null;  /* снимок партии до начала цепочки выбора */
  var chainHistoryLen = 0;`,
  'переменные снимка');

/* можно ли ещё отменить выбор */
rep(`  function cancelStep() {`,
  `  /* можно ли отменить ещё не законченный выбор */
  function canCancelPending() {
    if (!state || !chainSnapshot) return false;
    if (state.pendingAbility && state.pendingAbility.actor === human && state.pendingAbility.chosen > 0) return false;
    if (state.pendingDeck && state.pendingDeck.actor === human && state.pendingDeck.chosen > 0) return false;
    if (state.pendingPsyhoz && state.pendingPsyhoz.actor === human &&
        state.pendingPsyhoz.total !== undefined &&
        state.pendingPsyhoz.remaining.length < state.pendingPsyhoz.total) return false;
    return true;
  }

  function rollbackChain() {
    if (!chainSnapshot) return false;
    state = JSON.parse(chainSnapshot);
    history.length = chainHistoryLen;
    chainSnapshot = null;
    step = null;
    clearTimeout(botTimer);
    saveGame();
    say('Действие отменено, ничего не потрачено.');
    render();
    renderActions();
    return true;
  }

  function cancelStep() {`,
  'функции отмены');

rep(`  function cancelStep() {
    if (hasPendingChoice()) {
      /* обязательный выбор отменить нельзя: возвращаем его на экран */
      step = null;
      say('Этот выбор обязателен, отменить его нельзя.');
      maybeStep();
      return;
    }

    step = null;
    say('Выбор отменён.');
    renderActions();
  }`,
  `  function cancelStep() {
    if (hasPendingChoice()) {
      if (canCancelPending() && rollbackChain()) return;

      /* выбор уже начат или он не наш — вернуть его на экран */
      step = null;
      say('Этот выбор уже начат, закончите его.');
      maybeStep();
      return;
    }

    step = null;
    say('Выбор отменён.');
    renderActions();
  }`,
  'отмена цепочки');

/* снимок при начале цепочки и очистка в конце */
rep(`    if (res && res.ok) { history.push({ a: action, p: picks }); saveGame(); }`,
  `    var snapshotBefore = state && !chainSnapshot ? JSON.stringify(state) : null;
    if (res && res.ok) {
      history.push({ a: action, p: picks });
      saveGame();

      if (!chainSnapshot && snapshotBefore && hasPendingChoice()) {
        chainSnapshot = snapshotBefore;
        chainHistoryLen = history.length - 1;
      } else if (chainSnapshot && !hasPendingChoice()) {
        chainSnapshot = null;
      }
    }`,
  'снимок цепочки в doApply');

rep(`    if (!res || !res.ok) {
      say('Так нельзя: ' + (res && res.text ? res.text : 'действие недоступно'));
      render();
      if (hasPendingChoice()) maybeStep();
      else renderActions();
      return;
    }`,
  `    if (!res || !res.ok) {
      say('Так нельзя: ' + (res && res.text ? res.text : 'действие недоступно'));
      render();
      if (hasPendingChoice()) maybeStep();
      else renderActions();
      return;
    }

    if (savedOkIgnore) savedOkIgnore = null;`,
  'заглушка');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
