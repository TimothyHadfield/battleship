// Computer players: fair play (decisions use only what that seat may know) and Density's hidden fleet.
// node tests/ai.test.mjs
import assert from "assert";
import { createRequire } from "module";
import { makeGame } from "../js/game.mjs";
const require = createRequire(import.meta.url);
const E = require("../js/engine.js"), D = require("../js/density.js"), AI = require("../js/ai.js");
const game = makeGame(E, D, AI);

function mul(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
let passed = 0;
function test(name, fn) { fn(); passed++; console.log("ok", name); }
const ctx = (s, seat) => ({ pub: game.publicView(s), mine: game.privateView(s, seat), state: s });

// Fair play: swap the human's hidden fleet for another fleet that fits the same shot record; every level must
// make exactly the same placement and the same shots (same seed). A computer that peeked would change.
test("decisions don't change when the opponent's hidden fleet changes", () => {
  for (const lv of AI.LEVELS) for (const rules of [{}, { salvo: true, salvoAll: true }, { named: false, noTouch: true }]) {
    const rng = mul(17);
    let s = game.setup(2, Object.assign({ first: 1, levels: ["hard", lv] }, rules), rng);
    const fl = E.fleetOf(s.opts);
    s = game.apply(s, 0, E.placeMove(AI.randomFleet(fl, s.opts.noTouch, rng)));
    // placement: the other seat's fleet is already down and hidden; a different one must not change the bot's fleet
    const alt = JSON.parse(JSON.stringify(s)); alt.ships[0] = AI.randomFleet(fl, s.opts.noTouch, mul(99)).map((c) => c.slice().sort((a, b) => a - b));
    const p1 = game.bot(ctx(s, 1), 1, mul(5)), p2 = game.bot(ctx(alt, 1), 1, mul(5));
    assert.deepStrictEqual(p1, p2, lv + " placement peeked");
    s = game.apply(s, 1, p1);
    // firing: a few volleys from the computer seat (seat 1 fires first), each checked against a twin state
    // whose hidden fleet 0 is moved to squares not yet shot at (no shot result changes)
    for (let v = 0; v < 4 && !game.isOver(s); v++) {
      if (s.turn === 1) {
        const twin = JSON.parse(JSON.stringify(s));
        const shot = new Set(s.shots[0].map((x) => x.c));
        if (!s.shots[0].length) twin.ships[0] = alt.ships[0];
        const a = game.bot(ctx(s, 1), 1, mul(40 + v)), b = game.bot(ctx(twin, 1), 1, mul(40 + v));
        assert.deepStrictEqual(a, b, lv + " shot peeked");
        assert.ok(a.cells.every((c) => !shot.has(c)));
        s = game.apply(s, 1, a);
      } else s = game.apply(s, 0, game.bot(ctx(s, 0), 0, rng));
    }
  }
});

// Density hides: its fleets sit where the opening heatmap rates squares least likely; the others stay random.
test("Density hides its fleet where the heatmap looks last; Random and Hunt place at random", () => {
  const opts = E.normOpts({}), fl = E.fleetOf(opts), prior = D.heat(D.blank(fl, opts)).p;
  const score = (f) => f.reduce((s, sh) => s + sh.reduce((a, c) => a + prior[c], 0), 0);
  const mean = (lv) => {
    let t = 0;
    for (let g = 0; g < 60; g++) {
      const s = game.setup(2, { first: 0, levels: ["hard", lv] }, mul(g + 1));
      const mv = game.bot(ctx(s, 1), 1, mul(g + 1000));
      assert.strictEqual(E.fleetError(mv.ships.map((x) => x.cells), fl, false), null);
      t += score(mv.ships.map((x) => x.cells));
    }
    return t / 60;
  };
  const rand = mean("easy"), hunt = mean("medium"), dens = mean("hard");
  assert.ok(Math.abs(rand - hunt) < 0.25, "Random and Hunt place the same way");
  assert.ok(dens < rand - 0.6, `Density's fleet should be harder to find (score ${dens.toFixed(2)} vs random ${rand.toFixed(2)})`);
});

test("hidden fleets are legal under every house rule", () => {
  const sets = [{}, { noTouch: true }, { size: 8 }, { size: 12 }, { fleet: "small" }, { fleet: "sea" }, { edition: "mb1967", salvo: true, salvoAll: true }, { named: false }];
  sets.forEach((o, i) => {
    const opts = E.normOpts(o), fl = E.fleetOf(opts);
    for (let g = 0; g < 8; g++) {
      const f = AI.hiddenFleet(fl, opts, mul(i * 100 + g));
      assert.strictEqual(E.fleetError(f, fl, opts.noTouch, opts.size), null, JSON.stringify(o));
    }
  });
});

test("Density's hidden fleet differs game to game", () => {
  const opts = E.normOpts({}), fl = E.fleetOf(opts), seen = new Set();
  for (let g = 0; g < 30; g++) seen.add(JSON.stringify(AI.hiddenFleet(fl, opts, mul(g + 7))));
  assert.ok(seen.size >= 29);
});

console.log(passed + " ai tests passed");
