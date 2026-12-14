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

/* 1. Склонения для «расходует ...» */
rep(`  function mentalWord(n) { return plural(n, 'менталка', 'менталки', 'менталки'); }`,
  `  function mentalWord(n) { return plural(n, 'менталка', 'менталки', 'менталки'); }
  function energyAcc(n) { return plural(n, 'энергию', 'энергии', 'энергии'); }
  function mentalAcc(n) { return plural(n, 'менталку', 'менталки', 'менталок'); }`,
  'склонения для расхода');

/* 2. Драфт */
rep(`b.textContent = (i + 1) + '. ' + ab.name + ', ' + cost + ' ' + energyWord(cost) + (ab.desc ? '. ' + digits(ab.desc) : '');`,
  `b.textContent = (i + 1) + '. ' + ab.name + '. Расходует ' + cost + ' ' + energyAcc(cost) + (ab.desc ? '. ' + digits(ab.desc) : '');`,
  'драфт');

/* 3. Меню способностей */
rep(`label: stolenMark + ab.name + ', ' + cost + ' ' + energyWord(cost) + (ab.desc ? '. ' + digits(ab.desc) : ''),`,
  `label: stolenMark + ab.name + '. Расходует ' + cost + ' ' + energyAcc(cost) + (ab.desc ? '. ' + digits(ab.desc) : ''),`,
  'меню способностей');

/* 4. Меню артефактов */
rep(`label: art.name + ', ' + price + ' ' + mentalWord(price) + (art.desc ? '. ' + digits(art.desc) : ''),`,
  `label: art.name + '. Расходует ' + price + ' ' + mentalAcc(price) + (art.desc ? '. ' + digits(art.desc) : ''),`,
  'меню артефактов');

/* 5. Выбор из верхних карт колоды */
rep(`label: 'Взять: ' + art.name + ', ' + price + ' менталки' + (art.desc ? '. ' + digits(art.desc) : ''),`,
  `label: 'Взять: ' + art.name + '. Расходует ' + price + ' ' + mentalAcc(price) + (art.desc ? '. ' + digits(art.desc) : ''),`,
  'выбор из колоды');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
