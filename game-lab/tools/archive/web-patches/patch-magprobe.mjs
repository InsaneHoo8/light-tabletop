import fs from 'node:fs';

const p = 'game-lab/web/magprobe.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `        var after = window.__game.state();
        var m = after.players[seat];
        add('после обмена: энергия ' + m.mana + ', способностей ' + m.abilities.length + ', карт ' + m.hand.length);`;

const neu = `        var after = window.__game.state();
        var m = after.players[seat];
        add('после обмена: энергия ' + m.mana + ', способностей ' + m.abilities.length + ', карт ' + m.hand.length + ', лимит ' + m.handLimit);
        add('статус: ' + document.getElementById('status-line').textContent.slice(0, 90));
        var logs = document.querySelectorAll('#log li');
        add('журнал: ' + (logs.length ? logs[logs.length - 1].textContent.slice(0, 90) : 'пусто'));`;

if (!s.includes(old)) throw new Error('не найдено место в тесте');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('тест расширен');
