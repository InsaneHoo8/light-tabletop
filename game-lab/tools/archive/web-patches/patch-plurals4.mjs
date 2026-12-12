import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) { console.log('пропуск: ' + label); return; }
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* 1. функции окончаний */
if (!s.includes('function plural(')) {
  const anchor = '  function digits(text) {';
  if (!s.includes(anchor)) throw new Error('не найдено место для функций');

  s = s.replace(anchor, `  function plural(n, one, few, many) {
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

  function digits(text) {`);
  n++;
  console.log('ok: функции окончаний');
}

/* 2. подписи */
rep("label: 'Атаковать соседа — ' + p.dmg + ' урона (закончит ход)'",
  "label: 'Атаковать соседа — ' + p.dmg + ' ' + damageWord(p.dmg) + ' (закончит ход)'",
  'атака');

rep("label: ab.name + ', ' + cost + ' энергии' + (ab.desc ? '. ' + digits(ab.desc) : '')",
  "label: ab.name + ', ' + cost + ' ' + energyWord(cost) + (ab.desc ? '. ' + digits(ab.desc) : '')",
  'способность');

rep("label: art.name + ', ' + price + ' менталки' + (art.desc ? '. ' + digits(art.desc) : '')",
  "label: art.name + ', ' + price + ' ' + mentalWord(price) + (art.desc ? '. ' + digits(art.desc) : '')",
  'артефакт');

rep("b.textContent = (i + 1) + '. ' + ab.name + ', ' + cost + ' энергии' + (ab.desc ? '. ' + digits(ab.desc) : '');",
  "b.textContent = (i + 1) + '. ' + ab.name + ', ' + cost + ' ' + energyWord(cost) + (ab.desc ? '. ' + digits(ab.desc) : '');",
  'драфт');

/* 3. строка хода и формулировки */
rep("'Ваш ход. Обычная атака наносит ' + p.dmg +\n      ' урона. Цифра выбирает действие, стрелки листают, Enter подтверждает.'",
  "'Ваш ход. Обычная атака наносит ' + p.dmg + ' ' + damageWord(p.dmg) +\n      '. Цифра выбирает действие, стрелки листают, Enter подтверждает.'",
  'строка хода: урон');

rep("'Круг ' + state.round + '. Ходов в вашей руке: '",
  "'Круг ' + state.round + '. Способностей в руке: '",
  'формулировка круга');

/* 4. устаревшее меню выбора в чужой ход */
if (!s.includes("el.turnInfo.textContent = 'Ходит ' + state.players[state.turn].name + '.';\n    if (lastTurnSaid !== state.turn) {\n      lastTurnSaid = state.turn;\n      say('Ходит '")) {
  console.log('проверка очистки: структура другая, смотрю вручную');
}

rep(`    el.turnInfo.textContent = 'Ходит ' + state.players[state.turn].name + '.';`,
  `    step = null;
    el.actions.innerHTML = '';
    el.options.innerHTML = '';
    el.prompt.textContent = '';
    el.turnInfo.textContent = 'Ходит ' + state.players[state.turn].name + '.';`,
  'очистка выбора в чужой ход');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
