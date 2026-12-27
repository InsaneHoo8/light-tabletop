import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const cardsPath = 'game-lab/arena/cards.js';
const original = fs.readFileSync(cardsPath);
const oldOps = "{ id: 'razryv', name: 'Разрыв реальности', cost: 4, desc: 'наносит 4 урона всем противникам и даёт дополнительное действие', ops: [{ t: 'dmg', who: 'others', n: 4 }, { t: 'extraAction' }] }";

function patchSelfDamage(amount) {
  const newOps = "{ id: 'razryv', name: 'Разрыв реальности', cost: 4, desc: 'наносит 4 урона всем противникам и даёт дополнительное действие', ops: [{ t: 'dmg', who: 'others', n: 4 }, { t: 'dmg', who: 'self', n: " + amount + " }, { t: 'extraAction' }] }";
  let text = original.toString('utf8');
  if (!text.includes(oldOps)) throw new Error('не найдена строка Разрыва');
  text = text.replace(oldOps, newOps);
  fs.writeFileSync(cardsPath, text, 'utf8');
}

function runBatch(mode, selfDmg) {
  const env = Object.assign({}, process.env, {
    GAMES: '100',
    RAZRYV_SELF: '1',
    RAZRYV_SELF_DMG: String(selfDmg)
  });
  delete env.LOG_SEED;
  if (mode === 'noCounters') env.NO_COUNTERS = '1';
  else delete env.NO_COUNTERS;
  return execFileSync(process.execPath, ['game-lab/tools/batch-mage-counter-30.mjs'], {
    encoding: 'utf8', env, maxBuffer: 20 * 1024 * 1024
  });
}

try {
  for (const dmg of [2, 3]) {
    patchSelfDamage(dmg);
    console.log('ВРЕМЕННО: самоурон Разрыва = ' + dmg + '; Маг — max энергия 8');
    for (const mode of ['counters', 'noCounters']) {
      const out = runBatch(mode, dmg);
      const lines = out.split(/\r?\n/);
      console.log('\n=== самоурон ' + dmg + ', режим: ' + (mode === 'counters' ? 'жёсткий контрплей' : 'без прицельного контрплея') + ' ===');
      console.log(lines.filter(l => /^Партий:/.test(l) || /^Победы:/.test(l) || /^Побед Мага:/.test(l) || /^Партий с Разрывом:/.test(l) || /^Партий с 7 всем:/.test(l) || /^Партий с 7 всем и затем/.test(l) || /^Средняя длина:/.test(l) || /^Средние обмены/.test(l)).join('\n'));
    }
  }
} finally {
  fs.writeFileSync(cardsPath, original);
  console.log('\nВРЕМЕННЫЕ ИЗМЕНЕНИЯ ОТМЕНЕНЫ: cards.js восстановлен');
}
