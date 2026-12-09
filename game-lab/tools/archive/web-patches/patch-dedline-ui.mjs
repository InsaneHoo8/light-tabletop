import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `  function pickArtifactTarget(art, index) {
    var p = state.players[human];
    if (needsTargetCard(art)) {
      var targets = E.playerTargets(state, p).map(function (t) {
        return { label: t.label + ', ' + state.players[t.index].hp + ' здоровья', run: function () { doApply('useArtifact', { artifact: index, target: t.index }); } };
      });
      menu(targets, 'На кого направить?');
      return;
    }`;

const neu = `  function pickArtifactTarget(art, index) {
    var p = state.players[human];
    if (needsTargetCard(art)) {
      /* у карт вроде «Горящего дедлайна» условие зависит от артефактов цели */
      var needArtifacts = 0;
      (art.ops || []).forEach(function (op) {
        if (op.t === 'dmgIfArtifacts' && op.need) needArtifacts = op.need;
      });

      var targets = E.playerTargets(state, p).map(function (t) {
        var q = state.players[t.index];
        var note = '';
        if (needArtifacts) {
          note = q.hand.length >= needArtifacts
            ? ', артефактов ' + q.hand.length + ' — урон пройдёт'
            : ', артефактов ' + q.hand.length + ' — урона не будет';
        }
        return {
          label: t.label + ', ' + q.hp + ' здоровья' + note,
          run: function () { doApply('useArtifact', { artifact: index, target: t.index }); }
        };
      });
      menu(targets, 'На кого направить?');
      return;
    }`;

if (!s.includes(old)) throw new Error('не найдена функция выбора цели артефакта');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('интерфейс: цель подписана условием дедлайна');
