# AI deck expansion

The initial 40-game run produced 24 wins before tuning. The table shows the updated builds and their original matchup results after retesting the five decks below. The other 15 results are from the initial run. Both seats used quickDecision.

| Deck | Supporters | Characters | Reinforcement supply / printed cost | Opponent | Wins | Plan |
|---|---:|---:|---:|---|---:|---|
| Bronze Tide | 25 | 15 | 28 / 25 | Oppression of the Old Elite | 1 / 2 | Build a Hoplite line and grow Alexander before doubling morale damage. |
| Lantern Fleet | 24 | 16 | 27 / 25 | The AI Bubble of 2026 | 1 / 2 | Consolidate over fish in Mikan's zone to send Parakeets. |
| Ash Library | 26 | 14 | 29 / 29 | Infantry of Havano | 0 / 2 | Put Seventh Magician down before dealing direct morale damage. |
| Second Sunrise | 24 | 16 | 27 / 24 | El Viaje Del Hombre Pina | 2 / 2 | Stock the discard with Cipher and recover high Fate with Ellie. |
| Painted Current | 28 | 12 | 31 / 24 | The Revolutionary and the Oaf | 2 / 2 | Build a Reality and Third Great War zone around Nytress. |
| Silent Calendar | 25 | 15 | 28 / 25 | The Black Revolution | 1 / 2 | Deny draws while Cipher thins the opposing hand. |
| Empty Cathedral | 28 | 12 | 31 / 26 | Sunset over the Great Lakes | 1 / 2 | Keep spare spaces around Onana and defend a second zone with Pony. |
| Last Bell | 27 | 13 | 30 / 27 | The Sad Tale of a Fat Man | 2 / 2 | Hold Titan for a large enemy turn and defend the other lane with Pony. |
| Paper Trail | 28 | 12 | 31 / 27 | The Perez Stratagem | 2 / 2 | Use Lina to bypass the Detective's cost and draw into boosted cards. |
| Storm Dice | 27 | 13 | 30 / 25 | Pierogi Barrage | 2 / 2 | Charge Meromero with Coordinators and protect the dice engines. |
| Clockwork Orchard | 27 | 13 | 30 / 26 | Not so Free Real Estate | 2 / 2 | Start Phil and Jose early and offset upkeep with healing. |
| Copper Foundry | 25 | 15 | 28 / 27 | I've got no Cards up my Sleeve | 0 / 2 | Turn spare fish and spent Supporters into permanent Fate for Jake. |
| Winter Signal | 25 | 15 | 28 / 27 | Snowball Fight!!! | 1 / 2 | Surround Felicyta and stack Coordinator auras in a second zone. |
| Harbor Patrol | 24 | 16 | 27 / 25 | Adjacency with Agency | 2 / 2 | Remove contested threats with Santiago and cut off their replacements. |
| Ink and Steel | 27 | 13 | 30 / 23 | Classic Coordinator Assault | 1 / 2 | Arm the anvil before drawing and double a developed Phil. |
| Island Relay | 24 | 16 | 27 / 23 | Fat Fucking Pig (Marine Variation) | 2 / 2 | Chain Expanded Worlds characters in Boleslaw's zone and fuel movement counters. |
| Hollow Crown | 27 | 13 | 30 / 25 | An Indie Czech Girl's Album Debut | 2 / 2 | Stack Third Great War damage triggers before the next morale calculation. |
| Glass Rampart | 25 | 15 | 28 / 26 | The Test of Time | 1 / 2 | Secure one zone with Pony and use Custard to shelter a second push. |
| Border Toll | 27 | 13 | 30 / 25 | Zsofia's Patience | 0 / 2 | Raise enemy costs and punish Supporter buildup around Don Julio. |
| Highland Chorus | 27 | 13 | 30 / 25 | Wintertide | 1 / 2 | Amplify a Coordinator cluster with Jeremiah and keep its anchors in play. |

Supply counts United Nations 5th Army as two and other included Supporters as one. Conditional discounts, bonus reinforcement, free placements and generated tokens are excluded. Having the total supply in the deck does not guarantee drawing it on time.

Run `node server/authoritative-v3/reinforcement-decks-test.mjs` for composition and decision tests. Append `--play` to run the match suite. Matchups follow archive order, so future roster changes can change the opponents.

The local pilot uses the face and display cards in `src/scripts/09-challenger-mode.js`. The shared AI matches the original deck’s distinct card IDs in `shared/ai/reinforcement-plans.mjs`. Update both if replacing cards. The regression checks they agree.

## Five-deck retest

Copper Foundry was revised again after its first retest and replayed against all three opponents. Both versions used the same AI cancellation guard. Each deck played both seats against three opponents on three landscapes. The first pair repeats the original matchup. The two additional pairs use different opponents and seeds. This is a small tuning set, and the results measure composition and play priorities together.

| Deck | Original wins / 6 | Revised wins / 6 | Original matchup | Two additional matchups |
|---|---:|---:|---:|---:|
| Glass Rampart | 1 | 2 | 1 / 2 | 1 / 4 |
| Winter Signal | 2 | 3 | 1 / 2 | 2 / 4 |
| Ash Library | 3 | 3 | 0 / 2 | 3 / 4 |
| Copper Foundry | 0 | 3 | 0 / 2 | 3 / 4 |
| Border Toll | 3 | 4 | 0 / 2 | 4 / 4 |

Total wins rose from 9 to 15 in 30 games. Run `node server/authoritative-v3/reinforcement-decks-test.mjs --play --tune` to replay the revised builds.
