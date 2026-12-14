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

/* 1. Кандидаты с исключением выбранной карты */
rep(`function abilityCandidates(actor) {
  var list = [];
  var sources = [
    { arr: actor.pool, name: 'пула' },
    { arr: actor.oldDiscard, name: 'доступного сброса' },
    { arr: actor.newDiscard, name: 'недоступного сброса' }
  ];

  for (var si = 0; si < sources.length; si++) {
    for (var ci = 0; ci < sources[si].arr.length; ci++) {
      list.push({`,
  `function abilityCandidates(actor, excludeId) {
  var list = [];
  var sources = [
    { arr: actor.pool, name: 'пула' },
    { arr: actor.oldDiscard, name: 'доступного сброса' },
    { arr: actor.newDiscard, name: 'недоступного сброса' }
  ];

  for (var si = 0; si < sources.length; si++) {
    for (var ci = 0; ci < sources[si].arr.length; ci++) {
      if (excludeId && sources[si].arr[ci].id === excludeId) continue;
      list.push({`,
  'кандидаты без сыгранной карты');

/* 2. Запоминаем, какую карту исключить */
rep(`          s.pendingAbility = { actor: actor.idx, take: op.n || 1, chosen: 0 };`,
  `          s.pendingAbility = { actor: actor.idx, take: op.n || 1, chosen: 0, excludeId: null };`,
  'поле excludeId');

rep(`    if (ab.freeAction) freeAction = true;`,
  `    if (s.pendingAbility && s.pendingAbility.actor === p.idx && !s.pendingAbility.excludeId) {
      s.pendingAbility.excludeId = ab.id;
    }

    if (ab.freeAction) freeAction = true;`,
  'запоминаем сыгранную карту');

/* 3. Выбор и авто-выбор учитывают исключение */
rep(`    var paCands = abilityCandidates(p);`,
  `    var paCands = abilityCandidates(p, pa.excludeId);`,
  'выбор человека');

rep(`    if (pa.chosen >= pa.take || !abilityCandidates(p).length) s.pendingAbility = null;`,
  `    if (pa.chosen >= pa.take || !abilityCandidates(p, pa.excludeId).length) s.pendingAbility = null;`,
  'завершение выбора');

rep(`        for (var ca = 0; ca < (op.n || 1); ca++) {
          var candList = abilityCandidates(actor);`,
  `        for (var ca = 0; ca < (op.n || 1); ca++) {
          var candList = abilityCandidates(actor, pendingExclude);`,
  'выбор бота');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
