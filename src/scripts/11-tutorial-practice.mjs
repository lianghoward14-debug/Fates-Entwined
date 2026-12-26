import * as table from './11-tutorial-table.mjs?v=first-match-7';
import {captureBoard,animateBoard,motionEnabled} from './11-tutorial-motion.mjs?v=opponent-settle-1';

import {categoryPaths} from './category-icons.mjs';

const chapters=['The board','Read a card','First turn','Consolidate','Effects','Two cards','Call to Arms','Final move'];
const slides=[
  [7,'Panacea','Your first match','You and a rival take turns playing cards across three zones. Each card adds its Fate to your side of a zone.',
    'Win by leading at least two zones at the end of Turn 24, or by reducing your rival’s Morale to zero.'],
  [10,'Bremen, 2052','Every zone counts','Compare the Fate totals in each zone. The higher total takes the lead. A tie gives the zone to neither player.',
    'A lead of 5 to 4 counts just as much as 20 to 1. If you already lead the middle, try taking a second zone.'],
  [4,'Zion Canyon','Protect your Morale','Both sides start with 200 Morale. From Turn 4, every second turn, gaps in Fate can cost the losing side Morale. Reach zero and you lose.',
    'Each landscape has its own rule. Here in Zion Canyon, bringing in a stronger card can cost 8 Morale. Try it in a short, untimed practice match.']
];
const roman=['I','II','III'];
const anatomy=[
  ['Name & Fate','Anne Stone starts with 6 Fate. The number in the top right adds to your zone score. Effects can change it on the field.',4,3,77,8],
  ['Affiliation','The symbol beside the 6 means Eventide. Some effects care which cards belong to the same faction.',81,3,14,9],
  ['Ability','Coordination is the name of Anne’s ability. Read the rule below it to learn what it does.',15,57,72,9],
  ['Type & cost','Anne is a Coordinator. The (2) means she costs 2 Reinforcement to consolidate.',27,65,47,5],
  ['Effect text','Your Supporters here each get +3 Fate while Anne is active. Leave at least one in her zone to benefit.',10,70,81,10],
  ['Quote & set number','The quote is for flavor. At the bottom, 11/80 identifies the card in its set and the triangle marks its rarity. Neither adds Fate.',5,81,90,16]
];
const topics=[
 ['Winning a duel','Each zone compares the Fate of your cards with your rival’s. Higher Fate takes the zone. A tie gives it to neither player. Lead at least two zones at the end of Turn 24 to win. If neither side has two, total Fate breaks the tie. Equal totals draw. You can also win by reducing your rival’s Morale to zero.'],
 ['Rows & placement','Your opponent sets in the top row. You set in the bottom row. Both sides can claim empty squares in the middle. A safe row limits who can place there, but effects can still reach it. Select a hand card and use Place on Board, then choose a legal square.'],
 ['Turns & cards','In a normal duel, start with six cards. You normally draw one on your turn and can set two Supporters. Unused sets do not carry over. Free sets can bypass the ordinary limit. The hard cap is five. The normal hand limit is 12. If prompted, discard down to the limit. The practice decks are smaller and the timer is off.'],
 ['Consolidation','Choose a Character and press Consolidate. Gold borders mean you still need Reinforcement. Most Supporters supply 1 each. Select one or more until you meet the cost, then choose a blue square for the Character. Spending a card removes its Fate and ongoing benefits. A Character does not spend a Supporter set.'],
 ['Character types','There are four Character types. Initiators usually act when played. Coordinators build synergy with other cards. Improvisors let you time an ability or react to another effect. Dauntless cards often reach high Fate on their own. Always read the individual card.'],
 ['Effects & prompts','“When set” starts automatically. Pick a target if asked. “While on the field” lasts only while the source is active. Open a card with an available action to activate it. A reaction may let you interrupt a play. Check remaining uses, counters and status icons before ending your turn.'],
 ['Morale & landscapes','Standard Morale starts at 200. From the end of turn 4, every second turn each losing zone normally costs 33% of its Fate gap, rounded down. Low Morale can restrict consolidation, force discards, slow draws and expire Supporters. Check your Morale bar and the landscape for the current rules.'],
 ['Deck & reserves','A normal deck has 40 cards. Use up to three copies of a card and one of each Star. Drawing takes the next card. Searching lets you choose. Spent cards go to the discard pile unless a rule changes that. Once per duel, use Call to Arms for free. Pick a category and add one of three offers to your hand. Desperate Reinforcement costs half your remaining Morale, rounded up.']
];
const steps=[
  [0,'How to win','You’re cyan. Your rival is red. On each turn, set up to 2 Supporters. Spend them to bring Characters onto the board.','Select Zone II to see where you can play.','zone'],
  [0,'Find your side','The top row belongs to your rival. The bottom row is yours. Both players can claim spaces in the contested row between them.','Select any empty square in your bottom row in Zone II.','row'],
  [1,'Two kinds of cards','Set a Supporter straight from your hand. It adds Fate and can later pay for a Character. To play a Character, spend enough Reinforcement from cards already on the board.','Compare IB Student and Anne Stone, then look closer at Anne.','compare'],
  [1,'Read Anne Stone','Explore the six parts of a Character card.','Select a label or its matching area on the card.','anatomy'],
  [1,'What will Anne cost?','Fate measures strength. Reinforcement pays for a Character. Look at the number in parentheses after Coordinator.','How much Reinforcement does Anne need?','quiz'],
  [2,'Start with a Supporter','You have six cards. A normal turn allows two Supporter sets. Supporters score Fate and can later pay for Characters.','Open IB Student in your hand.','hand','60'],
  [2,'College App Frenzy','“When set” means the effect starts as the card lands. This student searches your deck for another Supporter.','Choose Place on Board.','detail','60'],
  [2,'Set IB Student','Start in the middle zone. A Supporter costs no Reinforcement.','Select a highlighted square in your bottom row in Zone II.','set','60'],
  [2,'Your first point','The Student added 1 Fate to Zone II. You’ve used 1 of your 2 Supporter sets. Now the Student’s effect lets you search your deck.','Choose Search deck to resolve College App Frenzy.','deck'],
  [2,'Search your deck','Drawing takes the next card. Searching lets you pick. Anne costs 2, so look for a Supporter that supplies both points by itself.','Choose the card worth 2 Reinforcement.','search'],
  [2,'Make your second set','Searching added a card to your hand. You still have one Supporter set left.','Open United Nations 5th Army.','hand','09'],
  [2,'Strength versus cost','The Army scores 1 Fate on the board, yet supplies 2 Reinforcement if spent. These numbers do different jobs.','Choose Place on Board.','detail','09'],
  [2,'Build beside the Student','Keep both Supporters in Zone II so Anne can help the one you leave behind.','Set the Army in another bottom square in Zone II.','set','09'],
  [2,'Pass the turn','Both Supporter sets are used. You lead Zone II with 2 Fate. Unused sets never carry over.','Press End Turn to see your rival’s reply.','end'],
  [2,'Read the reply','Your rival put 1 Fate in Zone I and 1 in Zone II. You still lead the middle, 2 to 1. Each player’s turn advances the counter.','Start your next turn and draw a card.','draw'],
  [3,'Bring in a Character','You drew one card. Your two Supporter sets are refreshed. Consolidating a Character is a separate action.','Open Anne Stone in your hand.','hand','11'],
  [3,'Check the landscape','Zion Canyon charges 8 Morale whenever you consolidate. This rule applies to both sides. Your 200 Morale can cover the cost.','Choose Consolidate.','detail','11'],
  [3,'Pay with one card','A gold border means you still need Reinforcement. The Army supplies all 2 by itself, so you can keep the Student.','Select the United Nations 5th Army on the board.','tribute','11'],
  [3,'Blue means ready','The blue highlight means you’ve met the cost. Choose a blue square to put Anne there. The Army will go to your discard pile.','Select the Army’s blue square again.','replace','11'],
  [3,'Where did 10 come from?','Anne brings 6 Fate. Her ongoing ability gives the Student +3, raising it from 1 to 4. Together they score 10. Zion Canyon took 8 Morale.','Check the new scores and your Morale bar.','next'],
  [4,'Claim contested ground','You still have both Supporter sets. The middle row lets you take space your rival could otherwise use.','Open South Wind Spearman.','hand','20'],
  [4,'An effect you control','Shield Wall has two uses. You decide when to activate it after placing the Spearman.','Choose Place on Board.','detail','20'],
  [4,'Contest Zone I','Your rival has 1 Fate on the left. Match it and neither side leads that zone.','Set the Spearman in the middle row of Zone I.','set','20'],
  [4,'Use Shield Wall','An available effect can be activated from a card on the board. This one prevents Morale damage through the next enemy turn.','Open the Spearman on the board.','inspect','20'],
  [4,'Save your Morale','The shield stops damage, including damage from zone differences. It does not pay costs like Zion Canyon’s.','Activate Shield Wall.','activate','20'],
  [4,'Hit back','Shield Wall is active. Your last Supporter this turn can directly damage your rival’s Morale. At zero Morale a player loses.','Open Great Oak Infantry.','hand','47'],
  [4,'A direct hit','Great Oak Infantry deals 10 Morale damage when set. Anne will also give it +3 Fate in her zone.','Choose Place on Board.','detail','47'],
  [4,'Support the Coordinator','A 1-Fate Supporter becomes worth 4 alongside Anne. Watch the middle score and the red Morale bar.','Set the Infantry on your bottom row in Zone II.','set','47'],
  [4,'Prepare for a counterattack','Your rival is down to 190 Morale. From turn 4, every second turn ends with a Morale calculation. Your shield is ready.','Press End Turn.','end'],
  [4,'The first Morale check','Your rival paid 8 Morale to consolidate. Now each losing zone costs 33% of its Fate gap, rounded down. Your 13-point lead in Zone II will deal 4 damage. Shield Wall will block the 3 you’d lose in Zone I.','Resolve Turn 4 and draw your next card.','draw'],
  [4,'Read the bars','Your rival dropped from 182 to 178. Shield Wall kept you at 192, then expired. You can win by bringing your rival’s Morale to zero, even if you’re behind in zones.','For this exercise, aim for a second zone instead.','next'],
  [5,'Combine two cards','Cathy costs 2 Reinforcement, just like Anne. This time you’ll pay with two ordinary Supporters. Each is worth 1 Reinforcement, even though Anne raised its Fate to 4.','Open Cathy in your hand.','hand','23'],
  [5,'Trade Supporters for Cathy','Cathy gives each of your Characters in her zone +2 Fate. Keep the Spearman on the left and use the Student and Infantry in the middle.','Choose Consolidate.','detail','23'],
  [5,'Choose either Supporter','The Student and Infantry can each pay half the cost. Their gold borders mean you still need Reinforcement.','Select either of your Supporters in Zone II.','tribute','23'],
  [5,'One more to go','You’ve paid 1 of 2 Reinforcement. The check mark shows which card you picked. Its border stays gold until you meet the full cost.','Select the remaining gold Supporter in Zone II.','tribute','23'],
  [5,'Choose a blue square','You’ve met the cost. Both Supporters will go to the discard pile. You decide which of their blue squares Cathy takes.','Select either blue square to place Cathy.','replace','23'],
  [5,'Check the trade','Cathy raises Anne to 8 Fate and herself to 5. You still lead Zone II with 13. Both Supporters went to discard, and Zion Canyon cost another 8 Morale.','You still have both Supporter sets. Find a card for Zone III.','next'],
  [6,'Call to Arms','Once per duel, you can recruit a card for free. Choose a category, then take one of three offers. This adds the card to your hand without drawing from your deck.','Open Call to Arms beside your hand.','call'],
  [6,'Choose a category','These are three of the categories in a full duel. Look for a way to increase a card’s Fate right away.','Choose Bolster.','category'],
  [6,'Find a direct bonus','The 17th British Regiment of Africa adds 1 Fate of its own and gives a card in its zone +3 when set. That’s enough to turn a small deficit into a lead.','Take the Regiment from the three offers.','recruit'],
  [7,'One move to finish','You already lead the middle. Finish this short exercise by taking a second zone. Recruiting the Regiment used no sets. Playing it costs one.','Open the 17th British Regiment of Africa.','hand','05'],
  [7,'Pick your battle','This is the last play of the exercise. Aim for a second zone. If you miss, you can try the move again.','Choose Place on Board.','detail','05'],
  [7,'Where can 4 win?','Compare the scores. One more strong zone is enough, even if you lose the other one badly.','Choose any open square in your row or the contested row.','set','05'],
  [7,'Choose a target','The Regiment can give any card in its zone +3 Fate permanently. It can even target itself.','Choose a highlighted card to receive the bonus.','target'],
  [7,'Review the field','','','result']
];

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(id,text,style='')=>`<button type="button" data-do="${id}" class="${style}">${text}</button>`;
const last=steps.length-1;
const challenge=steps.findIndex(s=>s[4]==='set' && s[5]==='05');
const storageKey='fate-first-match-v2';

