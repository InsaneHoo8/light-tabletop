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

rep(`  function menu(options, prompt) {
    step = { options: options, prompt: prompt };`,
  `  function menu(options, prompt, noBack) {
    step = { options: options, prompt: prompt, noBack: !!noBack };`,
  'меню: запрет возврата');

rep(`    var back = document.createElement('button');
    back.type = 'button';
    back.className = 'back';
    back.textContent = '0. Назад к действиям';
    back.addEventListener('click', function () { cancelStep(); });
    el.actions.appendChild(back);`,
  `    if (!step.noBack) {
      var back = document.createElement('button');
      back.type = 'button';
      back.className = 'back';
      back.textContent = '0. Назад к действиям';
      back.addEventListener('click', function () { cancelStep(); });
      el.actions.appendChild(back);
    }`,
  'кнопка возврата по условию');

/* обязательные вопросы: шантаж и пропуск */
rep(`      }), 'Вас шантажируют: отдать ресурсы или получить шесть урона?');`,
  `      }), 'Вас шантажируют: отдать ресурсы или получить шесть урона?', true);`,
  'шантаж без возврата');

rep(`      ], 'Ваш ход под пропуском. Сыграть карту, снимающую пропуск?');`,
  `      ], 'Ваш ход под пропуском. Сыграть карту, снимающую пропуск?', true);`,
  'пропуск без возврата');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
