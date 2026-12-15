import fs from 'node:fs';

/* 1. index.html: подключаем скрипт чтения текста главного меню */
let h = fs.readFileSync('game-lab/web/index.html', 'utf8').replace(/\r\n/g, '\n');
if (!h.includes('pages-nav.js')) {
  const old = '<p id="announce"';
  if (!h.includes(old)) throw new Error('не найден блок объявления');
  h = h.replace(old, '<script src="pages-nav.js?v=2"></script>\n' + old);
  fs.writeFileSync('game-lab/web/index.html', h, 'utf8');
  console.log('ok: index.html подключает pages-nav.js');
} else {
  console.log('index.html уже подключает pages-nav.js');
}

/* 2. Генератор страниц: версия скрипта */
let g = fs.readFileSync('game-lab/tools/gen-web-pages.mjs', 'utf8').replace(/\r\n/g, '\n');
g = g.replace('pages-nav.js?v=1', 'pages-nav.js?v=2');
fs.writeFileSync('game-lab/tools/gen-web-pages.mjs', g, 'utf8');
console.log('ok: версия скрипта обновлена');

/* 3. Игровые таблицы: первая ячейка строки читается целиком */
let a = fs.readFileSync('game-lab/web/app.js', 'utf8').replace(/\r\n/g, '\n');

const oldRow = `      tr.setAttribute('tabindex', '0');`;
let count = 0;
while (a.includes(oldRow)) {
  a = a.replace(oldRow, '      makeRowReadable(tr);');
  count++;
}
console.log('строк таблиц переведено на ячейку: ' + count);

if (!a.includes('function makeRowReadable(tr)')) {
  const anchor = '  function addLog(text) {';
  if (!a.includes(anchor)) throw new Error('не найдена функция журнала');
  a = a.replace(anchor, `  function makeRowReadable(tr) {
    if (!tr.children.length) return;
    var parts = [];
    for (var i = 0; i < tr.children.length; i++) {
      parts.push((tr.children[i].textContent || '').replace(/\\s+/g, ' ').trim());
    }
    tr.children[0].setAttribute('tabindex', '0');
    tr.children[0].setAttribute('aria-label', parts.join(', '));
  }

` + anchor);
}
fs.writeFileSync('game-lab/web/app.js', a, 'utf8');
console.log('ok: функция чтения строки');
