import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const E = require('../arena/engine.js');
const D = require('../arena/game-data.js');

const ALL_CHARS = ['mirai', 'hrom', 'glyuk', 'borya', 'lyusya', 'grigori', 'mag', 'grog', 'zhulien', 'omnis', 'heil', 'etkora'];
const HANDS = {
  mirai: ['podkup', 'audit', 'vrazhdebnoe', 'shantazh'],
  hrom: ['overdrive', 'titan', 'shoker', 'sudnyi'],
  glyuk: ['vzlom', 'virus', 'ddos', 'peregruzka'],
  borya: ['peregar', 'barrier', 'pyanaya', 'vihr'],
  lyusya: ['strim', 'hayp', 'raspakovka', 'otmena'],
  grigori: ['ukaz', 'sankcii', 'byurokrat', 'prinuzhdenie'],
  mag: ['razryv', 'haos', 'proryv', 'singulyarnost', 'illyuzii'],
  grog: ['regeneraciya', 'krovavaya', 'razmashistyi'],
  zhulien: ['luk', 'grabezh', 'dymovaya', 'lovkost'],
  omnis: ['scan', 'deinteg', 'peregruzka', 'turel', 'fazovyi'],
  heil: ['orbital', 'perenapravlenie', 'protivooskol', 'taran'],
  etkora: ['volna', 'pozhiranie', 'psi', 'kontrol', 'klinok']
};

const STYLES = {
  mirai: { aggro: 0.95, caution: 1.00, control: 1.08, greed: 1.00, mistakes: 0.04 },
  hrom: { aggro: 1.00, caution: 1.05, control: 0.85, greed: 0.90, mistakes: 0.04 },
  glyuk: { aggro: 0.95, caution: 0.90, control: 1.20, greed: 1.00, mistakes: 0.04 },
  borya: { aggro: 1.05, caution: 1.10, control: 0.85, greed: 0.90, mistakes: 0.04 },
  lyusya: { aggro: 1.00, caution: 0.95, control: 1.00, greed: 1.10, mistakes: 0.05 },
  grigori: { aggro: 0.90, caution: 1.05, control: 1.20, greed: 0.95, mistakes: 0.04 },
  mag: { aggro: 1.15, caution: 0.75, control: 0.95, greed: 1.10, mistakes: 0.03 },
  grog: { aggro: 1.10, caution: 1.00, control: 0.85, greed: 0.85, mistakes: 0.06 },
  zhulien: { aggro: 1.05, caution: 0.95, control: 0.95, greed: 1.05, mistakes: 0.05 },
  omnis: { aggro: 1.00, caution: 1.05, control: 1.10, greed: 1.00, mistakes: 0.03 },
  heil: { aggro: 0.90, caution: 1.20, control: 0.85, greed: 0.95, mistakes: 0.04 },
  etkora: { aggro: 1.00, caution: 1.00, control: 1.15, greed: 1.00, mistakes: 0.04 }
};

const CHAR_THREAT = {
  mirai: 1.00, hrom: 1.00, glyuk: 1.10, borya: 1.00, lyusya: 1.00,
  grigori: 1.10, mag: 1.35, grog: 1.05, zhulien: 1.05, omnis: 1.05,
  heil: 1.00, etkora: 1.15
};

const TARGET_DAMAGE_TYPES = {
  dmg: 1, dmgNoEnergy: 1, dmgMissing: 1, dmgMissingMental: 1, dmgDiff: 1,
  dmgBonusArtifacts: 1, dmgIfArtifacts: 1, shieldBreaker: 1, discardOrDamage: 1,
  drainHp: 1, dot: 1, taunt: 1
};

function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

function needsTarget(def) {
  if (!def) return false;
  if (def.target) return true;
  return (def.ops || []).some(o => o.who === 'target');
}

function hasShieldOp(card) {
  if (!card) return false;
  if ((card.ops || []).some(o => o.t === 'shield')) return true;
  return (card.modes || []).some(m => (m.ops || []).some(o => o.t === 'shield'));
}

function shieldCardsFull(p) {
  const maxCards = p.charId === 'heil' ? 2 : 1;
  return p.shield > 0 && p.shieldCards.length >= maxCards;
}

function selfDamageWouldKill(p, ops) {
  let hp = p.hp;
  let shield = p.shield || 0;
  let reduce = p.reduce || 0;
  for (const o of ops || []) {
    if (!o || o.t !== 'dmg') continue;
    if (o.who && o.who !== 'self') continue;
    let d = o.n || 0;
    if (!o.pierce) {
      const absorbed = Math.min(shield, d);
      shield -= absorbed; d -= absorbed;
    }
    if (d > 0 && reduce > 0) d = Math.max(1, d - reduce);
    if (d > 0) {
      if (d >= hp) return true;
      hp -= d;
    }
  }
  return false;
}

function hasTargetedDamage(def) {
  return (def.ops || []).some(o => TARGET_DAMAGE_TYPES[o.t] && o.who === 'target');
}

function isActiveReaction(ab) {
  return !!(ab && (ab.reflectLast || ab.cancelLast || ab.undoLastReturn));
}

function targetThreat(t) {
  let th = CHAR_THREAT[t.charId] || 1;
  th += 0.25 * (t.mana / Math.max(1, t.maxMana));
  th += 0.10 * (t.mental / Math.max(1, t.maxMental));
  th += 0.12 * Math.min(4, t.abilities.length);
  th += 0.08 * Math.min(6, t.hand.length);
  th += 0.05 * Math.min(10, t.shield);
  if (t.charId === 'mag' && t.mana >= 4) th += 0.35;
  if (t.hp / Math.max(1, t.maxHp) < 0.35) th += 0.15;
  return th;
}

function damageTargetWeight(t) {
  const th = targetThreat(t);
  return Math.max(0.35, 0.70 + 0.55 * (th - 0.8) + 0.45 * (1 - t.hp / Math.max(1, t.maxHp)));
}

function controlTargetWeight(t) {
  const th = targetThreat(t);
  return Math.max(0.35, 0.55 + 0.80 * (th - 0.8) + 0.20 * (t.mana / Math.max(1, t.maxMana)) +
    0.15 * Math.min(4, t.abilities.length) + 0.10 * Math.min(6, t.hand.length));
}

function supportTargetWeight(t) {
  return 0.45 + 0.65 * (1 - t.hp / Math.max(1, t.maxHp));
}

function totalAbilityCost(p, ab, def) {
  const raw = def.cost === undefined ? ab.cost : def.cost;
  let total = raw + (p.tax || 0);
  if (p.charId === 'hrom' && p.shield > 0) total = Math.max(0, total - 1);
  if (p.charId === 'etkora' && ab.stolen) total = Math.max(0, total - 1);
  return { raw, total };
}

