import fs from 'node:fs';

const p = 'game-lab/web/selftest.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

/* проверку сохранения переносим до принудительного конца боя */
const marker = "        steps.push('записей журнала: ' + document.querySelectorAll('#log li').length);";
const insert = marker + `

        var savedRaw = localStorage.getItem('light-tabletop-save');
        steps.push('сохранение: ' + (savedRaw ? 'ведётся' : 'нет'));`;

if (s.includes(insert)) {
  console.log('уже перенесено');
} else if (s.includes(marker)) {
  s = s.replace(marker, insert);
  /* старое место проверки убираем */
  s = s.replace(/        \/\* проверяем сохранение: делаем ход и смотрим, что оно записалось \*\/\n        var savedRaw = localStorage.getItem\('light-tabletop-save'\);\n        steps.push\('сохранение: ' \+ \(savedRaw \? 'ведётся' : 'нет'\)\);\n\n/, '');
  fs.writeFileSync(p, s, 'utf8');
  console.log('проверка сохранения перенесена');
} else {
  console.log('не найдено место');
}
