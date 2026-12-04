import {commandTouchesProtectedCard} from '../../shared/engine/four-player.mjs';
import {chooseWarfrontCommand} from './warfront-ai-decision.mjs';
import {warfrontAiCommand,warfrontAiProfile} from './warfront-ai-profile.mjs';
import {cloneSerializable} from '../../shared/engine/serialization.mjs';
import {bindSeat,seatSide,playerForSeat} from '../../shared/engine/four-player-seats.mjs';
export function readyFourPlayerAiSeats(state){
 if(!state.fourPlayer || state.outcome)return [];
 const prompt=state.pendingPrompt||state.pendingHandLimit;
 return state.fourPlayer.seats.filter(seat=>seat.kind==='ai' && (prompt?
   (prompt.eligibleSeatIds||[prompt.seatId]).includes(seat.seatId):
   seat.side===state.activePlayer && (seat.side===1 || (!state.fourPlayer.ended[seat.seatId] && state.fourPlayer.seats.slice(0,3).filter(s=>s.kind==='human').every(s=>state.fourPlayer.ended[s.seatId]))))).map(s=>s.seatId);
}
export function createFourPlayerAiDriver(){
 const plans=new Map();
 return async actor=>{
  const state=actor.state,seat=readyFourPlayerAiSeats(state)[0];if(seat===undefined)return null;
  const view=actor.snapshotForPlayer(seat),legal=view.legalCommands.filter(c=>c.type!=='CONCEDE' && (seat===3 || !commandTouchesProtectedCard(state,c)));if(!legal.length)return null;
  const key=state.matchId+':'+seat+':'+state.turn;
  let plan=plans.get(key);if(!plan){plan={sequence:[],actions:0};plans.set(key,plan);}
  if(plans.size>128)for(const k of plans.keys())if(k!==key)plans.delete(k);
  const bound=cloneSerializable(state);bindSeat(bound,seat);
  const player=playerForSeat(bound,seat),side=seatSide(seat);
  let choice=plan.actions>=24?legal.find(c=>c.type==='END_TURN'):null;
  try{choice ||= await chooseWarfrontCommand(legal,view.state,{playerId:player.id,playerIndex:side,canonicalState:bound,...warfrontAiProfile(player),decisionMs:750,samples:1,nodeBudget:100,maxNodeBudget:100,width:4,planCache:plan});}catch(_){}
  choice=warfrontAiCommand(choice||legal.find(c=>c.type==='END_TURN')||legal[0]);
  if(actor.state.revision!==state.revision)return null;
  const result=await actor.dispatch(player.id,{...choice,matchId:state.matchId,expectedRevision:state.revision,commandId:'four-ai:'+state.revision+':'+seat});
  plan.actions++;
  if(result.response.kind==='rejected'){
    plan.sequence=[];
    const fallback=legal.find(c=>c.type==='END_TURN'&&choice.type!=='END_TURN')||legal.find(c=>JSON.stringify(c)!==JSON.stringify(choice));
    if(fallback && actor.state.revision===state.revision)return actor.dispatch(player.id,{...fallback,matchId:state.matchId,expectedRevision:state.revision,commandId:'four-ai-fallback:'+state.revision+':'+seat});
  }
  return result;
 };
}
