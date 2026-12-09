import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `      /* у карт вроде «Горящего дедлайна» условие зависит от артефактов цели */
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
      });`;

const neu = `      /* у карт вроде «Горящего дедлайна» урон зависит от артефактов цели */
      var bonusOp = null;
      (art.ops || []).forEach(function (op) {
        if (op.t === 'dmgBonusArtifacts') bonusOp = op;
      });

      var targets = E.playerTargets(state, p).map(function (t) {
        var q = state.players[t.index];
        var note = '';
        if (bonusOp) {
          var damageNow = bonusOp.base + (q.hand.length >= bonusOp.need ? bonusOp.bonus : 0);
          note = ', артефактов ' + q.hand.length + ' — урон ' + damageNow;
        }
        return {
          label: t.label + ', ' + q.hp + ' здоровья' + note,
          run: function () { doApply('useArtifact', { artifact: index, target: t.index }); }
        };
      });`;

if (!s.includes(old)) throw new Error('не найдена подсказка о цели');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('интерфейс: показывает урон по каждому кандидату');
