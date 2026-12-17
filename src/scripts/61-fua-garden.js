(() => {
  'use strict';
  function aura(entry){
    const {card,z,r,c}=entry;
    const active=card.contributesAuras!==false && !isCoordinatorSuppressedAt(z,r,c)
      && (cardActsAsPassive(card,'136') || isActiveWhisperToken(card,'136',card.owner));
    const empty=G.board[z].reduce((n,row)=>n+row.filter(s=>s==null).length,0);
    return {empty,active,amount:active?empty*(3+getWhisperAuraPotencyBoost(entry)):0};
  }
  let previous=new Set(),pending=new Map();
  function observe(){
    const next=new Set(),sources=[],arrivals=[];
    forEachBoardCard((card,z,r,c)=>{
      if(!card?.iid)return;
      next.add(card.iid);
      if(cardActsAsPassive(card,'136') || card._whisperCopiedEffectId==='136')sources.push({card,z,r,c});
      if(!previous.has(card.iid))arrivals.push({card,z});
    });
    previous=next;
    for(const id of pending.keys())if(!next.has(id))pending.delete(id);
    for(const {card,z} of arrivals){
      if(card.faceDown || card.noBonus || isCardEffectImmutable(card) || isFullyEffectImmuneCard(card))continue;
      const bonus=sources.reduce((sum,s)=>sum+(s.card.owner===card.owner && (s.z===z || s.card._whisperCopiedEffectId==='136')?aura(s).amount:0),0);
      if(!bonus)continue;
      const key=card.iid,token={};pending.set(key,token);
      const start=performance.now();
      function show(){
        if(pending.get(key)!==token)return;

        if((Date.now()<G._coordinatorSignatureUntil || document.querySelector('.cc-overlay-v2') || document.body.classList.contains('cinematic-lock')) && performance.now()-start<8500){
          setTimeout(show,90);return;
        }
        pending.delete(key);
        const pos=getBoardCardPosition(card);
        if(!pos || pos.z!==z || document.hidden)return;
        const target=G.board[pos.z][pos.r][pos.c];
        if(target.faceDown || target.noBonus || isCardEffectImmutable(target) || isFullyEffectImmuneCard(target))return;
        const eligible=sources.some(source=>{
          const live=G.board[source.z]?.[source.r]?.[source.c];
          return live?.iid===source.card.iid && live.owner===target.owner &&
            (source.z===pos.z || live._whisperCopiedEffectId==='136') && aura({...source,card:live}).amount>0;
        });
        if(eligible)window.flashCardEffect?.(target,'fua_tulip',{label:"The School's Flower Bed",soundKey:'fua:'+start});
      }
      setTimeout(show,160);
    }
  }
  window.FuaGarden={observe,aura};
})();
