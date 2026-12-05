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

/* 1. сохранение пишет выбор карт */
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
  'сохранение выборов');

/* 2. чтение старых сохранений */
rep(`      if (!data || !data.seed || !data.chars || !data.history) return null;`,
  `      if (!data || !data.seed || !data.chars) return null;
      if (!data.history) data.history = [];
      if (!data.picks) data.picks = [];`,
  'чтение выборов');

/* 3. восстановление с драфтом */
const oldResume = `    state = E.newGame({ count: 4, seed: data.seed, chars: data.chars });
    human = 0;
    /* драфт: каждый сам собирает руку из своего пула */

    seedUsed = data.seed;
    charsUsed = data.chars;
    history = [];`;

const newResume = `    state = E.newGame({ count: 4, seed: data.seed, chars: data.chars });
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

    drafting = false;`;

rep(oldResume, newResume, 'восстановление с драфтом');

/* 4. старт новой партии: сброс выборов и без автосбора */
rep(`    history = [];
    clearSave();

    E.runBotsPick(state, -1);`,
  `    history = [];
    picks = [];
    clearSave();`,
  'старт без автосбора');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
