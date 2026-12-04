import {headmasterRecruitmentBudget} from '../../shared/ai/headmaster-recruitment.mjs';
import {commandTouchesProtectedCard} from '../../shared/engine/four-player.mjs';
import {chooseWarfrontCommand} from './warfront-ai-decision.mjs';
import {warfrontAiCommand,warfrontAiProfile} from './warfront-ai-profile.mjs';
import {cloneSerializable} from '../../shared/engine/serialization.mjs';
import {bindSeat,seatSide,playerForSeat} from '../../shared/engine/four-player-seats.mjs';
export function readyFourPlayerAiSeats(state){
 if(!state.fourPlayer || state.outcome)return [];
 if(state.phase==='coin'){const seat=state.coinFlip?.winner===1?3:state.fourPlayer.alliedCaptainSeat??0;return state.fourPlayer.seats[seat]?.kind==='ai'?[seat]:[];}
 const prompt=state.pendingPrompt||state.pendingHandLimit;
 return state.fourPlayer.seats.filter(seat=>seat.kind==='ai' && (prompt?
   (prompt.eligibleSeatIds||[prompt.seatId]).includes(seat.seatId):
   seat.side===state.activePlayer && (seat.side===1 || (!state.fourPlayer.ended[seat.seatId] && state.fourPlayer.seats.slice(0,3).filter(s=>s.kind==='human').every(s=>state.fourPlayer.ended[s.seatId]))))).map(s=>s.seatId);
}
export function createFourPlayerAiDriver(){
 const plans=new Map();
 return async actor=>{
  const state=actor.state,seat=readyFourPlayerAiSeats(state)[0];if(seat===undefined)return null;
  const view=actor.snapshotForPlayer(seat);let legal=view.legalCommands.filter(c=>c.type!=='CONCEDE' && (seat===3 || !commandTouchesProtectedCard(state,c)));if(!legal.length)return null;
  const key=state.matchId+':'+seat+':'+state.turn;
  let plan=plans.get(key);if(!plan){plan={sequence:[],actions:0,attempts:0,recruitments:0};plans.set(key,plan);}
  if(plans.size>128)for(const k of plans.keys())if(k!==key)plans.delete(k);
  if(seat===3 && plan.recruitments>=headmasterRecruitmentBudget({morale:state.moralePressure?.morale?.[1],handCount:view.state.players[1].hand.length})){legal=legal.filter(c=>c.type!=='SUPPORT_COMPANY');if(!legal.length)return null;plan.sequence=plan.sequence.filter(c=>c.type!=='SUPPORT_COMPANY');}
  const bound=cloneSerializable(state);bindSeat(bound,seat);
  const player=playerForSeat(bound,seat),side=seatSide(seat);
  let choice=plan.actions>=24?legal.find(c=>c.type==='END_TURN'):null;
  try{choice ||= await chooseWarfrontCommand(legal,view.state,{playerId:player.id,playerIndex:side,canonicalState:bound,...warfrontAiProfile(player),decisionMs:2000,samples:1,nodeBudget:100,maxNodeBudget:100,width:4,planCache:plan});}catch(_){}
  const playable=legal.find(c=>['SET_CARD','SET_CARD_FROM_DECK','CONSOLIDATE_CARD','SET_ADAPTIVE_TOKEN'].includes(c.type));
  choice=warfrontAiCommand(choice||playable||legal.find(c=>c.type==='END_TURN')||legal[0]);
  if(actor.state.revision!==state.revision)return null;
  const attempt=++plan.attempts;
  const result=await actor.dispatch(player.id,{...choice,matchId:state.matchId,expectedRevision:state.revision,commandId:'four-ai:'+state.revision+':'+seat+':'+attempt});
  plan.actions++;
  if(result.response.kind==='accepted'&&choice.type==='SUPPORT_COMPANY')plan.recruitments++;
  if(result.response.kind==='rejected'){
    plan.sequence=[];
    const fallback=legal.find(c=>c.type==='END_TURN'&&choice.type!=='END_TURN')||legal.find(c=>JSON.stringify(c)!==JSON.stringify(choice));
    if(fallback && actor.state.revision===state.revision){const retry=await actor.dispatch(player.id,{...fallback,matchId:state.matchId,expectedRevision:state.revision,commandId:'four-ai-fallback:'+state.revision+':'+seat+':'+attempt});if(retry.response.kind==='accepted'&&fallback.type==='SUPPORT_COMPANY')plan.recruitments++;return retry;}
  }
  return result;
 };
}
