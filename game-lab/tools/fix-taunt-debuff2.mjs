import fs from 'node:fs';

/* 1. Движок: падежи в сообщениях о принуждении */
let e = fs.readFileSync('game-lab/arena/engine.js', 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!e.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  e = e.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

rep(`    events.push(cur.name + ' обязан атаковать ' +
      (cur.forceAttack >= 0 ? s.players[cur.forceAttack].name : 'соседа') +
      (cur.forceNot !== null && cur.forceNot !== undefined ? ', но не ' + s.players[cur.forceNot].name : '') + '.');`,
  `    events.push(cur.name + ' обязан атаковать ' +
      (cur.forceAttack >= 0 ? s.players[cur.forceAttack].acc : 'соседа') +
      (cur.forceNot !== null && cur.forceNot !== undefined ? ', но не ' + s.players[cur.forceNot].acc : '') + '.');`,
  'падеж в принуждении');

rep(`          events.push(taunted.name + ' обязан ударить ' + actor.name + ' обычной атакой:`,
  `          events.push(taunted.name + ' обязан ударить ' + actor.acc + ' обычной атакой:`,
  'падеж в рёве');

fs.writeFileSync('game-lab/arena/engine.js', e, 'utf8');
console.log('правок в движке: ' + n);

/* 2. Интерфейс: кнопка показывает реальный урон с учётом дебаффа */
const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');

const oldBtn = `        onlyBtn.textContent = 'Ударить ' + owner.acc + ' — ' + tauntP.dmg + ' ' + damageWord(tauntP.dmg) +`;
const newBtn = `        var realDmg = Math.max(1, tauntP.dmg - (tauntP.weakened || 0));
        onlyBtn.textContent = 'Ударить ' + owner.acc + ' — ' + realDmg + ' ' + damageWord(realDmg) +`;

if (!a.includes(oldBtn)) throw new Error('не найдена кнопка рёва');
a = a.replace(oldBtn, newBtn);
fs.writeFileSync(ap, a, 'utf8');
console.log('кнопка учитывает дебафф');
