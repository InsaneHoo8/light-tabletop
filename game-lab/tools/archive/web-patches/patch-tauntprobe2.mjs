import fs from 'node:fs';

const p = 'game-lab/web/tauntprobe.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `      var owner = -1;
      for (var q = 0; q < st.players.length; q++) {
        if (q !== seat && st.players[q].alive) { owner = q; break; }
      }
      if (owner < 0) { add('нет соседа'); done(); return; }
      add('обидчик: ' + st.players[owner].name);`;

const neu = `      var neighbors = window.Engine.neighbors(st, seat);
      if (!neighbors.length) { add('нет соседа'); done(); return; }
      var owner = neighbors[0];
      add('обидчик: ' + st.players[owner].name);`;

if (!s.includes(old)) throw new Error('не найдено место');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('тест: настоящий сосед');
