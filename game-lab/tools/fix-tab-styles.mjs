import fs from 'node:fs';

const p = 'game-lab/web/style.css';
let s = fs.readFileSync(p, 'utf8');

const old = `.pages tbody tr:focus-visible,`;
const neu = `.pages tbody tr:focus-visible,
.pages tbody td:focus-visible,
.pages tbody th:focus-visible,
.pages tr td[tabindex="0"]:focus-visible,`;

if (s.includes(old)) {
  s = s.replace(old, neu);
  fs.writeFileSync(p, s, 'utf8');
  console.log('стили фокуса для ячеек добавлены');
}

/* рамка фокуса для главного меню */
if (!s.includes('#start :focus-visible')) {
  s += `
/* рамка фокуса для читаемых блоков главного меню */
#start [tabindex="0"]:focus-visible,
#help [tabindex="0"]:focus-visible {
  outline: 2px solid rgba(143, 211, 255, 0.75);
  outline-offset: 3px;
  border-radius: 4px;
}
`;
  fs.writeFileSync(p, s, 'utf8');
  console.log('стили фокуса главного меню добавлены');
}
