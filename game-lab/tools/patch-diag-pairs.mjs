import fs from 'node:fs';

const p = 'game-lab/tools/diag-duel-weak.mjs';
let s = fs.readFileSync(p, 'utf8');

const old = "  ['grog', 'zhulien']\n];";
const neu = "  ['grog', 'zhulien'],\n  ['borya', 'zhulien'],\n  ['lyusya', 'zhulien'],\n  ['heil', 'zhulien'],\n  ['omnis', 'zhulien'],\n  ['hrom', 'zhulien'],\n  ['etkora', 'zhulien']\n];";

if (!s.includes(old)) throw new Error('не найден список пар');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('пары добавлены');
