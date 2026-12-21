// Sorted original card identities -> lead, partner, setup, two Supporter priorities.
// Resolve once per position. Draw order and the opposing deck are irrelevant.
const plans=new Map([
  ["03,05,06,09,27,28,29,34,35,60,63,64,73,74,98",["35","34","29","63","05"]],
  ["06,07,09,110,138,18,27,28,32,48,60,73,74,97",["138","110","06","73","09"]],
  ["06,07,08,09,120,121,18,27,28,32,35,47,60,64,73,74,98",["121","35","08","47","73"]],
  ["06,08,09,122,123,124,126,28,32,42,60,69,73,74",["122","126","124","42","69"]],
  ["05,07,09,130,15,18,19,24,28,29,60,63,68,74,98",["130","15","19","68","28"]],
  ["08,09,126,13,137,18,27,28,32,56,60,69,71,74,97",["137","126","27","71","97"]],
  ["02,08,09,12,124,136,18,28,32,33,50,60,73,74,98",["136","124","08","50","09"]],
  ["06,09,123,124,127,141,18,27,28,32,50,60,74,97",["127","06","27","97","09"]],
  ["03,08,09,125,131,18,24,27,28,32,60,73,74,75,98",["125","08","131","09","75"]],
  ["06,07,09,109,120,134,18,23,28,32,60,68,74,79",["134","109","23","120","68"]],
  ["05,06,09,106,141,27,28,33,46,56,60,68,74,bh25",["46","106","06","68","33"]],
  ["05,06,07,08,09,110,124,18,27,28,32,38,60,73,74,97,98",["38","110","08","73","05"]],
  ["01,05,07,09,15,18,19,24,27,28,29,44,60,68,74,98",["01","19","15","24","68"]],
  ["06,07,09,13,16,18,27,28,30,31,39,50,60,74",["30","39","06","16","50"]],
  ["03,05,09,27,28,32,40,46,48,60,73,74,75,98,bh25",["40","46","27","75","32"]],
  ["06,09,120,18,27,28,32,40,48,60,74,86,98,bh01",["86","48","06","120","74"]],
  ["05,07,09,15,18,28,29,34,35,47,60,64,68,74",["34","35","15","64","47"]],
  ["06,08,09,123,124,128,141,18,23,27,28,32,60,73,74,98",["124","128","23","141","73"]],
  ["06,07,09,109,16,18,27,28,30,36,50,60,73,74,97,98",["109","30","27","97","16"]],
  ["05,06,09,15,18,19,24,28,32,57,60,68,74,bh05",["57","19","15","68","24"]],
]);

export function reinforcementPlan(player){
  if(!player.originalDeck?.length)return null;
  return plans.get([...new Set(player.originalDeck.map(c=>c.id))].sort().join(',')) || null;
}

