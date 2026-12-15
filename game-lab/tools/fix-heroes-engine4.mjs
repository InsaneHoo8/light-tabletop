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

/* 1. Запрет способностей не мешает картам-очисткам */
rep(`    if (p.noAbilities > 0) return { ok: false, text: 'Способности запрещены.' };`,
  `    if (p.noAbilities > 0 && !((ab.ops || []).some(function (o) { return o.t === 'purge'; }))) {
      return { ok: false, text: 'Способности запрещены.' };
    }`,
  'очистка работает под запретом способностей');

/* 2. Подмена трафика: не сбрасывать второй артефакт поверх выбранного */
rep(`      case 'discardArtifact':
        var dcountA = op.n || 1;`,
  `      case 'discardArtifact':
        if (ctx && ctx.skipDiscardArtifact) break;
        var dcountA = op.n || 1;`,
  'пропуск случайного сброса');

rep(`      applyOps(s, pdActor, pd.ops, { target: pd.target, discardIndex: undefined }, events);`,
  `      applyOps(s, pdActor, pd.ops, { target: pd.target, skipDiscardArtifact: true }, events);`,
  'выбранный артефакт не дублируется');

/* 3. Против пропуска: карта против пропуска срабатывает целиком */
rep(`  if (p.noAbilities === 0) {
    for (var i = 0; i < p.abilities.length; i++) {
      var ab = p.abilities[i];
      var lists = ab.modes ? ab.modes.map(function (m) { return m.ops || []; }) : [ab.ops || []];
      var hasPurge = lists.some(function (ops) {
        return ops.some(function (op) { return op.t === 'purge'; });
      });
      if (hasPurge && p.mana >= (ab.cost || 0)) {
        return { kind: 'ability', index: i, name: ab.name, mana: ab.cost || 0, mental: 0 };
      }
    }
  }`,
  `  if (true) {
    for (var i = 0; i < p.abilities.length; i++) {
      var ab = p.abilities[i];
      var lists = ab.modes ? ab.modes.map(function (m) { return m.ops || []; }) : [ab.ops || []];
      var hasPurge = lists.some(function (ops) {
        return ops.some(function (op) { return op.t === 'purge'; });
      });
      if (hasPurge && p.mana >= (ab.cost || 0)) {
        return { kind: 'ability', index: i, name: ab.name, mana: ab.cost || 0, mental: 0 };
      }
    }
  }`,
  'карта очистки находится под любыми дебаффами');

rep(`function useSkipPurge(s, p, choice, events) {
  if (choice.kind === 'ability') {
    var ab = p.abilities[choice.index];
    p.mana -= choice.mana;
    p.abilities.splice(choice.index, 1);
    pileAfterUse(s, p, ab);
  } else {
    var cardId = p.hand[choice.index];
    p.mental -= choice.mental;
    p.hand.splice(choice.index, 1);
    pileArtifact(s, cardId);
  }

  p.skipNext = 0;
  p.noAttack = 0;
  p.noAbilities = 0;
  p.noArtifacts = 0;
  events.push(p.name + ' играет ' + choice.name + ' и не пропускает ход.');
}`,
  `function useSkipPurge(s, p, choice, events) {
  var purgeOps = [];

  if (choice.kind === 'ability') {
    var ab = p.abilities[choice.index];
    p.mana -= choice.mana;
    p.abilities.splice(choice.index, 1);
    pileAfterUse(s, p, ab);
    purgeOps = (ab.modes ? ab.modes[0].ops : ab.ops) || [];
  } else {
    var cardId = p.hand[choice.index];
    p.mental -= choice.mental;
    p.hand.splice(choice.index, 1);
    pileArtifact(s, cardId);
    purgeOps = (artifactById(cardId).ops) || [];
  }

  p.skipNext = 0;
  p.noAttack = 0;
  p.noAbilities = 0;
  p.noArtifacts = 0;
  events.push(p.name + ' играет ' + choice.name + ' и не пропускает ход.');

  applyOps(s, p, purgeOps, {}, events);
}`,
  'карта против пропуска срабатывает целиком');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
