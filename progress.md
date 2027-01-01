# Battleship — progress

## START HERE
2027-01-01 (build 36): **shared kits swapped: `online.js` e980ca45, profile 2.5.2, fx 1.0.4** (nobody waits after the host's page reloads right after a friend's move; leaving takes at most about 3 s). `js/app.mjs`: Back while the host hasn't answered stops the join (`P.joining`), and a join that was left says nothing and doesn't touch the game started since (`r.left`).
Read order: this file → `CLAUDE.md` → `docs/rules-check.md` → `docs/ideas.md` → `docs/ai-strength.md`. Last updated: 2026-12-30 (build 31, first row of Status). Computers: (build 24: Density hides its fleet, 69.6% vs the old Density; arena `node tests/arena.mjs duel density base 1500` — modes `shots`/`duel`, rules std/salvo/salvoall/mb1967/unnamed/notouch/sea/small/n8/n12/again; frozen old computer `tests/baseline-ai.js`; hiding exploit check `node tests/_exploit.mjs 200 1`).
Live: https://timothyhadfield.github.io/battleship/ · repo https://github.com/TimothyHadfield/battleship

## Goal right now
A finished Battleship site in the style of Tim's other game sites: real play (computer / pass-the-phone / online), odds where you aim, measured computers, a study layer, a real-table companion.

