import fs from 'node:fs';

const p = 'game-lab/web/puppetprobe.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `      var modeBtn = null;
      document.querySelectorAll('#actions button').forEach(function (b) {
        if (!modeBtn && b.textContent.indexOf('цель бьёт') >= 0) modeBtn = b;
      });
      if (!modeBtn) { add('нет режима'); done(); return; }
      modeBtn.click();`;

const neu = `      /* выбираем саму карту в списке способностей */
      var cardBtn = null;
      document.querySelectorAll('#actions button').forEach(function (b) {
        if (!cardBtn && b.textContent.indexOf('Контроль разума') >= 0) cardBtn = b;
      });
      if (cardBtn) cardBtn.click();

      var modeBtn = null;
      document.querySelectorAll('#actions button').forEach(function (b) {
        if (!modeBtn && b.textContent.indexOf('цель бьёт') >= 0) modeBtn = b;
      });
      if (!modeBtn) { add('нет режима'); done(); return; }
      modeBtn.click();`;

if (!s.includes(old)) throw new Error('не найдено место');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('тест исправлен: сначала карта, потом режим');
