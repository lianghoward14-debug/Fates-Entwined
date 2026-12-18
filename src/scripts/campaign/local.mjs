import {createExpeditionPrior,expeditionPlan} from '../../../shared/ai/expedition-strategy.mjs';
import {Campaigns,recordCampaignTurn} from '../../../server/authoritative-v3/campaigns.mjs';
import {campaignBossDeck} from '../../../server/authoritative-v3/campaign-boss-decks.mjs';

const prefix=()=> 'expedition.local.'+localStorage.getItem('fateCampaignIdentityV1')+'.';
const key=id=>prefix()+id;
export const has=id=>!!localStorage.getItem(key(id));
const read=id=>JSON.parse(localStorage.getItem(key(id)));
const write=r=>localStorage.setItem(key(r.id),JSON.stringify(r));
export function list(){
 return Object.keys(localStorage).filter(k=>k.startsWith(prefix())).map(k=>JSON.parse(localStorage.getItem(k))).map(r=>({
   id:r.id,name:r.name,local:true,host:true,party:[{...r.party[0],host:true}],phase:r.phase,
   stage:(r.offset||0)+r.stage,marks:r.party[0].embers,score:r.score,updatedAt:r.updatedAt
 }));
}
class LocalCampaigns extends Campaigns{
 constructor(result){
  super({db:{exec(){}},cardPool:CARDS.filter(c=>!c.retired&&!c.temporarilyDisabled).map(c=>String(c.id)),
    starPool:CARDS.filter(c=>c.rarity==='star'&&!c.retired&&!c.temporarilyDisabled).map(c=>String(c.id)),
    characterPool:CARDS.filter(c=>c.cinematicPortrait||c.pfpId).map(c=>({name:c.name,photoURL:c.cinematicPortrait||'pfp/pfp'+c.pfpId+'.png'})),
    startBattle:r=>({matchId:r.id+'-'+r.attempt,players:[]}),readBattle:()=>result});
 }
 load(id){return read(id);}
 save(r){this.pinStages(r);r.updatedAt=Date.now();write(r);}
}
export async function transfer(view,remote){
 const {inventory,selfId,isHost,assetInfo,...r}=view;
 if(!isHost||r.party[1]||!inventory.ready||r.phase!=='lobby')throw Error('Refresh the lobby first.');
 const {marks,...player}=inventory;
 r.party=[{...player,ready:false},null,null];r.local=true;r.phase='map';r.listed=false;r.revision++;
 const pending='pending.'+key(r.id);
 localStorage.setItem(pending,JSON.stringify(r));
 await finalize(pending,remote);
 return request(r.id);
}
async function finalize(pending,remote){
 const r=JSON.parse(localStorage.getItem(pending));
 const result=await remote(r.id+'/action',{method:'POST',body:{type:'detach',revision:r.revision-1}});
 if(!result.detached)throw Error('Solo save unavailable. Update the campaign server.');
 // The pending copy is durable even if the response was lost.
 if(!has(r.id)){
  localStorage.removeItem(pending);
  try{write(r);}catch(e){localStorage.setItem(pending,JSON.stringify(r));throw e;}
 }else localStorage.removeItem(pending);
}
export async function recover(remote){
 // A terminated game cannot resume its in-memory board.
 for(const entry of list()){
   if(entry.phase!=='battle'||(typeof G!=='undefined' && G?._expedition?.matchId===read(entry.id).battle?.matchId))continue;
   const r=read(entry.id);
   new LocalCampaigns({outcome:{winner:1,type:'CONCEDED'},turn:0}).settle(r);
 }
 for(const k of Object.keys(localStorage).filter(k=>k.startsWith('pending.'+prefix()))){
  try{await finalize(k,remote);}
  catch(e){if(/Campaign changed|Party changed|not found/i.test(e.message))localStorage.removeItem(k);}
 }
}
export function request(id,body){
 const r=read(id),service=new LocalCampaigns();
 if(body?.type==='delete'){localStorage.removeItem(key(id));return;}
 return body?service.action(r.hostId,id,body):service.get(r.hostId,id);
}
export async function publish(remote){
 for(const entry of list()){
  if(entry.phase!=='failed'||!entry.score)continue;
  const r=read(entry.id);if(r.published)continue;
  const victories=r.history.filter(h=>h.won),wins=victories.length;
  const skippedBonus=victories.reduce((n,h,i)=>n+100*(h.stage-i),0);
  try{
   await remote(r.id+'/action',{method:'POST',body:{type:'publishSolo',wins,losses:r.history.length-wins,skippedBonus,bonus:r.score-1050*wins-50*wins*wins-skippedBonus}});
   if(has(r.id)){r.published=true;write(r);}
  }catch{/* Retry on the next archive refresh. */}
 }
}
export function play(view,done){
 const campaignSpeed={};
 const stage=view.stages[view.stage],assets=view.inventory.assets||{},buffs=view.inventory.nextBuffs||[];
 const old={p1Deck:G.p1Deck,p2Deck:G.p2Deck,_selectedAI:G._selectedAI,_freePlayGameSettings:G._freePlayGameSettings,_onlineGameSong:G._onlineGameSong,_devRewardsDisabled:G._devRewardsDisabled};
 G._selectedAI=null;
 G.p1Deck=view.inventory.deck.slice();
 G._expedition={recordTurn:(...args)=>recordCampaignTurn(campaignSpeed,...args),milestone:view.stage===7,matchId:view.matchId,stage,plan:expeditionPlan(stage.bossDeckId),prior:createExpeditionPrior,assets,boss:campaignBossDeck(stage.bossDeckId),buffs,
   morale:[200+5*(assets.spirit||0)+(buffs.includes('morale')?30:0)+10*view.inventory.wards,stage.morale],
   finish(winner,forfeit=false){
     const r=read(view.id);
     if(r?.battle?.matchId!==view.matchId)return;
     new LocalCampaigns({outcome:{winner,type:forfeit?'CONCEDED':undefined},turn:G.turn,campaignSpeed,moralePressure:G._moralePressure}).settle(r);
   }};
 const abandon=()=>G._expedition?.finish(1,true);
 window.addEventListener('pagehide',abandon);
 const leave=({detail})=>{
  if(!['s-game','s-win'].includes(detail.from)||['s-game','s-win'].includes(detail.to))return;
  window.removeEventListener('fate-screen-changed',leave);
  window.removeEventListener('pagehide',abandon);
  abandon();
  delete G._expedition;Object.assign(G,old);
  setTimeout(done,0);
 };
 window.addEventListener('fate-screen-changed',leave);
 startGame(true,{expedition:true});
}
