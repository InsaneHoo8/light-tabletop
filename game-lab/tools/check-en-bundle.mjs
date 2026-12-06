/* Проверка собранной английской игры: играем партии через bundle-en.js
   и ищем кириллицу в текстах, которые увидит игрок.

   node game-lab/tools/check-en-bundle.mjs [партий]
*/

import fs from 'node:fs';
import vm from 'node:vm';

const games = Number(process.argv[2] || 20);

const code = fs.readFileSync('game-lab/web/bundle-en.js', 'utf8');

const sandbox = { window: {}, console };
vm.createContext(sandbox);
vm.runInContext(code, sandbox);

const Engine = sandbox.window.Engine;
const Data = sandbox.window.GameData;

if (!Engine || !Data) {
  console.error('бандл не отдал Engine или GameData');
  process.exit(1);
}

const cyrillic = /[А-Яа-яЁё]/;
const problems = new Set();
let messages = 0;

for (let g = 0; g < games; g++) {
  const ids = Data.CHARACTERS.map(function (c) { return c.id; });
  const lineup = [ids[g % 12], ids[(g + 1) % 12], ids[(g + 2) % 12], ids[(g + 3) % 12]];

  const s = Engine.newGame({ count: 4, seed: 700000 + g, chars: lineup, fairBots: true });
  Engine.runBotsPick(s, -1);

  let guard = 0;
  while (!Engine.isOver(s) && guard++ < 400) {
    const mv = Engine.botMove(s, 0.2);
    if (!mv) break;
    const res = Engine.apply(s, mv.action, mv.picks);
    if (!res || !res.ok) break;

    messages++;
    const text = String(res.text || '');
    if (cyrillic.test(text)) problems.add(text.slice(0, 140));
  }

  const status = String(Engine.statusText(s) || '');
  if (cyrillic.test(status)) problems.add('СТАТУС: ' + status.slice(0, 140));
}

console.log('партий: ' + games + ', сообщений: ' + messages + ', не переведено: ' + problems.size);
[...problems].slice(0, 20).forEach(function (p) { console.log('  ' + p); });

process.exitCode = problems.size ? 1 : 0;
