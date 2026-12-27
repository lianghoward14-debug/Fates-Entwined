import {publicRevisionPlans} from './public-revision-plans.mjs';
import {leaguePlans} from './league-plans.mjs';
import {controllerOf,rowOwner} from '../engine/selectors.mjs';
import {isEffectSourceSuppressed} from '../engine/modifiers.mjs';

// Identify a preset from its original composition, independent of shuffle and deck name.
const plans=new Map([
  ["06,07,09,11,13,16,18,27,28,60,61,68,74,98",["marble_siege","11","13","06","68","18"]],
  ["06,07,09,10,12,16,27,28,31,39,50,60,74,98",["quiet_occupation","10","39","06","31","50"]],
  ["06,07,09,124,27,28,32,40,60,68,73,74,98,bh02",["sun_dial","bh02","40","27","32","73"]],
  ["05,06,07,09,22,27,28,35,60,64,67,73,74,98,bh19",["double_exposure","35","bh19","22","05","64"]],
  ["05,06,07,09,11,110,22,27,28,35,60,68,73,74,98",["ballast","110","11","35","68","73"]],
  ["06,07,09,12,13,18,27,28,60,67,68,74,79,98,bh08",["silent_majority","bh08","67","06","18","79"]],
  ["06,07,08,09,121,27,28,32,35,47,60,64,73,74,98",["glass_cannonade","121","08","06","47","64"]],
  ["05,06,07,09,22,27,28,32,40,60,73,74,98,bh15",["high_water_mark","bh15","40","22","73","05"]],
  ["06,07,09,124,13,18,27,28,60,61,68,73,74,98,bh07",["long_division","bh07","124","61","68","73"]],
  ["07,09,15,18,19,27,28,29,44,60,68,74,98,bh12",["three_lanterns","15","19","bh12","68","44"]],
  ["06,07,09,110,13,138,27,28,50,60,73,74,97,98",["night_ferry","138","110","06","97","73"]],
  ["05,06,07,09,126,18,27,28,35,60,61,74,97,98",["cut_supply","61","126","06","97","18"]],
  ["05,06,07,09,12,141,22,27,28,35,60,73,74,98",["ember_guard","35","12","22","73","05"]],
  ["05,06,07,08,09,22,27,28,46,60,73,74,98,bh20,bh25",["overtime","46","08","22","bh25","73"]],
  ["07,08,09,122,124,126,27,28,32,42,60,73,74,98",["second_wind","122","124","126","42","73"]],
  ["06,07,09,11,120,124,13,134,18,28,60,68,74,98",["signal_flags","134","124","11","120","68"]],
  ["06,07,09,10,13,16,27,28,30,31,39,60,74,97,98",["open_season","30","39","10","16","31"]],
  ["05,06,07,09,124,141,22,27,28,60,73,74,98,bh22",["sanctuary","bh22","124","22","73","05"]],
  ["07,09,10,11,13,15,18,27,28,32,60,68,74,98",["afterimage","15","10","11","68","18"]],
  ["05,06,07,09,12,124,18,27,28,60,73,74,98,bh17",["first_battalion","bh17","124","06","73","05"]],
]);
export function formationPlan(player) {
  return plans.get([...new Set((player.originalDeck||[]).map(c=>c.id))].sort().join(','));
}

