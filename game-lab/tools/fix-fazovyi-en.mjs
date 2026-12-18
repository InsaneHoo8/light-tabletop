import fs from 'node:fs';

const p = 'game-lab/i18n/en-cards.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const oldEn = "    fazovyi: 'completely ignores incoming damage without spending mental.'";
const newEn = "    fazovyi: 'when taking damage, cancels it; on your turn you can use it manually: choose a player who damaged you and cancel their last damage, restoring the same amount of health.'";
if (!s.includes(oldEn)) throw new Error('не найдено английское описание фазового сдвига');
s = s.replace(oldEn, newEn);
fs.writeFileSync(p, s, 'utf8');
console.log('английское описание фазового сдвига обновлено');
