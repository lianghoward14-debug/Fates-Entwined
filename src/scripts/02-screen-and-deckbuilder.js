//  SCREEN MANAGEMENT
// ══════════════════════════════════════════════════════════════
function installFateMenuViewRuntime() {
  if(window.FateMenuViews) return window.FateMenuViews;
  const views = new Map();
  const resolveRoot = root => typeof root === 'function' ? root() : (typeof root === 'string' ? document.querySelector(root) : root);
  const runtime = {
    register(name, spec) {
      if(!name || !spec) return null;
      const existing = views.get(name) || {};
      const view = {
        name,
        mounted: existing.mounted || false,
        dirty: existing.dirty !== false,
        lastSig: existing.lastSig || '',
        renders: existing.renders || 0,
        skips: existing.skips || 0,
        ...existing,
        ...spec
      };
      views.set(name, view);
      return view;
    },
    invalidate(name) {
      if(name) {
        const view = views.get(name);
        if(view) view.dirty = true;
        return;
      }
      views.forEach(view=>{ view.dirty = true; });
    },
    markFresh(name, sig) {
      const view = views.get(name);
      if(!view) return;
      view.lastSig = String(sig ?? (typeof view.signature === 'function' ? view.signature({}) : (view.signature || '')));
      view.dirty = false;
      view.mounted = true;
    },
    markDetached(name) {
      const view = views.get(name);
      if(!view) return;
      view.mounted = false;
    },
    render(name, opts) {
      const view = views.get(name);
      if(!view) return false;
      const options = opts || {};
      const root = resolveRoot(view.root);
      if(view.root && !root) return false;
      const sig = String(typeof view.signature === 'function' ? view.signature(options) : (view.signature || ''));
      const fresh = !options.force && view.mounted && !view.dirty && view.lastSig === sig;
      if(fresh) {
        view.skips++;
        if(typeof view.onFresh === 'function') view.onFresh({root, sig, opts:options, view});
        return false;
      }
      view.dirty = false;
      const result = typeof view.render === 'function' ? view.render({root, sig, opts:options, view}) : true;
      view.lastSig = sig;
      view.mounted = true;
      view.renders++;
      return result !== false;
    },
    defer(name, opts) {
      this.postPaint(()=>this.render(name, opts));
    },
    postPaint(fn) {
      requestAnimationFrame(()=>setTimeout(fn, 0));
    },
    report() {
      return Array.from(views.values()).map(view=>({
        name:view.name,
        mounted:!!view.mounted,
        attached:!!(resolveRoot(view.root)?.isConnected),
        dirty:!!view.dirty,
        renders:view.renders || 0,
        skips:view.skips || 0,
        lastSig:view.lastSig
      }));
    }
  };
  window.FateMenuViews = runtime;
  return runtime;
}
installFateMenuViewRuntime();

function showScreen(id) {
  if(id !== 's-game' && id !== 's-coin' && typeof clearHowardDevMode === 'function') clearHowardDevMode();
  const prev = document.querySelector('.screen.active');
  const prevId = prev ? prev.id : null;
  if(window.expeditionMatchActive && (prevId==='s-game'||prevId==='s-win') && ['s-title','s-challenger','s-matchmaking'].includes(id)) id='s-expedition';
  document.querySelectorAll('.screen.active, .screen.screen-fade-in').forEach(s=>{
    if(s.id!==id && s.classList.contains('active'))s.classList.remove('active');
    if(s.classList.contains('screen-fade-in'))s.classList.remove('screen-fade-in');
  });
  const el = document.getElementById(id);
  if(!el.classList.contains('active'))el.classList.add('active');
  // Track game state on body for CSS targeting
  if(id==='s-game') document.body.classList.add('in-game');
  else document.body.classList.remove('in-game');
  // Leaving the game screen: clean up tutorial hints, AI dialogue, and other overlays
  if(prevId==='s-game' && id!=='s-game') {
    if(typeof cleanupLeavingGameScreenArtifacts === 'function') cleanupLeavingGameScreenArtifacts();
    else cleanupTutorialAndDialogueArtifacts({dismissTutorial:true});
  }
  window.dispatchEvent(new CustomEvent('fate-screen-changed', { detail:{from:prevId, to:id} }));
  // Switch directly to avoid compositing every menu layer during a fade.
  // Initial title-screen activation is application setup, not a user-driven
  // screen transition. Keep launch silent while preserving later navigation.
  if(prevId && prevId !== id && typeof playSfx==='function') playSfx('screenTransition');
  // Log panel disabled
  const lw=document.getElementById('log-wrap');
  if(lw) lw.style.display = 'none';
  // Refresh title profile display when viewing title
  if(id==='s-title'){
    if(typeof safeRenderTitleProfile==='function') safeRenderTitleProfile();
    else if(typeof renderTitleProfile==='function') renderTitleProfile();
  }
  // Switch music
  if(typeof onScreenChange==='function') onScreenChange(id);
}

