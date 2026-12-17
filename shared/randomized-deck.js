/* Canonical random-mode rules shared by browser and server. */
(function(root){
function buildRandomizedDeck(cards,categories,rng=Math.random,{includeStar=true}={}){
  if(!Array.isArray(cards)) return null;
  const pool = cards.filter(card=>card && card.id && !card.token &&
    (card.type==='Supporter' || Number.isFinite(Number(card.cost))));
  const stars = pool.filter(card=>card.rarity==='star');
  const ordinary = pool.filter(card=>card.rarity!=='star');
  const supporters = ordinary.filter(card=>card.type==='Supporter');
  if((includeStar && !stars.length) || !supporters.length) return null;
  const deck = [];
  const copies = new Map();
  const pick = choices=>choices[Math.floor(rng()*choices.length)];
  const add = card=>{ deck.push(card); copies.set(String(card.id), (copies.get(String(card.id))||0)+1); };
  if(includeStar)add(pick(stars));
  const drawIds=['27','32','42','80','108'];
  const searchIds=['06','07','08','13','29','48','60','68','91','94'];
  const deploymentIds=['07','08','09','28','74','122'];
  if(!categories)return null;
  const load=card=>card.type==='Supporter'?0:1+Math.max(0,Number(card.cost)||0);
  let reservedLoad=includeStar?load(deck[0]):0;
  const drawTarget=4+Math.floor(rng()*6);
  const searchTarget=4+Math.floor(rng()*6);
  function reserve(ids,target,distinct=false){
    const count=()=>deck.filter(card=>ids.includes(card.id)).length;
    while(count()<target){
      const choices=ordinary.filter(card=>ids.includes(card.id) &&
        (copies.get(card.id)||0)<(distinct?1:3) && reservedLoad+load(card)<=40);
      if(!choices.length)return false;
      const card=pick(choices);
      add(card);
      reservedLoad+=load(card);
    }
    return true;
  }
  if(!reserve(searchIds,searchTarget,true) || !reserve(drawIds,drawTarget))return null;
  const permitted=card=>!drawIds.includes(card.id) && (!searchIds.includes(card.id) || copies.has(card.id));
  for(const roles of [['empower','bolster','auras','synergy'],['power','growth']]){
    const ids=[...new Set(categories.filter(group=>roles.includes(group.id)).flatMap(group=>group.cardIds))];
    if(!reserve(ids.filter(id=>!drawIds.includes(id) && (!searchIds.includes(id) || copies.has(id))),2))return null;
  }
  if(!deck.some(card=>deploymentIds.includes(card.id)) && !reserve(['09','28','74','122'],1))return null;
  const reservedSlots=deck.length;
  while(deck.length<40){
    const available = ordinary.filter(card=>permitted(card) && (copies.get(String(card.id))||0)<3);
    if(!available.length) return null;
    add(pick(available));
  }
  const cost = card=>Math.max(0, Number(card.cost)||0);
  const reinforcementNeeded = ()=>deck.reduce((total,card)=>total+(card.type==='Supporter'?0:cost(card)),0);
  const reinforcementAvailable = ()=>deck.filter(card=>card.type==='Supporter').length;
  while(reinforcementAvailable()<reinforcementNeeded()){
    const replacement = supporters.filter(card=>permitted(card) && (copies.get(String(card.id))||0)<3);
    const characterSlots = deck.map((card,index)=>index<reservedSlots || card.type==='Supporter'?-1:index).filter(index=>index>=0);
    if(!replacement.length || !characterSlots.length) return null;
    const index = pick(characterSlots);
    const old = deck[index];
    copies.set(String(old.id), copies.get(String(old.id))-1);
    const card = pick(replacement);
    deck[index] = card;
    copies.set(String(card.id), (copies.get(String(card.id))||0)+1);
  }
  return deck.map(card=>card.id);
}
if(typeof module==='object'&&module.exports)module.exports={buildRandomizedDeck};else root.FateRandomizedDeck={buildRandomizedDeck};
})(typeof globalThis!=='undefined'?globalThis:this);
