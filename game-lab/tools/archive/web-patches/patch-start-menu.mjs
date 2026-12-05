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

/* ссылка на список персонажей вместо выпадающего списка */
rep(`    charSelect: document.getElementById('char-select'),`,
  `    charList: document.getElementById('char-list'),`,
  'ссылка на список');

/* построение списка переключателей: имя читается при наведении и при стрелках */
rep(`  function fillCharacters() {
    D.CHARACTERS.forEach(function (c, i) {
      var opt = document.createElement('option');
      opt.value = String(i);
      opt.textContent = c.full + ' — ' + c.hp + ' здоровья, урон ' + c.dmg + ', энергия ' + c.mana;
      el.charSelect.appendChild(opt);
    });
    el.charSelect.value = '0';
    showCharacter();
  }`,
  `  function shortLine(c) {
    return c.full + '. ' + c.hp + ' здоровья, урон ' + c.dmg + ', энергия ' + c.mana + '.';
  }

  function fillCharacters() {
    D.CHARACTERS.forEach(function (c, i) {
      var wrap = document.createElement('p');
      var input = document.createElement('input');
      input.type = 'radio';
      input.name = 'character';
      input.id = 'char-' + c.id;
      input.value = String(i);
      if (i === 0) input.checked = true;

      var label = document.createElement('label');
      label.setAttribute('for', input.id);
      label.textContent = ' ' + shortLine(c);

      wrap.appendChild(input);
      wrap.appendChild(label);
      el.charList.appendChild(wrap);

      /* при наведении мышью переводим фокус: экранный диктор читает имя */
      [input, label].forEach(function (node) {
        node.addEventListener('mouseenter', function () {
          if (document.activeElement !== input) input.focus();
        });
      });

      input.addEventListener('change', function () {
        showCharacter();
        say(shortLine(c) + ' ' + c.passive);
      });
    });
    showCharacter();
  }

  function selectedIndex() {
    var checked = el.charList.querySelector('input[name="character"]:checked');
    return checked ? Number(checked.value) : 0;
  }`,
  'список переключателей');

/* выбор персонажа читается по текущему переключателю */
rep(`  function showCharacter() {
    var c = D.CHARACTERS[Number(el.charSelect.value) || 0];`,
  `  function showCharacter() {
    var c = D.CHARACTERS[selectedIndex()];`,
  'показ персонажа по выбору');

/* старт берёт выбранный переключатель */
rep(`    var idx = Number(el.charSelect.value) || 0;`,
  `    var idx = selectedIndex();`,
  'старт берёт выбор');

/* подписка на изменение списка */
rep(`  el.charSelect.addEventListener('change', showCharacter);`, '', 'старая подписка убрана');

/* кнопки и галочки: при наведении мышью фокус переходит на элемент, диктор читает подпись */
rep(`  say('Экран выбора персонажа.`,
  `  /* мышь: наведение на кнопку или флажок озвучивает его через фокус */
  document.querySelectorAll('button, input[type="checkbox"], input[type="radio"], label').forEach(function (node) {
    node.addEventListener('mouseenter', function () {
      var target = node;
      if (node.tagName === 'LABEL' && node.control) target = node.control;
      if (target && document.activeElement !== target) target.focus();
    });
  });

  say('Экран выбора персонажа.`,
  'мышь озвучивает элементы');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
