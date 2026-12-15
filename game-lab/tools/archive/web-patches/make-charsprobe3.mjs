import fs from 'node:fs';

let html = fs.readFileSync('game-lab/web/characters.html', 'utf8');

const probe = `
<p id="probe">идёт проверка</p>
<script>
(function () {
  var out = [];
  function collect() {
    var all = document.querySelectorAll('a[href], button, summary, input, select, textarea, [tabindex="0"]');
    var list = [];
    for (var i = 0; i < all.length; i++) {
      var el = all[i];
      if (list.indexOf(el) >= 0) continue;
      if (el.closest && el.closest('[hidden]')) continue;
      if (el.getClientRects().length === 0) continue;
      list.push(el);
    }
    return list;
  }
  setTimeout(function () {
    var list = collect();
    out.push('всего в списке: ' + list.length);
    for (var i = 0; i < Math.min(14, list.length); i++) {
      var el = list[i];
      out.push(i + ': ' + el.tagName + ' "' + (el.getAttribute('aria-label') || (el.textContent || '').replace(/\\s+/g, ' ').trim()).slice(0, 35) + '"' +
        (el.tabIndex === 0 ? '' : ' tabIndex=' + el.tabIndex));
    }
    document.getElementById('probe').textContent = out.join(' || ');
  }, 900);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/charsprobe.html', html, 'utf8');
console.log('проверка создана');
