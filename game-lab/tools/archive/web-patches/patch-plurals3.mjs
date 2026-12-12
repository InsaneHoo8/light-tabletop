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

/* 1. helper-функции, если их ещё нет */
if (!s.includes('function plural(')) {
  const anchor = '  function digits(text) {';
  if (!s.includes(anchor)) throw new Error('не найдено место для функций');

  const helpers = `  function plural(n, one, few, many) {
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

  function digits(text) {`;

  s = s.replace(anchor, helpers);
  n++;
  console.log('ok: функции окончаний');
}

/* 2. применения */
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

rep("\u0443\u0440\u043e\u043d\u0430. Цифра выбирает действие", "'. Цифра выбирает действие", 'строка хода (заглушка)');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
