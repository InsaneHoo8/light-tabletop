import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');

const GAMES = Number(process.env.GAMES || 30);
const SEED0 = 20261227;
const LOG_SEED = process.env.LOG_SEED ? Number(process.env.LOG_SEED) : null;
const NO_COUNTERS = process.env.NO_COUNTERS === '1';
const RAZRYV_SELF = process.env.RAZRYV_SELF === '1';
const RAZRYV_SELF_DMG = process.env.RAZRYV_SELF_DMG ? Number(process.env.RAZRYV_SELF_DMG) : 4;
const CHARS = ['mag', 'etkora', 'glyuk', 'grigori'];
const HANDS = {
  mag: ['razryv', 'haos', 'proryv', 'singulyarnost', 'illyuzii'],
  etkora: ['pozhiranie', 'psi', 'kontrol', 'volna', 'klinok'],
  glyuk: ['vzlom', 'virus', 'podmena', 'ddos'],
  grigori: ['byurokrat', 'sankcii', 'prinuzhdenie', 'ukaz']
};

function playGame(seed) {
  const s = E.newGame({ count: 4, seed, chars: CHARS, humanIdx: -1 });
  const picks = {};
  for (const id of Object.keys(HANDS)) picks[id] = HANDS[id].slice();
  while (s.phase === 'pick') {
    const who = s.players[s.pickOrder[s.pickIndex]];
    const r = E.pickAbility(s, picks[who.charId].shift());
    if (!r.ok) throw new Error('draft: ' + r.text);
  }
  s.turn = Math.abs(seed) % 4;
  const mageIdx = s.players.findIndex(p => p.charId === 'mag');
  const stats = {
    seed, start: s.players[s.turn].charId, rounds: 0, winner: null,
    mageWin: false, mageAlive: false, mageExchanges: 0,
    razryvCast: false, sevenAll: 0, singAfterSeven: false
  };
  let razryvWindow = false;
  let gameSevenAll = false;

  function applyNow(action, chosen) {
    const actor = E.me(s);
    const actorIdx = actor.idx;
    let abId = null;
    let artId = null;
    if (action === 'ability' && chosen.ability !== undefined) {
      const ab = actor.abilities[Number(chosen.ability)];
      if (ab) abId = ab.id;
    }
    if (action === 'useArtifact' && chosen.artifact !== undefined) artId = actor.hand[Number(chosen.artifact)];
    const r = E.apply(s, action, chosen);
    if (r && r.ok) {
      if (LOG_SEED === seed) console.log('[log r' + s.round + '] ' + actor.name + ': ' + action + ' ' + (abId || artId || '') + ' :: ' + r.text);
      if (actorIdx === mageIdx) {
        if (abId === 'razryv') { stats.razryvCast = true; razryvWindow = true; }
        if (razryvWindow && ((abId === 'haos' && chosen.mode === 0) || (action === 'useArtifact' && artId === 'roy'))) {
          stats.sevenAll++;
          gameSevenAll = true;
          razryvWindow = false;
        }
        if (abId === 'singulyarnost' && gameSevenAll) stats.singAfterSeven = true;
        if (action === 'exchange') stats.mageExchanges++;
      }
      if (!E.isOver(s) && E.me(s).idx !== mageIdx) razryvWindow = false;
      if (E.isOver(s)) razryvWindow = false;
    }
    return r;
  }

  function idxOf(id) { return E.me(s).abilities.findIndex(a => a.id === id); }
  function tryUse(id, opts) {
    const p = E.me(s);
    const i = idxOf(id);
    if (i < 0) return null;
    const ab = p.abilities[i];
    if (p.mana < (ab.cost + (p.tax || 0))) return null;
    if (opts && opts.when && !opts.when(p, ab)) return null;
    const chosen = { ability: i };
    if (opts && opts.target !== undefined) chosen.target = opts.target;
    if (opts && opts.mode !== undefined) chosen.mode = opts.mode;
    return applyNow('ability', chosen);
  }

  function mageIdxAlive() { return s.players.findIndex(p => p.charId === 'mag' && p.alive); }

  function tryTake() {
    const p = E.me(s);
    if (p.tookArtifact || p.noTakeArtifacts) return null;
    if (p.hand.length >= p.artifactLimit) return null;
    if (!(s.deck.length || s.oldDiscard.length || s.newDiscard.length)) return null;
    return applyNow('take', {});
  }

  function topUp(need, avoidRoy) {
    const p = E.me(s);
    if (p.mana >= need) return null;
    if (idxOf('proryv') >= 0 && p.mana < p.maxMana) {
      const r = tryUse('proryv');
      if (r && r.ok) return r;
    }
    if (p.mana < need && p.hand.length) {
      let list = p.hand.map((id, i) => ({ id, i, trade: E.artifactById(id).trade }));
      if (avoidRoy) {
        const noRoy = list.filter(x => x.id !== 'roy');
        if (noRoy.length) list = noRoy;
      }
      list.sort((a, b) => b.trade - a.trade);
      if (list.length) {
        const r = applyNow('exchange', { artifact: list[0].i });
        if (r && r.ok) return r;
      }
    }
    return null;
  }

  function selfLethal(p, amount, pierce) {
    if (p.blockNext > 0) return false;
    let dmg = amount;
    if (p.reduce > 0) dmg = Math.max(1, dmg - p.reduce);
    if (!pierce) dmg = Math.max(0, dmg - (p.shield || 0));
    return dmg >= p.hp;
  }

  function mageMove() {
    const p = E.me(s);
    const has = id => idxOf(id) >= 0;
    const roy = p.hand.indexOf('roy');
    const royArt = roy >= 0 ? E.artifactById('roy') : null;
    const royCost = royArt ? (royArt.world === p.world ? 0 : royArt.cost) : 999;
    const canRoy = roy >= 0 && p.noArtifacts === 0 && p.mental >= royCost;

    /* восстанавливаем энергию, если не на максимуме */
    if (has('proryv') && p.mana < p.maxMana) {
      const r = tryUse('proryv');
      if (r && r.ok) return r;
    }

    /* после Разрыва: бьём Хаосом или Роем */
    if (p.extraActions > 0) {
      if (canRoy) {
        const r = applyNow('useArtifact', { artifact: roy });
        if (r && r.ok) return r;
      }
      if (has('haos')) {
        if (p.mana < 2) {
          const r = topUp(2, !canRoy && roy >= 0);
          if (r) return r;
        }
        const r = tryUse('haos', { mode: 0 });
        if (r && r.ok) return r;
      }
    }

    /* сначала Разрыв */
    if (has('razryv')) {
      if (RAZRYV_SELF && selfLethal(p, RAZRYV_SELF_DMG, false)) return null;
      if (p.mana < 4) {
        const r = topUp(4);
        if (r) return r;
      }
      const r = tryUse('razryv');
      if (r && r.ok) return r;
    }

    /* затем Сингулярность по опасной цели */
    if (has('singulyarnost')) {
      if (p.mana < 4) {
        const r = topUp(4);
        if (r) return r;
      }
      const target = s.players.find(q => q.charId === 'etkora' && q.alive) ||
        s.players.find(q => q.charId === 'glyuk' && q.alive) ||
        s.players.find(q => q.charId === 'grigori' && q.alive);
      if (target && p.mana >= 4) {
        const r = tryUse('singulyarnost', { target: target.idx });
        if (r && r.ok) return r;
      }
    }
    return null;
  }

  function counterMove() {
    const p = E.me(s);
    const mi = mageIdxAlive();
    if (mi < 0) return null;
    const mage = s.players[mi];
    const target = mi;

    if (p.charId === 'etkora') {
      let r = tryUse('pozhiranie', { target });
      if (r && r.ok) return r;
      r = tryUse('psi', { target, when: () => mage.abilities.length > 0 });
      if (r && r.ok) return r;
      r = tryUse('kontrol', { target, mode: 1, when: () => mage.abilities.length > 0 || mage.hand.length > 0 });
      if (r && r.ok) return r;
      r = tryUse('volna');
      if (r && r.ok) return r;
      r = tryUse('klinok', { target });
      if (r && r.ok) return r;
      return null;
    }
    if (p.charId === 'glyuk') {
      let r = tryUse('virus', { target, when: () => mage.abilities.length > 0 || mage.hand.length > 0 });
      if (r && r.ok) return r;
      r = tryUse('vzlom', { target, when: () => mage.abilities.length > 0 });
      if (r && r.ok) return r;
      r = tryUse('podmena', { target, when: () => mage.hand.length > 0 });
      if (r && r.ok) return r;
      return null;
    }
    if (p.charId === 'grigori') {
      let r = tryUse('byurokrat', { target });
      if (r && r.ok) return r;
      r = tryUse('sankcii', { target });
      if (r && r.ok) return r;
      r = tryUse('prinuzhenie', { target });
      if (r && r.ok) return r;
      r = tryUse('ukaz');
      if (r && r.ok) return r;
      return null;
    }
    return null;
  }

  let guard = 0;
  while (!E.isOver(s) && guard++ < 5000) {
    if (s.phase !== 'main') break;
    const actor = E.me(s);
    let r = tryTake();
    if (r && r.ok) continue;

    r = actor.charId === 'mag' ? mageMove() : (NO_COUNTERS ? null : counterMove());
    if (r && r.ok) continue;

    const mv = E.botMove(s, 0) || { action: 'pass', picks: {} };
    r = applyNow(mv.action, mv.picks);
    if (r && r.ok) continue;
    break;
  }

  stats.rounds = s.round;
  stats.winner = s.winner;
  stats.mageWin = s.winner === mageIdx;
  stats.mageAlive = s.players[mageIdx].alive;
  return stats;
}

