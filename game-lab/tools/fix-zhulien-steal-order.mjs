import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `      events.push(p.name + ' атакует ' + st.acc + ' и крадёт артефакт.');
      damage(s, picks.target, 1, events, { attacker: p.idx, directed: true, sourceKind: 'attack' });
      var stolenCard = st.hand.splice(Math.floor(rand(s) * st.hand.length), 1)[0];
      p.hand.push(stolenCard);
      events.push(p.name + ' крадёт ' + artifactById(stolenCard).name + '.');`;

const neu = `      events.push(p.name + ' атакует ' + st.acc + ' и крадёт артефакт.');
      var stolenCard = st.hand.splice(Math.floor(rand(s) * st.hand.length), 1)[0];
      p.hand.push(stolenCard);
      events.push(p.name + ' крадёт ' + artifactById(stolenCard).name + '.');
      damage(s, picks.target, 1, events, { attacker: p.idx, directed: true, sourceKind: 'attack' });`;

if (!s.includes(old)) throw new Error('не найдено место кражи');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('кража до урона');
