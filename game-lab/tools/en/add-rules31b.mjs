import fs from 'node:fs';

const p = 'game-lab/i18n/en-engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

if (!s.includes('damage is reduced by 2 until the end of the turn')) {
  const anchor = `  rules: [`;
  s = s.replace(anchor, `  rules: [
    [/^(.+) обязан ударить (.+) обычной атакой: урон снижен на 2 до конца хода, а во время удара он получит (\\d+) урона\\.$/, '$1 must strike $2 with a basic attack: damage is reduced by 2 until the end of the turn, and during the strike they will take $3 damage.'],`);
  fs.writeFileSync(p, s, 'utf8');
  console.log('правило добавлено');
} else {
  console.log('уже есть');
}
