import fs from 'node:fs';

const p = 'game-lab/tools/experiment-grigori.mjs';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const oldHead = `function runVariant(text, takeFirst) {
  fs.writeFileSync('game-lab/arena/engine-tmp.js', text, 'utf8');
  const E = require('../arena/engine-tmp.js');`;

const newHead = `let fileNo = 0;
function runVariant(text, takeFirst) {
  fileNo++;
  const fileName = 'engine-tmp-' + fileNo + '.js';
  fs.writeFileSync('game-lab/arena/' + fileName, text, 'utf8');
  const E = require('../arena/' + fileName);`;

if (!s.includes(oldHead)) throw new Error('не найдено начало функции');
s = s.replace(oldHead, newHead);

const oldTail = "fs.unlinkSync('game-lab/arena/engine-tmp.js');";
const newTail = `for (let i = 1; i <= fileNo; i++) {
  try { fs.unlinkSync('game-lab/arena/engine-tmp-' + i + '.js'); } catch (e) { /* нет файла */ }
}`;

if (!s.includes(oldTail)) throw new Error('не найдено удаление файла');
s = s.replace(oldTail, newTail);

fs.writeFileSync(p, s, 'utf8');
console.log('скрипт исправлен: отдельный файл на каждый вариант');