const all = [];
for (let i = 0; i < GAMES; i++) {
  const st = playGame(SEED0 + i);
  all.push(st);
  console.log(((i + 1) + '. seed=' + st.seed + ' старт=' + st.start + ' победитель=' + (st.winner === null ? 'ничья' : CHARS[st.winner]) + ' кругов=' + st.rounds +
    ' маг=' + (st.mageWin ? 'выиграл' : (st.mageAlive ? 'жив' : 'выбыл')) +
    ' разрыв=' + (st.razryvCast ? 'да' : 'нет') + ' 7всем=' + st.sevenAll + ' сингулярность_после=' + (st.singAfterSeven ? 'да' : 'нет') +
    ' обменов=' + st.mageExchanges));
}

const wins = {};
for (const st of all) if (st.winner !== null) wins[CHARS[st.winner]] = (wins[CHARS[st.winner]] || 0) + 1;
console.log('\n=== ИТОГ ===');
console.log('Партий: ' + all.length);
console.log('Победы: ' + JSON.stringify(wins));
console.log('Побед Мага: ' + all.filter(x => x.mageWin).length + ' из ' + all.length);
console.log('Партий с Разрывом: ' + all.filter(x => x.razryvCast).length);
console.log('Партий с 7 всем: ' + all.filter(x => x.sevenAll > 0).length);
console.log('Партий с 7 всем и затем Сингулярностью: ' + all.filter(x => x.singAfterSeven).length);
console.log('Средняя длина: ' + (all.reduce((a, b) => a + b.rounds, 0) / all.length).toFixed(1).replace('.', ','));
console.log('Средние обмены Мага за партию: ' + (all.reduce((a, b) => a + b.mageExchanges, 0) / all.length).toFixed(1).replace('.', ','));
