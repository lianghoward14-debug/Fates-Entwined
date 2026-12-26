(function(){
'use strict';
const KEY='fate_challenger_war_event_v2',OLD='fate_challenger_war_event_v1',RECEIPTS='fate_war_reward_receipts_v1',MATCH_RECEIPTS='fate_war_match_reward_receipts_v1',SIMBACKUP='fate_war_simulation_backup_v1',DURATION=86400000,POST_WAR_DURATION=86400000,LIMIT=3;
const storageKey=base=>typeof _fateStorageKey==='function'?_fateStorageKey(base):base;
const MAPS=window.FateWarfrontMaps;
const ZONES=[['north-gate','01','Verdun Heights',21,28],['silver-crossing','02','Marne Crossing',75,27],['heartland','03','Champagne Heartland',49,49],['sunken-road','04','Somme Sunken Road',27,73],['crown-reach','05','Argonne Reach',78,73]].map(x=>({id:x[0],no:x[1],name:x[2],x:x[3],y:x[4]}));
const TEAMS={a:{name:'The Neo Comintern'},b:{name:'The Free World'}},AWARDS=[['fate','∆','Decisive Force','Highest fate differential in a victory','fateDifferential','max'],['speed','⌁','Lightning Victory','Fastest match victory','durationMs','min'],['consolidation','◇','Master of Position','Most consolidations in a victory','consolidations','max']].map(x=>({id:x[0],icon:x[1],name:x[2],copy:x[3],metric:x[4],mode:x[5]}));
const HIDDEN_MEDALS={firstWar:1,fiveWars:6,fiveWins:13,tenWins:4,twentyFiveWins:45,fiftyWins:50,fateLeader:22,differentialLeader:39};
const esc=v=>String(v==null?'':v).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c])),clone=v=>JSON.parse(JSON.stringify(v)),opposite=t=>t==='a'?'b':'a';
const landscapes=()=>window.LANDSCAPES?Object.values(window.LANDSCAPES):[],cards=()=>typeof CARDS!=='undefined'&&Array.isArray(CARDS)?CARDS:(window.CARDS||[]);
let loadedStorageKey=storageKey(KEY),state=load(),selectedTeam=null,selectedZoneId='heartland',warPage='briefing',drawer='',archiveCode='',banSearch='',ticker=null,replayTicker=null,selectedMatchId='',replayView=null,replayGameBackup=null,replaySessionGame=null,replayPhase7Controller=null,replayPhase7AdapterView=null,remotePushTimer=null,remotePushBusy=false,remotePushQueued=false,remotePullBusy=false,lastUiSnapshot=null,postWarMap=false,renderFx={zones:{},scoreA:false,scoreB:false,newDispatch:false};
let deploymentPending=null;
let releasedWarfrontSeat=null;
let remoteWriteVersion=0,remoteAcknowledgedVersion=0;
let remoteWriteGeneration=0;
function resetRemoteWritesIfNeeded(){if(remoteWriteGeneration===remoteGeneration)return;remoteWriteGeneration=remoteGeneration;remoteWriteVersion=0;remoteAcknowledgedVersion=0;remotePushQueued=false;if(remotePushTimer)clearTimeout(remotePushTimer);remotePushTimer=null;}
let remoteGeneration=0,remoteLastSuccess=0,remoteError='',simulationSession=false,acceptedRemoteRevision=-1;
async function warfrontRequest(route,options={}){
  const controller=new AbortController();let timer;
  try{return await Promise.race([
    window.FateOnline.flyApiRequest(route,{...options,signal:controller.signal}),
    new Promise((_,reject)=>{timer=setTimeout(()=>{controller.abort();reject(new Error('Warfront connection timed out. Retrying automatically.'));},12000);})
  ]);}finally{clearTimeout(timer);}
}
function warfrontSyncNotice(){
  if(simulationSession)return '<div role="status">SIMULATION · Local preview only <button onclick="exitWarfrontSimulation()">Return to live Warfront</button></div>';
  if(remoteError)return '';
  if(!remoteLastSuccess)return '<div role="status">Connecting to live Warfront…</div>';
  return '';
}
function landscape(n,i){const l=landscapes();return clone(l.length?l[(n*5+i*7)%l.length]:{id:'igb'+((n+i)%20+1),shortName:'Classified Landscape',description:'Landscape intelligence unavailable.'});}
function fresh(n,archives,lastResult){n=Math.max(1,+n||1);const selected=MAPS.pickLandscapes(landscapes());return MAPS.apply({version:2,sequence:n,mapCode:'WF-'+String(n).padStart(2,'0')+'-'+Math.random().toString(36).slice(2,5).toUpperCase(),status:'enrollment',createdAt:Date.now(),startedAt:0,endsAt:0,nextTeam:null,teams:clone(TEAMS),zones:ZONES.map((z,i)=>({id:z.id,a:null,b:null,matches:[],landscape:selected[i]||landscape(n,i),bans:{a:[],b:[]},bansLocked:{a:false,b:false}})),archives:(archives||[]).slice(0,30),lastResult:lastResult||null,postWarUntil:lastResult?Math.max(+lastResult.completedAt||0,Date.now())+POST_WAR_DURATION:0},MAPS.pick(lastResult?.mapId));}
function normalize(s){if(!s||!Array.isArray(s.zones)||s.zones.length!==5)return null;s.version=2;s.teams=clone(TEAMS);s.archives=Array.isArray(s.archives)?s.archives:[];s.zones.forEach((z,i)=>{z.matches=Array.isArray(z.matches)?z.matches:[];z.landscape=z.landscape||landscape(s.sequence,i);z.bans=z.bans||{a:[],b:[]};z.bansLocked=z.bansLocked||{a:false,b:false};z.activeMatch=z.activeMatch&&z.activeMatch.matchId?z.activeMatch:null;});MAPS.apply(s,MAPS.get(s.mapId));return s;}
function load(){try{const n=normalize(JSON.parse(localStorage.getItem(storageKey(KEY))||'null'));if(n)return n;const o=JSON.parse(localStorage.getItem(storageKey(OLD))||'null');if(o){const s=fresh(o.sequence||1,[]);Object.assign(s,o,{version:2,zones:s.zones});s.zones.forEach((z,i)=>Object.assign(z,o.zones&&o.zones[i]||{}));return s;}}catch(e){}return fresh(1,[]);}
function save(opts={}){try{localStorage.setItem(storageKey(KEY),JSON.stringify(state));}catch(e){}window.dispatchEvent(new CustomEvent('fate-war-event-updated',{detail:{state}}));if(opts.remote!==false)scheduleRemotePush();}
function onlineIdentity(){const signedIn=window.FATE_ONLINE?.user;if(signedIn?.uid)return signedIn;try{return window.FateOnline?.getEphemeralMultiplayerGuestUser?.()||null;}catch(e){return null;}}
function remoteEligible(){const api=window.FateOnline,u=onlineIdentity();return!!(u&&u.uid&&typeof api?.flyApiRequest==='function'&&!simulationSession);}
function remoteCopy(value){const next=clone(value),compactMatch=m=>{if(!m||typeof m!=='object'||!m.replay)return;const replay=m.replay;if(replay.storageKey)return;if(!Array.isArray(replay.actions)){delete m.replay;return;}/* Keep every action; server storage enforces the byte limit. */},strip=r=>{if(r&&typeof r==='object'){delete r.localReward;(r.zones||[]).forEach(z=>(z.matches||[]).forEach(compactMatch));}};(next.zones||[]).forEach(z=>(z.matches||[]).forEach(compactMatch));strip(next.lastResult);(next.archives||[]).forEach(strip);return next;}
function adoptRemoteState(value){if(!remoteEligible())return false;const next=normalize(clone(value));if(!next)return false;if(Number(next._syncRevision||0)<acceptedRemoteRevision)return false;acceptedRemoteRevision=Number(next._syncRevision||0);const visual=value=>JSON.stringify(remoteCopy(value),(key,v)=>key==='_syncRevision'||key==='_updatedAt'?undefined:v),previousVisual=visual(state);if(typeof releasedWarfrontSeat!=='undefined'&&releasedWarfrontSeat?.mapCode===next.mapCode){const released=releasedWarfrontSeat;if(next.service?.[released.uid]?.matchIds?.includes(released.matchId))releasedWarfrontSeat=null;else{const zone=next.zones.find(z=>z.id===released.zoneId);if(zone?.[released.team]?.uid===released.uid)zone[released.team]=null;if(zone?.activeMatch?.matchId===released.matchId)zone.activeMatch=null;next.service ||= {};if(state.service?.[released.uid])next.service[released.uid]=clone(state.service[released.uid]);}}const localReplays=new Map();const remember=zones=>(zones||[]).forEach(z=>(z.matches||[]).forEach(m=>{if(m&&m.id&&m.replay)localReplays.set(String(m.id),m.replay);}));remember(state.zones);(state.archives||[]).forEach(r=>remember(r.zones));const restore=zones=>(zones||[]).forEach(z=>(z.matches||[]).forEach(m=>{const replay=localReplays.get(String(m&&m.id||''));if(replay&&!m.replay?.storageKey)m.replay=replay;}));restore(next.zones);(next.archives||[]).forEach(r=>restore(r.zones));if(next.lastResult)next.lastResult.localReward=reward(next.lastResult);(next.archives||[]).forEach(r=>{if(!r.localReward)r.localReward=reward(r);});const visibleChanged=previousVisual!==visual(next);state=next;try{localStorage.setItem(storageKey(KEY),JSON.stringify(state));}catch(e){}window.dispatchEvent(new CustomEvent('fate-war-event-updated',{detail:{state,remote:true}}));if(visibleChanged)rerender();return visibleChanged;}
async function pushRemoteState(){
  resetRemoteWritesIfNeeded();
  if(!remoteEligible())return false;
  if(remotePushBusy){remotePushQueued=true;return false;}
  if(remotePushTimer)clearTimeout(remotePushTimer);remotePushTimer=null;
  remotePushBusy=true;const generation=remoteGeneration,uid=onlineIdentity().uid,writeVersion=remoteWriteVersion;
  try{
    const r=await warfrontRequest('/api/warfront/state',{method:'POST',body:{uid,state:remoteCopy(state)}});
    if(generation!==remoteGeneration||onlineIdentity()?.uid!==uid)return false;
    if(r?.ok)remoteAcknowledgedVersion=writeVersion;
    if(r?.state&&writeVersion===remoteWriteVersion){const noticeChanged=!remoteLastSuccess;remoteLastSuccess=Date.now();remoteError='';const changed=adoptRemoteState(r.state);if(!changed&&noticeChanged)rerender();}
    return !!r?.ok;
  }catch(e){if(generation===remoteGeneration)remoteError=e.message;return false;}
  finally{remotePushBusy=false;if(generation===remoteGeneration&&(remotePushQueued||remoteAcknowledgedVersion<remoteWriteVersion)){remotePushQueued=false;queueRemotePush(remoteError?2000:120);}}
}
function queueRemotePush(delay){if(!remoteEligible())return;if(remotePushTimer)clearTimeout(remotePushTimer);remotePushTimer=setTimeout(()=>{remotePushTimer=null;pushRemoteState();},delay);}
function scheduleRemotePush(){resetRemoteWritesIfNeeded();if(!remoteEligible())return;remoteWriteVersion++;queueRemotePush(120);}
async function pullRemoteState(){
  resetRemoteWritesIfNeeded();
  if(!remoteEligible()||remotePullBusy||remotePushBusy||remotePushTimer)return false;
  if(remoteAcknowledgedVersion<remoteWriteVersion)return pushRemoteState();
  remotePullBusy=true;const generation=remoteGeneration,uid=onlineIdentity().uid,writeVersion=remoteWriteVersion;
  try{
    const r=await warfrontRequest('/api/warfront/state'+(remoteLastSuccess?'?revision='+acceptedRemoteRevision+'&archives='+encodeURIComponent((state.archives||[]).map(r=>r.mapCode).join(',')):''),{method:'GET'});
    if(generation!==remoteGeneration||onlineIdentity()?.uid!==uid)return false;
    if(writeVersion!==remoteWriteVersion||remotePushBusy||remotePushTimer)return false;
    if(r?.profile&&typeof window.fateApplyServerProfileStats==='function')window.fateApplyServerProfileStats(r.profile,{render:false});
    if(r?.state){const noticeChanged=!remoteLastSuccess;remoteLastSuccess=Date.now();remoteError='';if(r.archivesUnchanged)r.state.archives=state.archives;const changed=adoptRemoteState(r.state);if(!changed&&noticeChanged)rerender();return changed;}
    if(r?.unchanged){remoteLastSuccess=Date.now();if(remoteError)remoteError='';return false;}
    if(r?.ok&&!r.state)scheduleRemotePush();
    return false;
  }catch(e){if(generation===remoteGeneration)remoteError=e.message;return false;}
  finally{remotePullBusy=false;}
}
window.refreshFateWarfrontState=()=>pullRemoteState();
window.exitWarfrontSimulation=()=>resetSimulation();
function warProfilePhoto(p,l){const helper=window.FateOnline&&window.FateOnline.profilePhoto;if(l?.profileImg&&typeof helper==='function'){const latest=helper(l);if(latest&&latest!=='blank.png')return String(latest);}try{if(typeof helper==='function'){const src=helper(p||{});if(src&&src!=='[object Object]')return String(src);}}catch(e){}const raw=p&&((p.photoURL)||(p.profileImg))||l&&((l.photoURL)||(l.profileImg));if(typeof raw==='string'&&raw&&raw!=='[object Object]')return raw;if(raw&&typeof raw==='object'){const src=raw.src||raw.url||raw.photoURL;if(typeof src==='string'&&src)return src;}try{if(typeof window.resolveProfileImgSrc==='function'){const src=window.resolveProfileImgSrc(raw,'square')||window.resolveProfileImgSrc(raw,'circle');if(src)return String(src);}}catch(e){}return'blank.png';}
function me(){const o=window.FATE_ONLINE||{},u=onlineIdentity(),p=o.profile||{},l=window.USER_PROFILE||(typeof USER_PROFILE!=='undefined'?USER_PROFILE:{})||{};return{uid:String(u?.uid||'local:'+String(l.username||'player').toLowerCase()),name:String(p.chosenUsername||p.displayName||p.username||l.username||u?.displayName||'Player'),photo:warProfilePhoto(p,l),elo:+l.challengerElo||+p.challengerElo||+p.elo||600};}
function monthlyTeam(){return null;}
function lockMonthlyTeam(team){if(!['a','b'].includes(team))return false;selectedTeam=team;return true;}
function players(){const a=[];state.zones.forEach(z=>['a','b'].forEach(t=>z[t]&&a.push({...z[t],team:t,zoneId:z.id})));for(const entry of Object.values(state.service||{}))if(!a.some(p=>p.uid===entry.uid)){const {matchIds,...p}=entry;a.push(p);}return a;}
function seat(uid){for(const z of state.zones)for(const t of ['a','b'])if(z[t]&&z[t].uid===uid)return{zone:z,team:t,player:z[t]};return null;}
const meta=z=>{const base=ZONES.find(x=>x.id===z.id)||ZONES[0];return {...base,name:z.mapId?MAPS.get(z.mapId).zones[ZONES.indexOf(base)]:(z.name||MAPS.get().zones[ZONES.indexOf(base)])};};
function score(z){let a=0,b=0;(z.matches||[]).forEach(m=>{if(m?.voidedByForfeit)return;const value=Math.max(1,Math.min(5,+m.starValue||1));m.winnerTeam==='a'?a+=value:m.winnerTeam==='b'&&(b+=value);});return{a,b,played:a+b,bonus:a>=2?'a':b>=2?'b':null};}
function telemetry(){const out=[];state.zones.forEach(z=>z.matches.filter(m=>!m.voidedByForfeit&&(!m.forfeitSweep||m.continuationCompleted)&&!m.commendationExcluded).forEach(m=>['a','b'].filter(t=>t===m.winnerTeam).forEach(t=>{const p=m.participants?.[t]||z[t],s=m.playerStats&&m.playerStats[t]||t===m.winnerTeam&&m.stats||{};if(p)out.push({uid:p.uid,name:p.name,photo:p.photo,team:t,totalFateGenerated:+s.totalFateGenerated||0,fateDifferential:+s.fateDifferential||0,durationMs:t===m.winnerTeam?(+s.durationMs||0):0,consolidations:+s.consolidations||0});})));return out;}
function duration(ms){if(!isFinite(ms))return'—';const n=Math.floor(ms/1000);return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');}
function achievements(){const rows=telemetry();return AWARDS.map(a=>{const map=new Map();rows.forEach(r=>{if(a.mode==='min'&&!r[a.metric])return;const v=map.get(r.uid)||{uid:r.uid,name:r.name,photo:r.photo,team:r.team,value:a.mode==='min'?Infinity:0};v.value=a.mode==='min'?Math.min(v.value,r[a.metric]):a.mode==='max'?Math.max(v.value,r[a.metric]):v.value+r[a.metric];map.set(r.uid,v);});const ranked=[...map.values()].filter(x=>isFinite(x.value)).sort((x,y)=>a.mode==='min'?x.value-y.value:y.value-x.value),top=ranked[0],tied=top&&ranked.filter(x=>x.value===top.value).length>1;return{...a,leader:tied?null:top,tied,display:top?(a.id==='speed'?duration(top.value):a.id==='fate'?'+'+top.value+' Fate':top.value+' consolidations'):'Awaiting first result'};});}
function totals(){const r={a:0,b:0,match:{a:0,b:0},award:{a:0,b:0}};state.zones.forEach(z=>{const wins=score(z);for(const team of ['a','b']){r[team]+=wins[team];r.match[team]+=wins[team];}});achievements().forEach(x=>{if(x.leader){r[x.leader.team]+=1;r.award[x.leader.team]+=1;}});return r;}
function participation(){return players().map(p=>{const z=state.zones.find(x=>x.id===p.zoneId),s=score(z),r=telemetry().filter(x=>x.uid===p.uid);const service=state.service?.[p.uid],own=state.zones.flatMap(z=>z.matches.filter(m=>m.participants?.[p.team]?.uid===p.uid)),wins=own.filter(m=>!m.voidedByForfeit&&m.winnerTeam===p.team).length;return{...p,matches:service?service.matchIds.length:s.played,wins:service?wins:s[p.team],losses:service?service.matchIds.length-wins:s[opposite(p.team)],totalFate:r.reduce((n,x)=>n+x.totalFateGenerated,0),fate:r.reduce((n,x)=>n+x.fateDifferential,0),highestFate:r.reduce((n,x)=>Math.max(n,x.totalFateGenerated),0),highestDifferential:r.reduce((n,x)=>Math.max(n,x.fateDifferential),0),consolidations:r.reduce((n,x)=>n+x.consolidations,0),highestConsolidations:r.reduce((n,x)=>Math.max(n,x.consolidations),0),fastest:r.filter(x=>x.durationMs).reduce((n,x)=>Math.min(n,x.durationMs),Infinity)};});}
function archive(reason){const s=totals();return{mapId:state.mapId,mapName:state.mapName,mapCode:state.mapCode,sequence:state.sequence,startedAt:state.startedAt,completedAt:Date.now(),reason,teams:clone(state.teams),score:s,winner:s.a===s.b?'draw':s.a>s.b?'a':'b',players:participation(),zones:clone(state.zones),achievements:clone(achievements()),matches:state.zones.reduce((n,z)=>n+score(z).played,0)};}
function soleLeader(ps,field){const ranked=(ps||[]).filter(x=>(+x[field]||0)>0).sort((a,b)=>(+b[field]||0)-(+a[field]||0)),top=ranked[0];return top&&(!ranked[1]||+ranked[1][field]!==+top[field])?top:null;}
function reward(r){if(window.isFateDevRewardBlocked?.())return null;const mine=r.players.find(p=>p.uid===me().uid);if(!mine)return null;let receipts={};try{receipts=JSON.parse(localStorage.getItem(storageKey(RECEIPTS))||'{}')||{};}catch(e){}if(receipts[r.mapCode])return receipts[r.mapCode];const draw=r.winner==='draw',warWin=!draw&&mine.team===r.winner,packs=warWin?5:3,starlight=warWin?300:200,base=Math.floor(Math.random()*(packs+1)),snow=packs-base,p=window.USER_PROFILE||(typeof USER_PROFILE!=='undefined'?USER_PROFILE:null),medalIds=[];let randomMedalId=null;if(p){p.starlight=(p.starlight||0)+starlight;p.unopenedPacks=(p.unopenedPacks||0)+base;p.unopenedBooster2Packs=(p.unopenedBooster2Packs||0)+snow;if(simulationSession||!remoteEligible()){p.warfrontParticipations=(+p.warfrontParticipations||0)+1;p.warfrontWins=(+p.warfrontWins||0)+(warWin?1:0);p.warfrontLosses=(+p.warfrontLosses||0)+(!draw&&!warWin?1:0);}p.ownedMedals=[...new Set((Array.isArray(p.ownedMedals)?p.ownedMedals:[]).map(Number).filter(x=>Number.isInteger(x)&&x>=1&&x<=100))];p.displayedMedals=Array.isArray(p.displayedMedals)?p.displayedMedals.map(Number).filter(id=>p.ownedMedals.includes(id)).slice(0,3):[];const unlock=id=>{if(!p.ownedMedals.includes(id)){p.ownedMedals.push(id);medalIds.push(id);if(p.displayedMedals.length<3)p.displayedMedals.push(id);}};if(p.warfrontParticipations>=1)unlock(HIDDEN_MEDALS.firstWar);if(p.warfrontParticipations>=5)unlock(HIDDEN_MEDALS.fiveWars);[[5,HIDDEN_MEDALS.fiveWins],[10,HIDDEN_MEDALS.tenWins],[25,HIDDEN_MEDALS.twentyFiveWins],[50,HIDDEN_MEDALS.fiftyWins]].forEach(x=>{if(p.warfrontWins>=x[0])unlock(x[1]);});const fateLead=soleLeader(r.players,'totalFate'),diffLead=soleLeader(r.players,'highestDifferential');if(fateLead&&fateLead.uid===mine.uid)unlock(HIDDEN_MEDALS.fateLeader);if(diffLead&&diffLead.uid===mine.uid)unlock(HIDDEN_MEDALS.differentialLeader);if(warWin){const reserved=new Set(Object.values(HIDDEN_MEDALS)),pool=Array.from({length:50},(_,i)=>i+1).filter(id=>!reserved.has(id)),unowned=pool.filter(id=>!p.ownedMedals.includes(id)),choices=unowned.length?unowned:pool;randomMedalId=choices[Math.floor(Math.random()*choices.length)];unlock(randomMedalId);}if(typeof saveProfile==='function')saveProfile();}const receipt={packs,starlight,base,snow,won:warWin,draw,medalIds,randomMedalId,medalId:randomMedalId||medalIds[0]||null};receipts[r.mapCode]=receipt;localStorage.setItem(storageKey(RECEIPTS),JSON.stringify(receipts));return receipt;}
function rewardOnce(r){
  if(window.isFateDevRewardBlocked?.())return null;
  const mine=r.players.find(player=>player.uid===me().uid);
  if(!mine)return null;
  let receipts={};
  try{receipts=JSON.parse(localStorage.getItem(storageKey(RECEIPTS))||'{}')||{};}catch(e){}
  const p=profile();
  if(p&&(!p.warfrontRewardReceipts||typeof p.warfrontRewardReceipts!=='object'||Array.isArray(p.warfrontRewardReceipts)))p.warfrontRewardReceipts={};
  if(receipts[r.mapCode]){
    if(p&&!p.warfrontRewardReceipts[r.mapCode]){p.warfrontRewardReceipts[r.mapCode]=clone(receipts[r.mapCode]);if(typeof saveProfile==='function')saveProfile();}
    return receipts[r.mapCode];
  }
  if(p&&p.warfrontRewardReceipts[r.mapCode]){
    receipts[r.mapCode]=clone(p.warfrontRewardReceipts[r.mapCode]);
    try{localStorage.setItem(storageKey(RECEIPTS),JSON.stringify(receipts));}catch(e){}
    return receipts[r.mapCode];
  }
  const draw=r.winner==='draw',warWin=!draw&&mine.team===r.winner,packs=warWin?5:3,starlight=warWin?300:200;
  const base=Math.floor(Math.random()*(packs+1)),snow=packs-base,medalIds=[];
  let randomMedalId=null;
  if(p){
    p.starlight=(p.starlight||0)+starlight;p.unopenedPacks=(p.unopenedPacks||0)+base;p.unopenedBooster2Packs=(p.unopenedBooster2Packs||0)+snow;
    if(simulationSession||!remoteEligible()){p.warfrontParticipations=(+p.warfrontParticipations||0)+1;p.warfrontWins=(+p.warfrontWins||0)+(warWin?1:0);p.warfrontLosses=(+p.warfrontLosses||0)+(!draw&&!warWin?1:0);}
    p.ownedMedals=[...new Set((Array.isArray(p.ownedMedals)?p.ownedMedals:[]).map(Number).filter(x=>Number.isInteger(x)&&x>=1&&x<=100))];
    p.displayedMedals=Array.isArray(p.displayedMedals)?p.displayedMedals.map(Number).filter(id=>p.ownedMedals.includes(id)).slice(0,3):[];
    const unlock=id=>{if(!p.ownedMedals.includes(id)){p.ownedMedals.push(id);medalIds.push(id);if(p.displayedMedals.length<3)p.displayedMedals.push(id);}};
    (window.FateWarfrontMedals?.evaluateCampaign(p,r,mine.uid)||[]).forEach(unlock);
    if(p.warfrontParticipations>=1)unlock(HIDDEN_MEDALS.firstWar);
    if(p.warfrontParticipations>=5)unlock(HIDDEN_MEDALS.fiveWars);
    [[5,HIDDEN_MEDALS.fiveWins],[10,HIDDEN_MEDALS.tenWins],[25,HIDDEN_MEDALS.twentyFiveWins],[50,HIDDEN_MEDALS.fiftyWins]].forEach(([count,id])=>{if(p.warfrontWins>=count)unlock(id);});
    const fateLead=soleLeader(r.players,'totalFate'),diffLead=soleLeader(r.players,'highestDifferential');
    if(fateLead&&fateLead.uid===mine.uid)unlock(HIDDEN_MEDALS.fateLeader);
    if(diffLead&&diffLead.uid===mine.uid)unlock(HIDDEN_MEDALS.differentialLeader);
    if(warWin){const reserved=new Set(Object.values(HIDDEN_MEDALS)),pool=Array.from({length:50},(_,i)=>i+1).filter(id=>!reserved.has(id)),unowned=pool.filter(id=>!p.ownedMedals.includes(id)),choices=unowned.length?unowned:pool;randomMedalId=choices[Math.floor(Math.random()*choices.length)];unlock(randomMedalId);}
  }
  const receipt={packs,starlight,base,snow,won:warWin,draw,medalIds,randomMedalId,medalId:randomMedalId||medalIds[0]||null,createdAt:Date.now()};
  receipts[r.mapCode]=receipt;
  if(p){
    p.warfrontRewardReceipts[r.mapCode]=clone(receipt);
    const keys=Object.keys(p.warfrontRewardReceipts).sort((a,b)=>(+p.warfrontRewardReceipts[b]?.createdAt||0)-(+p.warfrontRewardReceipts[a]?.createdAt||0));
    keys.slice(50).forEach(key=>delete p.warfrontRewardReceipts[key]);
    if(typeof saveProfile==='function')saveProfile();
  }
  try{localStorage.setItem(storageKey(RECEIPTS),JSON.stringify(receipts));}catch(e){}
  return receipt;
}
reward=rewardOnce;
function allComplete(){return state.zones.every(z=>score(z).played>=LIMIT&&!z.activeMatch);}
function finish(reason,opts){if(state.status!=='active')return false;const r=archive(reason);r.localReward=rewardOnce(r);state=fresh(state.sequence+1,[r,...state.archives],r);state.postWarUntil=r.completedAt+POST_WAR_DURATION;selectedTeam=null;selectedZoneId='heartland';warPage='briefing';postWarMap=false;drawer='';archiveCode=r.mapCode;save(opts);warSfx('commendation','war-complete',1000);return true;}
function lifecycle(){if(state.status==='active'&&(state.endsAt&&Date.now()>=state.endsAt)){if(!simulationSession)pullRemoteState();else finish(allComplete()?'all-matchups':'timer',{remote:false});}}
const clock=ms=>{const n=Math.max(0,Math.floor(ms/1000));return[Math.floor(n/3600),Math.floor(n%3600/60),n%60].map(v=>String(v).padStart(2,'0')).join(':');};
function warfrontAvatarPhoto(p){
  if(!p)return'blank.png';
  if(p.isAI&&typeof getAIProfileImg==='function'){
    const ai=(typeof getRandomMatchAIOpponents==='function'?getRandomMatchAIOpponents():(typeof AI_OPPONENTS!=='undefined'?AI_OPPONENTS:[])).find(x=>x.name===p.name)||p;
    return getAIProfileImg(ai,'square')||'blank.png';
  }
  return p.photo||p.profileImg||p.photoURL||'blank.png';
}
const avatar=(p,small)=>'<span class="war2-avatar '+(small?'compact':'')+'">'+(p?'<img src="'+esc(warfrontAvatarPhoto(p))+'" style="'+esc(window.FateOnline?.profilePhotoCropStyle?.(p,'center center')||'width:100%;height:100%;object-fit:cover;object-position:center;')+'" alt="" onerror="this.onerror=null;this.src=\'blank.png\'">':'<i>+</i>')+'</span>';
const landscapeArt=l=>{const raw=String(l&&l.id||'igb1'),id=/^igb\d+$/.test(raw)?raw:'igb1',n=Number(id.slice(3));if(id==='igb17')return'igb17/1.png';return n>=1&&n<=16?'optimized/backgrounds/ingamebackgrouds_'+id+'.jpg':'ingamebackgrouds/'+id+'.png';};
const medalName=id=>String((window.FATE_WAR_MEDAL_NAMES||[])[Math.max(1,Math.min(100,+id||1))-1]||('Warfront Medal '+id));
const _warSfxTimes=new Map();
function warSfx(type,key,gap=100){
  const stamp=Date.now(),dedupe=String(key||type),last=+_warSfxTimes.get(dedupe)||0;if(stamp-last<gap)return false;_warSfxTimes.set(dedupe,stamp);
  try{
    const master=typeof _masterVol==='number'?_masterVol:1,menu=typeof _menuVol==='number'?_menuVol:.8,sfx=typeof _sfxVol==='number'?_sfxVol:.8;if(master<=0)return false;
    const ctx=typeof getAudioCtx==='function'?getAudioCtx():new (window.AudioContext||window.webkitAudioContext)(),out=ctx.createGain(),now=ctx.currentTime;
    out.gain.value=Math.min(1.35,master*(type==='deploy'||type==='commendation'?sfx:menu)*2.4);out.connect(typeof window.getFateSfxBus==='function'?window.getFateSfxBus(ctx).input:ctx.destination);
    const tone=(freq,start,dur,gain=.07,wave='triangle',end=freq)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=wave;o.frequency.setValueAtTime(freq,now+start);if(end!==freq)o.frequency.exponentialRampToValueAtTime(end,now+start+dur);g.gain.setValueAtTime(.001,now+start);g.gain.linearRampToValueAtTime(gain,now+start+.012);g.gain.exponentialRampToValueAtTime(.001,now+start+dur);o.connect(g);g.connect(out);o.start(now+start);o.stop(now+start+dur+.02);};
    const noise=(start=.0,dur=.09,freq=900,gain=.12)=>{const buf=typeof window.getCachedFateSfxNoiseBuffer==='function'?window.getCachedFateSfxNoiseBuffer(ctx,dur,2.2,gain):ctx.createBuffer(1,Math.max(1,ctx.sampleRate*dur),ctx.sampleRate),src=ctx.createBufferSource(),filter=ctx.createBiquadFilter();if(typeof window.getCachedFateSfxNoiseBuffer!=='function'){const data=buf.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/data.length,2.2)*gain;}src.buffer=buf;filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=1.5;src.connect(filter);filter.connect(out);src.start(now+start);};
    if(type==='mapOpen'){noise(0,.2,1050,.1);tone(92,0,.28,.13,'sine',42);tone(196,.07,.34,.045);tone(293.66,.15,.34,.045);}
    else if(type==='mapClose'){noise(0,.12,700,.08);tone(280,0,.2,.06,'triangle',105);}
    else if(type==='dossier'){noise(0,.08,720,.15);tone(135,0,.14,.1,'sine',70);tone(392,.055,.25,.045,'sine');}
    else if(type==='archive'){noise(0,.11,620,.13);tone(120,0,.18,.11,'sine',58);tone(523.25,.06,.32,.05,'sine');}
    else if(type==='close'){noise(0,.09,1000,.09);tone(520,.035,.1,.04,'square',170);}
    else if(type==='zone'){tone(175,0,.1,.12,'sine',76);tone(910,.045,.075,.028,'square');}
    else if(type==='team'){tone(146.83,0,.28,.055,'sawtooth');tone(220,.055,.28,.04);tone(293.66,.11,.3,.04);}
    else if(type==='deploy'){tone(88,0,.28,.16,'sine',36);noise(0,.06,820,.24);tone(329.63,.1,.3,.045);tone(493.88,.17,.3,.045);}
    else if(type==='replay'){tone(790,0,.075,.035,'square',410);}
    else if(type==='commendation'){tone(76,0,.34,.15,'sine',34);[261.63,329.63,392,523.25].forEach((f,i)=>tone(f,.06+i*.06,.48,.045));}
    setTimeout(()=>{try{out.disconnect();}catch(e){}},900);return true;
  }catch(e){return false;}
}
let _warfrontMusic=null,_warfrontMusicActive=false,_warfrontMenuTrack=null,_warfrontMenuWasPlaying=false,_warfrontMusicTransition=0;
const warfrontMusicTarget=()=>Math.max(0,Math.min(1,(typeof _musicVol==='number'?_musicVol:.2)*(typeof _masterVol==='number'?_masterVol:1)));
function fadeWarAudio(audio,to,duration,token,done){
  if(!audio)return;const from=Math.max(0,Math.min(1,+audio.volume||0)),started=performance.now(),span=Math.max(1,+duration||1);
  const frame=now=>{if(token!==_warfrontMusicTransition)return;const p=Math.min(1,(now-started)/span),ease=p*p*(3-2*p);try{audio.volume=from+(to-from)*ease;}catch(e){}if(p<1)requestAnimationFrame(frame);else if(typeof done==='function')done();};requestAnimationFrame(frame);
}
function activeScreenId(){return document.querySelector('.screen.active')?.id||'';}
function shouldResumeMenuAfterWarfront(){const id=activeScreenId();return !window.FATE_PENDING_WAR_MATCH&&id!=='s-game'&&id!=='s-win'&&id!==''&&!(typeof _currentScreen!=='undefined'&&_currentScreen==='s-game');}
function setWarfrontMusicActive(active){
  active=!!active;
  if(active===_warfrontMusicActive){
    if(active&&typeof _musicEnabled!=='undefined'&&_musicEnabled&&(!_warfrontMusic||_warfrontMusic.paused)){_warfrontMusicActive=false;return setWarfrontMusicActive(true);}
    if(active&&_warfrontMusic&&!_warfrontMusic.paused)_warfrontMusic.volume=warfrontMusicTarget();
    return;
  }
  _warfrontMusicActive=active;const token=++_warfrontMusicTransition,target=warfrontMusicTarget();
  if(active){
    if(typeof _musicEnabled!=='undefined'&&!_musicEnabled)return;
    _warfrontMenuTrack=typeof _bgMusic!=='undefined'?_bgMusic:null;_warfrontMenuWasPlaying=!!(_warfrontMenuTrack&&!_warfrontMenuTrack.paused);
    if(_warfrontMenuWasPlaying)fadeWarAudio(_warfrontMenuTrack,0,650,token,()=>{try{_warfrontMenuTrack.pause();_warfrontMenuTrack.volume=target;}catch(e){}});
    try{
      if(!_warfrontMusic){_warfrontMusic=new Audio('warfront.mp3');_warfrontMusic.loop=true;_warfrontMusic.preload='auto';_warfrontMusic.addEventListener('error',()=>{if(_warfrontMusicActive&&typeof playBgMusic==='function')playBgMusic();});}
      _warfrontMusic.volume=0;const play=_warfrontMusic.play();if(play&&typeof play.then==='function')play.then(()=>fadeWarAudio(_warfrontMusic,target,1100,token)).catch(()=>{});
    }catch(e){}
  }else{
    const war=_warfrontMusic,menu=_warfrontMenuTrack,wasPlaying=_warfrontMenuWasPlaying;
    if(war)fadeWarAudio(war,0,750,token,()=>{try{war.pause();}catch(e){}});
    setTimeout(()=>{
      if(token!==_warfrontMusicTransition||!wasPlaying||!menu||!shouldResumeMenuAfterWarfront()||(typeof _musicEnabled!=='undefined'&&!_musicEnabled))return;
      // Resume through the music owner; never revive a detached menu track.
      if(typeof playBgMusic==='function')playBgMusic();
    },180);
    _warfrontMenuTrack=null;_warfrontMenuWasPlaying=false;
  }
}
window.setWarfrontMusicActive=setWarfrontMusicActive;
function syncWarfrontMusic(){const screen=document.getElementById('s-challenger'),tab=document.querySelector('.ch-tab.active[data-tab="war"]'),pane=document.querySelector('#ch-content > .ch-tab-pane.active[data-tab="war"]');setWarfrontMusicActive(!!(screen?.classList.contains('active')&&(tab||pane)));}
if(typeof MutationObserver!=='undefined'){
  const installWarMusicObserver=()=>{const root=document.body;if(!root)return;const observer=new MutationObserver(syncWarfrontMusic);observer.observe(root,{subtree:true,attributes:true,attributeFilter:['class','data-active-tab']});syncWarfrontMusic();};
  document.readyState==='loading'?document.addEventListener('DOMContentLoaded',installWarMusicObserver,{once:true}):installWarMusicObserver();
}
function rewardMedals(rw){const ids=[...new Set((rw&&rw.medalIds||[]).map(Number).filter(id=>Number.isInteger(id)&&id>=1&&id<=100))];if(!ids.length)return'';return'<div class="war2-earned-medals">'+ids.map(id=>'<span title="'+esc(medalName(id))+'"><img class="war2-medal-icon" src="'+(id>50?'assets/medals/achievement/medal-'+id+'.svg':'assets/medals/cropped/medal-'+String(id).padStart(2,'0')+'.png')+'" alt=""><b>'+esc(medalName(id))+'</b></span>').join('')+'</div>';}
const stars=(z,team)=>{const limit=(z.matches||[]).length>LIMIT||(z.matches||[]).some(m=>+m.starValue>LIMIT)?5:LIMIT,won=[];(z.matches||[]).forEach(m=>{if(m?.voidedByForfeit||!['a','b'].includes(m?.winnerTeam))return;for(let i=0;i<Math.max(1,Math.min(limit,+m.starValue||1))&&won.length<limit;i++)won.push(m.winnerTeam);});const shown=team?Array.from({length:limit},(_,i)=>i<(won.filter(t=>t===team).length)?team:null):Array.from({length:limit},(_,i)=>won[i]||null);return'<span class="war2-zone-stars" aria-label="'+(team?won.filter(t=>t===team).length:won.length)+' of '+limit+' victories recorded">'+shown.map(t=>'<i class="'+(t?'won team-'+t:'empty')+'" title="'+(t?esc(state.teams[t].name)+' victory':'Unclaimed')+'">★</i>').join('')+'</span>';};
function zoneFx(id){const f=renderFx.zones[id]||{};return(f.star?' war2-star-updated':'')+(f.score?' war2-zone-score-updated':'')+(f.started?' war2-engagement-started':'')+(f.ended?' war2-engagement-ended':'');}
// Short labels are presentation-only; full AI names still identify their gameplay profiles.
function warfrontLineupName(player,fallback){
  const name=String(player?.name||fallback);
  if(!player?.isAI)return name;
  return name.replace(/^(?:Anxiety Wreck|Incelic|Protector of Bird-Kind|Housekeeper|Monarch|Explorer|High Envoy|El Matador|Great Oak Teacher|Poli Sci Major|Postmodernist|Prime Minister|Cheez Its Overlord|Swordsmaster|Twin Monarch|Queen|Diplomat|Fighter|General|Bookworm|Financial Consultant|Codebreaker|Divine Entity|Master of Disguises|ALPINE Scientist|Mastermind|Field Marshall|Commander|Neo Comintern Leader|Comintern Leader|King)\s+/i,'');
}
function objective(z){const m=meta(z),s=score(z),live=!!z.activeMatch,spectate=live?'<button type="button" class="war2-map-spectate" style="--x:'+m.x+'%;--y:'+m.y+'%" onclick="event.stopPropagation();spectateWarfrontMatch(\''+esc(z.id)+'\')" aria-label="Spectate live match in '+esc(m.name)+'"><i></i><span>SPECTATE</span></button>':'';return spectate+'<button data-war-zone="'+esc(z.id)+'" class="war2-objective '+(selectedZoneId===z.id?'selected ':'')+(s.played>=LIMIT?'complete ':'')+(live?'has-live-match':'')+zoneFx(z.id)+'" style="--x:'+m.x+'%;--y:'+m.y+'%" onclick="openWarZone(\''+z.id+'\')" title="Fixed landscape"><span class="war2-zone-players"><span class="team-a"><b>'+esc(warfrontLineupName(z.a,'Open post'))+'</b>'+avatar(z.a,true)+'</span><span class="team-b"><b>'+esc(warfrontLineupName(z.b,'Open post'))+'</b>'+avatar(z.b,true)+'</span></span><span class="war2-objective-ui-filter"><span class="war2-objective-ring"><b>'+m.no+'</b><i>'+s.a+'–'+s.b+'</i></span><span class="war2-objective-name">'+esc(m.name)+'</span>'+stars(z)+'</span></button>';}
function banCardArt(id){const c=cards().find(x=>String(x.id)===String(id)),src=c&&(c.img||c.image||c.art);return'<span class="war2-ban-card" title="'+esc(c?.name||id)+'">'+(src?'<img src="'+esc(src)+'" alt="'+esc(c?.name||'Banned card')+'" onerror="this.style.display=\'none\'">':'')+'<b>'+esc(c?.name||id)+'</b></span>';}
function awardIcon(id){const paths={fate:'<path d="M22 3 38 12v15c0 10-7 16-16 19C13 43 6 37 6 27V12Z"/><path d="M12 28h20M15 22h14M18 16h8"/><path d="m16 34 6 5 6-5"/>',speed:'<path d="M7 29h11l-5 13 25-26H26l5-12Z"/><path d="M5 14h11M3 20h9M4 35h7"/>',consolidation:'<path d="m22 4 17 10v20L22 44 5 34V14Z"/><path d="m22 12 10 6v12l-10 6-10-6V18Z"/><circle cx="22" cy="24" r="4"/>'};return'<svg viewBox="0 0 44 48" aria-hidden="true">'+paths[id]+'</svg>';}
function dispatchIcon(){return'<svg viewBox="0 0 96 96" aria-hidden="true"><path d="M18 72V35l30-18 30 18v37"/><path d="M30 72V43l18-11 18 11v29M13 72h70"/><path d="M38 53h20M38 62h20"/><circle cx="48" cy="45" r="3"/><path d="M24 26 13 15M72 26l11-11M48 17V5"/></svg>';}
function archiveIcon(){return'<svg viewBox="0 0 112 128" aria-hidden="true"><path d="M15 24h34l9 10h39v76H15Z"/><path d="M15 43h82M31 61h50v32H31Z"/><path d="M40 72h32M40 82h25"/></svg>';}
function warCanDeploy(z,t){const current=seat(me().uid),service=state.service?.[me().uid];return (!current||(!current.zone.activeMatch&&current.team===t&&z[t]?.isAI))&&['enrollment','active'].includes(state.status)&&(!service||service.team===t)&&(!service||service.matchIds.length<LIMIT)&&score(z).played<LIMIT&&(!z[t]||z[t].isAI);}
function commanderContribution(z,t,uid){
  const matches=state.zones.flatMap(front=>front.matches||[]).filter(m=>!m.voidedByForfeit&&uid&&m.participants?.[t]?.uid===uid);
  const wins=matches.filter(m=>m.winnerTeam===t);
  return {victories:wins.length,stars:wins.reduce((n,m)=>n+Math.max(1,Math.min(5,+m.starValue||1)),0),matches};
}
function miniSeat(z,t,mine){
  const p=z[t],pending=deploymentPending?.id===z.id&&deploymentPending.team===t,can=warCanDeploy(z,t)&&!deploymentPending;
  if(!p||pending)return'<button class="war2-seat team-'+t+' empty" '+(can?'onclick="joinWarEventZone(\''+z.id+'\',\''+t+'\')"':'disabled')+'>'+avatar(pending?me():p)+'<span class="war3-seat-copy"><b>'+esc(pending?'Deploying '+me().name+'…':'Open post')+'</b><em>'+(pending?'Deploying…':can?'Claim this zone':!selectedTeam?'Choose an alliance in Briefing':'Awaiting player')+'</em></span></button>';
  // Occupied AI and human posts share exactly the same contribution markup.
  const contribution=commanderContribution(z,t,p.uid);
  const content=avatar(p)+'<span class="war3-seat-copy"><b>'+esc(p.name)+'</b><em>'+contribution.victories+' Victories</em>'+stars({matches:contribution.matches},t)+'</span>';
  if(p.isAI&&can)return'<button class="war2-seat team-'+t+'" title="Replace AI commander" onclick="joinWarEventZone(\''+z.id+'\',\''+t+'\')">'+content+'</button>';
  return'<div class="war2-seat team-'+t+'">'+content+'</div>';
}
function zonePanel(z,mine){const m=meta(z),s=score(z),l=z.landscape||{},owned=mine&&mine.zone.id===z.id,queue=owned&&state.status==='active'&&z.a&&z.b&&s.played<LIMIT;return'<section class="war2-zone-panel war2-zone-command-screen war2-zone-command-v3"><header><div><span>FRONT '+m.no+' · OPERATIONAL DOSSIER</span><h2>'+esc(m.name)+'</h2></div><button onclick="closeWarDrawer()">×</button></header>'+'<div class="war2-zone-brief-grid"><aside class="war2-zone-theater"><img src="'+landscapeArt(l)+'" alt="" onerror="if(!this.dataset.fallback){this.dataset.fallback=1;this.src=\'ingamebackgrouds/'+esc(l.id||'igb1')+'.png\'}else{this.onerror=null;this.src=\'ingamebackgrouds/igb1.png\'}"><div><span>ASSIGNED THEATER</span><h3>'+esc(l.shortName||l.name||'Unknown')+'</h3><p>'+esc(l.description||'')+'</p></div></aside><main class="war2-zone-engagement"><div class="war2-series-banner"><span>BEST OF THREE · '+s.played+' CONDUCTED</span><div><b>'+s.a+'</b><i>FRONT SCORE</i><b>'+s.b+'</b></div></div><div class="war2-stacked-duel">'+miniSeat(z,'a',mine)+'<div class="war2-clash-line"><span>'+esc(state.teams.a.name)+'</span><b>VERSUS</b><span>'+esc(state.teams.b.name)+'</span></div>'+miniSeat(z,'b',mine)+'</div></main></div><footer><button class="war2-secondary war2-details-button" onclick="openWarZoneHistory(\''+z.id+'\')">OPEN BATTLE LEDGER · '+s.played+'/'+LIMIT+'</button>'+(z.activeMatch?'<button type="button" class="war2-primary war2-watch-live" data-zone="'+esc(z.id)+'" onclick="spectateWarfrontMatch(this.dataset.zone)">SPECTATE LIVE</button>':owned?'<span class="war2-deck-rule">CHALLENGER DECKS ONLY · FORFEIT AWARDS ONE BATTLE STAR</span><button class="war2-primary" onclick="enterWarEventQueue(\''+z.id+'\')" '+(queue?'':'disabled')+'>'+(s.played>=LIMIT?'FRONT SETTLED':'SELECT DECK & DEPLOY')+'</button>':'')+'</footer></section>';}
function awardPanel(){return'<section class="war2-achievements"><header><div><span>FIELD HONORS · LIVE COMMAND BOARD</span><h2>Warfront Commendations</h2></div><button onclick="closeWarDrawer()">×</button></header><div class="war2-achievement-intro"><b>THREE DISTINCTIONS · THREE DECISIVE STARS</b><span>Only victories can award commendations</span></div><div class="war2-achievement-list">'+achievements().map((a,i)=>'<article class="award-'+a.id+' '+(a.leader?'awarded':'')+'"><div class="war2-award-number">0'+(i+1)+'</div><i>'+awardIcon(a.id)+'</i><div><span>+1 WAR STAR</span><h3>'+a.name+'</h3><p>'+a.copy+'</p></div><aside>'+(a.leader?avatar(a.leader):'<b>—</b>')+'<strong>'+(a.leader?esc(a.leader.name):a.tied?'Currently tied':'Awaiting a commander')+'</strong><em>'+esc(a.display)+'</em></aside></article>').join('')+'</div></section>';}
function playerRows(ps){return'<div class="war2-player-report">'+(ps.length?ps.map(p=>'<article class="team-'+p.team+'">'+avatar(p,true)+'<div class="war2-player-identity"><b>'+esc(p.name)+'</b><span>'+esc(meta(state.zones.find(z=>z.id===p.zoneId)||{id:p.zoneId,mapId:state.mapId}).name)+' · '+p.matches+' played</span></div><dl class="war2-player-bests"><div><dt>'+Math.max(0,+p.highestFate||0)+'</dt><dd>PEAK FATE</dd></div><div><dt>+'+Math.max(0,+p.highestDifferential||0)+'</dt><dd>BEST DIFF.</dd></div><div><dt>'+Math.max(0,+p.highestConsolidations||0)+'</dt><dd>CONS.</dd></div><div><dt>'+duration(p.fastest)+'</dt><dd>FASTEST</dd></div></dl></article>').join(''):'<div class="war2-empty"><b>No troops deployed</b></div>')+'</div>';}
function recordPanel(r){const rw=r.localReward,winner=r.winner==='draw'?'WAR ENDS IN A DRAW':esc(r.teams[r.winner].name)+' VICTORY';return'<section class="war3-after-action"><header><div><span>SUPREME COMMAND · '+esc(r.mapCode)+'</span><h2>After-Action Report</h2></div><button onclick="closeWarDrawer()">×</button></header><div class="war3-result-banner"><span>CAMPAIGN CONCLUDED</span><h3>'+winner+'</h3><div><b>'+r.score.a+'<small>'+esc(r.teams.a.name)+'</small></b><i>FINAL<br>'+r.matches+' BATTLES</i><b>'+r.score.b+'<small>'+esc(r.teams.b.name)+'</small></b></div></div>'+(rw?'<aside class="war3-service-case"><span>'+(rw.won?'VICTORY CITATION':'SERVICE CITATION')+'</span><strong>'+rw.packs+' PACKS</strong><strong>'+rw.starlight+' STARLIGHT</strong><em>'+rw.base+' Fates Entwined · '+rw.snow+' Snow on the Carpathians</em>'+rewardMedals(rw)+'</aside>':'')+'<main class="war3-after-body"><section><h4>FRONTLINE OUTCOME</h4><div class="war3-result-zones">'+r.zones.map(z=>{const s=score(z),m=meta(z);return'<article><span>'+m.no+'</span><div><b>'+esc(m.name)+'</b><em>'+esc(z.landscape.shortName)+'</em></div><strong>'+s.a+'–'+s.b+'</strong>'+stars(z)+'</article>';}).join('')+'</div></section><section><h4>FIELD COMMENDATIONS</h4><div class="war3-result-awards">'+r.achievements.map(a=>'<article><i>'+awardIcon(a.id)+'</i><div><b>'+esc(a.name)+'</b><em>'+(a.leader?esc(a.leader.name)+' · '+esc(a.display):'Unawarded')+'</em></div></article>').join('')+'</div></section></main><footer><span>FINAL MAP AVAILABLE FOR 24 HOURS</span><button onclick="viewLastWarMap()">VIEW FINAL TACTICAL MAP</button></footer></section>';}

