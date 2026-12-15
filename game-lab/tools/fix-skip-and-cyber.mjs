import fs from 'node:fs';

/* 1. Движок: пропуск хода не чаще раза за ход автора */
const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');

const oldSkip = `      case 'skip': {
        var skipNames = [];
        for (var sk = 0; sk < targets.length; sk++) {
          s.players[targets[sk]].skipNext = 1;
          skipNames.push(s.players[targets[sk]].name);
        }
        events.push('Пропуск хода: ' + (skipNames.length ? skipNames.join(', ') + ' пропустит следующий ход.' : 'цели нет.'));
        break;
      }`;

const newSkip = `      case 'skip': {
        if (actor.skipGivenThisTurn) {
          events.push(actor.name + ' уже наложил пропуск хода в этом ходу.');
          break;
        }

        var skipNames = [];
        for (var sk = 0; sk < targets.length; sk++) {
          s.players[targets[sk]].skipNext = 1;
          skipNames.push(s.players[targets[sk]].name);
        }
        actor.skipGivenThisTurn = true;
        events.push('Пропуск хода: ' + (skipNames.length ? skipNames.join(', ') + ' пропустит следующий ход.' : 'цели нет.'));
        break;
      }`;

if (!e.includes(oldSkip)) throw new Error('не найдена операция пропуска');
e = e.replace(oldSkip, newSkip);

/* поле и сброс на начале хода */
if (!e.includes('skipGivenThisTurn: false')) {
  if (!e.includes('    tookArtifact: false,')) throw new Error('не найден блок полей игрока');
  e = e.replace('    tookArtifact: false,', '    tookArtifact: false,\n    skipGivenThisTurn: false,');
}

if (!e.includes('  p.tookArtifact = false;')) throw new Error('не найден сброс на старте хода');
if (!e.includes('  p.skipGivenThisTurn = false;')) {
  e = e.replace('  p.tookArtifact = false;', '  p.tookArtifact = false;\n  p.skipGivenThisTurn = false;');
}

fs.writeFileSync(ep, e, 'utf8');
console.log('движок: один пропуск за ход');

/* 2. Карты */
const cp = 'game-lab/arena/cards.js';
let c = fs.readFileSync(cp, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!c.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  c = c.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* Нейростимулятор */
rep("'два действия после этого'", "'даёт +2 действия на ход'", 'нейростимулятор: описание');

/* Способности с пропуском: без траты действия */
rep("{ id: 'prinuzhdenie', name: 'Принуждение к миру', cost: 4, target: true, desc: 'пропуск хода; если у цели больше здоровья, она получает разницу до восьми'",
  "{ id: 'prinuzhdenie', name: 'Принуждение к миру', cost: 4, target: true, freeAction: true, desc: 'не расходует действие; пропуск хода; если у цели больше здоровья, она получает разницу до восьми'",
  'принуждение к миру');

rep("{ id: 'peregruzka', name: 'Перегрузка систем', cost: 2, target: true, desc: 'цель пропускает свой следующий ход'",
  "{ id: 'peregruzka', name: 'Перегрузка систем', cost: 2, target: true, freeAction: true, desc: 'не расходует действие; цель пропускает свой следующий ход'",
  'перегрузка систем');

rep("{ id: 'boli', name: 'Иллюзия боли', cost: 2, target: true, desc: 'пропуск хода и три урона'",
  "{ id: 'boli', name: 'Иллюзия боли', cost: 2, target: true, freeAction: true, desc: 'не расходует действие; пропуск хода и три урона'",
  'иллюзия боли');

/* Артефакты */
rep("art('zamorozka', 'Протокол «Заморозка»', 'cyber', 2, 'цель пропускает ход', [{ t: 'skip', who: 'target' }], { target: true })",
  "art('zamorozka', 'Протокол «Заморозка»', 'cyber', 2, 'не тратит ход; цель пропускает ход', [{ t: 'skip', who: 'target' }], { target: true, freeAction: true })",
  'заморозка');

rep("art('sozvon', 'Бесконечный созвон',",
  "art('sozvon', 'Бесконечный созвон',", 'созвон (якорь)');

rep("'пропуск хода и минус две энергии'", "'не тратит ход; пропуск хода и минус две энергии'", 'созвон: описание');

/* Рой дронов: три урона */
rep("art('roy', 'Рой дронов', 'cyber', 3, 'два урона всем остальным', [{ t: 'dmg', who: 'others', n: 2 }])",
  "art('roy', 'Рой дронов', 'cyber', 3, 'три урона всем остальным', [{ t: 'dmg', who: 'others', n: 3 }])",
  'рой дронов');

/* Глушилка: без траты действия */
rep("art('glushilka', 'Глушилка связи', 'cyber', 2, 'цель не может применять способности', [{ t: 'noAbilities', who: 'target' }], { target: true })",
  "art('glushilka', 'Глушилка связи', 'cyber', 2, 'не тратит ход; цель не может применять способности', [{ t: 'noAbilities', who: 'target' }], { target: true, freeAction: true })",
  'глушилка');

fs.writeFileSync(cp, c, 'utf8');
console.log('правок в картах: ' + n);
