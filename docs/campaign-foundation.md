# Campaign foundation

Entry: `/campaign`. This is a separate mode and never spends normal-game currency or changes a normal deck.

## First playable loop

- Host creates a named campaign; other players join with its ten-character code.
- One to three humans each receive a server-generated random 40-card deck and a separate collection. Empty seats remain empty; campaign allies are humans only.
- All humans ready up. The host confirms the party, reserving those human seats for this campaign.
- The map contains eight saved stages. Everyone rejoins and readies before the host starts a stage.
- Battles use the authoritative Headmaster framework: shared allied board, independent hands, three-person end-turn quorum, and an AI Headmaster.
- Boss Morale starts at 400 and increases by 40 per stage. Each stage rolls and saves one modifier: an additional ×1.15 Zone Fate multiplier or doubled hand theft.
- A win opens each player's shop. A loss returns to the same stage without awarding points or currency.
- Everyone finishes shopping before the host advances the checkpoint. Finishing stage eight completes the campaign.

## Initial scoring and shop values

These are first-pass balance values, not final campaign tuning.

- Victory: 1,000 points.
- Stage: stage number × 100 points.
- Surviving shared Morale: remaining Morale × 2 points.
- Pace: max(0, 24 − turn number) × 25 points.
- Each human receives floor(stage points / 10) Embers. The campaign total adds the stage points once, not once per player.
- Three card offers per shop, 60 Embers each; one Party Ward, 100 Embers. Each offer can be purchased once per player per shop.
- A Party Ward permanently adds 10 shared starting Morale in this campaign. Party members' wards add together.
- Purchased cards enter the campaign collection. Exchange a deck slot for an unequipped owned copy to keep exactly 40 cards.

## Persistence and authority

`server/authoritative-v3/campaigns.mjs` owns the lifecycle and stores checkpoints in the existing SQLite database's `campaigns` table. Rewards derive only from completed authoritative match state. Settling the same match again cannot award a second reward. Campaign revisions reject stale purchases and lobby actions.

The browser uses a separate persistent local campaign identity, so the host can reopen saved campaigns after restarting the same browser/desktop profile. Account-linked recovery across different devices is not implemented yet; clearing that profile's local storage loses its campaign access key. This is separate from the temporary matchmaking identity.

Only a participant receives their own wallet, collection, deck, and battle credential. Other party members' credentials are never sent. Checkpoints are between stages; saving does not pause an active multiplayer battle.

## Entry points and extension seams

- UI: `src/scripts/60-campaign.js`, `src/styles/campaign.css`.
- Routes: `/v3/beta/campaigns`, `/:id`, `/:id/join`, `/:id/action`.
- Match metadata: `state.campaign`; existing normal and Headmaster rules remain unchanged without it.
- Add stage modifiers through the stage's saved `buff` definition and scoped engine handling.
- Future work: branching world routes, more boss modifiers (including Dauntless-specific bonuses), account-backed saves, richer shops, party management, and balance tuning.

## Focused checks

`node server/authoritative-v3/campaign-test.mjs`

`node server/authoritative-v3/campaign-http-test.mjs`

These cover persistence, rejoining, starting an actual four-seat match, reward idempotency, wallet/collection isolation, and the initial boss modifiers. The map UI still needs in-game visual review. Nothing has been deployed for this feature.


Campaign bosses now use 50 curated, unrestricted-copy 40-card templates (see campaign-boss-decks.md). Eight distinct templates are chosen when a new run is created, saved per stage, and retained on retry. Solo and two-human parties do not receive AI companions.
