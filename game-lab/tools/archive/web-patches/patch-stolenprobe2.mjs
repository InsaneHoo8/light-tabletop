import fs from 'node:fs';

const p = 'game-lab/web/stolenprobe.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `      var abilities = [];
      document.querySelectorAll('#actions button').forEach(function (b) {
        if (b.textContent.indexOf('Способность') >= 0) abilities.push(b.textContent);
      });
      if (abilities.length) abilities[0].click();`;

const neu = `      var abilityBtn = null;
      document.querySelectorAll('#actions button').forEach(function (b) {
        if (!abilityBtn && b.textContent.indexOf('Способность') >= 0) abilityBtn = b;
      });
      if (abilityBtn) abilityBtn.click();`;

if (!s.includes(old)) throw new Error('не найдено место');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('тест исправлен');
