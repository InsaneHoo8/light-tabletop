import fs from 'node:fs';

/* 1. Движок: в журнале к способности и артефакту добавляем цель */
const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function rep(old, neu, label) {
  if (!e.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  e = e.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

rep(`    events.push(p.name + ' применяет «' + ab.name + '»' + (ab.modes && !byTarget ? ' — ' + def.label : '') + '.');`,
  `    events.push(p.name + ' применяет «' + ab.name + '»' +
      (picks.target !== undefined && picks.target !== null ? ' на ' + s.players[picks.target].acc : '') +
      (ab.modes && !byTarget ? ' — ' + def.label : '') + '.');`,
  'способность: цель в журнале');

rep(`    events.push(p.name + ' применяет ' + art.name + '.');`,
  `    events.push(p.name + ' применяет ' + art.name +
      (needTA && picks.target !== undefined && picks.target !== null ? ' на ' + s.players[picks.target].acc : '') + '.');`,
  'артефакт: цель в журнале');

fs.writeFileSync(ep, e, 'utf8');
console.log('правок движка: ' + n);

/* 2. Английские правила перевода новых сообщений */
const tp = 'game-lab/i18n/en-engine.js';
let t = fs.readFileSync(tp, 'utf8').replace(/\r\n/g, '\n');
const additions = [
  `    [/^(.+) применяет «(.+)» на (.+) — (.+)\\.$/, '$1 uses "$2" on $3 — $4.'],`,
  `    [/^(.+) применяет «(.+)» на (.+)\\.$/, '$1 uses "$2" on $3.'],`,
  `    [/^(.+) применяет (.+) на (.+)\\.$/, '$1 uses $2 on $3.'],`
];
let add = '';
for (const line of additions) {
  const key = line.split('/^')[1].split('/,')[0];
  if (t.includes(key)) { console.log('уже есть: ' + key); continue; }
  add += line + '\n';
}
if (add) {
  const anchor = `  rules: [`;
  if (!t.includes(anchor)) throw new Error('нет списка правил');
  t = t.replace(anchor, anchor + '\n' + add);
  fs.writeFileSync(tp, t, 'utf8');
  console.log('переводы добавлены');
}
