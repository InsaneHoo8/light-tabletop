import fs from 'node:fs';

const p = 'game-lab/arena/cards.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const oldStart = s.indexOf("ab('shantazh'");
if (oldStart < 0) throw new Error('не найдена способность шантажа');
const oldEnd = s.indexOf(']),', oldStart);
const lineEnd = s.indexOf('\n', oldEnd);

const newDef = `ab('shantazh', 'Корпоративный шантаж', 4, 'цель выбирает: отдать ресурсы или получить шесть урона', [
      { label: 'цель отдаёт ресурсы', cost: 4, target: true, ops: [{ t: 'mental', who: 'target', n: -3 }, { t: 'stealArtifact', who: 'target', n: 1 }, { t: 'dmg', who: 'target', n: 2 }] },
      { label: 'цель получает шесть урона', cost: 4, target: true, ops: [{ t: 'dmg', who: 'target', n: 6 }] }
    ], { target: true, byTarget: true })`;

const oldText = s.slice(oldStart, lineEnd);
if (!oldText.includes('shantazh')) throw new Error('не удалось выделить определение');

s = s.slice(0, oldStart) + newDef + s.slice(lineEnd);
fs.writeFileSync(p, s, 'utf8');
console.log('карта: шантаж теперь с выбором цели');
