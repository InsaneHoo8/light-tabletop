import fs from 'node:fs';

/* Удешевляем утилитарные артефакты. Цена записывается четвёртым аргументом art(),
   обменное значение равно цене и задаётся там же автоматически. */

const PRICES = {
  /* одна менталка: мелкие утилиты */
  svitok: 1,
  foton: 1,
  espresso: 1,
  otzyv: 1,
  skaner: 1,

  /* две менталки: лечение, щит, ресурсы, контроль, карты, действия */
  shchit_drevnih: 2,
  eliksir: 2,
  autsors: 2,
  life: 2,
  energocell: 2,
  emp: 2,
  glushilka: 2,
  zamorozka: 2,
  sozvon: 2,
  bekdor: 2,
  neyrostim: 2,

  /* алтарь: сильная карта, но дешевле прежнего */
  altar: 3
};

const p = 'game-lab/arena/cards.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const changes = [];

for (const [id, cost] of Object.entries(PRICES)) {
  const at = s.indexOf("art('" + id + "'");
  if (at < 0) throw new Error('нет артефакта ' + id);
  const lineEnd = s.indexOf('\n', at);
  let line = s.slice(at, lineEnd);

  const re = /(art\('" + id + "', '[^']*', '[^']*', )(\d+)/;
  const m = line.match(new RegExp("(art\\('" + id + "', '[^']*', '[^']*', )(\\d+)"));
  if (!m) throw new Error('не найдена цена у ' + id);

  const oldCost = Number(m[2]);
  line = line.replace(new RegExp("(art\\('" + id + "', '[^']*', '[^']*', )\\d+"), '$1' + cost);
  s = s.slice(0, at) + line + s.slice(lineEnd);

  if (oldCost !== cost) changes.push(id + ': ' + oldCost + ' -> ' + cost);
}

fs.writeFileSync(p, s, 'utf8');
console.log('изменено цен: ' + changes.length);
for (const c of changes) console.log('  ' + c);