// ══════════════════════════════════════════════════════════════
//  DECK BUILDER
// ══════════════════════════════════════════════════════════════
let titleDeckGallery = null;
let titleDeckComplete = false;

function fateActiveScreenId() {
  return document.querySelector('.screen.active')?.id || '';
}

function fateEscapeIsVisible(el) {
  if(!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return false;
  const style = window.getComputedStyle ? getComputedStyle(el) : null;
  if(style && (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0')) return false;
  const rect = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
  return !rect || rect.width > 0 || rect.height > 0;
}

function fateClickPreferredBackControl(root) {
  if(!root) return false;
  const controls = Array.from(root.querySelectorAll('button,[role="button"],.btn'))
    .filter(fateEscapeIsVisible)
    .filter(el => !el.classList?.contains('danger'));
  const preferred = [
    /^back\b/i,
    /^close$/i,
    /^cancel$/i,
    /^done$/i,
    /^keep watching$/i,
    /^back to\b/i,
    /^return\b/i,
    /^no$/i
  ];
  const match = controls.find(el => {
    const label = String(el.textContent || el.getAttribute('aria-label') || el.title || '').trim();
    return preferred.some(pattern => pattern.test(label));
  });
  if(!match) return false;
  match.click();
  return true;
}

function fateHandleEscapeBack(event) {
  if(event && (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey)) return false;
  const activeScreen = fateActiveScreenId();
  const inGame = activeScreen === 's-game';
  if(activeScreen === 's-coin') return true;

  const cardInfo = document.querySelector('.card-info-overlay.on, .card-info-overlay');
  if(cardInfo && fateEscapeIsVisible(cardInfo)){
    if(typeof dismissCardInfoOverlay === 'function') dismissCardInfoOverlay();
    else cardInfo.remove();
    return true;
  }

  const modal = document.getElementById('modal');
  if(modal?.classList.contains('on')){
    if(modal.dataset.escapeLocked === '1'){
      if(typeof toast === 'function') toast('Choose a deck to continue');
      return true;
    }
    if(fateClickPreferredBackControl(modal)) return true;
    if(!inGame && typeof closeModal === 'function'){
      closeModal();
      return true;
    }
    if(inGame && typeof toast === 'function') toast('Escape will not leave an active match');
    return true;
  }

  const mission = document.getElementById('mission-control-window');
  if(mission && !mission.hidden && mission.classList.contains('on')){
    if(typeof closeMissionControl === 'function') closeMissionControl();
    else {
      mission.classList.remove('on');
      mission.hidden = true;
      document.body.classList.remove('mission-control-open');
    }
    return true;
  }

  const difficulty = document.getElementById('s-difficulty-overlay');
  if(difficulty?.classList.contains('on')){
    if(typeof closeAllOverlays === 'function') closeAllOverlays();
    else difficulty.classList.remove('on');
    return true;
  }

  const presetOverlay = document.getElementById('s-preset-overlay');
  if(presetOverlay?.classList.contains('on')){
    if(typeof closePresetOverlay === 'function') closePresetOverlay();
    else {
      presetOverlay.classList.remove('on');
      document.body.classList.remove('ai-preset-overlay-open');
    }
    return true;
  }

  const passTurn = document.getElementById('pt-overlay');
  if(passTurn?.classList.contains('on')){
    if(typeof hidePT === 'function') hidePT();
    return true;
  }

  if(inGame){
    if(typeof toast === 'function') toast('Escape will not leave an active match');
    return true;
  }

  const backMap = {
    's-title': '',
    's-deck': 's-title',
    's-campaign-intro': 's-challenger',
    's-campaign-level': 's-challenger',
    's-challenger': 's-title',
    's-starter-pick': 's-title',
    's-social': 's-title',
    's-matchmaking': 's-title',
    's-win': 's-title'
  };
  const target = backMap[activeScreen] || (activeScreen && activeScreen !== 's-title' ? 's-title' : '');
  if(target && typeof showScreen === 'function'){
    if(activeScreen === 's-win' && typeof cleanupGame === 'function') cleanupGame();
    showScreen(target);
    return true;
  }
  return false;
}

if(!window.__fateEscapeBackInstalled){
  window.__fateEscapeBackInstalled = true;
  window.fateHandleEscapeBack = fateHandleEscapeBack;
  document.addEventListener('keydown', function(event){
    if(event.key !== 'Escape') return;
    if(fateHandleEscapeBack(event)){
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);
}

function cardMatchesDeckBuilderSearch(card, query) {
  const terms = String(query || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
  if(!terms.length) return true;
  const haystack = [
    card?.name,
    card?.ability,
    card?.effect,
    card?.flavor,
    card?.type,
    card?.aff,
    card?.rarity
  ].filter(Boolean).join(' ').toLowerCase();
  return terms.every(term => haystack.includes(term));
}
window.cardMatchesDeckBuilderSearch = cardMatchesDeckBuilderSearch;

function isRetiredCardForBuilder(cardOrId) {
  if(typeof isRetiredChallengerCard === 'function') return isRetiredChallengerCard(cardOrId);
  const id = typeof cardOrId === 'string' ? cardOrId : cardOrId?.id;
  if(typeof TEMP_DISABLED_CARD_IDS !== 'undefined' && TEMP_DISABLED_CARD_IDS.has(String(id))) return true;
  return !!cardOrId?.retired;
}

function getActiveCardIdsForDeck(ids, targetCount = 40) {
  const activeIds = (ids || []).filter(id=>!isRetiredCardForBuilder(id) && CARDS.some(c=>c.id===id));
  if(activeIds.length >= targetCount) return activeIds.slice(0, targetCount);
  const fillPool = sortCardsByArtNumber(CARDS.filter(c=>!c.deckToken && !isRetiredCardForBuilder(c) && c.rarity!=='star'));
  let i = 0;
  while(activeIds.length < targetCount && fillPool.length){
    activeIds.push(fillPool[i % fillPool.length].id);
    i++;
  }
  return activeIds.slice(0, targetCount);
}

function showDeckBuilder() {
  G.dbCurrentPlayer = 0;
  showScreen('s-deck');
  titleDeckGallery = FateDeckGallery.mount(document.getElementById('s-deck'), false);
  titleDeckGallery.reset();
  renderDBDeck(true);
}

function showPresetPicker(vsAI) {
  if(typeof showPresetOverlay === 'function') showPresetOverlay(!!vsAI, 0);
  else if(typeof showScreen === 'function') showScreen('s-title');
}

function getDeckCardCounts(deck) {
  const counts = Object.create(null);
  (deck || []).forEach(id=>{
    counts[id] = (counts[id] || 0) + 1;
  });
  return counts;
}

function renderDBCollection() {
  titleDeckGallery?.refresh(true);
}

function dbFilter(el, filter) {
  titleDeckGallery?.setFilter(filter);
}

// Open the detail modal from the deck builder, with add/remove actions
function deckBuilderCardInfoHtml(card,inDeckCount){
  const cardArt = card.img
    ? `<img src="${card.img}" alt="${escapeHtml(card.name)}">`
    : `<span class="cd-fallback">${getAffIcon(card.aff)}</span>`;
  const voiceButton = card.type !== 'Supporter'
    ? `<button type="button" class="card-voice-btn" aria-label="Play next card voice" onclick="event.stopPropagation(); if(typeof playCardInformationAudio==='function') playCardInformationAudio('${escapeHtml(card.id)}',this);">♪</button>`
    : '';
  return refinedCardInfoHTML(card, card, {cardArt, voiceButton, inDeckCount});
}

function openDeckBuilderCardDetail(card) {
  resetModalChrome();
  const body = document.getElementById('modal-body');
  const activeDeck = G.dbCurrentPlayer===0 ? G.p1Deck : G.p2Deck;
  const inDeckCount = activeDeck.filter(id=>id===card.id).length;
  body.innerHTML=deckBuilderCardInfoHtml(card,inDeckCount);
  document.getElementById('modal-title').textContent = card.name;
  const acts = document.getElementById('modal-acts');
  acts.innerHTML = '';
  if(typeof window.hasCardLorePage === 'function' && window.hasCardLorePage(card) && typeof window.openCardLoreFromInfo === 'function'){
    const lore = document.createElement('button');
    lore.className = 'btn sm';
    lore.textContent = 'Lore';
    lore.onclick = (ev)=>{
      ev.preventDefault();
      ev.stopPropagation();
      window.openCardLoreFromInfo(card);
    };
    acts.appendChild(lore);
  }
  const close = document.createElement('button');
  close.className='btn sm';close.textContent='Close';close.onclick=closeModal;
  const remove = document.createElement('button');
  remove.className='btn sm danger';remove.textContent='Remove from Deck';
  remove.onclick=()=>{removeFromDeck(card.id);
    // Re-render modal to reflect new count
    openDeckBuilderCardDetail(card);};
  const add = document.createElement('button');
  add.className='btn sm pri';add.textContent='Add to Deck';
  add.onclick=()=>{addToDeck(card.id);
    openDeckBuilderCardDetail(card);};
  acts.appendChild(close);
  if(inDeckCount > 0) acts.appendChild(remove);
  acts.appendChild(add);
  document.getElementById('modal').classList.add('on');
}

function renderDBDeck(refreshPool=false) {
  const deck = G.dbCurrentPlayer===0 ? G.p1Deck : G.p2Deck;
  for(let i=deck.length-1;i>=0;i--){
    if(isRetiredCardForBuilder(deck[i])) deck.splice(i,1);
  }
  if(deck.length===40 && !titleDeckComplete && typeof playSfx==='function') playSfx('deckComplete');
  titleDeckComplete = deck.length===40;
  titleDeckGallery?.refresh(refreshPool);
}

function addToDeck(id) {
  const deck = G.dbCurrentPlayer===0 ? G.p1Deck : G.p2Deck;
  if(deck.length>=40){toast('Deck is full (40 cards)');return;}
  const c = CARDS.find(x=>x.id===id);
  if(!c){return;}
  if(isRetiredCardForBuilder(c)){toast('That card is retired from the current card pool');return;}
  // Limit checks — star=1, square/triangle/circle=3
  const count = deck.filter(x=>x===id).length;
  const lim = c.rarity==='star' ? 1 : 3;
  if(count>=lim){toast(`Max ${lim} copies of this card allowed`);return;}
  // Star rarity: only 1 star card total in the entire deck
  if(c.rarity==='star'){
    const totalStars = deck.filter(did=>{ const cd=CARDS.find(x=>x.id===did); return cd&&cd.rarity==='star'; }).length;
    if(totalStars>=1){toast('Only 1 Star rarity card allowed per deck');return;}
  }
  deck.push(id);
  if(G.dbCurrentPlayer===0) G.p1Deck=deck; else G.p2Deck=deck;
  if(typeof playSfx==='function') playSfx('deckAdd');
  renderDBDeck();
}

function removeFromDeck(id) {
  const deck = G.dbCurrentPlayer===0 ? G.p1Deck : G.p2Deck;
  const idx = deck.lastIndexOf(id);
  if(idx>-1) deck.splice(idx,1);
  if(G.dbCurrentPlayer===0) G.p1Deck=deck; else G.p2Deck=deck;
  if(typeof playSfx==='function') playSfx('deckRemove');
  renderDBDeck();
}

function clearDeck() {
  if(G.dbCurrentPlayer===0) G.p1Deck=[]; else G.p2Deck=[];
  G._loadedPresetId = null;
  renderDBDeck();
}

function autoFillDeck() {
  const deck = G.dbCurrentPlayer===0 ? G.p1Deck : G.p2Deck;
  deck.length=0;
  G._loadedPresetId = null;
  // Fill with supporters first, then some character cards
  const activeCards = CARDS.filter(c=>!c.deckToken && !isRetiredCardForBuilder(c));
  const supporters = activeCards.filter(c=>c.type==='Supporter');
  const chars = activeCards.filter(c=>c.type!=='Supporter');
  let starUsed = false;
  // Add supporters up to 3 copies each (star still 1)
  for(const c of supporters){
    const lim = c.rarity==='star' ? 1 : 3;
    if(c.rarity==='star' && starUsed) continue;
    for(let i=0;i<lim && deck.length<28;i++) deck.push(c.id);
    if(c.rarity==='star') starUsed=true;
  }
  // Fill rest with characters
  for(const c of chars){
    const lim = c.rarity==='star' ? 1 : 3;
    if(c.rarity==='star' && starUsed) continue;
    for(let i=0;i<lim && deck.length<40;i++) deck.push(c.id);
    if(c.rarity==='star') starUsed=true;
    if(deck.length>=40) break;
  }
  if(G.dbCurrentPlayer===0) G.p1Deck=deck; else G.p2Deck=deck;
  renderDBDeck();
}

function importIdsToTitleDeckBuilder(ids, meta = {}) {
  const rawIds = Array.isArray(ids) ? ids : [];
  const deck = [];
  let skipped = 0;
  let starUsed = false;
  rawIds.forEach(id=>{
    if(deck.length >= 40) { skipped++; return; }
    const c = CARDS.find(card=>card.id===id);
    if(!c || isRetiredCardForBuilder(c)) { skipped++; return; }
    const currentCount = deck.filter(x=>x===id).length;
    const limit = c.rarity === 'star' ? 1 : 3;
    if(currentCount >= limit) { skipped++; return; }
    if(c.rarity === 'star' && starUsed) { skipped++; return; }
    deck.push(id);
    if(c.rarity === 'star') starUsed = true;
  });
  G.dbCurrentPlayer = 0;
  G.p1Deck = deck;
  G._loadedPresetId = null;
  if(typeof closeModal === 'function') closeModal();
  showDeckBuilder();
  const name = String(meta.name || 'Public deck');
  if(skipped > 0) toast(`Imported ${deck.length} cards to Deck Builder. ${skipped} unavailable cards were skipped.`);
  else toast(`Imported "${name}" to Deck Builder`);
  return {ids:deck, skipped};
}
window.importIdsToTitleDeckBuilder = importIdsToTitleDeckBuilder;
