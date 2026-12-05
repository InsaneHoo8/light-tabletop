import fs from 'node:fs';

/* Удешевляем утилитарные артефакты: две ступени, одна и две менталки.
   Обменное значение равно цене, чтобы обмен не стал выгоднее самой карты. */

const PRICES = {
  /* 1 менталка: мелкие утилиты, не меняющие темп */
  svitok: 1,
  foton: 1,
  espresso: 1,
  otzyv: 1,
  skaner: 1,

  /* 2 менталки: лечение, щит, ресурсы, контроль, карты и действия */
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
  const at = s.indexOf("id: '" + id + "'");
  if (at < 0) throw new Error('нет артефакта ' + id);
  const end = s.indexOf('} },', at) > 0 ? s.indexOf('} },', at) + 4 : s.indexOf('\n', at);
  let block = s.slice(at, end);

  const costMatch = block.match(/cost: (\d+)/);
  if (!costMatch) throw new Error('нет цены у ' + id);
  const oldCost = Number(costMatch[1]);

  block = block.replace(/cost: \d+/, 'cost: ' + cost);
  block = block.replace(/trade: \d+/, 'trade: ' + cost);

  s = s.slice(0, at) + block + s.slice(end);

  if (oldCost !== cost) changes.push(id + ': ' + oldCost + ' -> ' + cost);
}

fs.writeFileSync(p, s, 'utf8');
console.log('изменено цен: ' + changes.length);
for (const c of changes) console.log('  ' + c);
