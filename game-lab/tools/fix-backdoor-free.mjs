import fs from 'node:fs';

const p = 'game-lab/arena/cards.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const line = s.split('\n').find(function (l) { return l.indexOf("art('bekdor'") >= 0; });
if (!line) throw new Error('не найден бэкдор');
console.log('было: ' + line.trim());

let updated = line.replace("'возвращает две способности из сброса в руку'", "'возвращает две способности из сброса в руку, не тратит ход'");
if (updated === line) throw new Error('не удалось обновить описание');

if (updated.indexOf('{ freeAction: true }') < 0) {
  updated = updated.replace(/\),\]?$/, ', { freeAction: true })]');
}

s = s.replace(line, updated);
fs.writeFileSync(p, s, 'utf8');
console.log('стало: ' + updated.trim());
