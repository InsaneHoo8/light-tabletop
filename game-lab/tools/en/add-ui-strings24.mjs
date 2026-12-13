import fs from 'node:fs';

/* Английские переводы новых сообщений ловушки */
const ep = 'game-lab/i18n/en-engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');

if (!e.includes('cannot deal damage to')) {
  const anchor = `  rules: [`;
  const rules =
    `  rules: [
    [/^(.+) не может наносить урон (.+)\\.$/, '$1 cannot deal damage to $2.'],
    [/^Гравитационная ловушка: наносить урон (.+) нельзя\\.$/, 'Gravity trap: you cannot deal damage to $1.'],
    [/^Гравитационная ловушка: это заденет (.+), а наносить ему урон нельзя\\.$/, 'Gravity trap: that would hit $1, and dealing damage to them is banned.'],
    [/^Гравитационная ловушка: бить некого, других соседей нет\\.$/, 'Gravity trap: no one left to hit, no other neighbors.'],
`;
  e = e.replace(anchor, rules);
  fs.writeFileSync(ep, e, 'utf8');
  console.log('правила добавлены');
} else {
  console.log('уже есть');
}

/* Строки интерфейса */
const up = 'game-lab/i18n/en-ui.js';
let u = fs.readFileSync(up, 'utf8').replace(/\r\n/g, '\n');

const additions = {
  'Гравитационная ловушка: бить некого, других соседей нет.': 'Gravity trap: no one left to hit, no other neighbors.'
};

const lastBrace = u.lastIndexOf('};');
let extra = '';
for (const [ru, en] of Object.entries(additions)) {
  if (u.includes("'" + ru + "'")) continue;
  extra += "  '" + ru + "': '" + en + "',\n";
}
if (extra) {
  let head = u.slice(0, lastBrace);
  if (!head.trimEnd().endsWith(',')) head = head.trimEnd() + ',\n';
  u = head + extra + u.slice(lastBrace);
  fs.writeFileSync(up, u, 'utf8');
  console.log('ui: добавлено ' + (extra.match(/\n/g) || []).length);
}
