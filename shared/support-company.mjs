export function headmasterCallToArmsUses(seats){
  return (seats||[]).slice(0,3).filter(s=>s && s.kind!=='empty' && s.controller!=='empty').length===2?4:6;
}
import {isRetiredCard} from './card-availability.mjs';
// Previous reserve IDs retained for compatibility with older fixtures.
export const SUPPORT_COMPANY_IDS = Object.freeze([
  '16','18','21','26','30','36','39','50','52','53','61','67','79','81','86','97','bh16','bh18'
]);
export const SUPPORT_COMPANY_NAMES = Object.freeze({
  call:'Call to Arms', desperate:'Desperate Reinforcement'
});
export function supportCompanyCost(morale){
  return Math.ceil(Math.max(0, Number(morale) || 0) / 2);
}
export function supportCompanyCardEligible(card){
  return !!card && ['Supporter', 'Coordinator', 'Initiator', 'Dauntless', 'Improvisor'].includes(card.type)
    && String(card.rarity).toLowerCase() !== 'star'
    && !isRetiredCard(card);
}
export function createSupportCompanyPool(cards, random = Math.random){
  const eligible = [...new Map(cards.filter(supportCompanyCardEligible).map(card=>[String(card.id), card])).values()];
  return [['Supporter', 10], ['Character', 5]].flatMap(([type, count])=>{
    const choices = eligible.filter(card=>type === 'Supporter' ? card.type === 'Supporter' : card.type !== 'Supporter').map(card=>String(card.id));
    for(let i=choices.length-1;i>0;i--){
      const j=Math.floor(random()*(i+1));
      [choices[i],choices[j]]=[choices[j],choices[i]];
    }
    return choices.slice(0,count);
  });
}
export function supportCompanyAvailability(uses, morale, moraleEnabled = true, callLimit = 1){
  const count = Number(uses) || 0;
  return {call:count < callLimit, desperate:count === callLimit && moraleEnabled && Number(morale) > 0,
    cost:supportCompanyCost(morale)};
}

export const SUPPORT_COMPANY_CATEGORIES = Object.freeze([
 ["power","Power","Recruit cards with immediate or conditional personal strength.","14 44 55 63 76 89 100 125 bh09 bh23"],
 ["growth","Growth","Build personal Fate over turns and repeated actions.","21 38 41 46 85 88 95 101 109"],
 ["bolster","Bolster","Give cards direct Fate bonuses.","05 22 40 51 73 83 87 90 112 131 bh12 bh13 bh17 bh24"],
 ["auras","Auras","Strengthen nearby cards and zones with ongoing bonuses.","01 11 19 23 25 44 59 77 106 136 bh07"],
 ["synergy","Synergy","Trigger team bonuses, align affiliations, and amplify gains.","15 57 66 120 130 bh02 bh08 bh11 bh15 bh19 bh25"],
 ["weaken","Weaken","Reduce enemy Fate and zone strength.","10 31 36 61 70 93 142 bh04 bh16"],
 ["lockdown","Lockdown","Restrict squares, deployment, and consolidation.","04 14 17 50 53 62 81 97 114"],
 ["sabotage","Sabotage","Remove cards, negate effects, and disrupt enemy decks.","14 16 18 30 45 67 102 118 121 129 134 137 138"],
 ["hand_disruption","Hand Disruption","Discard, steal, weaken, or restrict cards in the opponent’s hand.","52 61 70 72 126 140 bh03 bh18"],
 ["protect","Protect & Recover","Protect cards and effects, and restore Morale.","12 20 33 76 79 124 128 132 141 bh22"],
 ["draw","Draw","Draw cards to refill or replace your hand.","27 32 42 80 108"],
 ["search","Search","Find cards in your own deck.","06 08 13 29 48 60 68 84 90 91 94"],
 ["recycle","Recycle","Recover discarded resources.","08 29 48 58 69 96 122"],
 ["deploy","Deployment","Gain opening resources, free placements, extra sets, and tokens.","08 28 74 79 81 98 110 122 133 bh06 bh24"],
 ["reinforcement","Reinforcement","Gain consolidation resources, discounts, and tribute bonuses.","09 24 49 73 87 91 92 99 100 110 bh17"],
 ["position","Position & Terrain","Move cards and reshape the battlefield.","17 39 43 54 62 81 82 111 127"],
 ["morale","Morale Pressure","Deal or amplify Morale damage.","34 35 47 64 65 103"],
 ["intelligence","Intelligence","Reveal hands, inspect decks, and shape upcoming draws.","26 61 71 75 113 125"],
 ["subterfuge","Subterfuge","Conceal your plans, prepare traps, and predict enemy actions.","102 104 105 107 116 117 139 140 141 bh21"],
 ["adaptation","Adaptation","Copy effects, transform cards, and recruit flexible answers.","37 78 86 99 108 115 119 135 bh06 bh10 bh14 bh20"]
].map(([id,name,description,ids])=>Object.freeze({id,name,description,cardIds:Object.freeze(ids.split(' '))})));
export function supportCompanyOffers(cards, seed, player, category, callIndex=0){
 const group=SUPPORT_COMPANY_CATEGORIES.find(c=>c.id===category);
 if(!group)return [];
 const choices=[...new Set(cards.filter(supportCompanyCardEligible).filter(c=>group.cardIds.includes(String(c.id))).map(c=>String(c.id)))].sort();
 // Each call gets a fresh deterministic shuffle. The same set may recur by chance.
 let value=2166136261;
 for(const ch of `${seed}:${player}:${category}:${callIndex}`)value=Math.imul(value^ch.charCodeAt(0),16777619)>>>0;
 const random=()=>{value=(value+0x6D2B79F5)|0;let t=Math.imul(value^(value>>>15),1|value);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296;};
 for(let i=choices.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[choices[i],choices[j]]=[choices[j],choices[i]];}
 return choices.slice(0,3);
}
