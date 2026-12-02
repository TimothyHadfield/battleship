// Battleship arena: measures computer players through the real rules engine (js/engine.js).
//
//   node tests/arena.mjs shots <brainA> <brainB> [games] [rules] [seed] [hider]
//       Both brains hunt the SAME seeded hidden fleets (one shot per turn); prints average shots to sink
//       the whole fleet for each, and the paired difference A-B with a 95% interval.
//   node tests/arena.mjs duel <brainA> <brainB> [pairs] [rules] [seed]
//       Full games, both seats firing. Each seeded pair of fleets is played twice with the brains swapped
//       (same fleets, same first player), and the first player alternates between pairs. Prints A's win
//       rate with a 95% interval. Salvo games are measured this way (shots per turn depend on losses).
//
// Brains: base (frozen 2026-12-01 Density, tests/baseline-ai.js), random, hunt, density, best (js/ai.js levels).
// Rules: std | unnamed | notouch | mb1967 | salvo | salvoall | salvo1967 | small | sea | n8 | n12 | again
//        (comma-joined, e.g. "unnamed,notouch").
// Check of fairness: `node tests/arena.mjs duel base base 1000` must come out even.
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const E = require('../js/engine.js');
const D = require('../js/density.js');
const AI = require('../js/ai.js');
const BASE = require('./baseline-ai.js');

