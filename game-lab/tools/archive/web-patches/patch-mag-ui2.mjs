import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `  function pickExchangeMode(index) {
    var p = state.players[human];
    var handFull = p.abilities.length >= p.handLimit;`;

const neu = `  function pickExchangeMode(index) {
    var p = state.players[human];

    /* Маг при обмене получает и энергию, и способность: выбирать нечего */
    if (p.charId === 'mag') {
      doApply('exchange', { artifact: index });
      return;
    }

    var handFull = p.abilities.length >= p.handLimit;`;

if (!s.includes(old)) throw new Error('не найдена функция обмена');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('интерфейс: обмен Мага без вопроса о варианте');
