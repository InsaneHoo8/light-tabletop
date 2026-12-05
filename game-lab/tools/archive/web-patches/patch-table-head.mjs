import fs from 'node:fs';

const p = 'game-lab/web/index.html';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

if (s.includes('<th scope="col">Урон</th>')) {
  console.log('заголовок урона уже есть');
} else {
  const old = '          <th scope="col">Здоровье</th>';
  const neu = '          <th scope="col">Урон</th>\n          <th scope="col">Здоровье</th>';

  if (!s.includes(old)) throw new Error('не найден заголовок здоровья');
  s = s.replace(old, neu);

  const capOld = '<caption>Здоровье, щит, менталка и энергия всех участников</caption>';
  const capNew = '<caption>Урон обычной атаки, здоровье, щит, менталка и энергия всех участников</caption>';
  if (s.includes(capOld)) s = s.replace(capOld, capNew);

  fs.writeFileSync(p, s, 'utf8');
  console.log('заголовок урона добавлен');
}
