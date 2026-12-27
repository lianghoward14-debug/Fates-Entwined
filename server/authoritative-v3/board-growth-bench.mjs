import catalog from '../fate-card-catalog.js';
import pool from '../fate-deck-catalog.js';
import {createInitialState,legalCommandTemplates,projectStateForPlayer,simulateCommand} from '../../shared/engine/index.mjs';
import {zoneScore} from '../../shared/engine/scoring.mjs';
import {chooseCommand,quickDecision} from '../../shared/ai/policy.mjs';
import {resolvePhase7GameSettings} from './phase7-game-settings.mjs';
// Each pair repeats a seed with the test deck in opposite seats.
// Zero budget uses the deadline fallback. Use the match settings to select the landscape.
const decks=Object.fromEntries(pool.getDeckCatalog().decks.map(d=>[d.id,d]));
const subjects=['ai_classic_coordinators','ai_adjacency_agency','ai_test_of_time','ai_endless_sea','ai_painted_current','starter_assault'];
const opponents=['starter_maelstrom','starter_freeworld','ai_snowball_fight','ai_bronze_tide','ai_oppression_old_elite','ai_glass_rampart'];
const [rounds=2,budget=0,offset=0]=process.argv.slice(2).map(Number);
const selected=process.argv[5] ? [process.argv[5]] : subjects;
const previewGrowth=process.env.PREVIEW_GROWTH==='1';
for(let i=offset;i<offset+rounds;i++)for(const index of selected){
 const seat=i%2, seed='growth-'+Math.floor(i/2),opp=opponents[Math.floor(i/2)%opponents.length];
 const pair=seat?[opp,index]:[index,opp];
 const gameSettings=resolvePhase7GameSettings({},seed); let s=createInitialState({matchId:seed,seed,cardDefinitions:catalog.getCardCatalog().cards,gameSettings,landscapeId:gameSettings.resolvedLandscapeId,players:pair.map((n,j)=>({id:'p'+j,deckIds:decks[n].ids}))});
 const zones=()=>[0,1,2].map(z=>zoneScore(s,z,seat)),total=()=>zones().reduce((a,b)=>a+b,0);
 let peak=0,actions={},curve={},passes=0,k=0;
 while(!s.outcome&&++k<400){
 const p=s.pendingPrompt?.playerIndex??s.pendingHandLimit?.playerIndex??s.activePlayer;
 const legal=legalCommandTemplates(s,p).filter(c=>c.type!=='CONCEDE');
 const c=budget&&p===seat?chooseCommand(legal,projectStateForPlayer(s,p),{canonicalState:s,playerIndex:p,samples:1,nodeBudget:budget,width:5,difficulty:'extreme',previewGrowth}):quickDecision(legal,s,p,'balanced',{previewGrowth:previewGrowth&&p===seat});
 if(!c)break;
 if(p===seat){actions[c.type]=(actions[c.type]||0)+1;if(c.type==='END_TURN'&&legal.some(a=>['SET_CARD','CONSOLIDATE_CARD'].includes(a.type)))passes++}
 const turn=s.turn;
 const r=simulateCommand(s,{commandId:'g'+k,matchId:seed,expectedRevision:s.revision,type:c.type,payload:c.manualOnly?{...c.payload,userActivated:true}:c.payload||{}},{playerId:'p'+p});
 if(!r.ok){console.error(JSON.stringify(r.rejection));break}
 s=r.state;curve[turn]=total();peak=Math.max(peak,curve[turn]);
 }
 if(!s.outcome || total()!==s.outcome.totalFate?.[seat])throw Error('Incomplete game or score mismatch '+seed+' '+index+' '+seat);
 console.log(JSON.stringify({deck:decks[index].name,opp:decks[opp].name,seat,seed,budget,previewGrowth,landscape:gameSettings.resolvedLandscapeId,turn:s.turn,final:total(),zones:zones(),peak,actions,passes,curve,outcome:s.outcome}));
}