export function createFormationPrior(state,player,entries,cards,source,margins,afterTributes){
  const p=state.players[player];
  const signature=(p.originalDeck||[]).map(c=>c.id).sort().join(',');
  const revision=publicRevisionPlans.get(signature);
  const variant=revision||leaguePlans.get(signature);
  const plan=variant||formationPlan(p);
  if(!plan)return ()=>0;
  const [strategy,lead,partner,setup,first,second]=plan;
  const active=entries.filter(e=>!e.card.faceDown);
  const own=active.filter(e=>controllerOf(e.card)===player&&!isEffectSourceSuppressed(state,e));
  const foes=active.filter(e=>controllerOf(e.card)!==player);
  const held=id=>p.hand.some(c=>c.id===id);
  const live=id=>own.some(e=>e.card.id===id);
  const need=!held(lead)&&!live(lead);
  const expensive=p.hand.some(c=>c.cost>=3)&&!held('09');
  const turns=state.maxTurns-state.turn;
  const buffed=state.statuses?.some(s=>s.type==='PERMANENT_FATE_GAIN_POTENCY'&&s.playerIndex===player&&s.remainingOwnerTurns>0);
  // Only use our hand, public positions and the opponent's hand size.
  const foeHand=state.players[1-player].hand.length;
  const early=turns>=3;
  const needsFuel=variant && p.hand.some(c=>c.type!=='Supporter' && c.cost>=2) &&
    !live('09');
  const rank=id=>id===lead&&need?12:id==='09'&&expensive?9:held(id)?0:id===partner?7:id===setup?6:id===first?6:id===second?5:0;
  return (cmd,card)=>{
    const q=cmd.payload||{};
    if(cmd.type==='ANSWER_PROMPT'){
      const picks=(q.selectedIids||[q.selectedIid||q.targetIid]).map(i=>cards.get(i)).filter(Boolean);
      if(variant && ['06','13','60','68'].includes(source?.id)){
        return picks.reduce((v,c)=>{
          if(c.id===source.id || c.id==='28')return v-8;
          if(c.id==='74' && p.hand.length>=3 && !held('74'))return v+13;
          if(c.id==='09' && needsFuel && !held('09'))return v+11;
          if(c.id==='16' && !held('16') && foes.some(e=>e.card.type==='Supporter'))return v+9;
          if(c.id==='73' && held(lead) && !held('73'))return v+8;
          return v+rank(c.id);
        },0);
      }
      if(source?.id==='126'&&strategy==='second_wind')return picks.reduce((v,c)=>v+(c.id==='124'?12:c.id==='122'?-10:0),0);
      if(source?.id==='122')return picks.some(c=>c.id==='124')?16:0;
      if(['05','12','22'].includes(source?.id)&&lead==='35')return picks.some(c=>c.id==='35')?14:0;
      if(['06','07','08','13','29','60','68'].includes(source?.id))
        return picks.reduce((v,c)=>v+(c.id===source.id?-8:c.id==='74'&&!held('74')&&p.hand.length>=4?8:rank(c.id)),0);
      return 0;
    }
    if(!card||!q.destination||!['SET_CARD','SET_CARD_FROM_DECK','CONSOLIDATE_CARD'].includes(cmd.type))return 0;
    const {id}=card,d=q.destination,z=d.z;
    const here=own.filter(e=>e.z===z&&!q.tributeIids?.includes(e.card.iid));
    const has=x=>here.some(e=>e.card.id===x);
    const enemies=foes.filter(e=>e.z===z);
    const count=type=>here.filter(e=>e.card.type===type).length;
    const adjacent=e=>Math.abs(e.r-d.r)+Math.abs(e.c-d.c)===1;
    let score=0;
    if(id==='07'&&cmd.type==='SET_CARD_FROM_DECK'&&p.hand.length<=7)score+=10;
    if(id==='06'&&need)score+=5;
    if(id==='27')score+=p.hand.length<5?6:p.hand.length>7?-6:0;
    if(id==='09'&&expensive)score+=4;
    if(id==='73'&&held(lead))score+=4;
    if(id===lead&&!live(lead)&&turns>=4)score+=4;
    if(id==='11')score+=count('Supporter')*3;
    if(card.type==='Supporter'&&has('11'))score+=4;
    if(id==='10')score+=3*enemies.length;
    if(id==='15'||id==='19')score+=3*count('Coordinator');
    if(id==='35'&&turns>=3)score+=5;
    if(id==='05'&&has('35'))score+=8;
    if(id==='64')score+=live('35')||live('121')?7:-5;
    if(id==='22')score+=Math.min(2,here.length)*3;
    for(const iid of q.tributeIids||[]){
      const tribute=cards.get(iid);
      if(tribute?.id==='73'&&[lead,partner].includes(id))score+=4;
      if(tribute?.id==='09'&&card.cost===1&&expensive)score-=5;
      if(tribute?.currentFate>=5)score-=3;
    }
    if(variant){
      if(revision){
        if(id==='28' && cmd.type==='SET_CARD_FROM_DECK')score+=6;
        if(id==='09' && needsFuel)score+=6;
        if(id==='27' && p.hand.length<=4 && p.deck.length>=3)score+=7;
        if(id==='124' && margins[z]<=0 && margins[z]>-12)score+=5;
        if(id==='11')score+=count('Supporter')*2;
        if(id==='114' && !live('114') && early)score+=6;
        if(id==='16' && !enemies.some(e=>e.card.type==='Supporter'))score-=6;
        if(id==='73' && held(lead))score+=4;
      }
      // Spend free placements before paid sets and avoid consuming live engines.
      if(id==='28' && cmd.type==='SET_CARD_FROM_DECK')score+=8;
      if(id==='09' && needsFuel)score+=4;
      if(id==='73' && p.hand.some(c=>c.type!=='Supporter' && c.cost>0))score+=4;
      for(const iid of q.tributeIids||[]){
        const t=cards.get(iid);
        if(t?.id==='73')score+=5;
        if(t?.id==='114' && early && !t.faceDown)score-=5;
        if(t?.id==='59' && !t.faceDown)score-=Math.min(5,count('Supporter')*2);
      }
      if(id==='114')score+=early?(live(id)?-3:6):-5;
      if(id==='61')score+=foeHand===0?-10:held('126')?4:0;
      if(id==='22' && !here.length)score-=6;
      if(id==='35' && early && !live(id))score+=5;
      if(id==='31' && !enemies.length)score-=10;
      if(id==='18' && turns<1)score-=5;
      // Evaluate the resulting front, including lost auras in other zones.
      if(turns<=10){
        const remaining=q.tributeIids?.length && afterTributes ? afterTributes(q.tributeIids) : margins;
        let gain=Number(card.currentFate??card.baseFate??card.fate??0);
        if(id==='10')gain+=3*enemies.length;
        if(id==='11')gain+=3*count('Supporter');
        if(id==='59')gain+=count('Supporter');
        if(id==='31' && enemies.length)gain+=4;
        if(id==='22')gain+=4*Math.min(2,here.length);
        if(card.type==='Supporter' && has('11'))gain+=3;
        if(q.tributeIids?.some(i=>cards.get(i)?.id==='73'))gain+=4;
        const change=margins.reduce((sum,m,i)=>sum+Math.sign(remaining[i]+(i===z?gain:0))-Math.sign(m),0);
        score+=change*(turns<=3?7:3);
        if((remaining[z]>6 || remaining[z]+gain<0) &&
          remaining.some(m=>m<=0 && m+gain>0))score-=turns<=3?7:3;
      }
      if(id==='16') score+=enemies.some(e=>e.card.type==='Supporter')?6:-7;
      if(id==='18') score+=foes.filter(e=>e.card.type==='Supporter').length>=3?5:-2;
      if(id==='126') score+=Math.min(2,state.players[1-player].hand.length)*4-4;
      if(id==='137') score+=turns>=2 && state.players[1-player].hand.length<4?7:-2;
      if(id==='124' && margins[z]<0 && margins[z]>=-12) score+=5;
      if(id==='31') score+=enemies.length && margins[z]>=-4 && margins[z]<=0?7:0;
      if(id==='59') score+=count('Supporter')*2;
      if(id==='32' && p.hand.length<4 && p.deck.length) score+=3;
      if(id==='47' && turns<=2) score+=6;
      if(id==='73' && has('11') && held(lead))score-=3;
    }
    switch(strategy){
      case 'marble_siege':
        if(id==='16'&&enemies.some(e=>e.card.type==='Supporter'))score+=6;
        if(id==='13'&&held('11'))score+=4;
        break;
      case 'quiet_occupation':
        if(id==='39'&&has('10')&&enemies.length)score+=5;
        if(id==='31'&&enemies.length&&Math.abs(margins[z])<=5)score+=6;
        break;
      case 'sun_dial':
        if(id==='bh02')score+=here.length*2+(live('bh02')?-2:6);
        if(has('bh02')&&turns>=4)score+=3;
        if(['27','32','42'].includes(id))score+=live('bh02')?6:held('bh02')?-5:0;
        break;
      case 'double_exposure':
        if(id==='bh19')score+=buffed?-12:held('05')||held('22')?8:-5;
        if(['22','05'].includes(id)&&buffed)score+=7;
        break;
      case 'ballast':
        if(id==='110')score+=live(id)||turns<4?-4:6;
        if(id==='11'&&has('110'))score+=4;
        if(id==='35'&&live('110'))score+=5;
        break;
      case 'silent_majority':
        if(id==='bh08')score+=here.length*2;
        if(['67','18'].includes(id))score+=live('bh08')?6:held('bh08')?-4:0;
        break;
      case 'glass_cannonade':
        if(id==='47')score+=live('121')?9:held('121')&&turns>2?-7:0;
        if(id==='08'&&!live('121'))score+=6;
        if(id==='35'&&live('121'))score+=7;
        break;
      case 'high_water_mark':
        if(id==='bh15'&&(held('22')||held('05')))score+=6;
        if(['40','22','05'].includes(id)&&live('bh15'))score+=5;
        break;
      case 'long_division':
        if(id==='bh07')score+=here.filter(e=>e.card.type==='Dauntless'&&adjacent(e)).length*8;
        if(card.type==='Dauntless'&&here.some(e=>e.card.id==='bh07'&&adjacent(e)))score+=8;
        break;
      case 'three_lanterns':
        if(card.type==='Coordinator'&&(has('15')||has('19')))score+=6;
        if(id==='44')score+=here.filter(adjacent).length*3;
        break;
      case 'night_ferry':
        if(has('138')&&cmd.type==='CONSOLIDATE_CARD'&&turns>0)score+=9;
        if(id==='110'&&!live(id)&&turns>=4)score+=5;
        break;
      case 'cut_supply':
        if(id==='61'&&held('126'))score+=7;
        if(id==='35'&&turns>=4)score+=6;
        if(id==='126'&&state.players[1-player].hand.length<2)score-=6;
        break;
      case 'ember_guard':
        if(id==='12')score+=has('35')?10:held('35')?-5:0;
        if(id==='22'&&has('35'))score+=7;
        break;
      case 'overtime':
        if(id==='46')score+=turns>=6?8:-7;
        if(id==='bh20')score+=live('46')&&turns<=6?6:-5;
        if(id==='bh25')score+=state.turn>=18&&live('46')?8:-3;
        break;
      case 'second_wind':
        if(id==='122')score+=p.discard.some(c=>c.id==='124')?10:!p.discard.length?-15:0;
        if(id==='126'&&held('122'))score+=7;
        break;
      case 'signal_flags':
        if(id==='120')score+=live('134')?7:-5;
        if(['Coordinator','Dauntless'].includes(card.type)&&live('134'))score+=5;
        break;
      case 'open_season':
        if(id==='30')score+=enemies.some(e=>e.r===1)?12:-14;
        if(id==='39'&&held('30')&&enemies.length)score+=6;
        break;
      case 'sanctuary':
        if(id==='124'&&rowOwner(state,z,d.r)===player)score+=6;
        if(id==='bh22')score+=own.some(e=>e.card.id==='124'&&rowOwner(state,e.z,e.r)===player)?9:-4;
        break;
      case 'afterimage':
        if(card.type==='Coordinator'&&has('15'))score+=here.length*2;
        if(id==='11'&&has('10'))score+=4;
        break;
      case 'first_battalion':
        if(id==='bh17')score+=margins.reduce((a,b)=>a+b,0)>0?7:-3;
        if(id==='124'&&turns>2)score+=5;
        break;
    }
    return Math.max(-18,Math.min(18,score));
  };
}
