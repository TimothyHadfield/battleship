# Battleship — chat log

## 2026-10-20 — first build (builder under the Classic+Platform manager)
- **Asked:** Battleship site per games-common-brief + games-phase2-brief: 10×10, 5/4/3/3/2, Salvo + 1967 fleet + no-touching setting; heatmap + best shot; Random / Hunt-target / Density computers measured over thousands of games; placement analysis; paper companion; own SVG art; online via shared online.js.
- **Decided:** see progress.md Decisions.
- **Built:** engine, density heatmap, computers, fast simulator, Lab data tool, SVG ships/pegs/icon, Play (computer / pass phone / online), Paper, Lab, Rules, Settings, docs/rules-check.md, docs/ideas.md.
- **Verified:** `npm test` (14 engine + 4 online tests; each seen failing on a broken engine/density/publicView); phone-view WebKit 393 px and 1280 desktop screenshots of every tab, a full game to the end (headless script), no console errors, no overflow; two-browser online game on the live site (create, join, place, secrecy, reload-resume, finish).
- **Open:** NOT verified list in progress.md.

## 2026-10-20 — QA pass + fixes (v8)
- **Found:** live online UI clicks timing out → endless spinning ring + identical-snapshot redraws (fixed); desktop info panel shrank under the log, hiding Best/Fire (fixed). Fresh QA agent: sideways phone unusable; reload wiped computer games; own name instead of "You" online; open-seat dot green; double Ready toast; paper accepted impossible sinking; no-touch Findable skewed. All fixed in 9b36b23.
- **Verified:** npm test 14 + 5 (new resume test seen failing first); full live two-browser online game to the end on v7 (create, join, secrecy, Bob reload resumes with 49 shots, both see the result, no console errors); local full games phone + desktop + 1967 Salvo all-at-once; sideways 659×393 layout + reload resume.

## 2026-10-20 — sounds, celebrations, animations (v10)
- **Asked:** Tim: "add opptional sounds … win celebrations, and other fun annimations … customizable in the settings". Brief: shared `_fx/fx.js`, ideas clunk / whoosh / splash / explosion + shake / sink + big / fleet hit / win-lose.
- **Built:** `js/fx.js` (verbatim copy), `js/fxgame.js` (snapshot-diff director + paper helper), hooks in app.mjs (placement, errors, aim click, onSnap, paper), "Sound & effects" block in Settings dressed as our rows, CSS peg/ring animations follow Animations/Speed. Map in progress.md.
- **Verified:** `npm test` 14 + 5 + 6 fx (fx test seen failing with no director, and failing on a win/lose swap and a replay-on-resume mutant); headless WebKit 393×659 + 1280×800 full games (win vs Random, loss vs Density): FX.play spy counts match shots, celebrate win/lose once, confetti canvas present, Settings switches toggle, `?` tip works, no console errors, no overflow. Screenshots in the manager's scratchpad `design/battleship-fx/`.
- **Open:** see NOT verified (real audio on iPhone).

## 2026-10-20 — real-table look (v11)
- **Asked:** Tim: games should look "almost identical to how the board or card layout looks like in real life … like you're looking through a camera … connected to a user's glasses". Brief: shared `_table` kit, re-copy fx.js 1.0.3, no rule changes.
- **Built:** wood table surface; plastic case look on every grid (moulded labels, peg hole per square, dark target lid, lighter wave-textured ocean base leaning away); ships with deck peg holes; real-looking pegs pressed in; peg tray running down with use; opponent name plate on the back of their lid; laptop layout = lid above, base in front, helpers in a slim side panel; placing shows the big board as the ocean base; sunk enemy ships faint on the lid. fx.js 1.0.3 re-copied (Battleship has no own Speed setting, so no workaround to remove).
- **Verified:** `npm test` green; scratchpad `table/battleship/shots.mjs` full games at 393×659, 1280×800, 320×560, 659×393 (WebKit): no console errors, no page scroll, no horizontal overflow; Chrome check of the 3-D base; one read-only reviewer pass, fixes applied.
- **Open:** NOT verified list.

## 2026-10-20 — edge pass (v12)
- **Asked:** Tim: "focus on making each game perfect especially in scenarios that the game doesn't expect or are a little weird." Brief also named the WebKit base-over-"Your fleet" overlap and the 320 px tally overlap; re-copy `_table` 1.0.1.
- **Built:** 50 scenarios, 11 failed, all fixed (table in progress.md): tally fit, laptop base size, 320 px controls + online Leave, emoji name cut, opponent-left toast, online double-Fire guard, paper all-sunk + can't-fit lines, stale heat colour; `D.unfittable`; `.gitattributes`; table.css/table.js re-copied; v12.
- **Verified:** `npm test` 14 + 5 + 6 + 7 edge (edge test seen failing first); scratchpad scripts each failing on the unfixed v11 copy and passing after: layout 28/28 WebKit + 28/28 Chromium (7 sizes), taps 30/30, online 14/14 (320/393/1280).
- **Open:** NOT verified list.

