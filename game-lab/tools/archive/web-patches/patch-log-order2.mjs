import fs from 'node:fs';

const p = 'game-lab/web/index.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

/* границы хвоста игровой секции */
const startMarker = '    <h3>Журнал боя</h3>';
const endMarker = '  </section>\n\n  <section id="help"';

const start = s.indexOf(startMarker);
const end = s.indexOf(endMarker);

if (start < 0 || end < 0) throw new Error('не найдены границы игровой секции');

const tail = `    <h3>Состояния</h3>
    <p>Что сейчас действует на каждом бойце: усиления, запреты, метки и пропуски.</p>
    <table>
      <caption>Бафы и дебафы участников</caption>
      <thead><tr><th scope="col">Боец</th><th scope="col">Состояния</th></tr></thead>
      <tbody id="buffs-body"></tbody>
    </table>

    <h3 id="stolen-title" hidden>Ворованные способности</h3>
    <table id="stolen-table" hidden>
      <caption>Способности, украденные у других игроков</caption>
      <thead><tr><th scope="col">Боец</th><th scope="col">Украдено</th></tr></thead>
      <tbody id="stolen-body"></tbody>
    </table>

    <h3>Журнал боя</h3>
    <ol id="log" class="log"></ol>
`;

s = s.slice(0, start) + tail + s.slice(end);
fs.writeFileSync(p, s, 'utf8');
console.log('разметка: журнал сразу под своим заголовком, таблицы выше');
