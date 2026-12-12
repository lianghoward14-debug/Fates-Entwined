import {headmasterCallToArmsUses,supportCompanyAvailability, supportCompanyCardEligible, createSupportCompanyPool, SUPPORT_COMPANY_CATEGORIES, supportCompanyOffers} from '../support-company.mjs';
import {createRngState, nextUint32} from './rng.mjs';
import {applySpecialHandArrival} from './operations.mjs';
import {personalStatus} from './cards/yachimata.mjs';

export function supportCompanyPool(state){
  if(Array.isArray(state.supportCompanyPool)) return state.supportCompanyPool;
  // Stable fallback for snapshots created before pools were persisted.
  const rng=createRngState(`${state.rngState?.seed || state.matchId}:support-company`);
  return createSupportCompanyPool(state.cardCatalog || [], ()=>nextUint32(rng)/4294967296);
}

export function supportCompanyCommands(state, player){
  if(state.phase !== 'main' || state.outcome || state.pendingPrompt || state.pendingHandLimit
    || state.activePlayer !== player) return [];
  const available = supportCompanyAvailability(state.supportCompanyUses?.[player],
    state.moralePressure?.morale?.[player], state.gameSettings?.healthPressureSeals === true,state.fourPlayer&&player===1?headmasterCallToArmsUses(state.fourPlayer.seats):1);
  const ability = available.call ? 'call' : available.desperate ? 'desperate' : null;
  if(!ability) return [];
  const commands = SUPPORT_COMPANY_CATEGORIES.flatMap(category=>
    supportCompanyOffers(state.cardCatalog || [],ability==='desperate'?`${state.matchId}:desperate`:state.matchId,player,category.id,state.callToArmsOfferCounts?.[player]||0).map(cardId=>({
      type:'SUPPORT_COMPANY',payload:{ability,category:category.id,cardId}
    })));
  if(personalStatus(state,'DOCILE_TEMPERAMENT',player)){
    for(const category of SUPPORT_COMPANY_CATEGORIES){
      const first=commands.find(c=>c.payload.category===category.id);
      if(first)commands.push({type:'SUPPORT_COMPANY',payload:{...first.payload,reroll:true}});
    }
  }
  return commands;

}

export function resolveSupportCompany(ctx, player, payload){
  const {state} = ctx;
  if(!supportCompanyCommands(state, player).some(command=>
    command.payload.ability === payload.ability && command.payload.cardId === payload.cardId && command.payload.category === payload.category && !!command.payload.reroll===!!payload.reroll)){
    throw Object.assign(new Error('Support Company selection or use is unavailable'), {code:'SUPPORT_COMPANY_UNAVAILABLE'});
  }
  const docile=personalStatus(state,'DOCILE_TEMPERAMENT',player);
  if(docile)state.statuses=state.statuses.filter(s=>s!==docile);
  if(payload.reroll){
    state.callToArmsOfferCounts ||= [0,0];
    state.callToArmsOfferCounts[player]++;
    ctx.events.push({type:'CALL_TO_ARMS_REROLLED',playerIndex:player,seatId:state.fourPlayer?.boundSeats?.[player],category:payload.category});
    return;
  }
  const definition = state.cardCatalog.find(card=>String(card.id) === payload.cardId);
  const available = supportCompanyAvailability(state.supportCompanyUses?.[player], state.moralePressure?.morale?.[player]);
  const cost = payload.ability === 'desperate' ? available.cost : 0;
  if(cost){
    const before = state.moralePressure.morale[player];
    // This is a game-rule payment, not damage or a card-effect cost waiver.
    state.moralePressure.morale[player] -= cost;
    ctx.events.push({type:'MORALE_DAMAGED', playerIndex:player, amount:cost,
      before, after:state.moralePressure.morale[player], reason:'SUPPORT_COMPANY_COST'});
  }
  state.supportCompanyUses ||= [0, 0];
  state.supportCompanyUses[player] += 1;
  addSupportCompanyCard(ctx,player,payload.cardId,{ability:payload.ability,moraleCost:cost,category:payload.category});
}

export function addSupportCompanyCard(ctx, player, cardId, options = {}){
  const {state}=ctx;
  const definition=state.cardCatalog.find(card=>String(card.id)===cardId && supportCompanyCardEligible(card) && (options.category ? supportCompanyOffers(state.cardCatalog,options.ability==='desperate'?`${state.matchId}:desperate`:state.matchId,player,options.category,options.offerIndex??state.callToArmsOfferCounts?.[player]??0).includes(cardId) : supportCompanyPool(state).includes(cardId)));
  if(!definition)throw Object.assign(new Error('Invalid Support Company card'),{code:'SUPPORT_COMPANY_UNAVAILABLE'});
  state.instanceCounter += 1;
  const fate = Number(definition.fate) || 0;
  const card = {iid:`${state.matchId}:p${player}:c${state.instanceCounter}`,
    id:definition.id, name:definition.name, ability:definition.ability, effect:definition.effect,
    type:definition.type, affiliation:definition.affiliation, rarity:definition.rarity,
    baseFate:fate, currentFate:fate, cost:definition.cost, owner:player, controller:player,
    faceDown:false, statuses:[], counters:{supportCompanyCreated:true}};
  if(state.fourPlayer) card.seatId=state.fourPlayer.boundSeats[player];
  state.players[player].hand.push(card);
  applySpecialHandArrival(ctx, player, card);
  // Never put the selection, IID, type, or art in the public event.
  ctx.events.push({type:'SUPPORT_COMPANY_USED', playerIndex:player, ability:options.ability || 'call', moraleCost:options.moraleCost || 0, ...(options.category ? {category:options.category} : {}), ...(options.sourceIid ? {sourceIid:options.sourceIid} : {})});
  ctx.events.push({type:'SUPPORT_COMPANY_CARD_ADDED', playerIndex:player, cardId:card.id,
    cardIid:card.iid, privateTo:[player]});
}
