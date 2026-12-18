import fs from 'node:fs';

/* ================= HTML ================= */
const hp = 'game-lab/web/index.html';
let h = fs.readFileSync(hp, 'utf8').replace(/\r\n/g, '\n');

if (!h.includes('Под каждым бойцом')) {
  h = h.replace('<h3>Стол</h3>', '<h3>Стол</h3>\n    <p>Под каждым бойцом — строка его состояний: усиления, запреты, метки и пропуски.</p>');
}

const oldStates = `    <h3>Состояния персонажей</h3>
    <p>Что сейчас действует на каждом бойце: усиления, запреты, метки и пропуски.</p>
    <table role="presentation">
      <thead><tr><th scope="col">Боец</th><th scope="col">Состояния</th></tr></thead>
      <tbody id="buffs-body"></tbody>
    </table>

`;
if (h.includes(oldStates)) {
  h = h.replace(oldStates, '');
  console.log('html: отдельная таблица состояний удалена');
} else {
  console.log('html: блок состояний не найден (возможно, уже удалён)');
}
fs.writeFileSync(hp, h, 'utf8');

/* ================= app.js ================= */
const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function rep(old, neu, label) {
  if (!a.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  a = a.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* makeRowReadable: явная подпись строки */
rep(`  function makeRowReadable(tr, headers) {
    if (!tr.children.length) return;
    var parts = [];
    for (var i = 0; i < tr.children.length; i++) {
      var value = (tr.children[i].textContent || '').replace(/\\s+/g, ' ').trim();
      if (!value) continue;
      var head = headers && headers[i] ? headers[i] : '';
      parts.push(head ? head + ': ' + value : value);
    }
    tr.setAttribute('tabindex', '0');
    tr.setAttribute('aria-label', parts.join('. ') + '.');
    for (var c = 0; c < tr.children.length; c++) tr.children[c].removeAttribute('tabindex');
  }`,
  `  function makeRowReadable(tr, headers, explicitLabel) {
    if (!tr.children.length) return;
    var parts = [];
    for (var i = 0; i < tr.children.length; i++) {
      var value = (tr.children[i].textContent || '').replace(/\\s+/g, ' ').trim();
      if (!value) continue;
      var head = headers && headers[i] ? headers[i] : '';
      parts.push(head ? head + ': ' + value : value);
    }
    tr.setAttribute('tabindex', '0');
    tr.setAttribute('aria-label', explicitLabel || (parts.join('. ') + '.'));
    for (var c = 0; c < tr.children.length; c++) tr.children[c].removeAttribute('tabindex');
  }`,
  'подпись строки');

/* Строка состояний под каждым бойцом */
rep(`      if (q.idx === human) tr.className = 'you';
      makeRowReadable(tr, ['Боец', 'Мир', 'Урон', 'Здоровье', 'Менталка', 'Энергия', 'Способности в руке', 'Щит', 'Артефактов']);
      if (q.idx === state.turn) tr.classList.add('current');
      el.table.appendChild(tr);
    });

    renderBuffs();
    renderPools();`,
  `      if (q.idx === human) tr.className = 'you';
      makeRowReadable(tr, ['Боец', 'Мир', 'Урон', 'Здоровье', 'Менталка', 'Энергия', 'Способности в руке', 'Щит', 'Артефактов']);
      if (q.idx === state.turn) tr.classList.add('current');
      el.table.appendChild(tr);

      var statesRow = document.createElement('tr');
      statesRow.className = 'state-row';
      var statesText = buffLines(q).join('; ');
      statesRow.innerHTML = '<td colspan="9">Состояния: ' + statesText + '</td>';
      makeRowReadable(statesRow, null, q.name + (q.idx === human ? ' (вы)' : '') + '. Состояния: ' + statesText + '.');
      el.table.appendChild(statesRow);
    });

    renderPools();`,
  'состояния под персонажем');

fs.writeFileSync(ap, a, 'utf8');
console.log('правок app: ' + n);

/* ================= CSS ================= */
const cp = 'game-lab/web/style.css';
let c = fs.readFileSync(cp, 'utf8').replace(/\r\n/g, '\n');
if (!c.includes('.state-row td')) {
  c += `\n/* строка состояний под персонажем */\n.state-row td {\n  color: var(--muted);\n  font-weight: 400;\n  padding-top: 0;\n  border-top: 0;\n}\n`;
  fs.writeFileSync(cp, c, 'utf8');
  console.log('css: строка состояний');
}

/* ================= EN-UI ================= */
const up = 'game-lab/i18n/en-ui.js';
let u = fs.readFileSync(up, 'utf8').replace(/\r\n/g, '\n');
const additions = {
  'Под каждым бойцом — строка его состояний: усиления, запреты, метки и пропуски.': 'Under each fighter is a row with their states: buffs, bans, marks and skips.',
  'Состояния: ': 'States: ',
  '. Состояния: ': '. States: '
};
const lastBrace = u.lastIndexOf('};');
let extra = '';
for (const [ru, en] of Object.entries(additions)) {
  if (u.includes("'" + ru + "'")) { console.log('уже есть: ' + ru); continue; }
  extra += "  '" + ru + "': '" + en.replace(/'/g, "\\'") + "',\n";
}
if (extra) {
  let head = u.slice(0, lastBrace);
  if (!head.trimEnd().endsWith(',')) head = head.trimEnd() + ',\n';
  u = head + extra + u.slice(lastBrace);
  fs.writeFileSync(up, u, 'utf8');
  console.log('переводы добавлены');
}
