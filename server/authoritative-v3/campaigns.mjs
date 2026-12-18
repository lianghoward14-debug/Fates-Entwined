import {campaignFatePercent} from '../../shared/campaign-fate.mjs';
import {assets,count,stock,prices,assetView,useAsset} from '../../shared/expedition-assets.mjs';
import {SUPPORT_COMPANY_CATEGORIES} from '../../shared/support-company.mjs';
import {campaignBossDeck,CAMPAIGN_BOSS_DECKS} from './campaign-boss-decks.mjs';

import {normalizeMultiplayerPhoto} from '../../shared/profile-photo.mjs';

const clearPoints=stage=>1000+(stage+1)*100;
const REGIONS=['Sunlit Coast','Amber Crossing','Pinewatch','Glasswater','Ashen Heights','Moonlit Basin','Winter Crown','The Last Citadel'];
const destinations=[
 'Belize|Yucatan|Havana|Nassau|Kingston|Barbados|Martinique|Trinidad|Panama|Costa Rica|Oaxaca|Veracruz|San Juan',
 'Yukon|Mackenzie|Hudson Bay|Nunavut|Labrador|Baffin Island|Churchill|Yellowknife|Great Bear Lake|Whitehorse|Inuvik|Arctic Bay|Dawson',
 'Atacama|Patagonia|Pampas|Tierra del Fuego|Cusco|Quito|La Paz|Titicaca|Santiago|Mendoza|Valparaiso|Colca Canyon|Cordoba',
 'Transylvania|Danube|Bucharest|Tatras|Krakow|Budapest|Vienna|Lviv|Moldavia|Belgrade|Sofia|Brasov|High Beskids',
 'Sahara|Atlas Mountains|Tunis|Casablanca|Algiers|Tripoli|Cairo|Alexandria|Nile Delta|Siwa Oasis|Fez|Oran',
 'Tarim Basin|Kunlun|Pamir|Kashgar|Turpan|Khotan|Gobi|Altai|Tian Shan|Dunhuang|Samarkand|Issyk Kul',
 'Hokkaido|Honshu|Kyushu|Shikoku|Tokyo|Kyoto|Osaka|Sendai|Nara|Sapporo|Okinawa|Mount Fuji',
 'Tasman Sea|Coral Sea|Fiji|Auckland|Wellington|Sydney|Tasmania|Tonga|Samoa|Vanuatu|Noumea|Solomon Islands'
].flatMap((group,region)=>group.split('|').map((name,i)=>({name,region,dx:((i*23)%81)-40,dy:((i*17)%61)-30})));
function nextRoute(run){
 if(run.upcoming){run.offset=run.upcoming.offset;run.stages=run.upcoming.stages;run.stage=0;delete run.upcoming;return;}
 const pool=destinations.slice(),bosses=CAMPAIGN_BOSS_DECKS.slice();
 run.offset=(run.offset||0)+8;
 run.stages=Array.from({length:8},(_,i)=>({
   id:i,destination:pool.splice(randomIndex(pool.length),1)[0],name:REGIONS[i],
   landscapeId:'igb'+([1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,18,19,20,21,22,23,24][randomIndex(23)]),
   bossDeckId:bosses.splice(randomIndex(bosses.length),1)[0].id,buff:copy(BUFFS[randomIndex(BUFFS.length)])
 }));
 run.stage=0;
}
const POSITIONS=[[10,72],[23,52],[35,65],[44,34],[58,48],[68,23],[80,39],[90,17]];
const BUFFS=[
  null,
  {id:'theft',name:'Night Raiders',description:'Robo en la Noche steals twice from each opposing hand.',doubleTheft:true}
];
const copy=value=>JSON.parse(JSON.stringify(value));
const randomIndex=max=>Math.floor(crypto.getRandomValues(new Uint32Array(1))[0]/4294967296*max);

/** Campaigns own their decks and wallets. Match results, never clients, award rewards. */
// Each completed party turn has equal weight, including turns with a shortened clock.
export function recordCampaignTurn(stats,turn,remaining,limit){
  if(!(limit>0)||!Number.isFinite(remaining)||turn===stats.lastTurn)return;
  stats.lastTurn=turn;
  stats.count=(stats.count||0)+1;
  stats.saved=(stats.saved||0)+Math.min(1,Math.max(0,remaining/limit));
}

