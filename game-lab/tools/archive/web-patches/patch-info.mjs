import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* 1. запоминаем выбранную карту для сохранения */
rep(`    var res = E.pickAbility(state, ab.id);
    if (!res.ok) { say('Так нельзя: ' + res.text); renderDraft(); return; }`,
  `    var res = E.pickAbility(state, ab.id);
    if (!res.ok) { say('Так нельзя: ' + res.text); renderDraft(); return; }
    picks.push(ab.id);
    saveGame();`,
  'запись выбора карты');

/* 2. цифры во время сбора руки выбирают карту */
rep(`    var digit = '123456789'.indexOf(e.key);
    if (digit >= 0) {
      e.preventDefault();
      var n = digit;`,
  `    var digit = '123456789'.indexOf(e.key);
    if (digit >= 0) {
      e.preventDefault();
      if (drafting) { pickCard(digit); return; }
      var n = digit;`,
  'цифры при сборе руки');

/* 3. в действии видно, сколько наносит обычная атака, и кто соседи */
rep(`    list.push({ id: 'attack', label: 'Атаковать соседа', disabled: nb.length === 0, kind: 'attack', targets: nb });`,
  `    list.push({ id: 'attack', label: 'Атаковать соседа — ' + p.dmg + ' урона', disabled: nb.length === 0, kind: 'attack', targets: nb });`,
  'урон атаки в действии');

rep(`    el.turnInfo.textContent = 'Ваш ход. Действий: ' + list.filter(function (a) { return !a.disabled; }).length +
      '. Цифра выбирает, стрелки листают, Enter подтверждает.';`,
  `    var nbNow = E.neighbors(state, human);
    var nbText = nbNow.length === 2
      ? 'Слева ' + state.players[nbNow[0]].name + ', справа ' + state.players[nbNow[1]].name + '. '
      : '';
    el.turnInfo.textContent = nbText + 'Ваш ход. Обычная атака наносит ' + p.dmg +
      ' урона. Цифра выбирает действие, стрелки листают, Enter подтверждает.';`,
  'соседи и урон в строке хода');

/* 4. в меню атаки подписываем стороны */
rep(`      menu(a.targets.map(function (t) {
        return { label: state.players[t].name + ', ' + state.players[t].hp + ' здоровья', run: function () { doApply('attack', { target: t }); } };
      }), 'Кого атаковать?');`,
  `      var nbOrder = E.neighbors(state, human);
      menu(a.targets.map(function (t) {
        var side = t === nbOrder[0] ? 'слева' : 'справа';
        return {
          label: state.players[t].name + ', ' + side + ', ' + state.players[t].hp + ' здоровья из ' + state.players[t].maxHp,
          run: function () { doApply('attack', { target: t }); }
        };
      }), 'Кого атаковать?');`,
  'стороны в меню атаки');

/* 5. состояние стола: урон атаки и соседи */
rep(`    parts.push('В руке способности: '`,
  `    var nbS = E.neighbors(state, human);
    if (nbS.length === 2) {
      parts.push('Соседи: слева ' + state.players[nbS[0]].name + ', справа ' + state.players[nbS[1]].name);
    }
    parts.push('Обычная атака наносит ' + p.dmg + ' урона');
    parts.push('В руке способности: '`,
  'состояние: соседи и урон');

/* 6. таблица: колонка урона */
rep(`        '<td>' + (q.alive ? q.hp + ' из ' + q.maxHp : 'выбыл') + '</td>' +`,
  `        '<td>' + q.dmg + '</td>' +
        '<td>' + (q.alive ? q.hp + ' из ' + q.maxHp : 'выбыл') + '</td>' +`,
  'колонка урона в таблице');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
