import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const cardsPath = 'game-lab/arena/cards.js';
const original = fs.readFileSync(cardsPath);
let patched = original.toString('utf8');
const lines = patched.split('\n');
let changed = false;
for (let i = 0; i < lines.length; i++) {
  if (!lines[i].includes("id: 'mag'")) continue;
  for (let j = i + 1; j < Math.min(lines.length, i + 5); j++) {
    if (lines[j].includes('mana: 8')) {
      lines[j] = lines[j].replace('mana: 8', 'mana: 7');
      changed = true;
      break;
    }
  }
  if (changed) break;
}
if (!changed) throw new Error('не найдена строка Мага с mana: 8');
fs.writeFileSync(cardsPath, lines.join('\n'), 'utf8');
console.log('ВРЕМЕННО: Магу выставлено 7 максимальной энергии');

function runBatch(mode) {
  const env = Object.assign({}, process.env, { GAMES: '30' });
  delete env.LOG_SEED;
  if (mode === 'noCounters') env.NO_COUNTERS = '1';
  else delete env.NO_COUNTERS;
  return execFileSync(process.execPath, ['game-lab/tools/batch-mage-counter-30.mjs'], {
    encoding: 'utf8',
    env,
    maxBuffer: 20 * 1024 * 1024
  });
}

try {
  for (const mode of ['counters', 'noCounters']) {
    const out = runBatch(mode);
    const linesOut = out.split(/\r?\n/);
    console.log('\n=== РЕЖИМ: ' + (mode === 'counters' ? 'жёсткий контрплей' : 'без прицельного контрплея') + ' ===');
    console.log(linesOut.filter(l => /^Партий:/m.test(l) || /^Победы:/.test(l) || /^Побед Мага:/.test(l) || /^Партий с Разрывом:/.test(l) || /^Партий с 7 всем:/.test(l) || /^Партий с 7 всем и затем/.test(l) || /^Средняя длина:/.test(l) || /^Средние обмены/.test(l)).join('\n'));
  }
} finally {
  fs.writeFileSync(cardsPath, original);
  console.log('\nВРЕМЕННОЕ ИЗМЕНЕНИЕ ОТМЕНЕНО: cards.js восстановлен');
}
