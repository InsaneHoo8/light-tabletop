import fs from 'node:fs';

const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function rep(old, neu, label) {
  if (!a.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  a = a.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* 1. Подсказка про отмену и кнопка отмены */
rep(`    el.prompt.textContent = 'Ваша рука: ' + me.abilities.length + ' из ' + me.handLimit +
      '. Выберите карту из пула: цифра или стрелки с Enter.';`,
  `    el.prompt.textContent = 'Ваша рука: ' + me.abilities.length + ' из ' + me.handLimit +
      '. Выберите карту из пула: цифра или стрелки с Enter.' +
      (picks.length ? ' Escape — вернуть последний выбор.' : '');`,
  'подсказка про отмену');

rep(`    var first = el.actions.querySelector('button');
    if (first) first.focus({ preventScroll: true });`,
  `    if (picks.length) {
      var lastUndo = E.abilityById(picks[picks.length - 1]);
      var undoBtn = document.createElement('button');
      undoBtn.type = 'button';
      undoBtn.className = 'undo-pick';
      undoBtn.textContent = 'Отменить последний выбор' + (lastUndo ? ': ' + lastUndo.name : '');
      undoBtn.addEventListener('click', undoLastPick);
      el.actions.appendChild(undoBtn);
    }

    var first = el.actions.querySelector('button');
    if (first) first.focus({ preventScroll: true });`,
  'кнопка отмены выбора');

/* 2. Сама отмена: пересобираем драфт с прежними выборами */
rep(`  function pickCard(index) {`,
  `  function undoLastPick() {
    if (!state || state.phase !== 'pick' || !picks.length) {
      say('Отменять пока нечего.');
      return;
    }

    var removedId = picks.pop();
    var removed = E.abilityById(removedId);

    /* пересобираем партию с тем же зерном и повторяем все выборы, кроме последнего */
    var fresh = E.newGame({ count: 4, seed: seedUsed, chars: charsUsed, fairBots: true, humanIdx: human });
    var xi = 0;
    var guard = 0;
    while (fresh.phase === 'pick' && guard++ < 300) {
      var owner = E.pickOwner(fresh);
      if (owner === human) {
        if (xi >= picks.length) break;
        var pr = E.pickAbility(fresh, picks[xi++]);
        if (!pr.ok) break;
      } else {
        E.runBotsPick(fresh, human);
      }
    }

    state = fresh;
    saveGame();
    render();
    renderDraft();
    var meNow = state.players[human];
    say('Выбор отменён: «' + (removed ? removed.name : 'способность') + '» возвращена в пул. Сбор руки. Осталось взять способностей: ' +
      (meNow.handLimit - meNow.abilities.length) + '.');
  }

  function pickCard(index) {`,
  'функция отмены выбора');

/* 3. Escape во время драфта */
rep(`    if (key === 'escape') {
      if (step) { cancelStep(); }
      return;
    }`,
  `    if (key === 'escape') {
      if (drafting && state && state.phase === 'pick' && picks.length) {
        e.preventDefault();
        undoLastPick();
        return;
      }
      if (step) { cancelStep(); }
      return;
    }`,
  'Escape отменяет выбор в драфте');

fs.writeFileSync(ap, a, 'utf8');
console.log('правок app: ' + n);

/* 4. Английские строки */
const up = 'game-lab/i18n/en-ui.js';
let u = fs.readFileSync(up, 'utf8').replace(/\r\n/g, '\n');
const additions = {
  'Отменить последний выбор': 'Undo last pick',
  'Отменить последний выбор: ': 'Undo last pick: ',
  ' Escape — вернуть последний выбор.': ' Escape — undo the last pick.',
  'Отменять пока нечего.': 'Nothing to undo yet.',
  'Выбор отменён: «': 'Selection undone: "',
  '» возвращена в пул. Сбор руки. Осталось взять способностей: ': '" returned to the pool. Hand draft. Abilities left to pick: '
};
const lastBrace = u.lastIndexOf('};');
let extra = '';
for (const [ru, en] of Object.entries(additions)) {
  if (u.includes("'" + ru + "'")) { console.log('уже есть: ' + ru); continue; }
  extra += "  '" + ru + "': '" + en.replace(/'/g, "\\'") + "',\n";
}
if (extra) {
  let head = u.slice(0, lastBrace);
  if (!head.trimEnd().endsWith(',')) head = head.trimEnd() + ',\n';
  u = head + extra + u.slice(lastBrace);
  fs.writeFileSync(up, u, 'utf8');
  console.log('переводы добавлены');
}
