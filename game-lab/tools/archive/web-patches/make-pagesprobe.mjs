/* Проверка новых страниц: персонажи и артефакты доступны из меню, содержимое на месте. */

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
    var links = [];
    document.querySelectorAll('.pages-links a').forEach(function (a) { links.push(a.textContent + ' -> ' + a.getAttribute('href')); });
    add('меню: ' + links.join(', '));

    var charsDoc = document.getElementById('chars').contentDocument;
    var artsDoc = document.getElementById('arts').contentDocument;

    if (!charsDoc || !artsDoc) { add('страницы не загрузились'); done(); return; }

    add('персонажей: ' + charsDoc.querySelectorAll('.card-block').length);
    add('статов: ' + charsDoc.querySelectorAll('.pages-table').length);
    add('лор-блоков: ' + charsDoc.querySelectorAll('.pages-list').length);
    var first = charsDoc.querySelector('.card-block');
    add('первый: ' + (first ? first.querySelector('h2').textContent : 'нет'));

    add('миров артефактов: ' + artsDoc.querySelectorAll('.card-block').length);
    add('артефактов: ' + artsDoc.querySelectorAll('.pages-table tbody tr').length);
    add('первый мир: ' + (artsDoc.querySelector('.card-block h2') || {}).textContent);

    done();
  }, 900);
})();
</script>
`;

html = html.replace('</body>', probe + '\n</body>');
fs.writeFileSync('game-lab/web/pagesprobe.html', html, 'utf8');
console.log('проверка создана');