## 2026-10-20 — design pass (v9)
- **Asked:** Tim: "review them again for design improvements especially visually". Polish only; no rule or behaviour changes.
- **Built:** fleet tally icons 10→13 px (18 desktop); sub/ship hulls lighter with a sheen; heatmap amber→red, faint cells clear; blue glow on the target board on your shot; status pill; Fire neutral until armed; win green / loss red sheet title; invisible 40 px hit areas on ?, switches, small/seg/tray buttons; bigger desktop pegs; desktop heat numbers dimmed except best/selected; tray ship icons (laptop); Lab chart height capped; status no longer stuck on "Paper game" in Lab/Rules/Settings.
- **Verified:** npm test 14 + 5; scratchpad `bs-design.mjs` full games phone (WebKit 393×659) + desktop 1280×800, every tab, before/after screenshots, no console errors, no overflow.

## 2026-10-21 — visibility pass (v13)
- **Asked:** Tim: boards "too small to easily see what's going on … Consider parts of the board that are dense". Brief: audit every play screen at 393/320/landscape/1280/1440, fix, reviewer pass.
- **Found:** laptop lid only 19-20% of the screen (half its column empty wood); your fleet base tiny everywhere (phone squares 11 px, pegs 4.7 px, labels 7 px; laptop 18 px); sideways phone base 10.5 px with an empty band; laptop heat numbers 9 px.
- **Built:** laptop lid fills the table height with the base beside it; tap "Your fleet" to see it as big as the lid; sideways phone lid column fits the lid, base gets the rest; heat numbers scale; v13.
- **Verified:** scratchpad `vis/battleship/check.mjs` 16 fails on v12 → 0 on v13 in WebKit and Chrome (5 sizes × 5 states + zoom); edge layout 28/28 WebKit + Chromium, taps 29/29; `npm test` green; one read-only reviewer pass.

## 2026-10-27 — home-screen app + offline (v14, `_pwa` kit pilot, builder for the portfolio manager)
- **Asked:** Tim: "start building every single improvement you can think of after your competitor analysis." Plan item 3: installable on the iPhone home screen + offline play vs computer, never a stale build.
- **Built:** copied `sw.js`, `js/pwa.js`, `tools/pwa-check.mjs`, `tools/make-icons.mjs` from `_pwa` 1.1.0; `manifest.webmanifest`, `icons/` (192/512/maskable from icon.svg; apple-touch-icon kept); head tags; `PWA.safeToReload` in app.mjs; v14.
- **Verified:** `npm run test:pwa` 3/16 on v13 → 18/18 on v14 (WebKit and Chromium 393×659): offline reload/cold open, a shot answered by the computer offline, weak signal opens in seconds, next open after a deploy shows it in one load, mid-game pill (no reload), safe-point auto-reload. `npm test` green.
- **Open:** real iPhone home-screen app; Tim's look at the pill.

## 2026-10-27 — improvement pass (v17, builder for the portfolio manager)
- **Asked:** per-game improvement pass from the competitor analysis (classic.md: bigger hit/sink moment, named computer captains, rematch online = out of scope); computer not predictable; kits `_pwa` 1.2.0 identical, `_profile` 1.1.0, `_coach`; Undo vs computer (not Daily); end-of-game replay; remove empty bands.
- **Built:** Density opening jitter (40 → 97 squares in its first 20 shots, strength same); `_profile` + `_coach` copies; `profile-bs.mjs`, `guide.mjs`; fixed computer fleets (Daily, guided); My stats/Elo/achievements/Daily; Undo; Replay; guided first game; captains (plate face, laptop card filling the empty band above your fleet, lines on sink/end); hit burst + sinking tilt; heatmap off by default (rated).
- **Verified:** `npm test` (new `tests/profile.test.mjs` failed on the old game.mjs, passes now; Density-variety test failed 40/153 → passes 97/199); `test:pwa` 18/18; scratchpad flow 14/14 (WebKit 393) and guided 8/8 (Chrome 393); screenshots 393, iPhone SE, 1280, 1440.
- **Open:** see progress.md NOT verified (v17 line).

## 2026-10-28 — wave 3 improvements (v19, builder for the classic manager)
- **Asked:** Tim: "go through each project adding features or changing things … customization, practical settings, links to youtube videos … common house rules … making the layout better on iphone". Brief: house rules (shoot again, other fleets, 8×8/12×12) off by default with computers that play them, engine tests first, ladder must hold; Videos in Rules; speed / remember setup; iPhone layout check.
- **Built:** size-aware engine/density/ai/sim; fleets small + sea battle; hit = shoot again; Settings rows Board, Fleet, Hit = shoot again, Start with my last fleet, Computer speed; Rules House rules + 5 videos; Paper and Lab on new boards; coach offer moved to the top.
- **Verified:** `tests/variants.test.mjs` seen failing on the old engine and old profile-bs, passes now; `npm test` 6 suites; `test:pwa` 18/18 WebKit; ladder measured in node on every board/fleet; scratchpad `bs-w3/layout.mjs` 45 views WebKit 0 failing; videos via YouTube oembed.
- **Open:** progress.md NOT verified (v19 line).
- **Kit sweep v20 (same day, builder A1):** game-coach 1.2.0 + game-pwa 1.4.0 re-copied, offer `place:'auto'` avoiding Ready (local top rule removed); offer clear of tab bar + Ready at 393×659 / 320×568 / 659×393, settings 320 px no sideways scroll, no selects, `npm test` green, pwa-check 18/18.

