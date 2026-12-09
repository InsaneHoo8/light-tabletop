import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* 1. в журнале видно, кого именно пропускают */
rep(`case 'skip':
        for (var sk = 0; sk < targets.length; sk++) s.players[targets[sk]].skipNext = 1;
        events.push('Пропуск хода.');
        break;`,
  `case 'skip': {
        var skipNames = [];
        for (var sk = 0; sk < targets.length; sk++) {
          s.players[targets[sk]].skipNext = 1;
          skipNames.push(s.players[targets[sk]].name);
        }
        events.push('Пропуск хода: ' + (skipNames.length ? skipNames.join(', ') + ' пропустит следующий ход.' : 'цели нет.'));
        break;
      }`,
  'сообщение о пропуске с именем');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
