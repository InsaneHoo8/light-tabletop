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

/* ---------- состояние сохранения ---------- */
rep(`  var soundOn = false;`,
  `  var soundOn = false;
  var history = [];        /* все применённые действия по порядку */
  var seedUsed = null;
  var charsUsed = null;
  var SAVE_KEY = 'light-tabletop-save';`,
  'переменные сохранения');

/* ---------- запись и чтение ---------- */
rep(`  /* ---------- старт ---------- */`,
  `  function saveGame() {
    if (!state || E.isOver(state)) return;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        seed: seedUsed,
        chars: charsUsed,
        history: history,
        stamp: Date.now()
      }));
    } catch (e) { /* приватный режим — не страшно */ }
  }

  function loadSave() {
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || !data.seed || !data.chars || !data.history) return null;
      return data;
    } catch (e) { return null; }
  }

  function clearSave() {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
  }

  /* восстановление: тот же посев, те же персонажи, те же действия по порядку */
  function resumeGame() {
    var data = loadSave();
    if (!data) { say('Сохранённой партии нет.'); return; }

    state = E.newGame({ count: 4, seed: data.seed, chars: data.chars });
    human = 0;
    E.runBotsPick(state, -1);

    seedUsed = data.seed;
    charsUsed = data.chars;
    history = [];
    for (var i = 0; i < data.history.length; i++) {
      var mv = data.history[i];
      var res = E.apply(state, mv.a, mv.p);
      if (!res || !res.ok) { say('Сохранение не подошло, начинаем заново.'); return; }
      history.push(mv);
    }

    saidOver = false;
    el.start.hidden = true;
    el.game.hidden = false;
    el.log.innerHTML = '';
    say('Партия восстановлена. Круг ' + state.round + '.');
    render();
    maybeStep();
  }

  /* ---------- старт ---------- */`,
  'сохранение и восстановление');

/* ---------- старт: запоминаем посев и персонажей ---------- */
rep(`    state = E.newGame({ count: 4, seed: seed, chars: [myChar.id].concat(shuffleIds(others, seed)) });
    human = 0;`,
  `    var lineup = [myChar.id].concat(shuffleIds(others, seed));
    state = E.newGame({ count: 4, seed: seed, chars: lineup });
    human = 0;
    seedUsed = seed;
    charsUsed = lineup;
    history = [];
    clearSave();`,
  'старт запоминает состав');

/* ---------- запись действий ---------- */
rep(`  function doApply(action, picks) {
    var res = E.apply(state, action, picks);`,
  `  function doApply(action, picks) {
    var res = E.apply(state, action, picks);
    if (res && res.ok) { history.push({ a: action, p: picks }); saveGame(); }`,
  'запись действия игрока');

rep(`    var res = E.apply(state, mv.action, mv.picks);
    if (res && res.text) {`,
  `    var res = E.apply(state, mv.action, mv.picks);
    if (res && res.ok) { history.push({ a: mv.action, p: mv.picks }); saveGame(); }
    if (res && res.text) {`,
  'запись хода бота');

/* ---------- очистка после боя ---------- */
rep(`        saidOver = true;
        showResult();`,
  `        saidOver = true;
        clearSave();
        showResult();`,
  'очистка сохранения после боя');

/* ---------- клавиша продолжения ---------- */
rep(`    if (key === 'n') {`,
  `    if (key === 'c' && !state) {
      resumeGame();
      return;
    }

    if (key === 'n') {`,
  'клавиша C');

/* ---------- кнопка продолжения на стартовом экране ---------- */
rep(`  el.charSelect.addEventListener('change', showCharacter);`,
  `  var resumeButton = document.getElementById('resume-button');
  if (resumeButton) {
    var saved = loadSave();
    if (saved) {
      resumeButton.hidden = false;
      resumeButton.textContent = 'Продолжить бой (круг ' + Math.max(1, Math.round(saved.history.length / 4)) + ')';
      resumeButton.addEventListener('click', resumeGame);
    } else {
      resumeButton.hidden = true;
    }
  }

  el.charSelect.addEventListener('change', showCharacter);`,
  'кнопка продолжения');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
