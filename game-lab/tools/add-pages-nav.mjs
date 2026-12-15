import fs from 'node:fs';

/* 1. Скрипт подключается ко всем справочным страницам */
let g = fs.readFileSync('game-lab/tools/gen-web-pages.mjs', 'utf8').replace(/\r\n/g, '\n');

const old = `</main>
</body>
</html>`;
const neu = `</main>
<script src="pages-nav.js?v=1"><\\/script>
</body>
</html>`;

if (!g.includes(old)) throw new Error('не найден конец шаблона страницы');
g = g.replace(old, neu.replace('<\\/script>', '</' + 'script>'));
fs.writeFileSync('game-lab/tools/gen-web-pages.mjs', g, 'utf8');
console.log('страницы: подключён pages-nav.js');

/* 2. Стили видимой рамки фокуса для читаемых блоков */
let c = fs.readFileSync('game-lab/web/style.css', 'utf8');
if (!c.includes('pages-focus') && !c.includes('.pages [tabindex="0"]:focus-visible')) {
  c += `
/* рамка фокуса для блоков, читаемых с клавиатуры */
.pages h1:focus-visible,
.pages h2:focus-visible,
.pages h3:focus-visible,
.pages h4:focus-visible,
.pages p:focus-visible,
.pages li:focus-visible,
.pages caption:focus-visible,
.pages tbody tr:focus-visible,
.pages summary:focus-visible {
  outline: 2px solid rgba(143, 211, 255, 0.75);
  outline-offset: 3px;
  border-radius: 4px;
}
`;
  fs.writeFileSync('game-lab/web/style.css', c, 'utf8');
  console.log('стили фокуса добавлены');
}
