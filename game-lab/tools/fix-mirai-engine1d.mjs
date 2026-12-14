import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* 1. Метки снимаются в конце следующего хода владельца */
if (!s.includes('метки живут до конца следующего хода того, кто их поставил')) {
  rep(`  resetTurnStart(s.players[s.turn]);`,
    `  /* метки живут до конца следующего хода того, кто их поставил */
  for (var mi2 = 0; mi2 < s.players.length; mi2++) {
    var mq = s.players[mi2];
    if (mq.markOwner === p.idx) {
      if (mq.markDelay > 0) mq.markDelay--;
      else { mq.marked = 0; mq.markOwner = null; }
    }
    if (mq.auditOwner === p.idx) {
      if (mq.auditDelay > 0) mq.auditDelay--;
      else { mq.auditBonus = 0; mq.auditOwner = null; }
    }
  }

  resetTurnStart(s.players[s.turn]);`,
    'метки до следующего хода владельца');
}

/* 2. Убираем старый сброс метки при конце хода цели */
const oldClear = `  p.marked = 0;\n`;
if (s.includes(oldClear)) {
  s = s.replace(oldClear, '');
  n++;
  console.log('ok: старый сброс метки убран');
}

/* 3. Способности без траты действия */
rep(`    var usedAt = p.abilities.indexOf(ab);
    if (usedAt >= 0) {
      p.abilities.splice(usedAt, 1);
      pileAfterUse(s, p, ab);
    }
  } else if (actionId === 'useArtifact') {`,
  `    var usedAt = p.abilities.indexOf(ab);
    if (usedAt >= 0) {
      p.abilities.splice(usedAt, 1);
      pileAfterUse(s, p, ab);
    }

    if (ab.freeAction) freeAction = true;
  } else if (actionId === 'useArtifact') {`,
  'способность без траты действия');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
