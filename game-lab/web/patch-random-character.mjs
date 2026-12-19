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

/* 1. Константа случайного выбора и подписи */
rep(`  var chosenIndex = 0;      /* закреплённый выбор */
  var candidateIndex = 0;   /* тот, что сейчас проговаривается в открытом списке */
  var listOpen = false;`,
  `  var chosenIndex = 0;      /* закреплённый выбор */
  var candidateIndex = 0;   /* тот, что сейчас проговаривается в открытом списке */
  var listOpen = false;
  var RANDOM_INDEX = D.CHARACTERS.length;
  var RANDOM_DESC = 'Случайный персонаж. Герой выберется случайно при начале боя.';
  var RANDOM_BUTTON = 'Случайный персонаж — герой выберется при начале боя.';`,
  'константы случайного выбора');

/* 2. Текущий персонаж для игровых экранов */
rep(`  function showMyCharacter() {
    var c = D.CHARACTERS[chosenIndex];`,
  `  function currentCharacterDef() {
    if (state && state.players && state.players[human]) {
      var cid = state.players[human].charId;
      for (var ci = 0; ci < D.CHARACTERS.length; ci++) {
        if (D.CHARACTERS[ci].id === cid) return D.CHARACTERS[ci];
      }
    }
    if (chosenIndex === RANDOM_INDEX) return null;
    return D.CHARACTERS[chosenIndex] || null;
  }

  function showMyCharacter() {
    var c = currentCharacterDef();
    if (!c) return;`,
  'функция текущего персонажа');

/* 3. Текст переключателя */
rep(`  function updateToggleText() {
    var c = D.CHARACTERS[chosenIndex];
    el.charToggle.textContent = 'Персонаж: ' + c.full + '. Нажмите Enter, чтобы сменить.';
    el.charToggle.setAttribute('aria-expanded', listOpen ? 'true' : 'false');
  }`,
  `  function updateToggleText() {
    if (chosenIndex === RANDOM_INDEX) {
      el.charToggle.textContent = 'Персонаж: случайный. Нажмите Enter, чтобы сменить.';
    } else {
      var c = D.CHARACTERS[chosenIndex];
      el.charToggle.textContent = 'Персонаж: ' + c.full + '. Нажмите Enter, чтобы сменить.';
    }
    el.charToggle.setAttribute('aria-expanded', listOpen ? 'true' : 'false');
  }`,
  'текст переключателя при случайном выборе');

/* 4. Закрытие списка */
rep(`    el.charToggle.setAttribute('aria-expanded', 'false');
    updateToggleText();
    el.charInfo.textContent = fullLine(D.CHARACTERS[chosenIndex]);
    el.charToggle.focus();
    if (confirm) {
      say('Выбран ' + D.CHARACTERS[chosenIndex].full + '. ' + D.CHARACTERS[chosenIndex].passive);
    } else {
      say('Выбор отменён. Остаётся ' + D.CHARACTERS[chosenIndex].full + '.');
    }
  }`,
  `    el.charToggle.setAttribute('aria-expanded', 'false');
    updateToggleText();
    if (chosenIndex === RANDOM_INDEX) {
      el.charInfo.textContent = RANDOM_DESC;
    } else {
      el.charInfo.textContent = fullLine(D.CHARACTERS[chosenIndex]);
    }
    el.charToggle.focus();
    if (confirm) {
      if (chosenIndex === RANDOM_INDEX) {
        say('Выбран случайный персонаж. Герой определится при начале боя.');
      } else {
        say('Выбран ' + D.CHARACTERS[chosenIndex].full + '. ' + D.CHARACTERS[chosenIndex].passive);
      }
    } else {
      if (chosenIndex === RANDOM_INDEX) {
        say('Выбор отменён. Остаётся случайный персонаж.');
      } else {
        say('Выбор отменён. Остаётся ' + D.CHARACTERS[chosenIndex].full + '.');
      }
    }
  }`,
  'закрытие списка при случайном выборе');

/* 5. Перемещение кандидата */
rep(`  function setCandidate(index, quiet) {
    candidateIndex = index;
    markCandidate();
    var c = D.CHARACTERS[index];
    el.charInfo.textContent = fullLine(c);
    if (!quiet) say(fullLine(c));
  }`,
  `  function setCandidate(index, quiet) {
    candidateIndex = index;
    markCandidate();
    if (index === RANDOM_INDEX) {
      el.charInfo.textContent = RANDOM_DESC;
      if (!quiet) say(RANDOM_DESC);
      return;
    }
    var c = D.CHARACTERS[index];
    el.charInfo.textContent = fullLine(c);
    if (!quiet) say(fullLine(c));
  }`,
  'прокрутка к случайному персонажу');