// Each accepted action advances one lesson. Only compact action names are
// persisted, so a learner can go back without restoring a live game snapshot.
function selectedCards(state,actions){
  // Selection is part of the action history, so Back and resume also restore it.
  const cards=[];
  for(let i=actions.length-1;i>=0 && steps[i][4]==='tribute';i--){
    const [,z,r,c]=actions[i].split('-');
    cards.push(state.board[z][r][c]);
  }
  return cards;
}

function cellIsGoal(state,mode,id,z,r,c,selected){
  const card=state.board[z][r][c];
  switch(mode){
    case 'zone':return z===1;
    case 'row':return z===1 && r===2;
    case 'set':
      if(card || r===0)return false;
      if(id==='05')return true;
      return id==='20'?z===0 && r===1:z===1 && r===2;
    case 'tribute':
      return card?.controller===0 && !selected.includes(card) &&
        (id==='11'?card.id==='09':['60','47'].includes(card.id));
    case 'replace':return selected.includes(card);
    case 'inspect':return card?.id===id;
    case 'target':return card && state.pendingPrompt.eligibleIids.includes(card.iid);
    default:return false;
  }
}

export function takeAction(state,actions,action,onMove){
  const index=actions.length;
  const selected=selectedCards(state,actions);
  const [,,,task,mode,id]=steps[index];
  const cell=/^square-([012])-([012])-([0123])$/.exec(action);
  const [z,r,c]=cell?cell.slice(1).map(Number):[];
  const valid=cell && cellIsGoal(state,mode,id,z,r,c,selected);
  if(mode==='zone' && (action==='zone-1' || valid))return state;
  if(['row','tribute','inspect'].includes(mode) && valid)return state;
  if(['compare','anatomy','detail','next'].includes(mode) && action==='continue')return state;
  if(mode==='deck' && action==='deck')return state;
  if(mode==='call' && action==='call')return state;
  if(mode==='category'){
    return action==='category-bolster'?state:'Bolster gives a direct Fate bonus. Try that category.';
  }
  if(mode==='recruit'){
    const offer=table.offers(state).find(p=>p.cardId==='05');
    if(action==='recruit-05' && offer)return table.play(state,'SUPPORT_COMPANY',offer);
    return 'Look for the Supporter that gives +3 Fate when set.';
  }
  if(mode==='quiz'){
    if(action==='answer-2')return state;
    return action==='answer-6'?'6 is her Fate. Check the number next to Coordinator.':'Look for the cost in parentheses below Coordination.';
  }
  if(mode==='hand' && action==='hand-'+id)return state;
  if(mode==='set' && valid)return table.place(state,id,z,r,c);
  if(mode==='replace' && valid)return table.place(state,id,z,r,c,selected.map(card=>card.iid));
  if(mode==='search'){
    if(action==='pick-09')return table.choose(state,state.players[0].deck.find(x=>x.id==='09'));
    return 'Check the effect under each card. Which one supplies 2 Reinforcement on its own?';
  }
  if(mode==='end' && action==='end')return table.rival(state,onMove);
  if(mode==='draw' && action==='continue')return table.play(state,'END_TURN');
  if(mode==='activate' && action==='activate')return table.shield(state);
  if(mode==='target' && valid)return table.choose(state,state.board[z][r][c]);
  if(cell && r===0 && (mode==='set'||mode==='row'))return 'Only your rival can set in the top row. '+task;
  if(cell && mode==='tribute' && id==='11' && state.board[z][r][c]?.id==='60')return 'The Student only supplies 1. Keep it for Anne’s bonus.';
  if(cell && mode==='set' && state.board[z][r][c])return 'This square is occupied. '+task;
  return task;
}

