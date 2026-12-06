import fs from 'node:fs';

const p = '.github/workflows/pages.yml';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `        - name: Собрать бандл из движка
          run: node game-lab/web/build.mjs
`;

const neu = `        - name: Собрать бандл из движка
          run: node game-lab/web/build.mjs

        - name: Собрать страницы правил и лора
          run: node game-lab/tools/gen-web-pages.mjs

        - name: Собрать английскую версию
          run: node game-lab/tools/build-en.mjs

        - name: Проверить английские сообщения
          run: node game-lab/tools/check-en.mjs 10
`;

if (!s.includes(old)) throw new Error('не найден шаг сборки бандла');
if (!s.includes('build-en.mjs')) {
  s = s.replace(old, neu);
  fs.writeFileSync(p, s, 'utf8');
  console.log('workflow: добавлены сборка страниц, английской версии и проверка');
} else {
  console.log('уже есть');
}
