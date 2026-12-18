import fs from 'node:fs';

/* 1. Карты: только описание (ops не меняются) */
const cp = 'game-lab/arena/cards.js';
let c = fs.readFileSync(cp, 'utf8').replace(/\r\n/g, '\n');
const descs = [
  ["desc: 'не расходует действие; при смертельном уроне срабатывает само и отменяет его, а в свой ход можно применить вручную: выбирает, чей последний урон вернуть, восстанавливает столько же здоровья и направляет этот урон в выбранную цель, кроме автора урона'",
   "desc: 'не расходует действие; при смертельном уроне срабатывает само и отменяет его, а в свой ход можно применить вручную: выбирает, чей последний урон вернуть, восстанавливает здоровье и щит, потраченные этим уроном (и карту щита, если щит был разрушен), и направляет весь урон в выбранную цель, кроме автора урона'"],
  ["desc: 'не расходует действие; при смертельном уроне срабатывает само и возвращает удар нападающему, а в свой ход можно применить вручную: выбирает игрока, который наносил вам урон, возвращает его последний урон этому игроку и восстанавливает столько же здоровья'",
   "desc: 'не расходует действие; при смертельном уроне срабатывает само и возвращает удар нападающему, а в свой ход можно применить вручную: выбирает игрока, который наносил вам урон, возвращает ему последний урон целиком, а себе восстанавливает здоровье и щит, потраченные этим уроном (и карту щита, если щит был разрушен)'"],
  ["desc: 'не расходует действие; при получении урона срабатывает само и отменяет его, а в свой ход можно применить вручную: выбирает игрока, который наносил вам урон, и отменяет его последний урон, восстанавливая столько же здоровья'",
   "desc: 'не расходует действие; при получении урона срабатывает само и отменяет его, а в свой ход можно применить вручную: выбирает игрока, который наносил вам урон, и отменяет его последний урон: восстанавливает здоровье и щит, потраченные этим уроном (и карту щита, если щит был разрушен)'"]
];
for (const [oldD, newD] of descs) {
  if (!c.includes(oldD)) throw new Error('не найдено описание: ' + oldD.slice(0, 60));
  c = c.replace(oldD, newD);
}
fs.writeFileSync(cp, c, 'utf8');
console.log('описания трёх карт обновлены');

/* 2. Английские описания реакций */
const ep2 = 'game-lab/i18n/en-cards.js';
let en = fs.readFileSync(ep2, 'utf8').replace(/\r\n/g, '\n');
const enReps = [
  ["    pyanaya: 'when taking lethal damage, cancels it; on your turn you can use it manually: choose whose last damage to you is returned — restore that much health and direct the same damage to a chosen target other than the author.',",
   "    pyanaya: 'when taking lethal damage, cancels it; on your turn you can use it manually: choose whose last hit to cancel — restore the health and shield it took (and the shield card if the shield was broken), then direct the full hit at another chosen target.',"],
  ["    parirovanie: 'when taking lethal damage, cancels it and returns the damage to the attacker; on your turn you can use it manually: choose a player who damaged you, return their last damage to them and restore the same amount of health.',",
   "    parirovanie: 'when taking lethal damage, cancels it and returns the damage to the attacker; on your turn you can use it manually: choose a player who damaged you, return their last hit to them in full, and restore the health and shield it took (and the shield card if the shield was broken).',"],
  ["    fazovyi: 'when taking damage, cancels it; on your turn you can use it manually: choose a player who damaged you and cancel their last damage, restoring the same amount of health.',",
   "    fazovyi: 'when taking damage, cancels it; on your turn you can use it manually: choose a player who damaged you and cancel their last hit, restoring the health and shield it took (and the shield card if the shield was broken).',"]
];
for (const [oldEn, newEn] of enReps) {
  const key = oldEn.trim();
  if (!en.includes(key)) throw new Error('не найдено EN описание: ' + key.slice(0, 60));
  en = en.replace(key, newEn.trim());
}
fs.writeFileSync(ep2, en, 'utf8');
console.log('английские описания обновлены');

/* 3. EN правила сообщений */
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

/* 4. Интерфейс: подписи последнего урона */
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

/* 5. EN UI keys */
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
