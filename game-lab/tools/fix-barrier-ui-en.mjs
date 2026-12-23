import fs from 'node:fs';

const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');
if (!a.includes('хмельной барьер:')) {
  const old = `    if (q.shield > 0) list.push('щит ' + q.shield + ' из ' + q.shieldCap);`;
  const neu = old + `\n    if (q.retal > 0) list.push('хмельной барьер: направленная атака по вам наносит атакующему ' + q.retal + ' урона');`;
  if (!a.includes(old)) throw new Error('не найдена строка щита в buffLines');
  a = a.replace(old, neu);
  fs.writeFileSync(ap, a, 'utf8');
  console.log('app: строка хмельного барьера');
}

const up = 'game-lab/i18n/en-ui.js';
let u = fs.readFileSync(up, 'utf8').replace(/\r\n/g, '\n');
const ui = {
  'хмельной барьер: направленная атака по вам наносит атакующему ': 'drunken barrier: a directed attack against you deals ',
  ' урона': ' damage to the attacker'
};
let extra = '';
for (const [ru, val] of Object.entries(ui)) {
  if (u.includes("'" + ru + "'")) continue;
  extra += "  '" + ru + "': '" + val.replace(/'/g, "\\'") + "',\n";
}
if (extra) {
  const lb = u.lastIndexOf('};');
  let head = u.slice(0, lb);
  if (!head.trimEnd().endsWith(',')) head = head.trimEnd() + ',\n';
  u = head + extra + u.slice(lb);
  fs.writeFileSync(up, u, 'utf8');
  console.log('EN UI ключи барьера добавлены');
}

const tp = 'game-lab/i18n/en-engine.js';
let t = fs.readFileSync(tp, 'utf8').replace(/\r\n/g, '\n');
if (!t.includes('Drunken Barrier triggers')) {
  const anchor = `  rules: [`;
  t = t.replace(anchor, anchor + `\n    [/^Хмельный барьер срабатывает\\.$/, 'Drunken Barrier triggers.'],`);
  fs.writeFileSync(tp, t, 'utf8');
  console.log('EN правило барьера добавлено');
}
