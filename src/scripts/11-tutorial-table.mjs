// A private, repeatable five-turn exercise. Only the opponent and starting deal
// are scripted. The regular reducer owns costs, legal moves, prompts and scores.
import {createInitialState,reduceCommand,zoneScore,calculateMoraleOutcome,effectiveFate,effectiveReinforcement} from '../../shared/engine/index.mjs';
import {supportCompanyCommands} from '../../shared/engine/support-company.mjs';
import {SUPPORT_COMPANY_CATEGORIES} from '../../shared/support-company.mjs';

const deal = [
  ['60','11','20','47','23','27','09','59','73','40','14'],
  ['09','09','73','73','124','27','40','14','11','59','05']
];
export function practiceTable(cards){
  // Keep the practice offers repeatable even as the full card catalog grows.
  const pool=new Set([...deal.flat(),'12','24']);
  const definitions=cards.filter(c=>pool.has(c.id));
  const state=createInitialState({
    matchId:'first-steps',seed:'zion-practice',landscapeId:'igb4',handSize:0,
    players:deal.map((deckIds,i)=>({id:'practice-'+i,name:i?'Rival':'You',deckIds})),
    gameSettings:{healthPressureSeals:true,zoneControlRework:true,expandedContestedRow:true,zoneLayout444:true},
    cardDefinitions:definitions
  });
  for(const [i,p] of state.players.entries()){
    const available=[...p.deck];
    p.deck=deal[i].map(id=>available.splice(available.findIndex(c=>c.id===id),1)[0]);
    p.hand=p.deck.splice(0,6);
  }
  return state;
}
export function play(state,type,payload={}){
  const result=reduceCommand(state,{type,payload,matchId:state.matchId,commandId:'lesson-'+state.revision,expectedRevision:state.revision},{playerIndex:state.activePlayer});
  if(!result.ok)throw Error(result.rejection.reason);
  return result.state;
}
export function place(state,id,z,r,c,tributeIids){
  const card=state.players[state.activePlayer].hand.find(x=>x.id===id);
  if(!card)throw Error('That card is not in hand.');
  const payload={cardIid:card.iid,destination:{z,r,c}};
  if(card.type==='Supporter')return play(state,'SET_CARD',payload);
  return play(state,'CONSOLIDATE_CARD',{...payload,tributeIids:tributeIids??[state.board[z][r][c].iid]});
}
export function reinforcement(state,card){
  return effectiveReinforcement(state,{card},0);
}
export const categories=SUPPORT_COMPANY_CATEGORIES.filter(group=>['bolster','protect','reinforcement'].includes(group.id));
export function offers(state){
  return supportCompanyCommands(state,0).map(command=>command.payload)
    .filter(p=>p.ability==='call' && p.category==='bolster');
}
export function choose(state,card){
  return play(state,'ANSWER_PROMPT',{promptId:state.pendingPrompt.promptId,selectedIid:card.iid});
}
export function rival(state,onMove){
  let next=play(state,'END_TURN');
  const moves=next.turn===2 ? [['09',0,0,1],['09',1,0,1]] : [['124',0,0,1],['73',2,0,1],['73',2,0,2]];
  for(const move of moves){
    onMove?.(next);
    next=place(next,...move);
  }
  return next;
}
export function shield(state){
  return play(state,'ACTIVATE_EFFECT',{sourceIid:state.board.flat(2).find(c=>c?.id==='20').iid,userActivated:true});
}
export {zoneScore,calculateMoraleOutcome,effectiveFate};
