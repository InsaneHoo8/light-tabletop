import fs from 'node:fs';

const p = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const additions = [
  `    [/^(.+) обязан атаковать ([^,.]+)\\.$/, '$1 must attack $2.'],`,
  `    [/^Щит (.+) срезан на (\\d+)\\.$/, 'Shield of $1 is cut by $2.'],`
];

let add = '';
for (const line of additions) {
  const key = line.split('/^')[1].split('/,')[0];
  if (s.includes(key)) { console.log('уже есть: ' + key); continue; }
  add += line + '\n';
}

if (add) {
  const anchor = `  rules: [`;
  if (!s.includes(anchor)) throw new Error('нет списка правил');
  s = s.replace(anchor, anchor + '\n' + add);
  fs.writeFileSync(p, s, 'utf8');
  console.log('правила добавлены');
}