## Status
| Part | State |
|---|---|
| Leaving, Back, Undo (v31, 2026-12-30) | Six bugs from a new-user test. **Starting any other game leaves the online room first** (`leaveRoom` at the top of `startNew`), and `recordEnd` only counts an online result for the room still open; before, New game after an online win left the room running and the win was counted again as a computer game. **Leave mid-game asks** "Leave this room? A computer takes your seat." (`askRoom`; a rated friend game or challenge gets the kit's own box instead, never both); Daily and the guided game ask too. **Back closes Replay** (`{replay:1}` step). **Back asks "Leave this game?" every time**: it was skipped after "Keep playing", when another tab was opened first, and when Play was tapped while on Play. **Undo survives a reload** (`takeBacks` in game.mjs replays the saved shots; not in Daily). The computer names "Density" and "Random" are whole on a phone; "Hunt & target" is still cut. Profile kit 2.4.3. Test: `node tests/leave-ui.mjs [shots]` (`ONLY=<scene>`; failed for every bug before), `takeBacks` in online.test.mjs, computers in name-ui.mjs |
| Name plate (v30, 2026-12-30) | On a phone the opponent's plate on the lid showed "B…" for "Ben": it shrank before the ship icons did. A person's plate now keeps its room up to 66 px (longer names are cut there) and the Carrier's icon gives way a few px. Under 380 px there is still no plate (2026-10-20). Test: `node tests/name-ui.mjs [shots]` (failed 8 checks before) |
| Friend ratings (v27, 2026-12-30; phase 4 of `_profile/docs/friends-elo-plan.md`) | Profile kit 2.4.2, online.js a77165e1 (v29: a winner who leaves after the end keeps their name). Known since before v27: in headless WebKit on the emulator the host sometimes misses a join after a few rooms in a row ("The host didn't answer"); the build before v27 does it too (`_online/test/rooms.browsers.mjs`). Cause unknown, not checked on a real iPhone. Two signed-in friends in an online room get a head-to-head record and a rating (`Profile.match`; `friendMatch` / `matchChanged` / `matchLine` in app.mjs). It starts with the first shot. Only Classic on the normal board moves the rating; Salvo and house rules count for the record only. While it is on: no heatmap, no Best, no computer takes an away seat, leaving asks first and is a loss. Online games are keyed by the room's match id, so a second game on the same room code is no longer lost. Tests: `_online/test/match.browsers.mjs battleship` |
| Game log + challenge games (v25, 2026-12-14) | shared kit game-profile 2.0. `BS_LOG` + `details()` (profile-bs.mjs): hit rate, aim vs the best shot, shots to win, ships sunk / lost, best run. Challenge switch in New game; heatmap, Best and Undo are off in one; the record opens when both fleets are in (`logStart`), quitting = loss, and a challenge game has its own New game button. Test: `node tests/challenge-ui.mjs <url> [shots]`. Online challenge games not tried on real Firebase |
| Engine (10×10, fleet 5/4/3/3/2, Hasbro + 1967 names, Salvo one-at-a-time + all-at-once, unnamed hits, no-touching) | done, tested |
| Heatmap (`js/density.js`) + best-shot ring on target grid | done; calibration measured (Lab) |
| Computers Random / Hunt & target / Density | done; measured: 95.4 / 62.1 / 44.9 avg shots (4,000 / 4,000 / 2,000 games) |
| Stronger Density (v24, 2026-12-01): shooting unchanged (already at the published ceiling, ~44 shots; whole-fleet odds tried, no gain), now **hides its own fleet** where heatmap shooters look last (`AI.hiddenFleet`: best of 200 random fleets by opening-heatmap score, small ships weighted 1/length) | done; arena vs frozen old Density: **69.6% ± 1.6 wins (3,000 games, official rules)**; old Density needs 50.7 shots for its fleets vs 44.4 for random ones; Salvo 87.4% / Salvo all-at-once 86.5% / 1967 Salvo 86.5% / 1967 fleet 71.4% / unnamed 70.6% / no-touch 80.1% / sea battle 70.3% / small 74.8% / 8×8 71.1% / 12×12 68.3% / shoot-again 71.4% (800 games each, ±2–3); a shooter that knows the hiding rule still needs ~48 shots. Placement 11–20 ms CPU once a game; shots ~0.5 ms. Details `docs/ai-strength.md` |
| Placement: drag, tap-to-turn, Random, live "Findable" score | done |
| Play: vs computer, pass the phone, online (shared `online.js`, gameId `battleship`) | done; online verified on live site with two browsers |
| Paper tab (real-game companion with heatmap) | done |
| Lab: strength, histogram, your-fleet test, calibration, head-to-head, first-player edge, hiding styles, prior map, rule-switch effects | done |
| Rules, Settings | done |
| Improvement pass v17 (2026-10-27): `_profile` 1.1.0 (My stats pill in header, Elo, 8 achievements, Daily), `_coach` guided first game (8 steps, Settings → Learn and Rules tab button, first-visit offer), Undo vs computer, end-of-game Replay (shot by shot with the hit chance each shot had), captains (Ensign Pip / Lt. Hale / Admiral Vane, original SVG faces, lines; laptop card above your fleet), hit burst + sinking-ship tilt, Density openings no longer predictable | done; `npm test` 5 suites, `test:pwa` 18/18, flow 14/14 (WebKit 393), guided 8/8 steps (Chrome 393) |
| Wave 3 v19 (2026-10-28): house rules in Settings, all off by default — Board 8×8 (no Carrier) / 10×10 / 12×12 (+Frigate 4, Corvette 3); Fleet Standard / Small (4,3,2) / Sea battle (4,3,3,2,2,2,1,1,1,1, forces no-touch + unnamed); Hit = shoot again (off under Salvo); computer Speed Slow/Normal/Fast (1300/650/220 ms); "Start with my last fleet"; Rules tab House rules text + 5 YouTube videos (oembed 200 + title match); Lab rule-switch rows + shoot-again duels | done; `npm test` 6 suites (variants 8 new), `test:pwa` 18/18; ladder Random/Hunt/Density 8×8 60.2/39.9/29.4, 12×12 139.2/93.0/65.7, small 91.2/52.2/36.3, sea 96.4/88.7/55.2; shoot-again Density beats Hunt 85%; layout 9 scenarios × 5 sizes 0 failing (WebKit) |
| Sounds, celebrations, animations (`js/fx.js` shared copy + `js/fxgame.js` director), "Sound & effects" in Settings | done v10; `tests/fx.test.mjs`; fx.js 1.0.3 re-copied v11 |
| Real-table look (v11): wood table (`css/table.css` + `js/table.js`, shared kit copies), target grid = upright plastic lid with a peg hole per square, ocean grid = flat base leaning away (CSS 3-D), ships with deck peg holes, real-looking pegs, peg tray that runs down as pegs are used, opponent name plate on the back of their lid; laptop = case in the middle (lid above, base in front) + slim side panel | done v11 |
| Edge pass (v12, 2026-10-20): 50 weird scenarios tested, 11 failed, all fixed (table below) | done v12; `tests/edge.test.js` |
| Home-screen app + offline vs computer (v14, 2026-10-27, shared `_pwa` kit 1.1.0): manifest + icons, network-first service worker, "New version — tap to reload" | done v14; `npm run test:pwa` 3/16 before → 18/18 |
| Fit pass 2026-11-27 (v22): crowded late game (55 shots each side) checked at 393×659, 320×568, 659×393, 1280×800, 1440×900. Tally names whole on phones (were "Battle…/Des…/P…"); your-fleet labels 7→8 px phone, 9→10 px laptop; sideways lid squares 25.6→28.6 px (tally moved to top of the right side); laptop 12×12 labels 9→12 px. Already fine: target squares 32.2 px at 393, laptop heat numbers 13.3/15.4 px, no page scroll, placement at 320 and sideways | done; `npm run test:fit` (tests/fit-ui.mjs, WebKit) 9 failing before → 37/37; `npm test`; `test:pwa` 18/18 |
| Visibility pass (v13, 2026-10-21): laptop lid fills the table height (444→632 px at 1280×800, 514→732 at 1440), your base sits beside it (squares 18→24 px), tap "Your fleet ⤢" to see it as big as the lid (phone squares 11→33 px, pegs 4.7→14 px), sideways phone base 10.5→14.6 px, laptop heat numbers 9→13-15 px | done v13 |

### Edge pass v12 (2026-10-20)
Scripts live in the session scratchpad (`edge/battleship/`: taps.mjs, layout.mjs, online.mjs, scenarios.md); only `tests/edge.test.js` is in the repo.
| Scenario | Before | Fix |
|---|---|---|
| Fleet tally at 320/393/landscape/200% zoom | text overlapped | phone shows hit count; ship name hidden once hit |
| Heatmap switch at 320×568 and 320×460 | off screen | tighter info column under 380 px |
| Laptop WebKit (no 3-D lean drawn): base over "Your fleet" | overlapped | base sized to its row (`min(100cqw,126cqh)`) |
| Online Leave at 320 px | under tab bar | smaller, no-wrap row under 380 px |
| Emoji online name | cut mid-emoji | cut by code point (`shortName`) |
| Opponent leaves online | silent | toast "<name> left. A computer plays on for them." |
| Online Fire double tap | 2 moves sent | `P.sending` guard |
| Paper: all ships sunk | still offered ship buttons | "All N ships sunk in X shots" + Undo/New game |
| Paper: answers no fleet can fit | no reason shown | red line "X, Y can't fit anywhere. Check your calls." (`D.unfittable`) |
| Heat colour left after last sinking (WebKit) | 3 cells | paint sets `transparent` explicitly |
| Engine: salvo ends mid-list, bad moves, 3,000 no-touch fleets | already passed | locked in by tests |
Passed untouched: double-tap Ready/Fire/squares, taps on the computer's turn, New game in the 900 ms before the sheet, Back with sheets, Settings mid-turn, rules change mid-battle, reload mid-turn, storage blocked, two tabs, resize, longest/shortest games, Lab empty/left mid-test, long log.

### Event → sound map (js/fxgame.js + app.mjs)
| Event | Sound / effect |
|---|---|
| Ship dropped, moved or turned in placement | `place` (wood clunk) |
| Random fleet | `slide` · Ready (fleet goes down) `place` at pitch 0.7 |
| Illegal: overlap/touch, no room to turn, tapping a used square, tapping while it's not your turn | `error` |
| Pick a square to aim | `click` (quiet ui) |
| Any shot fired (you, computer, friend, online opponent) | `whoosh`, then impact ~300 ms later as the peg lands (salvo-all-at-once: 170 ms apart) |
| Miss | `splash` |
| Your hit | `explosion` + target grid shakes |
| Hit on your fleet | `hit` (thud) + your grid shakes + red flash on the square |
| You sink a ship | + `sink` + star burst (`celebrate big`) at the square |
| Your ship sunk | + `sink` + red flash over your grid |
| Turn passes to you | `turn` chime, after the other side's impact |
| Game over | `celebrate win` (confetti + fanfare) or `lose`, with the result sheet (900 ms) |
| Paper tab answers | miss `splash`, hit `explosion` + shake, sank + `sink` + stars, last ship sunk = `win` |
| Opponent's sounds | same sounds at 0.5–0.8 volume (never louder than yours) |
| Reload / join mid-game | silent (no replay of old shots) |

## Standing instructions (Tim's words)
- "could you really check out the board and card games projects I have going … Base the style off of what I did with the other games with a similar aspect and thought process behind it"
- Phase 2: "build regular play online with a computer or other online players for all the games and their common varients that match exactly the play of the in-person game." · "Brainstorm what additions you can do to the game with data, exploration, theory" · "Really work on the webdesign of the games, aswell as art, fitting it with an iphone and computer" · "make sure that everything works properlly without errors" · "Make sure to get everything right like rules and artwork and specific numbers"
- FX (2026-10-20): "add opptional sounds you can add to the games that reflect what's happening in the game accurately as well as win celebrations, and other fun annimations to go along with everything. Just make sure everything is customizable in the settings so the user can play as preffered."
- Table look (2026-10-20): "make sure that each of the games also have a look to them so that the game (either board or card layout) looks almost identical to how the board or card layout looks like in real life … It should look kind of like you're looking through a camera that is connected to a user's glasses that is playing in real life (not actually, but the layout and style of everything should be similar)."
- Newest: "add risk, clue, battleship, connect four, stratego, clue, checkers, pandemic, splendor, king of tokyo, 7 wonders, and evolution to the list of games."
- Edge pass (2026-10-20): "I've noticed the games often have good user interfaces but could be improved especially when a scenario happens that the game might've not really thought about or whatnot. Could you focus on making each game perfect especially in scenarios that the game doesn't expect or are a little weird."
- Visibility (2026-10-21): "for a lot of the games the cards or board layout is too small to easily see what's going on. … Fix this so the view of what's happening and where everything is is very clear. Consider parts of the board that are dense in what's happening and if the user can reasonably see it."
- Money $0; no copyrighted art or rulebook text; never write in a `.claude` folder.

## Traps
- **Kits re-copied 2026-10-28 (w3-sweep, v20): game-coach 1.2.0 + game-pwa 1.4.0.** First-visit offer uses `place:'auto', avoid:['[data-act="ready"]']`; the old local top-of-screen `.coach-offer` rule is gone (laptop right-corner rule kept). Measured clear of tab bar + Ready at 393×659, 320×568, 659×393; pwa-check 18/18.
- **Kits re-copied 2026-10-27 (kitsweep, v18):** `_coach` 1.1.0, `_pwa` 1.3.0; pwa-check 18/18 WebKit (one run in a parallel batch gave 17/18 "access control checks" on a localhost request, a rerun alone 18/18).
- **online.js cache stamp (2026-10-27):** every import of `js/online.js` uses `?v=9e5f984d`, the `_online` content stamp. After a re-copy: put the new stamp from `node ../_online/tools/stamp.mjs` there, bump the importing file's `?v=` (and pwa.js `data-version`), then `node ../_online/tools/stamp.mjs --check .` must say OK.
- **Firestore refuses arrays inside arrays in a move doc.** Place moves are `{t:'place', ships:[{cells:[…]}]}` (`E.placeMove`). `tests/online.test.mjs` checks every bot move for nesting. Found live 2026-10-20.
- `js/online.js` is a verbatim copy of `_online/online.js`; never edit here.
- Lab numbers are baked into `js/lab-data.js`; rerun `node tools/lab-data.js 0.4` after changing a computer or the heatmap.
- Port 8731 on this laptop is taken by another server; serve locally with `python -m http.server <port> --directory <folder>`.
- **Never use an endless CSS animation over the grid** (the old spinning best-ring made every frame repaint the heatmap: seconds per frame in headless WebKit, clicks timed out).
- online.js re-sends identical snapshots on every presence heartbeat; `onSnap` skips them (key = JSON of the snapshot). Without that, the panel redrew under the finger.
- Headless clicks on a busy laptop: Playwright's "stable" wait times out; test scripts use `{force:true}` + explicit waits (scratchpad `bs-full.mjs`, `bs-two.mjs`).
- Bump `?v=N` in index.html AND the two imports in app.mjs AND `VERSION` together.
- `js/fx.js` is a verbatim copy of `Board and Card Games/_fx/fx.js`; never edit here. Game-specific sounds/timing live in `js/fxgame.js`; the Settings look is matched by `.set .fx-set …` rules at the end of style.css (fx.js renders `<label class="switch"><input><span>`; we hide the span and let our `.switch.on` draw the knob). Its `?` gets `data-q="fxsound"` so our own tip handler (which stops the click) shows the text.
- The FX Animations/Speed switches also drive our CSS peg/ring animations via `html.fx-noanim` / `html.fx-fast`.
- `css/table.css` + `js/table.js` are verbatim copies of `Board and Card Games/_table/`; never edit here. table.css loads BEFORE style.css (its `.tbl-surface {position:relative}` must lose to `.tab {position:absolute}`).
- Headless WebKit on Windows does not draw CSS 3-D perspective: the ocean grid looks flat there; Chrome (and iOS Safari) show it leaning away. Check the tilt with `--engine chrome`.
- Some screenshot runs on this laptop wrote 0-byte PNGs for one whole mode; check file sizes before trusting a set.
- Headless WebKit on Windows draws the ocean base's rotateX as a flat squash (×0.788, no perspective); layout must be right without the lean (base sized `126cqh` on laptop fits both engines).
- Heat cells: set `backgroundColor = "transparent"`, never `""` (WebKit kept the old colour). Tests that look for heat colour must ignore "transparent".
- `.gitattributes` marks `js/fx.js`, `js/table.js`, `css/table.css` `-text` so the shared copies stay byte-identical.
- Fleet zoom (`mineZoom` in app.mjs): `#mineBox` goes `position:absolute` over `.playmain`. On laptop `.mine` is a grid item, so the zoom rule must reset `grid-column/row: auto` (else its containing block is its own grid column and it lands off screen). On phone `.info` is pinned to grid column 2 so nothing moves when the box leaves the grid. Don't put a CSS fade on it (headless WebKit left it at opacity 0).
- Laptop base column width = `calc(100% - 208px - 100dvh)` (what the lid leaves); change it if the top bar, tab bar or lid padding changes height.
- **Home-screen app / offline (v14, 2026-10-27):** `sw.js` + `js/pwa.js` + `tools/pwa-check.mjs` + `tools/make-icons.mjs` are verbatim copies of `Board and Card Games/_pwa` (repo game-pwa); never edit here. `pwa.js` loads (defer) just before `app.mjs`; its `data-version` = the `?v=` build, bump together. `PWA.safeToReload` is at the end of app.mjs: true only when not online, no sheet/cover, no focused field, and game over or a saved game while on Rules/Settings. Test: `npm run test:pwa` (~1 min, WebKit; `--engine chromium`). `tests/pwa-check.json` drives the play.
- Computer / pass-the-phone games are saved in localStorage `battleship:v1` → `local` during firing and resumed on load (`game.setup` with `options.resume`).
- **v17 kits:** `js/profile.js`, `css/profile.css` (`_profile` 1.1.0) and `js/coach.js`, `css/coach.css` (`_coach`) are verbatim copies, marked `-text` in `.gitattributes`, never edit here. Game side: `js/profile-bs.mjs` (levels/Elo, achievements, results, quit rule), `js/guide.mjs` (captains, guided fleet, coach steps). Build is `?v=17` everywhere (index.html, app.mjs imports, `VERSION`, pwa.js `data-version`); online.js keeps `?v=9e5f984d`.
- **Rated vs help:** heatmap is OFF by default (one-time migration flag `S.heatRated`); any turn shown with the heatmap, Best, or an Undo sets `P.helped` → recorded as "help" (unrated). Daily: no heatmap/Best/Undo, fixed fleet from `Profile.daily.rng(date,"fleet")`, hasbro rules, you fire first, vs Density. Guided games never record. Quitting after your first shot = a loss (`quitResult`). `dailyWord()` reads `Profile.daily.result()` → `{r, score}`.
- Computer fleets chosen in advance go in host state `st.fixed[seat]` (never in public/private views; tested).
- **Headless WebKit on this laptop sometimes runs no animation frames** (rAF count 0): coach notes stay on the first step and sheets stay at their slide-in start (invisible). Check coach/sheet flows with `--engine chrome`; WebKit flow tests use JS clicks.
- **Board sizes (v19):** every engine/density/ai function takes an optional size `n` (default 10); `E.geo(n)` caches N/NN/NB4/NB8/placements; `E.NB4/NB8` stay the 10×10 ones. Density's K carries `N, NN`. Grids are resized by `sizeGrid(G, n)` in app.mjs (sets CSS `--n`, class `n12`, svg viewBox, keeps `.sea` so listeners survive); grid CSS must use `repeat(var(--n,10), minmax(0,1fr))` or the 12×12 labels overflow at 320 px. Daily and guided games are always the official 10×10.
- **Sea battle ships share names** (cruiser1/2, destroyer1-3, boat1-4 ids); Paper shows one button per identical ship. `placements(1)` lists each square once (100, was 200).
- `store.stdFleet` = last fleet hidden on the official board (the Lab's "Your fleet" test only works on 10×10 standard). Sharpshooter and the Findable percentile / end-sheet Density average only count on official board+fleet without shoot-again (`isStd`).
- Coach first-visit offer is moved to the TOP locally (style.css `.coach-offer{top:…;bottom:auto}`): at the bottom it covered Ready on phones. Layout tests set localStorage `coach-offer:bs-first=true` to hide it.
- Online carries size/fleet/again in room options (pub.opts); checked with node bot games through the wrapper only.
- Never write regexes through a Python string without `r""`: a `\b` became a literal backspace in app.mjs once (sink animation silently never ran).

## Decisions
- 1967 "variant" = Milton Bradley names (Aircraft Carrier, Battleship, Cruiser, Submarine, Destroyer) + Salvo called all at once; sizes are the same 5/4/3/3/2 (sources agree).
- Hits name the ship by default (Hasbro rule); "Name the ship hit" off = Hasbro's harder Salvo.
- Heatmap = per-ship placement counts combined as independent; calibration over 800 games sits on the diagonal, so no joint sampler.
- Computer levels named by method (Random / Hunt & target / Density), not Easy/Medium/Hard.
- Placement starts pre-randomised so Ready works on the first tap.
- Best-shot ring animates in once (no endless spin). Sideways phone gets grid-left / controls-right.
- Online message lines say "You" for your own seat; names over 12 characters are cut with "…".
- Ship positions never in `publicView`, even after the game; local games reveal the computer's fleet at the end from the local state.
- Browser Back goes to the previous tab (79be9f1), not off the page.
- 2026-12-01 (v23): Back during a battle asks "Leave this game?" instead of leaving the site. First history entry = `{base:1}`; the first tap in a battle adds `{hold:1}` (`armBack`). Measured in WebKit: the old build left at once.
- 2026-12-30 (v31, Tim didn't pick these, plainest matching choice): "Leave this room?" has Cancel / Leave; it also asks while the fleets are being placed. A normal running computer game still has no New game or Resign button (Tim's call; plainest: show the `newsheet` button in the Heatmap row of `renderBattle`, as challenge games do; the sheet already warns that it counts as a loss).
- FX v10: your hits `explosion`, hits on your fleet a duller `hit` thud (so you can tell by ear); no extra "your turn" pulse (the existing blue board glow does it); grid cells skip the automatic button tap (aiming has its own `click`).
- Table look v11: dark wood table; grey plastic case; your ships are placed on the big board drawn as the ocean base (real game: ships go in the base), then the big board is the upright target lid; sunk enemy ships on the lid are a faint outline under the red pegs; peg tray = 84 white + 42 red per case, shown in proportion; opponent name plate hidden under 380 px (tally needs the room); heatmap colours and selection rings kept as they were (helpers, Tim's v9 look).
- Edge pass v12 (Tim didn't pick these, plainest matching choice): phone tally drops the ship name once hit (count only); paper "can't fit" and "All N sunk" lines; leave toast wording; laptop base 1.26× its row height; smaller Leave button on phones.
- Visibility v13 (Tim didn't pick these, plainest matching choice): laptop base moved from under the lid to beside it; tap-to-enlarge your fleet (⤢ after "Your fleet", ✕ while big; closes on tap, resize, tab change, new game, pass-the-phone cover); laptop heat numbers scale with the squares (still dimmed); sideways phone lid column only as wide as the lid.
- Design pass v9: heatmap amber→red with the faintest cells left clear; target board glows blue on your shot; status is a pill; Fire is neutral until a square is picked; small controls get invisible 40px hit areas; Lab/Rules/Settings show the Play status (not Paper's); tray ship icons on laptop only (phone tray stays one row).

- Improvement pass v17 (Tim didn't pick these, plainest matching choice): heatmap off by default so games count; captain names/faces/lines; achievement names; Daily = vs Density, you fire first, official rules; "My stats" pill in the header; "Heatmap off · rated game" line; Undo icon-only on phones; guided-game text; laptop captain card in the empty wood above your fleet. Rematch + running score online skipped (online is out of scope).
- Wave 3 v19 (Tim didn't pick these, plainest matching choice): 8×8 drops the Carrier; 12×12 adds Frigate 4 + Corvette 3 (names ours); small fleet 4,3,2; sea battle forces no touching + unnamed hits; speeds 1300/650/220 ms; "Start with my last fleet" (off); coach offer at the top; the 5 videos; one-square ships drawn as a small boat. Confirm-before-fire already existed (tap then Fire/tap again); animations on/off already in Sound & effects.
- 2026-11-25 (Catan-lessons pass, v21): the result sheet now waits 5 s (2.5 s on Fast computer speed) so the last shot stays on the open boards (was 0.9 s); "Result" still opens it at once. Every sheet (New game, result, …) is now a Back step: phone Back closes it and stays (it used to leave the site; the online lobby keeps its own Leave). Already fine: random first player by default, no page scroll at 393×659 / 1280×720, the computer's fleet shown at the end of local games (online keeps fleets private by decision).
- Fit pass v22 (2026-11-27, Tim didn't pick these, plainest matching choice): on phones the opponent's name plate shrinks ("Hunt …") so all 5 ship names show whole; ship icons in the tally narrow to fit; sideways phone puts the tally bar at the top of the right-hand side (no opponent plate there, as before); your fleet sideways shrinks 13.3→10.5 px squares to give the lid room (tap-to-enlarge still 25 px).
- 2026-12-01 (v24): Density's name kept (it still shoots by the heatmap); the hiding went into Density rather than a new level because no name becomes untrue and the shooting can't be improved measurably. Weaker levels still place at random. Hiding rule chosen by robustness (vs a shooter that knows it), not by maximum gain: weight 1/length² gained more vs old Density (52.3 shots) but a knowing shooter found it in 45.8 (patrol boat nearly always in a corner).
- Ladder: Density > Hunt & target 85% (3,000 games), Hunt & target > Random 98.5%; Elo 700 / 1450 / 1750. Density picks at random among squares within 15% of the best (`JITTER`), strength unchanged within noise (84.6% vs 85.4%).

## NOT verified
- v31: real iPhone Back swipe; leaving a real rated friend game (only a stand-in for the kit's box).
- The printed 1967 rule sheet itself (no scan found); 1967 facts come from secondary sources (see rules-check).
- Real iPhone (only WebKit headless at 393 px). Drag on a real touch screen not tried.
- 1967 "advanced Salvo" (only the number of hits announced) not built.
- Design pass (v9, 2026-10-20) checked only in headless WebKit 393 px + 1280 desktop; heatmap colours, fleet-tally size, turn glow not seen on a real iPhone.
- Firestore logs "access control checks" errors in Safari when a page reloads/leaves mid-request (inside online.js/Firebase; harmless). online.js marks empty seats `online:true` (worked around in our lobby; reported, not edited).
- Sounds never heard: headless WebKit on Windows has no Web Audio. Sound calls verified by spying `FX.play` in the browser and by node tests with a fake AudioContext; real loudness/feel on iPhone untested. Shake/stars/confetti seen only in headless screenshots (low frame rate). Online FX not run with two browsers (same code path as local: snapshot diff).
- Table look v11: the ocean grid's 3-D lean seen only in headless Chrome, not in WebKit/iOS. No real iPhone look. Pegs/tray/lid are original CSS/SVG.
- Edge pass v12: opponent-leave toast and double-Fire guard checked with fake online snapshots, not two real browsers; no real iPhone; a browser that draws no transform at all would still be fine for layout but untested.
- Visibility v13: headless WebKit + Chrome only (393, 320, 659×393, 1280, 1440); tap-to-enlarge not tried on a real iPhone. In Chrome/iOS the laptop base's 3-D lean leaves a gap under "Your fleet" and shrinks its far rows. Scripts: session scratchpad `vis/battleship/` (shoot.mjs, check.mjs).
- Home-screen app v14: never added to a real iPhone home screen; offline + new-build pickup checked only in headless WebKit/Chromium against a Pages-like local server (and the live service worker in headless WebKit). The "New version — tap to reload" pill (dark, top centre) is the kit's plain look; Tim hasn't seen it.
- v17: guided game walked through all 8 steps only in headless Chrome (WebKit headless ran no frames here); Daily sheet, burst and sink seen in Chrome screenshots; no real iPhone. Daily "same fleet for everyone" checked by seed, not across two devices.
- v19: house rules online not played with two real browsers (node wrapper games only); one-square boat drag not tried on a real touch screen; layout checked headless WebKit 393/320/659×393/1280/1440 (Chromium rerun after the last landscape fix not done); no real iPhone.
- Fit pass v22: headless WebKit only, no real iPhone. 320×568 target squares stay 24.7 px (height-bound: the info column below has 8 px slack); 12×12 phone squares 26.8 (393) / 20.6 (320) px and its fleet labels 7 px unchanged. Paper tab tally gets the same CSS but wasn't screenshotted crowded.
- v24 stronger Density: hiding measured only against probability shooters (old Density, and an exploiter that knows the rule); not against real people. A player who learns "it hides near the edges" gains a little (exploiter ~48 shots vs ~51 for the old Density; still more than 44 for a random fleet). Page play checked headless WebKit 393 + desktop 1440, 15 turns each, no console errors; no real iPhone. Lab numbers regenerated (`node tools/lab-data.js 0.4`): head-to-head rows now include hiding.
- Elo of Density kept at 1750: it beats Hunt & target 83.6% ± 1.6 in the arena (2,000 games), same as the 85% the rating came from (Hunt's random hunting doesn't care where ships hide). Against people the hiding should help more than that number says (not measured).
- "Findable" under no-touch compares against the touching-allowed reference rescaled to the no-touch average (reasoned approximation).
