import fs from 'node:fs';

const p = 'game-lab/web/app.js';
let s = fs.readFileSync(p, 'utf8').replace(/\r\n/g, '\n');

const old = `  function shuffleIds(list, seed) {
    var arr = list.map(function (c) { return c.id; });
    var rnd = seed;
    for (var i = arr.length - 1; i > 0; i--) {
      rnd = (rnd * 1103515245 + 12345) & 0x7fffffff;
      var j = rnd % (i + 1);
      var t = arr[i];
      arr[i] = arr[j];
      arr[j] = t;
    }
    return arr;
  }`;

const neu = `  function shuffleIds(list, seed) {
    var arr = list.map(function (c) { return c.id; });

    /* нормальный генератор: прежний терял точность и почти не двигал последние элементы */
    var state = ((seed >>> 0) || 1);
    function nextRandom() {
      state = (state + 0x6D2B79F5) | 0;
      var t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }

    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(nextRandom() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }`;

if (!s.includes(old)) throw new Error('не найден shuffleIds');
s = s.replace(old, neu);
fs.writeFileSync(p, s, 'utf8');
console.log('перемешивание ботов исправлено');