export function rngOf(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// A brain = how it fires (fire) + how it hides its own fleet (place). The page does both through game.mjs.
const randomPlace = (fleet, opts, rng) => AI.randomFleet(fleet, opts.noTouch, rng, opts.size);
const basePlace = (fleet, opts, rng) => BASE.AI.randomFleet(fleet, opts.noTouch, rng, opts.size);
const level = (lv) => ({ fire: (K, k, rng) => AI.choose(lv, K, k, rng), place: (f, o, rng) => AI.fleetFor(lv, f, o, rng) });
export const BRAINS = {
  base: { fire: (K, k, rng) => BASE.AI.choose('hard', K, k, rng), place: basePlace },
  random: level('easy'),
  hunt: level('medium'),
  density: level('hard'),
  // density's shooting with random placement (to separate the two effects)
  densityR: { fire: (K, k, rng) => AI.choose('hard', K, k, rng), place: randomPlace },
};

export function rulesOf(spec) {
  const o = { first: 0 };
  for (const r of String(spec || 'std').split(',')) {
    if (r === 'unnamed') o.named = false;
    else if (r === 'notouch') o.noTouch = true;
    else if (r === 'mb1967') o.edition = 'mb1967';
    else if (r === 'salvo') o.salvo = true;
    else if (r === 'salvoall') { o.salvo = true; o.salvoAll = true; }
    else if (r === 'salvo1967') { o.salvo = true; o.salvoAll = true; o.edition = 'mb1967'; }
    else if (r === 'small') o.fleet = 'small';
    else if (r === 'sea') o.fleet = 'sea';
    else if (r === 'n8') o.size = 8;
    else if (r === 'n12') o.size = 12;
    else if (r === 'again') o.again = true;
    else if (r !== 'std') throw new Error('unknown rule ' + r);
  }
  return E.normOpts(o);
}

function fleetFor(brain, opts, seed) {
  return brain.place(E.fleetOf(opts), opts, rngOf(seed));
}

/** One computer move through the same path the page uses (game.mjs bot: public view -> knowledge -> choose). */
function move(brain, st, seat, rng) {
  const pub = E.publicView(st);
  const K = D.knowledge(pub, 1 - seat);
  return { t: 'fire', cells: brain.fire(K, pub.need || 1, rng) };
}

/** Shots `brain` needs to sink the fleet `hider` hides with this seed (seat 0 fires every turn; seat 1 never shoots). */
export function shotsGame(brain, opts, seed, rng, hider = BRAINS.base) {
  const o = Object.assign({}, opts, { salvo: false, salvoAll: false, first: 0 });
  let st = E.newGame(o, rngOf(seed));
  st = E.apply(st, 0, E.placeMove(fleetFor(BRAINS.base, o, seed ^ 0x51ed)));
  st = E.apply(st, 1, E.placeMove(fleetFor(hider, o, seed)));
  let n = 0;
  while (st.phase === 'fire') {
    const mv = move(brain, st, 0, rng);
    st = E.apply(st, 0, mv);
    n += mv.cells.length;
    if (st.turn === 1) { st.turn = 0; st.shotsLeft = 1; }   // the measuring harness skips seat 1's turn
    if (n > 400) throw new Error('runaway');
  }
  return n;
}

/** A full game; returns the winning seat. */
export function duelGame(brains, opts, seedA, seedB, first, rngs) {
  const o = Object.assign({}, opts, { first });
  let st = E.newGame(o, rngOf(seedA ^ seedB));
  st = E.apply(st, 0, E.placeMove(fleetFor(brains[0], o, seedA)));
  st = E.apply(st, 1, E.placeMove(fleetFor(brains[1], o, seedB)));
  for (let g = 0; st.phase === 'fire'; g++) {
    const seat = st.turn;
    st = E.apply(st, seat, move(brains[seat], st, seat, rngs[seat]));
    if (g > 2000) throw new Error('runaway');
  }
  return st.winner;
}

export function meanCI(xs) {
  const n = xs.length, m = xs.reduce((a, b) => a + b, 0) / n;
  const v = xs.reduce((a, b) => a + (b - m) * (b - m), 0) / Math.max(1, n - 1);
  return { n, mean: m, sd: Math.sqrt(v), ci: 1.96 * Math.sqrt(v / n) };
}

function main() {
  const [mode = 'shots', a = 'base', b = 'base', countS, rules = 'std', seedS, hide = 'base'] = process.argv.slice(2);
  const count = +countS || (mode === 'duel' ? 500 : 1000), seed0 = +seedS || 1;
  const opts = rulesOf(rules);
  const A = BRAINS[a], B = BRAINS[b];
  if (!A || !B) throw new Error('brains: ' + Object.keys(BRAINS).join(', '));
  const t0 = process.cpuUsage();
  if (mode === 'shots') {
    const sa = [], sb = [], diff = [];
    for (let i = 0; i < count; i++) {
      const seed = seed0 * 1000003 + i;
      const H = BRAINS[hide], x = shotsGame(A, opts, seed, rngOf(seed * 7 + 1), H), y = shotsGame(B, opts, seed, rngOf(seed * 7 + 2), H);
      sa.push(x); sb.push(y); diff.push(x - y);
    }
    const ra = meanCI(sa), rb = meanCI(sb), rd = meanCI(diff);
    console.log(`shots ${rules}  ${count} fleets hidden by ${hide}   ${a}: ${ra.mean.toFixed(2)} ±${ra.ci.toFixed(2)}   ${b}: ${rb.mean.toFixed(2)} ±${rb.ci.toFixed(2)}   ${a}-${b}: ${rd.mean.toFixed(2)} ±${rd.ci.toFixed(2)}`);
  } else if (mode === 'duel') {
    let winsA = 0, games = 0;
    const res = [];
    for (let i = 0; i < count; i++) {
      const sA = seed0 * 2000003 + 2 * i, sB = sA + 1, first = i % 2;
      // game 1: A in seat 0; game 2: same fleets and first player, brains swapped
      const w1 = duelGame([A, B], opts, sA, sB, first, [rngOf(sA * 3 + 1), rngOf(sA * 3 + 2)]);
      const w2 = duelGame([B, A], opts, sA, sB, first, [rngOf(sA * 3 + 2), rngOf(sA * 3 + 1)]);
      const x = (w1 === 0 ? 1 : 0) + (w2 === 1 ? 1 : 0);
      winsA += x; games += 2; res.push(x / 2);
    }
    const r = meanCI(res);
    console.log(`duel ${rules}  ${games} games  ${a} wins ${(100 * winsA / games).toFixed(1)}% ±${(100 * r.ci).toFixed(1)} vs ${b}`);
  } else throw new Error('mode: shots | duel');
  const u = process.cpuUsage(t0);
  console.log(`cpu ${((u.user + u.system) / 1e6).toFixed(1)} s`);
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) main();
