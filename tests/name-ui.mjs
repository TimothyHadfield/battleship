// The opponent's name plate on the lid (online and pass-the-phone): a short name is shown whole ("Ben", not "B…"),
// a long one may be cut, and the ships and the Shots count stay whole, in place and clear of each other.
//   node tests/name-ui.mjs [shotDir]     WebKit at 393 and 375, Chromium at 1440. No network: the snapshot is made here.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), OUT = process.argv[2];
const E = require(ROOT + "/js/engine.js"), D = require(ROOT + "/js/density.js"), AI = require(ROOT + "/js/ai.js");
const { makeGame } = await import(pathToFileURL(ROOT + "/js/game.mjs").href);
const pw = (await import(pathToFileURL(path.join(os.homedir(), ".claude/tools/node_modules/playwright/index.mjs")).href)).default;

// a real game between two computers, stopped after n shots each (0 = just started), or played out
function snapAt(n, fleet) {
  const game = makeGame(E, D, AI);
  let a = 7; const rng = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  let st = game.setup(2, Object.assign({ levels: ["medium", "medium"], first: 0 }, fleet ? { fleet } : {}), rng);
  const bot = (s) => { st = game.apply(st, s, game.bot({ pub: game.publicView(st), state: st }, s, rng)); };
  bot(0); bot(1);
  while (st.phase === "fire" && (st.shots[1].length < n || st.turn !== 0)) bot(st.turn);
  return { status: "playing", code: "", mySeat: 0, myTurn: st.phase === "fire", pub: JSON.parse(JSON.stringify(game.publicView(st))), mine: { ships: st.ships[0] } };
}
const GAMES = { start: snapAt(0), middle: snapAt(30), over: snapAt(1e9) };
GAMES["10 ships"] = snapAt(30, "sea");
const SHORT = ["Ben", "Emma", "Marco"], LONG = "Maximilian Wo";