function artifactPay(p, art, s) {
  let pay = art.world !== p.world ? art.cost : 0;
  if (s.freeArtifacts) pay = 0;
  if (p.antiArtifacts) pay = Math.max(0, pay - 2);
  if (p.charId === 'omnis' && pay > 0) pay = Math.max(0, pay - 1);
  if (p.charId === 'hrom' && p.shield > 0 && pay > 0) pay = Math.max(0, pay - 1);
  return pay;
}

function abilityEligible(s, p, ab, def) {
  if (ab.reaction && !isActiveReaction(ab)) return false;
  const raw = def.cost === undefined ? ab.cost : def.cost;
  if (s.forbidExpensive && raw >= s.forbidExpensive) return false;
  if (s.forbidAbilityMin && raw >= s.forbidAbilityMin) return false;
  if (p.noAbilities > 0 && !(def.ops || []).some(o => o.t === 'purge')) return false;
  const c = totalAbilityCost(p, ab, def);
  if (p.mana < c.total) return false;
  if (ab.requireArtifacts && p.hand.length < ab.requireArtifacts) return false;
  if (ab.needArtifacts && p.hand.length < ab.needArtifacts) return false;
  if (hasShieldOp(def) && shieldCardsFull(p)) return false;
  if (selfDamageWouldKill(p, def.ops || [])) return false;
  const ops = def.ops || [];
  if (ops.some(o => o.t === 'blockNext') && p.blockNext > 0) return false;
  const onlyHeal = ops.length && ops.every(o => o.t === 'heal' || o.t === 'shield' || o.t === 'blockNext');
  const anyDamage = ops.some(o => o.t === 'dmg' || o.t === 'shieldBreaker' || o.t === 'dmgDiff');
  if (onlyHeal && !anyDamage && p.hp >= p.maxHp) return false;
  if (ops.some(o => o.t === 'skip') && p.skipGivenThisTurn) return false;
  return true;
}

function artifactEligible(s, p, art) {
  if (p.noArtifacts > 0) return false;
  const pay = artifactPay(p, art, s);
  if (p.mental < pay) return false;
  if (s.forbidArtifactMin && art.cost >= s.forbidArtifactMin) return false;
  if (hasShieldOp(art) && shieldCardsFull(p)) return false;
  if (selfDamageWouldKill(p, art.ops || [])) return false;
  const ops = art.ops || [];
  if (ops.some(o => o.t === 'blockNext') && p.blockNext > 0) return false;
  const onlyHeal = ops.length && ops.every(o => o.t === 'heal' || o.t === 'shield' || o.t === 'blockNext');
  const anyDamage = ops.some(o => o.t === 'dmg' || o.t === 'shieldBreaker' || o.t === 'dmgDiff');
  if (onlyHeal && !anyDamage && p.hp >= p.maxHp) return false;
  if (ops.some(o => o.t === 'skip') && p.skipGivenThisTurn) return false;
  return true;
}

function legalAbilityTargets(s, p, ab, def) {
  let ts = E.playerTargets(s, p).map(x => x.index);
  if (ab.reflectLast || ab.undoLastReturn || ab.cancelLast) {
    ts = ts.filter(t => {
      const rec = p.lastHitBy && p.lastHitBy[t];
      if (!rec) return false;
      const total = typeof rec === 'number' ? rec : ((rec.hp || 0) + (rec.shield || 0) || rec.total || 0);
      return total > 0;
    });
  }
  if (p.scanBonusTarget !== null && p.scanBonusTarget !== undefined && !ab.freeAction) {
    ts = ts.filter(t => t === p.scanBonusTarget);
  }
  if (p.noTargetIdx !== null && p.noTargetIdx !== undefined && hasTargetedDamage(def)) {
    ts = ts.filter(t => t !== p.noTargetIdx);
  }
  if (p.noAbilityAtArmed && p.noAbilityAt !== null && p.noAbilityAt !== undefined) {
    ts = ts.filter(t => t !== p.noAbilityAt);
  }
  return ts;
}

function legalArtifactTargets(s, p, art) {
  let ts = E.playerTargets(s, p).map(x => x.index);
  if (p.scanBonusTarget !== null && p.scanBonusTarget !== undefined && !art.freeAction) {
    ts = ts.filter(t => t === p.scanBonusTarget);
  }
  if (p.noTargetIdx !== null && p.noTargetIdx !== undefined && hasTargetedDamage(art)) {
    ts = ts.filter(t => t !== p.noTargetIdx);
  }
  return ts;
}

function generateBaseTargetless(s, p) {
  const out = [];
  for (const c of E.candidates(s, p)) {
    if (c.action === 'attack' || c.action === 'trade') continue;
    if (c.action === 'ability') {
      const ab = p.abilities[Number(c.picks.ability)];
      if (!ab) continue;
      let def = ab;
      if (ab.byTarget && ab.modes) def = ab;
      else if (ab.modes && c.picks.mode !== undefined && c.picks.mode !== null) def = ab.modes[c.picks.mode] || ab;
      if (ab.reaction) continue;
      if (needsTarget(def)) continue;
      out.push({ action: c.action, picks: c.picks });
    } else if (c.action === 'useArtifact') {
      const art = E.artifactById(p.hand[Number(c.picks.artifact)]);
      if (!art) continue;
      if (needsTarget(art)) continue;
      out.push({ action: c.action, picks: c.picks });
    } else {
      out.push({ action: c.action, picks: c.picks });
    }
  }
  return out;
}

function generateTargetedAbilities(s, p) {
  const out = [];
  for (let i = 0; i < p.abilities.length; i++) {
    const ab = p.abilities[i];
    if (ab.reaction && !isActiveReaction(ab)) continue;
    const variants = ab.byTarget && ab.modes
      ? [{ def: ab, mode: null, byTarget: true }]
      : (ab.modes ? ab.modes.map((m, mi) => ({ def: m, mode: mi })) : [{ def: ab, mode: null }]);
    for (const v of variants) {
      const def = v.def;
      if (!needsTarget(def)) continue;
      if (!abilityEligible(s, p, ab, def)) continue;
      const targets = legalAbilityTargets(s, p, ab, def);
      if (!targets.length) continue;
      const puppet = (def.ops || []).some(o => o.t === 'puppet');
      for (const target of targets) {
        if (puppet && ab.choosePuppet) {
          const victims = s.players.filter(q => q.alive && q.idx !== p.idx && q.idx !== target).map(q => q.idx);
          if (!victims.length) continue;
          for (const victim of victims) {
            out.push({ action: 'ability', picks: { ability: i, mode: v.mode, target, victim } });
          }
        } else {
          out.push({ action: 'ability', picks: { ability: i, mode: v.mode, target } });
        }
      }
    }
  }
  return out;
}