function lastWarAvailable(){return!!((state.status==='results'||state.status==='enrollment')&&state.lastResult&&Date.now()<Math.max(+state.postWarUntil||0,(+state.lastResult.completedAt||0)+POST_WAR_DURATION));}
function postWarSplash(r){const remaining=Math.max(0,Math.ceil((Math.max(+state.postWarUntil||0,(+r.completedAt||0)+POST_WAR_DURATION)-Date.now())/3600000));return'<section class="war3-war-ended"><div class="war3-ended-seal">'+(r.winner==='draw'?'—':r.winner==='a'?'I':'II')+'</div><span>WARFRONT · '+esc(r.mapCode)+'</span><h1>'+(r.winner==='draw'?'THE FRONT HOLDS':esc(r.teams[r.winner].name)+' PREVAILS')+'</h1><p>The guns have fallen silent. Final intelligence remains available for '+remaining+' more hour'+(remaining===1?'':'s')+'.</p><div class="war3-ended-score"><b>'+r.score.a+'<small>'+esc(r.teams.a.name)+'</small></b><i>FINAL</i><b>'+r.score.b+'<small>'+esc(r.teams.b.name)+'</small></b></div><nav><button onclick="viewLastWarMap()">VIEW FINAL MAP</button><button onclick="openLastWarReport()">OPEN AFTER-ACTION REPORT</button><button onclick="openWarArchive()">CAMPAIGN ARCHIVE</button></nav></section>';}
function reportObjective(z){const m=meta(z),s=score(z);return'<button class="war2-objective complete" style="--x:'+m.x+'%;--y:'+m.y+'%" onclick="openWarZone(\''+esc(z.id)+'\')"><span class="war2-zone-players"><span class="team-a"><b>'+esc(warfrontLineupName(z.a,'Open post'))+'</b>'+avatar(z.a,true)+'</span><span class="team-b"><b>'+esc(warfrontLineupName(z.b,'Open post'))+'</b>'+avatar(z.b,true)+'</span></span><span class="war2-objective-ui-filter"><span class="war2-objective-ring"><b>'+m.no+'</b><i>'+s.a+'–'+s.b+'</i></span><span class="war2-objective-name">'+esc(m.name)+'</span>'+stars(z)+'</span></button>';}
function finalTacticalMap(r){return'<header class="war2-topbar war3-final-topbar"><button class="war2-brief-back" onclick="leaveLastWarMap()">‹ WAR RESULT</button><div class="war2-title"><span>'+esc(MAPS.get(r.mapId).name)+'</span><h1>MAP</h1></div><div class="war2-score team-a"><span>'+esc(r.teams.a.name)+'</span><b>'+r.score.a+'</b></div><div class="war2-center"><span>WAR</span><b>COMPLETED</b></div><div class="war2-score team-b"><b>'+r.score.b+'</b><span>'+esc(r.teams.b.name)+'</span></div><nav><button onclick="openWarAchievements()"><i>✦</i><span>Honors</span></button><button onclick="openWarMatches()"><i>▶</i><span>Matches</span></button><button onclick="openWarRecord()"><i>≡</i><span>Record</span></button><button onclick="openWarArchive()"><i>▱</i><span>Archive</span></button></nav></header><section class="war2-map war3-final-map"><div class="war2-map-art"></div><div class="war2-front front-a"></div><div class="war2-front front-b"></div><div class="war2-grid"></div>'+r.zones.map(reportObjective).join('')+'</section>';}
function archivePanel(){const r=state.archives.find(x=>x.mapCode===archiveCode);if(r)return recordPanel(r);const total=state.archives.reduce((n,x)=>n+(x.matches||0),0),latest=state.archives[0];return'<section class="war3-archive"><aside class="war3-archive-vault"><span>STRATEGIC RECORDS OFFICE</span><h2>Campaign<br>Archive</h2><div class="war3-vault-mark">'+archiveIcon()+'</div><dl><div><dt>'+state.archives.length+'</dt><dd>SEALED CAMPAIGNS</dd></div><div><dt>'+total+'</dt><dd>RECORDED BATTLES</dd></div></dl><p>AUTHORIZED PERSONNEL · COMPLETE AFTER-ACTION FILES</p></aside><main class="war3-archive-files"><header><div><span>WARFRONT REGISTRY</span><h3>'+(latest?'Select a campaign file':'No sealed campaigns')+'</h3></div><button onclick="closeWarDrawer()">×</button></header><div class="war3-file-stack">'+(state.archives.length?state.archives.map((r,i)=>'<button onclick="openWarArchiveRecord(\''+esc(r.mapCode)+'\')"><span class="war3-file-tab">FILE '+String(i+1).padStart(2,'0')+'</span><div><time>'+new Date(r.completedAt).toLocaleDateString()+'</time><b>'+esc(r.mapCode)+'</b><em>'+(r.winner==='draw'?'DRAW':esc(r.teams[r.winner].name)+' VICTORY')+'</em></div><strong>'+r.score.a+'<i>—</i>'+r.score.b+'</strong><small>'+(r.matches||0)+' BATTLES<br>OPEN DOSSIER →</small></button>').join(''):'<div class="war3-archive-empty"><b>THE VAULT IS EMPTY</b><span>Completed campaigns will be sealed and indexed here.</span></div>')+'</div></main></section>';}
function liveRecordPanel(){const s=totals(),played=state.zones.reduce((n,z)=>n+score(z).played,0),settled=state.zones.filter(z=>score(z).played>=LIMIT).length,roster=participation().sort((a,b)=>String(a.team).localeCompare(String(b.team)));return'<section class="war3-record"><header><div><span>GENERAL STAFF · LIVE INTELLIGENCE</span><h2>War Record</h2></div><button onclick="closeWarDrawer()">×</button></header><div class="war3-record-body"><aside class="war3-record-command"><span>CAMPAIGN PROGRESS</span><strong>'+played+'<i>/15</i></strong><em>MATCHUPS CONDUCTED</em><div class="war3-record-score"><b>'+s.a+'</b><span>'+esc(state.teams.a.name)+'<i>WAR STARS</i>'+esc(state.teams.b.name)+'</span><b>'+s.b+'</b></div><dl><div><dt>'+players().length+'</dt><dd>COMMANDERS</dd></div><div><dt>'+settled+'</dt><dd>FRONTS SETTLED</dd></div></dl></aside><main class="war3-record-roster"><div class="war3-roster-heading"><span>FIELD ROSTER</span></div>'+playerRows(roster)+'</main></div></section>';}
function allMatches(includeArchives=false){const rows=[];const add=(zones,mapCode)=>zones.forEach(z=>(z.matches||[]).forEach((m,i)=>rows.push({...m,zoneId:z.id,zoneName:meta(z).name,mapCode,landscape:z.landscape||null,a:m.participants?.a||z.a,b:m.participants?.b||z.b,number:i+1})));if(includeArchives||state.status!=='results')add(state.zones,state.mapCode);if(includeArchives)(state.archives||[]).filter(r=>r.mapCode!==state.mapCode).forEach(r=>add(r.zones||[],r.mapCode));return rows.sort((a,b)=>(+b.completedAt||0)-(+a.completedAt||0));}
function matchCard(m){return'<button class="war2-match-card" onclick="openWarMatchDetail(\''+esc(m.id)+'\')"><span class="war2-match-serial">BATTLE <b>'+String(m.number).padStart(2,'0')+'</b></span><div class="war2-match-route"><article class="team-a">'+avatar(m.a,true)+'<span><b>'+esc(m.a?.name||'Team I')+'</b><em>'+esc(state.teams.a.name)+'</em></span></article><strong><i>★</i><b>'+esc(m.winnerTeam==='a'?m.a?.name:m.b?.name)+'</b><small>VICTORIOUS</small></strong><article class="team-b">'+avatar(m.b,true)+'<span><b>'+esc(m.b?.name||'Team II')+'</b><em>'+esc(state.teams.b.name)+'</em></span></article></div><footer><span>'+esc(m.zoneName)+'</span><time>'+new Date(m.completedAt).toLocaleString()+'</time><b>'+(m.replay?'REPLAY FILED':'REPORT ONLY')+'</b><i>VIEW DOSSIER →</i></footer></button>';}
function ledgerCard(m){
  const winner=m.winnerTeam==='a'?m.a:m.b,num=v=>Math.max(0,+v||0),stats=t=>m.playerStats&&m.playerStats[t]||t===m.winnerTeam&&m.stats||{},metrics=t=>{const s=stats(t);return'<dl class="war6-ledger-stats"><div><dt>'+num(s.totalFateGenerated)+'</dt><dd>TOTAL FATE</dd></div><div><dt>+'+num(s.fateDifferential)+'</dt><dd>FATE DIFF.</dd></div><div><dt>'+num(s.consolidations)+'</dt><dd>CONS.</dd></div><div><dt>'+duration(num(s.durationMs))+'</dt><dd>TIME</dd></div></dl>';};
  return'<button class="war6-ledger-entry" onclick="openWarMatchDetail(\''+esc(m.id)+'\')"><header><span>BATTLE '+String(m.number).padStart(2,'0')+'</span><b>'+esc(m.zoneName)+'</b><time>'+new Date(m.completedAt).toLocaleString()+'</time></header><div class="war6-ledger-duel"><article class="team-a">'+avatar(m.a,true)+'<div><span>'+esc(state.teams.a.name)+'</span><b>'+esc(m.a?.name||'Team I')+'</b>'+metrics('a')+'</div></article><div class="war6-ledger-result"><span>OFFICIAL VICTOR</span><i>★</i><b>'+esc(winner?.name||'Unrecorded')+'</b></div><article class="team-b"><div><span>'+esc(state.teams.b.name)+'</span><b>'+esc(m.b?.name||'Team II')+'</b>'+metrics('b')+'</div>'+avatar(m.b,true)+'</article></div><footer>'+ (m.forfeitSweep?'<em class="war-ledger-forfeit">Match Forfeited</em>':'') +'<span>AFTER-ACTION FILE</span><b>'+(m.replay?'REPLAY RECORDED':'STAT REPORT ONLY')+'</b><i>OPEN DOSSIER →</i></footer></button>';
}
function dispatchRow(m,i){return'<button class="war3-dispatch" onclick="openWarMatchDetail(\''+esc(m.id)+'\')"><span class="war3-dispatch-no">'+String(i+1).padStart(2,'0')+'</span><div class="war3-dispatch-front"><small>'+esc(m.zoneName)+'</small><b>'+esc(m.mapCode)+'</b><time>'+new Date(m.completedAt).toLocaleString()+'</time></div><div class="war3-dispatch-combatants">'+avatar(m.a,true)+'<span><b>'+esc(m.a?.name||'Team I')+'</b><i>AGAINST</i><b>'+esc(m.b?.name||'Team II')+'</b></span>'+avatar(m.b,true)+'</div><strong><i>★</i>'+esc(m.winnerTeam==='a'?m.a?.name:m.b?.name)+'<small>VICTOR</small></strong></button>';}
function matchPanel(){const rows=allMatches().slice(0,50),fronts=new Set(rows.map(x=>x.zoneId)).size,replays=rows.filter(x=>x.replay).length,latest=rows[0];return'<section class="war3-dispatches"><aside class="war3-dispatch-brief"><span>OPERATIONS ROOM</span><h2>Battle<br>Dispatches</h2><div class="war3-radio-mark">'+dispatchIcon()+'</div><dl><div><dt>'+rows.length+'</dt><dd>REPORTS</dd></div><div><dt>'+fronts+'</dt><dd>FRONTS</dd></div><div><dt>'+replays+'</dt><dd>REPLAYS</dd></div></dl><p>LATEST SIGNAL<br><b>'+(latest?esc(latest.zoneName):'NO CONTACT')+'</b></p></aside><main class="war3-dispatch-board"><header><div><span>INCOMING FIELD REPORTS</span><h3>'+(rows.length?'Most recent engagements':'Awaiting first engagement')+'</h3></div><button onclick="closeWarDrawer()">×</button></header><div class="war3-dispatch-list">'+(rows.length?rows.map(dispatchRow).join(''):'<div class="war3-dispatch-empty"><b>NO DISPATCHES RECEIVED</b><span>Battle reports will be pinned here as each front resolves.</span></div>')+'</div></main></section>';}
function viewedWarZones(){return postWarMap&&state.lastResult?.zones?.length?state.lastResult.zones:state.zones;}
function viewedWarMapCode(){return postWarMap&&state.lastResult?.mapCode?state.lastResult.mapCode:state.mapCode;}
function zoneHistoryPanel(){const zones=viewedWarZones(),z=zones.find(x=>x.id===selectedZoneId)||zones[0],m=meta(z),s=score(z),rows=(z.matches||[]).map((match,i)=>({...match,zoneId:z.id,zoneName:m.name,mapCode:viewedWarMapCode(),a:m.participants?.a||z.a,b:m.participants?.b||z.b,number:i+1})),longName=String(m.name||'').length>15?' class="war5-long-zone-name"':'';return'<section class="war2-zone-history"><header><img class="war5-history-landscape" src="'+landscapeArt(z.landscape||{})+'" alt="" onerror="this.style.display=\'none\'"><button class="back" onclick="openWarZone(\''+z.id+'\')">‹</button><div'+longName+'><span>ZONE '+m.no+' · MATCHUP DOSSIER</span><h2>'+esc(m.name)+'</h2></div><button onclick="closeWarDrawer()">×</button></header><div class="war2-zone-history-score"><article class="team-a">'+avatar(z.a,true)+'<div><span>'+esc(state.teams.a.name)+'</span><b>'+esc(z.a?.name||'Open post')+'</b><em>'+s.a+' Stars Contributed</em></div></article><div class="war2-ledger-tally"><span class="war2-ledger-score"><i>'+s.a+'</i><small>CURRENT SCORE</small><i>'+s.b+'</i></span><b>'+s.played+'/'+LIMIT+'</b><span>BATTLES CONDUCTED</span></div><article class="team-b"><div><span>'+esc(state.teams.b.name)+'</span><b>'+esc(z.b?.name||'Open post')+'</b><em>'+s.b+' Stars Contributed</em></div>'+avatar(z.b,true)+'</article></div><div class="war2-zone-history-facts"><span><b>'+esc(z.landscape?.shortName||'Classified')+'</b>Fixed landscape</span><span><b>'+s.a+'–'+s.b+'</b>Current score</span><span><b>'+Math.max(0,LIMIT-s.played)+'</b>Battles remaining</span><span><b>'+esc(s.bonus?state.teams[s.bonus].name:'Unsettled')+'</b>Front control</span></div><div class="war2-zone-history-list">'+(rows.length?rows.map(ledgerCard).join(''):'<div class="war2-empty"><b>No battles conducted</b><span>This dossier will populate after the first matchup.</span></div>')+'</div></section>';}
const loadedWarReplays=new Map();
function findMatch(id){const m=allMatches(true).find(m=>m.id===id);if(m&&loadedWarReplays.has(m.replay?.storageKey))m.replay=loadedWarReplays.get(m.replay.storageKey);return m;}
function matchDetailPanel(){const m=findMatch(selectedMatchId);if(!m)return matchPanel();const a=m.playerStats&&m.playerStats.a||{},b=m.playerStats&&m.playerStats.b||{},num=v=>Math.max(0,+v||0),winner=m.winnerTeam==='a'?m.a:m.b,winnerName=String(winner&&winner.name||'Commander'),winnerNameClass=winnerName.length>25?'war-report-winner-name is-extra-long':winnerName.length>17?'war-report-winner-name is-long':'war-report-winner-name',total=num(a.totalFateGenerated)+num(b.totalFateGenerated),diff=Math.max(num(a.fateDifferential),num(b.fateDifferential)),elapsed=Math.max(num(a.durationMs),num(b.durationMs),num(m.stats&&m.stats.durationMs));const combatant=(p,s,t)=>'<article class="team-'+t+'">'+avatar(p)+'<h3>'+esc(p&&p.name||'Unknown commander')+'</h3><span>'+esc(state.teams[t].name)+'</span><dl><div><dt>'+num(s.totalFateGenerated)+'</dt><dd>FATE GENERATED</dd></div><div><dt>+'+num(s.fateDifferential)+'</dt><dd>DIFFERENTIAL</dd></div><div><dt>'+num(s.consolidations)+'</dt><dd>CONSOLIDATIONS</dd></div><div><dt>'+duration(s.durationMs||elapsed)+'</dt><dd>TIME</dd></div></dl></article>';return'<section class="war2-match-detail war3-match-report"><header><img class="war7-report-landscape" src="'+landscapeArt(m.landscape||{})+'" alt="" onerror="this.style.display=\'none\'"><div><span>'+esc(m.mapCode)+' · '+esc(m.zoneName)+'</span><h2>Match '+m.number+' Report</h2><em>'+new Date(m.completedAt).toLocaleString()+'</em></div></header><button type="button" class="war-report-close" aria-label="Close match report" title="Back to matches" onclick="openWarMatches()">×</button><div class="war3-report-summary"><span>OFFICIAL RESULT'+(m.forfeitSweep?' <em class="war-report-forfeit"> / FORFEITED</em>':'')+'</span><h3>'+esc(winnerName)+' Victory</h3><div><b>'+total+'<small>COMBINED FATE</small></b><b>+'+diff+'<small>DECISIVE DIFFERENTIAL</small></b><b>'+duration(elapsed)+'<small>MATCH LENGTH</small></b></div></div><div class="war2-match-versus">'+combatant(m.a,a,'a')+'<strong><i>★</i><span>VICTOR</span><b class="'+winnerNameClass+'">'+esc(winnerName)+'</b></strong>'+combatant(m.b,b,'b')+'</div><div class="war2-match-meta"><span>Front: '+esc(m.zoneName)+'</span><span>Battle '+m.number+' of 3</span><span>'+(m.replay?'Replay recorded':'Stat report only')+'</span></div>'+(m.replay?'<button class="war2-replay-launch" onclick="openWarReplay(\''+esc(m.id)+'\')">WATCH TACTICAL REPLAY</button>':'<button class="war2-replay-launch" disabled>REPLAY NOT RECORDED</button>')+'</section>';}
function replayPanel(){return'';}
function banPanel(z,mine){if(!mine||mine.zone.id!==z.id)return'';const t=mine.team,chosen=z.bans[t],q=banSearch.toLowerCase(),list=cards().filter(c=>!q||String(c.name||'').toLowerCase().includes(q)||String(c.id).includes(q)).slice(0,120);return'<section class="war2-ban-editor"><header><div><span>'+esc(state.teams[t].name)+' · '+chosen.length+'/3</span><h2>Ban three cards</h2></div><button onclick="closeWarDrawer()">×</button></header><p>Your opponent cannot queue with a selected card in the next match.</p><input type="search" value="'+esc(banSearch)+'" placeholder="Search cards" oninput="searchWarBanCards(this.value)"><div class="war2-card-grid">'+list.map(c=>'<button class="'+(chosen.includes(String(c.id))?'selected':'')+'" onclick="toggleWarBanCard(\''+z.id+'\',\''+esc(c.id)+'\')"><span>#'+esc(c.id)+'</span><b>'+esc(c.name)+'</b><em>'+esc(c.type||c.aff||'Card')+'</em></button>').join('')+'</div><footer><span>'+(chosen.length===3?'Ready to lock':'Select '+(3-chosen.length)+' more')+'</span><button onclick="lockWarBans(\''+z.id+'\')" '+(chosen.length===3?'':'disabled')+'>Lock bans</button></footer></section>';}
function rulesPanel(){return'<section class="war3-rules"><header><div><span>SUPREME COMMAND · FIELD MANUAL</span><h2>Warfront Rules</h2></div><button onclick="closeWarDrawer()">×</button></header><div class="war3-rules-lead"><b>TAKE THE FRONTS. WIN THE WAR.</b><span>Two alliances deploy five commanders across five fixed battlefields.</span></div><main>'+[['01','DEPLOYMENT','Choose either alliance and claim one open command post for the current event.'],['02','FRONT BATTLES','Each front is a best-of-three series. Every match win earns one Battle Star.'],['03','FRONT CONTROL','The alliance that wins at least two games controls the front. Each match win earns one Battle Star. A forfeit awards the opponent that game. At war end, an AI facing a human receives wins for the unfinished matches in that front.'],['04','COMMENDATIONS','Three campaign distinctions award one additional star each for Fate differential, fastest victory, and consolidations.'],['05','VICTORY','The alliance with the most total Battle and Commendation Stars when the timer expires wins the Warfront.'],['06','AFTER ACTION','The final tactical map and complete report remain available for 24 hours after the campaign ends.']].map(x=>'<article><i>'+x[0]+'</i><div><b>'+x[1]+'</b><p>'+x[2]+'</p></div></article>').join('')+'</main><footer>CHALLENGER DECKS · 3× ELO · 3× XP · 3× DROPS</footer></section>';}
function drawerHtml(mine){if(!drawer)return'';const zones=viewedWarZones(),z=zones.find(x=>x.id===selectedZoneId)||zones[2],body=drawer==='zone'?zonePanel(z,mine):drawer==='zone-history'?zoneHistoryPanel():drawer==='rules'?rulesPanel():drawer==='awards'?awardPanel():drawer==='archive'?archivePanel():drawer==='record'?liveRecordPanel():drawer==='matches'?matchPanel():drawer==='match-detail'?matchDetailPanel():drawer==='replay'?replayPanel():drawer==='summary'&&state.lastResult?recordPanel(state.lastResult):banPanel(z,mine);return'<div class="war2-drawer-shade" onclick="closeWarDrawer()"></div><aside class="war2-drawer">'+body+'</aside>';}
function warRankBadge(p){const elo=Math.max(0,+p?.elo||600);try{if(typeof renderRankBadge==='function')return renderRankBadge(elo,'sm');}catch(e){}let name='Footman';try{if(typeof getRank==='function')name=getRank(elo)?.name||name;}catch(e){}return'<span class="war2-rank-fallback"><i>◆</i>'+esc(name)+'</span>';}
function briefingRosterRows(team){
  const rows=state.zones.map(zone=>({zone,player:zone[team],unassigned:false}));
  const seen=new Set(rows.filter(row=>row.player).map(row=>row.player.uid));
  for(const player of players().filter(player=>player.team===team)){
    if(seen.has(player.uid))continue;
    seen.add(player.uid);
    const empty=rows.find(row=>!row.player&&row.zone.id===player.zoneId)||rows.find(row=>!row.player);
    const row={zone:null,player,unassigned:true};
    if(empty)Object.assign(empty,row);else rows.push(row);
  }
  return rows;
}
function briefingRoster(team){const rows=briefingRosterRows(team);return'<div class="war2-brief-roster">'+rows.map((x,i)=>{const p=x.player,m=x.zone?meta(x.zone):null,elo=p?.elo!=null&&Number.isFinite(Number(p.elo))?Math.max(0,Number(p.elo)):null;return'<article class="'+(p?'filled':'empty')+'"><div class="war2-commander-number">'+String(i+1).padStart(2,'0')+'</div>'+avatar(p)+'<div class="war2-commander-copy"><div class="war2-commander-identity"><b>'+esc(warfrontLineupName(p,'Open command post'))+'</b><em>'+(p?(elo===null?'RATING UNAVAILABLE':elo+' ELO'):'AWAITING DEPLOYMENT')+'</em></div><div class="war2-commander-meta"><span>'+esc(x.unassigned?'Unassigned':m.name)+'</span><i>'+(x.unassigned?(state.service?.[p.uid]?.matchIds?.length||0)+'/3 MATCHES PLAYED':'COMMAND POST')+'</i></div></div></article>';}).join('')+'</div>';}
function briefing(mine,count,t,live){const aCount=players().filter(p=>p.team==='a').length,bCount=players().filter(p=>p.team==='b').length,canChoose=!mine&&['enrollment','active'].includes(state.status);return'<section class="war2-briefing"><header><div><span>CHALLENGER CAMPAIGN · '+esc(state.mapCode)+'</span><h1>WARFRONT</h1><p>Two alliances. Five fronts. Fifteen battles decide the campaign.</p></div><nav><button onclick="openWarAchievements()">Commendations</button><button onclick="openWarMatches()">Recent matches</button><button onclick="openWarRecord()">War record</button><button onclick="openWarArchive()">Archive · '+state.archives.length+'</button></nav></header><div class="war2-brief-score"><article class="team-a"><span>'+esc(state.teams.a.name)+'</span><b>'+t.a+'</b><em>'+t.match.a+' BATTLE STARS · '+t.award.a+' COMMENDATION STARS</em></article><div><span>'+(live?'WAR ENDS IN':'DEPLOYMENT ENDS IN')+'</span><b id="war-event-clock">'+(clock((live?state.endsAt:Number(state.createdAt)+DURATION)-Date.now()))+'</b><em>'+(live?'CAMPAIGN ACTIVE':'COMMANDERS READY')+'</em></div><article class="team-b"><span>'+esc(state.teams.b.name)+'</span><b>'+t.b+'</b><em>'+t.match.b+' BATTLE STARS · '+t.award.b+' COMMENDATION STARS</em></article></div><div class="war2-brief-teams"><section class="team-a"><header><div><span>ALLIANCE I</span><h2>'+esc(state.teams.a.name)+'</h2></div><b>'+aCount+' COMMANDERS</b></header>'+briefingRoster('a')+'</section><section class="team-b"><header><div><span>ALLIANCE II</span><h2>'+esc(state.teams.b.name)+'</h2></div><b>'+bCount+' COMMANDERS</b></header>'+briefingRoster('b')+'</section></div><footer><div class="war2-brief-modifiers"><span>WARFRONT MULTIPLIERS</span><b><i>3×</i> ELO <i>3×</i> XP <i>3×</i> DROPS</b></div><div class="war2-allegiance"><span>EVENT ALLIANCE</span><b>Stay with your campaign alliance · '+(state.service?.[me().uid]?.matchIds?.length||0)+'/3 matches played.</b></div>'+(canChoose?'<div class="war2-brief-choose"><button class="team-a '+(selectedTeam==='a'?'active':'')+'" '+(!state.zones.some(z=>warCanDeploy(z,'a'))?'disabled':'')+' onclick="selectWarEventTeam(\'a\')">JOIN THE NEO COMINTERN</button><button class="team-b '+(selectedTeam==='b'?'active':'')+'" '+(!state.zones.some(z=>warCanDeploy(z,'b'))?'disabled':'')+' onclick="selectWarEventTeam(\'b\')">JOIN THE FREE WORLD</button></div>':'<strong>'+(mine?'Assigned to '+esc(meta(mine.zone).name):live?'Deployment closed':'Awaiting commanders')+'</strong>')+'<button class="war2-enter-map" onclick="openWarTacticalMap()">ENTER TACTICAL MAP <i>→</i></button></footer></section>';}
function tacticalMap(mine,count,t,live){return'<header class="war2-topbar"><button class="war2-brief-back" onclick="openWarBriefing()">‹ BRIEFING</button><div class="war2-title"><span>TACTICAL</span><h1>MAP</h1></div><div class="war2-score team-a"><span>'+esc(state.teams.a.name)+'</span><b>'+t.a+'</b></div><div class="war2-center"><span>'+(live?'WAR ENDS IN':'DEPLOYMENT ENDS IN')+'</span><b id="war-event-clock">'+(clock((live?state.endsAt:Number(state.createdAt)+DURATION)-Date.now()))+'</b></div><div class="war2-score team-b"><b>'+t.b+'</b><span>'+esc(state.teams.b.name)+'</span></div><nav><button onclick="openWarAchievements()"><i>✦</i><span>Honors</span></button><button onclick="openWarMatches()"><i>▶</i><span>Matches</span></button><button onclick="openWarRecord()"><i>≡</i><span>Record</span></button><button onclick="openWarArchive()"><i>▱</i><span>Archive</span></button></nav></header><section class="war2-map"><div class="war2-map-art"></div><div class="war2-front front-a"></div><div class="war2-front front-b"></div><div class="war2-grid"></div>'+state.zones.map(objective).join('')+'</section>';}
function uiSnapshot(){const t=totals(),zones={};state.zones.forEach(z=>{const s=score(z);zones[z.id]={a:s.a,b:s.b,played:s.played,active:String(z.activeMatch?.matchId||'')};});return{a:t.a,b:t.b,matches:state.zones.reduce((n,z)=>n+score(z).played,0),zones};}
function uiDiff(next){const fx={zones:{},scoreA:false,scoreB:false,newDispatch:false};if(!lastUiSnapshot)return fx;fx.scoreA=next.a!==lastUiSnapshot.a;fx.scoreB=next.b!==lastUiSnapshot.b;fx.newDispatch=next.matches>lastUiSnapshot.matches;Object.keys(next.zones).forEach(id=>{const n=next.zones[id],p=lastUiSnapshot.zones[id]||{a:0,b:0,played:0,active:''};fx.zones[id]={star:n.played>p.played,score:n.a!==p.a||n.b!==p.b,started:!!n.active&&!p.active,ended:!n.active&&!!p.active};});return fx;}
function renderWarfrontHtml(content,html){
  const current=content.querySelector?.('main.challenger-war2'),open=current?.querySelector('.war2-drawer');
  if(!drawer||!open){content.innerHTML=html;return;}
  const holder=document.createElement('div');holder.innerHTML=html;
  const next=holder.firstElementChild,nextDrawer=next?.querySelector('.war2-drawer'),shade=current.querySelector('.war2-drawer-shade');
  if(!nextDrawer||!shade){content.innerHTML=html;return;}
  // Keep the drawer mounted: polling must not restart its entrance animation,
  // reload its image, or reset its scroll position.
  current.className=next.className;
  for(const child of [...current.children])if(child!==open&&child!==shade)child.remove();
  for(const child of [...next.children])if(!child.matches('.war2-drawer,.war2-drawer-shade'))current.insertBefore(child,shade);
  const desired=nextDrawer.innerHTML;
  if((open._warRenderedHtml??open.innerHTML)!==desired){const scroll=open.scrollTop;open.innerHTML=desired;open.scrollTop=scroll;}
  open._warRenderedHtml=desired;
}
function render(content){lifecycle();content=typeof resolveChRenderTarget==='function'?resolveChRenderTarget(content,'war'):content;if(!content)return;const theater=MAPS.get((lastWarAvailable()?state.lastResult:state)?.mapId);content.style.setProperty('--warfront-map-image','url("'+new URL(theater.image,document.baseURI).href+'")');const next=uiSnapshot();renderFx=uiDiff(next);lastUiSnapshot=next;const mine=seat(me().uid),count=players().length,t=totals(),live=state.status==='active',motion=(renderFx.scoreA?' war2-score-a-updated':'')+(renderFx.scoreB?' war2-score-b-updated':'')+(renderFx.newDispatch?' war2-new-dispatch':'');if(mine)selectedTeam=mine.team;const post=lastWarAvailable()?state.lastResult:null,body=post?(postWarMap?finalTacticalMap(post):postWarSplash(post)):(warPage==='map'?tacticalMap(mine,count,t,live):briefing(mine,count,t,live)),page=post&&postWarMap?'map':warPage;renderWarfrontHtml(content,'<main class="challenger-war2 page-'+page+(post?' post-war-view':'')+motion+'">'+warfrontSyncNotice()+body+drawerHtml(mine)+'</main>');dot();tick();}
function rerender(){const p=document.querySelector('#ch-content > .ch-tab-pane[data-tab="war"]');if(p&&p.classList.contains('active'))render(p);dot();}
function dot(){const d=document.getElementById('ch-war-tab-dot');if(d)d.classList.toggle('live',state.status==='active');}
function tick(){if(ticker)clearInterval(ticker);ticker=setInterval(()=>{if(state.status==='enrollment'){const e=document.getElementById('war-event-clock');if(e)e.textContent=clock(Number(state.createdAt)+DURATION-Date.now());return;}if(state.status!=='active')return;if(Date.now()>=state.endsAt){if(!simulationSession)pullRemoteState();else finish(allComplete()?'all-matchups':'timer',{remote:false});rerender();return;}const e=document.getElementById('war-event-clock');if(e)e.textContent=clock(state.endsAt-Date.now());},1000);}
window.openWarTacticalMap=()=>{warSfx('mapOpen','map-open',180);warPage='map';drawer='';rerender();};
window.viewLastWarMap=()=>{if(!lastWarAvailable())return;postWarMap=true;drawer='';warSfx('mapOpen','last-war-map',180);rerender();};
window.leaveLastWarMap=()=>{warSfx('mapClose','war-result-return',180);postWarMap=false;drawer='';rerender();};
window.openLastWarReport=()=>{if(!state.lastResult)return;postWarMap=false;drawer='summary';archiveCode=state.lastResult.mapCode;rerender();};
window.openWarBriefing=()=>{warSfx('mapClose','map-close',180);warPage='briefing';drawer='';rerender();};
window.selectWarEventTeam=t=>{lifecycle();if(!['enrollment','active'].includes(state.status)||!TEAMS[t])return;if(!state.zones.some(z=>warCanDeploy(z,t))){typeof playSfx==='function'&&playSfx('blocked');window.toast&&toast(state.teams[t].name+' has no open posts.');return;}warSfx('team','team-'+t,140);selectedTeam=t;rerender();};
window.getFateWarfrontCurrentPlayerTeam=()=>seat(me().uid)?.team||null;window.selectWarEventZone=id=>window.openWarZone(id);window.openWarZone=id=>{if(viewedWarZones().some(z=>z.id===id)){warSfx('zone','zone-'+id,120);selectedZoneId=id;drawer='zone';rerender();void pullRemoteState();}};window.openWarZoneHistory=id=>{if(viewedWarZones().some(z=>z.id===id)){warSfx('dossier','zone-history-'+id,160);selectedZoneId=id;drawer='zone-history';rerender();}};window.openWarAchievements=()=>{warSfx('commendation','commendations',300);drawer='awards';rerender();};window.openWarMatches=()=>{warSfx('dossier','matches',160);drawer='matches';rerender();};window.openWarMatchDetail=id=>{warSfx('dossier','match-'+id,160);selectedMatchId=id;drawer='match-detail';rerender();};window.openWarRecord=()=>{warSfx('dossier','record',160);drawer='record';rerender();};window.openWarArchive=()=>{warSfx('archive','archive',180);drawer='archive';archiveCode='';rerender();};window.openWarArchiveRecord=c=>{warSfx('archive','archive-'+c,180);drawer='archive';archiveCode=c;rerender();};window.closeWarDrawer=()=>{warSfx('close','drawer-close',120);if(replayTicker)clearInterval(replayTicker);replayTicker=null;replayView=null;drawer='';archiveCode='';banSearch='';rerender();};window.openWarBanEditor=id=>{warSfx('dossier','bans',160);selectedZoneId=id;drawer='bans';rerender();};window.searchWarBanCards=v=>{banSearch=String(v||'');rerender();};
function replayBoardAt(rp,step){
  const progress=(rp.actions||[]).slice(0,Math.max(0,step)),snapshot=[...progress].reverse().find(x=>x&&x.kind==='snapshot'&&Array.isArray(x.board));
  if(snapshot)return snapshot.board;
  return progress.filter(x=>x&&(!x.kind||x.kind==='set')).map((x,i)=>({...x,row:Number.isFinite(+x.row)?+x.row:(x.team==='b'?0:2),column:Number.isFinite(+x.column)?+x.column:i%4}));
}
function replayActionAt(rp,step){return (rp.actions||[])[Math.max(0,step-1)]||null;}
function replayAuthoritativeViewAt(rp,step){
  const actions=rp.actions||[],index=Math.max(0,Math.min(actions.length-1,step>0?step-1:0));
  const restore=action=>{
    const view=clone(action.view);
    // Older captures saved accepted wire messages rather than adapter views.
    // Their original events can still drive the complete production presenter.
    if(!view.presentationBatch&&view.kind==='accepted'&&Array.isArray(view.events)&&view.events.length){
      view.presentationBatch={id:String(view.revision??action.revision??0)+':'+String(view.commandId||'legacy'),events:clone(view.events)};
    }
    return view;
  };
  for(let i=index;i>=0;i--)if(actions[i]?.view?.state)return restore(actions[i]);
  for(let i=index+1;i<actions.length;i++)if(actions[i]?.view?.state)return restore(actions[i]);
  return null;
}
function revealReplayPerspectiveHand(view,rp,perspective){
  if(!view?.state||!Array.isArray(view.state.players))return view;
  const teamASeat=Number(rp.teamASeat)===1?1:0;
  const selectedTeam=perspective==='b'?'b':'a';
  const selectedSeat=selectedTeam==='a'?teamASeat:1-teamASeat;
  const hiddenSeat=1-selectedSeat;
  // rp.hands is the final hand, not the hand at this replay step.
  // Preserve the historical snapshot, including an explicitly empty hand.
  const snapshotHand=view.state.players[selectedSeat].hand;
  const atEnd=Number(replayView?.step)>=Number(rp.actions?.length || 0);
  const recordedHand=Array.isArray(snapshotHand)?snapshotHand:
    atEnd && Array.isArray(rp.hands?.[selectedTeam])?rp.hands[selectedTeam]:null;
  const hydrate=(raw,index)=>{
    const def=cards().find(card=>String(card.id)===String(raw?.id))||{};
    return {...def,...raw,owner:selectedSeat,controller:selectedSeat,iid:String(raw?.iid||('war-replay-hand-'+selectedTeam+'-'+index)),currentFate:Number(raw?.currentFate ?? raw?.fate ?? def.fate ?? 0)};
  };
  // Attach recorded draw identities before hiding the other seat's hand.
  // This is playback-only; live match secrecy is unchanged.
  const knownCards=[...(view.privateActionCards || []),...view.state.players.flatMap(p=>p.hand || [])];
  for(const event of [...(view.events || []),...(view.presentationBatch?.events || [])]){
    if(event.type!=='CARD_DRAWN' && !(event.type==='CARD_TRANSFERRED' && event.to==='hand'))continue;
    const raw=knownCards.find(c=>c.iid && String(c.iid)===String(event.cardIid)) || event.card;
    if(raw){
      const def=cards().find(c=>String(c.id)===String(raw.id)) || {};
      event.card={...def,...raw};
    }
  }
  view.playerIndex=selectedSeat;
  if(recordedHand){
    view.state.players[selectedSeat].hand=recordedHand.map(hydrate);
    view.state.players[selectedSeat].handCount=recordedHand.length;
  }
  delete view.state.players[hiddenSeat].hand;
  view.privateActionCards=[...(view.privateActionCards || []).filter(c=>Number(c.controller ?? c.owner)===selectedSeat),...(view.state.players[selectedSeat].hand || [])];
  view.legalCommands=[];
  return view;
}
const replayWait=ms=>new Promise(resolve=>setTimeout(resolve,Math.max(20,ms/Math.max(1,+replayView?.speed||1))));
function replayEntryByIid(list,iid){return(list||[]).find(entry=>String(entry&&entry.iid||'')===String(iid||''))||null;}
async function presentWarReplayAction(action,previous,currentBoard){
  let events=Array.isArray(action?.presentationEvents)?action.presentationEvents.slice():[],speed=Math.max(1,+replayView?.speed||1);
  const current=Array.isArray(currentBoard)?currentBoard:(Array.isArray(action?.board)?action.board:[]),before=Array.isArray(previous)?previous:[];
  if(!events.length){
    const beforeIds=new Set(before.map(x=>String(x.iid||''))),currentIds=new Set(current.map(x=>String(x.iid||'')));
    const added=current.filter(x=>!beforeIds.has(String(x.iid||''))),removed=before.filter(x=>!currentIds.has(String(x.iid||'')));
    if(added.length===1&&removed.length){events.push({type:'CARD_CONSOLIDATED',cardIid:added[0].iid,playerIndex:added[0].team==='b'?1:0,tributeIids:removed.map(x=>x.iid)});}
    else added.forEach(x=>events.push({type:'CARD_SET',cardIid:x.iid,playerIndex:x.team==='b'?1:0,destination:{z:+x.zone,r:+x.row,c:+x.column}}));
    current.forEach(x=>{const old=replayEntryByIid(before,x.iid);if(old&&+old.fate!==+x.fate)events.push({type:'FATE_CHANGED',cardIid:x.iid,before:+old.fate||0,after:+x.fate||0});});
    if(!events.length&&action&&(!action.kind||action.kind==='set'))events.push({type:'CARD_SET',cardIid:action.iid||('legacy-'+String(replayView?.step||0)),playerIndex:action.team==='b'?1:0,destination:{z:+action.zone||0,r:Number.isFinite(+action.row)?+action.row:(action.team==='b'?0:2),c:Number.isFinite(+action.column)?+action.column:0}});
  }
  if(!events.length){await replayWait(900);return;}
  const consolidated=new Set(events.filter(e=>String(e?.type||'').toUpperCase()==='CARD_CONSOLIDATED').map(e=>String(e.cardIid||'')));
  for(let i=0;i<events.length;i++){
    if(!replayView)return;
    try{
      const e=events[i]||{},type=String(e.type||'').toUpperCase(),iid=String(e.cardIid||e.sourceIid||e.reactionIid||'');
      const raw=replayEntryByIid(current,iid)||replayEntryByIid(before,iid)||((!action?.kind||action?.kind==='set')?action:null),owner=raw?.team==='b'?1:0,card=raw?replayCard(raw,owner,'fx-'+i):null;
      if(type==='CARD_SET'&&!consolidated.has(String(e.cardIid||''))&&card&&!card.faceDown&&String(card.type||'')!=='Supporter'&&typeof window.showConsolidationCinematic==='function'){
        window.showConsolidationCinematic(card,{allowRenderV2Cinematic:true,allowDetachedCard:true,playVoice:speed<4,_cinematicDedupKey:'war-replay:set:'+String(action?.batchId||replayView?.step||'')+':'+String(iid||i)});
        await replayWait(3500);
      }else if(type==='CARD_CONSOLIDATED'&&card){
        const tributeIds=new Set((e.tributeIids||e.tributes||[]).map(t=>String(t?.cardIid||t?.iid||t)));
        const tributes=before.filter(x=>tributeIds.has(String(x.iid||''))).map((x,n)=>({z:+x.zone,r:+x.row,c:+x.column,card:replayCard(x,x.team==='b'?1:0,'tribute-'+n)}));
        if(tributes.length&&window.FateV2CardMotionFx?.crashTributes)window.FateV2CardMotionFx.crashTributes(tributes,{z:+raw.zone,r:+raw.row,c:+raw.column,card,resultCard:card,faceDown:!!raw.faceDown});
        if(!card.faceDown&&typeof window.showConsolidationCinematic==='function')window.showConsolidationCinematic(card,{allowRenderV2Cinematic:true,allowDetachedCard:true,playVoice:speed<4,_cinematicDedupKey:'war-replay:'+String(action.batchId||action.revision||'')+':'+iid});
        await replayWait(3100+tributes.length*390);
      }else if((type==='EFFECT_ACTIVATED'||type==='EFFECT_REACTED')&&card&&e.suppressActivationCinematic!==true&&typeof window.showEffectActivationCinematic==='function'){
        await Promise.race([Promise.resolve(window.showEffectActivationCinematic(card,{remote:true,broadcast:false,sfx:true,duration:Math.max(350,2300/speed),_effectActivationDedupeKey:'war-replay:'+String(action.batchId||action.revision||'')+':'+i})),replayWait(3300)]);
      }else if(type==='FATE_CHANGED'){
        const targetRaw=replayEntryByIid(current,e.cardIid||e.targetIid),target=targetRaw&&replayCard(targetRaw,targetRaw.team==='b'?1:0,'fate-'+i);
        if(target&&window.FateV2CardMotionFx?.fateChangeAtLocation)window.FateV2CardMotionFx.fateChangeAtLocation(target,{z:+targetRaw.zone,r:+targetRaw.row,c:+targetRaw.column},+e.before||0,+e.after||+targetRaw.fate||0,{source:'war-replay'});
        await replayWait(650);
      }else await replayWait(220);
    }catch(error){
      console.warn('Warfront replay presentation skipped an animation and continued.',error);
      await replayWait(300);
    }
  }
}
function replayCard(raw,owner,index){
  const def=cards().find(c=>String(c.id)===String(raw&&raw.id))||{id:String(raw&&raw.id||''),name:String(raw&&raw.name||'Unknown Card'),fate:+raw?.fate||0,type:'Supporter',rarity:'circle'};
  const card=typeof createCardInstance==='function'?createCardInstance(def,owner):{...def,owner};
  card.iid='war-replay-'+owner+'-'+String(raw&&raw.iid||index);card.currentFate=+raw?.fate||+def.fate||0;card.faceDown=!!raw?.faceDown;card.controller=owner;
  return card;
}
function clearReplayDiscardPrompt(){
  const modal=document.getElementById('modal');
  if(!modal?.querySelector?.('.hand-limit-discard,.phase7-hand-limit-discard'))return;
  if(typeof closeModal==='function')closeModal({forceHandLimitClose:true,deferQueuedModals:true});
  modal.classList.remove('on');
}
function ensureReplayControls(m){
  clearReplayDiscardPrompt();
  let bar=document.getElementById('war-full-replay-controls');
  if(!bar){bar=document.createElement('div');bar.id='war-full-replay-controls';bar.className='war-full-replay-controls';document.body.appendChild(bar);}
  const v=replayView,rp=m.replay,total=(rp.actions||[]).length,p=v.perspective;
  const ca=Math.max(0,+rp.consolidations?.a||+m.playerStats?.a?.consolidations||0),cb=Math.max(0,+rp.consolidations?.b||+m.playerStats?.b?.consolidations||0);
  bar.innerHTML='<div class="wfr-title"><span>TACTICAL REPLAY · '+esc(m.zoneName)+'</span><b>'+esc(m.a.name)+' vs '+esc(m.b.name)+'</b></div><div class="wfr-progress"><span>ACTION '+v.step+' OF '+total+'</span><div><i style="width:'+(total?Math.round(v.step/total*100):0)+'%"></i></div></div><div class="wfr-transport"><button onclick="stepWarReplay(-1)" title="Previous action">‹</button><button class="wfr-play" onclick="toggleWarReplay()">'+(v.playing?'PAUSE':'PLAY')+'</button><button onclick="stepWarReplay(1)" title="Next action">›</button></div><div class="wfr-speeds"><i>'+(Number(m.replay.version)>=6?'MATCH SPEED':'LEGACY TIMING')+'</i>'+[1,2,4].map(n=>'<button class="'+(v.speed===n?'active':'')+'" onclick="setWarReplaySpeed('+n+')">'+n+'×</button>').join('')+'</div><div class="wfr-replay-stats"><span>CONSOLIDATIONS</span><b>'+esc(m.a.name)+' <i>'+ca+'</i></b><b>'+esc(m.b.name)+' <i>'+cb+'</i></b></div><div class="wfr-perspective"><i>VIEWPOINT</i><button class="'+(p==='a'?'active':'')+'" onclick="setWarReplayPerspective(\'a\')">'+esc(m.a.name)+'</button><button class="'+(p==='b'?'active':'')+'" onclick="setWarReplayPerspective(\'b\')">'+esc(m.b.name)+'</button></div><button class="wfr-exit" onclick="exitWarReplay()">EXIT REPLAY</button>';
}
function discardDetachedReplayUi(){
  if(!replaySessionGame||G===replaySessionGame)return;
  if(replayTicker)clearTimeout(replayTicker);
  replayTicker=null;replayView=null;replayGameBackup=null;replaySessionGame=null;replayPhase7Controller?.unmount?.();replayPhase7Controller=null;replayPhase7AdapterView=null;
  document.getElementById('war-full-replay-controls')?.remove();
  document.body.classList.remove('war-replay-active');
}
function installReplayIsolationGuard(){
  const game=document.getElementById('s-game');if(!game)return;
  new MutationObserver(discardDetachedReplayUi).observe(game,{subtree:true,childList:true,attributes:true});
}
function renderFullWarReplay(options={}){
  const m=findMatch(selectedMatchId),v=replayView;if(!m||!v||!m.replay)return;
  const rp=m.replay,action=replayActionAt(rp,v.step),replayAuthoritativeView=replayAuthoritativeViewAt(rp,v.step);
  if(replayAuthoritativeView&&window.FatePhase7CurrentMultiplayerUi?.mountReplay){
    revealReplayPerspectiveHand(replayAuthoritativeView,rp,v.perspective);
    if(options.present!==true){
      if(replayAuthoritativeView.state.phase!=='coin')showScreen('s-game');
      replayAuthoritativeView.presentationBatch=null;
      replayPhase7Controller?.unmount?.();replayPhase7Controller=null;
    }
    replayPhase7AdapterView=replayAuthoritativeView;
    if(!replayPhase7Controller){
      const adapter={view:()=>replayPhase7AdapterView,dispatchLegalCommand:()=>Promise.resolve(false)};
      replayPhase7Controller=window.FatePhase7CurrentMultiplayerUi.mountReplay({adapter});
      ensureReplayControls(m);return Promise.resolve(true);
    }
    ensureReplayControls(m);return replayPhase7Controller.render(replayAuthoritativeView);
  }
  const board=createEmptyBoard(),shown=replayBoardAt(rp,v.step);
  shown.forEach((raw,i)=>{const z=Math.max(0,Math.min(2,+raw.zone||0)),r=Math.max(0,Math.min(2,+raw.row||0)),row=board[z][r],c=Math.max(0,Math.min(row.length-1,+raw.column||0)),owner=raw.team==='b'?1:0;row[c]=replayCard(raw,owner,i);});
  G.board=board;G.currentPlayer=Math.max(0,Math.min(1,(+(rp.actions||[])[Math.max(0,v.step-1)]?.turn||1)-1)%2);G.turn=Math.max(1,+(rp.actions||[])[Math.max(0,v.step-1)]?.turn||Math.ceil(v.step/2)||1);G.viewerPlayerIndex=v.perspective==='b'?1:0;
  G.players[0].hand=(rp.hands?.a||[]).map((c,i)=>replayCard(c,0,'ha'+i));G.players[1].hand=(rp.hands?.b||[]).map((c,i)=>replayCard(c,1,'hb'+i));
  if(typeof window.invalidateFateRenderCaches==='function')window.invalidateFateRenderCaches();
  if(typeof renderGameImmediate==='function')renderGameImmediate();else{if(typeof renderBoard==='function')renderBoard();if(typeof renderHand==='function')renderHand();}
  ensureReplayControls(m);
  if(options.present===true)return presentWarReplayAction(replayActionAt(rp,v.step),replayBoardAt(rp,v.step-1),shown);
}
// Count presentation time as part of recorded elapsed time, not extra delay.
function updateReplayClock(){
  const v=replayView;if(!v)return;
  const now=Date.now();
  if(v.playing)v.positionMs+=Math.max(0,now-v.clockAt)*v.speed;
  v.clockAt=now;
}
function replayActionTime(rp,index){
  const action=rp.actions?.[index];
  return Number.isFinite(action?.atMs)?Math.max(0,action.atMs):null;
}
function scheduleReplayTick(){
  if(replayTicker)clearTimeout(replayTicker);replayTicker=null;
  const v=replayView,m=findMatch(selectedMatchId);
  if(!v||!m||!v.playing||v.busy)return;
  updateReplayClock();
  if(v.step>=(m.replay.actions||[]).length){v.playing=false;ensureReplayControls(m);return;}
  const nextAt=replayActionTime(m.replay,v.step);
  const delay=nextAt===null?900/v.speed:Math.max(0,(nextAt-v.positionMs)/v.speed);
  replayTicker=setTimeout(async()=>{
    replayTicker=null;if(replayView!==v||!v.playing||v.busy)return;
    updateReplayClock();v.busy=true;v.step++;
    try{await renderFullWarReplay({present:true});}
    catch(error){console.warn('Warfront replay action failed.',error);v.playing=false;}
    finally{if(replayView===v){updateReplayClock();v.busy=false;scheduleReplayTick();ensureReplayControls(m);}}
  },delay);
}
window.openWarReplay=async id=>{
  let m=findMatch(id);if(!m||!m.replay)return;
  if(m.replay.storageKey){
    const key=m.replay.storageKey;
    try{
      window.toast&&toast('Loading replay…');
      const result=await warfrontRequest('/api/warfront/replays/'+encodeURIComponent(key),{method:'GET'});
      if(!Array.isArray(result?.replay?.actions))throw new Error('Replay recording unavailable');
      loadedWarReplays.clear();loadedWarReplays.set(key,result.replay);m=findMatch(id);
      if(!m)return;
    }catch(error){window.toast&&toast(error.message||'Replay could not be loaded. Please retry.');return;}
  }
  warSfx('deploy','replay-launch',300);if(replayGameBackup)window.exitWarReplay();
  window.fateAuthorityV3Beta?.unmountGameScreen?.();
  selectedMatchId=id;replayView={step:m.replay.actions?.[0]?.view?.state?1:0,speed:1,playing:true,perspective:m.replay.recordedPerspective||'a',positionMs:0,clockAt:Date.now(),busy:false};window.FATE_WAR_REPLAY_SPEED=1;drawer='match-detail';replayGameBackup=G;
  const landscape=m.landscape||state.zones.find(z=>z.id===m.zoneId)?.landscape||null;
  G={...replayGameBackup,players:[{name:m.a?.name||'Team I',deck:[],hand:[],discard:[],color:'var(--p1)'},{name:m.b?.name||'Team II',deck:[],hand:[],discard:[],color:'var(--p2)'}],playerProfiles:[{name:m.a?.name,photoURL:m.a?.photo||'blank.png'},{name:m.b?.name,photoURL:m.b?.photo||'blank.png'}],board:createEmptyBoard(),extraCells:createEmptyExtraCells(),blockedCells:[],immuneCards:[],fateModifiers:{},currentPlayer:0,turn:1,phase:'main',instanceCounter:0,aiEnabled:false,_isSpectator:true,_onlineRole:'spectator',_warReplayMode:true,viewerPlayerIndex:replayView.perspective==='b'?1:0,localPlayerIndex:null,landscapeId:landscape?.id||null,landscape:landscape,_landscapeState:null,gameLog:[]};
  replaySessionGame=G;
  clearReplayDiscardPrompt();document.body.classList.add('war-replay-active');showScreen('s-game');renderFullWarReplay();scheduleReplayTick();
};
window.toggleWarReplay=()=>{if(!replayView)return;updateReplayClock();warSfx('replay','replay-toggle',70);replayView.playing=!replayView.playing;ensureReplayControls(findMatch(selectedMatchId));scheduleReplayTick();};
window.setWarReplaySpeed=n=>{if(!replayView)return;updateReplayClock();warSfx('replay','replay-speed',70);replayView.speed=[1,2,4].includes(+n)?+n:1;window.FATE_WAR_REPLAY_SPEED=replayView.speed;ensureReplayControls(findMatch(selectedMatchId));scheduleReplayTick();};
window.stepWarReplay=async n=>{
  const m=findMatch(selectedMatchId),v=replayView;if(!v||!m||v.busy)return;
  updateReplayClock();v.playing=false;v.busy=true;
  const previous=v.step;v.step=Math.max(0,Math.min((m.replay.actions||[]).length,v.step+(+n||0)));
  v.positionMs=replayActionTime(m.replay,Math.max(0,v.step-1))??0;
  scheduleReplayTick();
  try{if(v.step!==previous)await renderFullWarReplay({present:v.step>previous});}
  finally{if(replayView===v){v.busy=false;ensureReplayControls(m);}}
};
window.setWarReplayPerspective=t=>{
  if(replayView&&!replayView.busy&&['a','b'].includes(t)){
    warSfx('zone','replay-perspective',100);replayView.perspective=t;renderFullWarReplay();
  }
};
window.exitWarReplay=()=>{clearReplayDiscardPrompt();warSfx('mapClose','replay-exit',180);if(replayTicker)clearTimeout(replayTicker);replayTicker=null;window.FATE_WAR_REPLAY_SPEED=1;replayPhase7Controller?.unmount?.();replayPhase7Controller=null;replayPhase7AdapterView=null;document.getElementById('war-full-replay-controls')?.remove();document.body.classList.remove('war-replay-active');if(replayGameBackup&&G===replaySessionGame)G=replayGameBackup;replayGameBackup=null;replaySessionGame=null;replayView=null;drawer='match-detail';showScreen('s-challenger');rerender();};
window.inspectWarReplayCard=id=>{const c=cards().find(x=>String(x.id)===String(id));if(c&&typeof openCardDetail==='function')openCardDetail(c,true,false);};
window.toggleWarBanCard=(id,c)=>{const m=seat(me().uid),z=state.zones.find(x=>x.id===id);if(!m||m.zone!==z||z.bansLocked[m.team])return;const a=z.bans[m.team],i=a.indexOf(String(c));if(i>=0)a.splice(i,1);else if(a.length<3)a.push(String(c));rerender();};
window.lockWarBans=id=>{const m=seat(me().uid),z=state.zones.find(x=>x.id===id);if(!m||m.zone!==z||z.bans[m.team].length!==3)return;z.bansLocked[m.team]=true;save();drawer='zone';rerender();};
window.joinWarEventZone=async(id,t)=>{
  lifecycle();
  const p=me(),z=state.zones.find(x=>x.id===id),notify=message=>window.toast&&toast(message);
  if(deploymentPending)return;
  if(!['enrollment','active'].includes(state.status))return notify('Warfront is no longer accepting deployments.');
  if(!z||!TEAMS[t])return notify('Choose a valid command post.');
  const previous=seat(p.uid);
  if(previous?.zone.activeMatch)return notify('Finish your current match before changing zones.');
  if(!warCanDeploy(z,t))return notify('This post is unavailable, or your three campaign matches are complete.');
  selectedTeam=t;
  if(simulationSession){
    const displaced=z[t];
    if(previous){previous.zone[previous.team]=displaced||null;}
    z[t]={...p,joinedAt:Date.now()};save({remote:false});rerender();
    warSfx('deploy','deployment-'+id,300);return notify('Deployed to '+meta(z).name+'.');
  }
  if(!remoteEligible())return notify('Connect to online play before deploying.');
  const pending={id,team:t,uid:p.uid},controller=new AbortController();
  deploymentPending=pending;rerender();notify('Deploying to '+meta(z).name+'…');
  let timer;
  try{
    const r=await Promise.race([
      window.FateOnline.flyApiRequest('/api/warfront/deploy',{method:'POST',timeoutMs:30000,signal:controller.signal,body:{uid:p.uid,zoneId:id,team:t,profile:p}}),
      new Promise((_,reject)=>{timer=setTimeout(()=>{controller.abort();reject(new Error('Deployment confirmation timed out. Refreshing the map; check your post before retrying.'));},31000);})
    ]);
    if(me().uid!==pending.uid)return;
    if(!r?.state)throw new Error('Deployment was not confirmed. Please try again.');
    adoptRemoteState(r.state);
    if(!seat(p.uid))throw new Error('Deployment was not confirmed. Refreshing the map.');
    warSfx('deploy','deployment-'+id,300);notify('Deployed to '+meta(seat(p.uid).zone).name+'.');
  }catch(e){if(me().uid===pending.uid){
    // Read directly: a pending replay upload must not block confirmation recovery.
    try{
      const recovered=await warfrontRequest('/api/warfront/state',{method:'GET'});
      if(me().uid!==pending.uid)return;
      if(recovered?.state)adoptRemoteState(recovered.state);
      const confirmed=seat(p.uid);
      if(confirmed?.zone.id===id&&confirmed.team===t){notify('Deployed to '+meta(confirmed.zone).name+'.');return;}
    }catch(_){}
    notify(e?.message||'Deployment failed. Please try again.');
  }}
  finally{clearTimeout(timer);if(deploymentPending===pending)deploymentPending=null;rerender();}
};
const cardName=id=>{const c=cards().find(x=>String(x.id)===String(id));return c?c.name:String(id);},deck=()=>Array.isArray(window.FATE_WAR_DECK_IDS)?window.FATE_WAR_DECK_IDS.map(String):typeof G!=='undefined'&&Array.isArray(G.p1Deck)?G.p1Deck.map(String):[];
function challengerDeck(ids){const key=a=>(a||[]).map(String).sort().join('|'),wanted=key(ids),presets=Object.values(profile()?.challengerPresets||{});return (!window.FateChallengerAccess||window.FateChallengerAccess.allows(ids))&&ids.length===40&&presets.some(p=>Array.isArray(p?.ids)&&p.ids.length===40&&key(p.ids)===wanted);}
window.validateFateWarDeck=(id,t,ids)=>{const z=state.zones.find(x=>x.id===id);if(!z)return{ok:false,reason:'Unknown Warfront zone.'};const banned=z.bans[opposite(t)]||[],blocked=[...new Set((ids||[]).map(String).filter(x=>banned.includes(x)))];return blocked.length?{ok:false,reason:'Deck contains banned cards: '+blocked.map(cardName).join(', '),blocked}:{ok:true,blocked:[]};};
function beginReplayCapture(req){
  const capture={version:6,mapCode:req.mapCode,zoneId:req.zoneId,startedAt:Date.now(),hands:{a:[],b:[]},actions:[],consolidations:{a:0,b:0},seenBatches:{},lastBoardHash:'',lastViewKey:'',recordingStartedAt:null};
  window.FATE_WAR_REPLAY_CAPTURE=capture;
  const beta=window.fateAuthorityV3Beta;if(!beta||typeof beta.subscribe!=='function')return;
  const recordView=view=>{
    if(/spectator/.test(String(view?.mode || '')))return;
    const s=view&&view.state;if(!s||!Array.isArray(s.board))return;
    const localTeam=req.team||seat(me().uid)?.team||state.service?.[me().uid]?.team||'a',localIndex=Number(view.playerIndex)===1?1:0,teamForIndex=i=>Number(i)===localIndex?localTeam:opposite(localTeam);
    const now=Date.now();
    if(capture.recordingStartedAt===null){capture.recordingStartedAt=now;capture.startedAt=now;capture.recordedPerspective=localTeam;capture.teamASeat=localTeam==='a'?localIndex:1-localIndex;}
    const recordHand=(i,hand)=>{if(!Array.isArray(hand))return;capture.hands[teamForIndex(i)]=hand.map(c=>({id:String(c.id),iid:String(c.iid||''),name:String(c.name||c.id),fate:+c.currentFate||+c.baseFate||0}));};
    recordHand(localIndex,s.players?.[localIndex]?.hand);
    if(Array.isArray(s.completedHands))s.completedHands.forEach((hand,i)=>recordHand(i,hand));else(s.players||[]).forEach((player,i)=>recordHand(i,player&&player.hand));
    const board=[];
    s.board.forEach((zone,z)=>zone.forEach((row,r)=>row.forEach((c,col)=>{if(!c)return;const hidden=c.faceDown===true&&!c.id,id=hidden?'':String(c.id||''),name=hidden?'Face-down card':String(c.name||c.id||'Card'),team=teamForIndex(Number(c.controller??c.owner));board.push({id,iid:String(c.iid||''),name,fate:hidden?0:(+c.currentFate||+c.baseFate||0),team,zone:z,row:r,column:col,faceDown:!!c.faceDown});})));
    const hash=JSON.stringify(board.map(c=>[c.iid,c.zone,c.row,c.column,c.fate,c.faceDown]));
    const batch=view.presentationBatch,batchId=String(batch&&batch.id||''),freshBatch=!!(batchId&&!capture.seenBatches[batchId]);
    let presentationEvents=[];
    if(freshBatch){
      capture.seenBatches[batchId]=1;
      presentationEvents=clone(Array.isArray(batch.events)?batch.events:[]).map(e=>{for(const key of ['playerIndex','fromPlayerIndex','toPlayerIndex'])if(Number.isInteger(Number(e[key])))e[key]=teamForIndex(Number(e[key]))==='b'?1:0;return e;});
      const consolidated=new Set();presentationEvents.forEach(e=>{const type=String(e?.type||'').toUpperCase();if(type==='CARD_CONSOLIDATED'||type==='CONSOLIDATION_COMPLETED')consolidated.add(Number(e.playerIndex));});
      consolidated.forEach(i=>{if(i===0||i===1){const t=i===1?'b':'a';capture.consolidations[t]=(+capture.consolidations[t]||0)+1;}});
    }
    const viewKey=JSON.stringify([s,view.legalCommands,view.privateActionCards]);
    if(freshBatch||viewKey!==capture.lastViewKey){
      capture.lastViewKey=viewKey;capture.lastBoardHash=hash;
      const recordedView=clone(view);
      if(!freshBatch)recordedView.presentationBatch=null;
      capture.actions.push({kind:'snapshot',atMs:Math.max(0,now-capture.recordingStartedAt),turn:+s.turn||0,revision:+s.revision||0,batchId:freshBatch?batchId:'',presentationEvents,board,view:recordedView});
    }
  };
  capture.recordView=recordView;
  // subscribe emits wire messages; presentation batches and the seat live on
  // the assembled adapter view used by the production renderer.
  capture.unsubscribe=beta.subscribe(message=>{
    if(!message?.state)return;
    recordView(typeof beta.replayView==='function'?beta.replayView():message);
  });
}
window.FATE_ONLINE_JOIN_WAR_QUEUE=async req=>{const beta=window.fateAuthorityV3Beta;if(!beta||typeof beta.startUnrankedMatchmaking!=='function'){window.toast&&toast('Authoritative Warfront matchmaking is still loading.');return{ok:false,status:'loading'};}const mine=seat(me().uid),uids=[mine&&mine.player.uid,req.opponentUid].map(String).sort(),key=[req.mapCode,req.zoneId,...uids].join('|');beginReplayCapture(req);window.toast&&toast(req.isAI?'Starting battle against '+req.opponentName+'…':'Entering the exclusive Warfront queue…');try{const result=await beta.startUnrankedMatchmaking({deckIds:req.deckIds,name:me().name,photoURL:me().photo,rankElo:+profile()?.challengerElo||600,queueMode:'warfront',matchmakingKey:key,landscapeId:req.landscapeId,gameSettings:{landscapeMode:'selected',landscapeId:req.landscapeId,turnTimerMinutes:3,healthPressureSeals:true,pressureCardReworks:window.FATE_PRESSURE_CARD_REWORKS_ENABLED===true,zoneControlRework:true,expandedContestedRow:true,zoneLayout444:true},onStatus:s=>{if(s.message){const label=document.getElementById('mm-status')||document.querySelector('#s-matchmaking .mm-status');if(label)label.textContent=s.message;}if(s.status==='matched'){const z=state.zones.find(x=>x.id===req.zoneId);if(z&&s.matchId){z.activeMatch={matchId:String(s.matchId),startedAt:Date.now()};save();}window.toast&&toast(req.isAI?'Starting Warfront battle.':'Warfront opponent found.');}}});const z=state.zones.find(x=>x.id===req.zoneId),seatIndex=Number(result?.connection?.playerIndex);if(z&&result?.credential?.matchId&&(seatIndex===0||seatIndex===1)){z.activeMatch={matchId:String(result.credential.matchId),startedAt:+z.activeMatch?.startedAt||Date.now(),teamASeat:mine?.team==='a'?seatIndex:1-seatIndex};save();}return result;}catch(e){window.FATE_WAR_REPLAY_CAPTURE=null;window.FATE_PENDING_WAR_MATCH=null;window.toast&&toast(e&&e.message||'Warfront queue failed.');return{ok:false,error:String(e&&e.message||e)};}};

