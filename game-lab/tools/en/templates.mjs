/* Собирает уникальные шаблоны сообщений движка, которые ещё не переведены.
   Помогает писать правила перевода: чиса обезличиваются.

   node game-lab/tools/en/templates.mjs
*/

import fs from 'node:fs';
import vm from 'node:vm';

const code = fs.readFileSync('game-lab/web/bundle-en.js', 'utf8');
const sandbox = { window: {}, console };
vm.createContext(sandbox);
vm.runInContext(code, sandbox);

const Engine = sandbox.window.Engine;
const Data = sandbox.window.GameData;

const cyrillic = /[А-Яа-яЁё]/;

/* имена персонажей, карт и артефактов заменяем на метки */
const names = new Set();
for (const c of Data.CHARACTERS) { names.add(c.name); names.add(c.full); }
for (const c of Data.CHARACTERS) for (const a of c.abilities) names.add(a.name);
for (const a of Data.ARTIFACTS) names.add(a.name);
const sortedNames = [...names].sort((a, b) => b.length - a.length);

function normalize(text) {
  let out = text;
  for (const n of sortedNames) out = out.split(n).join('<ИМЯ>');
  out = out.replace(/\d+/g, '<Ч>');
  return out;
}

const templates = new Map();

for (let g = 0; g < 25; g++) {
  const ids = Data.CHARACTERS.map((c) => c.id);
  const lineup = [ids[g % 12], ids[(g + 1) % 12], ids[(g + 2) % 12], ids[(g + 3) % 12]];
  const s = Engine.newGame({ count: 4, seed: 800000 + g, chars: lineup, fairBots: true });
  Engine.runBotsPick(s, -1);

  let guard = 0;
  while (!Engine.isOver(s) && guard++ < 300) {
    const mv = Engine.botMove(s, 0.2);
    if (!mv) break;
    const res = Engine.apply(s, mv.action, mv.picks);
    if (!res || !res.ok) break;

    const text = String(res.text || '');
    if (!cyrillic.test(text)) continue;

    /* режем на отдельные предложения, чтобы шаблоны были мельче */
    for (const part of text.split(/(?<=\.)\s+/)) {
      if (!cyrillic.test(part)) continue;
      const key = normalize(part);
      templates.set(key, (templates.get(key) || 0) + 1);
    }
  }
}

const rows = [...templates.entries()].sort((a, b) => b[1] - a[1]);
console.log('уникальных шаблонов: ' + rows.length + '\n');
for (const [tpl, count] of rows) console.log(String(count).padStart(4) + '  ' + tpl);
