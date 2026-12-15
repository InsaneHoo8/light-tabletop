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

/* 1. Выбор способностей уважает лимит руки */
rep(`      case 'chooseAbility': {
        var cands = abilityCandidates(actor);

        if (!cands.length) {
          events.push(actor.name + ': выбирать не из чего.');
          break;
        }

        if (s.humanIdx === actor.idx) {
          s.pendingAbility = { actor: actor.idx, take: op.n || 1, chosen: 0, excludeId: null };`,
  `      case 'chooseAbility': {
        var cands = abilityCandidates(actor);
        var freeSlots = actor.handLimit - actor.abilities.length;
        var wantCount = Math.min(op.n || 1, Math.max(0, freeSlots));

        if (!cands.length) {
          events.push(actor.name + ': выбирать не из чего.');
          break;
        }

        if (wantCount <= 0) {
          events.push('Рука заполнена: способности не берутся.');
          break;
        }

        if (s.humanIdx === actor.idx) {
          s.pendingAbility = { actor: actor.idx, take: wantCount, chosen: 0, excludeId: null };`,
  'лимит при выборе способностей');

/* 2. Бот тоже не берёт сверх лимита */
rep(`        for (var ca = 0; ca < (op.n || 1); ca++) {
          var candList = abilityCandidates(actor, null);`,
  `        for (var ca = 0; ca < wantCount; ca++) {
          var candList = abilityCandidates(actor, null);`,
  'лимит у бота');

/* 3. Прекращаем выбор, когда рука заполнилась */
rep(`    pa.chosen++;
    if (pa.chosen >= pa.take || !abilityCandidates(p, pa.excludeId).length) s.pendingAbility = null;`,
  `    pa.chosen++;
    if (pa.chosen >= pa.take || p.abilities.length >= p.handLimit || !abilityCandidates(p, pa.excludeId).length) {
      s.pendingAbility = null;
    }`,
  'выбор заканчивается по лимиту');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
