import fs from 'node:fs';

const p = 'game-lab/arena/engine.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `  } else if (actionId === 'pass') {
    var beforePass = p.mental;
    p.mental = Math.min(p.maxMental, p.mental + 2);
    events.push(p.name + ' пропускает ход и восстанавливает менталку: ' +
      beforePass + ' стало ' + p.mental + ' из ' + p.maxMental + '.');`;

const neu = `  } else if (actionId === 'pass') {
    var beforePass = p.mental;
    p.mental = Math.min(p.maxMental, p.mental + 2);

    /* если в запасе ещё есть дополнительные действия, ход не перейдёт */
    var passKeepsTurn = p.extraActions > 1;
    if (passKeepsTurn) {
      events.push(p.name + ' тратит действие на пропуск и восстанавливает менталку: ' +
        beforePass + ' стало ' + p.mental + ' из ' + p.maxMental +
        '. Осталось дополнительных действий: ' + (p.extraActions - 1) + '.');
    } else {
      events.push(p.name + ' пропускает ход и восстанавливает менталку: ' +
        beforePass + ' стало ' + p.mental + ' из ' + p.maxMental + '.');
    }`;

if (!s.includes(old)) throw new Error('не найдено сообщение о пропуске');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('сообщение о пропуске учитывает дополнительные действия');
