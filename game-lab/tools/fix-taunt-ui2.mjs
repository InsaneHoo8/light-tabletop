import fs from 'node:fs';

/* 1. Движок: падеж в сообщении */
let e = fs.readFileSync('game-lab/arena/engine.js', 'utf8').replace(/\r\n/g, '\n');
const old = "        return { ok: false, text: 'Под рёвом можно только ударить ' + tauntOwnerP.name + '.' };";
const neu = "        return { ok: false, text: 'Под рёвом можно только ударить ' + tauntOwnerP.gen + '.' };";
if (!e.includes(old)) throw new Error('не найдено сообщение рёва');
e = e.replace(old, neu);
fs.writeFileSync('game-lab/arena/engine.js', e, 'utf8');
console.log('ok: падеж в сообщении');

/* 2. Интерфейс: под рёвом только удар по обидчику */
const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');

const anchor = "  function renderActions() {";
if (!a.includes(anchor)) throw new Error('не найдена отрисовка действий');

const block = `  function renderActions() {
    /* рёв: других действий нет, только удар по обидчику */
    var tauntP = state.players[human];
    if (tauntP && tauntP.alive && tauntP.tauntDamage > 0 &&
        tauntP.forceAttack !== null && tauntP.forceAttack !== undefined && tauntP.forceAttack >= 0) {
      var owner = state.players[tauntP.forceAttack];
      var canReach = E.neighbors(state, human).indexOf(tauntP.forceAttack) >= 0;
      if (owner && owner.alive && canReach) {
        step = null;
        el.actions.innerHTML = '';
        var onlyBtn = document.createElement('button');
        onlyBtn.type = 'button';
        onlyBtn.textContent = 'Ударить ' + owner.name + ' — ' + tauntP.dmg + ' ' + damageWord(tauntP.dmg) +
          ', затем получите ' + tauntP.tauntDamage + ' ' + damageWord(tauntP.tauntDamage);
        onlyBtn.addEventListener('click', function () {
          doApply('attack', { target: tauntP.forceAttack });
        });
        el.actions.appendChild(onlyBtn);
        el.prompt.textContent = 'Рёв: только удар по обидчику.';
        return;
      }
    }
`;

a = a.replace(anchor, block);
fs.writeFileSync(ap, a, 'utf8');
console.log('ok: меню под рёвом');
