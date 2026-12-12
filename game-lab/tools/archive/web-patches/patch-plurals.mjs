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

/* 1. Окончания числительных */
rep(`  function digits(text) {`,
  `  function plural(n, one, few, many) {
    var a = Math.abs(n) % 100;
    var b = Math.abs(n) % 10;
    if (a > 10 && a < 20) return many;
    if (b === 1) return one;
    if (b >= 2 && b <= 4) return few;
    return many;
  }

  function energyWord(n) { return plural(n, 'энергия', 'энергии', 'энергии'); }
  function damageWord(n) { return plural(n, 'урон', 'урона', 'урона'); }
  function healthWord(n) { return plural(n, 'здоровье', 'здоровья', 'здоровья'); }
  function mentalWord(n) { return plural(n, 'менталка', 'менталки', 'менталки'); }

  function digits(text) {`,
  'окончания числительных');

/* 2. Кнопки и подписи */
rep(`label: 'Атаковать соседа — ' + p.dmg + ' урона (закончит ход)'`,
  `label: 'Атаковать соседа — ' + p.dmg + ' ' + damageWord(p.dmg) + ' (закончит ход)'`,
  'атака: урон');

rep(`label: ab.name + ', ' + cost + ' энергии' + (ab.desc ? '. ' + digits(ab.desc) : '')`,
  `label: ab.name + ', ' + cost + ' ' + energyWord(cost) + (ab.desc ? '. ' + digits(ab.desc) : '')`,
  'способность: энергия');

rep(`label: art.name + ', ' + price + ' менталки' + (art.desc ? '. ' + digits(art.desc) : '')`,
  `label: art.name + ', ' + price + ' ' + mentalWord(price) + (art.desc ? '. ' + digits(art.desc) : '')`,
  'артефакт: менталка');

rep(`b.textContent = (i + 1) + '. ' + ab.name + ', ' + cost + ' энергии' + (ab.desc ? '. ' + digits(ab.desc) : '');`,
  `b.textContent = (i + 1) + '. ' + ab.name + ', ' + cost + ' ' + energyWord(cost) + (ab.desc ? '. ' + digits(ab.desc) : '');`,
  'драфт: энергия');

rep(`el.turnInfo.textContent = nbText + 'Ваш ход. Обычная атака наносит ' + p.dmg +
      ' урона. Цифра выбирает действие, стрелки листают, Enter подтверждает.';`,
  `el.turnInfo.textContent = nbText + 'Ваш ход. Обычная атака наносит ' + p.dmg + ' ' + damageWord(p.dmg) +
      '. Цифра выбирает действие, стрелки листают, Enter подтверждает.';`,
  'строка хода: урон');

rep(`return { label: state.players[t].name + ', ' + side + ', ' + state.players[t].hp + ' здоровья из ' + state.players[t].maxHp,`,
  `return { label: state.players[t].name + ', ' + side + ', ' + state.players[t].hp + ' ' + healthWord(state.players[t].hp) + ' из ' + state.players[t].maxHp,`,
  'цель атаки: здоровье');

/* 3. Формулировка в строке хода */
rep(`    el.turnInfo.textContent = 'Круг ' + state.round + '. Ходов в вашей руке: ' +
      p.abilities.length + ', артефактов: ' + p.hand.length + '.';`,
  `    el.turnInfo.textContent = 'Круг ' + state.round + '. Способностей в руке: ' +
      p.abilities.length + ', артефактов: ' + p.hand.length + '.';`,
  'формулировка строки хода');

/* 4. Чужой ход: убираем устаревший выбор цели */
rep(`    el.turnInfo.textContent = 'Ходит ' + state.players[state.turn].name + '.';
    if (lastTurnSaid !== state.turn) {`,
  `    step = null;
    el.actions.innerHTML = '';
    el.options.innerHTML = '';
    el.prompt.textContent = '';
    el.turnInfo.textContent = 'Ходит ' + state.players[state.turn].name + '.';
    if (lastTurnSaid !== state.turn) {`,
  'чужой ход: очистка выбора');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