function generateTargetedArtifacts(s, p) {
  const out = [];
  for (let k = 0; k < p.hand.length; k++) {
    const art = E.artifactById(p.hand[k]);
    if (!needsTarget(art)) continue;
    if (!artifactEligible(s, p, art)) continue;
    const targets = legalArtifactTargets(s, p, art);
    for (const target of targets) {
      out.push({ action: 'useArtifact', picks: { artifact: k, target } });
    }
  }
  return out;
}

function forcedTauntTarget(s, p) {
  if (p.tauntDamage > 0 && p.forceAttack !== null && p.forceAttack !== undefined && p.forceAttack >= 0) {
    const owner = s.players[p.forceAttack];
    const reach = E.neighbors(s, p.idx).indexOf(p.forceAttack) >= 0;
    if (owner && owner.alive && reach) return p.forceAttack;
  }
  return null;
}

function generateAttacks(s, p) {
  const out = [];
  const forced = forcedTauntTarget(s, p);
  if (forced !== null) {
    out.push({ action: 'attack', picks: { target: forced } });
    if (p.charId === 'zhulien' && p.forceAttack >= 0 && s.players[forced].hand.length > 0) {
      out.push({ action: 'attack', picks: { target: forced, steal: true } });
    }
    return out;
  }
  if (p.noAttack > 0) return out;
  let targets = E.neighbors(s, p.idx).filter(i => s.players[i] && s.players[i].alive);
  targets = targets.filter(t => {
    if (p.restrictArmed && p.restrictTarget !== null && t === p.restrictTarget) return false;
    if (p.noAttackAtArmed && p.noAttackAt !== null && t === p.noAttackAt) return false;
    if (p.noTargetIdx !== null && t === p.noTargetIdx) return false;
    if (p.forceNot !== null && t === p.forceNot) return false;
    if (p.forceAttack !== null && p.forceAttack !== undefined) {
      if (p.forceAttack >= 0 && t !== p.forceAttack) return false;
      if (p.forceAttack === -1 && E.neighbors(s, p.idx).indexOf(t) < 0) return false;
    }
    if (p.scanBonusTarget !== null && p.scanBonusTarget !== undefined && t !== p.scanBonusTarget) return false;
    return true;
  });
  for (const t of targets) {
    out.push({ action: 'attack', picks: { target: t } });
    if (p.charId === 'zhulien' && s.players[t].hand.length > 0) {
      out.push({ action: 'attack', picks: { target: t, steal: true } });
    }
  }
  return out;
}

function generateTrades(s, p) {
  const out = [];
  if (p.charId !== 'mirai' || p.passiveUsed.trade) return out;
  for (const q of s.players) {
    if (!q.alive || q.idx === p.idx || !q.hand.length) continue;
    out.push({ action: 'trade', picks: { target: q.idx } });
  }
  return out;
}

