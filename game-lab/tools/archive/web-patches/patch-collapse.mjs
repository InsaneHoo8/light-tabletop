import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const startAt = s.indexOf('  var chosenIndex = 0;');
const endMarker = '  function startGame() {';
const endAt = s.indexOf(endMarker);
if (startAt < 0 || endAt < 0) throw new Error('не найден блок выбора персонажа');

const block = `  var chosenIndex = 0;      /* закреплённый выбор */
  var candidateIndex = 0;   /* тот, что сейчас проговаривается в открытом списке */
  var listOpen = false;

  function shortLine(c) {
    return c.full + '. ' + c.hp + ' здоровья, урон ' + c.dmg + ', энергия ' + c.mana + '.';
  }

  function fullLine(c) {
    return c.full + '. Мир: ' + D.WORLDS[c.world] +
      '. Здоровье ' + c.hp + ', урон обычной атаки ' + c.dmg + ', менталка ' + c.mental +
      ', энергия ' + c.mana + ', рука ' + c.handLimit + ', ёмкость щита ' + (c.shieldCap || 5) +
      '. Пассивка: ' + c.passive;
  }

  function updateToggleText() {
    var c = D.CHARACTERS[chosenIndex];
    el.charToggle.textContent = 'Персонаж: ' + c.full + '. Нажмите Enter, чтобы сменить.';
    el.charToggle.setAttribute('aria-expanded', listOpen ? 'true' : 'false');
  }

  /* открыть список: фокус уходит на текущего кандидата */
  function openList() {
    listOpen = true;
    candidateIndex = chosenIndex;
    el.charList.hidden = false;
    el.charToggle.setAttribute('aria-expanded', 'true');
    var buttons = el.charList.querySelectorAll('button.char');
    if (buttons[candidateIndex]) buttons[candidateIndex].focus();
    markCandidate();
    say('Список персонажей открыт. Стрелки листают, Enter закрепляет выбор, Escape отменяет.');
  }

  /* закрыть список: либо закрепить кандидата, либо вернуться к прежнему выбору */
  function closeList(confirm) {
    if (confirm) chosenIndex = candidateIndex;
    listOpen = false;
    el.charList.hidden = true;
    el.charToggle.setAttribute('aria-expanded', 'false');
    updateToggleText();
    el.charInfo.textContent = fullLine(D.CHARACTERS[chosenIndex]);
    el.charToggle.focus();
    if (confirm) {
      say('Выбран ' + D.CHARACTERS[chosenIndex].full + '. ' + D.CHARACTERS[chosenIndex].passive);
    } else {
      say('Выбор отменён. Остаётся ' + D.CHARACTERS[chosenIndex].full + '.');
    }
  }

  function markCandidate() {
    var buttons = el.charList.querySelectorAll('button.char');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute('aria-checked', i === candidateIndex ? 'true' : 'false');
    }
  }

  /* прокрутить кандидата: без закрепления */
  function setCandidate(index, quiet) {
    candidateIndex = index;
    markCandidate();
    var c = D.CHARACTERS[index];
    el.charInfo.textContent = fullLine(c);
    if (!quiet) say(fullLine(c));
  }

  function fillCharacters() {
    D.CHARACTERS.forEach(function (c, i) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'char';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', i === 0 ? 'true' : 'false');
      btn.textContent = shortLine(c);
      btn.dataset.index = String(i);

      /* клик по персонажу закрепляет его и сворачивает список */
      btn.addEventListener('click', function () {
        setCandidate(i, true);
        closeList(true);
      });

      /* наведение двигает только кандидата, выбор не закрепляет */
      btn.addEventListener('mouseover', function () {
        if (!listOpen || candidateIndex === i) return;
        if (document.activeElement !== btn) btn.focus();
        setCandidate(i);
      });

      el.charList.appendChild(btn);
    });

    el.charList.hidden = true;
    updateToggleText();
    el.charInfo.textContent = fullLine(D.CHARACTERS[0]);
  }

  function selectedIndex() {
    return chosenIndex;
  }

`;

s = s.slice(0, startAt) + block + s.slice(endAt);

/* ссылка на кнопку-переключатель списка */
s = s.replace(`    charList: document.getElementById('char-list'),`,
  `    charList: document.getElementById('char-list'),
    charToggle: document.getElementById('char-toggle'),`);

fs.writeFileSync(p, s, 'utf8');
console.log('выбор персонажа переделан на раскрывающийся список');
