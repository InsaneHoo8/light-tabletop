import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let a = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function rep(old, neu, label) {
  if (!a.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  a = a.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

rep(`      (state.pendingPsyhoz && state.pendingPsyhoz.actor === human)
    );`,
  `      (state.pendingPsyhoz && state.pendingPsyhoz.actor === human) ||
      (state.pendingPyanaya && state.pendingPyanaya.actor === human)
    );`,
  'hasPendingChoice: pyanaya');

rep(`    /* массовый психоз: по очереди разбираем подчинённых */`,
  `    /* Пьяная траектория: после выбора автора — выбор цели для урона */
    if (state.pendingPyanaya && state.pendingPyanaya.actor === human && !step) {
      var pyNow = state.pendingPyanaya;
      menu(pyNow.candidates.map(function (idx) {
        var v = state.players[idx];
        return {
          label: v.name + ', ' + v.hp + ' ' + healthWord(v.hp) + ' — получит ' + pyNow.amount + ' ' + damageWord(pyNow.amount),
          run: function () { doApply('pyanayaTarget', { target: idx }); }
        };
      }), 'В кого направить урон?', true);
      return;
    }

    /* массовый психоз: по очереди разбираем подчинённых */`,
  'меню выбора цели pyanaya');

fs.writeFileSync(p, a, 'utf8');
console.log('правок app: ' + n);

/* EN strings */
const up = 'game-lab/i18n/en-ui.js';
let u = fs.readFileSync(up, 'utf8').replace(/\r\n/g, '\n');
const additions = {
  'В кого направить урон?': 'Who receives the damage?',
  ' — получит ': ' — will take '
};
const lastBrace = u.lastIndexOf('};');
let extra = '';
for (const [ru, en] of Object.entries(additions)) {
  if (u.includes("'" + ru + "'")) { console.log('уже есть: ' + ru); continue; }
  extra += "  '" + ru + "': '" + en.replace(/'/g, "\\'") + "',\n";
}
if (extra) {
  let head = u.slice(0, lastBrace);
  if (!head.trimEnd().endsWith(',')) head = head.trimEnd() + ',\n';
  u = head + extra + u.slice(lastBrace);
  fs.writeFileSync(up, u, 'utf8');
  console.log('переводы добавлены');
}
