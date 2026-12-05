import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

/* ---------- новый блок выбора персонажа ---------- */

const startOld = s.indexOf('  function shortLine(c) {');
const startEndMarker = '  function selectedIndex() {';
const startEnd = s.indexOf(startEndMarker);
if (startOld < 0 || startEnd < 0) throw new Error('не найден блок выбора персонажа');

const newBlock = `  var chosenIndex = 0;

  function shortLine(c) {
    return c.full + '. ' + c.hp + ' здоровья, урон ' + c.dmg + ', энергия ' + c.mana + '.';
  }

  function fullLine(c) {
    return c.full + '. Мир: ' + D.WORLDS[c.world] +
      '. Здоровье ' + c.hp + ', урон обычной атаки ' + c.dmg + ', менталка ' + c.mental +
      ', энергия ' + c.mana + ', рука ' + c.handLimit + ', ёмкость щита ' + (c.shieldCap || 5) +
      '. Пассивка: ' + c.passive;
  }

  /* каждый персонаж — кнопка с собственным текстом: и фокус, и мышь читают одно и то же */
  function fillCharacters() {
    D.CHARACTERS.forEach(function (c, i) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'char';
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', i === 0 ? 'true' : 'false');
      btn.textContent = shortLine(c);
      btn.dataset.index = String(i);

      btn.addEventListener('click', function () { choose(i); });
      btn.addEventListener('mouseover', function () {
        if (document.activeElement !== btn) btn.focus();
        say(fullLine(c));
      });
      btn.addEventListener('focus', function () { say(fullLine(c)); });

      el.charList.appendChild(btn);
    });
    choose(0, true);
  }

  function choose(index, quiet) {
    chosenIndex = index;
    var buttons = el.charList.querySelectorAll('button.char');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute('aria-checked', i === index ? 'true' : 'false');
    }
    var c = D.CHARACTERS[index];
    el.charInfo.textContent = fullLine(c);
    if (!quiet) say(fullLine(c));
  }

  function selectedIndex() {
    return chosenIndex;
  }

`;

s = s.slice(0, startOld) + newBlock + s.slice(startEnd + startEndMarker.length);

/* обработка стрелок в меню и озвучка флажков */

const arrowOld = `    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (state && !E.isOver(state) && state.turn === human) {
        if (moveFocus(e.key === 'ArrowDown' ? 1 : -1)) { e.preventDefault(); return; }
      }
    }`;

const arrowNew = `    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      var delta = e.key === 'ArrowDown' ? 1 : -1;
      if (!state || E.isOver(state)) {
        var chars = Array.prototype.slice.call(document.querySelectorAll('button.char'));
        if (chars.length) {
          var cur = chars.indexOf(document.activeElement);
          var next = cur < 0 ? 0 : (cur + delta + chars.length) % chars.length;
          chars[next].focus();
          choose(next, true);
          e.preventDefault();
          return;
        }
      }
      if (state && !E.isOver(state) && state.turn === human) {
        if (moveFocus(delta)) { e.preventDefault(); return; }
      }
    }`;

if (!s.includes(arrowOld)) throw new Error('не найдена обработка стрелок');
s = s.replace(arrowOld, arrowNew);

/* enter и пробел в меню выбирают персонажа */
const enterOld = `    if (key === 'm') {`;
const enterNew = `    if ((key === 'enter' || key === ' ') && (!state || E.isOver(state))) {
      var focusedChar = document.activeElement;
      if (focusedChar && focusedChar.classList && focusedChar.classList.contains('char')) {
        e.preventDefault();
        choose(Number(focusedChar.dataset.index));
        return;
      }
    }

    if (key === 'm') {`;

if (!s.includes(enterOld)) throw new Error('не найдена клавиша m');
s = s.replace(enterOld, enterNew);

fs.writeFileSync(p, s, 'utf8');
console.log('список персонажей переделан на кнопки');
