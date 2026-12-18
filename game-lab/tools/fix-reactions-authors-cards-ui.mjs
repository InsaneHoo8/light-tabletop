import fs from 'node:fs';

/* ================= 1. Карты ================= */
const cp = 'game-lab/arena/cards.js';
let c = fs.readFileSync(cp, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function crep(old, neu, label) {
  if (!c.includes(old)) throw new Error('НЕ НАЙДЕНО (карты): ' + label);
  c = c.replace(old, neu);
  n++;
  console.log('ok карты: ' + label);
}

crep("{ id: 'pyanaya', name: 'Пьяная траектория', cost: 2, reaction: true, manual: true, target: true, reflectLast: true, freeAction: true, desc: 'не расходует действие; при смертельном уроне срабатывает само и отменяет его, а в свой ход можно применить вручную: возвращает здоровье на последний полученный урон и направляет его в выбранную цель, кроме автора урона', ops: [{ t: 'reflectLast' }] }",
  "{ id: 'pyanaya', name: 'Пьяная траектория', cost: 2, reaction: true, manual: true, target: true, reflectLast: true, freeAction: true, desc: 'не расходует действие; при смертельном уроне срабатывает само и отменяет его, а в свой ход можно применить вручную: выбирает, чей последний урон вернуть, восстанавливает столько же здоровья и направляет этот урон двум другим игрокам, кроме автора', ops: [{ t: 'reflectLast' }] }",
  'пьяная траектория');

crep("{ id: 'parirovanie', name: 'Парирование рапирой', cost: 1, reaction: true, manual: true, freeAction: true, undoLastReturn: true, desc: 'не расходует действие; при смертельном уроне срабатывает само и возвращает удар нападающему, а в свой ход можно применить вручную: отменяет последний полученный урон и возвращает его автору', ops: [{ t: 'undoLastReturn' }] }",
  "{ id: 'parirovanie', name: 'Парирование рапирой', cost: 1, reaction: true, manual: true, target: true, freeAction: true, undoLastReturn: true, desc: 'не расходует действие; при смертельном уроне срабатывает само и возвращает удар нападающему, а в свой ход можно применить вручную: выбирает игрока, который наносил вам урон, возвращает его последний урон этому игроку и восстанавливает столько же здоровья', ops: [{ t: 'undoLastReturn' }] }",
  'парирование');
fs.writeFileSync(cp, c, 'utf8');
console.log('правок карт: ' + n);

/* ================= 2. Английские описания реакций ================= */
const ep = 'game-lab/i18n/en-cards.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');
const oldPyan = "    pyanaya: 'redirects incoming directed damage to the attacker’s neighbor.',";
const newPyan = "    pyanaya: 'when taking lethal damage, cancels it; on your turn you can use it manually: choose whose last damage to you is returned — restore that much health and direct the same damage to two other players except the author.',";
if (!e.includes(oldPyan)) throw new Error('не найдено описание pyanaya');
e = e.replace(oldPyan, newPyan);
const oldPar = "    parirovanie: 'completely cancels an incoming hit and returns all damage to the attacker.',";
const newPar = "    parirovanie: 'when taking lethal damage, cancels it and returns the damage to the attacker; on your turn you can use it manually: choose a player who damaged you, return their last damage to them and restore the same amount of health.',";
if (!e.includes(oldPar)) throw new Error('не найдено описание parirovanie');
e = e.replace(oldPar, newPar);
fs.writeFileSync(ep, e, 'utf8');
console.log('ok: английские описания реакций');

/* ================= 3. Интерфейс: только авторы урона ================= */
const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');
let an = 0;
function arep(old, neu, label) {
  if (!a.includes(old)) throw new Error('НЕ НАЙДЕНО (интерфейс): ' + label);
  a = a.replace(old, neu);
  an++;
  console.log('ok интерфейс: ' + label);
}

arep(`    if (needsTargetCard(ab)) {
      var targets = E.playerTargets(state, p).filter(function (t) {
        if (p.noTargetIdx !== null && p.noTargetIdx !== undefined && t.index === p.noTargetIdx) return false;
        if (ab.reflectLast && p.lastAttacker !== null && p.lastAttacker !== undefined && t.index === p.lastAttacker) return false;
        return true;
      }).map(function (t) {
        return { label: t.label + ', ' + state.players[t.index].hp + ' здоровья', run: function () { doApply('ability', { ability: index, target: t.index }); } };
      });
      if (!targets.length) { say('Цели нет.'); renderActions(); return; }
      menu(targets, 'По кому?');
      return;
    }`,
  `    if (needsTargetCard(ab)) {
      var hitsMode = !!(ab.undoLastReturn || ab.reflectLast);
      var targets = E.playerTargets(state, p).filter(function (t) {
        if (p.noTargetIdx !== null && p.noTargetIdx !== undefined && t.index === p.noTargetIdx) return false;
        if (hitsMode) return !!(p.lastHitBy && p.lastHitBy[t.index] > 0);
        return true;
      }).map(function (t) {
        var extra = hitsMode ? ', последний урон ' + p.lastHitBy[t.index] : '';
        return { label: t.label + ', ' + state.players[t.index].hp + ' здоровья' + extra, run: function () { doApply('ability', { ability: index, target: t.index }); } };
      });
      if (!targets.length) { say(hitsMode ? 'Нет игроков, которые наносили вам урон.' : 'Цели нет.'); renderActions(); return; }
      menu(targets, 'По кому?');
      return;
    }`,
  'выбор автора урона');

fs.writeFileSync(ap, a, 'utf8');
console.log('правок интерфейса: ' + an);

/* ================= 4. Английские правила сообщений ================= */
const tp = 'game-lab/i18n/en-engine.js';
let t = fs.readFileSync(tp, 'utf8').replace(/\r\n/g, '\n');
const addRules = [
  `    [/^Этот игрок не наносил вам урона или уже выбыл\\.$/, 'This player has not damaged you or has already been eliminated.'],`,
  `    [/^Парирование: урон (\\d+) возвращается (.+)\\.$/, 'Parry: $1 damage returns to $2.'],`
];
let add = '';
for (const line of addRules) {
  const key = line.split('/^')[1].split('/,')[0];
  if (t.includes(key)) { console.log('уже есть: ' + key); continue; }
  add += line + '\n';
}
if (add) {
  const anchor = `  rules: [`;
  t = t.replace(anchor, anchor + '\n' + add);
  fs.writeFileSync(tp, t, 'utf8');
  console.log('правила EN добавлены');
}

/* ================= 5. Английские строки интерфейса ================= */
const up = 'game-lab/i18n/en-ui.js';
let u = fs.readFileSync(up, 'utf8').replace(/\r\n/g, '\n');
const additions = {
  ', последний урон ': ', last damage ',
  'Нет игроков, которые наносили вам урон.': 'No players have damaged you.'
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
  console.log('переводы интерфейса добавлены');
}
