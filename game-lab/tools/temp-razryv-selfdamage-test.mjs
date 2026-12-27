import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const cardsPath = 'game-lab/arena/cards.js';
const original = fs.readFileSync(cardsPath);
let text = original.toString('utf8');
const oldOps = "{ id: 'razryv', name: 'Разрыв реальности', cost: 4, desc: 'наносит 4 урона всем противникам и даёт дополнительное действие', ops: [{ t: 'dmg', who: 'others', n: 4 }, { t: 'extraAction' }] }";
const newOps = "{ id: 'razryv', name: 'Разрыв реальности', cost: 4, desc: 'наносит 4 урона всем противникам и даёт дополнительное действие', ops: [{ t: 'dmg', who: 'others', n: 4 }, { t: 'dmg', who: 'self', n: 4 }, { t: 'extraAction' }] }";
if (!text.includes(oldOps)) throw new Error('не найдена строка Разрыва');
text = text.replace(oldOps, newOps);
fs.writeFileSync(cardsPath, text, 'utf8');
console.log('ВРЕМЕННО: Разрыв реальности наносит 4 урона и самому Магу');

function runBatch(mode) {
  const env = Object.assign({}, process.env, { GAMES: '30', RAZRYV_SELF: '1' });
  delete env.LOG_SEED;
  if (mode === 'noCounters') env.NO_COUNTERS = '1';
  else delete env.NO_COUNTERS;
  return execFileSync(process.execPath, ['game-lab/tools/batch-mage-counter-30.mjs'], {
    encoding: 'utf8', env, maxBuffer: 20 * 1024 * 1024
  });
}

try {
  for (const mode of ['counters', 'noCounters']) {
    const out = runBatch(mode);
    const lines = out.split(/\r?\n/);
    console.log('\n=== РЕЖИМ: ' + (mode === 'counters' ? 'жёсткий контрплей' : 'без прицельного контрплея') + ' ===');
    console.log(lines.filter(l => /^Партий:/.test(l) || /^Победы:/.test(l) || /^Побед Мага:/.test(l) || /^Партий с Разрывом:/.test(l) || /^Партий с 7 всем:/.test(l) || /^Партий с 7 всем и затем/.test(l) || /^Средняя длина:/.test(l) || /^Средние обмены/.test(l)).join('\n'));
  }
} finally {
  fs.writeFileSync(cardsPath, original);
  console.log('\nВРЕМЕННОЕ ИЗМЕНЕНИЕ ОТМЕНЕНО: cards.js восстановлен');
}
