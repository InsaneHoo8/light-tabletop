/* 1. Интерфейс: не показываем сыгранную карту в списке выбора */
let a = fs.readFileSync('game-lab/web/app.js', 'utf8').replace(/\r\n/g, '\n');

const oldA = `        src.arr.forEach(function (card) {
          cands.push({ id: card.id, card: card, label: src.label });
        });`;
const newA = `        src.arr.forEach(function (card) {
          if (state.pendingAbility.excludeId && card.id === state.pendingAbility.excludeId) return;
          cands.push({ id: card.id, card: card, label: src.label });
        });`;

if (!a.includes(oldA)) throw new Error('не найдено построение списка способностей');
a = a.replace(oldA, newA);
fs.writeFileSync('game-lab/web/app.js', a, 'utf8');
console.log('ok: интерфейс исключает сыгранную карту');

/* 2. Страница персонажей: «расходует N энергии» */
let g = fs.readFileSync('game-lab/tools/gen-web-pages.mjs', 'utf8').replace(/\r\n/g, '\n');

const oldG = `      const cost = lang === 'en' ? 'energy ' + a.cost : a.cost + ' энергии';
      out.push('<li><strong>' + esc(an) + '</strong> — ' + esc(cost) + '. ' + esc(ad) + '</li>');`;
const newG = `      function pluralRu(n, one, few, many) {
        const abs = Math.abs(n) % 100;
        const last = abs % 10;
        if (abs > 10 && abs < 20) return many;
        if (last === 1) return one;
        if (last >= 2 && last <= 4) return few;
        return many;
      }
      const cost = lang === 'en'
        ? 'spends ' + a.cost + (a.cost === 1 ? ' energy' : ' energy')
        : 'расходует ' + a.cost + ' ' + pluralRu(a.cost, 'энергию', 'энергии', 'энергии');
      out.push('<li><strong>' + esc(an) + '</strong> — ' + esc(cost) + '. ' + esc(ad) + '</li>');`;

if (!g.includes(oldG)) throw new Error('не найдена строка стоимости способности на странице');
g = g.replace(oldG, newG);
fs.writeFileSync('game-lab/tools/gen-web-pages.mjs', g, 'utf8');
console.log('ok: страница персонажей');
