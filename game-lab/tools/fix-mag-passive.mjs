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

/* пассивка Мага: обмен всегда даёт и энергию, и способность, без вопроса о варианте */
rep(`    var ex = artifactById(exId);
    var wantAbility = picks.mode === 1;`,
  `    var ex = artifactById(exId);

    if (p.charId === 'mag') {
      p.hand.splice(idx, 1);
      pileArtifact(s, exId);

      var beforeMana = p.mana;
      p.mana = Math.min(p.maxMana, p.mana + ex.trade);
      var gainedMana = p.mana - beforeMana;

      var magCard = '';
      if (p.abilities.length < p.handLimit) {
        if (p.pool.length > 0) {
          var fromPool = p.pool.pop();
          p.abilities.push(fromPool);
          magCard = ' и берёт способность «' + fromPool.name + '» из свежего пула';
        } else if (p.oldDiscard.length > 0) {
          var fromOld = p.oldDiscard.pop();
          p.abilities.push(fromOld);
          magCard = ' и берёт способность «' + fromOld.name + '» сверху старого сброса';
        }
      }

      events.push(p.name + ' меняет ' + ex.name + ' на ' + gainedMana + ' энергии' + magCard + '.');
      s.events = events;
      return { ok: true, text: events.join(' ') };
    }

    var wantAbility = picks.mode === 1;`,
  'пассивка Мага: обмен даёт всё сразу');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
