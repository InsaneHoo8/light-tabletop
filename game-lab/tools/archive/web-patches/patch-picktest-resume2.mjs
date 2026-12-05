import fs from 'node:fs';

const p = 'game-lab/web/picktest.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `      /* восстановление: запоминаем состояние и поднимаем его из сохранения */
      var before = window.__game.state();`;
const neu = `      /* восстановление: запоминаем состояние и поднимаем его из сохранения */
      try {
      var before = window.__game.state();`;

if (!s.includes(old)) throw new Error('не найден блок восстановления');
s = s.replace(old, neu);

const oldEnd = `      steps.push('после восстановления: круг ' + after.round + ' (было ' + beforeRound + '), здоровье ' + afterHp + ' (было ' + beforeHp + '), рука ' + after.players[0].abilities.length);`;
const newEnd = oldEnd + `
      } catch (err) {
        steps.push('восстановление упало: ' + err.message);
      }`;

if (!s.includes(oldEnd)) throw new Error('не найдена строка восстановления');
s = s.replace(oldEnd, newEnd);
fs.writeFileSync(p, s, 'utf8');
console.log('тест ловит ошибку восстановления');