export function createReinforcementPrior(state,player,own,cards,source){
  const p=state.players[player],plan=reinforcementPlan(p);
  if(!plan)return ()=>0;
  const [lead,partner,setup,first,second]=plan;
  const held=new Set(p.hand.map(c=>c.id));
  const live=own.filter(e=>!e.card.faceDown && !e.card.statuses?.includes('EFFECTS_SUPPRESSED'));
  const has=id=>live.some(e=>e.card.id===id);
  const remaining=state.maxTurns-state.turn;
  const ready=has(lead);
  const tuned=['121','38','01','124','109'].includes(lead);
  const slots=lead==='109' ? [0,1,2].map(z=>
    (state.board?.[z]||[]).reduce((n,row,r)=>n+(r===1||r===player*2?row.filter(c=>!c).length:0),0)) : [];
  const adjacent=(e,d)=>e.z===d.z && Math.abs(e.c-d.c)+Math.abs(e.r-d.r)===1;
  const priority=id=>id===lead&&!ready?9:id===partner?6:id===setup?4:id===first?6:id===second?4:0;
  const fuel=p.hand.some(c=>c.type!=='Supporter' && c.cost>=3) && !held.has('09');
  return (command,card)=>{
    const q=command.payload||{};
    if(command.type==='ANSWER_PROMPT'){
      const picks=(q.selectedIids||[q.selectedIid||q.targetIid]).map(i=>cards.get(i)).filter(Boolean);
      if(lead==='38' && source?.id==='08' && picks.some(c=>c.id==='124') && (!has('124')||ready))return 20;
      if(tuned && source?.id==='38')return picks.reduce((score,c)=>
        score+(['09','73'].includes(c.id)?-10:8-3*Number(c.currentFate??c.fate??0)),0);
      if(tuned && ['06','60','29','68'].includes(source?.id) && picks.length){
        const id=picks[0].id;
        if(source.id==='06' && !ready && !held.has(lead) && id===lead)return 18;
        if(source.id==='60' && id==='74' && p.hand.filter(c=>c.type==='Supporter').length>=2)return 12;
        if(source.id==='60' && id==='73' && held.has(lead) && !held.has('73'))return 11;
        if(lead==='01' && id==='15' && !has('15')&&!held.has('15'))return 14;
      }
      if(source?.id==='126' && lead==='122')
        return picks.reduce((n,c)=>n+(c.id==='124'?10:c.id==='122'?-12:0),0);
      if(source?.id==='08' && picks.some(c=>c.id===lead) && ['125','136','124','137','38','121'].includes(lead))return 13;
      if(['06','13','29','48','60','68'].includes(source?.id)||state.pendingPrompt?.sourceIid==='landscape:igb23')
        return picks.reduce((n,c)=>n+(c.id===source?.id?-5:c.id==='09'&&fuel?8:held.has(c.id)?0:priority(c.id)),0);
      return 0;
    }
    if(!card||!q.destination||!['SET_CARD','SET_CARD_FROM_DECK','CONSOLIDATE_CARD'].includes(command.type))return 0;
    const id=card.id,z=q.destination.z,here=live.filter(e=>e.z===z);
    let score=0;
    if(id===lead && !ready && remaining>=4 && !['122','127','30','137'].includes(id))score+=5;
    if(id===first||id===second)score+=2;
    if(id==='09' && fuel)score+=3;
    if(id==='73' && held.has(lead))score+=3;
    if(tuned){
      if(id==='07' && command.type==='SET_CARD_FROM_DECK' && p.hand.length<=7)score+=10;
      if(id==='27' && p.hand.length<=4)score+=7;
      if(id==='06' && !ready && !held.has(lead))score+=6;
      if(id==='08' && !ready && ['38','124','121'].includes(lead))score+=8;
      if(lead==='01' && id==='01')score+=here.filter(e=>adjacent(e,q.destination)&&!q.tributeIids?.includes(e.card.iid)).length*5;
      if(lead==='109' && id==='109')score+=slots[z]-4+(here.some(e=>e.card.id==='109')?-4:2);
      if(lead==='124' && id==='124' && here.some(e=>e.card.id==='124'))score-=6;
      if(lead==='124' && id==='23')score+=3*here.filter(e=>e.card.type!=='Supporter').length;
      if(lead==='38' && id==='124')score+=here.some(e=>e.card.id==='124')?-4:10;
      if(lead==='38' && id==='38' && remaining>=6)score+=6;
      if(lead==='38' && id==='05' && here.some(e=>e.card.id==='38'))score+=6;
      if(lead==='38' && id==='110' && remaining>=6 && !has('110'))score+=6;
      if(lead==='121' && id==='08' && !ready)score+=5;
      if(lead==='121' && id==='35' && remaining>=4)score+=6;
    }
    if(id==='63')score+=here.filter(e=>e.card.id===id).length*6;
    if(id==='47'&&lead==='121')score+=ready?7:held.has(lead)?-5:0;
    if(id==='64')score+=has('35')||has('34')?6:-3;
    if(id==='126'&&lead==='122'&&!p.discard.length)score+=6;
    if(id==='137'&&remaining<1)score-=18;
    if(id==='127'&&state.turn<=2)score-=15;
    if(id==='136')score+=Math.min(2,here.length)*4-here.length;
    if(id==='120' && !ready && held.has(lead))score-=4;
    if(id==='40' && held.has('27'))score+=4;
    if(id==='27' && held.has('40')&&!has('40'))score-=3;
    for(const e of here){
      if(q.tributeIids?.includes(e.card.iid))continue;
      const anchor=e.card.id;
      if(anchor==='138' && command.type==='CONSOLIDATE_CARD' && remaining>0)score+=8;
      if(anchor==='86' && card.affiliation==='expanded_worlds' && card.type!=='Supporter')score+=6;
      if(anchor==='130' && ['reality','third_great_war'].includes(card.affiliation))score+=6;
      if(['15','19','57'].includes(anchor) && card.type==='Coordinator')score+=5;
      if(anchor==='35' && id==='05')score+=7;
      if(anchor==='34' && card.affiliation==='third_great_war')score+=4;
      if(anchor==='01' && adjacent(e,q.destination))score+=5;
    }
    for(const iid of q.tributeIids||[]){
      const tribute=cards.get(iid);
      if(tribute?.id==='73' && [lead,partner].includes(id))score+=5;
      if(['63','120','24','141'].includes(tribute?.id)&&!tribute.faceDown)score-=4;
    }
    return Math.min(15,score);
  };
}
