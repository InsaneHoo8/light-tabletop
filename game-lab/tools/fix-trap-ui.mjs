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

/* 1. Цели атаки: убираем владельца ловушки */
rep(`    if (a.kind === 'attack') {
      var nbOrder = E.neighbors(state, human);
      menu(a.targets.map(function (t) {`,
  `    if (a.kind === 'attack') {
      var nbOrder = E.neighbors(state, human);
      var meTrap = state.players[human];
      var trapBanned = meTrap && meTrap.noTargetIdx !== null && meTrap.noTargetIdx !== undefined ? meTrap.noTargetIdx : -1;
      var allowedTargets = a.targets.filter(function (t) { return t !== trapBanned; });
      if (!allowedTargets.length) {
        say('Гравитационная ловушка: бить некого, других соседей нет.');
        renderActions();
        return;
      }
      menu(allowedTargets.map(function (t) {`,
  'цели атаки без владельца ловушки');

/* 2. Цели способностей и артефактов */
rep(`      var targets = E.playerTargets(state, p).map(function (t) {
        return { label: t.label + ', ' + state.players[t.index].hp + ' здоровья', run: function () { doApply('ability', { ability: index, target: t.index }); } };
      });`,
  `      var targets = E.playerTargets(state, p).filter(function (t) {
        return p.noTargetIdx === null || p.noTargetIdx === undefined || t.index !== p.noTargetIdx;
      }).map(function (t) {
        return { label: t.label + ', ' + state.players[t.index].hp + ' здоровья', run: function () { doApply('ability', { ability: index, target: t.index }); } };
      });`,
  'цели способности без владельца ловушки');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
