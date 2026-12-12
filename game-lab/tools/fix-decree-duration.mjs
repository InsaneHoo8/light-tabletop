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

/* 1. запоминаем, чей это запрет */
rep(`        s.forbidAbilityMin = op.abilityMin || 0;
        s.forbidArtifactMin = op.artifactMin || 0;`,
  `        s.forbidAbilityMin = op.abilityMin || 0;
        s.forbidArtifactMin = op.artifactMin || 0;
        s.forbidOwner = actor.idx;`,
  'владелец запрета');

rep(`        s.forbidExpensive = op.n;`, `        s.forbidExpensive = op.n;
        s.forbidOwner = actor.idx;`, 'владелец дорогого запрета');

/* 2. не сбрасываем сразу: запрет живёт до следующего хода автора */
rep(`  s.forbidExpensive = 0;
  s.forbidAbilityMin = 0;
  s.forbidArtifactMin = 0;`,
  `  /* запреты снимаются в начале следующего хода того, кто их поставил */`,
  'убрали мгновенный сброс');

rep(`  var nextP = s.players[s.turn];`,
  `  if (s.forbidOwner !== null && s.forbidOwner !== undefined && s.turn === s.forbidOwner) {
    s.forbidExpensive = 0;
    s.forbidAbilityMin = 0;
    s.forbidArtifactMin = 0;
    s.forbidOwner = null;
    events.push('Запреты сняты: ход их автора.');
  }

  var nextP = s.players[s.turn];`,
  'снятие в начале хода автора');

/* 3. поле состояния */
rep(`      pendingDeck: null,`, `      pendingDeck: null,
      forbidOwner: null,`, 'поле forbidOwner');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
