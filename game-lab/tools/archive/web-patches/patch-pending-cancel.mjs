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

/* 1. Отмена не прячет обязательный выбор */
rep(`  function cancelStep() {
    step = null;
    say('Выбор отменён.');
    renderActions();
  }`,
  `  function hasPendingChoice() {
    if (!state) return false;
    return Boolean(
      (state.pendingAbility && state.pendingAbility.actor === human) ||
      (state.pendingDeck && state.pendingDeck.actor === human) ||
      (state.pendingDiscard && state.pendingDiscard.actor === human) ||
      (state.pendingChoice && state.pendingChoice.target === human) ||
      (state.pendingSkip && state.pendingSkip.idx === human) ||
      (state.pendingPsyhoz && state.pendingPsyhoz.actor === human)
    );
  }

  function cancelStep() {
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
  'отмена при обязательном выборе');

/* 2. Если движок отказал, а выбор остался — показываем его снова */
rep(`    if (!res || !res.ok) {
      say('Так нельзя: ' + (res && res.text ? res.text : 'действие недоступно'));
      render();
      renderActions();
      return;
    }`,
  `    if (!res || !res.ok) {
      say('Так нельзя: ' + (res && res.text ? res.text : 'действие недоступно'));
      render();
      if (hasPendingChoice()) maybeStep();
      else renderActions();
      return;
    }`,
  'возврат выбора после отказа');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
