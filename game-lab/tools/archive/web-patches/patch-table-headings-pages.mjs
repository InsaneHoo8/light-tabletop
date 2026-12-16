import fs from 'node:fs';

/* 1. Страница: #game тоже подключаем к клавиатурному чтению */
const pp = 'game-lab/web/pages-nav.js';
let pn = fs.readFileSync(pp, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function prep(old, neu, label) {
  if (!pn.includes(old)) throw new Error('НЕ НАЙДЕНО pages-nav: ' + label);
  pn = pn.replace(old, neu);
  n++;
  console.log('ok pages-nav: ' + label);
}

prep(`  var roots = document.querySelectorAll('.pages, #start, #help, .pages-links');`,
  `  var roots = document.querySelectorAll('.pages, #start, #help, .pages-links, #game');`,
  'в игре тоже озвучиваем заголовки и пояснения');
fs.writeFileSync(pp, pn, 'utf8');

/* 2. index.html: версия скрипта, заголовок, таблицы */
let hp = 'game-lab/web/index.html';
let h = fs.readFileSync(hp, 'utf8').replace(/\r\n/g, '\n');

h = h.replace(/pages-nav\.js\?v=[^"']*/g, 'pages-nav.js?v=6');

h = h.replace(/<h3>Состояния<\/h3>/g, '<h3>Состояния персонажей</h3>');
h = h.split('<table>').join('<table role="presentation">');
h = h.replace(/<caption>Урон обычной атаки, здоровье, щит, менталка, энергия и способности в руке всех участников<\/caption>\n\s*/g, '');
h = h.replace(/<caption>Бафы и дебафы участников<\/caption>\n\s*/g, '');
h = h.replace(/<caption>Сколько способностей в руке и в пулах у каждого бойца<\/caption>\n\s*/g, '');
h = h.replace(/<tbody id="table-body"><\/tbody>/g, '<tbody id="table-body" role="list"></tbody>');
h = h.replace(/<tbody id="buffs-body"><\/tbody>/g, '<tbody id="buffs-body" role="list"></tbody>');
h = h.replace(/<tbody id="pools-body"><\/tbody>/g, '<tbody id="pools-body" role="list"></tbody>');

fs.writeFileSync(hp, h, 'utf8');
console.log('ok index.html');

/* 3. Версия скрипта в генераторе страниц */
const gp = 'game-lab/tools/gen-web-pages.mjs';
let g = fs.readFileSync(gp, 'utf8').replace(/\r\n/g, '\n');
g = g.replace(/pages-nav\.js\?v=[^"']*/g, 'pages-nav.js?v=6');
fs.writeFileSync(gp, g, 'utf8');
console.log('ok gen-web-pages версия 6');
