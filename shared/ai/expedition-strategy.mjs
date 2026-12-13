import {expeditionPlan} from './expedition-decks.mjs';
import {boardEntries,controllerOf} from '../engine/selectors.mjs';
export {expeditionPlan};

// Evaluate legal placements only. Both engines supply the actual cards leaving play.
export function createExpeditionPrior(state,player,deckId){
  const plan=expeditionPlan(deckId);
  if(!plan)return null;
  const {lead,open,follow,keep,pattern}=plan;
  const entries=boardEntries(state), me=state.players[player], foe=state.players[1-player];
  const ours=e=>controllerOf(e.card)===player;
  const friendly=entries.filter(ours);
  const hand=me.hand||[], turn=state.turn||1;
  const available=hand.find(c=>c.id===lead);
  const support=c=>c.type==='Supporter';
  const power=c=>Number(c.currentFate??c.fate)||0;
  const strength=entries.reduce((n,e)=>n+(ours(e)?1:-1)*power(e.card),0);
  const reinforcement=c=>c.id==='09'?2:support(c)&&c.id!=='76'?1:0;
  const stock=friendly.reduce((n,e)=>n+reinforcement(e.card),0);
  return (card,pos={},paid=[])=>{
    if(!card)return 0;
    const {id}=card,{z,r,c}=pos;
    const allies=friendly.filter(e=>!paid.includes(e.card));
    const here=allies.filter(e=>e.z===z);
    const enemies=entries.filter(e=>e.z===z&&!ours(e));
    const near=e=>Math.max(Math.abs(e.r-r),Math.abs(e.c-c))===1;
    const has=(key,list=allies)=>list.some(e=>e.card.id===key);
    const ready=has(lead), local=has(lead,here), main=id===lead;
    const early=!ready&&turn<=12;
    let score=main?(ready&&!support(card)?-7:20):0;
    if(open.includes(id))score+=early?14:3;
    if(follow.includes(id))score+=ready?15:available?-6:2;
    if(local&&follow.includes(id))score+=6;
    if(!ready&&available&&!main&&stock<Number(available.cost)+paid.reduce((n,t)=>n+reinforcement(t),0)){
      score+=support(card)?reinforcement(card)*6:-18;
    }
    for(const t of paid){
      if(keep.includes(t.id))score-=has(t.id)?13:32;
      else if(t.id==='73')score+=10;
      else if(t.id==='09'||t.effectUsedInitial)score+=3;
    }
    if(id==='03')score+=Math.min(24,Math.max(0,...here.map(e=>power(e.card))))+(local?12:-10);
    // A recruited Sofia replaces the entire strategy with the opponent's deck.
    if(id==='108' && me.deck?.length>6 && hand.length>1)score-=100;
    if(id==='31'&&!enemies.length)score-=65;
    if(id==='37'&&!has('59')&&!has('93'))score-=15;
    if(support(card)&&here.some(e=>near(e)&&e.card.id==='24'))score+=8;
    if(id==='24')score+=6*here.filter(e=>near(e)&&support(e.card)).length;
    switch(pattern){
      case 'stack': score+=lead==='63'?here.filter(e=>e.card.id==='63').length*10:main&&turn<14?12:-here.length;break;
      case 'raid': if(main)score+=foe.hand?.length?8:-35;break;
      case 'attack': score+=enemies.length*5;break;
      case 'spread': score-=here.length*2;if(id==='65'&&turn<12)score+=12;if(id==='47'&&(foe.morale??state.moralePressure?.morale?.[1-player])<=10)score+=80;break;
      case 'tribute': if(main&&paid.some(t=>t.id==='73'))score+=12;break;
      case 'crowd': score+=here.filter(e=>support(e.card)).length*3+(has('11',here)||has('59',here)?10:0);break;
      case 'feed': if(id==='28'&&has('38'))score+=16;if(id==='103'&&!has('38'))score-=22;break;
      case 'grave': if(main)score+=Math.min(18,((me.discard||[]).length+paid.length-5)*5);break;
      case 'heal': if(['33','132'].includes(id)&&lead==='101')score+=local?15:-12;else if(r===(player?0:2))score+=7;break;
      case 'build': if(r===(player?0:2))score+=9;if(local)score+=7;break;
      case 'suppress': if(id==='18')score+=ready?12:-14;break;
      case 'chain': if(!support(card)&&!main&&!ready&&available)score-=16;break;
      case 'grow': if(main&&turn<12)score+=14;break;
      case 'weaken': if(main&&turn<6)score-=18;else if(!main)score+=enemies.length*4;break;
      case 'court': score+=here.filter(e=>!support(e.card)).length*6+(has('15',here)||has('23',here)?10:0);if(id==='15'&&!has(id))score+=35;break;
      case 'draw': if(lead==='bh02')score+=here.length*3;if(ready&&['32','27'].includes(id))score+=10;break;
      case 'adjacent': score+=here.filter(e=>near(e)&&(lead!=='bh07'||(main?e.card.type==='Dauntless':e.card.id===lead))).length*10;break;
      case 'block': score+=enemies.filter(near).length*7+(r===1?6:0);break;
      case 'late': if(main)score+=turn<14?-32:20;break;
      case 'charge': if(id==='47'&&ready)score+=13;break;
      case 'front': score+=enemies.length<3?enemies.length*5:-5;break;
      case 'sparse': if(main||local)score+=here.length===2?14:-4*(here.length+enemies.length);break;
      case 'steal': if(main)score+=Math.min(24,Math.max(0,...enemies.map(e=>power(e.card))));break;
      case 'boost':
        if(lead==='bh19'&&main){
          // Abed lasts one turn. Hold until a permanent gain can follow.
          const payoff=hand.some(t=>['05','03','22'].includes(t.id));
          score+=payoff?20:-40;
        }
        if(ready&&['05','22','03'].includes(id))score+=12;break;
      case 'contested': if(main)score+=enemies.some(e=>e.r===1)?20:-32;break;
      case 'guard': score+=here.filter(e=>keep.includes(e.card.id)).length*6;break;
      case 'lead': if(main)score+=strength>0?16:-21;break;
      case 'snow': {
        const snow=state.landscapeId==='igb15';
        if(id==='82')score+=snow?-100:45;
        if(main&&!snow&&hand.some(t=>t.id==='82'))score-=40;
        break;
      }
    }
    return score;
  };
}
