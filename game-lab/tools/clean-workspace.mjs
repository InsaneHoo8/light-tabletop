/* Убирает из рабочей папки репозитория посторонние файлы, накопившиеся от старых задач.
   Всё переносится в соседнюю папку default-workspace-archive, проект остаётся на месте.

   node game-lab/tools/clean-workspace.mjs [--move]
*/

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const ARCHIVE = path.join(path.dirname(ROOT), 'default-workspace-archive');

const KEEP_FILES = new Set([
  '.gitattributes',
  '.gitignore',
  'AGENTS.md',
  'CHANGELOG.md',
  'README.md'
]);

const KEEP_DIRS = new Set([
  '.git',
  '.github',
  'game-lab'
]);

const move = process.argv.includes('--move');

const entries = fs.readdirSync(ROOT, { withFileTypes: true });
const junk = [];

for (const entry of entries) {
  if (entry.isDirectory()) {
    if (!KEEP_DIRS.has(entry.name)) junk.push(entry.name);
  } else if (entry.isFile()) {
    if (!KEEP_FILES.has(entry.name)) junk.push(entry.name);
  }
}

console.log('посторонних записей: ' + junk.length);
junk.slice(0, 15).forEach(function (name) { console.log('  ' + name); });

if (!move) {
  console.log('это только проверка. запустите с --move, чтобы перенести');
  process.exit(0);
}

fs.mkdirSync(ARCHIVE, { recursive: true });

let moved = 0;
for (const name of junk) {
  const from = path.join(ROOT, name);
  const to = path.join(ARCHIVE, name);

  if (fs.existsSync(to)) {
    console.log('пропущено (уже есть в архиве): ' + name);
    continue;
  }

  fs.renameSync(from, to);
  moved++;
}

console.log('перенесено: ' + moved + ' в ' + ARCHIVE);
