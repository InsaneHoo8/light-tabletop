import fs from 'node:fs';

const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function rep(old, neu, label) {
  if (!a.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  a = a.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* 1. Подписи строк из заголовков таблиц */
rep(`  function makeRowReadable(tr) {
    if (!tr.children.length) return;
    var parts = [];
    for (var i = 0; i < tr.children.length; i++) {
      parts.push((tr.children[i].textContent || '').replace(/\\s+/g, ' ').trim());
    }
    tr.children[0].setAttribute('tabindex', '0');
    tr.children[0].setAttribute('aria-label', parts.join(', '));
  }`,
  `  function makeRowReadable(tr, headers) {
    if (!tr.children.length) return;
    var parts = [];
    for (var i = 0; i < tr.children.length; i++) {
      var value = (tr.children[i].textContent || '').replace(/\\s+/g, ' ').trim();
      if (!value) continue;
      var head = headers && headers[i] ? headers[i] : '';
      parts.push(head ? head + ': ' + value : value);
    }
    tr.setAttribute('role', 'listitem');
    tr.setAttribute('tabindex', '0');
    tr.setAttribute('aria-label', parts.join('. ') + '.');
    for (var c = 0; c < tr.children.length; c++) tr.children[c].removeAttribute('tabindex');
  }`,
  'подписи строк');

/* 2. Вызовы с заголовками */
rep(`      if (q.idx === human) tr.className = 'you';
      makeRowReadable(tr);`,
  `      if (q.idx === human) tr.className = 'you';
      makeRowReadable(tr, ['Боец', 'Мир', 'Урон', 'Здоровье', 'Менталка', 'Энергия', 'Способности в руке', 'Щит', 'Артефактов']);`,
  'таблица бойцов');

rep(`      makeRowReadable(tr);
      el.buffs.appendChild(tr);`,
  `      makeRowReadable(tr, ['Боец', 'Состояния']);
      el.buffs.appendChild(tr);`,
  'таблица состояний');

rep(`      makeRowReadable(tr);
      el.poolsBody.appendChild(tr);`,
  `      makeRowReadable(tr, ['Боец', 'В руке', 'Свежий пул', 'Старый сброс', 'Новый сброс']);
      el.poolsBody.appendChild(tr);`,
  'таблица пулов');

fs.writeFileSync(ap, a, 'utf8');
console.log('правок app: ' + n);

/* 3. Рамка фокуса для таблиц и блоков внутри игры */
const cp = 'game-lab/web/style.css';
let c = fs.readFileSync(cp, 'utf8').replace(/\r\n/g, '\n');
if (!c.includes('#game [tabindex="0"]:focus-visible')) {
  const anchor = `#start [tabindex="0"]:focus-visible,
#help [tabindex="0"]:focus-visible {`;
  if (!c.includes(anchor)) throw new Error('не найден блок фокуса');
  c = c.replace(anchor, `#start [tabindex="0"]:focus-visible,
#help [tabindex="0"]:focus-visible,
#game [tabindex="0"]:focus-visible,
#game tbody tr[tabindex="0"]:focus-visible {`);
  fs.writeFileSync(cp, c, 'utf8');
  console.log('ok: рамка фокуса в игре');
}
