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

/* ---------- 1. вместо автосбора руки — интерактивный драфт ---------- */
rep(`    E.runBotsPick(state, -1);`, `    /* драфт: каждый сам собирает руку из своего пула */`, 'убрать автосбор');

rep(`    say('Бой начался.`, `    say('Сбор руки.`, 'приветствие драфта');

rep(`    render();
    maybeStep();
  }

  function shuffleIds(list, seed) {`,
  `    beginDraft();
  }

  /* ---------- сбор руки ---------- */
  var drafting = false;

  function beginDraft() {
    drafting = true;
    el.start.hidden = true;
    el.game.hidden = false;
    el.log.innerHTML = '';
    saidOver = false;
    render();
    renderDraft();
  }

  function renderDraft() {
    if (!state || state.phase !== 'pick') {
      drafting = false;
      say('Рука собрана. Бой начинается.');
      render();
      maybeStep();
      return;
    }

    var owner = E.pickOwner(state);
    if (owner !== human) {
      el.turnInfo.textContent = 'Соперники собирают руку: ' + state.players[owner].name + '.';
      E.runBotsPick(state, human);
      setTimeout(renderDraft, 250);
      return;
    }

    var me = state.players[human];
    var options = E.pickOptions(state);

    el.actions.innerHTML = '';
    el.options.innerHTML = '';
    el.prompt.textContent = 'Ваша рука: ' + me.abilities.length + ' из ' + me.handLimit +
      '. Выберите карту из пула: цифра или стрелки с Enter.';

    options.forEach(function (ab, i) {
      var b = document.createElement('button');
      b.type = 'button';
      var cost = ab.modes ? Math.min.apply(null, ab.modes.map(function (m) { return m.cost; })) : ab.cost;
      b.textContent = (i + 1) + '. ' + ab.name + ', ' + cost + ' энергии' + (ab.desc ? '. ' + ab.desc : '');
      b.dataset.draft = String(i);
      b.addEventListener('click', function () { pickCard(i); });
      el.actions.appendChild(b);
    });

    var first = el.actions.querySelector('button');
    if (first) first.focus({ preventScroll: true });

    el.turnInfo.textContent = 'Сбор руки: осталось взять ' + (me.handLimit - me.abilities.length) + '.';
    say('Сбор руки. Осталось взять ' + (me.handLimit - me.abilities.length) +
      '. В пуле ' + options.length + ' карт. Цифра выбирает, стрелки листают, Enter подтверждает.');
  }

  function pickCard(index) {
    var options = E.pickOptions(state);
    var ab = options[index];
    if (!ab) { say('Такой карты нет.'); return; }
    var res = E.pickAbility(state, ab.id);
    if (!res.ok) { say('Так нельзя: ' + res.text); renderDraft(); return; }

    say('Взято: ' + ab.name + '. В руке ' + state.players[human].abilities.length + ' из ' + state.players[human].handLimit + '.');
    render();
    renderDraft();
  }

  function shuffleIds(list, seed) {`,
  'драфт');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
