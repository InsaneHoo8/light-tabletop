import fs from 'node:fs';

const p = 'game-lab/web/actiontest.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const oldBlock = s.slice(
  s.indexOf('      /* ждём своего хода'),
  s.indexOf('      function actNow() {')
);

const neu = `      /* принудительно отдаём себе ход, чтобы не ждать ботов */
      st.turn = mySeat;
      st.phase = 'main';
      window.__game.finish();

`;

s = s.replace(oldBlock, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('тест отдаёт ход игроку напрямую');
