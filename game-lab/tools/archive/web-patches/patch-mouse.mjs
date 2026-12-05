import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `  /* мышь: наведение на кнопку или флажок озвучивает его через фокус */
  document.querySelectorAll('button, input[type="checkbox"], input[type="radio"], label').forEach(function (node) {
    node.addEventListener('mouseenter', function () {
      var target = node;
      if (node.tagName === 'LABEL' && node.control) target = node.control;
      if (target && document.activeElement !== target) target.focus();
    });
  });`;

const neu = `  /* мышь: наведение на кнопку, флажок или подпись переводит на них фокус,
     чтобы экранный диктор прочитал текст. Работает и для кнопок, созданных позже. */
  document.addEventListener('mouseover', function (e) {
    var node = e.target;
    if (!node) return;
    if (node.tagName === 'LABEL' && node.control) node = node.control;
    else if (node.tagName !== 'BUTTON' && node.tagName !== 'INPUT') return;
    if (node.disabled) return;
    if (document.activeElement !== node) node.focus();
  });`;

if (!s.includes(old)) throw new Error('не найден блок мыши');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('мышь: обработка переведена на весь документ');
