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

/* 1. Операция выбора способностей из пула и сбросов */
rep(`      case 'drawAbility':`,
  `      case 'chooseAbility': {
        var cands = abilityCandidates(actor);

        if (!cands.length) {
          events.push(actor.name + ': выбирать не из чего.');
          break;
        }

        if (s.humanIdx === actor.idx) {
          s.pendingAbility = { actor: actor.idx, take: op.n || 1, chosen: 0 };
          events.push(actor.name + ' смотрит, какие способности можно взять.');
          break;
        }

        /* бот берёт первые попавшиеся из пула, затем из сбросов */
        for (var ca = 0; ca < (op.n || 1); ca++) {
          var candList = abilityCandidates(actor);
          if (!candList.length) break;
          var pickC = candList[0];
          pickC.source.splice(pickC.index, 1);
          actor.abilities.push(pickC.card);
          events.push(actor.name + ' берёт «' + pickC.card.name + '» из ' + pickC.sourceName + '.');
        }
        break;
      }

      case 'drawAbility':`,
  'операция выбора способностей');

/* 2. Помощник: откуда можно взять */
rep(`function findSkipPurge(s, p) {`,
  `/* способности, доступные для выбора: свежий пул, старый и новый сброс */
function abilityCandidates(actor) {
  var list = [];
  var sources = [
    { arr: actor.pool, name: 'пула' },
    { arr: actor.oldDiscard, name: 'доступного сброса' },
    { arr: actor.newDiscard, name: 'недоступного сброса' }
  ];

  for (var si = 0; si < sources.length; si++) {
    for (var ci = 0; ci < sources[si].arr.length; ci++) {
      list.push({
        card: sources[si].arr[ci],
        source: sources[si].arr,
        index: ci,
        sourceName: sources[si].name
      });
    }
  }
  return list;
}

function findSkipPurge(s, p) {`,
  'помощник выбора способностей');

/* 3. Действие выбора */
rep(`  } else if (actionId === 'targetChoice') {`,
  `  } else if (actionId === 'abilityChoice') {
    if (!s.pendingAbility) return { ok: false, text: 'Сейчас нечего выбирать.' };
    if (s.pendingAbility.actor !== p.idx) return { ok: false, text: 'Сейчас не ваш выбор.' };

    var pa = s.pendingAbility;
    var paCands = abilityCandidates(p);
    var chosenIdx = Number(picks.card);
    if (!paCands[chosenIdx]) return { ok: false, text: 'Нет такой способности.' };

    var paPick = paCands[chosenIdx];
    paPick.source.splice(paPick.index, 1);
    p.abilities.push(paPick.card);
    events.push(p.name + ' берёт «' + paPick.card.name + '» из ' + paPick.sourceName + '.');

    pa.chosen++;
    if (pa.chosen >= pa.take || !abilityCandidates(p).length) s.pendingAbility = null;
  } else if (actionId === 'targetChoice') {`,
  'действие выбора способности');

/* 4. Пока выбор не сделан — ход не идёт дальше */
rep(`      (s.pendingPsyhoz && s.pendingPsyhoz.actor === p.idx)) {`,
  `      (s.pendingPsyhoz && s.pendingPsyhoz.actor === p.idx) ||
      (s.pendingAbility && s.pendingAbility.actor === p.idx)) {`,
  'ход держится на выборе способности');

rep(`  if (s.pendingPsyhoz && actionId !== 'psyhoz') {`,
  `  if (s.pendingAbility && actionId !== 'abilityChoice') {
    return { ok: false, text: 'Сначала выберите способности.' };
  }

  if (s.pendingPsyhoz && actionId !== 'psyhoz') {`,
  'запрет прочих действий при выборе способности');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
