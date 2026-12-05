import fs from 'node:fs';

const p = 'game-lab/web/picktest.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = "      steps.push('строка хода: ' + document.getElementById('turn-info').textContent.slice(0, 90));";

const neu = [
  "      steps.push('строка хода: ' + document.getElementById('turn-info').textContent.slice(0, 90));",
  '',
  '      /* восстановление: запоминаем состояние и поднимаем его из сохранения */',
  '      var before = window.__game.state();',
  "      var beforeHp = before.players.map(function (q) { return q.hp; }).join('/');",
  '      var beforeRound = before.round;',
  '      window.__game.resume();',
  '      var after = window.__game.state();',
  "      var afterHp = after.players.map(function (q) { return q.hp; }).join('/');",
  "      steps.push('после восстановления: круг ' + after.round + ' (было ' + beforeRound + '), здоровье ' + afterHp + ' (было ' + beforeHp + '), рука ' + after.players[0].abilities.length);"
].join('\n');

if (!s.includes(old)) throw new Error('не найдена строка хода в тесте');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('тест проверяет восстановление');
