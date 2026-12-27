import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import archive from '../fate-deck-catalog.js';
import catalog from '../fate-card-catalog.js';
import {auditDeck} from '../../shared/ai/deck-audit.mjs';
import {publicRevisionPlans} from '../../shared/ai/public-revision-plans.mjs';

const source=fs.readFileSync(new URL('../../src/scripts/09-challenger-mode.js',import.meta.url),'utf8');
const lists=vm.runInNewContext(archive.extractArrayLiteral(source,'AI_ONLY_RANDOM_DECKS'));
const originals=lists.filter(d=>d.sourcePublicDeckId && d.enabled!==false);
const revisions=lists.filter(d=>d.pilot==='public');
const {opponentDecks,decks}=archive.getDeckCatalog();
const {byId}=catalog.getCardCatalog();
const signature=d=>[...d.ids].sort().join(',');
assert.equal(originals.length,22);
assert.equal(revisions.length,originals.length);
assert.equal(publicRevisionPlans.size,revisions.length);
for(const original of originals){
  const d=revisions.find(d=>d.originalDeckId===original.id);
  assert(d,original.name);
  assert.equal(d.faceCardId,original.faceCardId);
  assert.equal(d.baseStrategy,original.baseStrategy);
  assert(!opponentDecks.some(e=>e.id===original.id));
  const sig=signature(d);
  assert.equal(signature(opponentDecks.find(e=>e.id===d.id)),sig);
  assert.equal(decks.filter(e=>signature(e)===sig).length,1,d.name);
  const display=[d.faceCardId,...d.displayCardIds];
  assert.equal(new Set(display).size,5);
  assert(display.every(x=>d.ids.includes(x)),d.name);
  // The Elite trades Taylor for Maja, and Perez trades landscape selection for Maria.
  const replacements={ai_oppression_old_elite:{bh05:'07'},ai_perez_stratagem:{'82':'61'}};
  assert(original.displayCardIds.every(id=>d.ids.includes(replacements[original.id]?.[id]??id)),d.name);
  const plan=publicRevisionPlans.get(sig);
  assert.deepEqual(plan.slice(1),display,d.id);
  const cards=Array.from(d.ids,id=>byId.get(id));
  assert.equal(cards.length,40);
  assert(cards.filter(c=>c.rarity==='star').length<=1);
  assert(cards.every(c=>!c.retired&&!c.temporarilyDisabled&&!c.deckToken&&d.ids.filter(id=>id===c.id).length<=3));
  assert(auditDeck(cards).balance>=0,d.id);
  if(d.ids.includes('115'))assert(cards.filter(c=>(c.affiliation||c.aff)==='eventide').length>=30);
}
console.log('22 revised Public Decks passed ancestry, composition, AI plan and matchmaking checks');