const T = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".json": "application/json", ".webmanifest": "application/manifest+json" };
const server = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split("?")[0]); if (p.endsWith("/")) p += "index.html";
  fs.readFile(path.join(ROOT, p), (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": T[path.extname(p)] || "application/octet-stream" }); r.end(d); });
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
let bad = 0;
const check = (good, name) => { if (!good) bad++; console.log((good ? "ok   " : "FAIL ") + name); };
for (const [w, h, engine] of [[393, 659, "webkit"], [375, 667, "webkit"], [1440, 900, "chromium"]]) {
  const b = await pw[engine].launch(), phone = w < 900;
  const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: phone, hasTouch: phone, deviceScaleFactor: phone ? 2 : 1, serviceWorkers: "block" });
  await c.addInitScript(() => { try { localStorage.setItem("coach-offer:bs-first", "true"); } catch (e) {} });
  const p = await c.newPage(), errs = []; p.on("pageerror", (e) => errs.push(e.message));
  await p.goto(`http://127.0.0.1:${server.address().port}/#play`); await p.waitForFunction(() => window.BSApp); await p.waitForTimeout(500);
  for (const [when, snap] of Object.entries(GAMES)) for (const name of [...SHORT, LONG]) {
    const m = await p.evaluate(([snap, name]) => {
      const A = window.BSApp; A.P.mode = "online"; A.P.view = 0; A.P.counted = A.P.gameId;
      A.onSnap(Object.assign({}, snap, { seats: [{ kind: "human", name: "Ann", online: true }, { kind: "human", name, online: true }] }));
      const r = (e) => e.getBoundingClientRect(), bar = document.querySelector("#pbar"), plate = bar.querySelector(".tbl-plate");
      const chips = [...bar.querySelectorAll(".fchip")], icons = chips.map((x) => r(x.querySelector("svg, .shipicon")));
      const shown = getComputedStyle(plate.parentNode).display !== "none";
      const parts = [...(shown ? [r(plate)] : []), ...chips.map(r), r(bar.lastElementChild)];
      return {
        text: plate.textContent, shown, w: Math.round(r(plate).width), cut: plate.scrollWidth > plate.clientWidth,
        apart: parts.every((a, i) => !i || a.left >= parts[i - 1].right - 0.5), inside: parts[parts.length - 1].right <= r(bar).right && parts[0].left >= r(bar).left,
        names: chips.map((x) => x.querySelector(".nm")).filter((x) => x && getComputedStyle(x).display !== "none" && x.offsetParent && (x.parentNode.scrollWidth > x.parentNode.clientWidth + 0.5)).map((x) => x.textContent),
        icon: Math.round(Math.min(...icons.map((x) => x.width))), carrier: Math.round(icons[0].width),
      };
    }, [snap, name]);
    const line = `${w} ${when}, "${name}": plate ${m.shown ? m.w + " px" + (m.cut ? ", cut" : "") : "hidden"}, ships ${m.carrier}..${m.icon} px`;
    // under 380 px the lid has no plate (2026-10-20): the name is in the status and messages
    check((w < 380 || (m.shown && (name === LONG || !m.cut))) && m.apart && m.inside && !m.names.length && m.icon >= (snap.pub.fleet.length > 5 ? 9 : 20), line + (m.apart ? "" : ", parts overlap") + (m.inside ? "" : ", off the lid") + (m.names.length ? ", ship names cut: " + m.names : ""));
    if (OUT && (name === "Ben" || name === LONG)) await p.screenshot({ path: `${OUT}/bs-${w}-${when.replace(" ", "-")}-${name.slice(0, 3)}.png` });
  }
  // against the computer the plate has a face beside the name: "Density" whole, not "De…" ("Hunt & target" may be cut)
  for (const [when, snap] of Object.entries(GAMES)) for (const [level, name] of [["easy", "Random"], ["medium", "Hunt & target"], ["hard", "Density"]]) {
    const m = await p.evaluate(([snap, level]) => {
      const A = window.BSApp; Object.assign(A.P, { mode: "computer", room: null, level, counted: A.P.gameId, endShown: true });
      A.onSnap(Object.assign({}, snap, { pub: Object.assign({}, snap.pub, { levels: ["hard", level] }) }));
      const r = (e) => e.getBoundingClientRect(), bar = document.querySelector("#pbar"), plate = bar.querySelector(".tbl-plate"), face = bar.querySelector(".capface"), chips = [...bar.querySelectorAll(".fchip")];
      const shown = getComputedStyle(plate.parentNode).display !== "none", parts = [...(shown ? [r(face), r(plate)] : []), ...chips.map(r), r(bar.lastElementChild)], icons = chips.map((x) => Math.round(r(x.querySelector("svg, .shipicon")).width));
      return { text: plate.textContent, shown, w: Math.round(r(plate).width), cut: plate.scrollWidth > plate.clientWidth, apart: parts.every((a, i) => !i || a.left >= parts[i - 1].right - 0.5), inside: parts[parts.length - 1].right <= r(bar).right && parts[0].left >= r(bar).left,
        names: chips.map((x) => x.querySelector(".nm")).filter((x) => x && x.offsetParent && x.parentNode.scrollWidth > x.parentNode.clientWidth + 0.5).map((x) => x.textContent), icon: Math.min(...icons), carrier: icons[0] };
    }, [snap, level]);
    check(m.text === name && (w < 380 || (m.shown && (level === "medium" || !m.cut))) && m.apart && m.inside && !m.names.length && m.icon >= (snap.pub.fleet.length > 5 ? 9 : 18), `${w} ${when}, computer "${name}": plate ${m.shown ? m.w + " px" + (m.cut ? ", cut" : "") : "hidden"}, ships ${m.carrier}..${m.icon} px${m.apart ? "" : ", parts overlap"}${m.inside ? "" : ", off the lid"}${m.names.length ? ", ship names cut: " + m.names : ""}`);
    if (OUT) await p.screenshot({ path: `${OUT}/bs-${w}-${when.replace(" ", "-")}-${level}.png` });
  }
  check(!errs.length, `${w}: no page errors ${errs.join(" | ")}`);
  await b.close();
}
server.close();
console.log(bad ? `\n${bad} failed` : "\nall ok");
process.exit(bad ? 1 : 0);
