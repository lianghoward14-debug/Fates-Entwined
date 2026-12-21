# Card interaction audit

## Fast checks

From the workspace root, run

```powershell
node server/authoritative-v3/interaction-matrix-regression.mjs
node server/authoritative-v3/local-interaction-guards-regression.mjs
```

The first test uses the live catalog and shared engine. Its read-only sweep reuses card instances on adjacent contested squares. It ran 39,078 picker checks in 195 ms on the last unloaded run, excluding startup and the subsequent resolution tests. It checked 13 source effects against 167 eligible card identities, from both seats, under nine conditions. Those include ordinary targets, Custard, Makenna, full immunity, Zoe, movement restrictions, suppression and two friendly controls. Of these, 15,086 were allowed and 23,992 excluded. The sweep isolates targeting rules and deliberately puts every identity on the board, even when normal placement would require other steps. It does not simulate 39,078 games.

Additional fixtures check actual commands, prompt answers, direct operations and player views. The second test runs selected desktop game functions and AI branches in Node with a minimal display stub. It does not run an interactive desktop or network session.

## Findings and decisions

- Custard protects its controller's cards until that turn ends. The opposing movement operation is injected to test protection during that window. The test lets the opponent play Juan Carlos normally only after the turn changes. The local AI previously skipped the immunity check. Both local movement paths now revalidate after presentation.
- Zoe's lock must agree across movement, swap destinations, discard and consolidation. Voyager earns one counter and one Fate on a successful move, including forced moves. Suppression disables the reward. A forced move does not consume the card's voluntary move.
- Protected sources cannot be negated through the activation, target or passive-entry reaction paths tested. Cases cover Havano, Lydia and Secules. Emerald Eyed Children and Vigilantes check target protection. A protected copy no longer cancels Maria's loss on other eligible copies.
- Sofia leaves cards that cannot be discarded in hand. Berkeley's two-card cost counts actual discardable cards. When Alondra reaches multiple Berkeley cards with an insufficient combined budget, she resolves affordable targets in engine order and gains Fate for actual departures only. The local AI spends its lowest-Fate eligible cards first.
- A face-down Vigilantes activation needs an eligible target. An ordinary placement can still resolve without one. Taylor copies counter passives without immediately executing their spend. The copy earns its own counters. Normal one-shot copies remain one-shot.
- Mark's new squares retain public geometry under Saboteur concealment. The frozen view hides new enemy cards and preserves the viewer's own placements.

## Match runs

The existing self-play harness drives legal commands through the shared reducer and checks invariants and player projections. Focused runs preload reinforcements for the specified opening card. These are stress tests, not a strength benchmark or a random sample of player decks.

| Seed | Games | What changed |
| --- | ---: | --- |
| interactions-dec-a | 40 | Vigilantes and Sofia initially rejected offered commands. Both replayed cleanly. |
| interactions-dec-b | 220 | General comparison batch passed. |
| interaction-focus | 300 | Berkeley and Taylor initially rejected offered commands. Replay also exposed a Saboteur view crash after board expansion. All passed on replay. |
| interaction-fresh | 100 | New seeds after the first fixes passed. |
| interaction-edge | 60 | New seeds after the final Berkeley and Vigilantes guards passed. |

The clean runs total 720 unique games and 62,724 steps with zero failed games or rejected legal commands. Earlier attempts and duplicate seeds are excluded. Across batches all 24 landscapes and 167 eligible card IDs appeared in command coverage. That measures participation, not every effect or pairing. The harness recorded 72 reaction selections, including 30 Lydia negations, 14 Secules negations and 28 Havano responses. The first 660 runs predate the final multi-Berkeley and direct mark checks. Their specific regressions passed separately.

```powershell
$soak = 'server/authoritative-v3/phase7-local-self-play-soak.mjs'
node $soak --games 40 --workers 5 --seed interactions-dec-a --output .tmp/interaction-a-check.json
node $soak --games 220 --workers 5 --seed interactions-dec-b --output .tmp/interaction-b-check.json
node $soak --games 300 --workers 5 --seed interaction-focus --focus '128,39,56,108,61,124,12,04,122,126,137,138,130,123,102,86,bh05,67,bh01,121,103,36,134,30,10' --output .tmp/interaction-f-check.json
node $soak --games 100 --workers 5 --seed interaction-fresh --focus '125,127,136,39,128,108,bh05,86,138,137,130,04,10,30,56,123,122,121,61,12' --output .tmp/interaction-fresh.json
node $soak --games 60 --workers 5 --seed interaction-edge --focus '14,39,bh05,14,56,128,14,123,108,61' --output .tmp/interaction-last.json
```

For fast replays, keep the seed and focus list intact and add `--indexes '4,17'` to the first run or `--indexes '103,189'` to the third.

## Other checks and gaps

17 of 23 existing regression scripts passed. Six failures were reproduced with the original engine modules. No existing assertions were removed. The older movement test expects Busser to grant movement, the reactions test expects Havano to counter an Initiator, and the Boleslaw test supplies the now passive card 65 as a resolved When Set. The expanded Havano test imports an obsolete list, the Marines test omits a local picker helper and the current interaction acceptance test fails a source-text check for manual activation. These remain separate maintenance tasks.

The bulk runs used two seats. The existing four-player reaction regression passed, but multi-seat targeting, UI timing, arbitrary copy chains and uncommon trigger orderings still need dedicated scenarios. When adding effects, include a protected target, an ordinary control and a successful resolution in addition to the picker check.
