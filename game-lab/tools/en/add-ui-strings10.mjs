import fs from 'node:fs';

const p = 'game-lab/i18n/en-ui.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const key = ' — урон ';
const value = ' — damage ';

if (s.includes("'" + key + "'")) {
  console.log('уже есть');
} else {
  const lastBrace = s.lastIndexOf('};');
  if (lastBrace < 0) throw new Error('не найден конец словаря');
  let head = s.slice(0, lastBrace);
  if (!head.trimEnd().endsWith(',')) head = head.trimEnd() + ',\n';
  s = head + "  '" + key + "': '" + value + "',\n" + s.slice(lastBrace);
  fs.writeFileSync(p, s, 'utf8');
  console.log('перевод добавлен');
}

/* правила перевода сообщения о бонусе */
const ep = 'game-lab/i18n/en-engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');

const anchor = `    [/^(.+): артефактов (\\d+) из нужных (\\d+), урона нет\\.$/, '$1: has $2 of the $3 artifacts required, no damage.'],`;
const extra = `    [/^(.+): артефактов (\\d+), урон (\\d+)\\.$/, '$1: $2 artifacts, damage $3.'],\n`;

if (e.includes(anchor) && !e.includes('artifacts, damage')) {
  e = e.replace(anchor, extra + anchor);
  fs.writeFileSync(ep, e, 'utf8');
  console.log('правило сообщения добавлено');
} else if (!e.includes(anchor)) {
  console.log('старое правило не найдено');
}
