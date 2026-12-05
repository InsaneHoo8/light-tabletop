import fs from 'node:fs';

const p = 'game-lab/web/index.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `    <fieldset class="chars">
      <legend>Персонажи</legend>
      <div id="char-list" role="radiogroup" aria-labelledby="start-h"></div>
    </fieldset>`;

const neu = `    <p>
      <button type="button" id="char-toggle" aria-expanded="false" aria-controls="char-list">
        Персонаж: не выбран. Нажмите Enter, чтобы сменить.
      </button>
    </p>

    <fieldset class="chars">
      <legend>Список персонажей</legend>
      <div id="char-list" role="radiogroup" aria-labelledby="start-h" hidden></div>
    </fieldset>`;

if (!s.includes(old)) throw new Error('не найден блок персонажей');
s = s.replace(old, neu);

const oldHint = '    <p class="sub">Стрелки вверх и вниз переводят выбор между персонажами, имя и характеристики читаются сразу.</p>';
const newHint = '    <p class="sub">Нажмите Enter на строке с персонажем — откроется список. Стрелки листают, Enter закрепляет выбор, Escape отменяет. После выбора список закрывается.</p>';

if (s.includes(oldHint)) s = s.replace(oldHint, newHint);

fs.writeFileSync(p, s, 'utf8');
console.log('страница: добавлен раскрывающийся список');
