import fs from 'node:fs';

/* Английские строки для новых сообщений */
const up = 'game-lab/i18n/en-ui.js';
let u = fs.readFileSync(up, 'utf8').replace(/\r\n/g, '\n');

const additions = {
  'Ударить ': 'Strike ',
  ', затем получите ': ', then take ',
  'Рёв: только удар по обидчику.': 'Roar: only a strike on the bully.'
};

const lastBrace = u.lastIndexOf('};');
if (lastBrace < 0) throw new Error('не найден конец словаря');

let extra = '';
for (const [ru, en] of Object.entries(additions)) {
  if (u.includes("'" + ru + "'")) { console.log('уже есть: ' + ru); continue; }
  extra += "  '" + ru + "': '" + en + "',\n";
}

if (extra) {
  let head = u.slice(0, lastBrace);
  if (!head.trimEnd().endsWith(',')) head = head.trimEnd() + ',\n';
  u = head + extra + u.slice(lastBrace);
  fs.writeFileSync(up, u, 'utf8');
  console.log('ui: добавлено ' + (extra.match(/\n/g) || []).length);
}

/* Правило для сообщения движка */
const ep = 'game-lab/i18n/en-engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');

if (!e.includes('Under the roar you can only strike')) {
  const anchor = `  rules: [`;
  e = e.replace(anchor, `  rules: [
    [/^Под рёвом можно только ударить (.+)\\.$/, 'Under the roar you can only strike $1.'],
    [/^Рёв снят: дотянуться до обидчика нельзя\\.$/, 'Roar lifted: the bully is out of reach.'],
`);
  fs.writeFileSync(ep, e, 'utf8');
  console.log('engine: правила добавлены');
}
