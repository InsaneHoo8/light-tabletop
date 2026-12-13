import fs from 'node:fs';

const p = 'game-lab/i18n/en-ui.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const additions = {
  'получаемый урон уменьшен на ': 'incoming damage reduced by ',
  ', получит ': ', will take ',
  ' за удар': ' for the strike'
};

const lastBrace = s.lastIndexOf('};');
if (lastBrace < 0) throw new Error('не найден конец словаря');

let extra = '';
for (const [ru, en] of Object.entries(additions)) {
  if (s.includes("'" + ru + "'")) { console.log('уже есть: ' + ru); continue; }
  extra += "  '" + ru + "': '" + en + "',\n";
}

if (extra) {
  let head = s.slice(0, lastBrace);
  if (!head.trimEnd().endsWith(',')) head = head.trimEnd() + ',\n';
  s = head + extra + s.slice(lastBrace);
  fs.writeFileSync(p, s, 'utf8');
  console.log('добавлено переводов: ' + (extra.match(/\n/g) || []).length);
}

/* правила для новых сообщений движка */
const ep = 'game-lab/i18n/en-engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');

if (!e.includes('will take')) {
  const anchor = `  rules: [`;
  const rules =
    `  rules: [
    [/^(.+) обязан ударить (.+) и получит (\\d+) урона во время удара\\.$/, '$1 must strike $2 and will take $3 damage during the strike.'],
    [/^Рёв: (.+) получает (\\d+) урона за удар\\.$/, 'Roar: $1 takes $2 damage for the strike.'],
    [/^Снижение урона от щита закончилось\\.$/, 'Shield damage reduction has ended.'],
`;
  e = e.replace(anchor, rules);
  fs.writeFileSync(ep, e, 'utf8');
  console.log('правила движка добавлены');
}
