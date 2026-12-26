# Completed on 2026-12-27

The 60 lists are integrated and tested. See [results](ai-league-results.md) and [match records](ai-league-matches.csv). Run node server/authoritative-v3/league-decks-test.mjs to verify roster and pilot consistency. The checkpoint below is historical. Do not reinsert the decks or rerun the staging instructions.

---

# Fates Entwined — 60 AI decks handoff

Workspace: C:\Users\user\Documents\Codex\2026-10-04\we-x20\outputs\Fates-Entwined-Workspace
Snapshot: 2026-12-26T22:42:10.753Z

## Goal and status

Build 3 successive generations of 20 AI-only decks. Test current decks first, then counter the previous winners twice. Keep all 60 distinct, playable and thematic. Do not replace starter decks. The new lists are staged in .tmp/g1.json, .tmp/g2.json, and (once round two completes) .tmp/g3.json. **They still need insertion into AI_ONLY_RANDOM_DECKS in src/scripts/09-challenger-mode.js.** Check actual files before resuming. The tables below include the complete compositions even if scratch files disappear.

## What has changed

- tools/ai-league.mjs runs paired headless matches with the real engine, legal commands, target filtering and createCommandOrderer on both seats. This is fast ranked play, not full search. It uses simulateCommand, a 350-command cap and seeded landscapes. A draw scores 0.5. Inspect errors separately.
- shared/ai/league-plans.mjs links exact sorted 40-card multisets to [tactic,lead,partner,setup,first,second]. shared/ai/formation-plans.mjs uses those plans, including removal timing, disruption, zone swings and resource management. src/scripts/07-ai.js has matching classic AI support for pilot 'league' and deck.tactic.
- Restored Glass Cannonade from 38 to 40 cards with two copies of 32 and updated its test and formation plan. Corrected Cut Supply's missing 50 search/display target to 18. These fixes were made after the generation-one tests. The baseline pool and formation tests passed before adding the new 60.

## Resume safely

1. Check .tmp/t11.jsonl (120 final generation-one matches), .tmp/t2.jsonl (80) and .tmp/t3.jsonl (80). Ignore preliminary .tmp/t1.jsonl. Use node .tmp/rank60.cjs 11, then 2 and 3. Do not restart live workers. At handoff session 13930 runs gen 2 and 82036 waits for it then builds/runs gen 3. Session IDs may expire. The runner truncates its output when started, so back up partial results first. For missing rounds only, run node .tmp/g2.cjs or node .tmp/g3.cjs after the previous round finishes, then node tools/ai-league.mjs .tmp/t2 or .tmp/t3 respectively. .tmp/build60.cjs writes league-plans.mjs. Do not run its main entry again on already tuned g1.
2. Gen 1 faced Marble Siege, Cut Supply and Sanctuary. Iron Orchard and Glass River both won 6/6. Gen 2 targets both. Gen 3 mutates the top five gen 2 decks and plays the best two. Rank on points then Fate margin, and check head-to-head results separately. Reserve fresh seeds for validation. Small samples do not establish dominance.
3. Replace placeholder descriptions with .tmp/names60.txt in roster order for the first 40 and write new descriptions for gen 3 matching actual cards. Insert lists once, before the closing bracket of AI_ONLY_RANDOM_DECKS. Keep id, baseStrategy, tactic, pilot, faceCardId, displayCardIds, ids, name, description, theme, enabled, generation, reinforcementCost. Refresh script query versions in index.html for 07-ai.js and 09-challenger-mode.js.
4. Extend server/fate-ai-deck-pool-smoke-test.js expected roster with the new IDs and exact character/cost counts. Validate 40 cards, <=3 copies, <=1 star, nonnegative reinforcement balance via shared/ai/deck-audit.mjs, legal display IDs and unique compositions. Check server/fate-deck-catalog.js loads every deck and run node server/authoritative-v3/formation-decks-test.mjs plus the pool smoke test. Do not overwrite unrelated workspace edits.
5. Save final match results under docs, report wins/draws/losses and limitations, and update this checkpoint.

## Deck lists

Numbers are card IDs followed by copy counts. C/S means Characters and Supporters. Only completed games are counted.

### Generation 1 — 120 games completed

