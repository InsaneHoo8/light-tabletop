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

/* ---------- сохранение теперь хранит и драфт ---------- */
rep(`  var history = [];        /* все применённые действия по порядку */`,
  `  var history = [];        /* все применённые действия по порядку */
  var picks = [];          /* ваши выборы карт при сборе руки */`,
  'массив выборов');

rep(`      localStorage.setItem(SAVE_KEY, JSON.stringify({
        seed: seedUsed,
        chars: charsUsed,
        history: history,
        stamp: Date.now()
      }));`,
  `      localStorage.setItem(SAVE_KEY, JSON.stringify({
        seed: seedUsed,
        chars: charsUsed,
        picks: picks,
        history: history,
        stamp: Date.now()
      }));`,
  'запись выборов в сохранение');

rep(`      if (!data || !data.seed || !data.chars || !data.history) return null;`,
  `      if (!data || !data.seed || !data.chars) return null;
      if (!data.history) data.history = [];
      if (!data.picks) data.picks = [];`,
  'чтение выборов');

/* ---------- восстановление: сначала драфт, потом бой ---------- */
rep(`    state = E.newGame({ count: 4, seed: data.seed, chars: data.chars });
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
    }`,
  `    state = E.newGame({ count: 4, seed: data.seed, chars: data.chars });
    human = 0;

    seedUsed = data.seed;
    charsUsed = data.chars;
    history = [];
    picks = [];

    /* повторяем сбор руки: боты выбирают сами, ваши выборы берём из сохранения */
    var pickGuard = 0;
    while (state.phase === 'pick' && pickGuard++ < 200) {
      var owner = E.pickOwner(state);
      if (owner === human) {
        var nextId = data.picks[picks.length];
        if (!nextId) break;
        var pr = E.pickAbility(state, nextId);
        if (!pr.ok) break;
        picks.push(nextId);
      } else {
        E.runBotsPick(state, human);
      }
    }

    drafting = false;

    for (var i = 0; i < data.history.length; i++) {
      var mv = data.history[i];
      var res = E.apply(state, mv.a, mv.p);
      if (!res || !res.ok) { say('Сохранение не подошло, начинаем заново.'); return; }
      history.push(mv);
    }`,
  'восстановление с драфтом');

/* ---------- запись выбора карты ---------- */
rep(`    var res = E.pickAbility(state, ab.id);
    if (!res.ok) { say('Так нельзя: ' + res.text); renderDraft(); return; }`,
  `    var res = E.pickAbility(state, ab.id);
    if (!res.ok) { say('Так нельзя: ' + res.text); renderDraft(); return; }
    picks.push(ab.id);
    saveGame();`,
  'запись выбора карты');

/* ---------- сброс выборов при новой партии ---------- */
rep(`    history = [];
    clearSave();`,
  `    history = [];
    picks = [];
    clearSave();`,
  'сброс выборов при старте');

/* ---------- сохранение работает и во время драфта ---------- */
rep(`  function saveGame() {
    if (!state || E.isOver(state)) return;`,
  `  function saveGame() {
    if (!state || E.isOver(state)) return;`,
  'проверка сохранения');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
