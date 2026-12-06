import fs from 'node:fs';

/* 1. workflow: проверять собранный английский бандл */
const wp = '.github/workflows/pages.yml';
let w = fs.readFileSync(wp, 'utf8').replace(/\r\n/g, '\n');

const oldStep = `      - name: Проверить английские сообщения
        run: node game-lab/tools/check-en.mjs 10
`;
const newStep = `      - name: Проверить английские сообщения
        run: node game-lab/tools/check-en-bundle.mjs 15

      - name: Проверить, что в английских файлах нет русского текста
        run: node game-lab/tools/build-en.mjs
`;
if (w.includes(oldStep)) {
  w = w.replace(oldStep, newStep);
  fs.writeFileSync(wp, w, 'utf8');
  console.log('workflow: проверка по собранному бандлу');
}

/* 2. README: английская версия */
const rp = 'README.md';
let r = fs.readFileSync(rp, 'utf8').replace(/\r\n/g, '\n');

const anchor = '**Как играть.**';
const add = `**Английская версия.** Под названием игры есть ссылка «English version» — она ведёт на английскую страницу игры, у правил и лора свои переключатели языка. Английские файлы собираются командой \`node game-lab/tools/build-en.mjs\` из тех же данных и движка: имена и описания карт берутся из словарей \`game-lab/i18n\`, описания способностей собираются из игровых операций, сообщения движка переводятся по правилам из \`game-lab/i18n/en-engine.js\`. Проверка: \`node game-lab/tools/check-en-bundle.mjs\` — играет партии и падает, если в текстах остался русский.

`;

if (!r.includes('Английская версия')) {
  if (!r.includes(anchor)) throw new Error('не найден раздел «Как играть»');
  r = r.replace(anchor, add + anchor);
  fs.writeFileSync(rp, r, 'utf8');
  console.log('README: добавлена английская версия');
}
