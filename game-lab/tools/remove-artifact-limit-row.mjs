import fs from 'node:fs';

const p = 'game-lab/tools/gen-web-pages.mjs';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

rep(`['Abilities in hand', c.handLimit], ['Shield cap', c.shieldCap], ['Artifact limit', c.artifactLimit === 999 ? '—' : c.artifactLimit]]`,
  `['Abilities in hand', c.handLimit], ['Shield cap', c.shieldCap]]`,
  'английская таблица без лимита артефактов');

rep(`['Способностей в руке', c.handLimit], ['Предел щита', c.shieldCap], ['Лимит артефактов', c.artifactLimit === 999 ? '—' : c.artifactLimit]];`,
  `['Способностей в руке', c.handLimit], ['Предел щита', c.shieldCap]];`,
  'русская таблица без лимита артефактов');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
