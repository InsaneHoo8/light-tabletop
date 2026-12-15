/* Проверка: блоки персонажей и миров свёрнуты и разворачиваются по нажатию. */

import fs from 'node:fs';

let html = fs.readFileSync('game-lab/web/index.html', 'utf8');

const probe = `
<p id="probe">идёт проверка</p>
<iframe id="chars" src="characters.html" style="width:1px;height:1px;border:0"></iframe>
<iframe id="arts" src="artifacts.html" style="width:1px;height:1px;border:0"></iframe>
<script>
(function () {
  var out = [];
  function add(x) { out.push(x); }
  function done() { document.getElementById('probe').textContent = out.join(' | '); }

  setTimeout(function () {
    var charsDoc = document.getElementById('chars').contentDocument;
    var artsDoc = document.getElementById('arts').contentDocument;
    if (!charsDoc || !artsDoc) { add('страницы не загрузились'); done(); return; }

    var chDetails = charsDoc.querySelectorAll('details.card-block');
    add('персонажей: ' + chDetails.length + ', открытых по умолчанию: ' +
      Array.prototype.filter.call(chDetails, function (d) { return d.open; }).length);

    chDetails[0].querySelector('summary').click();
    add('после нажатия на первого: открыт ' + chDetails[0].open +
      ', виден текст: ' + chDetails[0].querySelector('.card-body').textContent.slice(0, 30));

    chDetails[0].querySelector('summary').click();
    add('после второго нажатия: открыт ' + chDetails[0].open);

    var arDetails = artsDoc.querySelectorAll('details.card-block');
    add('миров: ' + arDetails.length + ', открытых по умолчанию: ' +
      Array.prototype.filter.call(arDetails, function (d) { return d.open; }).length);

    arDetails[0].querySelector('summary').click();
    add('мир раскрыт: ' + arDetails[0].open + ', артефактов внутри: ' +
      arDetails[0].querySelectorAll('tbody tr').length);

    done();
  }, 900);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/collapseprobe.html', html, 'utf8');
console.log('проверка создана');
