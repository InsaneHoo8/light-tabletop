import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = "    if (q.blockNext > 0) list.push('следующий удар заблокирован');";
const neu = "    if (q.blockNext > 0) list.push('весь следующий полученный урон будет заблокирован до вашего следующего хода');";

if (!s.includes(old)) throw new Error('не найдена подпись барьера');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('подпись барьера обновлена');

const pu = 'game-lab/i18n/en-ui.js';
let u = fs.readFileSync(pu, 'utf8').replace(/\r\n/g, '\n');
const key = 'следующий удар заблокирован';
const val = 'next hit is blocked';
if (u.includes("'" + key + "'")) {
  u = u.replace("'" + key + "': '" + val + "'",
    "'весь следующий полученный урон будет заблокирован до вашего следующего хода': 'all of the next incoming damage is blocked until your next turn'");
  fs.writeFileSync(pu, u, 'utf8');
  console.log('английская подпись обновлена');
}
