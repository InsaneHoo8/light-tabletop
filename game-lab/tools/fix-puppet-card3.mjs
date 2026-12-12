import fs from 'node:fs';

const p = 'game-lab/arena/cards.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = "      ] },\n      { id: 'bronya'";
const neu = "      ], choosePuppet: true },\n      { id: 'bronya'";

if (!s.includes(old)) throw new Error('не найден конец контроля разума');
if (s.includes('choosePuppet: true')) {
  /* метки нет в нужном месте, но есть в варианте — убираем оттуда */
  s = s.replace("ops: [{ t: 'puppet', who: 'target', bonus: 2 }], choosePuppet: true },", "ops: [{ t: 'puppet', who: 'target', bonus: 2 }] },");
}
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('метка перенесена на уровень способности');