export class Campaigns {
  constructor({db,cardPool,starPool=[],makeDeck,startBattle,readBattle,characterPool=[],now=Date.now}){
    Object.assign(this,{db,cardPool,starPool,makeDeck,startBattle,readBattle,characterPool,now});
    db.exec('CREATE TABLE IF NOT EXISTS solo_results (id TEXT PRIMARY KEY, owner TEXT, profile TEXT, score INTEGER)');
    this.presence=new Map();
    db.exec('CREATE TABLE IF NOT EXISTS campaigns (id TEXT PRIMARY KEY, host_id TEXT NOT NULL, state_json TEXT NOT NULL, updated_at INTEGER NOT NULL)');
  }
  heartAvailable(){return randomIndex(10)===0;}
  packGroups(){
      const groups=SUPPORT_COMPANY_CATEGORIES.map(g=>({...g,ids:g.cardIds.filter(id=>this.cardPool.includes(id))})).filter(g=>g.ids.length);
      return groups;
  }
  personalStock(run,p,base){
    const group=p.nextPack && this.packGroups().find(g=>g.id===p.nextPack);
    if(group && base.some(o=>o.id==='pack')){
      base=base.map(o=>o.id==='pack'?{...o,name:group.name+' pack',pool:group.ids}:o);
      delete p.nextPack;
    }
    stock(run,p,base,randomIndex);
  }
  baseStock(){
      const groups=this.packGroups();
      if(groups.length){
        const g=groups[randomIndex(groups.length)];
        return [{id:'pack',kind:'pack',name:g.name+' pack',price:60,pool:g.ids},
          ...[['morale','Fresh reserves',40],['fate','Forward position',75],['hand','Extra provisions',55],...(this.heartAvailable()?[['heart','Medical Supplies',100]]:[])].map(([id,name,price])=>({id,kind:id,name,price}))];
      }
    }
  restock(run){
    run.offers=this.baseStock()||[];
    for(const p of run.party.filter(Boolean)){p.rerolls=0;this.personalStock(run,p,run.offers);}
  }
  pinStages(run){
    for(const p of run.party.filter(Boolean)){
      p.assets??={};
      if(!p.stock&&run.offers?.length){
        const old=p.purchases;stock(run,p,run.offers,randomIndex);p.purchases=old;
      }
    }
    run.endurance??=5;
    const size=run.party.filter(Boolean).length;
    run.stages.forEach((stage,index)=>{
      stage.style??=['balanced','cautious','reckless','methodical','adaptive','disciplined','disruptive','resourceful'][randomIndex(8)];
      stage.morale=100*(size+1);
      stage.fatePercent=campaignFatePercent(run.offset,index);
      if(stage.buff?.zoneMultiplier)stage.buff=null;
      stage.landscapeId||=['igb1','igb3','igb4','igb2','igb5','igb6','igb7','igb8'][index%8];
      if(!stage.bossCharacterName && this.characterPool.length){
        const seed=Array.from(run.id).reduce((n,c)=>n+c.charCodeAt(0),0);
        const character=this.characterPool[(seed+(run.offset||0)*13+index*31)%this.characterPool.length];
        stage.bossCharacterName=character.name;stage.bossPhotoURL=character.photoURL;
      }
    });
    if(run.party.some(p=>p&&count(p,'map'))&&!run.upcoming){
      const future={id:run.id,party:[],offset:run.offset};nextRoute(future);this.pinStages(future);
      run.upcoming={offset:future.offset,stages:future.stages};
    }
    return run;
  }
  save(run){this.pinStages(run);run.updatedAt=this.now();this.db.prepare('INSERT INTO campaigns VALUES (?,?,?,?) ON CONFLICT(id) DO UPDATE SET state_json=excluded.state_json,updated_at=excluded.updated_at').run(run.id,run.hostId,JSON.stringify(run),run.updatedAt);}
  load(id){const row=this.db.prepare('SELECT state_json FROM campaigns WHERE id=?').get(String(id).toUpperCase());if(!row)throw Error('Campaign not found.');const run=this.pinStages(JSON.parse(row.state_json));
    if(run.phase==='complete'&&run.stage>=7&&run.endurance!==0){
      nextRoute(run);run.phase='map';this.restock(run);
      for(const p of run.party.filter(Boolean)){p.ready=false;p.purchases=[];}
      run.revision++;this.save(run);
    }
    if(!JSON.parse(row.state_json).party[0].stock&&run.party[0].stock)this.save(run);
    if(run.version===1&&run.stage===0&&['lobby','map'].includes(run.phase)&&!run.offers?.length){
      this.restock(run);
      for(const p of run.party.filter(Boolean))p.embers+=100;
      run.version=2;run.revision++;this.save(run);
    }
    return run;}
  member(run,uid){const member=run.party.find(p=>p?.id===uid);if(!member)throw Error('Join this campaign first.');return member;}
  touch(run,uid){this.presence.set(run.id+':'+uid,this.now());}
  online(run,uid){
    const seen=this.presence.get(run.id+':'+uid);
    return !run.sessionClosed && seen!=null && this.now()-seen<90000;
  }
  atLimit(uid){
    return this.db.prepare("SELECT count(*) AS n FROM campaigns WHERE host_id=? AND json_extract(state_json,'$.party[1]') IS NOT NULL").get(uid).n>=5;
  }
  list(uid){return this.db.prepare('SELECT state_json FROM campaigns ORDER BY updated_at DESC').all().map(r=>JSON.parse(r.state_json)).filter(r=>r.party[1]||r.hostId===uid).map(r=>({member:r.party.some(p=>p?.id===uid),id:r.id,name:r.name,host:r.hostId===uid,
      party:r.party.filter(Boolean).map(m=>({name:m.name,photoURL:m.photoURL,host:m.id===r.hostId})),
      marks:r.party.find(m=>m?.id===uid)?.marks??r.party.find(m=>m?.id===uid)?.embers??r.party[0].embers,phase:r.phase,stage:(r.offset||0)+r.stage,score:r.score,updatedAt:r.updatedAt}));}
  openCampaigns(uid){
    const rooms=[];
    for(const row of this.db.prepare("SELECT state_json FROM campaigns WHERE json_extract(state_json,'$.phase')='lobby' ORDER BY updated_at DESC").iterate()){
      const r=JSON.parse(row.state_json),party=r.party.filter(Boolean);
      const returning=party.some(p=>p.id===uid);
      if(r.sessionClosed||uid===r.hostId||!r.listed||!this.online(r,r.hostId))continue;
      if(!returning&&(r.resumePhase||party.length>=3||(!party[1]&&this.atLimit(r.hostId))))continue;
      const host=party.find(p=>p.id===r.hostId);
      rooms.push({rejoin:returning,id:r.id,name:r.name,host:host.name,photoURL:host.photoURL,count:party.length});
    }
    return rooms;
  }
  leaderboard(){
    const players=new Map();
    for(const r of this.db.prepare('SELECT * FROM solo_results WHERE score>0').all()){
      const entry=players.get(r.owner)||{...JSON.parse(r.profile),score:0,campaigns:0};
      entry.score+=r.score;entry.campaigns++;players.set(r.owner,entry);
    }
    for(const row of this.db.prepare('SELECT state_json FROM campaigns ORDER BY updated_at DESC').all()){
      const run=JSON.parse(row.state_json);
      if(!run.party[1]||!(run.score>0))continue;
      for(const member of run.party.filter(Boolean)){
        const entry=players.get(member.id)||{name:member.name,photoURL:normalizeMultiplayerPhoto(member.photoURL),score:0,campaigns:0};
        entry.score+=run.score;entry.campaigns++;players.set(member.id,entry);
      }
    }
    return [...players.values()].sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name)).slice(0,5);
  }
  create(uid,input={}){
    if(this.atLimit(uid)&&!input.soloOnly)throw Error('You can only host 5 multiplayer campaigns.');
    const id=crypto.randomUUID().replaceAll('-','').slice(0,10).toUpperCase();
    const bossPool=[...CAMPAIGN_BOSS_DECKS];
    const nextBoss=()=>bossPool.splice(randomIndex(bossPool.length),1)[0].id;
    const run={version:2,id,soloOnly:!!input.soloOnly,listed:!input.soloOnly&&input.listed===true,name:String(input.name||'New Expedition').trim().slice(0,60)||'New Expedition',hostId:uid,revision:0,phase:'lobby',stage:0,score:0,attempt:0,history:[],battle:null,party:[null,null,null],
      stages:REGIONS.map((name,index)=>({id:index,name,x:POSITIONS[index][0],y:POSITIONS[index][1],bossDeckId:nextBoss(),buff:copy(BUFFS[randomIndex(BUFFS.length)])}))};
    run.party[0]=this.newMember(uid,input);this.restock(run);this.touch(run,uid);this.save(run);return this.view(run,uid);
  }
  newMember(uid,input){const deck=this.makeDeck();return {id:uid,name:String(input.playerName||'Player').slice(0,80),photoURL:normalizeMultiplayerPhoto(input.photoURL),rankElo:Math.max(0,Math.min(5000,Number(input.rankElo)||600)),deck:[...deck],collection:[...deck],embers:100,wards:0,ready:false,purchases:[]};}
  join(uid,id,input={}){
    const run=this.load(id);
    if(run.sessionClosed)throw Error('Wait for the host to reopen this campaign.');
    if(!run.party.some(p=>p?.id===uid)){
      if(run.soloOnly)throw Error('Singleplayer only.');
      if(!run.party[1]&&this.atLimit(run.hostId))throw Error('You can only host 5 multiplayer campaigns.');
      if(run.resumePhase||run.phase!=='lobby')throw Error('This saved party is reserved for its original players.');
      if(run.listed&&!this.online(run,run.hostId))throw Error('The host is offline. Refresh the list.');
      const index=run.party.indexOf(null);if(index<0)throw Error('The three human seats are full.');
      run.party[index]=this.newMember(uid,input);
      if(index===1)for(const p of run.party.filter(Boolean))stock(run,p,run.offers,randomIndex);
      else stock(run,run.party[index],run.offers,randomIndex);
      run.revision++;this.save(run);
    }
    const member=this.member(run,uid);
    if(member.away){delete member.away;this.save(run);}
    this.touch(run,uid);this.settle(run);return this.view(run,uid);
  }
  get(uid,id){const run=this.load(id);const member=this.member(run,uid);
    // A late poll must not undo a completed Save & Close.
    if(!member.away&&!run.sessionClosed)this.touch(run,uid);
    this.settle(run);return this.view(run,uid);
  }
  settle(run){
    if(run.phase!=='battle'||!run.battle)return;
    const state=this.readBattle(run.battle.matchId);if(!state?.outcome)return;
    const won=state.outcome.winner===0;
    const morale=Math.max(0,Math.round(state.moralePressure?.morale?.[0]||0));
    const timing=state.campaignSpeed;
    const average=timing?.count ? timing.saved/timing.count : 0;
    const speed=Math.round(600*average);
    const stage=(run.offset||0)+run.stage;
    const full=clearPoints(stage)+morale*2+speed;
    const points=won?full:Math.floor(full/4);
    const credit=n=>won?n:Math.floor(n/4);
    const breakdown={victory:credit(1000),stage:credit((stage+1)*100),morale:credit(morale*2)};
    // Round once on the total, keeping the displayed rows additive.
    breakdown.speed=points-breakdown.victory-breakdown.stage-breakdown.morale;
    const reward={forfeit:state.outcome.type==='CONCEDED',matchId:run.battle.matchId,stage:(run.offset||0)+run.stage,won,points,embers:Math.floor(points/10),morale,turns:state.turn,speedPercent:Math.round(average*100),timedTurns:timing?.count||0,breakdown};
    for(const p of run.party.filter(Boolean)){p.nextBuffs=[];p.scouted=false;}
    reward.starReward=won && (stage+1)%8===0;
    run.history.push(reward);run.score+=points;run.lastResult=reward;run.battle=null;
    for(const member of run.party.filter(Boolean)){member.ready=false;
      member.stageCards=[];
      if(won){
        const pool=[...new Set(reward.starReward?this.starPool:this.cardPool)];
        while(pool.length && member.stageCards.length<(reward.starReward?1:3)){
          const [card]=pool.splice(randomIndex(pool.length),1);
          member.stageCards.push(card);
          if(reward.starReward)member.collection.push(card);
          else member.collection.push(card,card,card);
        }
      }
      member.assetIncome=won?Math.min(30,Math.floor(member.embers*count(member,'interest')/20)):30*count(member,'insurance');
      member.embers+=reward.embers+member.assetIncome;if(won)member.purchases=[];}
    if(won){run.phase='shop';if(run.stage===7){nextRoute(run);run.newRoute=true;}run.offers=[];}
    else {
      const rescue=run.party.find(p=>p&&count(p,'extract'));
      if(rescue){rescue.assets.extract--;reward.rescued=true;}else run.endurance--;
      run.phase=run.endurance<=0?'failed':'map';
    }
    if(won){
      this.restock(run);
    }
    run.revision++;this.save(run);
  }
  settleMatch(state){
    if(!state?.campaign?.id || !state.outcome)return;
    if(!this.db.prepare('SELECT id FROM campaigns WHERE id=?').get(state.campaign.id))return;
    const run=this.load(state.campaign.id);
    if(run.battle?.matchId===state.matchId)this.settle(run);
  }
  view(run,uid){
    const member=this.member(run,uid),view=copy(this.pinStages(run));delete view.battle;
    delete view.companionDecks;delete view.upcoming;delete view.trades;
    view.assetInfo=assetView(run,member);
    view.assetInfo.groups=this.packGroups().map(({id,name,ids})=>({id,name,size:ids.length}));
    view.clearPoints=clearPoints((run.offset||0)+run.stage);view.offers=prices(run,member);
    const target=run.stage+(run.phase==='shop'&&!run.newRoute?1:0);
    if(count(member,'map'))view.forecast=[...run.stages.slice(target),...run.upcoming.stages].slice(0,8);
    if(count(member,'intel'))view.intelDeck=campaignBossDeck(run.stages[target].bossDeckId);
    if(!count(member,'map'))for(const stage of view.stages)delete stage.style;
    view.stages.forEach((stage,index)=>{const boss=CAMPAIGN_BOSS_DECKS.find(d=>d.id===(stage.bossDeckId||('boss-'+String(index+1).padStart(2,'0'))));stage.landscapeId||=['igb1','igb3','igb4','igb2','igb5','igb6','igb7','igb8'][index%8];stage.bossName=boss.name;stage.bossDescription=boss.description;});
    view.selfId=uid;view.isHost=uid===run.hostId;
    view.party=run.party.map(p=>p?{id:p.id,name:p.name,photoURL:p.photoURL,rankElo:p.rankElo,ready:p.ready,online:this.online(run,p.id),deckCount:p.deck.length,wards:p.wards,nextBuffs:p.nextBuffs||[]}:null);
    if(member.scouted&&['map','shop'].includes(run.phase))view.scoutDeck=campaignBossDeck(run.stages[run.stage+(run.phase==='shop'&&!run.newRoute?1:0)].bossDeckId);
    view.inventory=copy(member);view.inventory.marks=member.marks??member.embers;
    if(run.battle){view.matchId=run.battle.matchId;const credential=run.battle.players.find(p=>p.playerId===uid);if(credential)view.credential={...credential,matchId:run.battle.matchId,queueMode:'freeplay'};}
    return view;
  }
  action(uid,id,input={}){
    if(input.type==='detach'&&this.db.prepare('SELECT id FROM solo_results WHERE id=? AND owner=?').get(id,uid))return {detached:true};
    if(input.type==='publishSolo'){
      const {wins,bonus,losses,skippedBonus=0}=input;
      if(!Number.isSafeInteger(skippedBonus)||skippedBonus<0||skippedBonus%100||skippedBonus>wins*100*wins||![wins,bonus,losses].every(Number.isSafeInteger)||wins<0||losses<5||bonus<0||losses>5+6*(wins+1)||bonus>wins*1200+losses*(575+25*wins))throw Error('Invalid expedition result.');
      // Sum 1000 + 100 * stage for stages 1 through wins.
      const score=1050*wins+50*wins*wins+bonus+skippedBonus;
      if(!Number.isSafeInteger(score))throw Error('Invalid score.');
      this.db.prepare('UPDATE solo_results SET score=? WHERE id=? AND owner=? AND score IS NULL').run(score,id,uid);
      if(!this.db.prepare('SELECT id FROM solo_results WHERE id=? AND owner=? AND score=?').get(id,uid,score))throw Error('Invalid solo expedition.');
      return {published:true};
    }
    const run=this.load(id),member=this.member(run,uid);this.settle(run);
    // Use the latest checkpoint for departures, even when two players leave
    // concurrently or one is still editing a deck on an older revision.
    if(input.type==='leave'){
      if(run.phase==='battle')throw Error('Finish the active stage before closing the campaign.');
      if(!member.away){
        member.away=true;
        member.ready=false;
        this.presence.delete(run.id+':'+uid);
        run.sessionClosed=run.party.filter(Boolean).every(p=>p.away);
        if(run.sessionClosed)run.revision++;
        this.save(run);
      }
      return {left:true,closed:!!run.sessionClosed};
    }
    if(input.type==='openSave'){
      const checkpoint=['map','shop'].includes(run.phase);
      const multiplayer=!!run.party[1];
      const occupied=run.party.some(p=>p && p.id!==uid && !p.away && this.online(run,p.id));
      if(uid!==run.hostId && (run.sessionClosed || (checkpoint && !this.online(run,run.hostId)))){
        throw Error('Wait for the host to reopen this campaign.');
      }
      const continuing=member.away && !run.sessionClosed && run.party.some(p=>p && !p.away);
      if(multiplayer && checkpoint && uid===run.hostId && !continuing && !occupied){
        run.revision++;
        run.resumePhase=run.phase;
        run.phase='lobby';
        run.listed=true;
        for(const p of run.party.filter(Boolean))p.ready=false;
      }
      delete run.sessionClosed;
      delete member.away;
      this.touch(run,uid);
      this.save(run);
      return this.view(run,uid);
    }
    if(input.type!=='delete' && (run.sessionClosed||member.away))throw Error('Rejoin this campaign first.');
    if(input.type!=='delete')this.touch(run,uid);
    if(input.type==='delete'){
      if(run.phase==='battle')throw Error('Finish the active stage before deleting this campaign.');
      if(uid!==run.hostId)throw Error('Only the host can delete this campaign.');

      this.db.prepare('DELETE FROM campaigns WHERE id=?').run(run.id);return {deleted:true};
    }
    if(input.revision!==run.revision)throw Error('Campaign changed. Refresh and try again.');
    const host=()=>{if(run.hostId!==uid)throw Error('Only the host can do that.');};
    if(input.type==='detach'){
      host();if(!member.ready||run.party[1]||run.phase!=='lobby')throw Error('Party changed. Refresh the lobby.');
      this.db.prepare('INSERT OR IGNORE INTO solo_results VALUES(?,?,?,NULL)').run(run.id,uid,JSON.stringify({name:member.name,photoURL:member.photoURL}));
      this.db.prepare('DELETE FROM campaigns WHERE id=?').run(run.id);
      return {detached:true};
    }
    if(input.type==='reopen'){
      host();
      if(!run.party[1]||!['map','shop'].includes(run.phase))throw Error('This campaign cannot reopen now.');
      run.resumePhase=run.phase;
      run.listed=true;
      run.phase='lobby';
      for(const p of run.party.filter(Boolean))p.ready=false;
    }else if(input.type==='ready'){
      if(!['lobby','map','shop'].includes(run.phase))throw Error('Cannot change readiness now.');
      member.ready=!member.ready;
    }else if(input.type==='confirm'){
      host();if(run.phase!=='lobby')throw Error('Campaign is already confirmed.');
      if(!run.party.filter(Boolean).every(p=>p.ready))throw Error('Every human player must be ready.');
      if(run.resumePhase&&!run.party.filter(Boolean).every(p=>this.online(run,p.id)))throw Error('Wait for your original party to rejoin.');
      run.phase=run.resumePhase||'map';delete run.resumePhase;
      for(const p of run.party.filter(Boolean))p.ready=false;
    }else if(input.type==='start'){
      host();if(run.phase!=='map')throw Error('The party is not at a stage checkpoint.');
      if(!run.party.filter(Boolean).every(p=>p.ready&&this.online(run,p.id)))throw Error('Every party member must rejoin and be ready.');
      run.attempt++;run.battle=this.startBattle(copy(run));run.phase='battle';
    }else if(input.type==='asset'){
      useAsset(run,member,input,{
        groups:this.packGroups(),
        reroll:()=>this.personalStock(run,member,this.baseStock()),
        skip:()=>{
          const stage=(run.offset||0)+run.stage,points=clearPoints(stage);
          const reward={stage,won:true,skipped:true,points,embers:0,breakdown:{victory:1000,stage:points-1000,morale:0,speed:0}};
          run.score+=points;run.history.push(reward);run.lastResult=reward;
          if(run.stage===7)nextRoute(run);else run.stage++;
        },
        change:()=>{
          const st=run.stages[run.stage],pool=CAMPAIGN_BOSS_DECKS.filter(d=>d.id!==st.bossDeckId);
          st.bossDeckId=pool[randomIndex(pool.length)].id;delete st.style;
          const characters=this.characterPool.filter(c=>c.name!==st.bossCharacterName);
          if(characters.length){const c=characters[randomIndex(characters.length)];st.bossCharacterName=c.name;st.bossPhotoURL=c.photoURL;}
        }
      });
    }else if(input.type==='buy'){
      if(!['shop','map'].includes(run.phase)||!run.offers?.length||member.ready)throw Error('Shop purchases are closed.');
      const offer=prices(run,member).find(o=>o.id===input.offerId);
      if(!offer||offer.reserved||member.purchases.includes(offer.id))throw Error('Offer is unavailable.');
      if(member.embers<offer.price)throw Error('Not enough Marks.');
      member.embers-=offer.price;member.purchases.push(offer.id);
      const asset=assets[offer.kind];
      if(asset){
        if(asset.cap&&count(member,offer.kind)>=asset.cap)throw Error('Upgrade limit reached.');
        member.assets[offer.kind]=count(member,offer.kind)+1;
      }else if(offer.kind==='card')member.collection.push(offer.cardId);
      else if(offer.kind==='ward')member.wards++;
      else if(offer.kind==='heart')run.endurance++;
      else if(offer.kind==='scout')member.scouted=true;
      else if(offer.kind==='pack'){
        member.packCards=Array.from({length:3},()=>offer.pool[randomIndex(offer.pool.length)]);
        member.packCopies=3;
        for(const id of member.packCards)member.collection.push(id,id,id);
      }else (member.nextBuffs??=[]).push(offer.kind);
    }else if(input.type==='saveDeck'){
      if(!['map','shop'].includes(run.phase)||member.ready)throw Error('Unready before editing your campaign deck.');
      if(!Array.isArray(input.deck)||input.deck.length!==40)throw Error('Choose exactly 40 cards.');
      const available=member.collection.slice();
      for(const id of input.deck){
        const index=available.indexOf(id);
        if(index<0)throw Error('Not enough copies in your campaign collection.');
        available.splice(index,1);
      }
      member.deck=input.deck.slice();
    }else if(input.type==='equip'){
      if(!['shop','map'].includes(run.phase)||member.ready)throw Error('Unready before editing your campaign deck.');
      const index=Number(input.index),cardId=String(input.cardId);
      if(!Number.isInteger(index)||index<0||index>=40)throw Error('Choose a deck slot.');
      const owned=member.collection.filter(id=>id===cardId).length,used=member.deck.filter(id=>id===cardId).length;
      if(owned<=used)throw Error('No unequipped copy of that card.');
      member.deck[index]=cardId;
    }else if(input.type==='continue'){
      host();if(run.phase!=='shop'||!run.party.filter(Boolean).every(p=>p.ready))throw Error('Everyone must finish shopping first.');
      for(const p of run.party.filter(Boolean))p.packCards=[];if(!run.newRoute)run.stage++;delete run.newRoute;run.phase='map';
      for(const p of run.party.filter(Boolean))p.ready=false;
    }else throw Error('Unknown campaign action.');
    run.revision++;this.save(run);return this.view(run,uid);
  }
}
