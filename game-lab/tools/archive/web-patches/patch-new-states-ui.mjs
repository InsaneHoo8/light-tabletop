import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* 1. Жюльен: выбор удара или кражи при атаке */
rep(`      menu(allowedTargets.map(function (t) {
        var side = t === nbOrder[0] ? 'слева' : 'справа';
        return {
          label: state.players[t].name + ', ' + side + ', ' + state.players[t].hp + ' ' + healthWord(state.players[t].hp) + ' из ' + state.players[t].maxHp,
          run: function () { doApply('attack', { target: t }); }
        };
      }), 'Кого атаковать?');
      return;`,
  `      menu(allowedTargets.map(function (t) {
        var side = t === nbOrder[0] ? 'слева' : 'справа';
        return {
          label: state.players[t].name + ', ' + side + ', ' + state.players[t].hp + ' ' + healthWord(state.players[t].hp) + ' из ' + state.players[t].maxHp,
          run: function () {
            var meP = state.players[human];
            var targetP = state.players[t];
            if (meP.charId === 'zhulien' && targetP.hand.length > 0) {
              menu([
                {
                  label: 'Ударить — обычный урон',
                  run: function () { doApply('attack', { target: t }); }
                },
                {
                  label: '1 урон и украсть артефакт',
                  run: function () { doApply('attack', { target: t, steal: true }); }
                }
              ], 'Как атаковать ' + targetP.acc + '?');
              return;
            }
            doApply('attack', { target: t });
          }
        };
      }), 'Кого атаковать?');
      return;`,
  'жюльен: выбор атаки');

/* 2. Строки состояний */
rep(`    if (q.blockNext > 0) list.push('весь следующий полученный урон будет заблокирован до вашего следующего хода');`,
  `    if (q.blockNext > 0) list.push('весь следующий полученный урон будет заблокирован до вашего следующего хода');
    if (q.mutated) list.push('мутация: наносит и получает на 2 меньше');
    if (q.smoke) list.push('дымовая шашка: не достать обычной атакой и способностями');`,
  'состояния: мутация и шашка');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
