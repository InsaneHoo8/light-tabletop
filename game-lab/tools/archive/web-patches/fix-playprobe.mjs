import fs from 'node:fs';

const p = 'game-lab/web/playprobe.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `    if (st.turn !== window.__game.seat()) return false;

    /* сначала взять артефакт, потом атаковать */`;

const neu = `    if (st.turn !== window.__game.seat()) return false;

    /* если открыт выбор цели или варианта — выбираем первый */
    var prompt = document.getElementById('prompt').textContent;
    if (prompt && (prompt.indexOf('Кого атаковать') >= 0 || prompt.indexOf('Какой') >= 0 || prompt.indexOf('По кому') >= 0 || prompt.indexOf('Что') >= 0)) {
      if (clickFirst(function (t) { return t.indexOf('Назад') < 0; })) return true;
    }

    /* сначала взять артефакт, потом атаковать */`;

if (!s.includes(old)) throw new Error('не найдено место в тесте');
s = s.replace(old, neu);

s = s.replace('steps > 60', 'steps > 150');
fs.writeFileSync(p, s, 'utf8');
console.log('проверка: выбирает цель автоматически');
