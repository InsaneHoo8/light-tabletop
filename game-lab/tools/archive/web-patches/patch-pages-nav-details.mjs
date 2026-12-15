import fs from 'node:fs';

const p = 'game-lab/web/pages-nav.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* 1. Скрытое внутри закрытых details не попадает в список */
rep(`  function isVisible(el) {
    if (!el || el.disabled) return false;
    if (el.closest && el.closest('[hidden]')) return false;
    var rects = el.getClientRects();
    return rects.length > 0;
  }`,
  `  function isVisible(el) {
    if (!el || el.disabled) return false;
    if (el.closest && el.closest('[hidden]')) return false;

    /* содержимое закрытого details недоступно, кроме его summary */
    var det = el.closest ? el.closest('details') : null;
    while (det) {
      if (!det.open) {
        var sum = det.querySelector(':scope > summary');
        if (el !== sum) return false;
      }
      det = det.parentElement ? det.parentElement.closest('details') : null;
    }

    var rects = el.getClientRects();
    return rects.length > 0;
  }`,
  'скрытое в закрытых details');

/* 2. Пропуск нереально фокусируемых элементов */
rep(`    var el = list[next];

    /* у переносимого фокуса убираем лишние tabindex, чтобы браузер не спорил */
    el.focus({ preventScroll: false });`,
  `    var el = list[next];

    /* если элемент не принимает фокус, идём дальше по кругу */
    for (var tries = 0; tries < list.length; tries++) {
      el.focus({ preventScroll: false });
      if (document.activeElement === el) break;
      next = (next + dir + list.length) % list.length;
      el = list[next];
    }`,
  'обход нереально фокусируемых');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);

/* 3. Новая версия скрипта во всех подключениях */
for (const file of ['game-lab/web/index.html', 'game-lab/tools/gen-web-pages.mjs']) {
  let t = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  t = t.replace(/pages-nav\.js\?v=[^"']*/g, 'pages-nav.js?v=5');
  fs.writeFileSync(file, t, 'utf8');
}
console.log('версия скрипта: 5');
