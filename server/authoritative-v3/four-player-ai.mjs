import {quickDecision} from '../../shared/ai/policy.mjs';
import {zoneScore} from '../../shared/engine/scoring.mjs';
import {headmasterRecruitmentBudget,allowAlliedDesperateReinforcement} from '../../shared/ai/headmaster-recruitment.mjs';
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
const isCardAction=command=>['SET_CARD','SET_CARD_FROM_DECK','CONSOLIDATE_CARD','SET_ADAPTIVE_TOKEN'].includes(command.type);
// Legal templates carry UI metadata that the authoritative command schema rejects.
function dispatchAction(template){
 const {type,payload}=warfrontAiCommand(template);
 return {type,payload:payload||{}};
}
const commandKey=command=>JSON.stringify(dispatchAction(command));
export function createFourPlayerAiDriver({chooseCommand=chooseWarfrontCommand}={}){
 const plans=new Map();
 const lastAlliedSeat=new Map();
 return async actor=>{
  const state=actor.state;
  let seat,view,legal,plan,key;
  // A seat with no usable command must not starve another ready ally.
  // Prompt ownership still comes exclusively from readyFourPlayerAiSeats.
  const ready=readyFourPlayerAiSeats(state);
  if(!state.pendingPrompt && !state.pendingHandLimit && state.activePlayer===0){
    const last=lastAlliedSeat.get(state.matchId)??2;
    ready.sort((a,b)=>((a-last+2)%3)-((b-last+2)%3));
  }
  for(const candidate of ready){
    const candidateView=actor.snapshotForPlayer(candidate);
    const candidateKey=state.matchId+':'+candidate+':'+state.turn;
    let candidatePlan=plans.get(candidateKey);
    if(!candidatePlan){candidatePlan={sequence:[],actions:0,attempts:0,recruitments:0,declined:new Set()};plans.set(candidateKey,candidatePlan);}
    if(candidatePlan.revision!==state.revision){candidatePlan.revision=state.revision;candidatePlan.rejected=new Set();}
    const commands=candidateView.legalCommands.filter(c=>c.type!=='CONCEDE'
      && (candidate===3 || !commandTouchesProtectedCard(state,c))
      && !(c.type==='ACTIVATE_EFFECT' && candidatePlan.declined.has(c.payload?.sourceIid))
      && !candidatePlan.rejected.has(commandKey(c)));
    if(!commands.length)continue;
    seat=candidate;view=candidateView;key=candidateKey;plan=candidatePlan;legal=commands;break;
  }
  if(seat===undefined)return null;
  if(plans.size>128)for(const k of plans.keys())if(k!==key)plans.delete(k);
  if(seat===3 && plan.recruitments>=headmasterRecruitmentBudget({morale:state.moralePressure?.morale?.[1],handCount:view.state.players[1].hand.length})){legal=legal.filter(c=>c.type!=='SUPPORT_COMPANY');if(!legal.length)return null;plan.sequence=plan.sequence.filter(c=>c.type!=='SUPPORT_COMPANY');}
  const bound=cloneSerializable(state);bindSeat(bound,seat);
  const player=playerForSeat(bound,seat),side=seatSide(seat);
  if(seat<3 && legal.some(c=>c.type==='SUPPORT_COMPANY'&&c.payload?.ability==='desperate')){
    const allowed=allowAlliedDesperateReinforcement({turn:state.turn,handCount:player.hand.length,
      hasPlayableAction:legal.some(c=>isCardAction(c)||c.type==='ACTIVATE_EFFECT'),
      morale:state.moralePressure?.morale?.[0],maxMorale:state.moralePressure?.maxMoraleBySide?.[0]||200,
      losingZones:[0,1,2].filter(z=>zoneScore(bound,z,0)<zoneScore(bound,z,1)).length});
    if(!allowed)legal=legal.filter(c=>!(c.type==='SUPPORT_COMPANY'&&c.payload?.ability==='desperate'));
  }
  if(!legal.length)return null;
  // Forced responses and a lone end-turn command need no search worker.
  let choice=legal.length===1?legal[0]:plan.actions>=24?legal.find(c=>c.type==='END_TURN'):null;
  try{choice ||= await chooseCommand(legal,view.state,{playerId:player.id,playerIndex:side,canonicalState:bound,...warfrontAiProfile(player),...(seat===3&&state.campaign?.style?{style:state.campaign.style}:{}),decisionMs:2000,samples:1,nodeBudget:100,maxNodeBudget:100,width:4,planCache:plan});}catch(_){}
  const playable=legal.find(isCardAction);
  const recover=options=>{
    const plays=options.filter(isCardAction);
    return quickDecision(plays.length?plays:options,bound,side,state.campaign?.style||warfrontAiProfile(player).style);
  };
  // Search may return a cached move from before an ally changed the board.
  // Only dispatch a decision that is still in this seat's current legal list.
  if(choice && !legal.some(command=>commandKey(command)===commandKey(choice))){choice=null;plan.sequence=[];}
  choice=warfrontAiCommand(choice||recover(legal)||playable||legal.find(c=>c.type==='END_TURN')||legal[0]);
  if(actor.state.revision!==state.revision)return null;
  const attempt=++plan.attempts;
  const result=await actor.dispatch(player.id,{...dispatchAction(choice),matchId:state.matchId,expectedRevision:state.revision,commandId:'four-ai:'+state.revision+':'+seat+':'+attempt});
  // Do not reopen the same cancelled optional picker until the board changes.
  if(result.response.kind==='accepted'){
    if(choice.type==='ANSWER_PROMPT' && choice.payload?.cancel && state.pendingPrompt?.sourceIid){
      plan.declined.add(state.pendingPrompt.sourceIid);
      plan.sequence=[];
    }else if(isCardAction(choice)||choice.type==='MOVE_CARD'||choice.type==='DISCARD_CARD'){
      plan.declined.clear();
    }
  }
  plan.actions++;
  if(seat<3 && result.response.kind==='accepted')lastAlliedSeat.set(state.matchId,seat);
  if(lastAlliedSeat.size>128)lastAlliedSeat.delete(lastAlliedSeat.keys().next().value);
  if(result.response.kind==='accepted'&&choice.type==='SUPPORT_COMPANY')plan.recruitments++;
  if(result.response.kind==='rejected'){
    plan.rejected.add(commandKey(choice));
    plan.sequence=[];
    // A rejected search result is not a decision to pass. Try another legal
    // card action before surrendering the rest of this seat's turn.
    const alternatives=legal.filter(c=>!plan.rejected.has(commandKey(c)));
    const fallback=recover(alternatives)||alternatives.find(isCardAction)||alternatives.find(c=>c.type!=='END_TURN')||alternatives.find(c=>c.type==='END_TURN');
    if(fallback && actor.state.revision===state.revision){const retry=await actor.dispatch(player.id,{...dispatchAction(fallback),matchId:state.matchId,expectedRevision:state.revision,commandId:'four-ai-fallback:'+state.revision+':'+seat+':'+attempt});if(retry.response.kind==='rejected')plan.rejected.add(commandKey(fallback));if(retry.response.kind==='accepted'&&fallback.type==='SUPPORT_COMPANY')plan.recruitments++;return retry;}
  }
  return result;
 };
}