function generateActions(s, p) {
  const forced = forcedTauntTarget(s, p);
  let out = [];
  if (forced !== null) {
    out = generateAttacks(s, p);
  } else {
    out = generateBaseTargetless(s, p);
    // action candidates from E.candidates omit targeted abilities/artifacts that are legal for a non-weakest target.
    out = out.concat(generateTargetedAbilities(s, p));
    out = out.concat(generateTargetedArtifacts(s, p));
    out = out.concat(generateAttacks(s, p));
    out = out.concat(generateTrades(s, p));
    out.push({ action: 'pass', picks: {} });
  }
  const seen = new Set();
  return out.filter(a => {
    const key = a.action + '|' + JSON.stringify(a.picks || {});
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function isActionFree(s, p, a) {
  if (a.action === 'take' || a.action === 'exchange' || a.action === 'trade' || a.action === 'restore') return true;
  if (a.action === 'ability') {
    const ab = p.abilities[Number(a.picks.ability)];
    if (!ab) return false;
    let def = ab;
    if (ab.modes && !(ab.byTarget && ab.modes) && a.picks.mode !== undefined && a.picks.mode !== null) def = ab.modes[a.picks.mode] || ab;
    return !!ab.freeAction || !!def.freeAction;
  }
  if (a.action === 'useArtifact') {
    const art = E.artifactById(p.hand[Number(a.picks.artifact)]);
    return !!(art && art.freeAction);
  }
  return false;
}

function resolveDef(s, p, a) {
  if (a.action === 'ability') {
    const ab = p.abilities[Number(a.picks.ability)];
    if (!ab) return null;
    let def = ab;
    if (ab.byTarget && ab.modes) def = ab;
    else if (ab.modes && a.picks.mode !== undefined && a.picks.mode !== null) def = ab.modes[a.picks.mode] || ab;
    return { ab, def, art: null };
  }
  if (a.action === 'useArtifact') {
    const art = E.artifactById(p.hand[Number(a.picks.artifact)]);
    if (!art) return null;
    return { ab: null, def: art, art };
  }
  return { ab: null, def: null, art: null };
}

function hitTotalOf(rec) {
  if (!rec) return 0;
  if (typeof rec === 'number') return rec;
  return (rec.hp || 0) + (rec.shield || 0) || rec.total || 0;
}

function estimateDamageTo(p, t, op, kind) {
  let d = 0;
  const n = op.n || 0;
  if (op.t === 'dmg') d = n;
  else if (op.t === 'dmgNoEnergy') d = t.mana === 0 ? (op.zeroN || n) : n;
  else if (op.t === 'dmgMissing') d = (op.base || 3) + Math.floor(Math.max(0, p.maxHp - p.hp) / (op.per || 4));
  else if (op.t === 'dmgDiff') d = Math.min(op.max || 99, Math.max(0, t.hp - p.hp));
  else if (op.t === 'dmgBonusArtifacts') d = (op.base || n) + (t.hand.length >= (op.need || 99) ? (op.bonus || 0) : 0);
  else if (op.t === 'dmgMissingMental') d = Math.min(op.max || 99, Math.max(0, t.maxMental - t.mental) + (op.bonus || 0));
  else if (op.t === 'dot') d = n * 0.6;
  else if (op.t === 'discardOrDamage') d = (t.abilities.length || t.hand.length) ? 0 : n;
  else if (op.t === 'drainHp') d = n;
  else d = n;
  if (kind !== 'attack' && p.buff > 0 && op.who !== 'self') d += p.buff;
  if (op.pierce) return d;
  let dmg = d;
  if (t.reduce > 0) dmg = Math.max(1, dmg - t.reduce);
  dmg = Math.max(0, dmg - (t.shield || 0));
  return dmg;
}

function estimateHitParts(p, t, op, kind) {
  let d = 0;
  const n = op.n || 0;
  if (op.t === 'dmg') d = n;
  else if (op.t === 'dmgNoEnergy') d = t.mana === 0 ? (op.zeroN || n) : n;
  else if (op.t === 'dmgMissing') d = (op.base || 3) + Math.floor(Math.max(0, p.maxHp - p.hp) / (op.per || 4));
  else if (op.t === 'dmgDiff') d = Math.min(op.max || 99, Math.max(0, t.hp - p.hp));
  else if (op.t === 'dmgBonusArtifacts') d = (op.base || n) + (t.hand.length >= (op.need || 99) ? (op.bonus || 0) : 0);
  else if (op.t === 'dmgMissingMental') d = Math.min(op.max || 99, Math.max(0, t.maxMental - t.mental) + (op.bonus || 0));
  else if (op.t === 'dot') d = n * 0.6;
  else if (op.t === 'discardOrDamage') d = (t.abilities.length || t.hand.length) ? 0 : n;
  else if (op.t === 'drainHp') d = n;
  else d = n;
  if (kind !== 'attack' && p.buff > 0 && op.who !== 'self') d += p.buff;
  if (d <= 0) return { hp: 0, shield: 0 };
  if (t.reduce > 0) d = Math.max(1, d - t.reduce);
  if (op.pierce) return { hp: d, shield: 0 };
  const shieldLoss = Math.min(t.shield || 0, d);
  return { hp: d - shieldLoss, shield: shieldLoss };
}

function opWhoTargets(s, p, op, picks) {
  const who = op.who || 'self';
  if (who === 'self') return [p.idx];
  if (who === 'target') return picks.target !== undefined && picks.target !== null ? [picks.target] : [];
  if (who === 'others') return s.players.filter(q => q.alive && q.idx !== p.idx).map(q => q.idx);
  if (who === 'neighbors') return E.neighbors(s, p.idx);
  if (who === 'othersNotTarget') return s.players.filter(q => q.alive && q.idx !== p.idx && q.idx !== picks.target).map(q => q.idx);
  return [];
}

function scoreOp(s, p, op, picks, style) {
  const who = op.who || 'self';
  const targetIdx = picks.target !== undefined && picks.target !== null ? Number(picks.target) : null;
  const targets = opWhoTargets(s, p, op, picks);
  let v = 0;

  if (op.t === 'dmg' || op.t === 'dmgNoEnergy' || op.t === 'dmgMissing' ||
      op.t === 'dmgMissingMental' || op.t === 'dmgDiff' || op.t === 'dmgBonusArtifacts' ||
      op.t === 'dmgIfArtifacts' || op.t === 'drainHp' || op.t === 'dot' || op.t === 'discardOrDamage' || op.t === 'taunt') {
    for (const ti of targets) {
      const t = s.players[ti];
      if (!t || !t.alive) continue;
      if (who === 'self' || ti === p.idx) {
        const dmg = Math.max(0, op.n || 0);
        v -= dmg * (0.75 + style.caution * 0.35);
        continue;
      }
      if (op.t === 'discardOrDamage' && (t.abilities.length || t.hand.length)) {
        // сброс карты вместо урона: ценность зависит от того, насколько цель опасна
        v += (0.9 * (t.abilities.length ? 1 : 0) + 0.7 * (t.hand.length ? 1 : 0)) * controlTargetWeight(t) * style.control;
        continue;
      }
      if (op.t === 'shieldBreaker') {
        // обработано ниже в отдельной ветке
      }
      if (op.t === 'dot') {
        v += (op.n || 0) * 0.55 * damageTargetWeight(t) * style.aggro;
        continue;
      }
      const hit = estimateHitParts(p, t, op, 'ability');
      const dmg = hit.hp;
      const lethal = dmg >= t.hp;
      const over = Math.max(0, dmg - t.hp);
      v += (dmg * damageTargetWeight(t) + hit.shield * 0.5 + (lethal ? 7.0 : 0) - over * 0.2) * style.aggro;
      if (t.retal > 0 && t.shield > 0) v -= 0.6;
    }
    return v;
  }

  if (op.t === 'shieldBreaker') {
    for (const ti of targets) {
      const t = s.players[ti];
      if (!t || !t.alive) continue;
      if (t.shield > 0) {
        const through = (op.through || 0) + (p.buff || 0);
        const hpDmg = Math.min(t.hp, through);
        const shDmg = Math.min(t.shield, (op.toShield || 0) + (p.buff || 0));
        v += (hpDmg * damageTargetWeight(t) + shDmg * 0.35 + (hpDmg >= t.hp ? 6 : 0)) * style.aggro;
      } else {
        const d = estimateDamageTo(p, t, { ...op, t: 'dmg', n: op.plain || 0 }, 'ability');
        v += (d * damageTargetWeight(t) + (d >= t.hp ? 7 : 0)) * style.aggro;
      }
    }
    return v;
  }

  if (op.t === 'heal') {
    for (const ti of targets) {
      const t = s.players[ti];
      if (!t) continue;
      const healed = Math.min(op.n || 0, Math.max(0, t.maxHp - t.hp));
      const w = ti === p.idx ? (1 + (1 - t.hp / Math.max(1, t.maxHp)) * 0.5) : supportTargetWeight(t);
      v += healed * w * (0.75 + style.caution * 0.45);
    }
    return v;
  }

  if (op.t === 'shield') {
    const need = 1 + (1 - p.hp / Math.max(1, p.maxHp)) * 1.7;
    const current = Math.min(op.n || 0, Math.max(0, 10 - (p.shield || 0)));
    return current * need * (0.45 + style.caution * 0.6);
  }

  if (op.t === 'dmgReduce' || op.t === 'blockNext') {
    const amount = op.t === 'blockNext' ? 4 : (op.n || 0);
    return amount * (0.35 + style.caution * 0.55) * (op.turns ? Math.min(2, op.turns) : 1);
  }

  if (op.t === 'skip') {
    for (const ti of targets) {
      const t = s.players[ti]; if (!t) continue;
      v += 4.2 * controlTargetWeight(t) * style.control;
    }
    return v;
  }

  if (op.t === 'noAbilities' || op.t === 'noArtifacts' || op.t === 'noAttack' ||
      op.t === 'noAttackAt' || op.t === 'noAttackNeighbors' || op.t === 'noTakeArtifacts' ||
      op.t === 'mirrorRestrict') {
    for (const ti of targets) {
      const t = s.players[ti]; if (!t) continue;
      const per = op.t === 'noAttack' ? 2.6 : (op.t === 'noAbilities' ? 2.2 : 1.6);
      v += per * controlTargetWeight(t) * style.control;
    }
    return v;
  }

  if (op.t === 'extraAction') return 5.5 * style.greed;
  if (op.t === 'energy' || op.t === 'mental') {
    for (const ti of targets) {
      const t = s.players[ti]; if (!t) continue;
      const n = op.n || 0;
      if (n >= 0) {
        const cap = op.t === 'energy' ? t.maxMana : t.maxMental;
        const cur = op.t === 'energy' ? t.mana : t.mental;
        v += Math.min(n, Math.max(0, cap - cur)) * (op.t === 'energy' ? 0.75 : 0.45) * style.greed;
      } else {
        const cur = op.t === 'energy' ? t.mana : t.mental;
        v += Math.min(Math.abs(n), cur) * (op.t === 'energy' ? 0.55 : 0.35) * controlTargetWeight(t) * style.control;
      }
    }
    return v;
  }

  if (op.t === 'stealEnergy' || op.t === 'stealMental') {
    for (const ti of targets) {
      const t = s.players[ti]; if (!t) continue;
      const cur = op.t === 'stealEnergy' ? t.mana : t.mental;
      const amt = Math.min(op.n || 1, cur);
      v += amt * 0.55 * controlTargetWeight(t) * style.control;
      const ownCap = op.t === 'stealEnergy' ? p.maxMana : p.maxMental;
      const ownCur = op.t === 'stealEnergy' ? p.mana : p.mental;
      v += Math.min(amt, Math.max(0, ownCap - ownCur)) * (op.t === 'stealEnergy' ? 0.65 : 0.4) * style.greed;
    }
    return v;
  }

  if (op.t === 'buff') {
    let future = p.dmg + (p.buff || 0);
    for (const ab of p.abilities) {
      if (ab.reaction) continue;
      for (const o of (ab.ops || [])) if (o.foe || o.who !== 'self') { /* noop */ }
    }
    const n = op.n || 0;
    const useful = p.hp > 6 ? 1 : 0.5;
    return n * 1.4 * useful * (2.0 + style.aggro) * 0.5;
  }

  if (op.t === 'mark' || op.t === 'auditMark' || op.t === 'scanMark') {
    for (const ti of targets) {
      const t = s.players[ti]; if (!t) continue;
      const base = op.t === 'scanMark' ? 4.5 : (op.t === 'auditMark' ? 2.0 : 1.8);
      v += base * controlTargetWeight(t) * style.control;
    }
    return v;
  }

  if (op.t === 'taxAll') return 1.6 * style.control;
  if (op.t === 'forbidBig') return 2.0 * style.control;
  if (op.t === 'mutate') {
    for (const ti of targets) {
      const t = s.players[ti]; if (!t) continue;
      if (ti === p.idx) v += (1 - p.hp / Math.max(1, p.maxHp)) * 2.5 * style.caution;
      else v += 1.2 * controlTargetWeight(t) * style.control;
    }
    return v;
  }
  if (op.t === 'smoke') return 3.0 * style.caution;
  if (op.t === 'purge') return (p.skip ? 1 : 0) + 1.0;
  if (op.t === 'blockNext') return 3.0 * style.caution;

  if (op.t === 'stealAbility' || op.t === 'discardAbility') {
    for (const ti of targets) {
      const t = s.players[ti]; if (!t) continue;
      v += Math.min(op.n || 1, t.abilities.length) * (op.t === 'stealAbility' ? 2.2 : 1.8) * controlTargetWeight(t) * style.control;
    }
    return v;
  }
  if (op.t === 'stealArtifact' || op.t === 'discardArtifact' || op.t === 'discardHalfArtifacts' || op.t === 'discardIfEmpty') {
    for (const ti of targets) {
      const t = s.players[ti]; if (!t) continue;
      const n = op.t === 'discardHalfArtifacts' ? Math.floor(t.hand.length / 2) : Math.min(op.n || 1, t.hand.length);
      v += n * (op.t === 'stealArtifact' ? 1.7 : 1.4) * controlTargetWeight(t) * style.control;
    }
    return v;
  }

  if (op.t === 'puppet') {
    for (const ti of targets) {
      const t = s.players[ti]; if (!t) continue;
      const victim = picks.victim !== undefined && picks.victim !== null ? s.players[picks.victim] : null;
      v += 2.8 * controlTargetWeight(t) * style.control;
      if (victim) {
        const dmg = Math.max(0, (t.dmg + (t.buff || 0)) - (victim.shield || 0) - (victim.reduce || 0));
        v += Math.min(dmg, victim.hp) * 0.7 * damageTargetWeight(victim);
      }
    }
    return v;
  }
  if (op.t === 'taunt') {
    for (const ti of targets) {
      const t = s.players[ti]; if (!t) continue;
      v += 2.4 * controlTargetWeight(t) * style.control;
    }
    return v;
  }
  if (op.t === 'forceAttack' || op.t === 'attackNeighbor') {
    for (const ti of targets) {
      const t = s.players[ti]; if (!t) continue;
      v += 2.0 * controlTargetWeight(t) * style.control;
    }
    return v;
  }
  if (op.t === 'reflectLast' || op.t === 'undoLastReturn' || op.t === 'cancelLast') {
    if (targetIdx === null) return 0;
    const rec = p.lastHitBy && p.lastHitBy[targetIdx];
    const total = hitTotalOf(rec);
    if (!rec || total <= 0) return 0;
    let val = 0;
    if (rec.hp > 0) val += rec.hp * 0.9;
    if (rec.shield > 0) val += rec.shield * 0.6;
    if (op.t === 'undoLastReturn') {
      const t = s.players[targetIdx];
      if (t) {
        const d = Math.max(0, total - (t.shield || 0));
        val += d * damageTargetWeight(t) * 0.9;
      }
    } else if (op.t === 'reflectLast') {
      // Боря направляет урон в первого подходящего другого игрока.
      let victim = null;
      for (const q of s.players) {
        if (!q.alive || q.idx === p.idx || q.idx === targetIdx) continue;
        victim = q; break;
      }
      if (victim) {
        const d = Math.max(0, total - (victim.shield || 0));
        val += d * damageTargetWeight(victim) * 0.65;
      }
    }
    return val * (0.75 + style.caution * 0.35);
  }
  if (op.t === 'massControl') {
    let val = 5.0;
    for (const q of s.players) if (q.alive && q.idx !== p.idx) val += 1.5 * targetThreat(q);
    return val * style.control;
  }
  if (op.t === 'drawArtifact' || op.t === 'drawAbility' || op.t === 'returnAbility' ||
      op.t === 'chooseAbility' || op.t === 'chooseFromDeck' || op.t === 'look') {
    return (op.n || 1) * 1.2 * style.greed;
  }
  if (op.t === 'choosePuppet') return 2 * style.control;
  return 0.5;
}

function scoreAttack(s, p, a) {
  const t = s.players[a.picks.target];
  if (!t) return -100;
  const style = STYLES[p.charId];
  let dmg = p.dmg + (p.buff || 0);
  if (p.charId === 'borya') {
    const miss = Math.max(0, p.maxMana - p.mana);
    if (miss >= 4) dmg += 2; else if (miss >= 2) dmg += 1;
  }
  if (p.charId === 'grigori' && p.hand.length >= 3) dmg += 1;
  if (p.charId === 'grog' && p.hp <= 9) dmg += 1;
  if (p.weakened) dmg = Math.max(1, dmg - p.weakened);
  const steal = !!a.picks.steal;
  const baseDmg = steal ? 1 : dmg;
  let after = baseDmg;
  if (t.reduce > 0) after = Math.max(1, after - t.reduce);
  const shieldLoss = Math.min(t.shield || 0, after);
  const hpDmg = Math.max(0, after - shieldLoss);
  const lethal = hpDmg >= t.hp;
  let val = (hpDmg * damageTargetWeight(t) + shieldLoss * 0.5 + (lethal ? 7 : 0)) * style.aggro;
  if (t.retal > 0 && t.shield > 0) val -= 0.8;
  if (steal) {
    val -= hpDmg * 0.35 * style.aggro;
    val += Math.min(1, t.hand.length) * (1.8 + 0.5 * (t.charId === 'mag' ? 1 : 0)) * style.greed;
  }
  val -= 0.35;
  return val;
}

function scoreAction(s, p, a) {
  const style = STYLES[p.charId];
  if (a.action === 'attack') return scoreAttack(s, p, a);

  if (a.action === 'pass') {
    return 0.15 + (p.mental < p.maxMental ? 0.4 : 0) * style.greed;
  }
  if (a.action === 'take') return 7.5;
  if (a.action === 'restore') return 4.0;
  if (a.action === 'trade') {
    const t = s.players[a.picks.target];
    if (!t || !t.hand.length || !p.hand.length) return -100;
    return 1.6 + 0.35 * Math.min(4, t.hand.length) + 0.25 * Math.min(4, p.hand.length) * style.greed;
  }
  if (a.action === 'exchange') {
    const idx = Number(a.picks.artifact);
    const art = E.artifactById(p.hand[idx]);
    if (!art) return -100;
    const mode = a.picks.mode === undefined || a.picks.mode === null ? 0 : Number(a.picks.mode);
    if (mode === 1) {
      const canReturn = p.pool.length || p.oldDiscard.length;
      if (!canReturn || p.abilities.length >= p.handLimit) return -50;
      return 2.4 + (p.abilities.length === 0 ? 2.0 : 0) * style.greed;
    }
    const gain = Math.min(art.trade, Math.max(0, p.maxMana - p.mana));
    let val = gain * 0.8;
    if (p.charId === 'mag') val += gain * 0.25;
    if (gain === 0) val = 0.4;
    const missingMental = Math.max(0, p.maxMental - p.mental);
    if (missingMental > 0 && p.charId === 'mag') val += 0.2;
    val -= Math.max(0, 1 - missingMental / 5) * 0.25;
    return val * (0.6 + style.greed * 0.4);
  }

  const res = resolveDef(s, p, a);
  if (!res || !res.def) return -100;
  const { ab, def, art } = res;

  if (a.action === 'ability' && ab && ab.byTarget && ab.modes) {
    // Цель сама выбирает вариант; человек примерно прикидывает оба исхода.
    const targetIdx = Number(a.picks.target);
    let total = 0;
    let count = 0;
    for (const m of ab.modes) {
      if (m.ops.some(o => o.t === 'stealMental') && !(s.players[targetIdx].mental >= 1 && s.players[targetIdx].hand.length >= 1)) continue;
      for (const op of (m.ops || [])) total += scoreOp(s, p, op, { ...a.picks, target: targetIdx }, style);
      count++;
    }
    let val = count ? total / count : 0;
    const raw = def.cost === undefined ? ab.cost : def.cost;
    val -= (raw || 0) * 0.35;
    return val;
  }

  let val = 0;
  for (const op of (def.ops || [])) val += scoreOp(s, p, op, a.picks, style);

  if (a.action === 'ability' && ab) {
    const c = totalAbilityCost(p, ab, def);
    val -= c.total * 0.36;
    if (ab.freeAction) val += 0.0;
  } else if (a.action === 'useArtifact' && art) {
    const pay = artifactPay(p, art, s);
    val -= pay * 0.26;
    // артефакт всегда можно обменять на энергию; не позволяем оценке быть совсем отрицательной,
    // если сам эффект полезен
  }
  return val;
}

// --- специальный сценарий Мага: Разрыв + Хаос/Рой, затем Сингулярность ---

function mageSpecial(s, p, actions) {
  if (p.charId !== 'mag') return null;
  const byAbility = id => actions.find(a => a.action === 'ability' && p.abilities[Number(a.picks.ability)] && p.abilities[Number(a.picks.ability)].id === id) || null;
  const byAbilityMode = (id, mode) => actions.find(a => a.action === 'ability' && p.abilities[Number(a.picks.ability)] && p.abilities[Number(a.picks.ability)].id === id && a.picks.mode === mode) || null;
  const byArtifact = id => actions.find(a => a.action === 'useArtifact' && p.hand[Number(a.picks.artifact)] === id) || null;
  const exchanges = actions.filter(a => a.action === 'exchange' && (a.picks.mode === undefined || a.picks.mode === null || Number(a.picks.mode) === 0));
  const bestExchange = () => {
    if (!exchanges.length) return null;
    const sorted = exchanges.slice().sort((a, b) => {
      const aa = E.artifactById(p.hand[Number(a.picks.artifact)]);
      const bb = E.artifactById(p.hand[Number(b.picks.artifact)]);
      const ar = aa ? aa.trade : 0;
      const br = bb ? bb.trade : 0;
      const aRoy = aa && aa.id === 'roy' ? -0.4 : 0;
      const bRoy = bb && bb.id === 'roy' ? -0.4 : 0;
      return (br + bRoy) - (ar + aRoy);
    });
    return sorted[0];
  };

  const proryv = byAbility('proryv');
  const razryv = byAbility('razryv');
  const haos0 = byAbilityMode('haos', 0);
  const roy = byArtifact('roy');
  const singAll = actions.filter(a => a.action === 'ability' && p.abilities[Number(a.picks.ability)] && p.abilities[Number(a.picks.ability)].id === 'singulyarnost');
  singAll.sort((a, b) => targetThreat(s.players[b.picks.target]) - targetThreat(s.players[a.picks.target]));
  const sing = singAll[0] || null;

  /* восстанавливаем энергию, если она не на максимуме */
  if (proryv && p.mana < p.maxMana) return proryv;

  /* после Разрыва: Рой предпочтительнее Хаоса, если хватает менталки */
  if (p.extraActions > 0) {
    if (roy) return roy;
    if (haos0) {
      if (p.mana < 2) {
        const ex = bestExchange();
        if (ex) return ex;
      }
      return haos0;
    }
  }

  if (razryv) {
    if (p.mana < 4) {
      const ex = bestExchange();
      if (ex) return ex;
    }
    return razryv;
  }

  if (sing) {
    if (p.mana < 4) {
      const ex = bestExchange();
      if (ex) return ex;
    }
    return sing;
  }
  return null;
}

function chooseAntiChoice(s, p) {
  const style = STYLES[p.charId];
  if (p.hp / p.maxHp < 0.4) return 1;
  if (p.hp / p.maxHp < 0.65) return style.caution > 1.05 ? 1 : 0;
  if (p.hand.length < 2) return 2;
  return style.aggro > 1.05 ? 0 : 1;
}

function scoreAndPick(s, p, rng, log) {
  const actions = generateActions(s, p);
  const scored = [];
  for (const a of actions) {
    const base = scoreAction(s, p, a);
    if (!isFinite(base)) continue;
    const free = isActionFree(s, p, a);
    const noise = (rng() - 0.5) * 0.08 * (Math.abs(base) + 1.5);
    scored.push({ ...a, score: base + noise, baseScore: base, free });
  }
  if (!scored.length) return { action: 'pass', picks: {}, score: 0, free: false };

  // Все всегда берут бесплатный артефакт. Это осознанное решение игрока, а не скрытая информация.
  const take = scored.find(a => a.action === 'take' && a.score > 0);
  if (take) return take;

  if (p.antiChoicePending) return null;

  // Маг: его линия важнее общей жадности; но сначала он тоже берёт артефакт (выше).
  if (p.charId === 'mag') {
    const special = mageSpecial(s, p, actions);
    if (special) {
      const full = scored.find(a => a.action === special.action && JSON.stringify(a.picks || {}) === JSON.stringify(special.picks || {}));
      if (full && !full.failed) return full;
    }
  }

  const freeActions = scored.filter(a => a.free);
  const mainActions = scored.filter(a => !a.free);
  const pickFrom = (list) => {
    if (!list.length) return null;
    list.sort((a, b) => b.score - a.score);
    let idx = 0;
    const style = STYLES[p.charId];
    if (list.length > 1 && rng() < (style.mistakes || 0) && list[1].score > list[0].score * 0.55) idx = 1;
    return list[idx];
  };
  if (freeActions.length) {
    const f = pickFrom(freeActions.slice());
    if (f && f.score > 0.35) return f;
  }
  const m = pickFrom(mainActions.slice());
  return m;
}

function pickStartHands(s) {
  while (s.phase === 'pick') {
    const p = s.players[s.pickOrder[s.pickIndex]];
    const list = HANDS[p.charId];
    if (!list) throw new Error('нет стартовой руки для ' + p.charId);
    const id = list.shift();
    const r = E.pickAbility(s, id);
    if (!r.ok) throw new Error('драфт ' + p.charId + ' ' + id + ': ' + r.text);
  }
}

function startCharsForBlock(rng) {
  const arr = ALL_CHARS.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function shuffle(arr, rng) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function recordDeaths(s, aliveBefore, deathOrder) {
  for (const p of s.players) {
    const was = aliveBefore[p.idx];
    if (was && !p.alive) deathOrder.push(p.idx);
  }
}

function playOneGame(seed, chars, startSeat, policySeed, logGame) {
  const s = E.newGame({ count: 4, seed, chars, humanIdx: -1 });
  const hands = {};
  for (const c of chars) hands[c] = HANDS[c].slice();
  // pickStartHands uses global HANDS mutated; use local copy via a wrapper
  while (s.phase === 'pick') {
    const p = s.players[s.pickOrder[s.pickIndex]];
    const id = hands[p.charId].shift();
    const r = E.pickAbility(s, id);
    if (!r.ok) throw new Error('драфт ' + p.charId + ' ' + id + ': ' + r.text);
  }
  s.turn = startSeat;
  const rng = mulberry32(policySeed);
  const deathOrder = [];
  const log = [];
  let guard = 0;
  let stall = 0;
  const hpSum = () => s.players.reduce((a, p) => a + p.hp, 0);
  let lastHpSum = hpSum();
  while (!E.isOver(s) && s.phase === 'main' && guard++ < 4000) {
    const p = E.me(s);
    if (p.antiChoicePending) {
      const r = E.apply(s, 'antiChoice', { choice: chooseAntiChoice(s, p) });
      if (r && r.ok) {
        if (logGame) log.push('[r' + s.round + '] ' + p.name + ' (анти-буфф): ' + r.text);
        continue;
      }
      break;
    }
    const aliveBefore = s.players.map(q => q.alive);
    const chosen = scoreAndPick(s, p, rng, logGame);
    if (!chosen) break;
    const r = E.apply(s, chosen.action, chosen.picks);
    if (r && r.ok) {
      recordDeaths(s, aliveBefore, deathOrder);
      const nowSum = hpSum();
      if (nowSum !== lastHpSum) { lastHpSum = nowSum; stall = 0; } else stall++;
      if (logGame) log.push('[r' + s.round + '] ' + p.name + ': ' + r.text);
      if (stall > 120) break;
      continue;
    }
    // Если агент всё же выбрал недопустимый ход, пробуем пропустить; это не должно происходить часто.
    if (logGame) log.push('[ошибка хода] ' + p.name + ' ' + chosen.action + ' ' + JSON.stringify(chosen.picks) + ' -> ' + (r && r.text));
    const pr = E.apply(s, 'pass', {});
    if (pr && pr.ok) {
      recordDeaths(s, aliveBefore, deathOrder);
      const nowSum = hpSum();
      if (nowSum !== lastHpSum) { lastHpSum = nowSum; stall = 0; } else stall++;
      if (logGame) log.push('[r' + s.round + '] ' + p.name + ' (вынужденный пропуск): ' + pr.text);
      if (stall > 120) break;
      continue;
    }
    break;
  }
  const draw = !E.isOver(s) || s.winner === null;
  if (draw && process.env.DEBUG_STATE === '1') {
    console.log('STATE ' + s.players.map(p => ({
      id: p.charId, alive: p.alive, hp: p.hp, mana: p.mana, mental: p.mental,
      hand: p.hand.slice(), ab: p.abilities.map(a => a.id),
      noAttack: p.noAttack, noAbilities: p.noAbilities, noArtifacts: p.noArtifacts,
      restrictArmed: p.restrictArmed, restrictTarget: p.restrictTarget,
      forceAttack: p.forceAttack, forceNot: p.forceNot,
      skipNext: p.skipNext, noTargetIdx: p.noTargetIdx,
      tauntDamage: p.tauntDamage, tauntFrom: p.tauntFrom, antiChoicePending: p.antiChoicePending
    })).map(x => JSON.stringify(x)).join('\n'));
  }
  if (draw && process.env.DEBUG_ACTIONS === '1') {
    const oldTurn = s.turn;
    for (const p of s.players) {
      if (!p.alive) continue;
      s.turn = p.idx;
      const acts = generateActions(s, p);
      const rows = acts.map(a => {
        let label = a.action;
        if (a.action === 'ability') { const ab = p.abilities[Number(a.picks.ability)]; label += ':' + (ab ? ab.id : '?'); }
        if (a.action === 'useArtifact') label += ':' + p.hand[Number(a.picks.artifact)];
        if (a.picks && a.picks.target !== undefined && a.picks.target !== null) label += '->' + s.players[a.picks.target].charId;
        return label + '=' + scoreAction(s, p, a).toFixed(1);
      });
      console.log('ACTIONS ' + p.charId + ' mana=' + p.mana + ' :: ' + rows.join(' | '));
    }
    s.turn = oldTurn;
  }
  while (deathOrder.length < 3) {
    for (const p of s.players) {
      if (!p.alive && deathOrder.indexOf(p.idx) < 0) deathOrder.push(p.idx);
    }
    break;
  }
  return { s, deathOrder, log, guard, draw };
}

function computeStats(games) {
  const perChar = {};
  for (const c of ALL_CHARS) perChar[c] = { games: 0, wins: 0, draws: 0, rankSum: 0, name: D.CHARACTERS.find(x => x.id === c).name };
  let totalRounds = 0;
  let decisive = 0;
  let drawGames = 0;
  for (const g of games) {
    const { s, deathOrder } = g;
    const placements = {};
    if (g.draw) {
      drawGames++;
      const survivors = s.players.filter(p => p.alive).map(p => p.idx);
      const n = survivors.length;
      if (n === 0) {
        for (const p of s.players) placements[p.idx] = 2.5;
      } else {
        const avgSurvivor = (1 + n) / 2;
        for (const idx of survivors) placements[idx] = avgSurvivor;
        for (let i = 0; i < deathOrder.length; i++) placements[deathOrder[i]] = 4 - i;
      }
    } else {
      decisive++;
      totalRounds += s.round;
      if (s.winner !== null) {
        placements[s.winner] = 1;
        for (let i = 0; i < deathOrder.length; i++) placements[deathOrder[i]] = 4 - i;
      }
    }
    for (const p of s.players) {
      const rec = perChar[p.charId];
      rec.games++;
      if (g.draw) rec.draws++;
      const place = placements[p.idx] !== undefined ? placements[p.idx] : 4;
      rec.rankSum += place;
      if (!g.draw && place === 1) rec.wins++;
    }
  }
  return { perChar, totalRounds, decisive, drawGames };
}

const GAMES = Number(process.env.GAMES || 1500);
const LOG_LIMIT = Number(process.env.LOG_GAMES || 0);
const LOG_ONLY = Number(process.env.LOG_ONLY || 0);
const OUT_DIR = process.env.OUT || '';

const scheduleRng = mulberry32(hashSeed('humanlike-schedule-1500'));
const games = [];
let gameIndex = 0;
let unfinished = 0;
for (let block = 0; block < Math.ceil(GAMES / 3); block++) {
  const perm = startCharsForBlock(scheduleRng);
  for (let g = 0; g < 3 && gameIndex < GAMES; g++) {
    const chars = shuffle(perm.slice(g * 4, g * 4 + 4), scheduleRng);
    const startSeat = Math.floor(scheduleRng() * 4);
    const seed = 1000003 + gameIndex * 7919;
    const policySeed = hashSeed('p-' + seed + '-' + chars.join('-'));
    const logThis = gameIndex < LOG_LIMIT || (LOG_ONLY && gameIndex + 1 === LOG_ONLY);
    const res = playOneGame(seed, chars, startSeat, policySeed, logThis);
    res.s = { ...res.s, startSeat }; // only for stats; keeps state object usable
    if (!E.isOver(res.s)) unfinished++;
    if (process.env.PROGRESS === '1') {
      console.log('game ' + (gameIndex + 1) + ': ' + chars.join(',') + ' старт=' + chars[startSeat] + ' победитель=' +
        (res.s.winner !== null ? res.s.players[res.s.winner].charId : 'нет') + ' кругов=' + res.s.round + ' действий=' + res.guard);
    }
    if (logThis) {
      console.log('\n=== ПАРТИЯ ' + (gameIndex + 1) + ': ' + chars.join(', ') + '; старт ' + res.s.players[startSeat].name + ' ===');
      for (const line of res.log) console.log(line);
      console.log('Итог: ' + (res.s.winner !== null ? res.s.players[res.s.winner].name : 'ничья') + ', кругов ' + res.s.round);
    }
    games.push(res);
    gameIndex++;
  }
}

const stats = computeStats(games);
console.log('\n=== ЧЕЛОВЕКОПОДОБНЫЕ АГЕНТЫ, 4 ИГРОКА, ' + GAMES + ' ПАРТИЙ ===');
console.log('Ничьих партий: ' + stats.drawGames);
console.log('Средняя длина решённой партии: ' + (stats.totalRounds / Math.max(1, stats.decisive)).toFixed(1).replace('.', ','));
console.log('\nПерсонаж | партий | побед | ничьих | винрейт | среднее место');
const rows = ALL_CHARS.map(c => {
  const r = stats.perChar[c];
  return { c, ...r, rate: r.games ? r.wins / r.games * 100 : 0, avg: r.games ? r.rankSum / r.games : 0 };
}).sort((a, b) => b.rate - a.rate);
for (const r of rows) {
  console.log(r.name + ' | ' + r.games + ' | ' + r.wins + ' | ' + r.draws + ' | ' + r.rate.toFixed(1).replace('.', ',') + '% | ' + r.avg.toFixed(2).replace('.', ','));
}
if (OUT_DIR) {
  const fs = await import('node:fs');
  fs.writeFileSync(OUT_DIR, JSON.stringify({ games: games.map(g => ({ winner: g.s.winner, round: g.s.round, chars: g.s.players.map(p => p.charId), deathOrder: g.deathOrder, startSeat: g.s.startSeat })), stats: { perChar: stats.perChar, totalRounds: stats.totalRounds } }, null, 2));
  console.log('JSON: ' + OUT_DIR);
}
