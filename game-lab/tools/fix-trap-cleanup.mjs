import fs from 'node:fs';

/* 1. Движок: снятие запрета в конце хода цели */
let e = fs.readFileSync('game-lab/arena/engine.js', 'utf8').replace(/\r\n/g, '\n');

const oldClear = `  p.tauntDamage = 0;
  p.tauntFrom = null;`;
const newClear = `  p.tauntDamage = 0;
  p.tauntFrom = null;
  p.noTargetIdx = null;`;

if (!e.includes(oldClear)) throw new Error('не найдено место сброса рёва');
e = e.replace(oldClear, newClear);
fs.writeFileSync('game-lab/arena/engine.js', e, 'utf8');
console.log('ok: запрет ловушки снимается в конце хода');

/* 2. Интерфейс: в меню цели не показываем того, кого бить нельзя */
const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!a.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  a = a.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

rep(`      var targets = E.playerTargets(state, p).map(function (t) {`,
  `      var targets = E.playerTargets(state, p).filter(function (t) {
        return p.noTargetIdx === null || p.noTargetIdx === undefined || t.index !== p.noTargetIdx;
      }).map(function (t) {`,
  'цели способности без владельца ловушки');

rep(`  function attackTargets() {`,
  `  function attackTargets() {
    /* ловушка: владельца в списке целей нет */
    var me = state.players[human];
    var banned = me && me.noTargetIdx !== null && me.noTargetIdx !== undefined ? me.noTargetIdx : -1;
`,
  'запрет в списке целей атаки');

fs.writeFileSync(ap, a, 'utf8');
console.log('правок в интерфейсе: ' + n);
