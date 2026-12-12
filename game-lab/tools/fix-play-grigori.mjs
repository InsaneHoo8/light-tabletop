import fs from 'node:fs';

const p = 'game-lab/tools/play-grigori.mjs';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `  const res = E.apply(s, move.action, move.picks);
  if (!res.ok) { console.log('ОТКАЗ: ' + res.text + ' (' + JSON.stringify(move) + ')'); }
  else console.log('Вы: ' + res.text);`;

const neu = `  const res = E.apply(s, move.action, move.picks);
  if (!res.ok) {
    console.log('ОТКАЗ: ' + res.text + ' (' + JSON.stringify(move) + ')');
    /* если политика предложила недопустимое — просто пропускаем ход */
    const pass = E.apply(s, 'pass', {});
    console.log('Вы: ' + (pass.ok ? pass.text : 'не смог даже пропустить'));
  } else {
    console.log('Вы: ' + res.text);
  }`;

if (!s.includes(old)) throw new Error('не найдено место применения действия');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('политика: при отказе пропускает ход');
