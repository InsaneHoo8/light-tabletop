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

/* ---------- 1. единая панель выбора ---------- */

rep(`  function renderActions() {
    el.actions.innerHTML = '';
    el.options.innerHTML = '';
    el.prompt.textContent = '';
`,
  `  function renderActions() {
    /* пока открыт выбор варианта, вместо действий показываем его в том же месте */
    if (step && state && !E.isOver(state) && state.turn === human) {
      renderStepPanel();
      return;
    }

    el.actions.innerHTML = '';
    el.options.innerHTML = '';
    el.prompt.textContent = '';
`,
  'renderActions учитывает выбор');

rep(`  function menu(options, prompt) {
    step = { options: options };
    el.prompt.textContent = prompt;
    el.options.innerHTML = '';
    options.forEach(function (o, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = (i + 1) + '. ' + o.label;
      b.addEventListener('click', function () { optionPicked(i); });
      el.options.appendChild(b);
    });
    say(prompt + ' ' + options.map(function (o, i) { return (i + 1) + ', ' + o.label; }).join('. '));
  }`,
  `  function menu(options, prompt) {
    step = { options: options, prompt: prompt };
    say(prompt + ' ' + options.map(function (o, i) { return (i + 1) + ', ' + o.label; }).join('. '));
    renderStepPanel();
  }

  /* панель выбора занимает место списка действий, снизу кнопка «Назад» */
  function renderStepPanel() {
    el.actions.innerHTML = '';
    el.options.innerHTML = '';
    el.prompt.textContent = step.prompt || '';

    step.options.forEach(function (o, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = (i + 1) + '. ' + o.label;
      b.addEventListener('click', function () { optionPicked(i); });
      el.actions.appendChild(b);
    });

    var back = document.createElement('button');
    back.type = 'button';
    back.className = 'back';
    back.textContent = '0. Назад к действиям';
    back.addEventListener('click', function () { cancelStep(); });
    el.actions.appendChild(back);

    var first = el.actions.querySelector('button');
    if (first) first.focus({ preventScroll: true });
  }

  function cancelStep() {
    step = null;
    say('Выбор отменён.');
    renderActions();
  }`,
  'единая панель выбора');

rep(`    var container = step ? el.options : el.actions;`,
  `    var container = el.actions;`,
  'фокус по одной панели');

rep(`      if (step) { clearStep(); renderActions(); say('Выбор отменён.'); }`,
  `      if (step) { cancelStep(); }`,
  'Escape отменяет выбор');

/* ---------- 2. выход в главное меню ---------- */

rep(`  function maybeStep() {`,
  `  function exitToMenu() {
    clearTimeout(botTimer);
    step = null;
    drafting = false;
    if (state && !E.isOver(state)) saveGame();
    state = null;
    el.game.hidden = true;
    el.start.hidden = false;
    el.status.textContent = '';
    el.log.innerHTML = '';
    el.actions.innerHTML = '';
    el.options.innerHTML = '';
    el.prompt.textContent = '';
    el.turnInfo.textContent = '';
    say('Главное меню. Выбор персонажа.');
    el.charToggle.focus();
  }

  function maybeStep() {`,
  'выход в меню');

/* ---------- 3. случайный первый ход, воспроизводимый по зерну ---------- */

rep(`  function beginDraft() {
    drafting = true;`,
  `  /* кто ходит первым, зависит от зерна партии: при восстановлении порядок тот же */
  function startSeat() {
    return Math.abs(seedUsed || 0) % 4;
  }

  function applyStartSeat() {
    if (state && state.phase === 'main') state.turn = startSeat();
  }

  function beginDraft() {
    drafting = true;`,
  'функции первого хода');

rep(`    if (!state || state.phase !== 'pick') {
      drafting = false;
      say('Рука собрана. Бой начинается.');`,
  `    if (!state || state.phase !== 'pick') {
      drafting = false;
      applyStartSeat();
      say('Рука собрана. Бой начинается. Первым ходит ' + state.players[state.turn].name + '.');`,
  'первый ход после драфта');

rep(`    drafting = false;
    for (var i = 0; i < data.history.length; i++) {`,
  `    drafting = false;
    applyStartSeat();
    for (var i = 0; i < data.history.length; i++) {`,
  'первый ход при восстановлении');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
