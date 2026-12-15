import fs from 'node:fs';

const p = 'game-lab/tools/gen-web-pages.mjs';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* 1. Персонажи: сворачиваемый блок */
rep(`    out.push('<section class="card-block">');
    out.push('<h2>' + esc(name) + '</h2>');
    out.push('<p class="muted">' + esc(world) + '</p>');`,
  `    out.push('<details class="card-block">');
    out.push('<summary><span class="summary-title">' + esc(name) + '</span>' +
      '<span class="summary-sub">' + esc(world) + '</span></summary>');
    out.push('<div class="card-body">');`,
  'персонажи: открывающий details');

rep(`    out.push('<h3>' + (lang === 'en' ? 'Lore' : 'История') + '</h3>');
    out.push('<p>' + esc(lore) + '</p>');
    out.push('</section>');`,
  `    out.push('<h3>' + (lang === 'en' ? 'Lore' : 'История') + '</h3>');
    out.push('<p>' + esc(lore) + '</p>');
    out.push('</div>');
    out.push('</details>');`,
  'персонажи: закрывающий details');

/* 2. Артефакты: сворачиваемый блок по миру */
rep(`    out.push('<section class="card-block">');
    out.push('<h2>' + esc(title) + '</h2>');`,
  `    out.push('<details class="card-block">');
    out.push('<summary><span class="summary-title">' + esc(title) + '</span></summary>');
    out.push('<div class="card-body">');`,
  'артефакты: открывающий details');

rep(`    out.push('</tbody></table>');
    out.push('</section>');`,
  `    out.push('</tbody></table>');
    out.push('</div>');
    out.push('</details>');`,
  'артефакты: закрывающий details');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
