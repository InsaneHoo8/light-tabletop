import fs from 'node:fs';

let h = fs.readFileSync('game-lab/web/index.html', 'utf8').replace(/\r\n/g, '\n');

function repH(old, neu, label) {
  if (!h.includes(old)) { console.log('пропуск: ' + label); return; }
  h = h.replace(old, neu);
  console.log('ok: ' + label);
}

repH('<p id="status-line" role="status" aria-live="polite" aria-atomic="true" class="status"></p>',
  '<p id="status-line" role="status" aria-live="polite" aria-atomic="true" class="status" tabindex="0"></p>',
  'строка состояния');

repH('<p id="turn-info"></p>',
  '<p id="turn-info" tabindex="0"></p>',
  'строка хода');

repH('<p id="prompt" aria-live="polite"></p>',
  '<p id="prompt" aria-live="polite" tabindex="0"></p>',
  'подсказка');

fs.writeFileSync('game-lab/web/index.html', h, 'utf8');

let a = fs.readFileSync('game-lab/web/app.js', 'utf8').replace(/\r\n/g, '\n');

function repA(old, neu, label) {
  if (!a.includes(old)) { console.log('пропуск: ' + label); return; }
  a = a.replace(old, neu);
  console.log('ok: ' + label);
}

if (!a.includes("tr.setAttribute('tabindex', '0')")) {
  repA(`      if (q.idx === human) tr.className = 'you';`,
    `      if (q.idx === human) tr.className = 'you';
      tr.setAttribute('tabindex', '0');`,
    'строки таблицы характеристик');

  repA(`    tr.innerHTML = '<td>' + q.name + '</td><td>' + (list.length ? list.join('; ') : 'нет эффектов') + '</td>';`,
    `    tr.innerHTML = '<td>' + q.name + '</td><td>' + (list.length ? list.join('; ') : 'нет эффектов') + '</td>';
    tr.setAttribute('tabindex', '0');`,
    'строки таблицы состояний');

  repA(`  function addLog(text) {
    var li = document.createElement('li');
    li.textContent = text;
    el.log.insertBefore(li, el.log.firstChild);
  }`,
    `  function addLog(text) {
    var li = document.createElement('li');
    li.textContent = text;
    li.setAttribute('tabindex', '0');
    el.log.insertBefore(li, el.log.firstChild);
  }`,
    'записи журнала');
}

fs.writeFileSync('game-lab/web/app.js', a, 'utf8');
