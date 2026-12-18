import fs from 'node:fs';

/* 1. EN описания реакций — по строкам */
const ep2 = 'game-lab/i18n/en-cards.js';
let en = fs.readFileSync(ep2, 'utf8').replace(/\r\n/g, '\n');
const lines = en.split('\n');
const repl = {
  pyanaya: "when taking lethal damage, cancels it; on your turn you can use it manually: choose whose last hit to cancel — restore the health and shield it took (and the shield card if the shield was broken), then direct the full hit at another chosen target.",
  parirovanie: "when taking lethal damage, cancels it and returns the damage to the attacker; on your turn you can use it manually: choose a player who damaged you, return their last hit to them in full, and restore the health and shield it took (and the shield card if the shield was broken).",
  fazovyi: "when taking damage, cancels it; on your turn you can use it manually: choose a player who damaged you and cancel their last hit, restoring the health and shield it took (and the shield card if the shield was broken)."
};
let changed = 0;
for (let i = 0; i < lines.length; i++) {
  for (const id of Object.keys(repl)) {
    if (lines[i].includes(id + ": '") && lines[i].includes('when taking')) {
      const comma = lines[i].trim().endsWith(',') ? ',' : '';
      lines[i] = "    " + id + ": '" + repl[id] + "'" + comma;
      changed++;
    }
  }
}
if (!changed) throw new Error('EN описания не найдены');
fs.writeFileSync(ep2, lines.join('\n'), 'utf8');
console.log('EN описания обновлены: ' + changed);

/* 2. EN правила */
const tp = 'game-lab/i18n/en-engine.js';
let t = fs.readFileSync(tp, 'utf8').replace(/\r\n/g, '\n');
const rules = [
  `    [/^(.+) восстанавливает (\\d+) щита и возвращает карту щита\\.$/, '$1 restores $2 shield and returns the shield card.'],`,
  `    [/^(.+) восстанавливает (\\d+) щита\\.$/, '$1 restores $2 shield.'],`
];
let add = '';
for (const line of rules) {
  const key = line.split('/^')[1].split('/,')[0];
  if (t.includes(key)) continue;
  add += line + '\n';
}
if (add) {
  const anchor = `  rules: [`;
  t = t.replace(anchor, anchor + '\n' + add);
  fs.writeFileSync(tp, t, 'utf8');
  console.log('EN правила добавлены');
}

/* 3. Интерфейс */
const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');
const oldTarget = `      var hitsMode = !!(ab.undoLastReturn || ab.reflectLast || ab.cancelLast);
      var targets = E.playerTargets(state, p).filter(function (t) {
        if (p.noTargetIdx !== null && p.noTargetIdx !== undefined && t.index === p.noTargetIdx) return false;
        if (hitsMode) return !!(p.lastHitBy && p.lastHitBy[t.index] > 0);
        return true;
      }).map(function (t) {
        var extra = hitsMode ? ', последний урон ' + p.lastHitBy[t.index] : '';
        return { label: t.label + ', ' + state.players[t.index].hp + ' здоровья' + extra, run: function () { doApply('ability', { ability: index, target: t.index }); } };
      });`;
const newTarget = `      var hitsMode = !!(ab.undoLastReturn || ab.reflectLast || ab.cancelLast);
      var lastHitTotal = function (rec) {
        if (!rec) return 0;
        if (typeof rec === 'number') return rec;
        return rec.total !== undefined && rec.total !== null ? rec.total : ((rec.hp || 0) + (rec.shield || 0));
      };
      var targets = E.playerTargets(state, p).filter(function (t) {
        if (p.noTargetIdx !== null && p.noTargetIdx !== undefined && t.index === p.noTargetIdx) return false;
        if (hitsMode) return lastHitTotal(p.lastHitBy && p.lastHitBy[t.index]) > 0;
        return true;
      }).map(function (t) {
        var extra = '';
        if (hitsMode) {
          var rec = p.lastHitBy && p.lastHitBy[t.index];
          var total = lastHitTotal(rec);
          extra = ', последний урон ' + total;
          if (rec && rec.shield > 0) {
            extra += ' (щит ' + rec.shield + (rec.hp > 0 ? ', здоровье ' + rec.hp : '') + ')';
          }
        }
        return { label: t.label + ', ' + state.players[t.index].hp + ' здоровья' + extra, run: function () { doApply('ability', { ability: index, target: t.index }); } };
      });`;
if (!a.includes(oldTarget)) throw new Error('не найден фильтр целей');
a = a.replace(oldTarget, newTarget);
fs.writeFileSync(ap, a, 'utf8');
console.log('интерфейс обновлён');

/* 4. EN UI keys */
const up = 'game-lab/i18n/en-ui.js';
let u = fs.readFileSync(up, 'utf8').replace(/\r\n/g, '\n');
const ui = {
  ' (щит ': ' (shield ',
  ', здоровье ': ', health '
};
let extraUi = '';
for (const [ru, val] of Object.entries(ui)) {
  if (u.includes("'" + ru + "'")) continue;
  extraUi += "  '" + ru + "': '" + val + "',\n";
}
if (extraUi) {
  const lb = u.lastIndexOf('};');
  let head = u.slice(0, lb);
  if (!head.trimEnd().endsWith(',')) head = head.trimEnd() + ',\n';
  u = head + extraUi + u.slice(lb);
  fs.writeFileSync(up, u, 'utf8');
  console.log('EN UI ключи добавлены');
}
