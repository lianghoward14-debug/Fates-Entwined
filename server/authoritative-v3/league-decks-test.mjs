import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import archive from '../fate-deck-catalog.js';
import catalog from '../fate-card-catalog.js';
import {auditDeck} from '../../shared/ai/deck-audit.mjs';
import {leaguePlans} from '../../shared/ai/league-plans.mjs';

const source = fs.readFileSync(new URL('../../src/scripts/09-challenger-mode.js', import.meta.url), 'utf8');
const decks = vm.runInNewContext(archive.extractArrayLiteral(source, 'AI_ONLY_RANDOM_DECKS'));
const league = decks.filter(d => d.pilot === 'league');
const pool = archive.getDeckCatalog().decks;
const {byId} = catalog.getCardCatalog();
const signature = d => [...d.ids].sort().join(',');
assert.equal(league.length, 60);
assert.equal(leaguePlans.size, league.length);
for (const gen of [1, 2, 3]) assert.equal(league.filter(d => d.generation === gen).length, 20);
for (const deck of league) {
  const sig = signature(deck);
  const live = pool.find(d => d.id === deck.id);
  assert.ok(live && signature(live) === sig, deck.id);
  assert.equal(pool.filter(d => signature(d) === sig).length, 1, deck.id);
  const highlights = [deck.faceCardId, ...deck.displayCardIds];
  assert.equal(new Set(highlights).size, 5, deck.id);
  assert.ok(highlights.every(id => deck.ids.includes(id)), deck.id);
  assert.deepEqual(leaguePlans.get(sig), [deck.tactic, ...highlights], deck.id);
  const cards = Array.from(deck.ids, id => byId.get(id));
  assert.equal(cards.filter(c => c.rarity === 'star').length, 1, deck.id);
  assert.ok(auditDeck(cards).balance >= 0, deck.id);
}
console.log('60 league decks validated across client and server');
