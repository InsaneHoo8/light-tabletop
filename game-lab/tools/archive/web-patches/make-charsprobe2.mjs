import fs from 'node:fs';

let html = fs.readFileSync('game-lab/web/characters.html', 'utf8');

const probe = `
<p id="probe">идёт проверка</p>
<script>
(function () {
  var out = [];
  function pressTab() {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', code: 'Tab', keyCode: 9, bubbles: true, cancelable: true }));
  }
  function sel() {
    return document.querySelectorAll('a[href], button, summary, input, select, textarea, [tabindex="0"]');
  }
  function info() {
    var el = document.activeElement;
    var all = sel();
    var idx = Array.prototype.indexOf.call(all, el);
    return el.tagName + ' idx=' + idx + ' total=' + all.length + ' "' + (el.getAttribute('aria-label') || (el.textContent || '').replace(/\\s+/g, ' ').trim()).slice(0, 40) + '"';
  }

  setTimeout(function () {
    pressTab(); out.push('1: ' + info());
    pressTab(); out.push('2: ' + info());
    pressTab(); out.push('3: ' + info());
    pressTab(); out.push('4: ' + info());
    pressTab(); out.push('5: ' + info());
    pressTab(); out.push('6: ' + info());
    pressTab(); out.push('7: ' + info());
    document.getElementById('probe').textContent = out.join(' || ');
  }, 900);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/charsprobe.html', html, 'utf8');
console.log('проверка создана');
