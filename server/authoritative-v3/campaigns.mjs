import {CAMPAIGN_BOSS_DECKS} from './campaign-boss-decks.mjs';
import crypto from 'node:crypto';
import {normalizeMultiplayerPhoto} from '../../shared/profile-photo.mjs';

const REGIONS=['Sunlit Coast','Amber Crossing','Pinewatch','Glasswater','Ashen Heights','Moonlit Basin','Winter Crown','The Last Citadel'];
const POSITIONS=[[10,72],[23,52],[35,65],[44,34],[58,48],[68,23],[80,39],[90,17]];
const BUFFS=[
  {id:'fate',name:'Overwhelming Presence',description:'The Headmaster gains an additional ×1.15 Zone Fate.',zoneMultiplier:1.15},
  {id:'theft',name:'Night Raiders',description:'Robo en la Noche steals twice from each opposing hand.',doubleTheft:true}
];
const copy=value=>JSON.parse(JSON.stringify(value));
const randomIndex=max=>crypto.randomInt(max);

/** Campaigns own their decks and wallets. Match results, never clients, award rewards. */
export class Campaigns {
  constructor({db,cardPool,makeDeck,startBattle,readBattle,now=Date.now}){
    Object.assign(this,{db,cardPool,makeDeck,startBattle,readBattle,now});
    this.presence=new Map();
    db.exec('CREATE TABLE IF NOT EXISTS campaigns (id TEXT PRIMARY KEY, host_id TEXT NOT NULL, state_json TEXT NOT NULL, updated_at INTEGER NOT NULL)');
  }
  save(run){run.updatedAt=this.now();this.db.prepare('INSERT INTO campaigns VALUES (?,?,?,?) ON CONFLICT(id) DO UPDATE SET state_json=excluded.state_json,updated_at=excluded.updated_at').run(run.id,run.hostId,JSON.stringify(run),run.updatedAt);}
  load(id){const row=this.db.prepare('SELECT state_json FROM campaigns WHERE id=?').get(String(id).toUpperCase());if(!row)throw Error('Campaign not found.');return JSON.parse(row.state_json);}
  member(run,uid){const member=run.party.find(p=>p?.id===uid);if(!member)throw Error('Join this campaign first.');return member;}
  touch(run,uid){this.presence.set(run.id+':'+uid,this.now());}
  online(run,uid){return this.now()-(this.presence.get(run.id+':'+uid)||0)<90000;}
  list(uid){return this.db.prepare('SELECT state_json FROM campaigns ORDER BY updated_at DESC').all().map(r=>JSON.parse(r.state_json)).filter(r=>r.party.some(p=>p?.id===uid)).map(r=>({id:r.id,name:r.name,host:r.hostId===uid,phase:r.phase,stage:r.stage,score:r.score,updatedAt:r.updatedAt}));}
  leaderboard(){
    const players=new Map();
    for(const row of this.db.prepare('SELECT state_json FROM campaigns ORDER BY updated_at DESC').all()){
      const run=JSON.parse(row.state_json);
      if(!(run.score>0))continue;
      for(const member of run.party.filter(Boolean)){
        const entry=players.get(member.id)||{name:member.name,score:0,campaigns:0};
        entry.score+=run.score;entry.campaigns++;players.set(member.id,entry);
      }
    }
    return [...players.values()].sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name)).slice(0,5);
  }
  create(uid,input={}){
    const id=crypto.randomBytes(5).toString('hex').toUpperCase();
    const bossPool=[...CAMPAIGN_BOSS_DECKS];
    const nextBoss=()=>bossPool.splice(randomIndex(bossPool.length),1)[0].id;
    const run={version:1,id,name:String(input.name||'New Expedition').trim().slice(0,60)||'New Expedition',hostId:uid,revision:0,phase:'lobby',stage:0,score:0,attempt:0,history:[],battle:null,party:[null,null,null],
      stages:REGIONS.map((name,index)=>({id:index,name,x:POSITIONS[index][0],y:POSITIONS[index][1],morale:400+index*40,bossDeckId:nextBoss(),buff:copy(BUFFS[randomIndex(BUFFS.length)])}))};
    run.party[0]=this.newMember(uid,input);this.touch(run,uid);this.save(run);return this.view(run,uid);
  }
  newMember(uid,input){const deck=this.makeDeck();return {id:uid,name:String(input.playerName||'Player').slice(0,80),photoURL:normalizeMultiplayerPhoto(input.photoURL),rankElo:Math.max(0,Math.min(5000,Number(input.rankElo)||600)),deck:[...deck],collection:[...deck],embers:0,wards:0,ready:false,purchases:[]};}
  join(uid,id,input={}){
    const run=this.load(id);if(!run.party.some(p=>p?.id===uid)){
      if(run.phase!=='lobby')throw Error('This saved party is reserved for its original players.');
      const index=run.party.indexOf(null);if(index<0)throw Error('The three human seats are full.');
      run.party[index]=this.newMember(uid,input);run.revision++;this.save(run);
    }
    this.touch(run,uid);this.settle(run);return this.view(run,uid);
  }
  get(uid,id){const run=this.load(id);this.member(run,uid);this.touch(run,uid);this.settle(run);return this.view(run,uid);}
  settle(run){
    if(run.phase!=='battle'||!run.battle)return;
    const state=this.readBattle(run.battle.matchId);if(!state?.outcome)return;
    const won=Number(state.outcome.winner)===0;
    const morale=Math.max(0,Math.round(state.moralePressure?.morale?.[0]||0));
    const speed=Math.max(0,24-Number(state.turn||24))*25;
    const points=won?1000+(run.stage+1)*100+morale*2+speed:0;
    const reward={matchId:run.battle.matchId,stage:run.stage,won,points,embers:Math.floor(points/10),morale,turns:state.turn,breakdown:{victory:won?1000:0,stage:won?(run.stage+1)*100:0,morale:won?morale*2:0,speed:won?speed:0}};
    run.history.push(reward);run.score+=points;run.lastResult=reward;run.battle=null;
    for(const member of run.party.filter(Boolean)){member.ready=false;member.embers+=reward.embers;member.purchases=[];}
    if(won){run.phase='shop';run.offers=Array.from({length:3},(_,i)=>({id:'card-'+i,kind:'card',cardId:this.cardPool[randomIndex(this.cardPool.length)],price:60}));run.offers.push({id:'ward',kind:'ward',name:'Party Ward',price:100});}
    else run.phase='map';
    run.revision++;this.save(run);
  }
  settleMatch(state){
    if(!state?.campaign?.id || !state.outcome)return;
    const run=this.load(state.campaign.id);
    if(run.battle?.matchId===state.matchId)this.settle(run);
  }
  view(run,uid){
    const member=this.member(run,uid),view=copy(run);delete view.battle;
    delete view.companionDecks;
    view.stages.forEach((stage,index)=>{const boss=CAMPAIGN_BOSS_DECKS.find(d=>d.id===(stage.bossDeckId||('boss-'+String(index+1).padStart(2,'0'))));stage.bossName=boss.name;stage.bossDescription=boss.description;});
    view.selfId=uid;view.isHost=uid===run.hostId;
    view.party=run.party.map(p=>p?{id:p.id,name:p.name,photoURL:p.photoURL,rankElo:p.rankElo,ready:p.ready,online:this.online(run,p.id),deckCount:p.deck.length,wards:p.wards}:null);
    view.inventory=copy(member);
    if(run.battle){view.matchId=run.battle.matchId;const credential=run.battle.players.find(p=>p.playerId===uid);if(credential)view.credential={...credential,matchId:run.battle.matchId,queueMode:'freeplay'};}
    return view;
  }
  action(uid,id,input={}){
    const run=this.load(id),member=this.member(run,uid);this.touch(run,uid);this.settle(run);
    if(input.revision!==run.revision)throw Error('Campaign changed. Refresh and try again.');
    const host=()=>{if(run.hostId!==uid)throw Error('Only the host can do that.');};
    if(input.type==='ready'){
      if(!['lobby','map','shop'].includes(run.phase))throw Error('Cannot change readiness now.');
      member.ready=!member.ready;
    }else if(input.type==='confirm'){
      host();if(run.phase!=='lobby')throw Error('Campaign is already confirmed.');
      if(!run.party.filter(Boolean).every(p=>p.ready))throw Error('Every human player must be ready.');
      run.phase='map';for(const p of run.party.filter(Boolean))p.ready=false;
    }else if(input.type==='start'){
      host();if(run.phase!=='map')throw Error('The party is not at a stage checkpoint.');
      if(!run.party.filter(Boolean).every(p=>p.ready&&this.online(run,p.id)))throw Error('Every party member must rejoin and be ready.');
      run.attempt++;run.battle=this.startBattle(copy(run));run.phase='battle';
    }else if(input.type==='buy'){
      if(run.phase!=='shop'||member.ready)throw Error('Shop purchases are closed.');
      const offer=run.offers.find(o=>o.id===input.offerId);
      if(!offer||member.purchases.includes(offer.id))throw Error('Offer is unavailable.');
      if(member.embers<offer.price)throw Error('Not enough Embers.');
      member.embers-=offer.price;member.purchases.push(offer.id);
      if(offer.kind==='card')member.collection.push(offer.cardId);else member.wards++;
    }else if(input.type==='equip'){
      if(!['shop','map'].includes(run.phase)||member.ready)throw Error('Unready before editing your campaign deck.');
      const index=Number(input.index),cardId=String(input.cardId);
      if(!Number.isInteger(index)||index<0||index>=40)throw Error('Choose a deck slot.');
      const owned=member.collection.filter(id=>id===cardId).length,used=member.deck.filter(id=>id===cardId).length;
      if(owned<=used)throw Error('No unequipped copy of that card.');
      member.deck[index]=cardId;
    }else if(input.type==='continue'){
      host();if(run.phase!=='shop'||!run.party.filter(Boolean).every(p=>p.ready))throw Error('Everyone must finish shopping first.');
      run.stage++;run.phase=run.stage>=run.stages.length?'complete':'map';
      for(const p of run.party.filter(Boolean))p.ready=false;
    }else throw Error('Unknown campaign action.');
    run.revision++;this.save(run);return this.view(run,uid);
  }
}