window.spectateWarfrontMatch=async id=>{
  const mine=seat(me().uid),z=state.zones.find(x=>x.id===id),beta=window.fateAuthorityV3Beta;
  const matchId=z?.activeMatch?.matchId;
  if(!matchId)return window.toast?.('There is no live match in this zone.');
  if(typeof beta?.startSpectating!=='function')return window.toast?.('Live Warfront spectating is still loading.');
  warSfx('deploy','spectate-'+id,250);
  const teamASeat=Number(z.activeMatch.teamASeat)===1?1:0;
  const perspective=mine?(mine.team==='a'?teamASeat:1-teamASeat):(Math.random()<.5?0:1);
  const mapCode=state.mapCode,originDrawer=drawer;
  const canEnter=()=>state.mapCode===mapCode && warPage==='map' && drawer===originDrawer
    && (!drawer || selectedZoneId===id)
    && !!document.querySelector('#s-challenger.active #ch-content > .ch-tab-pane[data-tab="war"].active');
  try{
    const joined=await beta.startSpectating({matchId,playerIndex:perspective,canEnter});
    // Only the Warfront service may dismiss a live match marker.
    if(joined){drawer='';rerender();}
    return joined;
  }catch(e){window.toast?.(e?.message||'Could not spectate this match.');return false;}
};
function warMatchReward(view,outcome,req){const matchId=String(view?.state?.matchId||'');if(!matchId)return null;let receipts={};try{receipts=JSON.parse(localStorage.getItem(storageKey(MATCH_RECEIPTS))||'{}')||{};}catch(e){}if(receipts[matchId])return receipts[matchId];const localIndex=Number(view.playerIndex)===1?1:0,winner=Number.isInteger(+outcome.winner)?+outcome.winner:null,draw=String(outcome.type||'').toUpperCase()==='DRAW'||winner===null,won=!draw&&winner===localIndex,opponent=view.state?.players?.[1-localIndex]||{},opponentElo=Math.max(0,+opponent.rankElo||600);let result={eloChange:0,xpGained:0,levelsGained:0,newLevel:+profile()?.level||1,drops:[]};if(draw){const p=profile();if(p){const xp=typeof awardXp==='function'?awardXp(36):{xpGained:0,levelsGained:0,newLevel:+p.level||1};if(!window.FateOnline?.submitChallengerResult)p.matchesPlayed=(+p.matchesPlayed||0)+1;if(typeof saveProfile==='function')saveProfile();result={eloChange:0,xpGained:+xp.xpGained||0,levelsGained:+xp.levelsGained||0,newLevel:+xp.newLevel||+p.level||1,drops:[],isDraw:true};}if(window.FateOnline?.submitChallengerResult)window.FateOnline.submitChallengerResult({didWin:false,isDraw:true,isAI:!!req.isAI||String(req.opponentUid||'').startsWith('warfront-ai:'),opponentUid:req.opponentUid,opponentElo,roomCode:matchId,source:'warfront'}).catch(()=>{});}else if(typeof recordChallengerResult==='function'){result=recordChallengerResult(won,opponentElo,(!!req.isAI||String(req.opponentUid||'').startsWith('warfront-ai:')),{source:'warfront',eloGainMultiplier:3,xpMultiplier:3,dropMultiplier:3});}const receipt={matchId,won,draw,opponentElo,eloChange:+result?.eloChange||0,xpGained:+result?.xpGained||0,levelsGained:+result?.levelsGained||0,newLevel:+result?.newLevel||+profile()?.level||1,drops:Array.isArray(result?.drops)?result.drops:[],createdAt:Date.now()};receipts[matchId]=receipt;try{localStorage.setItem(storageKey(MATCH_RECEIPTS),JSON.stringify(receipts));}catch(e){}return receipt;}
function warMatchRewardOnce(view,outcome,req){
  const matchId=String(view?.state?.matchId||'');if(!matchId)return null;
  let receipts={};try{receipts=JSON.parse(localStorage.getItem(storageKey(MATCH_RECEIPTS))||'{}')||{};}catch(e){}
  const p=profile();
  if(p&&(!p.warfrontMatchReceipts||typeof p.warfrontMatchReceipts!=='object'||Array.isArray(p.warfrontMatchReceipts)))p.warfrontMatchReceipts={};
  if(receipts[matchId]){
    if(p&&!p.warfrontMatchReceipts[matchId]){p.warfrontMatchReceipts[matchId]=clone(receipts[matchId]);if(typeof saveProfile==='function')saveProfile();}
    return receipts[matchId];
  }
  if(p&&p.warfrontMatchReceipts[matchId]){receipts[matchId]=clone(p.warfrontMatchReceipts[matchId]);try{localStorage.setItem(storageKey(MATCH_RECEIPTS),JSON.stringify(receipts));}catch(e){}return receipts[matchId];}
  const localIndex=Number(view.playerIndex)===1?1:0,winner=Number.isInteger(+outcome.winner)?+outcome.winner:null;
  if(view.state?.aiTakeoverSeats?.includes(localIndex)){
    window.FATE_WAR_REPLAY_CAPTURE?.unsubscribe?.();window.FATE_PENDING_WAR_MATCH=null;window.FATE_WAR_REPLAY_CAPTURE=null;
    return {reported:false,forfeited:true};
  }
  const draw=String(outcome.type||'').toUpperCase()==='DRAW'||winner===null,won=!draw&&winner===localIndex,opponent=view.state?.players?.[1-localIndex]||{},opponentElo=Math.max(0,+opponent.rankElo||600);
  let result={eloChange:0,xpGained:0,levelsGained:0,newLevel:+p?.level||1,drops:[]};
  if(draw){
    if(p){const xp=typeof awardXp==='function'?awardXp(36):{xpGained:0,levelsGained:0,newLevel:+p.level||1};if(!window.FateOnline?.submitChallengerResult)p.matchesPlayed=(+p.matchesPlayed||0)+1;result={eloChange:0,xpGained:+xp.xpGained||0,levelsGained:+xp.levelsGained||0,newLevel:+xp.newLevel||+p.level||1,drops:[],isDraw:true};}
    if(window.FateOnline?.submitChallengerResult)window.FateOnline.submitChallengerResult({didWin:false,isDraw:true,isAI:!!req.isAI||String(req.opponentUid||'').startsWith('warfront-ai:'),opponentUid:req.opponentUid,opponentElo,roomCode:matchId,source:'warfront'}).catch(()=>{});
  }else if(typeof recordChallengerResult==='function')result=recordChallengerResult(won,opponentElo,(!!req.isAI||String(req.opponentUid||'').startsWith('warfront-ai:')),{source:'warfront',roomCode:matchId,eloGainMultiplier:3,xpMultiplier:3,dropMultiplier:3});
  const receipt={matchId,won,draw,opponentElo,eloChange:+result?.eloChange||0,xpGained:+result?.xpGained||0,levelsGained:+result?.levelsGained||0,newLevel:+result?.newLevel||+p?.level||1,drops:Array.isArray(result?.drops)?result.drops:[],createdAt:Date.now()};
  if(p&&window.FateWarfrontMedals){
    const team=req.team||state.service?.[me().uid]?.team||seat(me().uid)?.team;
    const totals=Array.isArray(outcome.totalFate)?outcome.totalFate:[];
    const cap=window.FATE_WAR_REPLAY_CAPTURE;
    const stats={totalFateGenerated:+totals[localIndex]||0,fateDifferential:Math.max(0,(+totals[localIndex]||0)-(+totals[1-localIndex]||0)),consolidations:+cap?.consolidations?.[team]||0,durationMs:+view.state?.turnClockUsage?.consumedMs?.[localIndex]||0};
    const match={winnerTeam:won?team:null,stats,forfeitSweep:!!view.state?.warfrontForfeit,forfeit:String(outcome.type||'').toUpperCase()==='CONCEDED'};
    receipt.medalIds=window.FateWarfrontMedals.unlock(p,window.FateWarfrontMedals.evaluateMatch(match,team,req.zoneId));
  }
  receipts[matchId]=receipt;
  if(p){p.warfrontMatchReceipts[matchId]=clone(receipt);const keys=Object.keys(p.warfrontMatchReceipts).sort((a,b)=>(+p.warfrontMatchReceipts[b]?.createdAt||0)-(+p.warfrontMatchReceipts[a]?.createdAt||0));keys.slice(100).forEach(key=>delete p.warfrontMatchReceipts[key]);if(typeof saveProfile==='function')saveProfile();}
  try{localStorage.setItem(storageKey(MATCH_RECEIPTS),JSON.stringify(receipts));}catch(e){}
  return receipt;
}
warMatchReward=warMatchRewardOnce;
window.renderWarfrontMatchRewards=rw=>{if(!rw)return'';const elo=rw.eloChange>0?'+'+rw.eloChange:String(rw.eloChange||0),dropCopy=rw.drops?.length?rw.drops.map(esc).join(' · '):'No booster drop this match';return'<div class="win-result-mode challenger">WARFRONT · 3× REWARDS</div><div class="win-rewards-grid"><div class="win-reward-box"><div class="wrb-label">CHALLENGER ELO</div><div class="wrb-value" style="color:'+(rw.eloChange>0?'#7fff90':rw.eloChange<0?'#ff7070':'var(--dim)')+';">'+elo+'</div><div class="wrb-sub">'+(rw.won?'Victory gain tripled':rw.draw?'Draw · no ELO change':'Loss unchanged')+'</div></div><div class="win-reward-box"><div class="wrb-label">XP GAINED</div><div class="wrb-value" style="color:var(--fate);">+'+rw.xpGained+'</div><div class="wrb-sub">3× Warfront XP</div></div><div class="win-reward-box"><div class="wrb-label">DROP ROLLS</div><div class="wrb-value">'+(rw.drops?.length||0)+'</div><div class="wrb-sub">'+dropCopy+'</div></div></div>'+rewardMedals(rw)};
window.fateCompleteWarfrontMatch=(view,outcome)=>{
  const req=window.FATE_PENDING_WAR_MATCH,cap=window.FATE_WAR_REPLAY_CAPTURE;
  if(!req||req.mapCode!==state.mapCode||!view||!outcome)return false;
  const zone=state.zones.find(z=>z.id===req.zoneId),team=req.team||state.service?.[me().uid]?.team||seat(me().uid)?.team;
  if(!zone||!team)return false;
  const mine={zone,team};
  const localIndex=Number(view.playerIndex)===1?1:0,winner=Number.isInteger(+outcome.winner)?+outcome.winner:null;
  const winnerTeam=winner===null?null:winner===localIndex?mine.team:opposite(mine.team),matchReward=warMatchReward(view,outcome,req);
  if(cap&&typeof cap.recordView==='function')cap.recordView(view);
  if(cap&&typeof cap.unsubscribe==='function')cap.unsubscribe();
  if(view.state.warfrontForfeit){
    // The authority already recorded the sweep and ELO. Do not submit another
    // battle or let a client override its commendation eligibility.
    pullRemoteState();
    window.FATE_PENDING_WAR_MATCH=null;window.FATE_WAR_REPLAY_CAPTURE=null;
    return {reported:true,reward:matchReward,forfeitSweep:true};
  }
  if(!winnerTeam){mine.zone.activeMatch=null;save();window.FATE_PENDING_WAR_MATCH=null;window.FATE_WAR_REPLAY_CAPTURE=null;window.toast&&toast('Draw recorded. No Warfront star was awarded; the matchup remains open.');return{reported:false,draw:true,reward:matchReward};}
  const totals=Array.isArray(outcome.totalFate)?outcome.totalFate:[0,0],diff=Math.abs((+totals[0]||0)-(+totals[1]||0));
  // Zero means unavailable and is excluded from the speed ranking. Never fall
  // back to queue-inclusive wall time for matches on older servers.
  const clockMs=view.state?.turnClockUsage?.consumedMs;
  const stats={a:{totalFateGenerated:0,fateDifferential:0,durationMs:0,consolidations:+cap?.consolidations?.a||0},b:{totalFateGenerated:0,fateDifferential:0,durationMs:0,consolidations:+cap?.consolidations?.b||0}};
  stats[mine.team].durationMs=Math.max(0,Number(clockMs?.[localIndex])||0);
  stats[opposite(mine.team)].durationMs=Math.max(0,Number(clockMs?.[1-localIndex])||0);
  stats[mine.team].totalFateGenerated=+totals[localIndex]||0;stats[opposite(mine.team)].totalFateGenerated=+totals[1-localIndex]||0;stats[winnerTeam].fateDifferential=diff;
  for(const seatIndex of view.state?.aiTakeoverSeats||[]){
    const team=seatIndex===localIndex?mine.team:opposite(mine.team);
    stats[team]={totalFateGenerated:0,fateDifferential:0,durationMs:0,consolidations:0};
  }
  const replay=cap?{version:cap.version,recordedPerspective:cap.recordedPerspective,teamASeat:cap.teamASeat,hands:cap.hands||{a:[],b:[]},actions:cap.actions||[],startedAt:cap.startedAt,completedAt:Date.now()}:null;
  const matchId=String(view.state&&view.state.matchId||'war-'+Date.now()),forfeit=String(outcome.type||'').toUpperCase()==='CONCEDED';
  let ok=false;
  if(forfeit){

    ok=window.fateClanEventReportMatch({zoneId:req.zoneId,winnerTeam,matchId:matchId+'-forfeit',playerStats:stats,participants:req.participants,replayId:matchId,replay,forfeitSweep:true,starValue:1});
    window.toast&&toast(state.teams[winnerTeam].name+' wins this forfeited game.');
  }else ok=window.fateClanEventReportMatch({zoneId:req.zoneId,winnerTeam,matchId,playerStats:stats,participants:req.participants,replayId:matchId,replay});
  window.FATE_PENDING_WAR_MATCH=null;window.FATE_WAR_REPLAY_CAPTURE=null;
  return{reported:ok,reward:matchReward,forfeitSweep:forfeit};
};
const completeWarfrontMatch=window.fateCompleteWarfrontMatch;
window.fateCompleteWarfrontMatch=(view,outcome)=>{
  const req=window.FATE_PENDING_WAR_MATCH;
  try{return completeWarfrontMatch(view,outcome);}
  finally{
    if(req&&req.mapCode===state.mapCode&&outcome&&view?.state?.matchId){
      const uid=me().uid,z=state.zones.find(z=>z.id===req.zoneId),team=req.team||state.service?.[uid]?.team;
      if(z&&team&&z[team]?.uid===uid&&!z[team].isAI){
        state.service ||= {};const service=state.service[uid] ||= {...clone(z[team]),team,zoneId:z.id,matchIds:[]};
        const id=String(view.state.matchId)+(view.state.warfrontForfeit?'-forfeit':'');
        if(!service.matchIds.includes(id))service.matchIds.push(id);
        if(service.matchIds.length<LIMIT){
          releasedWarfrontSeat={mapCode:req.mapCode,zoneId:z.id,team,uid,matchId:id};
          z[team]=null;
        }else releasedWarfrontSeat=null;
        if(z.activeMatch?.matchId===view.state.matchId)z.activeMatch=null;
        save({remote:false});rerender();
      }
      remoteLastSuccess=0;void pullRemoteState();
    }
  }
};
window.enterWarEventQueue=id=>{lifecycle();const m=seat(me().uid),z=state.zones.find(x=>x.id===id),s=z&&score(z);if(!m||m.zone!==z||state.status!=='active'||!z.a||!z.b||z.activeMatch||s.played>=LIMIT){typeof playSfx==='function'&&playSfx('blocked');return window.toast&&toast(z?.activeMatch?'A match is already underway in this zone.':'This reserved queue is not ready.');}if(typeof window.openWarfrontDeckPicker!=='function'){typeof playSfx==='function'&&playSfx('blocked');return window.toast&&toast('The Challenger deck selector is still loading.');}const zoneName=meta(z).name;warSfx('open','deck-'+id,180);return window.openWarfrontDeckPicker({title:'Choose a Deck · '+zoneName,modeLabel:zoneName.toUpperCase()+' QUEUE',subcopy:'Select one complete Challenger deck. Deployment begins immediately after confirmation.',onSelect:choice=>{const ids=Array.isArray(choice?.deckIds)?choice.deckIds:[];if(ids.length!==40||!challengerDeck(ids)){typeof playSfx==='function'&&playSfx('blocked');return window.toast&&toast('Warfront only accepts complete Challenger decks.');}if(typeof closeModal==='function')closeModal();warSfx('deploy','queue-'+id,350);const r=z[opposite(m.team)];window.FATE_ONLINE_PENDING_ROOM_DECK=choice;window.FATE_PENDING_WAR_MATCH={mapCode:state.mapCode,team:m.team,participants:clone({a:z.a,b:z.b}),zoneId:id,zoneName,queueLabel:zoneName+' Warfront Queue',opponentUid:r.uid,opponentName:r.name,isAI:!!r.isAI,landscapeId:z.landscape.id,landscape:clone(z.landscape),bannedCardIds:[],deckIds:[...ids],selectedDeckKey:choice.selectedDeckKey,selectedDeckName:choice.selectedDeckName,matchNumber:s.played+1,rewards:{eloGain:3,xp:3,drops:3,eloLoss:1}};window.toast&&toast('Entering the '+zoneName+' Warfront queue…');return window.FATE_ONLINE_JOIN_WAR_QUEUE(window.FATE_PENDING_WAR_MATCH);}});};
function profile(){return window.USER_PROFILE||(typeof USER_PROFILE!=='undefined'?USER_PROFILE:null);}
function saveTestProfile(){if(typeof saveProfile==='function')saveProfile();}
function testMedals(all){const p=profile();if(!p)return false;p.ownedMedals=all?Array.from({length:100},(_,i)=>i+1):[];p.displayedMedals=all?[1,2,3]:[];saveTestProfile();window.toast&&toast(all?'All 100 medals unlocked for testing.':'All medals removed.');rerender();return true;}
function backupSimulation(){simulationSession=true;remoteGeneration++;if(localStorage.getItem(storageKey(SIMBACKUP)))return;const p=profile()||{},defaults={starlight:0,unopenedPacks:0,unopenedBooster2Packs:0,ownedMedals:[],displayedMedals:[],warfrontParticipations:0,warfrontWins:0,warfrontRewardReceipts:{},warfrontMatchReceipts:{}},values={};Object.keys(defaults).forEach(k=>values[k]=clone(p[k]===undefined?defaults[k]:p[k]));localStorage.setItem(storageKey(SIMBACKUP),JSON.stringify({state:clone(state),profile:values,receipts:localStorage.getItem(storageKey(RECEIPTS)),matchReceipts:localStorage.getItem(storageKey(MATCH_RECEIPTS))}));}
function fakeReplay(){const pool=cards().length?cards():Array.from({length:40},(_,i)=>({id:i+1,name:'Card '+(i+1),fate:1+i%9})),pick=()=>{const c=pool[Math.floor(Math.random()*pool.length)];return{id:String(c.id),name:String(c.name||'Unknown Card'),fate:+c.fate||1+Math.floor(Math.random()*9)};};return{version:1,hands:{a:Array.from({length:7},pick),b:Array.from({length:7},pick)},actions:Array.from({length:18},(_,i)=>({...pick(),team:i%2?'b':'a',zone:Math.floor(Math.random()*3),turn:Math.floor(i/2)+1}))};}
function simulatedState(archives,lastResult,matchCounts){const current=me(),s=fresh(state.sequence,archives||[],lastResult||null),counts=matchCounts||Array(5).fill(LIMIT),namesA=['Astra','Morrow','Vale','Kestrel'],namesB=['Rook','Ember','Sable','Orion','Vesper'],currentPhoto=current.photo&&current.photo!=='blank.png'?current.photo:'pfp/pfp1.png';s.status='active';s.startedAt=Date.now()-3600000;s.endsAt=Date.now()+DURATION;s.zones.forEach((z,i)=>{z.a=i===0?{uid:current.uid,name:current.name,photo:currentPhoto,elo:current.elo,joinedAt:Date.now()}:{uid:'sim-a-'+i,name:namesA[i-1]||'Aegis',photo:'pfp/pfp'+(10+i)+'.png',elo:650+i*135,joinedAt:Date.now()};z.b={uid:'sim-b-'+i,name:namesB[i],photo:'pfp/pfp'+(20+i)+'.png',elo:720+i*140,joinedAt:Date.now()};for(let n=0;n<(counts[i]||0);n++){const winnerTeam=Math.random()<.5?'a':'b',stats={};['a','b'].forEach(t=>stats[t]={totalFateGenerated:30+Math.floor(Math.random()*171),fateDifferential:Math.floor(Math.random()*51),durationMs:45000+Math.floor(Math.random()*240000),consolidations:Math.floor(Math.random()*10)});z.matches.push({id:'simulation-'+Date.now()+'-'+i+'-'+n,winnerTeam,completedAt:Date.now()-Math.floor(Math.random()*3500000),stats:clone(stats[winnerTeam]),playerStats:stats,bans:{a:[],b:[]},replayId:'sim-replay-'+i+'-'+n,replay:fakeReplay()});}});return s;}
function simulation(){backupSimulation();state=simulatedState(state.archives,state.lastResult);save({remote:false});finish('simulation',{remote:false});window.toast&&toast('Simulated 15 matches. Use /eventreset to undo.');rerender();}
function endSplashSimulation(){backupSimulation();state=simulatedState(state.archives,state.lastResult);state.status='active';save({remote:false});finish('end-screen-simulation',{remote:false});postWarMap=false;drawer='';window.toast&&toast('Simulated the 24-hour Warfront end state. Use /eventreset to undo.');rerender();}
function randomEvent(){backupSimulation();const total=1+Math.floor(Math.random()*14),counts=[0,0,0,0,0];for(let n=0;n<total;n++){const open=counts.map((v,i)=>v<LIMIT?i:-1).filter(i=>i>=0),i=open[Math.floor(Math.random()*open.length)];counts[i]++;}state=simulatedState(state.archives,state.lastResult,counts);state.zones.forEach(z=>{if(score(z).played>=LIMIT)return;['a','b'].forEach(t=>{const locked=Math.random()<.5;z.bansLocked[t]=locked;z.bans[t]=locked?['1','2','3'].map(id=>String(+id+Math.floor(Math.random()*30))):[];});});drawer='record';save({remote:false});window.toast&&toast('Generated a random live war with '+total+' completed matches.');rerender();}
function archiveSimulation(){backupSimulation();const live=state;state=simulatedState([],null);state.mapCode='ARCHIVE-'+Date.now().toString(36).toUpperCase();const report=archive('archive-simulation');state=live;report.localReward=null;state.archives=[report,...(state.archives||[])].slice(0,30);archiveCode=report.mapCode;drawer='archive';save({remote:false});window.toast&&toast('A complete simulated war was added to the archive.');rerender();}
function clearArchive(){backupSimulation();state.archives=[];state.lastResult=null;archiveCode='';drawer='archive';save({remote:false});window.toast&&toast('Warfront archive cleared.');rerender();}
function simulateMatchReplay(){backupSimulation();let m=allMatches()[0];if(!m){state=simulatedState(state.archives,state.lastResult,[1,0,0,0,0]);save({remote:false});m=allMatches()[0];}else{const live=state.zones.flatMap(z=>z.matches||[]).find(x=>x.id===m.id);if(live){live.replay=fakeReplay();live.replayId='manual-simulation';save({remote:false});m=findMatch(m.id);}else{for(const r of state.archives||[])for(const z of r.zones||[]){const hit=(z.matches||[]).find(x=>x.id===m.id);if(hit){hit.replay=fakeReplay();hit.replayId='manual-simulation';}}save({remote:false});m=findMatch(m.id);}}window.openWarReplay(m.id);window.toast&&toast('Generated a replayable simulated match.');}
function resetSimulation(){simulationSession=false;remoteGeneration++;acceptedRemoteRevision=-1;remoteLastSuccess=0;let b=null;try{b=JSON.parse(localStorage.getItem(storageKey(SIMBACKUP))||'null');}catch(e){}if(!b){window.toast&&toast('No event simulation to reset.');return;}state=normalize(b.state)||fresh(1,[]);const p=profile();if(p&&b.profile)Object.keys(b.profile).forEach(k=>p[k]=clone(b.profile[k]));if(b.receipts==null){if(localStorage.removeItem)localStorage.removeItem(storageKey(RECEIPTS));else localStorage.setItem(storageKey(RECEIPTS),'{}');}else localStorage.setItem(storageKey(RECEIPTS),b.receipts);if(b.matchReceipts==null){if(localStorage.removeItem)localStorage.removeItem(storageKey(MATCH_RECEIPTS));else localStorage.setItem(storageKey(MATCH_RECEIPTS),'{}');}else localStorage.setItem(storageKey(MATCH_RECEIPTS),b.matchReceipts);if(localStorage.removeItem)localStorage.removeItem(storageKey(SIMBACKUP));else localStorage.setItem(storageKey(SIMBACKUP),'');drawer='';archiveCode='';selectedTeam=null;saveTestProfile();save({remote:false});pullRemoteState();window.toast&&toast('Event simulation and its rewards were reset.');rerender();}
async function runWarfrontServerCommand(action){
  if(localStorage.getItem(storageKey(SIMBACKUP)))resetSimulation();
  try{
    const u=onlineIdentity(),generation=remoteGeneration;
    if(!u?.uid)throw new Error('Sign in before issuing a Warfront command.');
    const r=await warfrontRequest('/api/warfront/command',{method:'POST',body:{uid:u.uid,action}});
    if(generation!==remoteGeneration||onlineIdentity()?.uid!==u.uid)return false;
    const commanded=normalize(clone(r?.state));
    if(!commanded)throw new Error('Warfront command returned no usable event state.');
    remoteLastSuccess=Date.now();remoteError='';adoptRemoteState(commanded);
    try{localStorage.setItem(storageKey(KEY),JSON.stringify(state));}catch(e){}
    selectedMatchId='';selectedTeam=null;selectedZoneId='heartland';warPage='briefing';postWarMap=false;drawer='';archiveCode='';banSearch='';lastUiSnapshot=null;
    window.dispatchEvent(new CustomEvent('fate-war-event-updated',{detail:{state,remote:true,command:action}}));
    rerender();
    if(action==='human')window.toast&&toast('Human-only Warfront deployment started. Empty seats will stay empty.');
    if(action==='deployment')window.toast&&toast('Fresh Warfront deployment phase started.');
    return true;
  }catch(e){window.toast&&toast(e?.message||'Warfront command failed.');await pullRemoteState();return false;}
}
function startFreshDeployment(){window.toast&&toast('Opening a fresh Warfront deployment…');return runWarfrontServerCommand('deployment');}
const warBriefingWithoutRules=briefing;
briefing=(...args)=>warBriefingWithoutRules(...args).replace('<nav>','<nav><button onclick="openWarRules()">Win conditions</button>');
rulesPanel=()=>'<section class="war4-rules"><header><div><span>WARFRONT FIELD MANUAL</span><h2>Conditions of Victory</h2></div><button onclick="closeWarDrawer()">×</button></header><div class="war4-rules-body"><aside><span>CAMPAIGN OBJECTIVE</span><strong>15</strong><b>BATTLES ACROSS FIVE FRONTS</b><p>Play up to three matches per campaign across your alliance’s fronts. You leave your post after each match. Every front keeps its fixed landscape and three-battle limit.</p><div><i>3×</i><span>ELO · XP · DROPS</span></div></aside><main><div class="war4-rule"><i>01</i><span><b>COMMIT TO AN ALLIANCE</b><em>Choose Comintern or The Free World, then claim one of five open command posts. Deployment lasts 24 hours. Empty posts are filled by AI when battle begins. During battle, claim an open or AI-held post; human-held posts cannot be taken. Displaced AI seek another open post on their alliance. A live match finishes before the new occupant can play.</em></span></div><div class="war4-rule"><i>02</i><span><b>WIN YOUR FRONT</b><em>Fight a best-of-three series against the commander opposite you. Battle lasts 24 hours. AI-only fronts play throughout the day. Unplayed human–AI battles receive random results only at the deadline. Win at least two of the three games to control the front. Every match win earns one Battle Star.</em></span></div><div class="war4-rule"><i>03</i><span><b>EARN FIELD HONORS</b><em>Campaign-wide commendations for Fate differential, fastest victory, and consolidations each award one bonus star to the leading alliance.</em></span></div><div class="war4-rule decisive"><i>04</i><span><b>OUTSCORE THE ENEMY</b><em>Battle Stars from all five fronts and all Commendation Stars are combined. When the campaign closes, the alliance with the greater total wins the Warfront.</em></span></div></main></div><footer><b>FORFEIT:</b><span>THE ENTIRE FRONT IS CONCEDED 0–3</span><i>·</i><span>RESULTS LAST 24 HOURS, THEN DEPLOYMENT OPENS AUTOMATICALLY</span></footer></section>';
function war8Roster(r,t){return(r.players||[]).filter(p=>p.team===t).map(p=>({player:p,zone:meta((r.zones||[]).find(z=>z.id===p.zoneId)||{id:p.zoneId,mapId:r.mapId}).name})).filter(x=>x.player).map(x=>'<article class="team-'+t+'">'+avatar(x.player,true)+'<div><b>'+esc(x.player.name)+'</b><span>'+esc(x.zone)+'</span></div></article>').join('');}
function war8FrontCards(r){return(r.zones||[]).map(z=>{const m=meta(z),s=score(z),leader=s.a===s.b?'UNSETTLED':esc(r.teams[s.a>s.b?'a':'b'].name);return'<article><img src="'+landscapeArt(z.landscape||{})+'" alt="" onerror="this.style.display=\'none\'"><div><span>FRONT '+m.no+'</span><b>'+esc(m.name)+'</b><em>'+esc(z.landscape?.shortName||'Classified theater')+'</em></div><strong>'+s.a+'–'+s.b+'<small>'+leader+'</small></strong></article>';}).join('');}
postWarSplash=r=>{const remaining=Math.max(0,Math.ceil((Math.max(+state.postWarUntil||0,(+r.completedAt||0)+POST_WAR_DURATION)-Date.now())/3600000)),winner=r.winner==='draw'?'THE FRONT HOLDS':esc(r.teams[r.winner].name)+' PREVAILS';return'<section class="war8-conclusion"><div class="war8-conclusion-shell"><header><span>WARFRONT · '+esc(r.mapCode)+'</span><b>CAMPAIGN SEALED</b><em>FINAL INTELLIGENCE · '+remaining+'H REMAINING</em></header><main><section class="war8-conclusion-verdict"><div class="war8-conclusion-seal">'+(r.winner==='draw'?'—':r.winner==='a'?'I':'II')+'</div><div class="war8-conclusion-copy"><span>THE CAMPAIGN IS CONCLUDED</span><h1>'+winner+'</h1><p>The guns have fallen silent. The complete operational record remains available until the intelligence window closes.</p></div><div class="war8-conclusion-score"><article class="team-a"><b>'+r.score.a+'</b><span>'+esc(r.teams.a.name)+'<small>'+r.score.match.a+' match + '+r.score.award.a+' commendation</small></span></article><i>FINAL<br><small>'+r.matches+' BATTLES</small></i><article class="team-b"><b>'+r.score.b+'</b><span>'+esc(r.teams.b.name)+'<small>'+r.score.match.b+' match + '+r.score.award.b+' commendation</small></span></article></div></section><aside class="war8-conclusion-forces"><section class="team-a"><header><span>ALLIANCE I</span><b>'+esc(r.teams.a.name)+'</b></header><div>'+war8Roster(r,'a')+'</div></section><section class="team-b"><header><span>ALLIANCE II</span><b>'+esc(r.teams.b.name)+'</b></header><div>'+war8Roster(r,'b')+'</div></section></aside></main><section class="war8-conclusion-fronts"><header><span>FIVE-FRONT DISPOSITION</span><b>FINAL THEATER OUTCOMES</b></header><div>'+war8FrontCards(r)+'</div></section><nav><button onclick="viewLastWarMap()">VIEW FINAL MAP</button><button onclick="openLastWarReport()">OPEN AFTER-ACTION REPORT</button><button onclick="openWarArchive()">CAMPAIGN ARCHIVE</button></nav></div></section>';};
recordPanel=r=>{const rw=r.localReward,winner=r.winner==='draw'?'WAR ENDS IN A DRAW':esc(r.teams[r.winner].name)+' VICTORY',fronts={a:0,b:0};(r.zones||[]).forEach(z=>{const s=score(z);if(s.a!==s.b)fronts[s.a>s.b?'a':'b']++;});const citation=rw?'<section class="war8-report-citation"><span>'+(rw.won?'VICTORY CITATION':'SERVICE CITATION')+'</span><div><b>'+rw.packs+'<small>PACKS</small></b><b>'+rw.starlight+'<small>STARLIGHT</small></b></div><p>'+rw.base+' Fates Entwined · '+rw.snow+' Snow on the Carpathians</p>'+rewardMedals(rw)+'</section>':'<section class="war8-report-citation archived"><span>SEALED CAMPAIGN FILE</span><p>No personal service rewards are attached to this archived report.</p></section>';return'<section class="war8-report"><header><div><span>SUPREME COMMAND · '+esc(r.mapCode)+'</span><h2>After-Action Report</h2></div><time>'+new Date(r.completedAt).toLocaleString()+'</time><button onclick="closeWarDrawer()">×</button></header><div class="war8-report-body"><aside class="war8-report-summary"><span>FINAL DISPOSITION</span><h3>'+winner+'</h3><div class="war8-report-score"><article class="team-a"><b>'+r.score.a+'</b><span>'+esc(r.teams.a.name)+'</span><small>'+fronts.a+' FRONTS HELD</small></article><i>FINAL<br><small>'+r.matches+' BATTLES</small></i><article class="team-b"><b>'+r.score.b+'</b><span>'+esc(r.teams.b.name)+'</span><small>'+fronts.b+' FRONTS HELD</small></article></div>'+citation+'</aside><main class="war8-report-intel"><section class="war8-report-fronts"><header><span>SECTION I</span><h4>Frontline Outcome</h4></header><div>'+(r.zones||[]).map(z=>{const m=meta(z),s=score(z),leader=s.a===s.b?'UNSETTLED':esc(r.teams[s.a>s.b?'a':'b'].name);return'<article><img src="'+landscapeArt(z.landscape||{})+'" alt="" onerror="this.style.display=\'none\'"><span>'+m.no+'</span><div><b>'+esc(m.name)+'</b><em>'+esc(z.landscape?.shortName||'Classified theater')+'</em></div><strong>'+s.a+'–'+s.b+'<small>'+leader+'</small></strong></article>';}).join('')+'</div></section><div class="war8-report-lower"><section class="war8-report-honors"><header><span>SECTION II</span><h4>Field Commendations</h4></header><div>'+r.achievements.map(a=>'<article><i>'+awardIcon(a.id)+'</i><div><b>'+esc(a.name)+'</b>'+(a.leader?'<em class="war8-honor-recipient"><strong>'+esc(a.leader.name)+'</strong><small>'+esc(r.teams[a.leader.team]?.name||'Unassigned alliance')+' · '+esc(a.display)+'</small></em>':'<em>Unawarded</em>')+'</div></article>').join('')+'</div></section><section class="war8-report-rosters"><header><span>SECTION III</span><h4>Command Roster</h4></header><div><section class="team-a"><b>'+esc(r.teams.a.name)+'</b>'+war8Roster(r,'a')+'</section><section class="team-b"><b>'+esc(r.teams.b.name)+'</b>'+war8Roster(r,'b')+'</section></div></section></div></main></div><footer><button onclick="viewLastWarMap()">VIEW FINAL TACTICAL MAP</button></footer></section>';};
async function prepareWarfrontQueue(req){
  const uid=me().uid,r=await warfrontRequest('/api/warfront/state',{method:'GET'});
  if(me().uid!==uid)throw new Error('Account changed. Reopen the Warfront zone.');
  if(!r?.state)throw new Error('Could not confirm the live Warfront. Please reconnect.');
  adoptRemoteState(r.state);
  const live=r.state,z=live.zones.find(zone=>zone.id===req.zoneId),team=z?.a?.uid===uid?'a':z?.b?.uid===uid?'b':null;
  if(!team||live.status!=='active'||!z.a||!z.b)throw new Error('Your live Warfront zone is not ready. Return to the map.');
  if(z.activeMatch||score(z).played>=LIMIT)throw new Error(z.activeMatch?'This zone already has a match underway.':'This front is already settled.');
  const opponent=z[opposite(team)];
  return {...req,team,participants:clone({a:z.a,b:z.b}),mapCode:live.mapCode,opponentUid:opponent.uid,opponentName:opponent.name,isAI:!!opponent.isAI,landscapeId:z.landscape.id,landscape:clone(z.landscape)};
}
const warQueueWithoutWaitingScreen=window.FATE_ONLINE_JOIN_WAR_QUEUE;
window.FATE_ONLINE_JOIN_WAR_QUEUE=async req=>{
  window.FATE_PENDING_WAR_MATCH=req;
  window.stopMenuMusicForWarfrontStart?.();
  if(!req.isAI&&typeof window.showMatchmakingScreen==='function')window.showMatchmakingScreen({onlineQueue:false,queueMode:'warfront',externallyManaged:true});
  const status=message=>{const label=document.getElementById('mm-status')||document.querySelector('#s-matchmaking .mm-status');if(label)label.textContent=message;};
  status('Checking your live Warfront assignment…');
  try{
    const current=await prepareWarfrontQueue(req);window.FATE_PENDING_WAR_MATCH=current;
    if(current.isAI){
      const opponent=current.participants[opposite(current.team)];
      if(typeof showOpponentFound==='function')await new Promise(resolve=>showOpponentFound({...opponent,img:opponent.photo},0,0,resolve));
      status('Starting battle against '+current.opponentName+'…');
    }else status('Waiting in '+current.zoneName+' Warfront Queue…');
    const result=await warQueueWithoutWaitingScreen(current);
    if(!result?.ok)status(result?.error||'Warfront queue stopped. Return to the map and try again.');
    return result;
  }catch(error){status(error.message||'Could not enter Warfront queue.');window.toast&&toast(error.message);return {ok:false,error:error.message};}
};
const cancelMatchmakingWithoutWarfront=window.cancelMatchmaking;
window.cancelMatchmaking=()=>{if(window.FATE_PENDING_WAR_MATCH){window.fateAuthorityV3Beta?.leaveMatchmaking?.().catch(()=>{});window.FATE_PENDING_WAR_MATCH=null;}return cancelMatchmakingWithoutWarfront?.();};
window.openWarRules=()=>{warSfx('dossier','rules',160);drawer='rules';rerender();};
window.fateClanEventChatCommand=c=>{const cmd=String(c||'').trim().toLowerCase();if(cmd==='/warfront human'){runWarfrontServerCommand('human');return true;}if(cmd==='/event deployment'){startFreshDeployment();return true;}if(cmd==='/eventsimulation'){simulation();return true;}if(cmd==='/event end simulation'){endSplashSimulation();return true;}if(cmd==='/eventrandom'){randomEvent();return true;}if(cmd==='/eventreset'){resetSimulation();return true;}if(cmd==='/match replay'){simulateMatchReplay();return true;}if(cmd==='/archive simulation'){archiveSimulation();return true;}if(cmd==='/archiveclear'){clearArchive();return true;}if(cmd==='/medals')return testMedals(true);if(cmd==='/medalsreset')return testMedals(false);if(cmd==='/event end'){runWarfrontServerCommand('end');return true;}if(cmd!=='/event 1 2 3')return false;runWarfrontServerCommand('start');return true;};
window.fateClanEventReportMatch=p=>{p=p||{};lifecycle();const z=state.zones.find(x=>x.id===p.zoneId);if(state.status!=='active'||!z||!['a','b'].includes(p.winnerTeam))return false;const id=String(p.matchId||'war-'+Date.now()),existing=z.matches.find(m=>m.id===id);if(existing){if(p.replay&&!existing.replay){existing.replay=clone(p.replay);save();}return false;}if(score(z).played>=LIMIT||(!p.participants&&(!z.a||!z.b)))return false;const legacy={totalFateGenerated:Math.max(0,+p.totalFateGenerated||+p.stats?.totalFateGenerated||0),fateDifferential:Math.max(0,+p.fateDifferential||+p.stats?.fateDifferential||0),durationMs:Math.max(0,+p.durationMs||+p.stats?.durationMs||0),consolidations:Math.max(0,+p.consolidations||+p.stats?.consolidations||0)},source=p.playerStats||p.stats?.players||{},clean=s=>({totalFateGenerated:Math.max(0,+s?.totalFateGenerated||+s?.totalFate||0),fateDifferential:Math.max(0,+s?.fateDifferential||0),durationMs:Math.max(0,+s?.durationMs||0),consolidations:Math.max(0,+s?.consolidations||0)}),playerStats={a:clean(source.a),b:clean(source.b)};if(!source[p.winnerTeam])playerStats[p.winnerTeam]=legacy;const replay=p.replay&&Array.isArray(p.replay.actions)?clone(p.replay):null;z.activeMatch=null;z.matches.push({id,participants:clone(p.participants||{a:z.a,b:z.b}),winnerTeam:p.winnerTeam,completedAt:+p.completedAt||Date.now(),stats:legacy,playerStats,bans:clone(z.bans),replayId:p.replayId||null,replay,forfeitSweep:!!p.forfeitSweep,starValue:1});z.bans={a:[],b:[]};z.bansLocked={a:false,b:false};save();warSfx(+p.starValue>=LIMIT?'commendation':'deploy','result-'+id,700);if(allComplete()){if(!simulationSession)pushRemoteState().then(()=>pullRemoteState());else finish('all-matchups',{remote:false});}rerender();return true;};
window.getFateClanEventState=()=>{lifecycle();return clone(state);};window.forceFinishFateClanEvent=()=>{if(state.status==='active')runWarfrontServerCommand('end');};window.renderChWarEventTab=render;window.addEventListener('storage',e=>{if(e.key===storageKey(KEY)){state=load();loadedStorageKey=storageKey(KEY);rerender();}});window.addEventListener('fate-online-auth',()=>{const next=storageKey(KEY);if(next!==loadedStorageKey){remoteGeneration++;acceptedRemoteRevision=-1;remoteLastSuccess=0;remoteError='';simulationSession=false;loadedStorageKey=next;state=load();drawer='';archiveCode='';selectedTeam=null;rerender();}pullRemoteState();});window.addEventListener('focus',pullRemoteState);document.addEventListener?.('visibilitychange',()=>{if(!document.hidden)pullRemoteState();});document.readyState==='loading'?document.addEventListener('DOMContentLoaded',installReplayIsolationGuard,{once:true}):installReplayIsolationGuard();setTimeout(()=>{if(!simulationSession&&localStorage.getItem(storageKey(SIMBACKUP)))resetSimulation();else pullRemoteState();},700);let backgroundPollTicks=0;setInterval(()=>{if(document.hidden)return;const watching=document.getElementById('s-challenger')?.classList.contains('active')&&document.querySelector('#ch-content > .ch-tab-pane.active[data-tab="war"]');if(watching||++backgroundPollTicks>=8){backgroundPollTicks=0;pullRemoteState();}},500);
window.addEventListener('keydown',e=>{if(e.key!=='Escape')return;const warTab=document.querySelector('.ch-tab[data-tab="war"].active'),screen=document.getElementById('s-challenger');if(!warTab||!screen||getComputedStyle(screen).display==='none')return;e.preventDefault();e.stopImmediatePropagation();if(drawer==='zone-history')return window.openWarZone(selectedZoneId);if(drawer==='match-detail')return window.openWarMatches();if(drawer)return window.closeWarDrawer();if(warPage==='map')return window.openWarBriefing();},true);
})();
