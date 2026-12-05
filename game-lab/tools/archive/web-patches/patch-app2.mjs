import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

let n = 0;
function rep(old, neu, label) {
  if (!s.includes(old)) throw new Error('НЕ НАЙДЕНО: ' + label);
  s = s.replace(old, neu);
  n++;
  console.log('ok: ' + label);
}

/* ---------- звук ---------- */
rep(`  var saidOver = false;`,
  `  var saidOver = false;
  var soundOn = false;
  var audioCtx = null;

  function beep(freq, ms, volume) {
    if (!soundOn) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.frequency.value = freq;
      osc.type = 'sine';
      gain.gain.value = volume || 0.06;
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      var now = audioCtx.currentTime;
      osc.start(now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + ms / 1000);
      osc.stop(now + ms / 1000);
    } catch (e) { /* звук не критичен */ }
  }

  /* какой звук соответствует сообщению */
  function cue(text) {
    if (!soundOn || !text) return;
    if (/получает \\d/.test(text)) beep(180, 90);
    else if (/щит/i.test(text)) beep(520, 70);
    else if (/восстанавливает|лечит/i.test(text)) beep(700, 90);
    else if (/выбыл|погиб|окончена/i.test(text)) beep(110, 260, 0.09);
    else if (/берёт|применяет|применяет/i.test(text)) beep(380, 50, 0.04);
  }`,
  'звук');

/* звук на каждое сообщение */
rep(`  function say(text) {
    lastMessage = text;`,
  `  function say(text) {
    lastMessage = text;
    cue(text);`,
  'звук в озвучке');

/* ---------- экран итогов ---------- */
rep(`  /* ---------- стол ---------- */`,
  `  function showResult() {
    var p = state.players[human];
    var lines = [];
    lines.push(state.winner === human ? 'Вы победили.' : (state.winner === null ? 'Все выбыли, ничья.' : 'Победил ' + state.players[state.winner].name + '.'));
    lines.push('Кругов: ' + state.round + '.');
    lines.push('Ваш итог: ' + (p.alive ? 'остались живы с ' + p.hp + ' здоровья' : 'выбыли') + '.');
    var survived = state.players.filter(function (q) { return q.alive; });
    if (survived.length) lines.push('На столе ещё: ' + survived.map(function (q) { return q.name + ' ' + q.hp; }).join(', ') + '.');
    say(lines.join(' ') + ' Клавиша N — новый бой.');
  }

  /* ---------- стол ---------- */`,
  'экран итогов');

/* вызов экрана итогов вместо одного сообщения */
rep(`      if (!saidOver) {
        saidOver = true;
        say(E.statusText(state) + ' Клавиша N — новый бой.');
      }`,
  `      if (!saidOver) {
        saidOver = true;
        showResult();
      }`,
  'показ итогов');

/* ---------- память настроек ---------- */
rep(`  var autoBox = document.getElementById('auto-bots');
  if (autoBox) {
    autoBox.checked = true;
    autoBox.addEventListener('change', function () { autoBots = autoBox.checked; });
  }`,
  `  var autoBox = document.getElementById('auto-bots');
  var soundBox = document.getElementById('sound-on');

  try {
    if (localStorage.getItem('autoBots') === '0') autoBots = false;
    if (localStorage.getItem('soundOn') === '1') soundOn = true;
  } catch (e) { /* приватный режим — не страшно */ }

  if (autoBox) {
    autoBox.checked = autoBots;
    autoBox.addEventListener('change', function () {
      autoBots = autoBox.checked;
      try { localStorage.setItem('autoBots', autoBots ? '1' : '0'); } catch (e) {}
    });
  }

  if (soundBox) {
    soundBox.checked = soundOn;
    soundBox.addEventListener('change', function () {
      soundOn = soundBox.checked;
      try { localStorage.setItem('soundOn', soundOn ? '1' : '0'); } catch (e) {}
      if (soundOn) beep(600, 80);
    });
  }`,
  'память настроек');

/* клавиша M — звук */
rep(`    if (key === 'h') {`, `    if (key === 'm') {
      soundOn = !soundOn;
      if (soundBox) soundBox.checked = soundOn;
      try { localStorage.setItem('soundOn', soundOn ? '1' : '0'); } catch (e) {}
      say(soundOn ? 'Звуковые сигналы включены.' : 'Звуковые сигналы выключены.');
      if (soundOn) beep(600, 80);
      return;
    }

    if (key === 'h') {`, 'клавиша M');

/* ---------- тестовый доступ к состоянию ---------- */
rep(`  say('Экран выбора персонажа.`,
  `  if (location.search.indexOf('selftest') >= 0) {
    window.__game = {
      state: function () { return state; },
      finish: function () { render(); renderActions(); }
    };
  }

  say('Экран выбора персонажа.`,
  'тестовый доступ');

fs.writeFileSync(p, s, 'utf8');
console.log('правок: ' + n);
