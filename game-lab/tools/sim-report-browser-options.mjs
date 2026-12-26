import fs from 'node:fs';

const p = 'game-lab/tools/sim-report.mjs';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

rep(`const EXPERIMENT = process.argv[5] || '';`,
  `const EXPERIMENT = process.argv[5] || '';
const BOT_NOISE = process.env.BOT_NOISE !== undefined ? Number(process.env.BOT_NOISE) : 1;
const FAIR_BOTS = process.env.FAIR_BOTS === '1';`,
  'настройки шума и fairBots');

rep(`  const s = E.newGame({ count: COUNT, seed: 800000 + i, aggression: process.env.AGGRO === '1' ? 1 : 0, caution: process.env.CAUTION === '1' ? 1 : 0, mixed: process.env.MIXED === '1', styles: process.env.STYLES`,
  `  const s = E.newGame({ count: COUNT, seed: 800000 + i, fairBots: FAIR_BOTS, aggression: process.env.AGGRO === '1' ? 1 : 0, caution: process.env.CAUTION === '1' ? 1 : 0, mixed: process.env.MIXED === '1', styles: process.env.STYLES`,
  'fairBots в newGame');

rep(`    const mv = E.botMove(s, 1);`,
  `    const mv = E.botMove(s, BOT_NOISE);`,
  'шум ботов');

rep(`    lines.push(\`Побед первого места по порядку посадки: \${firstWin} из \${firstPlays} (\${pct(firstWin, firstPlays)}%).\`);`,
  `    lines.push(\`Побед первого места по порядку посадки: \${firstWin} из \${firstPlays} (\${pct(firstWin, firstPlays)}%).\`);
    if (process.env.BOT_NOISE !== undefined || process.env.FAIR_BOTS === '1') {
      lines.push(\`Настройки ботов: стили \${(process.env.STYLES || 'random')}, шум \${BOT_NOISE}, fairBots \${FAIR_BOTS ? 'вкл' : 'выкл'}.\`);
    }`,
  'строка настроек в отчёте');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
