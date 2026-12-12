import fs from 'node:fs';

/* 1. Движок: сообщение о замене режима — после строки применения */
const ep = 'game-lab/arena/engine.js';
let e = fs.readFileSync(ep, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!e.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  e = e.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

rep(`      if (!possibleVictims.length && ab.modes && ab.modes.length > 1) {
        def = ab.modes[1];
        events.push('Бить некого: срабатывает вариант с уроном и кражей.');
      }`,
  `      if (!possibleVictims.length && ab.modes && ab.modes.length > 1) {
        def = ab.modes[1];
        fallbackPuppet = true;
      }`,
  'замена без сообщения');

rep(`    var hasPuppet = (def.ops || []).some(function (o) { return o.t === 'puppet'; });`,
  `    var fallbackPuppet = false;
    var hasPuppet = (def.ops || []).some(function (o) { return o.t === 'puppet'; });`,
  'переменная замены');

rep(`    events.push(p.name + ' применяет «' + ab.name + '»' + (ab.modes && !byTarget ? ' — ' + def.label : '') + '.');`,
  `    events.push(p.name + ' применяет «' + ab.name + '»' + (ab.modes && !byTarget ? ' — ' + def.label : '') + '.');
    if (fallbackPuppet) events.push('Бить некого: срабатывает вариант с уроном и кражей.');`,
  'сообщение после применения');

fs.writeFileSync(ep, e, 'utf8');
console.log('правок в движке: ' + n);

/* 2. Интерфейс: выбор жертвы */
const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');

let m = 0;
function arep(old, neu, label) {
  if (!a.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  a = a.replace(old, neu);
  m++;
  console.log('ok: ' + label);
}

arep(`  function afterMode(ab, index, mi) {`,
  `  /* контроль разума: выбираем, кого бьёт цель */
  function pickPuppetVictim(ab, index, mode, target) {
    var victims = state.players.filter(function (q) {
      return q.alive && q.idx !== human && q.idx !== target;
    });

    if (!victims.length) {
      doApply('ability', { ability: index, mode: mode, target: target });
      return;
    }

    menu(victims.map(function (q) {
      return {
        label: q.name + ', ' + q.hp + ' ' + healthWord(q.hp),
        run: function () {
          doApply('ability', { ability: index, mode: mode, target: target, victim: q.idx });
        }
      };
    }), 'Кого бьёт ' + state.players[target].name + '?');
  }

  function afterMode(ab, index, mi) {`,
  'функция выбора жертвы');

arep(`      var targets = E.playerTargets(state, p).map(function (t) {
        return { label: t.label + ', ' + state.players[t.index].hp + ' здоровья', run: function () { doApply('ability', { ability: index, mode: mi, target: t.index }); } };
      });
      menu(targets, 'По кому?');`,
  `      var targets = E.playerTargets(state, p).map(function (t) {
        return {
          label: t.label + ', ' + state.players[t.index].hp + ' ' + healthWord(state.players[t.index].hp),
          run: function () {
            if (ab.choosePuppet && m.ops && m.ops.some(function (o) { return o.t === 'puppet'; })) {
              pickPuppetVictim(ab, index, mi, t.index);
            } else {
              doApply('ability', { ability: index, mode: mi, target: t.index });
            }
          }
        };
      });
      menu(targets, 'По кому?');`,
  'выбор цели способности');

fs.writeFileSync(ap, a, 'utf8');
console.log('правок в интерфейсе: ' + m);
