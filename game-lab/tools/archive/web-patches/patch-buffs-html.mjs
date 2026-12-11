import fs from 'node:fs';

const p = 'game-lab/web/index.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

if (s.includes('buffs-body')) {
  console.log('таблица уже есть');
  process.exit(0);
}

const anchor = '<ol id="log" class="log"></ol>';
if (!s.includes(anchor)) throw new Error('не найден журнал боя');

const block = `<h3>Состояния</h3>
    <p>Что сейчас действует на каждом бойце: усиления, запреты, метки и пропуски.</p>
    <table>
      <caption>Бафы и дебафы участников</caption>
      <thead><tr><th scope="col">Боец</th><th scope="col">Состояния</th></tr></thead>
      <tbody id="buffs-body"></tbody>
    </table>

    ${anchor}`;

s = s.replace(anchor, block);
fs.writeFileSync(p, s, 'utf8');
console.log('таблица состояний добавлена в страницу');
