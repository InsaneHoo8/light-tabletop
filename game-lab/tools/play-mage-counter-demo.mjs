import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');
const D = require('../arena/game-data.js');

const SEED = 20261227;
const CHARS = ['mag', 'etkora', 'glyuk', 'grigori'];
const HANDS = {
  mag: ['singulyarnost', 'proryv', 'vspyshka', 'illyuzii', 'haos'],
  etkora: ['pozhiranie', 'psi', 'kontrol', 'volna', 'klinok'],
  glyuk: ['vzlom', 'virus', 'podmena', 'ddos'],
  grigori: ['byurokrat', 'sankcii', 'prinuzhdenie', 'ukaz']
};

const s = E.newGame({ count: 4, seed: SEED, chars: CHARS, humanIdx: -1 });
const pendingPicks = {};
for (const id of Object.keys(HANDS)) pendingPicks[id] = HANDS[id].slice();
while (s.phase === 'pick') {
  const who = s.players[s.pickOrder[s.pickIndex]];
  const id = pendingPicks[who.charId].shift();
  const r = E.pickAbility(s, id);
  if (!r.ok) throw new Error('draft: ' + r.text);
}
const startSeat = Math.abs(SEED) % 4;
s.turn = startSeat;
console.log('Старт: ' + s.players[startSeat].name + '. Руки: ' + s.players.map(p => p.name + ' [' + p.abilities.map(a => a.name).join(', ') + ']').join('; '));

function abilityIndex(p, id) { return p.abilities.findIndex(a => a.id === id); }
function mageIdx() { return s.players.findIndex(p => p.charId === 'mag' && p.alive); }
function canPay(p, ab) { return p.mana >= (ab.cost + (p.tax || 0)); }

function tryTake() {
  const p = E.me(s);
  if (p.tookArtifact || p.noTakeArtifacts) return null;
  if (p.hand.length >= p.artifactLimit) return null;
  if (!(s.deck.length || s.oldDiscard.length || s.newDiscard.length)) return null;
  return E.apply(s, 'take', {});
}

function tryUse(id, opts) {
  const p = E.me(s);
  const i = abilityIndex(p, id);
  if (i < 0) return null;
  const ab = p.abilities[i];
  if (!canPay(p, ab)) return null;
  if (opts && opts.when && !opts.when(p, ab)) return null;
  const picks = { ability: i };
  if (opts && opts.target !== undefined) picks.target = opts.target;
  if (opts && opts.mode !== undefined) picks.mode = opts.mode;
  const r = E.apply(s, 'ability', picks);
  return r.ok ? r : { ok: false, text: r.text };
}

function counterMove() {
  const p = E.me(s);
  const mi = mageIdx();
  if (mi < 0) return null;
  const mage = s.players[mi];

  if (p.charId === 'etkora') {
    let r = tryUse('pozhiranie', { target: mi });
    if (r && r.ok) return r;
    r = tryUse('psi', { target: mi, when: () => mage.abilities.length > 0 });
    if (r && r.ok) return r;
    r = tryUse('kontrol', { target: mi, mode: 1, when: () => mage.abilities.length > 0 || mage.hand.length > 0 });
    if (r && r.ok) return r;
    r = tryUse('volna');
    if (r && r.ok) return r;
    r = tryUse('klinok', { target: mi });
    if (r && r.ok) return r;
    r = tryUse('boli', { target: mi });
    if (r && r.ok) return r;
    return null;
  }

  if (p.charId === 'glyuk') {
    let r = tryUse('virus', { target: mi, when: () => mage.abilities.length > 0 || mage.hand.length > 0 });
    if (r && r.ok) return r;
    r = tryUse('vzlom', { target: mi, when: () => mage.abilities.length > 0 });
    if (r && r.ok) return r;
    r = tryUse('podmena', { target: mi, when: () => mage.hand.length > 0 });
    if (r && r.ok) return r;
    return null;
  }

  if (p.charId === 'grigori') {
    let r = tryUse('byurokrat', { target: mi });
    if (r && r.ok) return r;
    r = tryUse('sankcii', { target: mi });
    if (r && r.ok) return r;
    r = tryUse('prinuzhdenie', { target: mi });
    if (r && r.ok) return r;
    r = tryUse('ukaz');
    if (r && r.ok) return r;
    return null;
  }

  if (p.charId === 'mag') {
    let r = tryUse('proryv');
    if (r && r.ok) return r;
    const target = (s.players.find(q => q.charId === 'etkora' && q.alive) || s.players.find(q => q.charId === 'glyuk' && q.alive) || s.players.find(q => q.charId === 'grigori' && q.alive) || null);
    if (!target) return null;
    r = tryUse('singulyarnost', { target: target.idx });
    if (r && r.ok) return r;
    r = tryUse('vspyshka', { target: target.idx });
    if (r && r.ok) return r;
    const mode = p.hp <= 14 ? 1 : (p.mana < 4 ? 2 : 0);
    r = tryUse('haos', { mode: mode });
    if (r && r.ok) return r;
    r = tryUse('illyuzii', { when: () => p.shield <= 0 && p.hp < p.maxHp });
    if (r && r.ok) return r;
    return null;
  }

  return null;
}

let guard = 0;
const log = [];
while (!E.isOver(s) && guard++ < 5000) {
  if (s.phase !== 'main') break;
  const p = E.me(s);
  const beforeTurn = s.turn;
  let r = null;

  r = tryTake();
  if (r && r.ok) { log.push('[' + s.round + '] ' + p.name + ': ' + r.text); continue; }

  r = counterMove();
  if (r && r.ok) {
    log.push('[' + s.round + '] ' + p.name + ': ' + r.text);
    continue;
  }

  const mv = E.botMove(s, 0) || { action: 'pass', picks: {} };
  r = E.apply(s, mv.action, mv.picks);
  if (r.ok) {
    log.push('[' + s.round + '] ' + p.name + ': ' + r.text);
    continue;
  }
  break;
}

console.log('\n=== ХОД ПАРТИИ ===');
for (const line of log) console.log(line);
console.log('\n=== ИТОГ ===');
console.log('Партия окончена: ' + E.isOver(s) + ', кругов: ' + s.round);
if (s.winner !== null) console.log('Победитель: ' + s.players[s.winner].name);
console.log(s.players.map(p => p.name + ': ' + (p.alive ? 'жив, ' + p.hp + ' hp, ' + p.mana + ' энергии' : 'выбыл') + ', рука: ' + p.abilities.map(a => a.name).join(', ')).join('\n'));
