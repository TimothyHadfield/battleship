/* Battleship as an online.js game (see Board and Card Games/_online/README.md).
   makeGame(E, D, AI) so the same file runs in the browser (window.BS*) and in node tests.
   Ship positions live only in privateView; publicView is the shot record everyone may see. */
/** Undo's list after a reload, made again from the saved game (it holds both fleets and every shot, so nothing extra is
 *  saved): the game as it stood each time seat 0 was to fire. [] when the replay doesn't end on the saved game. */
export function takeBacks(E, saved) {
  try {
    let g = Object.assign(E.newGame(saved.opts), { ships: saved.ships, phase: "fire", first: saved.first, turn: saved.first, volley: 1 });
    if (saved.levels) g.levels = saved.levels;
    if (saved.fixed) g.fixed = saved.fixed;
    g.shotsLeft = E.shotsFor(g, g.turn);
    const out = [], total = saved.shots[0].length + saved.shots[1].length;
    let study = 0;
    for (let n = 0; ; n = g.shots[0].length + g.shots[1].length) {
      if (g.turn === 0) out.push({ n, state: g, study });
      if (n >= total) break;
      const b = 1 - g.turn, at = g.shots[b].length;
      if (g.turn === 0) study++;
      g = E.apply(g, g.turn, { t: "fire", cells: saved.shots[b].slice(at, at + E.cellsPerAction(g)).map((x) => x.c) });
    }
    const key = (s) => JSON.stringify([s.shots, s.sunk, s.turn, s.shotsLeft, s.volley]);
    return key(g) === key(saved) ? out : [];
  } catch (e) { return []; }
}
export function makeGame(E, D, AI) {
  const game = {
    id: "battleship",
    minSeats: 2, maxSeats: 2,
    setup(n, options = {}, rng = Math.random) {
      if (options.resume) return JSON.parse(JSON.stringify(options.resume)); // a saved local game, picked up after a reload
      const st = E.newGame(options, rng);
      const lv = options.levels || [];
      st.levels = [0, 1].map((i) => (AI.LEVELS.includes(lv[i]) ? lv[i] : "hard"));
      // a computer seat's fleet chosen in advance (the Daily game's fleet, the guided game's): host state only
      if (Array.isArray(options.fixed)) st.fixed = options.fixed;
      return st;
    },
    toAct(s) { return E.toAct(s); },
    apply(s, seat, action) { return E.apply(s, seat, action); },
    publicView(s) { const v = E.publicView(s); v.levels = s.levels; return v; },
    privateView(s, seat) { return E.privateView(s, seat); },
    bot(ctx, seat, rng = Math.random) {
      const pub = ctx.pub;
      if (pub.phase === "place") {
        const fx = ctx.state && ctx.state.fixed && ctx.state.fixed[seat];
        const n = E.sizeOf(pub);
        const lv = (pub.levels && pub.levels[seat]) || "hard";
        return E.placeMove(fx && !E.fleetError(fx, pub.fleet, pub.opts.noTouch, n) ? fx : AI.fleetFor(lv, pub.fleet, pub.opts, rng));
      }
      const K = D.knowledge(pub, 1 - seat);
      const level = (pub.levels && pub.levels[seat]) || "hard";
      return { t: "fire", cells: AI.choose(level, K, pub.need || 1, rng) };
    },
    isOver(s) { return s.phase === "over"; },
  };
  return game;
}