|Deck|Tactic|C/S|W-D-L|Cards|
|---|---|---|---|---|
|Iron Orchard|marble_siege|15/25|6-0-0|07×1 124×3 11×2 18×1 27×3 06×3 61×3 28×3 98×3 09×3 74×3 68×3 16×3 73×3 32×3|
|Grey Tide|double_exposure|14/26|4-0-2|07×1 35×3 22×1 16×1 18×1 27×3 06×3 12×3 28×3 98×3 09×3 74×3 05×3 47×3 64×3 73×3|
|Blind Crossing|cut_supply|16/24|3-0-3|07×1 126×3 137×3 61×3 27×3 06×3 28×3 98×3 09×3 74×3 16×3 32×3 60×3 47×3|
|Northbound|marble_siege|15/25|2-0-4|07×1 11×3 13×3 27×3 06×3 124×2 18×1 28×3 98×3 09×3 74×3 68×3 59×3 32×3 16×3|
|Walled Garden|sanctuary|14/26|4-0-2|07×1 124×3 bh22×3 27×3 06×3 11×1 16×1 18×1 28×3 98×3 09×3 74×3 33×3 68×3 73×3 60×3|
|Banked Fire|ember_guard|16/24|4-0-2|07×1 35×3 12×3 22×3 06×3 27×3 28×3 98×3 09×3 74×3 47×3 05×3 60×3 33×3|
|Night Watch|quiet_occupation|15/25|5-0-1|07×1 10×3 39×2 18×1 27×3 06×3 61×3 28×3 98×3 09×3 74×3 31×3 50×3 16×3 32×3|
|White Pines|second_wind|14/26|2-0-4|07×1 124×3 122×1 47×1 18×1 126×3 27×3 06×3 28×3 98×3 09×3 74×3 32×3 73×3 60×3 16×3|
|Harbour Lights|ballast|15/25|3-0-3|07×1 110×3 11×3 27×3 06×3 35×2 18×1 28×3 98×3 09×3 74×3 68×3 73×3 32×3 47×3|
|Last Tram|sun_dial|15/25|4-0-2|07×1 bh02×3 40×2 18×1 124×3 27×3 06×3 28×3 98×3 09×3 74×3 68×3 32×3 73×3 60×2 16×1|
|Low Cloud|cut_supply|14/26|4-0-2|07×1 126×3 61×3 137×1 33×1 18×1 06×3 124×3 28×3 98×3 09×3 74×3 32×3 16×3 47×3 60×3|
|Redoubt|marble_siege|16/24|2-0-4|07×1 11×3 10×3 13×3 27×3 06×3 28×3 98×3 09×3 74×3 68×3 16×3 59×3 18×3|
|Salt Wind|night_ferry|15/25|3-1-2|07×1 138×3 110×2 18×1 27×3 06×3 124×3 28×3 98×3 09×3 74×3 68×3 32×3 73×3 16×3|
|Winter Wheat|sanctuary|14/26|4-0-2|07×1 89×3 86×1 16×1 18×1 124×3 27×3 06×3 28×3 98×3 09×3 74×3 91×3 94×3 68×3 32×3|
|Beacon Hill|long_division|15/25|4-1-1|07×1 bh07×3 124×2 16×1 61×3 27×3 06×3 28×3 98×3 09×3 74×3 68×3 18×3 73×3 32×3|
|Glass River|marble_siege|15/25|6-0-0|07×1 124×3 11×2 18×1 61×3 27×3 06×3 28×3 98×3 09×3 74×3 16×3 60×3 68×3 47×3|
|Day Patrol|double_exposure|14/26|5-0-1|07×1 35×3 22×3 124×1 16×1 18×1 27×3 06×3 28×3 98×3 09×3 74×3 05×3 47×3 73×3 32×3|
|High Meadow|sanctuary|16/24|4-0-2|07×1 bh22×3 124×3 11×3 06×3 27×3 28×3 98×3 09×3 74×3 33×3 68×3 59×3 32×3|
|Night Shift|cut_supply|15/25|1-0-5|07×1 137×3 126×3 27×3 06×3 61×2 18×1 28×3 98×3 09×3 74×3 16×3 47×3 68×3 32×3|
|Turning Point|marble_siege|14/26|1-0-5|07×1 11×3 124×1 16×1 18×1 27×3 06×3 13×3 28×3 98×3 09×3 74×3 68×3 73×3 59×3 60×3|

### Generation 2 — 78 games completed

