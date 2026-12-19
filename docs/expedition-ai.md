# Expedition AI after Peaceful Seas

## What runs

1. In `server/authoritative-v3/server.mjs`, campaign match creation supplies the stage landscape, party, boss deck and style to headmasters-challenge. `shared/engine/four-player.mjs` creates three allied seats on side 0 and the boss on side 1 (seat 3). Empty seats matter. `shared/engine/scoring.mjs` uses `shared/campaign-fate.mjs` for boss scaling. Generic four-player games instead use 125%.
2. `server/authoritative-v3/four-player-ai.mjs` selects ready seats, gets actor snapshots, filters protected cards, declined actions, rejected commands and recruitment, then binds the acting seat. `projectFourPlayerState` wraps `shared/engine/legal-commands.mjs` (`legalCommandTemplates`) with seat restrictions and delegation. Commands include specific destinations, tribute IIDs, prompt answers and optional cancellations. Legal sets can still have suppressed abilities.
3. `server/authoritative-v3/warfront-ai-decision.mjs` publishes a quick candidate before strategic search. Driver settings include one sample, 100 nodes, width 4 and a 2 s decision limit. A four-player candidate starts a 200 ms refinement timer. The driver rechecks membership and revision before dispatch. `src/scripts/authoritative-v3-single-player-adapter.mjs` also uses the strategic policy and quick fallback. `server/authoritative-v3/campaign-sim.mjs` uses two sides, ordering and optional quick boss decisions. It does not reproduce the live seat driver.
4. `shared/ai/policy.mjs` implements quickDecision and chooseCommand/planDecision. Both use ordering.mjs and its card-placement.mjs prior. search.mjs already branches with budgets, diverse roots, continuations and reducer transitions. position.mjs evaluates outcomes and unfinished positions. Search uses the bound two-side reducer. Live `reduceFourPlayerCommand` checks seats, tracks allied passes, binds and synchronizes seats around `shared/engine/reducer.mjs` (reduceCommand). One ally ending need not advance the turn.
5. `shared/ai/belief.mjs` samples using projectStateForPlayer from engine/projections.mjs, public cards, visible hand and prompt information, catalog candidates and seeded randomness. It replaces unknown opponent cards including face-down cards, filters private reactions and shuffles sorted decks while respecting ordered reveals. Own deck composition is assumed known. This is approximate. Audit additional seat copies, private prompts and metadata before expanding search. Never evaluate a hidden hand directly from the authoritative snapshot.

## Change and evidence

Only the Parakeet placement bonus changed. It retains +9 when turn + 2 fits within maxTurns. On either of the last two scheduled side-turns the holder has no ordinary draw left, so disposal gets no extra credit. The token remains legal and can supply Fate or reinforcement. This assumes alternating turns with the current limit. Extensions, skipped draws and early lethal can change the actual horizon. No rules, search limits or tutor rankings changed.

In the fixed quickDecision fixture, recruitment is spent and one set remains. Before the change the AI set a bird in III, losing 1–2 there and losing the match on pass. Afterward it sets Hoplite, winning III 3–2 and the match on pass. The retained token costs nothing before termination. This is a measured change on one constructed decision, not a campaign win-rate estimate.

## Reproduce from the workspace root

All passed under Node 24.22.3 without installing packages.

~~~sh
node server/authoritative-v3/expedition-decisions-regression.mjs
node server/authoritative-v3/gatcha-parakeet-regression.mjs
node server/authoritative-v3/new-ai-policy-test.mjs
node server/authoritative-v3/morale-ai-policy-smoke-test.mjs
node server/authoritative-v3/time-stop-regression.mjs
~~~

The first script uses catalog cards, fixture setup and real legal commands. Only the terminal score reconstruction uses four seats. Other tests isolate shared two-side rules. These are constructed positions without a replay or the opponent's actual hand.

- In engine/morale-pressure.mjs, resolveMoralePressureCycle runs on even turns from 4. igb1 cancels automatic zone-difference damage. Three Alexanders each deal floor(effective Fate / 2), here 18 combined. The final turn fixture sets current Fate to reproduce 10–26, 31–20, 68–28 with neutral campaign scaling. Starting at 140–160 gives 122–160 and side 0 wins two zones. Starting at 18 instead loses to depletion. calculateMoraleOutcome checks depletion first (double KO draws), then two zones, total Fate, then exact tie. Surviving morale lead is no tiebreaker.
- engine/modifiers.mjs recomputes Greek Hoplite including itself. Three give 21, two give 10. A legal Alexander consuming one and two other pieces across three zones changes friendly scores from [1,21,1] to [12,10,0]. The recurring clock and freed slots must justify losing control.
- With Marines active, IB Student sets but gives no search. Without Marines it opens a real Supporter selection. This alone cannot establish that the observed play was bad.
- engine/triggers.mjs and operations.mjs create a bird on consolidation in Mikan's zone. reducer.mjs charges 5 per held bird at draw. The test follows another draw, a set consuming allowance, and reuse as tribute.
- engine/cards/registry.mjs defines Cosmic GF (48), Watcher (71) and Villager (91). The test clears the synthetic opening Villager queue because it starts in discard. It verifies the three discard IIDs and cancellation. In one branch take 100 first, leaving 82. Retrieving Villager opens a second search on arrival and reduces 82 from 3 to 1. With only Lina and Kazumi left, no follow-up appears. Skier gives no extra opening benefit here. Watcher needs a set and diverts the next drawn Alexander in this fixture. Its value depends on remaining draws, suppression and available sets. The later empty search does not establish earlier deck contents.

## Proposed next experiment

Freeze the current working baseline including unrelated edits. Compare with the same files changing only the horizon condition. Use seeds 0–49 for development and reserve 1000–1099 plus unseen decks and stage offsets for one final evaluation. Pair each seed with identical seat assignments, starting side, deck order, landscape, buffs and opponent policy. Repeat with reversed initiative. Keep boss and ally roles fixed. Run both deterministic node budgets and live worker deadlines. Record quick versus final choice, legal rejections, timeouts, p50/p95 latency, draws, zone wins, depletion wins and paired win differences with a seed-cluster bootstrap interval. Report disagreements and losses, including games without birds.

For deeper search, start with small endgames. Enumerate projected legal commands through prompt resolution and actual turn change using reduceFourPlayerCommand on isolated sampled worlds. Reproject after each command, handle manual activation, seat ownership, hand limits and reactions. Stop on outcome. Cap larger trees by nodes and time, reserve budget for distinct tribute sets and tutor branches, and flag unfinished prompts. Compare terminal winners before heuristic margins. Sample unknowns once per world across sibling actions, preserving public facts and synchronizing seat copies. Test invariance to permutations of unrevealed identities. Hold out suppressed tutors, altered draw counts, lethal clocks, tied zones and multi-ally payments. Only evaluate learned priors or values against this same paired baseline at equal latency. No new turn enumerator, training or self-play evaluation was run here.
