import {supportCompanyOffers} from './support-company.mjs';

export function start(){
  return {turn:1,active:0,morale:[200,200],seconds:180,remaining:180,
    board:Array(36).fill(null),statuses:[],calls:[null,null],seed:String(Math.random()),finished:false};
}
export function totals(s,z){
  const scores=[0,0];
  for(const card of s.board.slice(z*12,z*12+12))if(card)scores[card.side]+=card.fate;
  return scores;
}
export function offers(s,pool,player,category){
  return supportCompanyOffers(pool,s.seed,player,category);
}
export function endTurn(s,player){
  if(s.finished||s.active!==player)return;
  for(const card of s.board){
    if(card?.tracker)card.tracker.elapsed++;
  }
  if(s.turn>=24){s.finished=true;return}
  s.active=1-player;
  s.turn++;
  s.remaining=s.seconds;
  s.statuses=s.statuses.filter(e=>!e.last||e.last>=s.turn);
}