/* 6. Кнопка случайного персонажа */
rep(`      el.charList.appendChild(btn);
    });

    el.charList.hidden = true;
    updateToggleText();
    el.charInfo.textContent = fullLine(D.CHARACTERS[0]);
  }`,
  `      el.charList.appendChild(btn);
    });

    var rndBtn = document.createElement('button');
    rndBtn.type = 'button';
    rndBtn.className = 'char';
    rndBtn.setAttribute('role', 'radio');
    rndBtn.setAttribute('aria-checked', 'false');
    rndBtn.textContent = RANDOM_BUTTON;
    rndBtn.dataset.index = String(RANDOM_INDEX);
    rndBtn.addEventListener('click', function () {
      setCandidate(RANDOM_INDEX, true);
      closeList(true);
    });
    rndBtn.addEventListener('mouseover', function () {
      if (!listOpen || candidateIndex === RANDOM_INDEX) return;
      if (document.activeElement !== rndBtn) rndBtn.focus();
      setCandidate(RANDOM_INDEX);
    });
    el.charList.appendChild(rndBtn);

    el.charList.hidden = true;
    updateToggleText();
    el.charInfo.textContent = fullLine(D.CHARACTERS[0]);
  }`,
  'кнопка случайного персонажа');

/* 7. Старт боя со случайным героем */
rep(`  function startGame() {
    var idx = selectedIndex();
    var myChar = D.CHARACTERS[idx];

    /* место за столом случайное: вы не всегда ходите первым */
    var others = D.CHARACTERS.filter(function (c) { return c.id !== myChar.id; });
    var seed = Math.floor(Math.random() * 1000000);
`,
  `  function startGame() {
    var idx = selectedIndex();
    var seed = Math.floor(Math.random() * 1000000);
    var myChar;
    if (idx === RANDOM_INDEX) {
      myChar = D.CHARACTERS[Math.floor(Math.random() * D.CHARACTERS.length)];
    } else {
      myChar = D.CHARACTERS[idx];
    }

    /* место за столом случайное: вы не всегда ходите первым */
    var others = D.CHARACTERS.filter(function (c) { return c.id !== myChar.id; });
`,
  'выбор случайного героя при старте');

/* 8. Игровые экраны используют фактического персонажа */
rep(`    parts.push('Ваша пассивка: ' + D.CHARACTERS[chosenIndex].passive);`,
  `    var myDef = currentCharacterDef();
    parts.push('Ваша пассивка: ' + (myDef ? myDef.passive : ''));`,
  'пассивка в сводке');

rep(`    if (key === 'p' && state) {
      var myCharP = D.CHARACTERS[chosenIndex];
      say('Вы играете за ' + myCharP.full + '. Пассивка: ' + myCharP.passive +
        ' Ёмкость щита ' + (myCharP.shieldCap || 5) + '.');
      return;
    }`,
  `    if (key === 'p' && state) {
      var myCharP = currentCharacterDef();
      if (myCharP) {
        say('Вы играете за ' + myCharP.full + '. Пассивка: ' + myCharP.passive +
          ' Ёмкость щита ' + (myCharP.shieldCap || 5) + '.');
      }
      return;
    }`,
  'клавиша P при случайном выборе');

fs.writeFileSync(ap, a, 'utf8');
console.log('правок app: ' + n);

/* 9. EN UI */
const up = 'game-lab/i18n/en-ui.js';
let u = fs.readFileSync(up, 'utf8').replace(/\r\n/g, '\n');
const adds = {
  'Персонаж: случайный. Нажмите Enter, чтобы сменить.': 'Character: random. Press Enter to change.',
  'Случайный персонаж. Герой выберется случайно при начале боя.': 'Random character. The hero will be chosen randomly when the battle starts.',
  'Выбран случайный персонаж. Герой определится при начале боя.': 'Random character selected. The hero will be determined when the battle starts.',
  'Выбор отменён. Остаётся случайный персонаж.': 'Selection cancelled. Keeping the random character.',
  'Случайный персонаж — герой выберется при начале боя.': 'Random character — the hero will be chosen when the battle starts.'
};
let extra = '';
for (const [ru, val] of Object.entries(adds)) {
  if (u.includes("'" + ru + "'")) continue;
  extra += "  '" + ru + "': '" + val.replace(/'/g, "\\'") + "',\n";
}
if (extra) {
  const lb = u.lastIndexOf('};');
  let head = u.slice(0, lb);
  if (!head.trimEnd().endsWith(',')) head = head.trimEnd() + ',\n';
  u = head + extra + u.slice(lb);
  fs.writeFileSync(up, u, 'utf8');
  console.log('EN UI ключи добавлены');
}
