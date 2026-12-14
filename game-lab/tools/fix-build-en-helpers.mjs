import fs from 'node:fs';

const p = 'game-lab/tools/build-en.mjs';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `appEn = appEn.replace(/\\/\\* DIGITS_START \\*\\/[\\s\\S]*?\\/\\* DIGITS_END \\*\\//,
  'function digits(text) { return text; }');`;

const neu = `appEn = appEn.replace(/\\/\\* DIGITS_START \\*\\/[\\s\\S]*?\\/\\* DIGITS_END \\*\\//,
  'function energyWord(text) { return text; }\\n' +
  '  function damageWord(text) { return text; }\\n' +
  '  function healthWord(text) { return text; }\\n' +
  '  function mentalWord(text) { return text; }\\n' +
  '  function energyAcc(text) { return text; }\\n' +
  '  function mentalAcc(text) { return text; }\\n' +
  '  function digits(text) { return text; }');`;

if (!s.includes(old)) throw new Error('не найден блок замены digits в build-en');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('сборка EN: восстановлены функции склонений');
