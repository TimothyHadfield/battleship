// Leaving things the right way: an online room (Leave, New game, Daily, guided), Back during a battle and in Replay,
// Undo after a reload.   node tests/leave-ui.mjs [shotDir]     WebKit at 393, Chromium at 1440
// No network: online.js is the real file, only createOnline is replaced by a room this test drives (window.ROOM).
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), OUT = process.argv[2], ONLY = process.env.ONLY;
const pw = (await import(pathToFileURL(path.join(os.homedir(), ".claude/tools/node_modules/playwright/index.mjs")).href)).default;

/** A two-seat room: you (seat 0) against "Ben". ROOM.play(cells) = one whole round; ROOM.benLeaves() = a late room update. */
const FAKE = `
export function createOnline({ game }) {
  const on = {}, emit = (k, v) => (on[k] || []).forEach((f) => f(v));
  let st = null, status = "lobby", seats = [], opts = {}, left = false;
  const snap = () => ({ mode: "online", status, code: "42", matchId: window.ROOM_ID || "battleship_42_1", createdAt: 1, isHost: true, mySeat: 0, options: opts, seats: JSON.parse(JSON.stringify(seats)),
    pub: st && JSON.parse(JSON.stringify(game.publicView(st))), mine: st && game.privateView(st, 0), myTurn: !!st && game.toAct(st).includes(0) });
  const say = () => { if (!left || window.ROOM_LATE) emit("change", snap()); };
  const R = {
    mode: "online", left: 0, on(k, f) { (on[k] = on[k] || []).push(f); }, ready: async () => {}, resume: async () => false, noTakeover() {}, watchOpen: () => () => {},
    async createRoom(o) { opts = o.options; seats = [{ kind: "human", name: o.name, online: true, isHost: true }, { kind: "human", name: "Ben", online: true }]; try { localStorage.setItem("online.battleship", JSON.stringify({ code: "42" })); } catch (e) {} say(); return { ok: true }; },
    async start() { st = game.setup(2, Object.assign({}, opts, { first: 0 })); status = "playing"; say(); return { ok: true }; },
    async act(a) { st = game.apply(st, 0, a); if (game.isOver(st)) status = "finished"; say(); return { ok: true }; },
    ben() { while (!game.isOver(st) && game.toAct(st).includes(1)) { const bad = st.phase === "fire" && window.BEN_MISSES; let a = game.bot({ pub: game.publicView(st), state: st }, 1);
      if (bad) { const mine = new Set(st.ships[0].flat()), shot = new Set(st.shots[0].map((x) => x.c)); a = { t: "fire", cells: [Array.from({ length: 100 }, (_, c) => c).find((c) => !mine.has(c) && !shot.has(c))] }; } st = game.apply(st, 1, a); } if (game.isOver(st)) status = "finished"; say(); },
    ships: () => st.ships[1].flat(), over: () => game.isOver(st),
    benLeaves() { seats[1] = { kind: "computer", name: "Ben (computer)" }; say(); },
    benHostGoes(room) { seats[1] = { kind: "human", name: "Ben", online: false }; emit("change", room === "closed" ? { mode: "online", status: "closed", code: "42" } : snap()); },
    async leave() { R.left++; left = true; try { localStorage.removeItem("online.battleship"); } catch (e) {} return { ok: true }; }, async close() { return R.leave(); },
  };
  window.ROOMS = (window.ROOMS || []).concat(R); window.ROOM = R; return R;
}
`;
const T = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".json": "application/json", ".webmanifest": "application/manifest+json" };
const server = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split("?")[0]); if (p.endsWith("/")) p += "index.html";
  if (p === "/before.html") { r.writeHead(200, { "content-type": "text/html" }); r.end("<title>before</title>the page before"); return; }
  fs.readFile(path.join(ROOT, p), (e, d) => {
    if (e || p === "/sw.js") { r.writeHead(404); r.end(); return; }
    if (p === "/js/online.js") d = d.toString("utf8").replace("export function createOnline(", "function realOnline(") + FAKE;
    r.writeHead(200, { "content-type": T[path.extname(p)] || "application/octet-stream", "cache-control": "no-store" }); r.end(d);
  });
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
const URL0 = `http://127.0.0.1:${server.address().port}`;
let bad = 0;
const check = (good, name) => { if (!good) bad++; console.log((good ? "ok   " : "FAIL ") + name); };
setTimeout(() => { console.log("FAIL out of time"); process.exit(3); }, 420000).unref();

