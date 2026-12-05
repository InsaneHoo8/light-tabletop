import fs from 'node:fs';

/* Флажки: подпись внутри label, наведение на текст озвучивает флажок */
const p = 'game-lab/web/index.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const oldOpts = `    <fieldset class="opts">
      <legend>Настройки</legend>
      <p>
        <input type="checkbox" id="auto-bots" checked>
        <label for="auto-bots">Боты ходят сами через короткую паузу</label>
      </p>
      <p>
        <input type="checkbox" id="sound-on">
        <label for="sound-on">Звуковые сигналы на удар, щит и лечение (клавиша M)</label>
      </p>
    </fieldset>`;

const newOpts = `    <fieldset class="opts">
      <legend>Настройки</legend>
      <p>
        <label for="auto-bots"><input type="checkbox" id="auto-bots" checked> Боты ходят сами через короткую паузу</label>
      </p>
      <p>
        <label for="sound-on"><input type="checkbox" id="sound-on"> Звуковые сигналы на удар, щит и лечение (клавиша M)</label>
      </p>
    </fieldset>`;

if (!s.includes(oldOpts)) throw new Error('не найден блок настроек');
s = s.replace(oldOpts, newOpts);
fs.writeFileSync(p, s, 'utf8');
console.log('флажки обёрнуты подписью');

/* app.js: наведение и фокус на флажке озвучивают его состояние */
const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');

const oldMouse = `  document.addEventListener('mouseover', function (e) {
    var node = e.target;
    if (!node) return;
    if (node.tagName === 'LABEL' && node.control) node = node.control;
    else if (node.tagName !== 'BUTTON' && node.tagName !== 'INPUT') return;
    if (node.disabled) return;
    if (document.activeElement !== node) node.focus();
  });`;

const newMouse = `  document.addEventListener('mouseover', function (e) {
    var node = e.target;
    if (!node) return;
    if (node.tagName === 'LABEL' && node.control) node = node.control;
    else if (node.tagName !== 'BUTTON' && node.tagName !== 'INPUT') return;
    if (node.disabled) return;
    if (document.activeElement !== node) node.focus();

    /* флажок при наведении проговариваем сами: диктор читает подпись и состояние */
    if (node.tagName === 'INPUT' && node.type === 'checkbox') {
      var lab = document.querySelector('label[for="' + node.id + '"]');
      var text = lab ? lab.textContent.trim() : '';
      say((node.checked ? 'Включено: ' : 'Выключено: ') + text);
    }
  });`;

if (!a.includes(oldMouse)) throw new Error('не найден обработчик мыши');
a = a.replace(oldMouse, newMouse);
fs.writeFileSync(ap, a, 'utf8');
console.log('флажки проговариваются при наведении');
