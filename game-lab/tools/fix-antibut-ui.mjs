import fs from 'node:fs';

const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function rep(old, neu, label) {
  if (!a.includes(old)) throw new Error('НЕ НАЙДЕНО (интерфейс): ' + label);
  a = a.replace(old, neu);
  n++;
  console.log('ok интерфейс: ' + label);
}

/* 1. Меню выбора баффа после блока пропуска */
rep(`    /* Пьяная траектория: после выбора автора — выбор цели для урона */`,
  `    /* анти-бутерброд: выбор баффа в начале хода */
    if (state.turn === human && state.players[human].antiChoicePending && !step) {
      menu([
        { label: '+2 к урону на этот ход', run: function () { doApply('antiChoice', { choice: 0 }); } },
        { label: '-2 к получаемому урону до следующего хода', run: function () { doApply('antiChoice', { choice: 1 }); } },
        { label: 'Взять 2 артефакта и артефакты дешевле на 2 менталки на этот ход', run: function () { doApply('antiChoice', { choice: 2 }); } }
      ], 'Анти-бутерброд: выберите бафф', true);
      return;
    }

    /* Пьяная траектория: после выбора автора — выбор цели для урона */`,
  'меню анти-бутерброда');

/* 2. Состояния в таблице */
rep(`    if (q.scanOwner !== null && q.scanOwner !== undefined) list.push('аналитический скан (наложил ' + state.players[q.scanOwner].name + ')');
    if (q.scanBonusTarget !== null && q.scanBonusTarget !== undefined) list.push('бонусное действие по цели ' + state.players[q.scanBonusTarget].name);`,
  `    if (q.scanOwner !== null && q.scanOwner !== undefined) list.push('аналитический скан (наложил ' + state.players[q.scanOwner].name + ')');
    if (q.scanBonusTarget !== null && q.scanBonusTarget !== undefined) list.push('бонусное действие по цели ' + state.players[q.scanBonusTarget].name);
    if (q.antiPending) list.push('анти-бутерброд: на следующем ходу можно выбрать бафф');
    if (q.antiChoicePending) list.push('анти-бутерброд: выберите бафф');
    if (q.antiDamage > 0) list.push('анти-бутерброд: урон +' + q.antiDamage + ' в этом ходу');
    if (q.antiArtifacts) list.push('анти-бутерброд: возьмёте 2 артефакта, артефакты дешевле на 2 менталки в этом ходу');`,
  'строки анти-бутерброда');

/* 3. Стоимость артефакта в меню с учётом скидки */
rep(`      var arts = p.hand.map(function (id, i) {
        var art = E.artifactById(id);
        var price = art.world === p.world ? 0 : art.cost;
        return {`,
  `      var arts = p.hand.map(function (id, i) {
        var art = E.artifactById(id);
        var price = art.world === p.world ? 0 : art.cost;
        if (state.freeArtifacts) price = 0;
        if (p.antiArtifacts) price = Math.max(0, price - 2);
        if (p.charId === 'omnis' && price > 0) price = Math.max(0, price - 1);
        if (p.charId === 'hrom' && p.shield > 0 && price > 0) price = Math.max(0, price - 1);
        return {`,
  'скидка на артефакты в меню');

fs.writeFileSync(ap, a, 'utf8');
console.log('правок интерфейса: ' + n);

/* EN UI ключи */
const up = 'game-lab/i18n/en-ui.js';
let u = fs.readFileSync(up, 'utf8').replace(/\r\n/g, '\n');
const uiAdd = {
  'Анти-бутерброд: выберите бафф': 'Anti-sandwich: choose a buff',
  '+2 к урону на этот ход': '+2 damage this turn',
  '-2 к получаемому урону до следующего хода': '-2 incoming damage until your next turn',
  'Взять 2 артефакта и артефакты дешевле на 2 менталки на этот ход': 'Take 2 artifacts and artifacts cost 2 mental less this turn',
  'анти-бутерброд: на следующем ходу можно выбрать бафф': 'anti-sandwich: a buff can be chosen on your next turn',
  'анти-бутерброд: выберите бафф': 'anti-sandwich: choose a buff',
  'анти-бутерброд: урон +': 'anti-sandwich: damage +',
  ' в этом ходу': ' this turn',
  'анти-бутерброд: возьмёте 2 артефакта, артефакты дешевле на 2 менталки в этом ходу': 'anti-sandwich: take 2 artifacts, artifacts cost 2 mental less this turn',
  'Анти-бутерброд: урон +': 'Anti-sandwich: damage +'
};
let extra = '';
for (const [ru, val] of Object.entries(uiAdd)) {
  if (u.includes("'" + ru + "'")) continue;
  extra += "  '" + ru + "': '" + val.replace(/'/g, "\\'") + "',\n";
}
if (extra) {
  const lb = u.lastIndexOf('};');
  let head = u.slice(0, lb);
  if (!head.trimEnd().endsWith(',')) head = head.trimEnd() + ',\n';
  u = head + extra + u.slice(lb);
  fs.writeFileSync(up, u, 'utf8');
  console.log('EN UI ключи добавлены');
}

/* EN engine rules */
const tp = 'game-lab/i18n/en-engine.js';
let t = fs.readFileSync(tp, 'utf8').replace(/\r\n/g, '\n');
const rules = [
  `    [/^(.+): анти-бутерброд — на следующем ходу можно выбрать бафф\\.$/, '$1: anti-sandwich — a buff can be chosen on their next turn.'],`,
  `    [/^(.+) выбирает анти-бутерброд: \\+2 к урону на этот ход\\.$/, '$1 chooses anti-sandwich: +2 damage this turn.'],`,
  `    [/^(.+) выбирает анти-бутерброд: получаемый урон меньше на 2 до следующего хода\\.$/, '$1 chooses anti-sandwich: incoming damage reduced by 2 until their next turn.'],`,
  `    [/^(.+) выбирает анти-бутерброд: возьмёт 2 артефакта, артефакты дешевле на 2 менталки на этот ход\\.$/, '$1 chooses anti-sandwich: takes 2 artifacts, artifacts cost 2 mental less this turn.'],`
];
let addRules = '';
for (const line of rules) {
  const key = line.split('/^')[1].split('/,')[0];
  if (t.includes(key)) continue;
  addRules += line + '\n';
}
if (addRules) {
  const anchor = `  rules: [`;
  t = t.replace(anchor, anchor + '\n' + addRules);
  fs.writeFileSync(tp, t, 'utf8');
  console.log('EN правила добавлены');
}