export function openPractice(cards){
  if(document.getElementById('first-match-course'))return;
  const defs=new Map(cards.map(card=>[card.id,card]));
  const initial=table.practiceTable(cards);
  let state=initial,actions=[],previous=[],page='',part=0,read=new Set([0]);
  let note='',preview=null,slide=0,playing=false;
  function advance(action,onMove){
    const next=takeAction(state,actions,action,onMove);
    if(typeof next==='string')return next;
    previous.push(state);
    actions.push(action);
    state=next;
  }
  function rewind(to){
    state=previous[to]??initial;
    previous.length=actions.length=to;
    if(!to){part=0;read=new Set([0]);}
  }
  try{
    const saved=JSON.parse(sessionStorage.getItem(storageKey));
    if(Array.isArray(saved) && saved.length<=last){
      slide=null;
      for(const action of saved){
        if(typeof action!=='string'||advance(action)){rewind(0);slide=0;break;}
      }
      if(actions.length>steps.findIndex(step=>step[4]==='anatomy'))read=new Set(anatomy.keys());
    }
  }catch{rewind(0);slide=0;}
  function save(){
    try{
      if(slide!==null || (actions.length===last && won()))sessionStorage.removeItem(storageKey);
      else sessionStorage.setItem(storageKey,JSON.stringify(actions));
    }catch{/* Storage is optional in private windows. */}
  }
  function won(){return table.calculateMoraleOutcome(state).zoneWins[0]>=2;}
  function art(card){
    return `<img ${card.iid?`data-iid="${esc(card.iid)}"`:''} src="${esc(defs.get(card.id).img)}" alt="${esc(card.name)}" draggable="false">`;
  }
  function rule(card){
    return `<div class="stat">${card.baseFate} <span>Fate</span> &nbsp; &middot; &nbsp; <span>${esc(card.type)}</span>${card.cost?' ('+card.cost+')':''}</div>
      <h3>${esc(card.ability)}</h3><p>${esc(card.effect)}</p>`;
  }
  const modal=document.createElement('dialog');
  modal.id='first-match-course';
  modal.setAttribute('aria-label','Fates Entwined guided practice');
  modal.style.cssText='position:fixed;inset:0;margin:auto;width:100vw;height:100dvh;max-width:none;max-height:none;border:0;padding:0;background:#060d16;color:#fff3d4;overflow:auto;';
  const shell=document.createElement('div');
  const shadow=shell.attachShadow({mode:'open'});
  const style=document.createElement('link');
  style.rel='stylesheet';
  style.href=new URL('../styles/tutorial-practice.css?v=pile-align-1',import.meta.url).href;
  const root=document.createElement('div');
  root.hidden=true;
  style.onload=()=>{root.hidden=false;focusLesson();};
  style.onerror=()=>{root.hidden=false;};
  shadow.append(style,root);
  modal.append(shell);
  function focusLesson(){
    root.querySelector('h1')?.focus({preventScroll:true});
  }
  function close(){
    playing=false;
    modal.close();
    modal.remove();
    window.refreshPracticeMusic?.();
  }

  function introduction(){
    const [artId,landscape,title,first,second]=slides[slide];
    const final=slide===slides.length-1;
    const landscapeArt=id=>new URL(`../../ingamebackgrouds/igb${id}.png`,import.meta.url).href;
    if(!final){
      const preload=new Image();
      preload.fetchPriority='low';
      preload.src=landscapeArt(slides[slide+1][0]);
    }
    return `<section class="intro" aria-label="Match basics">
      <img class="vista" src="${landscapeArt(artId)}" alt="">
      <header><div class="brand"><small>Fates Entwined</small>First Match</div>
        <nav>${final?'':button('begin','Skip intro')}${button('exit','Exit')}</nav></header>
      <div class="story" aria-live="polite">
        <small>Match basics &nbsp; / &nbsp; 0${slide+1} of 0${slides.length}</small>
        <h1 tabindex="-1">${esc(title)}</h1>
        <p>${esc(first)}</p><p>${esc(second)}</p>
        <div class="controls">${slide?button('prev','Back'):''}
          ${final?button('begin','Start practice &rarr;','primary'):button('next','Next &rarr;','primary')}</div>
      </div>
      <div class="caption"><span aria-hidden="true">${slides.map((_,i)=>`<i class="${i===slide?'here':''}"></i>`).join('')}</span>${esc(landscape)}</div>
    </section>`;
  }

  function board(mode,id,view=state){
    const player=view.players[0];
    const selected=selectedCards(view,actions);
    const cost=player.hand.find(c=>c.id===id)?.cost;
    const total=selected.reduce((sum,card)=>sum+table.reinforcement(view,card),0);
    const shield=view.statuses.some(s=>s.statusType==='MORALE_DAMAGE_INFLICTED_ZERO' && s.sourceController===0);
    const morale=p=>{
      const value=view.moralePressure.morale[p];
      return `<div class="life ${p?'red':'cyan'}"><div>${p?'Rival':'You'} ${!p&&shield?'<small class="shield">Shield Wall</small>':''}
        <strong data-meter="life-${p}" data-value="${value}">&hearts; ${value}</strong></div>
        <span><i style="width:${value/2}%"></i></span></div>`;
    };
    const zones=view.board.map((rows,z)=>{
      const scores=[0,1].map(p=>table.zoneScore(view,z,p));
      const head=`<span class="cyan" data-meter="z${z}-0">${scores[0]}</span> Zone ${roman[z]} <span class="red" data-meter="z${z}-1">${scores[1]}</span>`;
      return `<section class="zone z${z}">
        ${button('zone-'+z,head,'zone-title'+(mode==='zone'&&z===1?' goal':''))}
        <div class="squares">${rows.map((row,r)=>row.map((card,c)=>{
          const goal=cellIsGoal(view,mode,id,z,r,c,selected);
          const fate=card?table.effectiveFate(view,card):0;
          const chosen=selected.includes(card);
          const ready=chosen && mode==='replace';
          const paying=mode==='tribute' && (goal||chosen);
          const status=ready?'Ready':paying?(chosen?'Selected':'Select'):'';
          const label=`Zone ${roman[z]}, ${['rival','contested','your'][r]} row, square ${c+1}. ${card?(card.controller?'Rival’s ':'Your ')+card.name+', '+fate+' Fate':'Empty'} ${status}`;
          const cls=`square row${r}${card?' occupied side'+card.controller:''}${ready?' ready':paying?' paying':goal&&mode!=='zone'?' goal':''}`;
          return `<button type="button" data-do="square-${z}-${r}-${c}" class="${cls}" aria-label="${esc(label)}" title="${esc(label)}">
            ${card?art(card)+`<b class="${String(fate).length>1?'wide-fate':''}" data-meter="fate-${card.iid}">${fate}</b>`:goal&&mode!=='zone'?'+':''}
            ${status?`<em>${chosen?'&#10003;':'+'} ${ready?total+' / '+cost:table.reinforcement(view,card)}</em>`:''}</button>`;
        }).join('')).join('')}</div></section>`;
    }).join('');

    const pile=`<i class="pile deck" aria-hidden="true"></i>Deck <b data-meter="deck">${player.deck.length}</b>`;
    return `<section class="battle">
      <div class="hud">${morale(0)}<div class="turn">Turn ${view.turn} / ${view.maxTurns}<small>${view.activePlayer?'Rival’s turn':'Your turn'}</small></div>${morale(1)}</div>
      <div class="field"><div class="rows"><span class="red">Rival</span><span>Contested</span><span class="cyan">Yours</span></div>${zones}</div>
      <div class="tray">
        <div class="piles"><span>${pile}</span>
          <span><i class="pile discard" aria-hidden="true"></i>Discard <b data-meter="discard">${player.discard.length}</b></span></div>
        <div class="hand">${player.hand.map(card=>button('hand-'+card.id,art(card),
          'held'+(mode==='hand'&&card.id===id?' goal':['set','tribute','replace'].includes(mode)&&card.id===id?' selected':''))).join('')}</div>
        <div class="end"><span>${view.supportersSetThisTurn[0]} / 2 sets</span>
        ${mode==='call'?button('call','Call to Arms','primary goal'):mode==='end'?button('end','End Turn','primary goal'):'<button disabled>End Turn</button>'}</div>
      </div>
      ${mode==='deck' && view.pendingPrompt ? `<div class="effect-backdrop"><section role="dialog" aria-labelledby="effect-title" class="effect-prompt">
        <small>IB Student · When set</small><h2 id="effect-title">College App Frenzy</h2>
        <p>Search your deck for one Supporter to add to your hand.</p>
        ${button('deck','Search deck','primary goal')}
      </section></div>` : ''}
    </section>`;
  }

  function spotlight(mode,id){
    if(mode==='compare'){
      return `<div class="compare">${['60','11'].map((key,i)=>`<article>
        ${art({id:key})}<h3>${i?'Character':'Supporter'}</h3>
        <p>${i?'Anne Stone costs 2 Reinforcement. Consolidating her uses no Supporter sets.':'IB Student takes one of your 2 Supporter sets. You can spend it later for 1 Reinforcement.'}</p>
      </article>`).join('')}</div>`;
    }
    if(mode==='category'){
      return `<div class="categories">${table.categories.map(group=>button('category-'+group.id,
        `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${categoryPaths[group.id]}"/></svg><h3>${esc(group.name)}</h3><p>${esc(group.description)}</p>`)).join('')}</div>`;
    }
    if(mode==='search'||mode==='recruit'){
      const choices=mode==='recruit'?table.offers(state).map(p=>defs.get(p.cardId)):
        state.players[0].deck.filter(c=>state.pendingPrompt.eligibleIids.includes(c.iid));
      return `<div class="search">${choices.map(card=>button((mode==='recruit'?'recruit-':'pick-')+card.id,
        `${art(card)}<h3>${esc(card.name)}</h3><p>${esc(card.effect)}</p>`,'candidate')).join('')}</div>`;
    }
    if(mode==='anatomy'||mode==='quiz'){
      const labels=anatomy.map(([name],i)=>button('part-'+i,`<b>${read.has(i)?'&#10003;':i+1}</b>${esc(name)}`,i===part?'active':'')).join('');
      const areas=anatomy.map(([name,,x,y,w,h],i)=>`<button type="button" data-do="part-${i}" aria-label="${esc(name)}"
        style="left:${x}%;top:${y}%;width:${w}%;height:${h}%" class="area ${i===part?'active':''}"></button>`).join('');
      return `<div class="focus"><div class="enlarged">${art({id:'11'})}${mode==='anatomy'?areas:''}</div>
        ${mode==='anatomy'?`<div class="labels">${labels}</div>`:`<div class="quiz"><small>Reinforcement</small>${[1,2,6].map(n=>button('answer-'+n,n)).join('')}</div>`}</div>`;
    }
    const card=mode==='activate'?state.board.flat(2).find(c=>c?.id===id):state.players[0].hand.find(c=>c.id===id);
    const action=mode==='activate'?'Activate Shield Wall':card.type==='Supporter'?'Place on Board':'Consolidate';
    return `<div class="focus"><div class="enlarged">${art(card)}</div>
      <div class="information"><h2>${esc(card.name)}</h2>${rule(card)}
      ${button(mode==='activate'?'activate':'continue',action,'primary goal')}</div></div>`;
  }

  function guidance(){
    const index=actions.length;
    let [chapter,title,text,task,mode,id]=steps[index];
    let extra='',controls='';
    if(mode==='anatomy'){
      const unvisited=anatomy.findIndex((_,i)=>!read.has(i));
      extra=`<div class="explain"><h3>${esc(anatomy[part][0])}</h3><p>${esc(anatomy[part][1])}</p></div>`;
      if(part===3){
        title='Four Character types';
        text=anatomy[part][1];
        extra=`<div class="explain">
          <p><strong>Coordinators</strong> build synergy. Anne gives each Supporter in her zone +3 Fate.</p>
          <p><strong>Dauntless</strong> cards often reach high Fate on their own.</p>
          <p><strong>Initiators</strong> usually trigger an effect as soon as you play them.</p>
          <p><strong>Improvisors</strong> let you choose when to act or react to another card’s effect.</p>
        </div>`;
      }
      controls=unvisited<0?button('continue','Test yourself','primary'):button('part-'+unvisited,'Next part','primary');
      task=`${read.size} of 6 explored. ${unvisited<0?'Ready for a question?':'Choose a label or a highlighted area.'}`;
    }
    if(mode==='zone')extra=`<div class="objectives">
      <div><h3>Zone victory</h3><p>Cards add Fate to their zone. Lead at least two of the three zones when Turn 24 ends.</p></div>
      <div><h3>Morale victory</h3><p>Each side starts at 200 Morale. Reduce your rival’s Morale to zero to win.</p></div>
    </div>`;
    if(mode==='tribute'||mode==='replace'){
      const points=selectedCards(state,actions).reduce((sum,card)=>sum+table.reinforcement(state,card),0);
      extra=`<div class="cost ${mode==='replace'?'paid':''}"><span>${esc(defs.get(id).name)}</span> &ensp; ${points} / ${defs.get(id).cost} Reinforcement</div>`;
    }
    if(mode==='compare')controls=button('continue','Read Anne Stone','primary');
    if(mode==='next')controls=button('continue','Continue','primary');
    if(mode==='draw')controls=button('continue','Next turn &middot; Draw 1','primary');
    if(mode==='result'){
      const success=won();
      title=success?'Two zones secured':'One zone short';
      text=success?`You took Zone III, ${table.zoneScore(state,2,0)} to ${table.zoneScore(state,2,1)}, and held Zone II, ${table.zoneScore(state,1,0)} to ${table.zoneScore(state,1,1)}. That completes this short exercise.`:
        'You already hold Zone II. Zone I is too far behind, but the Regiment can beat 2 Fate on the right if it takes its own bonus.';
      task=success?'In a full duel, lead at least two zones at the end of Turn 24 or reduce your rival’s Morale to zero.':'Try placing the Regiment in Zone III. Give its +3 bonus to your own card.';
      controls=success?button('play','Free Play','primary')+button('reset','Play again'):button('retry','Retry final move','primary');
    }
    if(mode==='set')extra=`<div class="chosen">${art({id})}<div><small>Selected</small>${esc(defs.get(id).name)}</div></div>`;
    return `<aside>
      <div class="copy"><small>Lesson ${chapter+1} &nbsp; / &nbsp; ${chapters[chapter]}</small>
      <h1 tabindex="-1">${esc(title)}</h1><p>${esc(text)}</p>${extra}
      <div class="task">${esc(task)}</div>
      <div class="hint" role="status">${esc(note)}</div>
      <div class="controls">${controls}</div></div>
      <footer>${button('landscape','<small>Landscape</small>Zion Canyon','terrain')}
      ${index?button('back','Back'):button('intro','Review intro')}</footer>
    </aside>`;
  }
  function reference(){
    if(page==='restart')return `<div class="prompt"><h1 tabindex="-1">Restart practice?</h1>
      <p>Your progress in this lesson will reset.</p><div class="controls">${button('resume','Keep playing')+button('reset','Restart','primary')}</div></div>`;
    if(page==='preview')return `<div class="focus"><div class="enlarged">${art(preview)}</div>
      <div class="information"><h1 tabindex="-1">${esc(preview.name)}</h1>${rule(preview)}${button('resume','Back to lesson','primary')}</div></div>`;
    if(page==='landscape')return `<div class="prompt terrain-info"><small>Landscape rule</small><h1 tabindex="-1">Zion Canyon</h1>
      <p>Each time you consolidate a Character, pay 8 Morale. Your rival pays the same cost. A shield against damage won’t stop a payment.</p>
      <p>In a full game, check the landscape before making a plan. A different battlefield changes the rules.</p>
      ${button('resume','Back to lesson','primary')}</div>`;
    return `<section class="guide"><h1 tabindex="-1">Field Guide</h1>
      <div>${topics.map(([title,text])=>`<article><h3>${esc(title)}</h3><p>${esc(text)}</p></article>`).join('')}</div>
      <div class="controls">${button('resume','Back to lesson','primary')}</div></section>`;
  }
  function render(){
    if(slide!==null){
      root.innerHTML=introduction();
      modal.scrollTop=0;
      focusLesson();
      return;
    }
    const [chapter,,,,mode,id]=steps[actions.length];
    const top=`<header><div class="brand"><small>Fates Entwined</small>First Match</div>
      <nav>${page?button('resume','Back to lesson'):button('guide','Field Guide')+button('restart','Restart') }${button('exit','Exit')}</nav></header>`;
    const progress=`<ol>${chapters.map((label,i)=>`<li class="${i===chapter?'current':i<chapter?'done':''}" ${i===chapter?'aria-current="step"':''}>
      <b>${i<chapter?'&#10003;':'0'+(i+1)}</b> ${label}</li>`).join('')}</ol>`;
    const scene=page?reference():`<main>${['compare','detail','anatomy','quiz','search','activate','category','recruit'].includes(mode)?spotlight(mode,id):board(mode,id)}${guidance()}</main>`;
    root.innerHTML=`<div class="frame">${top}${page?'':progress}${scene}</div>`;
    modal.scrollTop=0;
    focusLesson();
  }
  // Play the reducer's intermediate rival boards in order. Back/replay still
  // treats the whole reply as one action and never runs presentation effects.
  async function showReply(frames){
    playing=true;
    const scene=root.querySelector('main');
    scene.inert=true;
    scene.querySelector('.copy').innerHTML='<small>Rival’s turn</small><h1>Watch the reply</h1><p>Watch where your rival plays and how the zone scores change.</p>';
    let before;
    try{
      for(const view of frames){
        before=captureBoard(root);
        scene.querySelector('.battle').outerHTML=board('reply',null,view);
        await animateBoard(root,before);
        if(!modal.open)return;
      }
      before=captureBoard(root);
    }finally{
      playing=false;
      if(modal.open)render();
    }
    if(modal.open)animateBoard(root,before);
  }
  function respond(action){
    note='';
    if(action==='exit'){close();return;}
    if(playing)return;
    if(action==='intro'||slide!==null){
      if(action==='intro')slide=0;
      else if(action==='prev')slide=Math.max(0,slide-1);
      else if(action==='begin'||(action==='next' && slide===slides.length-1))slide=null;
      else if(action==='next')slide++;
      save();
      render();
      if(slide===null)animateBoard(root,null,'deal');
      return;
    }
    if(action==='play'){
      close();
      window.openFreePlayMenu();
      return;
    }
    if(action==='guide'||action==='restart'||action==='landscape')page=action;
    else if(action==='resume')page='';
    else if(action==='reset'){rewind(0);page='';slide=0;}
    else if(action==='back')rewind(actions.length-1);
    else if(action==='retry')rewind(challenge);
    else if(action.startsWith('part-')){
      part=Number(action.slice(5));
      read.add(part);
    }else{
      const frames=[];
      const before=motionEnabled()?captureBoard(root,action):null;
      const mode=steps[actions.length][4];
      note=advance(action,view=>frames.push(view))||'';
      if(note){
        if(action.startsWith('hand-'))preview=state.players[0].hand.find(c=>c.id===action.slice(5));
        else if(action.startsWith('square-')){
          const [,z,r,c]=action.split('-');
          preview=state.board[z][r][c];
        }else preview=null;
        const hint=root.querySelector('.hint');
        hint.textContent=note;
        if(preview)hint.insertAdjacentHTML('beforeend',button('preview','Inspect '+esc(preview.name)));
        return;
      }
      if(mode==='tribute')window.playSfx?.('cardSelect');
      if(mode==='recruit')window.playSfx?.('supportCardClaim');
      // Replay, Back and Zion Canyon consolidation payments skip damage audio.
      const prior=previous.at(-1);
      if(['set','draw'].includes(mode) && state.moralePressure.morale.some((v,i)=>v<prior.moralePressure.morale[i])){
        // Let the placement or turn cue land first.
        setTimeout(()=>{
          if(modal.open && !document.hidden)window.playMoralePressureSfx?.('morale-damage');
        },mode==='set' && before ? 315 : 100);
      }
      save();
      if(frames.length && before){
        showReply(frames);
        return;
      }
      render();
      animateBoard(root,before,mode);
      return;
    }
    save();
    render();
  }
  shadow.addEventListener('click',event=>{
    const action=event.target.closest('button')?.dataset.do;
    if(!action)return;
    if(playing && action!=='exit')return;
    const mode=steps[actions.length]?.[4];
    const selection=!page && slide===null && ((mode==='tribute' && action.startsWith('square-')) ||
      (mode==='recruit' && action.startsWith('recruit-')));
    if(!selection)window.playSfx?.(action.startsWith('hand-')?'cardSelect':'uiClick');
    if(action==='preview'){page='preview';render();return;}
    respond(action);
  });
  modal.addEventListener('keydown',event=>{
    event.stopPropagation();
    if(slide===null || event.repeat)return;
    if(event.key==='ArrowLeft'||event.key==='ArrowRight'||(event.key==='Enter' && shadow.activeElement?.matches('h1'))){
      event.preventDefault();
      respond(event.key==='ArrowLeft'?'prev':'next');
    }
  });
  modal.addEventListener('cancel',event=>{event.preventDefault();respond(page?'resume':'exit');});
  render();
  document.body.append(modal);
  modal.showModal();
  window.FateI18n?.watchScreen(shadow);
  window.refreshPracticeMusic?.();
}
