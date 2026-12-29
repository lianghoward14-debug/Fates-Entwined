(function(){
  'use strict';

  if(typeof window === 'undefined') return;
  if(window.FateMatchHandDragBridge) return;

  const BRIDGE_VERSION = 6;
  const DRAG_THRESHOLD = 4;
  const DRAG_CLICK_SUPPRESS_THRESHOLD = 3;
  const BUTTON_RELEASE_GRACE_MS = 140;
  let state = null;
  let blockClickUntil = 0;
  let pendingHover = null;
  let hoverRaf = 0;
  let moveRaf = 0;
  const DROP_PREVIEW_INTERVAL_MS = 42;
  const DROP_PREVIEW_MIN_DELTA = 12;
  let handOrganizer = null;
  const localHandOrders = new Map();
  let phase7OptimisticDragSetPreviewSequence = 0;
  let activePhase7OptimisticDragSetPreviewToken = 0;

  // Presentation-only experiment. This never mutates the projected hand or
  // board: it paints the released card as a settled board card over its
  // destination while the authoritative SET_CARD command is in flight.
  // Disable instantly with:
  //   setFatePhase7OptimisticDragSetPreviewEnabled(false)
  const PHASE7_OPTIMISTIC_DRAG_SET_STORAGE_KEY = 'fatePhase7OptimisticDragSetPreview';

  function phase7OptimisticDragSetPreviewEnabled(){
    if(typeof window.FATE_PHASE7_OPTIMISTIC_DRAG_SET_PREVIEW === 'boolean'){
      return window.FATE_PHASE7_OPTIMISTIC_DRAG_SET_PREVIEW;
    }
    try {
      const saved = localStorage.getItem(PHASE7_OPTIMISTIC_DRAG_SET_STORAGE_KEY);
      if(saved === '0') return false;
      if(saved === '1') return true;
    } catch(e) {}
    return true;
  }

  function setPhase7OptimisticDragSetPreviewEnabled(enabled){
    const next = enabled !== false;
    window.FATE_PHASE7_OPTIMISTIC_DRAG_SET_PREVIEW = next;
    try { localStorage.setItem(PHASE7_OPTIMISTIC_DRAG_SET_STORAGE_KEY, next ? '1' : '0'); } catch(e) {}
    return next;
  }

  function beginPhase7OptimisticDragSetPreview(card, hit){
    if(!phase7OptimisticDragSetPreviewEnabled() || !card || !hit) return 0;
    const director = window.FateVfxDirector;
    if(!director || typeof director.updateDragPreview !== 'function') return 0;
    const sourceRect = hit.cardRect || hit.visualRect || hit.rect;
    if(!sourceRect || !Number.isFinite(Number(sourceRect.x)) || !Number.isFinite(Number(sourceRect.y))) return 0;
    const rect = {
      x:Number(sourceRect.x),
      y:Number(sourceRect.y),
      w:Number(sourceRect.w) || Number(state && state.ghostW) || 120,
      h:Number(sourceRect.h) || Number(state && state.ghostH) || 170
    };
    try { card._presentationDeparting = true; } catch(e) {}
    director.updateDragPreview({
      card,
      rect,
      invalid:false,
      scale:1,
      phase7OptimisticDragSet:true,
      settledBoardCard:true
    });
    const token = ++phase7OptimisticDragSetPreviewSequence;
    activePhase7OptimisticDragSetPreviewToken = token;
    return token;
  }

  function finishPhase7OptimisticDragSetPreview(card, accepted, token){
    const finish = function(){
      const ownsPreview = Number(token) === Number(activePhase7OptimisticDragSetPreviewToken);
      if(ownsPreview && window.FateVfxDirector && typeof window.FateVfxDirector.clearDragPreview === 'function'){
        window.FateVfxDirector.clearDragPreview();
      }
      if(ownsPreview) activePhase7OptimisticDragSetPreviewToken = 0;
      try { delete card._presentationDeparting; } catch(e) {}
      try {
        if(typeof renderBoardActionForPlayer === 'function' && typeof G !== 'undefined' && G){
          renderBoardActionForPlayer(G.currentPlayer, {hand:true, board:false, scores:false});
        } else if(typeof renderHand === 'function') {
          renderHand();
        }
      } catch(e) {}
    };
    // On success, let the committed authoritative board paint once before the
    // presentation card is removed. On rejection, reveal the unchanged hand
    // immediately, which is the visual rollback.
    if(accepted && typeof requestAnimationFrame === 'function') requestAnimationFrame(finish);
    else finish();
  }

  function setDraggingFlag(active){
    window.__fateV2DraggingCard = !!active;
  }

  function suppressHandClick(ms){
    const until = Date.now() + (Number(ms) || 420);
    window.__fateV2SuppressHandClickUntil = Math.max(Number(window.__fateV2SuppressHandClickUntil) || 0, until);
  }

  function captureDragPointer(ev){
    if(!state || !ev || ev.pointerId == null) return false;
    const target = ev.target && typeof ev.target.setPointerCapture === 'function' ? ev.target : null;
    if(!target) return false;
    try {
      target.setPointerCapture(ev.pointerId);
      state.captureTarget = target;
      state.pointerCaptured = true;
      return true;
    } catch(e) {
      state.pointerCaptured = false;
      return false;
    }
  }

  function releaseDragPointer(){
    if(!state || !state.captureTarget || state.pointerId == null) return;
    const target = state.captureTarget;
    try {
      if(typeof target.hasPointerCapture !== 'function' || target.hasPointerCapture(state.pointerId)) {
        target.releasePointerCapture(state.pointerId);
      }
    } catch(e) {}
    state.pointerCaptured = false;
    state.captureTarget = null;
  }

  function isActiveDragPointer(ev){
    return !!(!state || state.pointerId == null || !ev || ev.pointerId == null || Number(ev.pointerId) === Number(state.pointerId));
  }

  function primaryButtonStillTrusted(ev){
    if(!state || !ev || typeof ev.buttons !== 'number') return true;
    const now = nowMs();
    if(state.dragging) {
      if((ev.buttons & 1) !== 0) state.lastPrimaryButtonAt = now;
      return true;
    }
    if((ev.buttons & 1) !== 0) {
      state.lastPrimaryButtonAt = now;
      state.primaryButtonMissingSince = 0;
      return true;
    }
    if(!state.primaryButtonMissingSince) state.primaryButtonMissingSince = now;
    return now - state.primaryButtonMissingSince <= BUTTON_RELEASE_GRACE_MS;
  }

  function adapter(){
    return window.FateMatchRendererAdapter || null;
  }

  function ownsBoard(){
    const scene = adapter();
    return !!(scene && typeof scene.ownsBoard === 'function' && scene.ownsBoard());
  }

  function activeGame(){
    const gs = document.getElementById('s-game');
    return !!(gs && gs.classList.contains('active'));
  }

  function animationsOff(){
    const root = document.documentElement;
    const body = document.body;
    return !!((root && root.classList && root.classList.contains('fate-animations-off')) ||
      (body && body.classList && body.classList.contains('fate-animations-off')));
  }

  function clamp(value, min, max){
    return Math.max(min, Math.min(max, Number(value) || 0));
  }

  function nowMs(){
    return (window.performance && performance.now) ? performance.now() : Date.now();
  }

  function isDirectSetCard(card){
    if(!card) return false;
    if(typeof isFishCounter === 'function' && isFishCounter(card)) return true;
    if(typeof isAchillesAdaptiveToken === 'function' && isAchillesAdaptiveToken(card)) return true;
    if(typeof isWojciechPierogiCounter === 'function' && isWojciechPierogiCounter(card)) return true;
    if(typeof isWhisperOfTheHeartToken === 'function' && isWhisperOfTheHeartToken(card)) return true;
    // Blame Game changes how Supporters classify for effects, not how they are set.
    return card.type === 'Supporter';
  }

  function isOnlineCharacterConsolidationDrag(card){
    return !!(card
      && !isDirectSetCard(card)
      && typeof G !== 'undefined'
      && G
      && G._onlineRoomCode
      && !G._onlineApplyingRemoteAction);
  }

  function handIndex(el){
    const hand = document.getElementById('hand-cards');
    return hand ? Array.prototype.indexOf.call(hand.children, el) : -1;
  }

  function currentHandCard(idx){
    if(typeof G === 'undefined' || !G || !G.players) return null;
    const cp = typeof getPerspectivePlayerIndex === 'function' ? getPerspectivePlayerIndex() : G.currentPlayer;
    const p = G.players[cp];
    return p && p.hand ? p.hand[idx] : null;
  }

  function currentHandOwner(){
    if(typeof G === 'undefined' || !G) return 0;
    return typeof getPerspectivePlayerIndex === 'function' ? getPerspectivePlayerIndex() : G.currentPlayer;
  }

  function currentHand(){
    if(typeof G === 'undefined' || !G || !G.players) return null;
    const p = G.players[currentHandOwner()];
    return p && Array.isArray(p.hand) ? p.hand : null;
  }

  function handOrderKey(owner){
    return String(Number(owner) || 0);
  }

  function rememberLocalHandOrder(owner, hand){
    if(!Array.isArray(hand)) return false;
    const order = hand.map(function(card){ return card && card.iid != null ? String(card.iid) : ''; }).filter(Boolean);
    localHandOrders.set(handOrderKey(owner), order);
    return true;
  }

  function applyStoredHandOrderForOwner(owner, hand){
    if(!Array.isArray(hand) || hand.length < 2) return false;
    const order = localHandOrders.get(handOrderKey(owner));
    if(!Array.isArray(order) || !order.length) return false;
    const ranked = new Map();
    order.forEach(function(iid, index){ if(iid && !ranked.has(iid)) ranked.set(iid, index); });
    let changed = false;
    const selected = (typeof G !== 'undefined' && G && Number.isInteger(G.selectedHandCard)) ? hand[G.selectedHandCard] : null;
    const sorted = hand.map(function(card, index){ return {card, index}; }).sort(function(a, b){
      const aiid = a.card && a.card.iid != null ? String(a.card.iid) : '';
      const biid = b.card && b.card.iid != null ? String(b.card.iid) : '';
      const ar = ranked.has(aiid) ? ranked.get(aiid) : Number.MAX_SAFE_INTEGER;
      const br = ranked.has(biid) ? ranked.get(biid) : Number.MAX_SAFE_INTEGER;
      if(ar !== br) return ar - br;
      return a.index - b.index;
    });
    sorted.forEach(function(entry, index){
      if(hand[index] !== entry.card) changed = true;
    });
    if(!changed) return false;
    hand.splice(0, hand.length, ...sorted.map(function(entry){ return entry.card; }));
    if(selected && typeof G !== 'undefined' && G){
      const nextSelected = hand.findIndex(function(card){ return card && selected && card.iid === selected.iid; });
      G.selectedHandCard = nextSelected >= 0 ? nextSelected : null;
    }
    return true;
  }

  function applyLocalHandOrder(game){
    const root = game || (typeof G !== 'undefined' ? G : null);
    if(!root || !Array.isArray(root.players)) return false;
    const owner = typeof getPerspectivePlayerIndex === 'function' ? getPerspectivePlayerIndex() : root.currentPlayer;
    const player = root.players[owner];
    if(root._phase7Statuses?.some(s=>s.type==='POOP_THROW' && s.playerIndex===owner && s.activeFromTurn===root.turn)){
      localHandOrders.delete(handOrderKey(owner));
      return false;
    }
    return !!(player && applyStoredHandOrderForOwner(owner, player.hand));
  }

  function isFreeSetCard(card){
    if(!card || typeof G === 'undefined' || !G) return false;
    if(typeof isAchillesAdaptiveToken === 'function' && isAchillesAdaptiveToken(card)) return true;
    if(card.counters?.chauffeurFreeSet || (G._linaFreeIids && G._linaFreeIids.has(card.iid))) return true;
    try {
      if(card.type !== 'Supporter' && Number(card.cost) > 0 && typeof getDisplayedCardCost === 'function') {
        return Number(getDisplayedCardCost(card)) <= 0;
      }
    } catch(e) {}
    return false;
  }

  function displayedCost(card){
    if(!card) return 0;
    if(isFreeSetCard(card)) return 0;
    try {
      if(typeof getDisplayedCardCost === 'function') return Number(getDisplayedCardCost(card)) || 0;
    } catch(e) {}
    return Number(card.cost) || 0;
  }

  function isBlockedHandSetCard(card){
    return !!(card && (
      (String(card.id || '') === '70' && card.guerilla_transferred)
      || (String(card.id || '') === 'bh03' && card._bh03TransferPending === true)
    ));
  }

  function irvineCharacterTribute(cell, z, cp){
    const character = typeof isCardCharacterForRules === 'function' ? isCardCharacterForRules(cell, cp) : cell.type !== 'Supporter';
    return character && (G.board[z] || []).some(row => (row || []).some(source =>
      source && source.owner === cp && typeof cardActsAsPassive === 'function'
      && cardActsAsPassive(source, '49') && !isSupporterAuraSuppressed(source)));
  }

  function satherGateInitiatorTribute(cell){
    return cell?.type === 'Initiator' && typeof isLandscapeActive === 'function' && isLandscapeActive('igb11');
  }

  function availableReinforcementFor(card){
    if(!card || isDirectSetCard(card) || typeof G === 'undefined' || !G || !G.board) return Infinity;
    if(G._linaFreeIids && G._linaFreeIids.has(card.iid)) return Infinity;
    const cp = G.currentPlayer;
    const usesCharacterTributes = typeof cardUsesCharacterConsolidationTributes === 'function'
      && cardUsesCharacterConsolidationTributes(card);
    let total = 0;
    try {
      G.board.forEach(function(zone, z){
        (zone || []).forEach(function(row, r){
          (row || []).forEach(function(cell, c){
            if(!cell || cell.owner !== cp || cell.noConsolidate) return;
            if(typeof canUseAsConsolidationTribute === 'function' && !canUseAsConsolidationTribute(cell, cp, z, r, c)) return;
            const eligibleTribute = usesCharacterTributes
              ? (typeof isCardCharacterForRules === 'function' ? isCardCharacterForRules(cell, cp) : cell.type !== 'Supporter')
              : (typeof isFishCounter==='function'&&isFishCounter(cell)) || cell.type === 'Supporter' || irvineCharacterTribute(cell, z, cp) || satherGateInitiatorTribute(cell);
            if(eligibleTribute){
              if(usesCharacterTributes || cell.type !== 'Supporter'){ total += 1; return; }
              let value = 1;
              try {
                value = typeof getSupportReinforcementValue === 'function' ? getSupportReinforcementValue(cell) : (Number(cell.reinforcement) || 1);
              } catch(e) {}
              try {
                if(typeof countFriendlyRalphAdjacency === 'function') value += countFriendlyRalphAdjacency(z, r, c, cp);
              } catch(e) {}
              total += Number(value) || 1;
            }
          });
        });
      });
    } catch(e) {}
    return total;
  }

  function hasEnoughReinforcement(card){
    const cost = displayedCost(card);
    return cost <= 0 || availableReinforcementFor(card) >= cost;
  }

  function canStartDrag(ev, cardEl, idx, card){
    if(!ownsBoard() || !activeGame()) return false;
    if(!ev || ev.button !== 0) return false;
    if(cardEl && cardEl.classList && cardEl.classList.contains('dim') && !isFreeSetCard(card)) return false;
    if(typeof G === 'undefined' || !G || G.phase !== 'main') return false;
    if(G._isSpectator) return false;
    const cp = typeof getPerspectivePlayerIndex === 'function' ? getPerspectivePlayerIndex() : G.currentPlayer;
    if(cp !== G.currentPlayer) return false;
    if(G.aiEnabled && (G.currentPlayer === G.aiPlayer || G._aiRunning)) return false;
    if(isBlockedHandSetCard(card)) {
      if(typeof toast === 'function') toast((card.name || 'Wine Country Guerilla') + ' cannot be set - it is debuffing this hand.');
      return false;
    }
    if(G._boardTargeting || G._wolfCreekMoving || G._expMoving || G._berkeleyMoving || G._bh01Moving || G._busserMoving || G._busserMovingCard || G._markSelecting) return false;
    return idx >= 0 && !!card;
  }

  function viewportHandHitFromPoint(clientX, clientY){
    const point = window.FateMobileInput?.uiPoint(clientX, clientY);
    if(point){ clientX = point.x; clientY = point.y; }
    const scene = adapter();
    const map = scene && typeof scene.getHitMap === 'function' ? scene.getHitMap() : null;
    const handCards = map && Array.isArray(map.handCards) ? map.handCards : [];
    for(let i = handCards.length - 1; i >= 0; i--){
      const hit = handCards[i];
      const r = hit && hit.rect;
      if(r && clientX >= r.x && clientX <= r.x + r.w && clientY >= r.y && clientY <= r.y + r.h) return hit;
    }
    return null;
  }

  function viewportHandHits(){
    const scene = adapter();
    const liveMap = scene && typeof scene.getHitMap === 'function' ? scene.getHitMap() : null;
    return liveMap && Array.isArray(liveMap.handCards) ? liveMap.handCards : [];
  }

  function viewportHandStripRect(hits){
    const list = Array.isArray(hits) ? hits : [];
    let rect = null;
    list.forEach(function(hit){
      const r = hit && hit.rect;
      if(!r) return;
      if(!rect) rect = {x:r.x, y:r.y, w:r.w, h:r.h};
      else {
        const minX = Math.min(rect.x, r.x);
        const minY = Math.min(rect.y, r.y);
        const maxX = Math.max(rect.x + rect.w, r.x + r.w);
        const maxY = Math.max(rect.y + rect.h, r.y + r.h);
        rect = {x:minX, y:minY, w:maxX - minX, h:maxY - minY};
      }
    });
    if(!rect) return null;
    return rect;
  }

  function requestHandOnlyRender(){
    const scene = adapter();
    if(scene && typeof scene.scheduleRender === 'function') {
      scene.scheduleRender('hand-organizer');
      return;
    }
    if(window.FateMatchFrameScheduler && typeof window.FateMatchFrameScheduler.request === 'function') {
      window.FateMatchFrameScheduler.request({
        dirty:{hand:true},
        reason:'hand-organizer',
        adapterSource:'hand-organizer'
      });
      return;
    }
    try {
      if(typeof renderHand === 'function') renderHand();
    } catch(e) {}
  }

  function escapeText(value){
    if(typeof escapeHtml === 'function') return escapeHtml(value == null ? '' : String(value));
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function cardImageSrc(card){
    if(!card) return '';
    const visual = card.visual || card;
    let src = visual.runtimeImg || visual.img || card.runtimeImg || card.img || '';
    try {
      if(src && typeof getRuntimeCardImageSrc === 'function') src = getRuntimeCardImageSrc(src, 'hand');
    } catch(e) {}
    return src || '';
  }

  function handOrganizerControlIcon(kind){
    const paths = {
      close:'<path d="M7 7l10 10M17 7L7 17"/>',
      first:'<path d="M6 5v14M17 7l-5 5 5 5"/>',
      left:'<path d="M15 7l-5 5 5 5"/>',
      right:'<path d="M9 7l5 5-5 5"/>',
      last:'<path d="M18 5v14M7 7l5 5-5 5"/>'
    };
    return '<svg class="fate-hand-organizer-control-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
      (paths[kind] || paths.close) + '</svg>';
  }

  function canOpenHandOrganizer(){
    if(!ownsBoard() || !activeGame()) return false;
    if(typeof G === 'undefined' || !G || !G.players || G._isSpectator) return false;
    const hand = currentHand();
    return !!(hand && hand.length);
  }

  function pointInHandArea(clientX, clientY){
    if(viewportHandHitFromPoint(clientX, clientY)) return true;
    const hits = viewportHandHits();
    const r = viewportHandStripRect(hits);
    const pad = 28;
    return !!(r && clientX >= r.x - pad && clientX <= r.x + r.w + pad && clientY >= r.y - pad && clientY <= r.y + r.h + pad);
  }

  function stopOrganizerEvent(ev){
    if(!ev) return;
    ev.stopPropagation();
    if(ev.stopImmediatePropagation) ev.stopImmediatePropagation();
  }

  function closeHandOrganizer(reason){
    if(!handOrganizer) return;
    if(handOrganizer.guardTimer) clearInterval(handOrganizer.guardTimer);
    if(handOrganizer.root && handOrganizer.root.parentNode) handOrganizer.root.parentNode.removeChild(handOrganizer.root);
    document.body.classList.remove('fate-hand-organizer-open');
    handOrganizer = null;
    try {
      const perf = window.__fatePerf = window.__fatePerf || {};
      perf.lastHandOrganizerClose = {reason:reason || 'close', at:Date.now()};
    } catch(e) {}
  }

  function guardHandOrganizer(){
    if(!handOrganizer) return;
    if(!activeGame() || typeof G === 'undefined' || !G || !G.players) {
      closeHandOrganizer('inactive');
      return;
    }
    if(currentHandOwner() !== handOrganizer.owner) {
      closeHandOrganizer('perspective-changed');
      return;
    }
    if(handOrganizer.openedDuringOwnTurn && Number(G.currentPlayer) !== Number(handOrganizer.owner)) {
      closeHandOrganizer('turn-ended');
      return;
    }
  }

  function moveOrganizerCard(fromIndex, toIndex){
    if(!handOrganizer) return;
    const hand = currentHand();
    if(!hand || hand.length < 2) return;
    const from = clamp(Number(fromIndex), 0, hand.length - 1);
    const to = clamp(Number(toIndex), 0, hand.length - 1);
    if(from === to) return;
    const selected = Number.isInteger(G.selectedHandCard) ? hand[G.selectedHandCard] : null;
    const moved = hand.splice(from, 1)[0];
    hand.splice(to, 0, moved);
    if(selected) {
      const nextSelected = hand.findIndex(function(card){ return card && selected && card.iid === selected.iid; });
      G.selectedHandCard = nextSelected >= 0 ? nextSelected : null;
    }
    rememberLocalHandOrder(currentHandOwner(), hand);
    requestHandOnlyRender();
    renderHandOrganizer();
  }

  function renderHandOrganizer(){
    if(!handOrganizer || !handOrganizer.root) return;
    guardHandOrganizer();
    if(!handOrganizer) return;
    applyLocalHandOrder();
    const hand = currentHand() || [];
    const rows = hand.map(function(card, index){
      const img = cardImageSrc(card);
      const name = card && card.name ? card.name : 'Card';
      const type = card && card.type ? card.type : '';
      return '<div class="fate-hand-organizer-card" data-index="' + index + '">' +
        '<div class="fate-hand-organizer-thumb">' +
          (img ? '<img src="' + escapeText(img) + '" alt="">' : '<span>' + escapeText(String(name).slice(0, 1) || 'F') + '</span>') +
        '</div>' +
        '<div class="fate-hand-organizer-meta">' +
          '<span>Slot ' + (index + 1) + '</span>' +
          '<strong>' + escapeText(name) + '</strong>' +
          '<em>' + escapeText(type) + '</em>' +
        '</div>' +
        '<div class="fate-hand-organizer-actions">' +
          '<button type="button" class="fate-hand-organizer-edge" title="Move to front" aria-label="Move to front" data-move="first" data-index="' + index + '"' + (index === 0 ? ' disabled' : '') + '>' + handOrganizerControlIcon('first') + '</button>' +
          '<button type="button" title="Move left" aria-label="Move left" data-move="left" data-index="' + index + '"' + (index === 0 ? ' disabled' : '') + '>' + handOrganizerControlIcon('left') + '</button>' +
          '<button type="button" title="Move right" aria-label="Move right" data-move="right" data-index="' + index + '"' + (index >= hand.length - 1 ? ' disabled' : '') + '>' + handOrganizerControlIcon('right') + '</button>' +
          '<button type="button" class="fate-hand-organizer-edge" title="Move to end" aria-label="Move to end" data-move="last" data-index="' + index + '"' + (index >= hand.length - 1 ? ' disabled' : '') + '>' + handOrganizerControlIcon('last') + '</button>' +
        '</div>' +
      '</div>';
    }).join('');
    handOrganizer.root.innerHTML =
      '<section class="fate-hand-organizer-panel" role="dialog" aria-modal="false" aria-label="Arrange hand">' +
        '<header class="fate-hand-organizer-head">' +
          '<div><span>Hand Order</span><strong>Arrange Cards</strong></div>' +
          '<button type="button" class="fate-hand-organizer-close" data-close="1" title="Close" aria-label="Close">' + handOrganizerControlIcon('close') + '</button>' +
        '</header>' +
        '<div class="fate-hand-organizer-list">' + rows + '</div>' +
      '</section>';
  }

  function openHandOrganizer(){
    if(!canOpenHandOrganizer()) return false;
    closeHandOrganizer('reopen');
    const root = document.createElement('div');
    root.className = 'fate-hand-organizer-root';
    root.addEventListener('pointerdown', stopOrganizerEvent, true);
    root.addEventListener('pointerup', stopOrganizerEvent, true);
    root.addEventListener('click', function(ev){
      stopOrganizerEvent(ev);
      const closeBtn = ev.target && ev.target.closest ? ev.target.closest('[data-close]') : null;
      if(closeBtn) {
        closeHandOrganizer('button');
        return;
      }
      const btn = ev.target && ev.target.closest ? ev.target.closest('[data-move]') : null;
      if(!btn || btn.disabled) return;
      const hand = currentHand() || [];
      const index = clamp(Number(btn.getAttribute('data-index')), 0, Math.max(0, hand.length - 1));
      const move = btn.getAttribute('data-move');
      if(move === 'first') moveOrganizerCard(index, 0);
      else if(move === 'left') moveOrganizerCard(index, index - 1);
      else if(move === 'right') moveOrganizerCard(index, index + 1);
      else if(move === 'last') moveOrganizerCard(index, hand.length - 1);
    }, true);
    root.addEventListener('contextmenu', function(ev){
      ev.preventDefault();
      stopOrganizerEvent(ev);
    }, true);
    document.body.appendChild(root);
    document.body.classList.add('fate-hand-organizer-open');
    const owner = currentHandOwner();
    handOrganizer = {
      root,
      owner,
      openedTurnPlayer:typeof G !== 'undefined' && G ? G.currentPlayer : owner,
      openedDuringOwnTurn:typeof G !== 'undefined' && G ? Number(G.currentPlayer) === Number(owner) : true,
      guardTimer:setInterval(guardHandOrganizer, 250)
    };
    renderHandOrganizer();
    try {
      const perf = window.__fatePerf = window.__fatePerf || {};
      perf.lastHandOrganizerOpen = {owner, handCount:(currentHand() || []).length, at:Date.now()};
    } catch(e) {}
    return true;
  }

  function boardPointFromClient(clientX, clientY){
    const cached = state && state.boardCache;
    const canvas = cached && cached.canvas ? cached.canvas : document.getElementById('fate-match-v2-canvas');
    const r = cached && cached.rect ? cached.rect : (canvas && canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : null);
    if(!canvas || !r || !r.width || !r.height) return null;
    const cssW = cached && cached.cssW ? cached.cssW : (canvas.__fateCssW || canvas.clientWidth || r.width || 1);
    const cssH = cached && cached.cssH ? cached.cssH : (canvas.__fateCssH || canvas.clientHeight || r.height || 1);
    return {
      x:(clientX - r.left) * (cssW / Math.max(1, r.width)),
      y:(clientY - r.top) * (cssH / Math.max(1, r.height)),
      canvasRect:r,
      cssW,
      cssH
    };
  }

  function handRectInBoardSpace(el){
    const canvas = document.getElementById('fate-match-v2-canvas');
    if(!canvas || !el || !el.getBoundingClientRect || !canvas.getBoundingClientRect) return null;
    const er = el.getBoundingClientRect();
    const cr = canvas.getBoundingClientRect();
    const sx = (canvas.__fateCssW || canvas.clientWidth || cr.width || 1) / Math.max(1, cr.width || 1);
    const sy = (canvas.__fateCssH || canvas.clientHeight || cr.height || 1) / Math.max(1, cr.height || 1);
    return {
      x:(er.left - cr.left) * sx,
      y:(er.top - cr.top) * sy,
      w:er.width * sx,
      h:er.height * sy
    };
  }

  function viewportRectInBoardSpace(vr){
    if(vr && window.FateMobileInput) vr = window.FateMobileInput.uiRectToClient(vr);
    const canvas = document.getElementById('fate-match-v2-canvas');
    if(!canvas || !vr || !canvas.getBoundingClientRect) return null;
    const cr = canvas.getBoundingClientRect();
    const sx = (canvas.__fateCssW || canvas.clientWidth || cr.width || 1) / Math.max(1, cr.width || 1);
    const sy = (canvas.__fateCssH || canvas.clientHeight || cr.height || 1) / Math.max(1, cr.height || 1);
    return {
      x:(vr.x - cr.left) * sx,
      y:(vr.y - cr.top) * sy,
      w:vr.w * sx,
      h:vr.h * sy
    };
  }

  function hitFromPoint(clientX, clientY){
    const scene = adapter();
    const p = boardPointFromClient(clientX, clientY);
    const map = state && state.hitMap ? state.hitMap : (scene && typeof scene.getHitMap === 'function' ? scene.getHitMap() : null);
    if(!p || !map) return null;
    const cells = Array.isArray(map.cells) ? map.cells : [];
    const cards = Array.isArray(map.cards) ? map.cards : [];
    for(let i = cards.length - 1; i >= 0; i--){
      const hit = cards[i];
      const r = hit && hit.rect;
      if(r && p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) return Object.assign({kind:'card'}, hit);
    }
    for(let j = cells.length - 1; j >= 0; j--){
      const hit = cells[j];
      const r = hit && hit.rect;
      if(r && p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) return Object.assign({kind:'cell'}, hit);
    }
    return null;
  }

  function boardCardAt(hit){
    if(!hit || typeof G === 'undefined' || !G || !G.board) return null;
    return G.board[hit.z] && G.board[hit.z][hit.r] ? G.board[hit.z][hit.r][hit.c] : null;
  }

  function canPlaceCardOnCell(card, hit){
    if(!card || !hit || hit.kind !== 'cell') return false;
    if(isBlockedHandSetCard(card)) return false;
    if(boardCardAt(hit)) return false;
    const ignoresOpponentPlacementLocks = typeof isOpponentEffectOnlyImmuneCard === 'function' && isOpponentEffectOnlyImmuneCard(card);
    if(!ignoresOpponentPlacementLocks && typeof isBlocked === 'function' && isBlocked(Number(hit.z), Number(hit.r), Number(hit.c))) return false;
    const cp = typeof G !== 'undefined' && G ? G.currentPlayer : 0;
    if(typeof isWojciechPierogiCounter === 'function' && isWojciechPierogiCounter(card)) {
      const options = typeof getValidPlacementOptionsForCard === 'function' ? getValidPlacementOptionsForCard(card, cp) : [];
      return options.some(function(option){ return Number(option.z) === Number(hit.z) && Number(option.r) === Number(hit.r) && Number(option.c) === Number(hit.c); });
    }
    if(typeof isContestedOrOwnSafeSquare === 'function' && !isContestedOrOwnSafeSquare(Number(hit.z), Number(hit.r), Number(hit.c), cp)) return false;
    if(card.contestedOnly && Number(hit.r) !== 1) return false;
    if(!ignoresOpponentPlacementLocks && card.type === 'Supporter' && card.id !== '76' && typeof isBlockedByAlondra === 'function' && isBlockedByAlondra(Number(hit.z), Number(hit.r), Number(hit.c), cp)) return false;
    return true;
  }

  function isZeroCostAnickaRowDrop(card, hit){
    if(!card || !hit || hit.kind !== 'cell' || boardCardAt(hit)) return false;
    // Tokens with direct placement must never enter local consolidation.
    if(isDirectSetCard(card)) return false;
    if(isFreeSetCard(card)) return false;
    const cp = typeof G !== 'undefined' && G ? Number(G.currentPlayer) : -1;
    const isCharacter = typeof isCardCharacterForRules === 'function'
      ? isCardCharacterForRules(card, cp)
      : String(card.type || '') !== 'Supporter';
    if(!isCharacter || !canPlaceCardOnCell(card, hit)) return false;
    if(typeof canConsolidateWithoutTributeAt === 'function') return canConsolidateWithoutTributeAt(card, hit);
    const baseCost = typeof getDisplayedCardCost === 'function' ? getDisplayedCardCost(card) : Number(card.cost || 0);
    return typeof getConsolidationCostForZone === 'function'
      && getConsolidationCostForZone(card, hit.z, cp, baseCost, hit.r, hit.c) <= 0;
  }

  function hitDropState(card, hit){
    if(!card || !hit) return 'invalid';
    if(isBlockedHandSetCard(card)) return 'invalid';
    if(typeof G !== 'undefined' && G && G._phase7CurrentMultiplayer === true
      && typeof window.fatePhase7CanDropCardAt === 'function'
      && window.fatePhase7CanDropCardAt(card, {z:Number(hit.z), r:Number(hit.r), c:Number(hit.c)})) return 'valid';
    const boardCard = boardCardAt(hit);
    if(isFreeSetCard(card)) return canPlaceCardOnCell(card, hit) ? 'valid' : 'invalid';
    if(isDirectSetCard(card)) return canPlaceCardOnCell(card, hit) ? 'valid' : 'invalid';
    if(isZeroCostAnickaRowDrop(card, hit)) return 'valid';
    if(state && state.card === card && state.canPayReinforcement === false) return 'invalid';
    if(!(state && state.card === card) && !hasEnoughReinforcement(card)) return 'invalid';
    if(!boardCard || boardCard.owner !== G.currentPlayer || boardCard.noConsolidate) return 'invalid';
    if(typeof canUseAsConsolidationTribute === 'function' && !canUseAsConsolidationTribute(boardCard, G.currentPlayer, Number(hit.z), Number(hit.r), Number(hit.c))) return 'invalid';
    const usesCharacterTributes = typeof cardUsesCharacterConsolidationTributes === 'function'
      && cardUsesCharacterConsolidationTributes(card);
    const eligibleTribute = usesCharacterTributes
      ? (typeof isCardCharacterForRules === 'function' ? isCardCharacterForRules(boardCard, G.currentPlayer) : boardCard.type !== 'Supporter')
      : (typeof isFishCounter==='function'&&isFishCounter(boardCard)) || boardCard.type === 'Supporter' || irvineCharacterTribute(boardCard, Number(hit.z), G.currentPlayer) || satherGateInitiatorTribute(boardCard);
    return eligibleTribute ? 'valid' : 'invalid';
  }

  function supporterDropBlockReason(card, hit){
    if(!card || card.type !== 'Supporter' || !hit || hit.kind !== 'cell') return '';
    const cp = typeof G !== 'undefined' && G ? G.currentPlayer : 0;
    const ignoresOpponentPlacementLocks = typeof isOpponentEffectOnlyImmuneCard === 'function' && isOpponentEffectOnlyImmuneCard(card);
    if(!ignoresOpponentPlacementLocks && card.id !== '76' && typeof isBlockedByAlondra === 'function' && isBlockedByAlondra(Number(hit.z), Number(hit.r), Number(hit.c), cp)){
      return 'Alondra Hopkins blocks Supporters adjacent to her.';
    }
    if(boardCardAt(hit)) return 'Drop on an empty cell.';
    if(typeof isContestedOrOwnSafeSquare === 'function' && !isContestedOrOwnSafeSquare(Number(hit.z), Number(hit.r), Number(hit.c), cp)){
      return Number(hit.r) >= 3 ? 'That square is not available.' : (Number(hit.r) === 1 ? 'Cannot place there.' : 'Cannot place on opponent\'s safe row.');
    }
    if(!ignoresOpponentPlacementLocks && typeof isBlocked === 'function' && isBlocked(Number(hit.z), Number(hit.r), Number(hit.c))){
      return 'Cell is blocked.';
    }
    return '';
  }

  function setSceneHover(hit, dragState){
    pendingHover = hit ? Object.assign({}, hit, {dragState:dragState || 'valid'}) : null;
    if(hoverRaf) return;
    hoverRaf = requestAnimationFrame(function(){
      hoverRaf = 0;
      const scene = adapter();
      if(!scene || typeof scene.setHoverHit !== 'function') return;
      scene.setHoverHit(pendingHover);
    });
  }

  function drawCanvasGhost(canvas, el, card){
    if(!canvas) return;
    const w = Math.max(1, Math.round(Number(canvas.__cssW) || canvas.width || 120));
    const h = Math.max(1, Math.round(Number(canvas.__cssH) || canvas.height || 170));
    const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    if(canvas.width !== Math.round(w * dpr)) canvas.width = Math.round(w * dpr);
    if(canvas.height !== Math.round(h * dpr)) canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext && canvas.getContext('2d');
    if(!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.save();
    ctx.fillStyle = 'rgba(5,7,12,.98)';
    ctx.strokeStyle = 'rgba(255,225,120,.62)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    const radius = Math.max(6, Math.min(10, w * .055));
    ctx.roundRect ? ctx.roundRect(0.5, 0.5, w - 1, h - 1, radius) : ctx.rect(0.5, 0.5, w - 1, h - 1);
    ctx.fill();
    ctx.stroke();
    ctx.clip();
    const visual = card && (card.visual || card);
    const texture = window.FateCardTextureCache && typeof window.FateCardTextureCache.getBaseCardTexture === 'function'
      ? window.FateCardTextureCache.getBaseCardTexture(card, {w, h}, {
        visual,
        dpr:2,
        preferFullArt:true,
        onChange:function(){ if(canvas.isConnected) drawCanvasGhost(canvas, el, card); }
      })
      : null;
    if(texture && texture.loaded && texture.canvas){
      try {
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(texture.canvas, 0, 0, w, h);
        ctx.restore();
        return;
      } catch(e) {}
    }
    const imgEl = el && el.querySelector ? el.querySelector('.bc-art img') : null;
    let src = imgEl && (imgEl.currentSrc || imgEl.src);
    if(!src && card) {
      src = (visual && (visual.runtimeImg || visual.img)) || card.runtimeImg || card.img || '';
      try {
        if(src && typeof getRuntimeCardImageSrc === 'function') src = getRuntimeCardImageSrc(src, 'hand');
      } catch(e) {}
    }
    function drawImage(img){
      try {
        ctx.clearRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
      } catch(e) {}
      drawFate();
    }
    function drawFate(){
      const fateText = String((el && el.querySelector && el.querySelector('.bc-fate') && el.querySelector('.bc-fate').textContent) || (visual && visual.displayFate) || (card && (card.currentFate || card.fate)) || '');
      if(fateText){
        const current = Number((visual && visual.currentFate != null) ? visual.currentFate : (card && card.currentFate != null ? card.currentFate : fateText));
        const base = Number((visual && visual.fate != null) ? visual.fate : (card && card.fate != null ? card.fate : fateText));
        const up = Number.isFinite(current) && Number.isFinite(base) && current > base;
        const down = Number.isFinite(current) && Number.isFinite(base) && current < base;
        const accent = up ? '#7fff90' : down ? '#ff6060' : '#f1c40f';
        const glow = up ? 'rgba(127,255,144,.70)' : down ? 'rgba(255,96,96,.66)' : 'rgba(241,196,15,.64)';
        const bh = Math.max(24, Math.min(34, w * .215));
        const bw = Math.max(bh, Math.min(43, bh + Math.max(0, fateText.length - 1) * 5.4));
        const bx = w - bw - Math.max(1, bh * .04);
        const by = Math.max(1, bh * .035);
        const cx = bx + bw / 2;
        const cy = by + bh / 2;
        ctx.save();
        ctx.beginPath();
        if(ctx.roundRect) ctx.roundRect(bx, by, bw, bh, bh / 2);
        else ctx.rect(bx, by, bw, bh);
        ctx.shadowColor = glow;
        ctx.shadowBlur = Math.max(4, bh * .18);
        ctx.fillStyle = 'rgba(5,6,10,.96)';
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = accent;
        ctx.lineWidth = Math.max(2.1, bh * .085);
        ctx.stroke();
        ctx.fillStyle = accent;
        ctx.font = '950 ' + Math.max(15, Math.round(fateText.length > 1 ? bh * .60 : bh * .72)) + 'px Cinzel, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.shadowColor = glow;
        ctx.shadowBlur = Math.max(7, bh * .28);
        ctx.fillText(fateText, cx, cy + bh * .11);
        ctx.shadowColor = 'rgba(0,0,0,.85)';
        ctx.shadowBlur = 1.5;
        ctx.fillText(fateText, cx, cy + bh * .11);
        ctx.restore();
      }
    }
    if(imgEl && imgEl.complete && imgEl.naturalWidth) {
      drawImage(imgEl);
    } else if(src) {
      const img = new Image();
      img.onload = function(){ if(canvas.isConnected) drawImage(img); };
      img.src = src;
      drawFate();
    } else {
      ctx.fillStyle = 'rgba(8,12,20,.96)';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(255,255,255,.72)';
      ctx.font = '900 ' + Math.round(w * .18) + 'px Cinzel, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText((visual && visual.name ? String(visual.name).slice(0, 1) : 'F'), w / 2, h / 2);
      drawFate();
    }
    ctx.restore();
  }

  function makeGhost(el, ev){
    clearGhost();
    const r = state && state.sourceBoardRect ? Object.assign({}, state.sourceBoardRect) : null;
    const p = boardPointFromClient(ev.clientX, ev.clientY);
    const cellRect = state && state.hitMap && Array.isArray(state.hitMap.cells)
      ? state.hitMap.cells.map(h => h && (h.cardRect || h.visualRect || h.rect)).find(cr => cr && cr.w > 0 && cr.h > 0)
      : null;
    const ghostW = cellRect ? cellRect.w : (r ? r.w * 1.55 : 146);
    const ghostH = cellRect ? cellRect.h : (r ? r.h * 1.55 : 204);
    const ghost = {canvasOwned:true};
    if(state){
      const gripXPct = p && r ? clamp((p.x - r.x) / Math.max(1, r.w), .16, .84) : .5;
      const gripYPct = p && r ? clamp((p.y - r.y) / Math.max(1, r.h), .16, .84) : .5;
      state.gripX = ghostW * gripXPct;
      state.gripY = ghostH * gripYPct;
      state.ghostW = ghostW;
      state.ghostH = ghostH;
    }
    if(window.FateVfxDirector && typeof window.FateVfxDirector.setDragPreview === 'function'){
      const tutorialDragPreview = !!(document.body && document.body.classList && document.body.classList.contains('tutorial-active'));
      window.FateVfxDirector.setDragPreview({card:state && state.card, rect:r ? {x:r.x, y:r.y, w:ghostW, h:ghostH} : r, invalid:false, scale:1, tutorialDragPreview});
    }
    moveGhost(ghost, ev.clientX, ev.clientY, 0);
    return ghost;
  }

  function buildDragCache(){
    const canvas = document.getElementById('fate-match-v2-canvas');
    const rect = canvas && canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : null;
    const scene = adapter();
    return {
      canvas,
      rect,
      cssW:canvas ? (canvas.__fateCssW || canvas.clientWidth || (rect && rect.width) || 1) : 1,
      cssH:canvas ? (canvas.__fateCssH || canvas.clientHeight || (rect && rect.height) || 1) : 1,
      hitMap:scene && typeof scene.getHitMap === 'function' ? scene.getHitMap() : null
    };
  }

  function moveGhost(ghost, x, y, progress){
    if(!ghost) return;
    if(ghost.bare) return;
    const w = state && state.ghostW ? state.ghostW : 120;
    const h = state && state.ghostH ? state.ghostH : 170;
    const lift = Math.min(1, Math.max(0, Number(progress) || 0));
    const gx = state && Number.isFinite(state.gripX) ? state.gripX : w / 2;
    const gy = state && Number.isFinite(state.gripY) ? state.gripY : h / 2;
    const p = boardPointFromClient(x, y);
    if(!p) return;
    if(state) {
      state.lastGhostX = x;
      state.lastGhostY = y;
      state.lastGhostAt = (window.performance && performance.now) ? performance.now() : Date.now();
    }
    if(window.FateVfxDirector && typeof window.FateVfxDirector.updateDragPreview === 'function'){
      window.FateVfxDirector.updateDragPreview({
        card:state && state.card,
        rect:{x:p.x - gx, y:p.y - gy - lift * 8, w, h}
      });
    }
  }

  function clearGhost(){
    if(window.FateVfxDirector && typeof window.FateVfxDirector.clearDragPreview === 'function') window.FateVfxDirector.clearDragPreview();
  }

  function cleanup(options){
    const opts = options || {};
    releaseDragPointer();
    if(state && state.el) state.el.classList.remove('fate-v2-drag-source');
    if(state && state.card && !opts.keepDeparting) {
      try { delete state.card._presentationDeparting; } catch(e) {}
      try {
        if(typeof renderBoardActionForPlayer === 'function') renderBoardActionForPlayer(G.currentPlayer, {hand:true, board:false, scores:false});
        else if(typeof renderHand === 'function') renderHand();
      } catch(e) {}
    }
    if(!opts.keepGhost) clearGhost();
    if(hoverRaf) {
      cancelAnimationFrame(hoverRaf);
      hoverRaf = 0;
    }
    if(moveRaf) {
      cancelAnimationFrame(moveRaf);
      moveRaf = 0;
    }
    pendingHover = null;
    setSceneHover(null);
    setDraggingFlag(false);
    document.body.classList.remove('fate-v2-dragging-card');
    if(opts.clearPlacement && typeof G !== 'undefined' && G){
      G.selectedHandCard = null;
      G.placing = false;
      if(typeof clearPlaceHighlights === 'function') clearPlaceHighlights();
      if(typeof renderHand === 'function') renderHand();
    }
    state = null;
  }

  function updateDropPreview(x, y, force){
    if(!state || !state.dragging) return null;
    const now = nowMs();
    const lx = Number(state.lastPreviewX);
    const ly = Number(state.lastPreviewY);
    const movedEnough = !Number.isFinite(lx) || !Number.isFinite(ly)
      || Math.abs(x - lx) >= DROP_PREVIEW_MIN_DELTA
      || Math.abs(y - ly) >= DROP_PREVIEW_MIN_DELTA;
    if(!force && now - (Number(state.lastPreviewAt) || 0) < DROP_PREVIEW_INTERVAL_MS) {
      return state.lastDropPreview || null;
    }
    if(!force && !movedEnough) {
      return state.lastDropPreview || null;
    }
    state.lastPreviewAt = now;
    state.lastPreviewX = x;
    state.lastPreviewY = y;
    const hit = hitFromPoint(x, y);
    const dragState = hitDropState(state.card, hit);
    state.lastDropPreview = {hit, dragState};
    setSceneHover(hit, dragState);
    if(state.ghost && !animationsOff() && state.lastInvalidDrop !== (dragState === 'invalid')){
      state.lastInvalidDrop = dragState === 'invalid';
      if(window.FateVfxDirector && typeof window.FateVfxDirector.updateDragPreview === 'function'){
        window.FateVfxDirector.updateDragPreview({invalid:state.lastInvalidDrop});
      }
    }
    return state.lastDropPreview;
  }

  function scheduleDragFrame(clientX, clientY, dist){
    if(!state || !state.dragging) return;
    state.pendingX = clientX;
    state.pendingY = clientY;
    state.pendingDist = dist;
    if(moveRaf) return;
    moveRaf = requestAnimationFrame(function(){
      moveRaf = 0;
      if(!state || !state.dragging) return;
      const x = state.pendingX;
      const y = state.pendingY;
      const d = state.pendingDist || 0;
      moveGhost(state.ghost, x, y, Math.min(1, d / 120));
      updateDropPreview(x, y, false);
    });
  }

  function beginDrag(ev){
    if(!state || state.dragging) return;
    if(isBlockedHandSetCard(state.card)) {
      if(typeof toast === 'function') toast((state.card.name || 'Wine Country Guerilla') + ' cannot be set - it is debuffing this hand.');
      cleanup({clearPlacement:true});
      return;
    }
    state.dragging = true;
    suppressHandClick(900);
    const cache = buildDragCache();
    state.boardCache = cache;
    state.hitMap = cache.hitMap;
    state.canPayReinforcement = state.card && !isDirectSetCard(state.card) ? hasEnoughReinforcement(state.card) : true;
    state.ghost = makeGhost(state.el, ev);
    if(state.el) state.el.classList.add('fate-v2-drag-source');
    setDraggingFlag(true);
    const scene = adapter();
    if(scene && typeof scene.setViewportHoverHit === 'function') scene.setViewportHoverHit(null);
    if(!isOnlineCharacterConsolidationDrag(state.card) && typeof playSfx === 'function') playSfx('dragStart');
  }

  function onPointerDown(ev){
    if(ev.pointerType === 'touch' && ev.target?.closest?.('button, a, input, select, textarea, [role="button"], [data-scene-input="ignore"], .overlay.on, [aria-modal="true"]')) return;
    // A second finger belongs to browser pinch zoom, never card placement.
    if(ev.pointerType === 'touch' && ev.isPrimary === false){
      if(state) cleanup({clearPlacement:true});
      suppressHandClick(900);
      return;
    }
    if(document.body?.classList.contains('fate-authority-v3-single-player-active')){
      if(state) cleanup({clearPlacement:false});
      return;
    }
    if(Date.now() < blockClickUntil) return;
    if(state && state.dragging) return;
    if(state) cleanup({clearPlacement:false});
    const handHit = viewportHandHitFromPoint(ev.clientX, ev.clientY);
    if(!handHit) return;
    const el = null;
    const idx = (currentHand() || []).findIndex(card=>String(card.iid) === String(handHit.iid));
    const card = currentHandCard(idx);
    if(handHit && handHit.disabled && !isFreeSetCard(card)) return;
    if(!canStartDrag(ev, el, idx, card)) return;
    state = {
      el,
      idx,
      card,
      sx:ev.clientX,
      sy:ev.clientY,
      dragging:false,
      ghost:null,
      sourceViewportRect:handHit && handHit.rect ? Object.assign({}, handHit.rect) : null,
      sourceBoardRect:handHit && handHit.rect ? viewportRectInBoardSpace(handHit.rect) : null,
      pointerId:ev.pointerId,
      pointerType:ev.pointerType,
      captureTarget:null,
      pointerCaptured:false,
      lastPrimaryButtonAt:nowMs(),
      primaryButtonMissingSince:0
    };
    captureDragPointer(ev);
    if(ev.preventDefault) ev.preventDefault();
  }

  function onPointerMove(ev){
    if(!state) return;
    if(!isActiveDragPointer(ev)) return;
    if(!primaryButtonStillTrusted(ev)){
      cleanup({clearPlacement:true});
      return;
    }
    const dx = ev.clientX - state.sx;
    const dy = ev.clientY - state.sy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const dragThreshold = state.pointerType === 'touch' ? (window.FateMobileInput?.touchSlop() || 12) : DRAG_THRESHOLD;
    if(dist >= (state.pointerType === 'touch' ? dragThreshold : DRAG_CLICK_SUPPRESS_THRESHOLD)) suppressHandClick(520);
    if(!state.dragging){
      if(dist < dragThreshold) return;
      beginDrag(ev);
    }
    if(!state || !state.dragging) return;
    ev.preventDefault();
    scheduleDragFrame(ev.clientX, ev.clientY, dist);
  }

  function finishSupporterDrop(hit){
    if(isBlockedHandSetCard(state && state.card)) {
      if(typeof toast === 'function') toast((state.card.name || 'Wine Country Guerilla') + ' cannot be set - it is debuffing this hand.');
      cleanup({clearPlacement:true});
      return;
    }
    const from = state.sourceBoardRect || handRectInBoardSpace(state.el);
    const idx = state.idx;
    const card = state.card;
    if(typeof G !== 'undefined' && G && G._phase7CurrentMultiplayer === true
      && typeof window.fatePhase7HandleHandDrop === 'function'){
      const optimisticPreviewToken = beginPhase7OptimisticDragSetPreview(card, hit);
      cleanup({clearPlacement:true, keepGhost:!!optimisticPreviewToken, keepDeparting:!!optimisticPreviewToken});
      let result = false;
      try {
        result = window.fatePhase7HandleHandDrop(card, {z:Number(hit.z), r:Number(hit.r), c:Number(hit.c)});
      } catch(error) {
        if(window.toast) toast(String(error?.message || 'That action could not be sent.'));
      }
      if(optimisticPreviewToken){
        if(result && typeof result.then === 'function'){
          Promise.resolve(result).then(function(accepted){
            finishPhase7OptimisticDragSetPreview(card, accepted === true, optimisticPreviewToken);
          }, function(){
            finishPhase7OptimisticDragSetPreview(card, false, optimisticPreviewToken);
          });
        } else {
          finishPhase7OptimisticDragSetPreview(card, false, optimisticPreviewToken);
        }
      }
      return;
    }
    if(typeof isAchillesAdaptiveToken === 'function' && isAchillesAdaptiveToken(card) && card._achillesConfigured !== true) {
      cleanup({clearPlacement:true});
      G.selectedHandCard = idx;
      G.placing = false;
      if(typeof beginAchillesTokenConfiguration === 'function') beginAchillesTokenConfiguration(card, G.currentPlayer, {target:{z:Number(hit.z), r:Number(hit.r), c:Number(hit.c)}});
      return;
    }
    try { window.__fateNextSetFromRect = from ? Object.assign({}, from) : null; } catch(e) {}
    cleanup({clearPlacement:false});
    G.selectedHandCard = idx;
    G.placing = true;
    try {
      window.__fateOnlinePlacementIntent = {
        playerIndex:Number(G.currentPlayer),
        turn:Number(G.turn || 0) || 0,
        selectedHand:{index:idx, iid:card ? card.iid || '' : '', id:card ? card.id || '' : ''},
        at:Date.now()
      };
    } catch(e) {}
    if(typeof playSfx === 'function') playSfx('dragDrop');
    if(typeof clickCell === 'function') clickCell(Number(hit.z), Number(hit.r), Number(hit.c));
  }

  function finishConsolidationDrop(hit){
    if(isBlockedHandSetCard(state && state.card)) {
      if(typeof toast === 'function') toast((state.card.name || 'Wine Country Guerilla') + ' cannot be set - it is debuffing this hand.');
      cleanup({clearPlacement:true});
      return;
    }
    const target = boardCardAt(hit);
    const idx = state.idx;
    const card = state.card;
    if(typeof G !== 'undefined' && G && G._phase7CurrentMultiplayer === true
      && typeof window.fatePhase7HandleHandDrop === 'function'){
      cleanup({clearPlacement:true});
      window.fatePhase7HandleHandDrop(card, {z:Number(hit.z), r:Number(hit.r), c:Number(hit.c)});
      return;
    }
    const onlineDrop = !!(typeof window.fateOnlineQueueConsolidationDrop === 'function'
      && typeof G !== 'undefined'
      && G
      && G._onlineRoomCode
      && !G._onlineApplyingRemoteAction
      && window.fateOnlineQueueConsolidationDrop({
        z:Number(hit.z),
        r:Number(hit.r),
        c:Number(hit.c),
        selectedHand:{index:idx, iid:card ? card.iid || '' : '', id:card ? card.id || '' : ''}
    }));
    if(onlineDrop){
      blockClickUntil = Math.max(blockClickUntil, Date.now() + 700);
      cleanup({clearPlacement:false});
      return;
    }
    cleanup({clearPlacement:false});
    G.selectedHandCard = idx;
    G.placing = false;
    if(typeof clearPlaceHighlights === 'function') clearPlaceHighlights();
    if(typeof playSfx === 'function') playSfx('dragDrop');
    if(typeof initiateConsolidate === 'function') initiateConsolidate();
    if(target && typeof handleConsolidateClick === 'function'){
      setTimeout(function(){
        const z=Number(hit.z),r=Number(hit.r),c=Number(hit.c);
        handleConsolidateClick(z,r,c);
      }, 20);
    }
  }

  function onPointerUp(ev){
    if(document.body?.classList.contains('fate-authority-v3-single-player-active')){
      if(state) cleanup({clearPlacement:false});
      return;
    }
    if(!state) return;
    if(!isActiveDragPointer(ev)) return;
    if(!state.dragging){ cleanup(); return; }
    ev.preventDefault();
    ev.stopPropagation();
    if(ev.stopImmediatePropagation) ev.stopImmediatePropagation();
    blockClickUntil = Date.now() + 260;
    const preview = updateDropPreview(ev.clientX, ev.clientY, true);
    const hit = preview ? preview.hit : hitFromPoint(ev.clientX, ev.clientY);
    const dragState = preview ? preview.dragState : hitDropState(state.card, hit);
    if(!hit || dragState === 'invalid'){
      if(typeof toast === 'function') {
        if(state.card && !isDirectSetCard(state.card) && !hasEnoughReinforcement(state.card)){
          toast('Not enough reinforcement to consolidate ' + (state.card.name || 'that card') + '.');
        } else {
          const usesCharacterTributes = state.card && typeof cardUsesCharacterConsolidationTributes === 'function'
            && cardUsesCharacterConsolidationTributes(state.card);
          toast(state.card && isDirectSetCard(state.card)
            ? (supporterDropBlockReason(state.card, hit) || 'Drop on an empty cell.')
            : ('Drop on one of your ' + (usesCharacterTributes ? 'Characters' : 'Supporters') + ' to consolidate.'));
        }
      }
      cleanup({clearPlacement:true});
      return;
    }
    if(isDirectSetCard(state.card) || isFreeSetCard(state.card)) finishSupporterDrop(hit);
    else if(isZeroCostAnickaRowDrop(state.card, hit)) {
      const card = state.card;
      cleanup({clearPlacement:false});
      if(typeof window.consolidateZeroCostIntoAnickaRow === 'function') {
        window.consolidateZeroCostIntoAnickaRow(card, {z:Number(hit.z), r:Number(hit.r), c:Number(hit.c)});
      }
    }
    else finishConsolidationDrop(hit);
  }

  function blockGhostClick(ev){
    if(document.body?.classList.contains('fate-authority-v3-single-player-active')) return;
    if(Date.now() >= blockClickUntil) return;
    ev.preventDefault();
    ev.stopPropagation();
    if(ev.stopImmediatePropagation) ev.stopImmediatePropagation();
  }

  function onContextMenu(ev){
    if(document.body?.classList.contains('fate-authority-v3-single-player-active')) return;
    if(!ev) return;
    if(state && state.dragging) {
      ev.preventDefault();
      ev.stopPropagation();
      if(ev.stopImmediatePropagation) ev.stopImmediatePropagation();
      return;
    }
    if(handOrganizer && ev.target && ev.target.closest && ev.target.closest('.fate-hand-organizer-root')) {
      ev.preventDefault();
      stopOrganizerEvent(ev);
      return;
    }
    if(!canOpenHandOrganizer() || !pointInHandArea(ev.clientX, ev.clientY)) return;
    ev.preventDefault();
    ev.stopPropagation();
    if(ev.stopImmediatePropagation) ev.stopImmediatePropagation();
    if(state) cleanup({clearPlacement:true});
    openHandOrganizer();
  }

  function onPointerCancel(ev){
    if(document.body?.classList.contains('fate-authority-v3-single-player-active')){
      if(state) cleanup({clearPlacement:false});
      return;
    }
    if(!state || !isActiveDragPointer(ev)) return;
    if(state.pointerType === 'touch') {
      suppressHandClick(900);
      blockClickUntil = Date.now() + 500;
      cleanup({clearPlacement:true});
      return;
    }
    if(state.dragging) {
      state.pointerCancelIgnoredAt = Date.now();
      return;
    }
    cleanup({clearPlacement:true});
  }

  document.addEventListener('pointerdown', onPointerDown, true);
  document.addEventListener('pointermove', onPointerMove, {capture:true, passive:false});
  document.addEventListener('pointerup', onPointerUp, true);
  document.addEventListener('pointercancel', onPointerCancel, true);
  document.addEventListener('contextmenu', onContextMenu, true);
  document.addEventListener('click', blockGhostClick, true);
  window.addEventListener('blur', function(){
    if(state && (state.pointerType === 'touch' || !state.dragging)) cleanup({clearPlacement:true});
    closeHandOrganizer('blur');
  });
  document.addEventListener('visibilitychange', function(){
    if(document.hidden && state) cleanup({clearPlacement:true});
    if(document.hidden) closeHandOrganizer('hidden');
  });

  window.FateMatchHandDragBridge = {
    reset(){
      if(state||pendingHover||moveRaf||hoverRaf)cleanup({keepDeparting:true});
      closeHandOrganizer('reset');
      blockClickUntil=activePhase7OptimisticDragSetPreviewToken=0;
    },
    version:BRIDGE_VERSION,
    usesDomHand:false,
    usesHitMap:true,
    applyLocalHandOrder:applyLocalHandOrder,
    report:function(){
      return {
        available:true,
        version:BRIDGE_VERSION,
        active:!!state,
        dragging:!!(state && state.dragging),
        phase7OptimisticDragSetPreview:phase7OptimisticDragSetPreviewEnabled(),
        organizerOpen:!!handOrganizer,
        ownsBoard:ownsBoard(),
        usesDomHand:false,
        usesHitMap:true
      };
    }
  };
  window.fateApplyLocalHandOrder = applyLocalHandOrder;
  window.fateMatchHandDragReport = window.FateMatchHandDragBridge.report;
  window.setFatePhase7OptimisticDragSetPreviewEnabled = setPhase7OptimisticDragSetPreviewEnabled;
})();
