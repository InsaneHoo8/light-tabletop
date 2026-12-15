import fs from 'node:fs';

/* 1. Сообщение при установке барьера */
let e = fs.readFileSync('game-lab/arena/engine.js', 'utf8').replace(/\r\n/g, '\n');
const oldMsg = "        events.push('Следующий удар будет заблокирован.');";
const newMsg = "        events.push('Фотонный барьер: весь следующий получаемый урон будет заблокирован до вашего следующего хода.');";
if (!e.includes(oldMsg)) throw new Error('не найдено сообщение барьера');
e = e.replace(oldMsg, newMsg);
fs.writeFileSync('game-lab/arena/engine.js', e, 'utf8');
console.log('сообщение барьера обновлено');

/* 2. Английские правила */
const ep = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');

if (!s.includes('Photon barrier: all of the next incoming damage')) {
  const anchor = `  rules: [`;
  s = s.replace(anchor, `  rules: [
    [/^Фотонный барьер: весь следующий получаемый урон будет заблокирован до вашего следующего хода\\.$/, 'Photon barrier: all of the next incoming damage will be blocked until your next turn.'],
    [/^Фотонный барьер поглотил весь удар: (\\d+)\\.$/, 'Photon barrier absorbed the whole hit: $1.'],
    [/^(.+) без менталки и энергии сбрасывает артефакты: (.+)\\.$/, '$1 with no mental and no energy discards artifacts: $2.'],`);
  fs.writeFileSync(ep, s, 'utf8');
  console.log('английские правила добавлены');
}