|Deck|Tactic|C/S|W-D-L|Cards|
|---|---|---|---|---|
|Breakwater|quiet_occupation|14/26|3-0-1|07×1 124×3 10×1 47×1 32×1 61×3 27×3 06×3 28×3 98×3 09×3 74×3 16×3 18×3 73×3 60×3|
|Whiteout|cut_supply|16/24|3-0-1|bh01×1 61×3 126×3 124×3 67×3 06×3 28×3 98×3 09×3 74×3 16×3 32×3 114×3 60×3|
|Late Harvest|marble_siege|15/25|0-0-4|07×1 11×3 124×2 16×1 13×3 27×3 06×3 28×3 98×3 09×3 74×3 59×3 68×3 18×3 60×3|
|Black Ice|afterimage|14/26|2-0-2|07×1 10×3 11×1 32×1 18×1 124×3 27×3 06×3 28×3 98×3 09×3 74×3 31×3 68×3 16×3 50×3|
|Rolling Thunder|double_exposure|15/25|3-0-1|07×1 35×3 22×3 61×2 18×1 06×3 124×3 28×3 98×3 09×3 74×3 05×3 73×3 47×3 64×3|
|Lost Signal|second_wind|15/25|3-0-1|bh01×1 126×3 122×3 124×2 18×1 61×3 27×3 28×3 98×3 09×3 74×3 32×3 60×3 16×3 114×3|
|Ember Coast|ember_guard|14/26|2-0-2|07×1 35×3 124×1 16×1 18×1 12×3 22×3 06×3 28×3 98×3 09×3 74×3 05×3 73×3 64×3 60×3|
|Floodplain|sun_dial|16/24|2-0-2|07×1 bh02×3 11×3 124×3 27×3 06×3 28×3 98×3 09×3 74×3 32×3 68×3 80×3 16×3|
|Scarlet Letter|quiet_occupation|15/25|3-0-1|56×1 61×3 10×2 60×1 13×3 124×3 06×3 28×3 98×3 09×3 74×3 16×3 18×3 114×3 32×3|
|Alpine Pass|sanctuary|14/26|2-0-2|07×1 124×3 22×3 61×1 16×1 18×1 27×3 06×3 28×3 98×3 09×3 74×3 73×3 32×3 60×3 31×3|
|Knights Errant|long_division|15/25|2-0-2|07×1 bh07×3 124×2 32×1 10×3 27×3 06×3 28×3 98×3 09×3 74×3 68×3 73×3 16×3 18×3|
|Radio Silence|silent_majority|15/25|3-0-1|bh01×1 67×3 124×2 16×1 61×3 27×3 06×3 28×3 98×3 09×3 74×3 18×3 114×3 32×3 60×3|
|East Wind|afterimage|14/26|2-0-2|56×1 11×3 13×3 10×1 60×1 32×1 06×3 67×3 28×3 98×3 09×3 74×3 68×3 59×3 16×3 18×3|
|Cold Front|cut_supply|15/25|1-0-3|07×1 137×3 124×2 16×1 61×3 126×3 06×3 28×3 98×3 09×3 74×3 114×3 32×3 18×3 60×3|
|Golden Mile|sanctuary|15/25|2-0-2|07×1 124×3 bh22×3 61×2 18×1 27×3 06×3 28×3 98×3 09×3 74×3 68×3 33×3 73×3 16×3|
|Iron Curtain|quiet_occupation|14/26|0-0-4|07×1 10×3 39×1 32×1 16×1 124×3 27×3 06×3 28×3 98×3 09×3 74×3 31×3 18×3 50×3 60×3|
|Ring Road|sun_dial|16/24|1-0-3|07×1 bh02×3 40×3 11×3 27×3 06×3 28×3 98×3 09×3 74×2 18×1 32×3 68×3 16×3 59×3|
|Hollow Reed|marble_siege|15/25|3-0-1|07×1 61×3 124×2 32×1 11×3 13×3 06×3 28×3 98×3 09×3 74×3 18×3 16×3 68×3 114×3|
|Quiet Harbour|second_wind|14/26|0-0-3|07×1 124×3 122×1 47×1 18×1 126×3 27×3 22×3 28×3 98×3 09×3 74×3 73×3 32×3 16×3 60×3|
|Firebreak|double_exposure|16/24|3-0-0|bh01×1 35×3 22×3 124×3 06×3 67×3 28×3 98×3 09×3 74×3 47×3 64×3 16×3 73×3|

Generation 3 is waiting for results. Its generator is .tmp/g3.cjs.
