/* Диагностика: что находится под курсором в меню выбора персонажа. */

import fs from 'node:fs';

const html = fs.readFileSync('game-lab/web/index.html', 'utf8');
const style = '<link rel="stylesheet" href="style.css">';

const script = `
<p id="diag">идёт диагностика</p>
<script>
(function () {
  var out = [];
  setTimeout(function () {
    var labels = document.querySelectorAll('#char-list label');
    out.push('подписей персонажей: ' + labels.length);

    if (labels.length) {
      var r = labels[0].getBoundingClientRect();
      out.push('первая подпись: x ' + Math.round(r.x) + ', y ' + Math.round(r.y) + ', ширина ' + Math.round(r.width) + ', высота ' + Math.round(r.height));
      var cx = Math.round(r.x + r.width / 2);
      var cy = Math.round(r.y + r.height / 2);
      var at = document.elementFromPoint(cx, cy);
      out.push('под курсором в центре подписи: ' + (at ? at.tagName + (at.id ? '#' + at.id : '') : 'ничего'));
      var cs = getComputedStyle(labels[0]);
      out.push('стиль подписи: pointer-events ' + cs.pointerEvents + ', position ' + cs.position + ', display ' + cs.display);
      var list = document.getElementById('char-list');
      var rs = list.getBoundingClientRect();
      out.push('список: высота ' + Math.round(rs.height) + ', ширина ' + Math.round(rs.width));
    }

    var box = document.getElementById('auto-bots');
    if (box) {
      var br = box.getBoundingClientRect();
      out.push('флажок: x ' + Math.round(br.x) + ', y ' + Math.round(br.y));
      var lab = document.querySelector('label[for="auto-bots"]');
      if (lab) {
        var lr = lab.getBoundingClientRect();
        var lx = Math.round(lr.x + lr.width / 2);
        var ly = Math.round(lr.y + lr.height / 2);
        var lat = document.elementFromPoint(lx, ly);
        out.push('под курсором на тексте флажка: ' + (lat ? lat.tagName + (lat.id ? '#' + lat.id : '') : 'ничего'));
        out.push('подпись флажка привязана к: ' + (lab.control ? lab.control.id : 'ничему'));
      }
    }

    var title = document.querySelector('h1').getBoundingClientRect();
    out.push('заголовок игры: y ' + Math.round(title.y) + ', высота ' + Math.round(title.height));

    document.getElementById('diag').textContent = out.join(' | ');
  }, 500);
})();
</script>
`;

const diag = html.replace(style, style + '\n' + script);
fs.writeFileSync('game-lab/web/diag.html', diag, 'utf8');
console.log('диагностическая страница создана');
