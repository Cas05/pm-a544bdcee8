/* Pitchmark scoring + dealing. Browser + Node.
   Formations: 4-3-3, 4-2-3-1, 4-4-2. Chemistry is club +2 / league +1 / country +1. */
(function (root) {
  "use strict";

  function indexFormation(f) {
    f.slotById = Object.fromEntries(f.slots.map((s) => [s.id, s]));
    f.degree = {};
    f.slots.forEach((s) => (f.degree[s.id] = 0));
    f.edges.forEach(([a, b]) => {
      f.degree[a]++;
      f.degree[b]++;
    });
    return f;
  }

  const FORMATIONS = {
    "4-3-3": indexFormation({
      id: "4-3-3",
      name: "4-3-3",
      slots: [
        { id: "LW", pos: "LW", x: 14, y: 10, label: "LW" },
        { id: "ST", pos: "ST", x: 50, y: 7, label: "ST" },
        { id: "RW", pos: "RW", x: 86, y: 10, label: "RW" },
        { id: "CM1", pos: "CM", x: 21, y: 37, label: "CM" },
        { id: "CM2", pos: "CM", x: 50, y: 42, label: "CM" },
        { id: "CM3", pos: "CM", x: 79, y: 37, label: "CM" },
        { id: "LB", pos: "LB", x: 10, y: 64, label: "LB" },
        { id: "CB1", pos: "CB", x: 30, y: 68, label: "CB" },
        { id: "CB2", pos: "CB", x: 70, y: 68, label: "CB" },
        { id: "RB", pos: "RB", x: 90, y: 64, label: "RB" },
        { id: "GK", pos: "GK", x: 50, y: 91, label: "GK" },
      ],
      // 18 links, FUT-style 4-3-3: every slot has 2-5 neighbours (GK 2, CM2 5).
      edges: [
        ["GK", "CB1"], ["GK", "CB2"],
        ["CB1", "CB2"], ["LB", "CB1"], ["CB2", "RB"],
        ["LB", "CM1"], ["CB1", "CM2"], ["CB2", "CM2"], ["RB", "CM3"],
        ["CM1", "CM2"], ["CM2", "CM3"],
        ["CM1", "LW"], ["CM2", "ST"], ["CM3", "RW"],
        ["LW", "ST"], ["ST", "RW"],
        ["LB", "LW"], ["RB", "RW"],
      ],
    }),
    "4-2-3-1": indexFormation({
      id: "4-2-3-1",
      name: "4-2-3-1",
      slots: [
        { id: "ST", pos: "ST", x: 50, y: 6, label: "ST" },
        { id: "LW", pos: "LW", x: 14, y: 24, label: "LW" },
        { id: "CAM", pos: "CM", x: 50, y: 28, label: "CAM" },
        { id: "RW", pos: "RW", x: 86, y: 24, label: "RW" },
        { id: "CDM1", pos: "CM", x: 30, y: 51, label: "CDM" },
        { id: "CDM2", pos: "CM", x: 70, y: 51, label: "CDM" },
        { id: "LB", pos: "LB", x: 10, y: 70, label: "LB" },
        { id: "CB1", pos: "CB", x: 32, y: 74, label: "CB" },
        { id: "CB2", pos: "CB", x: 68, y: 74, label: "CB" },
        { id: "RB", pos: "RB", x: 90, y: 70, label: "RB" },
        { id: "GK", pos: "GK", x: 50, y: 91, label: "GK" },
      ],
      edges: [
        ["GK", "CB1"], ["GK", "CB2"],
        ["CB1", "CB2"], ["LB", "CB1"], ["CB2", "RB"],
        ["LB", "CDM1"], ["CB1", "CDM1"], ["CB2", "CDM2"], ["RB", "CDM2"],
        ["CDM1", "CDM2"],
        ["CDM1", "CAM"], ["CDM2", "CAM"],
        ["LW", "CAM"], ["CAM", "RW"],
        ["LW", "ST"], ["CAM", "ST"], ["RW", "ST"],
        ["LB", "LW"], ["RB", "RW"],
      ],
    }),
    "4-4-2": indexFormation({
      id: "4-4-2",
      name: "4-4-2",
      slots: [
        { id: "ST1", pos: "ST", x: 32, y: 7, label: "ST" },
        { id: "ST2", pos: "ST", x: 68, y: 7, label: "ST" },
        { id: "LM", pos: "LW", x: 12, y: 34, label: "LM" },
        { id: "CM1", pos: "CM", x: 36, y: 40, label: "CM" },
        { id: "CM2", pos: "CM", x: 64, y: 40, label: "CM" },
        { id: "RM", pos: "RW", x: 88, y: 34, label: "RM" },
        { id: "LB", pos: "LB", x: 10, y: 66, label: "LB" },
        { id: "CB1", pos: "CB", x: 32, y: 70, label: "CB" },
        { id: "CB2", pos: "CB", x: 68, y: 70, label: "CB" },
        { id: "RB", pos: "RB", x: 90, y: 66, label: "RB" },
        { id: "GK", pos: "GK", x: 50, y: 91, label: "GK" },
      ],
      edges: [
        ["GK", "CB1"], ["GK", "CB2"],
        ["CB1", "CB2"], ["LB", "CB1"], ["CB2", "RB"],
        ["LB", "LM"], ["RB", "RM"],
        ["CB1", "CM1"], ["CB2", "CM2"],
        ["LM", "CM1"], ["CM1", "CM2"], ["CM2", "RM"],
        ["LM", "ST1"], ["RM", "ST2"], ["ST1", "ST2"],
        ["CM1", "ST1"], ["CM2", "ST2"],
        ["CM1", "ST2"], ["CM2", "ST1"],
      ],
    }),
  };

  const FORMATION_IDS = ["4-3-3", "4-2-3-1", "4-4-2"];
  const DEFAULT_FORMATION = "4-3-3";

  function getFormation(id) {
    return FORMATIONS[id] || FORMATIONS[DEFAULT_FORMATION];
  }

  const TIER_TALENT = { bronze: 3, silver: 5, gold: 8, epic: 11, icon: 15 };
  const TIER_ORDER = ["icon", "epic", "gold", "silver", "bronze"];
  const PREMIUM_TIERS = ["icon", "epic"];
  // Pitchmark odds. Rounds 1-2 are a special deal (min 3 Icons). Rounds 5-7
  // use a combined 5% Icon+Epic premium bucket (uniform from the combined pool).
  const TIER_WEIGHTS = {
    1: { special: "icons-min-3" },
    2: { special: "icons-min-3" },
    3: { icon: 0, epic: 100, gold: 0, silver: 0, bronze: 0 },
    4: { icon: 0, epic: 100, gold: 0, silver: 0, bronze: 0 },
    5: { premium: 5, gold: 57, silver: 38, bronze: 0 },
    6: { premium: 5, gold: 57, silver: 38, bronze: 0 },
    7: { premium: 5, gold: 57, silver: 38, bronze: 0 },
    8: { icon: 0, epic: 0, gold: 0, silver: 60, bronze: 40 },
    9: { icon: 0, epic: 0, gold: 0, silver: 60, bronze: 40 },
    10: { icon: 5, epic: 10, gold: 15, silver: 30, bronze: 40 },
    11: { icon: 5, epic: 10, gold: 15, silver: 30, bronze: 40 },
  };
  const ROUNDS = 11;
  const CARDS_PER_ROUND = 5;

  function formOf(formIdOrLineup, maybeLineup) {
    // Accept (formId), (lineup, formId) is handled by callers; this just resolves an id.
    if (typeof formIdOrLineup === "string") return getFormation(formIdOrLineup);
    return getFormation(DEFAULT_FORMATION);
  }
  function slotsOf(formId) { return getFormation(formId).slots; }
  function edgesOf(formId) { return getFormation(formId).edges; }
  function slotByIdOf(formId) { return getFormation(formId).slotById; }
  function degreeOf(formId) { return getFormation(formId).degree; }

  // FUT-style: a player fits any slot family in p.slots (primary + EA alternates).
  function playerSlots(p) {
    if (!p) return [];
    return Array.isArray(p.slots) && p.slots.length ? p.slots : [p.pos];
  }
  function slotAccepts(slotId, playerOrPos, formId) {
    const slot = slotByIdOf(formId)[slotId];
    if (!slot || !playerOrPos) return false;
    if (typeof playerOrPos === "string") return slot.pos === playerOrPos;
    return playerSlots(playerOrPos).includes(slot.pos);
  }
  function openPositions(lineup, formId) {
    const set = new Set();
    for (const s of slotsOf(formId)) if (!lineup[s.id]) set.add(s.pos);
    return [...set];
  }
  function legalSlotsFor(player, lineup, formId) {
    if (!player) return [];
    return slotsOf(formId).filter((s) => slotAccepts(s.id, player, formId) && !lineup[s.id]).map((s) => s.id);
  }
  function canPlace(player, slotId, lineup, formId) {
    return legalSlotsFor(player, lineup, formId).includes(slotId);
  }
  // Move a placed card to another slot; swaps if the other slot is filled and both fit.
  function canMove(fromId, toId, lineup, formId) {
    const a = lineup[fromId];
    if (!a || fromId === toId || !slotAccepts(toId, a, formId)) return false;
    const b = lineup[toId];
    return !b || slotAccepts(fromId, b, formId);
  }
  function filledCount(lineup, formId) {
    return slotsOf(formId).reduce((n, s) => n + (lineup[s.id] ? 1 : 0), 0);
  }
  function squadOvr(lineup, formId) {
    const ps = slotsOf(formId).map((s) => lineup[s.id]).filter(Boolean);
    if (!ps.length) return 0;
    return Math.round((ps.reduce((n, p) => n + (Number(p.ovr) || 0), 0) / ps.length) * 10) / 10;
  }

  // Club +2 (same club already implies same league, so league is not added on top),
  // else league +1; nationality +1. Capped at 2 per link, like Hashmark.
  function lineRaw(a, b) {
    if (!a || !b) return 0;
    let pts = 0;
    if (a.clubKey && a.clubKey === b.clubKey) pts += 2;
    else if (a.leagueKey && a.leagueKey === b.leagueKey) pts += 1;
    if (a.nation && a.nation === b.nation) pts += 1;
    return pts;
  }
  function lineResult(a, b) {
    const raw = lineRaw(a, b);
    if (raw >= 2) return { score: 2, color: "green", raw };
    if (raw === 1) return { score: 1, color: "yellow", raw };
    return { score: 0, color: "red", raw };
  }
  function dotFromConn(conn) {
    if (conn >= 4) return { bonus: 11, color: "green", conn };
    if (conn >= 2) return { bonus: 6, color: "yellow", conn };
    return { bonus: 0, color: "red", conn };
  }
  function scoreLineup(lineup, formId) {
    const slots = slotsOf(formId), edges = edgesOf(formId);
    const lines = edges.map(([a, b]) => {
      const pa = lineup[a] || null, pb = lineup[b] || null;
      const filled = !!(pa && pb);
      const res = filled ? lineResult(pa, pb) : { score: 0, color: "empty", raw: 0 };
      return { a, b, filled, ...res };
    });
    const conn = {};
    slots.forEach((s) => (conn[s.id] = 0));
    let lineScore = 0;
    for (const l of lines) {
      if (!l.filled) continue;
      lineScore += l.score;
      conn[l.a] += l.score;
      conn[l.b] += l.score;
    }
    const dots = {};
    let dotScore = 0, talent = 0;
    for (const s of slots) {
      const p = lineup[s.id];
      if (p) talent += Number(p.talent) || 0;
      const d = p ? dotFromConn(conn[s.id]) : { bonus: 0, color: "empty", conn: 0 };
      dots[s.id] = d;
      if (p) dotScore += d.bonus;
    }
    const chem = lineScore + dotScore;
    return { talent, chem, total: talent + chem, lineScore, dotScore, lines, dots, conn };
  }

  // FUT-style display chemistry, 0-3 per player (max 33): share of this player's
  // possible link points earned (2 per link). Display only; scoring uses scoreLineup.
  function playerChem(lineup, formId) {
    const sc = scoreLineup(lineup, formId);
    const slots = slotsOf(formId), degree = degreeOf(formId);
    const out = {};
    let total = 0;
    for (const s of slots) {
      const v = lineup[s.id] ? Math.min(3, Math.floor((3 * sc.conn[s.id]) / (2 * degree[s.id]) + 1e-9)) : 0;
      out[s.id] = v;
      total += v;
    }
    return { per: out, total, max: slots.length * 3 };
  }
  function squadRating(lineup, formId) {
    const ps = slotsOf(formId).map((s) => lineup[s.id]).filter(Boolean);
    return ps.length ? Math.round(ps.reduce((n, p) => n + (Number(p.ovr) || 0), 0) / ps.length) : 0;
  }

  function mulberry32(seed) {
    let t = seed >>> 0;
    return function () {
      t += 0x6d2b79f5;
      let r = Math.imul(t ^ (t >>> 15), 1 | t);
      r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }
  function rollTier(round, rng) {
    const w = TIER_WEIGHTS[round] || TIER_WEIGHTS[ROUNDS];
    if (w.special) return w.special;
    const keys = [];
    if (w.premium) keys.push("premium");
    TIER_ORDER.forEach((t) => keys.push(t));
    const total = keys.reduce((s, t) => s + (w[t] || 0), 0);
    let r = rng() * total, last = keys[0];
    for (const t of keys) {
      const x = w[t] || 0;
      if (x <= 0) continue;
      last = t;
      if (r < x) return t;
      r -= x;
    }
    return last;
  }
  // Rolled tier first; if it has no placeable unused player, nearest tier,
  // preferring the adjacent lower tier, then the adjacent higher one, and so on.
  function fallbackTiers(wanted) {
    if (wanted === "premium") return ["premium", "gold", "silver", "bronze"];
    const start = Math.max(0, TIER_ORDER.indexOf(wanted));
    const order = [TIER_ORDER[start]];
    for (let d = 1; d < TIER_ORDER.length; d++) {
      if (start + d < TIER_ORDER.length) order.push(TIER_ORDER[start + d]);
      if (start - d >= 0) order.push(TIER_ORDER[start - d]);
    }
    return order;
  }
  function pickRandom(items, rng) {
    return items.length ? items[Math.floor(rng() * items.length)] : null;
  }
  function matchesWanted(p, wanted) {
    if (wanted === "premium") return PREMIUM_TIERS.indexOf(p.tier) >= 0;
    return p.tier === wanted;
  }
  function shuffle(arr, rng) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }
  function pickByWanted(pool, wanted, ids, rng) {
    const order = fallbackTiers(wanted);
    for (const t of order) {
      const card = pickRandom(pool.filter((p) => matchesWanted(p, t) && !ids.has(p.id)), rng);
      if (card) return { card, wanted, used: t };
    }
    return { card: null, wanted, used: null };
  }
  // Rounds 1-2: at least 3 Icons; the remaining cards are independently Icon or Epic (50/50).
  function wantedTiersRound12(count, rng) {
    const wanted = [];
    for (let i = 0; i < count; i++) {
      if (i < 3) wanted.push("icon");
      else wanted.push(rng() < 0.5 ? "icon" : "epic");
    }
    return shuffle(wanted, rng);
  }
  function enforceMinIcons(dealt, pool, min, ids, rng) {
    let icons = dealt.filter((p) => p.tier === "icon").length;
    for (let i = 0; i < dealt.length && icons < min; i++) {
      if (dealt[i].tier === "icon") continue;
      const swap = pickRandom(pool.filter((p) => p.tier === "icon" && !ids.has(p.id)), rng);
      if (!swap) break;
      ids.delete(dealt[i].id);
      ids.add(swap.id);
      dealt[i] = swap;
      icons++;
    }
    return dealt;
  }
  function dealRound(players, opts) {
    const formId = opts.formation || DEFAULT_FORMATION;
    const round = opts.round, count = opts.count || CARDS_PER_ROUND;
    const used = opts.usedIds || new Set(), lineup = opts.lineup || {}, rng = opts.rng || Math.random;
    const open = openPositions(lineup, formId);
    // excludeIds: cards just discarded by a skip; only reused if nothing else fits.
    const exclude = opts.excludeIds || new Set();
    const fits = players.filter((p) => !used.has(p.id) && playerSlots(p).some((f) => open.includes(f)));
    const fresh = fits.filter((p) => !exclude.has(p.id));
    const pool = fresh.length >= count ? fresh : fits;
    const dealt = [], ids = new Set();
    const stats = opts.stats || null; // optional { rolled: {tier:n}, fallback: n }
    const special = (TIER_WEIGHTS[round] || {}).special;
    const wantedList = special === "icons-min-3" ? wantedTiersRound12(count, rng) : null;
    for (let i = 0; i < count; i++) {
      const wanted = wantedList ? wantedList[i] : rollTier(round, rng);
      const pick = pickByWanted(pool, wanted, ids, rng);
      if (!pick.card) break;
      if (stats) {
        stats.rolled = stats.rolled || {};
        stats.rolled[wanted] = (stats.rolled[wanted] || 0) + 1;
        if (wanted === "premium") stats.premium = (stats.premium || 0) + 1;
        if (!matchesWanted(pick.card, wanted)) stats.fallback = (stats.fallback || 0) + 1;
      }
      dealt.push(pick.card);
      ids.add(pick.card.id);
    }
    if (special === "icons-min-3") enforceMinIcons(dealt, pool, 3, ids, rng);
    return dealt;
  }

  // Re-seat every placed player into a new formation. Compatible slots first
  // (same family: CM↔CAM/CDM, LW↔LM, RW↔RM; keep GK/defenders). Anyone who
  // cannot legally fit a remaining spot still gets one (out of position) so
  // a drafted player is never dropped.
  function posGroup(pos) {
    if (pos === "GK") return "GK";
    if (pos === "LB" || pos === "CB" || pos === "RB") return "DEF";
    if (pos === "CM") return "MID";
    if (pos === "LW" || pos === "RW") return "WIDE";
    if (pos === "ST") return "FWD";
    return "OTHER";
  }
  const GROUP_STEPS = {
    GK: { GK: 0, DEF: 2, MID: 3, WIDE: 4, FWD: 5 },
    DEF: { GK: 2, DEF: 0, MID: 1, WIDE: 2, FWD: 3 },
    MID: { GK: 3, DEF: 1, MID: 0, WIDE: 1, FWD: 1 },
    WIDE: { GK: 4, DEF: 2, MID: 1, WIDE: 0, FWD: 1 },
    FWD: { GK: 5, DEF: 3, MID: 1, WIDE: 1, FWD: 0 },
  };
  function remapCost(player, fromSlot, toSlot) {
    const fits = playerSlots(player).includes(toSlot.pos);
    const dx = fromSlot.x - toSlot.x, dy = fromSlot.y - toSlot.y;
    let cost = Math.sqrt(dx * dx + dy * dy);
    if (fromSlot.id === toSlot.id) cost -= 40;
    if (fromSlot.pos === toSlot.pos) cost -= 25;
    if (fromSlot.label === toSlot.label) cost -= 8;
    const tags = [player.eaPos, player.pos].concat(player.altPos || []);
    if (tags.indexOf(toSlot.label) >= 0) cost -= 12;
    if (tags.indexOf(toSlot.pos) >= 0) cost -= 6;
    if (fits) cost -= 200;
    else {
      cost += 1000;
      const steps = (GROUP_STEPS[posGroup(fromSlot.pos)] || {})[posGroup(toSlot.pos)];
      cost += (steps == null ? 4 : steps) * 80;
      if (toSlot.pos === "GK" && !fits) cost += 4000;
      if (fromSlot.pos === "GK" && toSlot.pos !== "GK") cost += 4000;
    }
    return cost;
  }
  function remapLineup(lineup, fromId, toId) {
    const dest = slotsOf(toId);
    const out = emptyLineup(toId);
    if (!lineup) return out;
    const placed = slotsOf(fromId).filter((s) => lineup[s.id]).map((s) => ({ player: lineup[s.id], from: s }));
    const n = placed.length, m = dest.length;
    if (!n) return out;
    if (fromId === toId) {
      dest.forEach((s) => { out[s.id] = lineup[s.id] || null; });
      return out;
    }
    const INF = 1e12;
    const size = 1 << m;
    const dp = new Array(n + 1);
    const choice = new Array(n + 1);
    for (let i = 0; i <= n; i++) {
      dp[i] = new Array(size).fill(INF);
      choice[i] = new Array(size).fill(-1);
    }
    dp[0][0] = 0;
    for (let i = 0; i < n; i++) {
      for (let mask = 0; mask < size; mask++) {
        if (dp[i][mask] >= INF) continue;
        for (let j = 0; j < m; j++) {
          if (mask & (1 << j)) continue;
          const next = mask | (1 << j);
          const c = dp[i][mask] + remapCost(placed[i].player, placed[i].from, dest[j]);
          if (c < dp[i + 1][next]) {
            dp[i + 1][next] = c;
            choice[i + 1][next] = j;
          }
        }
      }
    }
    let bestMask = -1, best = INF;
    for (let mask = 0; mask < size; mask++) {
      if (dp[n][mask] < best) { best = dp[n][mask]; bestMask = mask; }
    }
    let mask = bestMask;
    for (let i = n; i > 0; i--) {
      const j = choice[i][mask];
      out[dest[j].id] = placed[i - 1].player;
      mask ^= (1 << j);
    }
    return out;
  }

  function emptyLineup(formId) {
    const l = {};
    slotsOf(formId).forEach((s) => (l[s.id] = null));
    return l;
  }

  // Legacy 4-3-3 aliases so older tests and callers keep working.
  const SLOTS = FORMATIONS[DEFAULT_FORMATION].slots;
  const SLOT_BY_ID = FORMATIONS[DEFAULT_FORMATION].slotById;
  const EDGES = FORMATIONS[DEFAULT_FORMATION].edges;
  const DEGREE = FORMATIONS[DEFAULT_FORMATION].degree;

  const engine = {
    FORMATIONS, FORMATION_IDS, DEFAULT_FORMATION, getFormation,
    SLOTS, SLOT_BY_ID, EDGES, DEGREE,
    TIER_TALENT, TIER_ORDER, TIER_WEIGHTS, PREMIUM_TIERS, ROUNDS, CARDS_PER_ROUND,
    playerSlots, slotAccepts, openPositions, legalSlotsFor, canPlace, canMove, filledCount, squadOvr, playerChem, squadRating,
    lineRaw, lineResult, dotFromConn, scoreLineup,
    mulberry32, rollTier, fallbackTiers, dealRound, emptyLineup, remapLineup,
  };
  if (typeof module !== "undefined" && module.exports) module.exports = engine;
  root.PitchEngine = engine;
})(typeof window !== "undefined" ? window : globalThis);
