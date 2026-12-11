import fs from 'node:fs';

const p = 'game-lab/tools/publish.mjs';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = "run(['add', '-A']);";

const neu = `/* в коммит попадают только файлы проекта: посторонние файлы в рабочей папке не мешают */
run(['add', 'game-lab']);
run(['add', '.github']);
run(['add', 'README.md', 'CHANGELOG.md', 'AGENTS.md', '.gitignore', '.gitattributes']);`;

if (!s.includes(old)) throw new Error('не найдена команда git add');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('публикация: в коммит идут только файлы проекта');
