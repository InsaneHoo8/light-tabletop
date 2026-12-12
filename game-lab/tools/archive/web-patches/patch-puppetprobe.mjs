import fs from 'node:fs';

const p = 'game-lab/web/puppetprobe.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `      abilityBtn.click();

      var modeBtn = null;`;
const neu = `      if (!abilityBtn) { add('нет кнопки способности'); done(); return; }
      abilityBtn.click();

      var afterAbility = [];
      document.querySelectorAll('#actions button').forEach(function (b) { afterAbility.push(b.textContent.slice(0, 50)); });
      add('после способности: ' + afterAbility.join(' / '));

      var modeBtn = null;`;

if (!s.includes(old)) throw new Error('не найдено место');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('тест подробнее');
