import fs from 'node:fs';

/* 1. Карта: метка выбора жертвы и новое описание */
const cp = 'game-lab/arena/cards.js';
let c = fs.readFileSync(cp, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!c.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  c = c.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

rep(`desc: 'либо цель бьёт любого на две больше, либо три урона и кража карты и артефакта'`,
  `desc: 'либо выбранный игрок бьёт того, кого вы укажете, на 2 больше; либо 3 урона и кража способности с артефактом'`,
  'описание контроля разума');

/* добавляем флаг в объект способности: ищем конец определения modes */
const start = c.indexOf("{ id: 'kontrol'");
if (start < 0) throw new Error('не найден контроль разума');
const end = c.indexOf('\n', c.indexOf('] },', start)) >= 0 ? c.indexOf('\n', c.indexOf('] },', start)) : -1;

if (end < 0) throw new Error('не найден конец определения');

let line = c.slice(start, end);
if (!line.includes('choosePuppet')) {
  line = line.replace(/\s*\},?\s*$/, ' },');
  line = line.replace(/ \},$/, ', choosePuppet: true },');
  c = c.slice(0, start) + line + c.slice(end);
  n++;
  console.log('ok: метка выбора жертвы');
}

fs.writeFileSync(cp, c, 'utf8');
console.log('правок: ' + n);
