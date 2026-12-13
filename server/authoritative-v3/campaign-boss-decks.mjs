import {expeditionDecks as CAMPAIGN_BOSS_DECKS} from '../../shared/ai/expedition-decks.mjs';
export {CAMPAIGN_BOSS_DECKS};
export function campaignBossDeck(id){
 const deck=CAMPAIGN_BOSS_DECKS.find(d=>d.id===id);
 if(!deck)throw Error('Unknown campaign boss deck: '+id);
 return deck.cards.flatMap(({id,count})=>Array(count).fill(id));
}
