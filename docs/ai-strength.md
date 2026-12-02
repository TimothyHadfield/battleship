# Computer strength — what perfect means, what was built, what was measured

Written 2026-12-01 for the "make the computers a lot better" pass. Arena: `tests/arena.mjs`. Frozen baseline: `tests/baseline-ai.js` (Density as of eb1ce62).

## 1. What "perfect" means here
Battleship has two halves, and a computer can be strong at each:
- **Shooting** = find and sink a hidden fleet in as few shots as possible. Perfect = the policy with the fewest expected shots against the opponent's hiding distribution. Against a uniformly random fleet the exact optimum is not known (the state space is far too big to solve), but the known practical ceiling is the **greedy "most likely square" policy on the exact whole-fleet probabilities**: about 44.7 shots average (ballparkfigures, exact enumeration over ~15 billion fleets, 10,000 games, sinks named) and median 42 (DataGenetics). Checkerboard/parity hybrids and other non-greedy tweaks tested in public write-ups did *not* beat greedy. Our Density computer already plays greedy on per-ship exact counts with named hits: **44.3 ± 1.0 shots** (300 fleets, arena), i.e. already at the published ceiling.
- **Hiding** = choose your own fleet so the opponent needs as many shots as possible. Perfect = the equilibrium placement of the hide-and-seek game. Against a shooter that assumes random placement (every probability computer, and most people, who start in the middle), biasing ships toward squares the opening heatmap rates low is a pure gain; the risk is an opponent who learns the bias. That is measurable (see 4).
- **Reachable on a phone?** Shooting: yes, greedy already runs in ~0.5 ms a shot. A true optimal shooter (lookahead over the posterior) is not reachable in a browser and the published evidence says it would gain little. Hiding: a 200-fleet search takes ~15–20 ms once per game.

## 2. Method chosen and why
1. **Tried first: whole-fleet odds for shooting** (an earlier builder's `fleetcount.js`: exact enumeration of every joint fleet when small, weighted sampling otherwise). Measured against the frozen baseline: no gain (std +0.58 ± 1.70 shots, unnamed −0.38 ± 1.81, sea battle −0.17 ± 1.84) at 30× the cost. Dropped: Density's per-ship counts are already essentially exact under the named-hit rules.
2. **Built: Density now hides its fleet on purpose** (`AI.hiddenFleet`, used by `AI.fleetFor('hard', …)` in `game.mjs` and `sim.js`): draw 200 random legal fleets, keep the one with the lowest sum of opening-heatmap chances over its squares, each ship's squares weighted 1/length (the small ships are found last and decide the game). Shooting unchanged.
   Why this rule: tested against the baseline shooter AND against an "exploiter" shooter that knows the exact hiding rule (draws 3,000 fleets from it and fires where the still-consistent ones put ships). Results, shots to sink (random fleet = 44.4 for both shooters):

   | Hiding rule | Baseline shooter | Exploiter that knows the rule |
   |---|---|---|
   | random (old) | 44.7 | 44.4 |
   | best of 200, equal weights | 50.2 | 47.2 |
   | best of 1000, equal weights | 49.5 | 48.4 |
   | **best of 200, weight 1/length (shipped)** | **51.0** | **48.1** |
   | best of 200, weight 1/length² | 52.3 | 45.8 (patrol boat nearly always in a corner) |

   The shipped rule is the most robust: even a shooter that knows it needs ~4 more shots than against a random fleet. Weaker levels keep random placement (unchanged).

## 3. Sources
- Ballpark Figures, "Battleship" (exact whole-fleet greedy 44.71 avg; checkerboard hybrids worse; random placement "fairly close to optimal against a good guesser"): https://ballparkfigures.substack.com/p/battleship
- DataGenetics, "Battleship" (probability density median 42, parity hunt/target 64, random 97): https://www.datagenetics.com/blog/december32011/
- Austin Rochford, Bayesian search / Thompson sampling for Battleship: https://nbviewer.jupyter.org/gist/AustinRochford/6e21325d33b2be35cdf835f2ddaa9f3b
- Lookahead over policy networks with a 5/4/3/3/2 Battleship setting: https://arxiv.org/pdf/2312.15220

## 4. Measured results (arena, 2026-12-01; paired fleets, brains swapped each pair, first player alternating)
- Fairness check of the arena: old shooter with random placement vs frozen baseline **50.1% ± 2.1** (2,000 games).
- **New Density vs frozen baseline, official rules: 69.6% ± 1.6 wins (3,000 games).** Baseline needs **50.7 ± 0.4** shots to sink the new hidden fleets vs 44.4 for random ones (1,500 fleets).
- House rules and editions: see the table in progress.md (filled from `node tests/arena.mjs duel density base 400 <rule> 4`).
- Speed: shooting unchanged (~0.5 ms a shot); hiding 11–20 ms CPU once per game on this laptop (~60 ms on a phone).
- Fairness: `tests/ai.test.mjs` checks every level's placement and shots are identical when the opponent's hidden fleet is swapped (seen failing with a deliberately peeking bot).

## 5. Next step toward perfect
- **Hiding:** compute the equilibrium properly: alternate "best-response shooter to the current hiding distribution" and "best hiding against that shooter" (fictitious play over a parametrised family: per-ship weights, edge/centre mix), measured with `tests/_exploit.mjs`-style exploiters. Expected gain over today: a shot or two against a learning opponent.
- **Shooting:** the remaining gap to optimal is small and unknown. A rollout lookahead (for the top 5 candidate squares, simulate greedy to the end on 200 posterior samples with common random numbers) in a Web Worker could test whether 0.5–1 shot exists. Also: model the human's own hiding habits from their past fleets on this device (fair: a real opponent remembers your old games).
