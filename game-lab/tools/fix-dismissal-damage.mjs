import fs from 'node:fs';
const p = 'game-lab/arena/cards.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const old = "art('uvolnenie', 'Увольнение', 'earth404', 3, 'наносит 3 урона и отнимает 3 энергии', [{ t: 'dmg', who: 'target', n: 3 }, { t: 'energy', who: 'target', n: -3 }], { target: true })";
const neu = "art('uvolnenie', 'Увольнение', 'earth404', 3, 'наносит 4 урона и отнимает 3 энергии', [{ t: 'dmg', who: 'target', n: 4 }, { t: 'energy', who: 'target', n: -3 }], { target: true })";
if (!s.includes(old)) throw new Error('не найдено увольнение');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('Увольнение: 4 урона и -3 энергии');
