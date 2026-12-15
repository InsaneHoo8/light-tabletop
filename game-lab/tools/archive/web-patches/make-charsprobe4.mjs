import fs from 'node:fs';

let html = fs.readFileSync('game-lab/web/characters.html', 'utf8');

const probe = `
<p id="probe">идёт проверка</p>
<script>
(function () {
  setTimeout(function () {
    var d = document.querySelector('details');
    var cap = d.querySelector('caption');
    var body = d.querySelector('.card-body');
    var s = d.querySelector('summary');
    var out = [
      'details open: ' + d.open,
      'caption rects: ' + cap.getClientRects().length + ', offsetParent: ' + (cap.offsetParent ? cap.offsetParent.tagName : 'null'),
      'body display: ' + getComputedStyle(body).display,
      'summary rects: ' + s.getClientRects().length + ', summary tabIndex: ' + s.tabIndex,
      'caption display: ' + getComputedStyle(cap).display
    ];
    document.getElementById('probe').textContent = out.join(' | ');
  }, 900);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/charsprobe.html', html, 'utf8');
console.log('проверка создана');
