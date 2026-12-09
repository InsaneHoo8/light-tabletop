import fs from 'node:fs';

/* 1. Функция перевода числительных в цифры */
const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');

if (a.includes('function digits(')) {
  console.log('функция digits уже есть');
} else {
  const anchor = `  /* ---------- озвучка ---------- */`;
  const helper = `  /* ---------- числа в описаниях ---------- */
  /* DIGITS_START */
  var NUM_WORDS = [
    ['одиннадцати', '11'], ['одиннадцать', '11'], ['двенадцати', '12'], ['двенадцать', '12'],
    ['один', '1'], ['одну', '1'], ['одна', '1'], ['одного', '1'], ['одной', '1'],
    ['два', '2'], ['две', '2'], ['двух', '2'], ['двум', '2'],
    ['три', '3'], ['трёх', '3'], ['тремя', '3'],
    ['четыре', '4'], ['четырёх', '4'], ['четырём', '4'],
    ['пять', '5'], ['пяти', '5'], ['пятью', '5'],
    ['шесть', '6'], ['шести', '6'], ['шестью', '6'],
    ['семь', '7'], ['семи', '7'], ['семью', '7'],
    ['восемь', '8'], ['восьми', '8'], ['восемью', '8'],
    ['девять', '9'], ['девяти', '9'], ['девятью', '9'],
    ['десять', '10'], ['десяти', '10'], ['десятью', '10']
  ];

  /* слова-числа заменяем цифрами: «три урона» — «3 урона» */
  function digits(text) {
    if (!text) return text;
    var out = String(text);
    for (var i = 0; i < NUM_WORDS.length; i++) {
      var word = NUM_WORDS[i][0];
      var value = NUM_WORDS[i][1];
      var re = new RegExp('(^|[^А-Яа-яЁё])' + word + '(?![А-Яа-яЁё])', 'gi');
      out = out.replace(re, function (match, before) { return before + value; });
    }
    return out;
  }
  /* DIGITS_END */

  /* ---------- озвучка ---------- */`;

  if (!a.includes(anchor)) throw new Error('не найдено место для функции');
  a = a.replace(anchor, helper);
  console.log('функция digits добавлена');
}

/* 2. Применяем в меню способностей и артефактов */
const uses = [
  ["label: ab.name + ', ' + cost + ' энергии' + (ab.desc ? '. ' + ab.desc : ''),",
   "label: ab.name + ', ' + cost + ' энергии' + (ab.desc ? '. ' + digits(ab.desc) : ''),"],
  ["label: art.name + ', ' + price + ' менталки' + (art.desc ? '. ' + art.desc : ''),",
   "label: art.name + ', ' + price + ' менталки' + (art.desc ? '. ' + digits(art.desc) : ''),"],
  ["b.textContent = (i + 1) + '. ' + ab.name + ', ' + cost + ' энергии' + (ab.desc ? '. ' + ab.desc : '');",
   "b.textContent = (i + 1) + '. ' + ab.name + ', ' + cost + ' энергии' + (ab.desc ? '. ' + digits(ab.desc) : '');"]
];

for (const [old, neu] of uses) {
  if (a.includes(old)) {
    a = a.replace(old, neu);
    console.log('применено: ' + old.slice(0, 40));
  }
}

/* 3. Пассивка в строке о персонаже — тоже цифрами */
const oldPassive = "'Пассивка: ' + c.passive;";
if (a.includes(oldPassive)) {
  a = a.replace(oldPassive, "'Пассивка: ' + digits(c.passive);");
  console.log('применено: пассивка в строке о персонаже');
}

fs.writeFileSync(ap, a, 'utf8');