for (const [w, h, engine] of [[393, 659, "webkit"], [1440, 900, "chromium"]]) {
  const b = await pw[engine].launch(), phone = w < 900;
  const errs = [];
  /** A fresh visitor with an ordinary page behind the site; run(p, tools). */
  async function scene(name, run, hash = "") {
    if (ONLY && !name.includes(ONLY)) return;
    const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: phone, hasTouch: phone, serviceWorkers: "block" });
    await c.addInitScript(() => { try { localStorage.setItem("coach-offer:bs-first", "true"); if (!localStorage.getItem("battleship:v1")) localStorage.setItem("battleship:v1", JSON.stringify({ settings: { heatRated: 1, botSpeed: "fast", first: 0, name: "Ann" } })); } catch (e) {} });
    const p = await c.newPage(); p.setDefaultTimeout(6000); p.on("pageerror", (e) => errs.push(name + ": " + e.message));
    const wait = (ms) => p.waitForTimeout(ms);
    const K = {
      wait, ok: (good, t) => check(good, `${w} ${name}: ${t}`),
      tap: async (sel) => { await p.locator(sel).first().click({ force: true }); await wait(250); },
      back: async () => { await p.goBack({ timeout: 3000 }).catch(() => {}); await wait(450); },
      here: () => p.url().startsWith(URL0) && !p.url().includes("before.html"),
      sheet: () => p.evaluate(() => { const s = document.querySelector("#sheet"); return s && !s.hidden && s.offsetHeight ? s.innerText.replace(/\s+/g, " ").trim() : ""; }).catch(() => "(left the site)"),
      tab: () => p.evaluate(() => document.querySelector("#tabs .on").dataset.tab).catch(() => "(left the site)"),
      stats: () => p.evaluate(() => { const s = Profile.stats(); return `${s.games} games, ${s.wins} wins, Elo ${s.elo && s.elo.games ? s.elo.rating : "-"}, log ${Profile.log().map((g) => g.m + ":" + g.r).join(" ")}`; }),
      shot: async (n) => { if (OUT) await p.screenshot({ path: `${OUT}/leave-${w}-${n}.png` }); },
      myTurn: () => p.waitForFunction(() => document.querySelector("#bigGrid.firing") && BSApp.P.snap.pub.turn === 0),
      /** n shots of mine at the computer, each at open water of its fleet, so the game goes on. */
      fire: async (n) => { for (let i = 0; i < n; i++) { await K.myTurn(); const c = await p.evaluate(() => { const s = BSApp.P.room.state, sh = new Set(s.ships[1].flat()), done = new Set(s.shots[1].map((x) => x.c)); return Array.from({ length: 100 }, (_, k) => k).find((k) => !sh.has(k) && !done.has(k)); }); await K.tap(`#bigGrid .cell[data-c="${c}"]`); await K.tap('[data-act="fire"]'); } await K.myTurn(); },
      room: async (rounds) => { // a room with Ben, both fleets in, some rounds played
        await K.tap('[data-act="newsheet"]'); await K.tap('[data-opp="online"]'); await K.tap('[data-act="create"]'); await K.tap('[data-act="ostart"]'); await K.tap('[data-act="ready"]'); await p.evaluate(() => { window.BEN_MISSES = 1; ROOM.ben(); }); await wait(200);
        if (rounds) await p.evaluate(async (n) => { const t = ROOM.ships(); for (let i = 0; i < n && !ROOM.over(); i++) { await BSApp.P.room.act({ t: "fire", cells: [t[i]] }); if (!ROOM.over()) ROOM.ben(); } }, rounds);
        await wait(300);
      },
    };
    await p.goto(URL0 + "/before.html"); await p.goto(URL0 + "/" + hash); await p.waitForFunction(() => window.BSApp); await wait(400);
    try { await run(p, K); } catch (e) { check(false, `${w} ${name}: ${e.message.split("\n")[0]}`); }
    await c.close();
  }

  // 1. a finished room never reaches the next game
  await scene("new game after online", async (p, K) => {
    await K.room(99); const s0 = await K.stats(); K.ok(/^1 games, 1 wins, Elo -/.test(s0), "the online win counts once: " + s0);
    await K.tap('#info [data-act="again"]'); await K.wait(300);
    K.ok(await p.evaluate(() => ROOM.left === 1 && !BSApp.P.online && !localStorage.getItem("online.battleship")), "the room is left");
    await K.tap('[data-act="ready"]'); await K.fire(2);
    await p.evaluate(() => { window.ROOM_LATE = 1; ROOMS[0].benLeaves(); }); await K.wait(400);
    K.ok(await p.evaluate(() => BSApp.P.mode === "computer" && BSApp.P.snap.pub.phase === "fire" && BSApp.P.snap.pub.shots[1].length === 2), "Ben leaves later: the computer game goes on");
    K.ok(await K.stats() === s0, "and My stats stay: " + await K.stats()); await K.shot("1-computer-goes-on");
    await p.reload(); await p.waitForFunction(() => window.BSApp && BSApp.P.snap); await K.wait(300);
    K.ok(await p.evaluate(() => BSApp.P.mode === "computer" && BSApp.P.snap.pub.shots[1].length === 2), "a reload brings back the computer game, not the room");
  });
  // The kit's side of this (the room is handed over, not deleted) runs in two real browsers:
  // _online/test/hostleaves.browsers.mjs battleship <this folder>
  await scene("the other player starts a new game after the end", async (p, K) => {
    await K.room(99); await K.wait(3000); const s0 = await K.stats(), t0 = await K.sheet(); // the result has come up
    await p.evaluate(() => ROOM.benHostGoes()); await K.wait(400);
    const t1 = await K.sheet(); K.ok(await p.evaluate(() => BSApp.P.mode === "online" && BSApp.P.snap.pub.phase === "over") && /win/i.test(t1), "my result stays: " + t1.slice(0, 60));
    K.ok(t1 === t0 && await K.stats() === s0, "word for word, and My stats too"); await K.shot("1-other-left");
  });
  await scene("a result of another room", async (p, K) => {
    await K.room(3); await p.evaluate(() => { window.ROOM_ID = "battleship_42_2"; }); // the end of some other game arrives in this room's place
    const s0 = await K.stats(); await p.evaluate(() => { const s = JSON.parse(JSON.stringify(BSApp.P.snap)); s.matchId = "battleship_42_2"; s.pub.phase = "over"; s.pub.winner = 0; s.status = "finished"; BSApp.onSnap(s); }); await K.wait(300);
    K.ok(await K.stats() === s0, "is not counted for this one: " + await K.stats());
  });

  // 2. Leave in the middle asks, once
  await scene("Leave", async (p, K) => {
    await K.room(3); await K.tap('#info [data-act="leave"]');
    const t = await K.sheet(); K.ok(/Leave this room\? A computer takes your seat\./.test(t) && await p.evaluate(() => ROOM.left === 0), "asks first: " + (t || "no box")); await K.shot("2-leave");
    K.ok(await p.evaluate(() => document.querySelectorAll(".pf-ask").length + (document.querySelector("#sheet").hidden ? 0 : 1)) === 1, "one box");
    await K.back(); K.ok(K.here() && !(await K.sheet()) && await p.evaluate(() => ROOM.left === 0 && BSApp.P.mode === "online"), "Back = stay in the game");
    await K.tap('#info [data-act="leave"]'); await K.tap("#sheet [data-act=close]"); K.ok(await p.evaluate(() => ROOM.left === 0 && BSApp.P.mode === "online"), "the first button = stay in the game");
    await K.tap('#info [data-act="leave"]'); await K.tap("#sheet [data-go]"); await K.wait(400);
    K.ok(K.here() && await p.evaluate(() => ROOM.left === 1 && BSApp.P.mode === "computer" && !BSApp.P.online), "Leave leaves"); K.ok(!(await K.sheet()), "and no box stays");
  });
  await scene("Leave a rated game", async (p, K) => {
    await K.room(3); await p.evaluate(() => { Profile.match.leaving = () => true; const real = Profile.confirmQuit; Profile.confirmQuit = (s) => real(s, { always: true, title: "Leave this game?" }); });
    await K.tap('#info [data-act="leave"]'); await K.wait(300);
    K.ok(!(await K.sheet()) && await p.locator(".pf-ask").count() === 1, "only the kit's own box");
  });
  await scene("Leave after the end", async (p, K) => {
    await K.room(99); await K.tap('#info [data-act="endsheet"]'); await K.tap('#sheet [data-act="leave"]'); await K.wait(300);
    K.ok(await p.evaluate(() => ROOM.left === 1 && BSApp.P.mode === "computer") && !(await K.sheet()), "asks nothing");
  });
  for (const [what, go] of [["Daily", (p) => p.evaluate(() => { Profile.openPanel({ tab: "daily" }); document.querySelector('[data-pf="play"]').click(); })], ["guided game", async (p, K) => { await K.tap('#tabs [data-tab="settings"]'); await K.tap('#settings [data-act="guided"]'); }]])
    await scene(what + " from an online game", async (p, K) => {
      await K.room(3); await go(p, K); await K.wait(400);
      K.ok(/Leave this room\?/.test(await K.sheet()) && await p.evaluate(() => ROOM.left === 0), "asks first: " + (await K.sheet() || "no box"));
      if (await p.locator("#sheet [data-go]").count()) await K.tap("#sheet [data-go]"); await K.wait(500);
      K.ok(await p.evaluate((g) => ROOM.left === 1 && BSApp.P.mode === "computer" && (g ? BSApp.P.guided : BSApp.P.daily), what !== "Daily"), "then the room is left and it starts");
    });

  // 3. Back in Replay
  await scene("Replay", async (p, K) => {
    await K.room(99); await K.tap('#info [data-act="endsheet"]'); await K.tap('#sheet [data-act="review"]'); await K.tap('[data-act="revnext"]'); K.ok(await p.evaluate(() => !!BSApp.P.review && BSApp.P.review.i === 1), "opens"); await K.shot("3-replay");
    await K.wait(2800); K.ok(!(await K.sheet()), "the result doesn't pop up over it");
    await K.back(); K.ok(K.here() && await p.evaluate(() => !BSApp.P.review && !!document.querySelector('#info [data-act="review"]')), "Back closes it, the boards stay");
    await K.tap('#info [data-act="review"]'); await K.tap('[data-act="revclose"]'); K.ok(await p.evaluate(() => !BSApp.P.review) && K.here(), "so does its button");
    await K.tap('#info [data-act="review"]'); await K.tap('#tabs [data-tab="rules"]'); await K.back(); K.ok(await p.evaluate(() => !!BSApp.P.review) && await K.tab() === "play", "Back from Rules returns to it"); await K.back(); K.ok(K.here() && await p.evaluate(() => !BSApp.P.review), "then Back closes it");
    await K.back(); K.ok(!K.here(), "and one more Back leaves the site, nothing is left behind");
  });

  // 4. Back during a battle always asks before the site is left
  const asks = async (K, t) => { await K.back(); K.ok(K.here() && /Leave this game\?/.test(await K.sheet()), t + ": " + (K.here() ? await K.sheet() || "no box" : "left the site")); };
  await scene("Back", async (p, K) => {
    await K.tap('[data-act="ready"]'); await K.fire(1);
    await asks(K, "asks"); await K.shot("4-back"); await K.tap('#sheet [data-act="close"]'); await asks(K, "again right after Keep playing");
    await K.back(); K.ok(K.here() && !(await K.sheet()), "Back on the box = Keep playing"); await asks(K, "and asks again after that");
    await K.tap('#sheet [data-act="close"]'); await K.fire(1); await asks(K, "after another shot");
    await K.tap('#sheet [data-act="leavego"]'); await K.wait(500); K.ok(!K.here(), "Leave leaves, however often it asked");
  });
  await scene("Back, another tab first", async (p, K) => {
    await K.tap('#tabs [data-tab="rules"]'); await K.tap('#tabs [data-tab="play"]'); await K.tap('[data-act="ready"]'); await K.fire(1);
    await K.back(); K.ok(await K.tab() === "rules", "Back goes to the tab before"); await K.back(); K.ok(K.here() && await K.tab() === "play", "then to the game"); await asks(K, "then it asks");
    await K.tap('#sheet [data-act="leavego"]'); await K.wait(500); K.ok(!K.here(), "Leave leaves");
  });
  await scene("Back, Play tapped while on Play", async (p, K) => { await K.tap('#tabs [data-tab="play"]'); await K.tap('[data-act="ready"]'); await K.fire(1); await asks(K, "asks"); });
  await scene("Back, opened on Rules", async (p, K) => { await K.tap('#tabs [data-tab="play"]'); await K.tap('[data-act="ready"]'); await K.fire(1); await K.back(); K.ok(await K.tab() === "rules", "Back goes to Rules"); await asks(K, "then it asks, with the game in view"); }, "#rules");
  await scene("Back after a reload", async (p, K) => { await K.tap('[data-act="ready"]'); await K.fire(1); await p.reload(); await p.waitForFunction(() => window.BSApp && BSApp.P.snap); await K.wait(300); await asks(K, "asks"); });
  await scene("Back with no game", async (p, K) => { await K.tap('[data-act="random"]'); for (let i = 0; i < 2 && K.here(); i++) await K.back(); K.ok(!K.here(), "leaves the site"); });

  // 5. Undo after a reload
  await scene("Undo", async (p, K) => {
    await K.tap('[data-act="ready"]'); await K.fire(3); const h0 = await p.evaluate(() => JSON.stringify(BSApp.P.hist));
    await p.reload(); await p.waitForFunction(() => window.BSApp && BSApp.P.snap); await K.wait(400);
    K.ok(await p.evaluate(() => { const u = document.querySelector('[data-act="undo"]'); return !!u && !u.disabled; }), "is there after a reload"); await K.shot("5-undo");
    K.ok(await p.evaluate(() => JSON.stringify(BSApp.P.hist)) === h0, "with the same steps as before it");
    for (const n of [2, 1, 0]) { if (await p.isEnabled('[data-act="undo"]')) await K.tap('[data-act="undo"]'); K.ok(await p.evaluate(() => BSApp.P.snap.pub.shots[1].length) === n, `takes back to ${n} shots`); }
    K.ok(await p.isDisabled('[data-act="undo"]'), "and stops at the start");
  });
  if (!ONLY || ONLY === "errors") check(!errs.length, `${w}: no page errors ${errs.join(" | ")}`);
  await b.close();
}
server.close();
console.log(bad ? `\n${bad} failed` : "\nall ok");
process.exit(bad ? 1 : 0);
