import fs from 'node:fs';

/* 1. HTML: выбор числа игроков между персонажем и настройками */
const hp = 'game-lab/web/index.html';
let h = fs.readFileSync(hp, 'utf8').replace(/\r\n/g, '\n');
if (!h.includes('name="player-count"')) {
  const anchor = '    <fieldset class="opts">\n      <legend>Настройки</legend>';
  if (!h.includes(anchor)) throw new Error('не найден блок настроек');
  const block = `    <fieldset class="opts player-count">
      <legend>Игроков за столом</legend>
      <p>
        <label><input type="radio" name="player-count" value="3"> 3 игрока</label>
        <label><input type="radio" name="player-count" value="4" checked> 4 игрока</label>
        <label><input type="radio" name="player-count" value="5"> 5 игроков</label>
        <label><input type="radio" name="player-count" value="6"> 6 игроков</label>
      </p>
    </fieldset>

`;
  h = h.replace(anchor, block + anchor);
  fs.writeFileSync(hp, h, 'utf8');
  console.log('html: выбор числа игроков добавлен');
}

/* 2. app.js */
const ap = 'game-lab/web/app.js';
let a = fs.readFileSync(ap, 'utf8').replace(/\r\n/g, '\n');
let n = 0;
function rep(old, neu, label) {
  if (!a.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  a = a.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* helper выбора количества */
rep(`  var chosenIndex = 0;      /* закреплённый выбор */`,
  `  function selectedPlayerCount() {
    var checked = document.querySelector('input[name="player-count"]:checked');
    var count = checked ? Number(checked.value) : 4;
    if (!count || count < 3 || count > 6) count = 4;
    return count;
  }

  var chosenIndex = 0;      /* закреплённый выбор */`,
  'функция выбора числа игроков');

/* resume */
rep(`    state = E.newGame({ count: 4, seed: data.seed, chars: data.chars, fairBots: true, humanIdx: data.seat === undefined ? 0 : data.seat });`,
  `    var savedCount = data.chars && data.chars.length ? data.chars.length : 4;
    state = E.newGame({ count: savedCount, seed: data.seed, chars: data.chars, fairBots: true, humanIdx: data.seat === undefined ? 0 : data.seat });`,
  'восстановление партии с сохранённым числом игроков');

/* startGame */
rep(`  function startGame() {
    var idx = selectedIndex();
    var seed = Math.floor(Math.random() * 1000000);
    var myChar;`,
  `  function startGame() {
    var idx = selectedIndex();
    var count = selectedPlayerCount();
    var seed = Math.floor(Math.random() * 1000000);
    var myChar;`,
  'чтение числа игроков при старте');

rep(`    var botsLine = shuffleIds(others, seed).slice(0, 3);
    var seat = Math.floor(Math.random() * 4);`,
  `    var botsLine = shuffleIds(others, seed).slice(0, count - 1);
    var seat = Math.floor(Math.random() * count);`,
  'состав и место за столом по числу игроков');

rep(`    state = E.newGame({ count: 4, seed: seed, chars: lineup, fairBots: true, humanIdx: seat });`,
  `    state = E.newGame({ count: count, seed: seed, chars: lineup, fairBots: true, humanIdx: seat });`,
  'создание партии с выбранным числом игроков');

rep(`    say('Сбор руки. Вы играете за ' + myChar.full + '. Против вас трое. Клавиша S — состояние стола, H — помощь.');`,
  `    say('Сбор руки. Вы играете за ' + myChar.full + '. Игроков за столом: ' + count + '. Клавиша S — состояние стола, H — помощь.');`,
  'объявление числа игроков при старте');

rep(`  function startSeat() {
    return Math.abs(seedUsed || 0) % 4;
  }`,
  `  function startSeat() {
    var cnt = state && state.players ? state.players.length : 4;
    return Math.abs(seedUsed || 0) % cnt;
  }`,
  'первый ход по числу игроков');

rep(`    var fresh = E.newGame({ count: 4, seed: seedUsed, chars: charsUsed, fairBots: true, humanIdx: human });`,
  `    var fresh = E.newGame({ count: charsUsed && charsUsed.length ? charsUsed.length : 4, seed: seedUsed, chars: charsUsed, fairBots: true, humanIdx: human });`,
  'отмена выбора с правильным числом игроков');

fs.writeFileSync(ap, a, 'utf8');
console.log('правок app: ' + n);

/* 3. EN UI */
const up = 'game-lab/i18n/en-ui.js';
let u = fs.readFileSync(up, 'utf8').replace(/\r\n/g, '\n');
const adds = {
  'Игроков за столом': 'Players at the table',
  '3 игрока': '3 players',
  '4 игрока': '4 players',
  '5 игроков': '5 players',
  '6 игроков': '6 players',
  '. Игроков за столом: ': '. Players at the table: ',
  '. Клавиша S — состояние стола, H — помощь.': '. Key S — table state, H — help.'
};
let extra = '';
for (const [ru, val] of Object.entries(adds)) {
  if (u.includes("'" + ru + "'")) continue;
  extra += "  '" + ru + "': '" + val.replace(/'/g, "\\'") + "',\n";
}
if (extra) {
  const lb = u.lastIndexOf('};');
  let head = u.slice(0, lb);
  if (!head.trimEnd().endsWith(',')) head = head.trimEnd() + ',\n';
  u = head + extra + u.slice(lb);
  fs.writeFileSync(up, u, 'utf8');
  console.log('EN UI ключи добавлены');
}
