import {readFileSync} from 'node:fs';
const LOCAL_AI_PROFILES=JSON.parse(readFileSync(new URL('./local-ai-profiles.json',import.meta.url),'utf8'));
import crypto from 'node:crypto';
import {normalizeMultiplayerPhoto} from '../../shared/profile-photo.mjs';

/** Shared waiting rooms and private credentials for four-seat matches. */
export class FourPlayerLobbies {
  constructor({now=Date.now,validateDeck=ids=>Array.isArray(ids)&&ids.length===40,startMatch=null,isMatchEnded=()=>false}={}){
    this.rooms=new Map();this.now=now;this.validateDeck=validateDeck;this.startMatch=startMatch;this.isMatchEnded=isMatchEnded;
  }
  prune(){
    for(const [code,room] of this.rooms){
      if(room.phase!=='lobby'){if(room.phase==='playing'&&this.isMatchEnded(room.match?.matchId))this.rooms.delete(code);continue;}
      for(const [id,member] of room.members)if(this.now()-member.seen>90000){
        room.members.delete(id);room.seats=room.seats.map(s=>s?.playerId===id?null:s);room.revision++;
      }
      if(!room.members.size)this.rooms.delete(code);
      else if(!room.members.has(room.hostId)){room.hostId=room.members.keys().next().value;room.revision++;}
    }
  }
  view(room,uid){
    // Repair legacy generic AI seats before broadcasting or starting the match.
    for(const seat of room.seats){
      if(seat?.kind!=='ai')continue;
      const known=LOCAL_AI_PROFILES.find(p=>p.name===seat.name);
      if(known){Object.assign(seat,known);continue;}
      if(!seat.name||seat.name==='AI Player'||!seat.photoURL||seat.photoURL==='blank.png'){
        const available=LOCAL_AI_PROFILES.filter(p=>!room.seats.some(s=>s?.name===p.name));
        Object.assign(seat,available[crypto.randomInt(available.length)]);room.revision++;
      }
    }
    return {code:room.code,hostId:room.hostId,revision:room.revision,randomized:room.randomized,phase:room.phase,
      selfId:uid,...(room.phase==='playing'?{credential:room.match?.players?.find(p=>p.playerId===uid)?{matchId:room.match.matchId,...room.match.players.find(p=>p.playerId===uid),queueMode:'freeplay'}:null}:{}),canStart:!!this.startMatch,seats:room.seats.map(s=>s?{playerId:s.playerId,name:s.name,photoURL:s.photoURL,rankElo:s.rankElo,kind:s.kind,ready:s.ready}:null)};
  }
  list(uid,randomized){
    this.prune();return [...this.rooms.values()].filter(r=>r.phase==='lobby'&&(typeof randomized!=='boolean'||r.randomized===randomized))
      .map(r=>this.view(r,uid));
  }
  profile(uid,input={}){
    const deckIds=Array.isArray(input.deckIds)?input.deckIds.map(String):[];
    if(!this.validateDeck(deckIds))throw new Error('Choose a valid 40-card deck.');
    return {playerId:uid,name:String(input.name||'Player').slice(0,80),photoURL:normalizeMultiplayerPhoto(input.photoURL),
      rankElo:Math.max(0,Math.min(5000,Number(input.rankElo)||600)),deckIds,kind:'human',ready:false,seen:this.now()};
  }
  create(uid,input){
    this.prune();
    if([...this.rooms.values()].some(r=>r.members.has(uid)))throw new Error('Leave your current lobby first.');
    const member=this.profile(uid,input);
    const code=crypto.randomBytes(5).toString('hex').toUpperCase();
    const room={code,hostId:uid,randomized:!!input.randomized,phase:'lobby',revision:1,seats:[member,null,null,null],members:new Map([[uid,member]])};
    this.rooms.set(code,room);return this.view(room,uid);
  }
  get(uid,code){
    this.prune();const room=this.rooms.get(String(code).toUpperCase());
    if(!room)throw new Error('Lobby no longer exists.');
    const member=room.members.get(uid);if(!member)throw new Error('Join this lobby first.');
    member.seen=this.now();return this.view(room,uid);
  }
  join(uid,code,input){
    this.prune();const room=this.rooms.get(String(code).toUpperCase());
    if(!room||room.phase!=='lobby')throw new Error('Lobby is unavailable.');
    if(room.members.has(uid))return this.get(uid,code);
    if([...this.rooms.values()].some(r=>r.members.has(uid)))throw new Error('Leave your current lobby first.');
    if(room.randomized!==!!input.randomized)throw new Error('Choose the matching deck mode before joining.');
    const index=room.seats.indexOf(null);if(index<0)throw new Error('Lobby is full.');
    const member=this.profile(uid,input);room.members.set(uid,member);room.seats[index]=member;room.revision++;
    return this.view(room,uid);
  }
  async action(uid,code,input){
    this.get(uid,code);const room=this.rooms.get(String(code).toUpperCase()),member=room.members.get(uid);
    if(input.type==='leave'){
      room.members.delete(uid);room.seats=room.seats.map(s=>s?.playerId===uid?null:s);room.revision++;this.prune();return {left:true};
    }
    if(room.phase!=='lobby')throw new Error('Match already started.');
    if(input.revision!==room.revision)throw new Error('Lobby changed. Refresh and try again.');
    const seat=Number(input.seat);
    if(input.type==='seat'){
      if(!Number.isInteger(seat)||seat<0||seat>3||room.seats[seat])throw new Error('Seat is unavailable.');
      room.seats=room.seats.map(s=>s?.playerId===uid?null:s);room.seats[seat]=member;
    }else if(input.type==='vacate'){
      room.seats=room.seats.map(s=>s?.playerId===uid?null:s);
    }else if(input.type==='ready'){
      if(!room.seats.some(s=>s?.playerId===uid))throw new Error('Take a seat first.');
      member.ready=!member.ready;room.revision++;return this.view(room,uid);
    }else if(input.type==='add-ai'||input.type==='remove-ai'){
      if(uid!==room.hostId)throw new Error('Only the host can change AI seats.');
      if(!Number.isInteger(seat)||seat<0||seat>3)throw new Error('Invalid seat.');
      if(input.type==='remove-ai'){
        if(room.seats[seat]?.kind!=='ai')throw new Error('This is not an AI seat.');
        room.seats[seat]=null;
      }else{
        if(room.seats[seat])throw new Error('Seat is occupied.');
        const available=LOCAL_AI_PROFILES.filter(p=>!room.seats.some(s=>s?.name===p.name));
        const profile=available[crypto.randomInt(available.length)];
        room.seats[seat]={...profile,playerId:'ai:'+seat,kind:'ai',ready:true};
      }
    }else if(input.type==='start'){
      if(uid!==room.hostId)throw new Error('Only the host can start.');
      if(!room.seats[3] || room.seats.slice(0,3).filter(Boolean).length<2 || room.seats.some(s=>s&&!s.ready))throw new Error('The Headmaster and at least two allies must be seated and ready.');
      if(!this.startMatch)throw new Error('Four-player online matches are not enabled on this server yet.');
      room.phase='starting';
      try{room.match=await this.startMatch(room);room.phase='playing';}catch(error){room.phase='lobby';throw error;}
    }else throw new Error('Unknown lobby action.');
    if(room.phase==='lobby')for(const s of room.seats)if(s?.kind==='human')s.ready=false;
    room.revision++;return this.view(room,uid);
  }
}
