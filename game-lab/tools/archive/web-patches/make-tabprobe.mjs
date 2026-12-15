/* Проверка: на страницах и в игре текст доступен через Tab */

import fs from 'node:fs';

let html = fs.readFileSync('game-lab/web/index.html', 'utf8');

const probe = `
<p id="probe">идёт проверка</p>
<iframe id="chars" src="characters.html" style="width:1px;height:1px;border:0"></iframe>
<iframe id="rules" src="rules.html" style="width:1px;height:1px;border:0"></iframe>
<script>
(function () {
  var out = [];
  function add(x) { out.push(x); }
  function done() { document.getElementById('probe').textContent = out.join(' | '); }

  setTimeout(function () {
    var inGame = document.querySelectorAll('#game [tabindex="0"]').length;
    add('в игре фокусируемых текстов: ' + inGame + ' (строка хода, подсказка, состояние)');

    var charsDoc = document.getElementById('chars').contentDocument;
    var rulesDoc = document.getElementById('rules').contentDocument;

    if (charsDoc) {
      charsDoc.querySelector('details summary').click();
      var tabbableChars = charsDoc.querySelectorAll('.pages [tabindex="0"]').length;
      add('персонажи: фокусируемых блоков ' + tabbableChars);
      var p = charsDoc.querySelector('.card-body p');
      add('первый абзац: tabindex=' + (p ? p.getAttribute('tabindex') : 'нет'));
    }

    if (rulesDoc) {
      var tabbableRules = rulesDoc.querySelectorAll('.pages [tabindex="0"]').length;
      add('правила: фокусируемых блоков ' + tabbableRules);
      var h = rulesDoc.querySelector('.pages h2');
      add('заголовок правил: tabindex=' + (h ? h.getAttribute('tabindex') : 'нет'));
    }

    done();
  }, 1100);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/tabprobe.html', html, 'utf8');
console.log('проверка создана');