## 2026-11-27 — fit pass (v22, builder for the manager)
- **Asked:** Tim: "go through every game in the cite and make sure that they all are good in theat aspect specifically" (spacing, sizing, seeing the full screen). Scope: size/space only, no restyle.
- **Found (crowded late game, 55 shots each side, WebKit):** fleet tally names cut on phones ("Battle…", "Des…", "P…"); fleet-grid labels 7 px (phone) / 9 px (laptop); sideways lid squares 25.6 px with the tally eating 30 px of height; laptop 12×12 labels stuck at the phone's 9/7 px.
- **Built (CSS only):** names kept whole (icon narrows, opponent plate gives way first); fleet labels 8 / 10 px; sideways tally moved to the top of the right side so the lid is 28.6 px squares; laptop 12×12 labels 12 / 9 px. `tests/fit-ui.mjs` (`npm run test:fit`).
- **Verified:** fit test 9 failing on old CSS → 37/37; `npm test` 6 suites; `test:pwa` 18/18; screenshots 393/320/659×393/1280/1440 crowded + placement + 12×12 + sideways fleet zoom.
- **Open:** 320×568 lid squares stay 24.7 px (height-bound); see NOT verified.

## 2026-12-01 — stronger computer (v24, builder for the manager's games-AI wave)
- **Asked:** Tim: "could you also deploy a bunch of agents to work on making the computers a lot better at the board and card games? I eventually want to make them all basically perfect, but let's just start with very very good for now, unless you think there's a better path to perfect."
- **Decided:** Density's shooting is already at the published ceiling (~44 shots; exact whole-fleet greedy 44.7). An earlier builder's whole-fleet odds (`fleetcount.js`) measured no gain (+0.6 ± 1.7 shots) and was dropped. The gain is in hiding: Density now hides its own fleet where heatmap shooters look last. Kept in the Density level (name still true); no new level, no UI change.
- **Built:** `AI.hiddenFleet` / `AI.fleetFor` (js/ai.js), used by game.mjs's bot and sim.js duels; `tests/arena.mjs` (real engine, paired fleets, seats swapped), `tests/baseline-ai.js` (frozen old Density), `tests/ai.test.mjs` (fair play + hiding), `tests/_exploit.mjs`; `docs/ai-strength.md`; Lab data regenerated; build 24.
- **Verified:** arena old-vs-old 50.1% ± 2.1; new vs old 69.6% ± 1.6 (3,000 games), every house rule 68–87%; ai test failed on old code (hiding) and on a deliberately peeking bot (fairness), passes now; `npm test` 7 suites; page vs Density 15 turns headless WebKit 393 + desktop, no console errors.
- **Open:** Elo re-anchor, real iPhone, people learning the edge habit (see progress.md NOT verified).

## 2026-12-30 — records and a rating against friends (v27, builder, friend ratings slice 5)
- **Asked:** Tim: "proceede with your recommended picks of improvements" (play friends online, with ratings, records against each other and invites). Plan: `_profile/docs/friends-elo-plan.md`, phase 4.
- **Built:** kit 2.4.0 + online.js c3c49b24. An online game between two signed-in friends shows "You 1–0 Sam · Rating 1220 (+20)" on the end sheet; while it is on: "Rated" mark, no Best shot or heatmap, no computer takes an away seat, Leave asks first and is a loss. Rated = Classic without house rules; others count head-to-head only. No Invite button here.
- **Also:** game-pwa 1.5.0 copied (no more false "new version" that could reload mid-game); the phone's Back closes My stats (profile kit 2.3).
- **Before the push (v28):** kit 2.4.2 (Back on the leave box = Keep playing). Fixed: reloading a finished online game counted it again in My stats (2–0 after one game; older than this work). `recordEnd` now needs an open online game. v29: online.js a77165e1 (a winner who leaves after the end isn't shown as "(computer)").
- **Verified:** `npm test`; two real browsers against the emulators with `_online/test/match.browsers.mjs battleship` (old build shows nothing).

## 2027-01-01 — shared kits e980ca45 / 2.5.2 / 1.0.4 (kit rollout builder, build 36)
- Kits copied; Back stops a join in progress (also while the form is still on screen, before "Joining…" shows), no message for a join that was left. Verified on the emulators in WebKit (join and leave with the host away, Back while joining, reload without internet, host reload after a friend's move) + `npm test`.
