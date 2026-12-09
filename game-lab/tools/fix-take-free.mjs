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

/* 1. поле: брали ли артефакт в этом ходу */
rep(`    extraActions: 0,
    grantedThisAction: false,`, `    extraActions: 0,
    grantedThisAction: false,
    tookArtifact: false,`, 'поле tookArtifact');

/* 2. взятие артефакта не тратит действие и разрешено раз за ход */
rep(`  } else if (actionId === 'take') {
    if (p.hand.length >= p.artifactLimit) return { ok: false, text: 'Рука артефактов полна: ' + p.artifactLimit + '.' };`,
  `  } else if (actionId === 'take') {
    if (p.tookArtifact) return { ok: false, text: 'Артефакт уже взят в этом ходу: можно только один.' };
    if (p.hand.length >= p.artifactLimit) return { ok: false, text: 'Рука артефактов полна: ' + p.artifactLimit + '.' };`,
  'запрет второго взятия');

rep(`    events.push(p.name + ' берёт артефактов: ' + gotAny + '.');`,
  `    p.tookArtifact = true;
    freeAction = true;
    events.push(p.name + ' берёт артефактов: ' + gotAny + ' и может ещё действовать.');`,
  'взятие без траты действия');

/* 3. сброс флага на новом ходу */
rep(`  nextP.passiveUsed = {};
  nextP.grantedThisAction = false;`, `  nextP.passiveUsed = {};
  nextP.grantedThisAction = false;
  nextP.tookArtifact = false;`, 'сброс флага взятия');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
