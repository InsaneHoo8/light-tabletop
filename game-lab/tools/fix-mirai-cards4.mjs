import fs from 'node:fs';

const p = 'game-lab/arena/cards.js';
let lines = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n').split('\n');

const start = lines.findIndex(function (l) { return l.indexOf("id: 'shantazh'") >= 0; });
if (start < 0) throw new Error('не найден шантаж');

/* после строки второго режима вставляем закрытия modes и объекта способности */
let idx = start;
while (idx < lines.length && lines[idx].indexOf("цель получает шесть урона") < 0) idx++;
if (idx >= lines.length) throw new Error('не найден второй режим шантажа');

lines.splice(idx + 1, 0, '      ] }', '    ]');

fs.writeFileSync(p, lines.join('\n'), 'utf8');
console.log('шантаж закрыт корректно');
