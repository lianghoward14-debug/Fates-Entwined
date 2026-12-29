(function(){
  'use strict';
  function localizeCanvasText(text) { return window.FateI18n ? window.FateI18n.t(text) : String(text == null ? "" : text); }

  'use strict';

  if(typeof window === 'undefined') return;
  if(window.FateMatchRendererAdapter) return;

  const ADAPTER_VERSION = 11;
  const canvasId = 'fate-match-v2-canvas';
  const backgroundCanvasId = 'fate-match-v2-background-canvas';
  const cardCanvasId = canvasId;
  const effectCanvasId = 'fate-match-v2-effect-canvas';
  const particleCanvasId = 'fate-match-v2-particle-canvas';
  const topEffectCanvasId = 'fate-match-v2-top-effect-canvas';
  const uiCanvasId = 'fate-match-v2-ui-canvas';
  const hoverCanvasId = 'fate-match-v2-hover-canvas';
  const fateNumberLayerId = 'fate-match-v2-fate-number-layer';
  function activeBoardSurface(){
    return document.getElementById('codex-board-v19')
      || document.getElementById('citadel-board-v18')
      || document.getElementById('folio-board-v17')
      || document.getElementById('illuminated-board-v16')
      || document.getElementById('engraved-board-v15')
      || document.getElementById('cinematic-board-v14')
      || document.getElementById('observatory-board-v13')
      || document.getElementById('rose-board-v12')
      || document.getElementById('aureate-board-v11')
      || document.getElementById('loom-board-v10')
      || document.getElementById('atlas-board-v9')
      || document.getElementById('fresh-board-v8')
      || document.getElementById('board');
  }
  const layerIds = [backgroundCanvasId, cardCanvasId, effectCanvasId, particleCanvasId, topEffectCanvasId, uiCanvasId, hoverCanvasId];
  let drawCount = 0;
  let lastReport = {available:false, reason:'not-rendered', version:ADAPTER_VERSION};
  let lastHitMap = {cards:[], cells:[], handCards:[], handEffectIcons:[], opponentHandCards:[], piles:[], uiCommands:[]};
  let lastCardFateByIid = new Map();
  let lastFlowerBlessedByIid = new Map();
  let lastSupporterAuraPresentationByIid = new Map();
  let lastBoardCardIids = new Set();
  let deferredCoordinatorFatePulseByIid = new Map();
  let coordinatorAuraFateDelayUntilByIid = new Map();
  let coordinatorAuraFateSoundModeByIid = new Map();
  let pendingBh07OverclockByPlacedIid = new Map();
  let deferredPlacementFatePulseByIid = new Map();
  let completedPlacementFateRevealAtByIid = new Map();
  let lastCardRectByIid = new Map();
  let lastBoardSlotByIid = new Map();
  let pendingPlacementRectByIid = new Map();
  let vfxHiddenBoardCardUntilByIid = new Map();
  let vfxHiddenBoardCellUntilByKey = new Map();
  let suppressedInitialPlacementUntilByIid = new Map();
  let quarantinedBoardMotionIids = new Set();
  let assetImageCache = new Map();
  let lastMoveSnapshotSignature = '';
  let input = null;
  let hoverHit = null;
  let viewportHoverHit = null;
  let redrawRaf = 0;
  let hoverRaf = 0;
  let pendingDirtyMask = 0;
  let pendingDirtySources = [];
  let pendingPostFrameVfx = false;
  let actionVfxRaf = 0;
  let dedicatedVfxRaf = 0;
  let dedicatedVfxWatchdog = 0;
  let dedicatedVfxSource = '';
  let deferredActionDirtyMask = 0;
  let deferredActionSources = [];
  let deferredActionFlushTimer = 0;
  let postActionDirtyMask = 0;
  let postActionSources = [];
  let postActionRenderTimer = 0;
  let tutorialTargetPulseTimer = 0;
  let selectionTargetPulseTimer = 0;
  let selectionOptionCacheState = null;
  let selectionOptionCache = null;
  let lastResizeKey = '';
  const pendingTextureTimers = {};
  let lastCanvasMetrics = null;
  let lastHoverMetrics = null;
  let lastLayout = null;
  let lastSnapshot = null;
  let lastLayoutStructureKey = '';
  let activeActivationFlashes = [];
  let activeActivationCinematics = [];
  let pendingWhenSetPulseRaf = 0;
  let pendingWhenSetGlowStartedAtByKey = new Map();
  let fateNumberNodesByKey = new Map();
  let fateNumberTimersByKey = new Map();
  let recentFateNumbersByKey = new Map();
  let deferredFateNumbersByKey = new Map();
  let nextFateNumberId = 1;
  const fateOdometersByIid = new Map();
  let stableBoardViewport = null;
  const zoneScroll = {};
  let renderScale = 1;
  let lastScaleChangeMs = 0;
  let lastGameplayBurstMs = 0;
  let lastRafCallbackMs = 0;
  let rafLongIdleGaps = 0;
  const frameMsSamples = [];
  const rafGapSamples = [];
  const FRAME_SAMPLE_LIMIT = 36;
  const MIN_RENDER_SCALE = .84;
  const MAX_RENDER_SCALE = 1;
  // Seven transparent full-window canvases can exhaust the GPU process on
  // high-resolution displays. Keep their combined backing-store allocation
  // bounded while retaining the same CSS/layout size.
  const ELECTRON_LAYER_PIXEL_BUDGET = 26000000;
  const MIN_MEMORY_SAFE_DPR = .6;
  const renderCounters = {
    fullSceneRedraws:0,
    dirtyDraws:0,
    backgroundLayerRedraws:0,
    cardLayerRedraws:0,
    effectLayerRedraws:0,
    particleLayerRedraws:0,
    uiLayerRedraws:0,
    hoverLayerRedraws:0,
    hoverOnlyDraws:0,
    vfxOnlyDraws:0,
    actionVfxOnlyDraws:0,
    actionVfxFrameRequests:0,
    vfxFullSceneFallbacks:0,
    zoneScrollOnlyDraws:0,
    cardLayerOnlyDraws:0,
    deferredVfxFrames:0,
    deferredActionDirtyFrames:0,
    postActionDeferredFrames:0,
    hoverDuringActionSkips:0,
    pendingWhenSetPulseSkips:0,
    fateNumberPresentations:0,
    fateNumberDuplicatesSuppressed:0,
    fateNumberMainThreadFramesAvoided:0,
    lastVfxLayerOnly:false,
    lastDirtyMask:0,
    lastDirtySource:''
  };

  const DIRTY_LAYOUT = 1 << 0;
  const DIRTY_BACKGROUND = 1 << 1;
  const DIRTY_BOARD_CARDS = 1 << 2;
  const DIRTY_HAND = 1 << 3;
  const DIRTY_OPP_HAND = 1 << 4;
  const DIRTY_PILES = 1 << 5;
  const DIRTY_EFFECTS = 1 << 6;
  const DIRTY_HOVER = 1 << 7;
  const DIRTY_MOTION = 1 << 8;
  const DIRTY_PARTICLES = 1 << 9;
  const DIRTY_UI = 1 << 10;
  const DIRTY_ALL = 0xffff;
  const DIRTY_VFX_ONLY = DIRTY_EFFECTS | DIRTY_PARTICLES;

  function nowMs(){
    return (window.performance && performance.now) ? performance.now() : Date.now();
  }

  function roundMs(value){
    return Math.round((Number(value) || 0) * 10) / 10;
  }

  function clamp(value, min, max){
    return Math.max(min, Math.min(max, value));
  }

  function params(){
    try { return new URLSearchParams(window.location.search || ''); }
    catch(e) { return new URLSearchParams(''); }
  }

  function localGet(key){
    try { return localStorage.getItem(key); }
    catch(e) { return null; }
  }

  function localSet(key, value){
    try {
      if(value == null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch(e) {}
  }

  function animationsOff(){
    const root = document.documentElement;
    const body = document.body;
    return !!((root && root.classList && root.classList.contains('fate-animations-off')) ||
      (body && body.classList && body.classList.contains('fate-animations-off')));
  }

  function isElectronShell(){
    try{
      if(/[?&]electron=1(?:&|$)/.test(window.location.search || '')) return true;
      return /Electron/i.test(navigator.userAgent || '');
    }catch(e){
      return false;
    }
  }

  function ownsBoard(){
    if(document.body?.classList.contains('fate-authority-v3-single-player-active')) return false;
    const p = params();
    if(p.has('domBoard')) return false;
    if(p.get('matchRendererV2') === '0') return false;
    if(localGet('fateDisableMatchRendererV2') === '1') return false;
    if(p.get('matchRendererV2') === '1') return true;
    return true;
  }

  function ownsHand(){
    return ownsBoard();
  }

  function ownsOpponentHand(){
    return ownsBoard();
  }

  function ownsPiles(){
    return ownsBoard();
  }

  function getMaxDpr(){
    const lowEffects = animationsOff() || document.documentElement.classList.contains('fate-low-effects');
    const electron = isElectronShell();
    if(animationsOff()) return 1;
    const raw = electron ? (lowEffects ? 1.35 : 2) : (lowEffects ? 1.25 : 1.5);
    return Math.max(1, raw);
  }

  function getRenderScaleMetrics(cssW, cssH){
    const rawDpr = Math.max(1, Number(window.devicePixelRatio || 1));
    const maxDpr = getMaxDpr();
    const baseDpr = clamp(rawDpr, 1, maxDpr);
    const requestedDpr = Math.max(.7, baseDpr * renderScale);
    const viewportPixels = Math.max(1, (Number(cssW) || window.innerWidth || 1280) * (Number(cssH) || (window.FateMobileInput?.gameHeight() || window.innerHeight) || 720));
    const memorySafeDpr = isElectronShell()
      ? Math.max(MIN_MEMORY_SAFE_DPR, Math.sqrt(ELECTRON_LAYER_PIXEL_BUDGET / Math.max(1, viewportPixels * layerIds.length)))
      : requestedDpr;
    const effectiveDpr = Math.min(requestedDpr, memorySafeDpr);
    return {
      rawDpr,
      maxDpr,
      renderScale,
      requestedDpr,
      memorySafeDpr,
      layerPixelBudget:isElectronShell() ? ELECTRON_LAYER_PIXEL_BUDGET : null,
      effectiveDpr,
      environment:isElectronShell() ? 'electron' : 'browser',
      dprCapped:rawDpr > maxDpr + .01 || effectiveDpr < requestedDpr - .01
    };
  }

  function averageFrameMs(){
    if(!frameMsSamples.length) return 0;
    return frameMsSamples.reduce(function(total, ms){ return total + ms; }, 0) / frameMsSamples.length;
  }

  function maxFrameMs(){
    return frameMsSamples.reduce(function(max, ms){ return Math.max(max, ms); }, 0);
  }

  function averageRafGapMs(){
    if(!rafGapSamples.length) return 0;
    return rafGapSamples.reduce(function(total, ms){ return total + ms; }, 0) / rafGapSamples.length;
  }

  function maxRafGapMs(){
    return rafGapSamples.reduce(function(max, ms){ return Math.max(max, ms); }, 0);
  }

  function recordFrameMs(ms){
    const value = Number(ms) || 0;
    frameMsSamples.push(value);
    while(frameMsSamples.length > FRAME_SAMPLE_LIMIT) frameMsSamples.shift();
  }

  function recordRafGap(){
    const now = nowMs();
    if(lastRafCallbackMs) {
      const gap = Math.max(0, now - lastRafCallbackMs);
      if(gap <= 500) {
        rafGapSamples.push(gap);
        while(rafGapSamples.length > FRAME_SAMPLE_LIMIT) rafGapSamples.shift();
      } else {
        rafLongIdleGaps++;
      }
    }
    lastRafCallbackMs = now;
  }

  function resetPerformanceSamples(){
    frameMsSamples.length = 0;
    rafGapSamples.length = 0;
    lastRafCallbackMs = 0;
    rafLongIdleGaps = 0;
    lastReport = Object.assign({}, lastReport || {}, {
      avgMs:0,
      maxMs:0,
      rafAvgGapMs:0,
      rafMaxGapMs:0,
      rafSamples:0,
      rafLongIdleGaps:0,
      fps:0
    });
    return report();
  }

  function maybeAdaptRenderScale(){
    if(frameMsSamples.length < 14) return false;
    const now = nowMs();
    if(now - lastGameplayBurstMs < 5000) return false;
    if(now - lastScaleChangeMs < 1800) return false;
    const avg = averageFrameMs();
    const peak = maxFrameMs();
    const rawDpr = Math.max(1, Number(window.devicePixelRatio || 1));
    const lowEffects = animationsOff() || document.documentElement.classList.contains('fate-low-effects');
    let nextScale = renderScale;
    const severeAtNativeDpr = rawDpr <= 1 && lowEffects && (avg > 26 || peak > 70);
    const slowEnoughToScaleDown = rawDpr > 1 ? (avg > 14 || peak > 34) : severeAtNativeDpr;
    if(slowEnoughToScaleDown && renderScale > MIN_RENDER_SCALE) {
      nextScale = Math.max(MIN_RENDER_SCALE, Math.round((renderScale - .04) * 100) / 100);
    } else if(avg < 7 && peak < 18 && renderScale < MAX_RENDER_SCALE && frameMsSamples.length >= 24) {
      nextScale = Math.min(MAX_RENDER_SCALE, Math.round((renderScale + .03) * 100) / 100);
    }
    if(nextScale === renderScale) return false;
    renderScale = nextScale;
    lastScaleChangeMs = now;
    frameMsSamples.length = 0;
    return true;
  }

  function totalLayerPixelArea(){
    return layerIds.reduce(function(total, id){
      const canvas = document.getElementById(id);
      return total + (canvas ? (Number(canvas.width) || 0) * (Number(canvas.height) || 0) : 0);
    }, 0);
  }

  function dirtyMaskForSource(source){
    const s = String(source || '').toLowerCase();
    if(!s) return DIRTY_ALL;
    if(s === 'paired-effect-overlay-fate-start' || s === 'card-effect-flash-started') return DIRTY_BOARD_CARDS;
    if(s === 'low-morale-supporter-pulse' || s === 'high-t-beat') return DIRTY_BOARD_CARDS;
    if(s === 'square-feedback' || s === 'saboteur-card-reveal') return DIRTY_BOARD_CARDS;
    if(s.indexOf('vfx') >= 0) return DIRTY_EFFECTS | DIRTY_PARTICLES;
    if(s.indexOf('final-zone-flash') >= 0) return DIRTY_EFFECTS;
    if(s.indexOf('consolidat') >= 0 || s.indexOf('tribute') >= 0) return DIRTY_BOARD_CARDS | DIRTY_HOVER | DIRTY_HAND | DIRTY_EFFECTS;
    if(s.indexOf('pile-hover') >= 0) return DIRTY_HOVER;
    if(s.indexOf('hand-hover') >= 0) return DIRTY_HAND | DIRTY_HOVER;
    if(s.indexOf('viewport-hover') >= 0) return DIRTY_HOVER;
    if(s.indexOf('zone-scroll') >= 0) return DIRTY_BOARD_CARDS | DIRTY_HOVER;
    if(s.indexOf('hover') >= 0) return DIRTY_HOVER;
    if(s.indexOf('activation-flash') >= 0) return DIRTY_EFFECTS | DIRTY_HOVER;
    if(s.indexOf('activation-cinematic') >= 0) return DIRTY_EFFECTS | DIRTY_HOVER;
    if(s.indexOf('pending-when-set') >= 0) return DIRTY_EFFECTS;
    if(s.indexOf('chat-unread') >= 0 || s.indexOf('ui-only') >= 0) return DIRTY_UI;
    if(s === 'input' || s === 'viewport-input') return DIRTY_EFFECTS | DIRTY_HOVER;
    if(s.indexOf('resize') >= 0 || s.indexOf('screen-enter') >= 0 || s.indexOf('adaptive-render-scale') >= 0) return DIRTY_ALL | DIRTY_LAYOUT;
    if(s.indexOf('board-action-fast-path') >= 0) {
      let mask = DIRTY_BOARD_CARDS;
      if(s.indexOf('hand') >= 0) mask |= DIRTY_HAND;
      if(s.indexOf('opphand') >= 0 || s.indexOf('opp-hand') >= 0) mask |= DIRTY_OPP_HAND;
      if(s.indexOf('pile') >= 0 || s.indexOf('deck') >= 0 || s.indexOf('discard') >= 0) mask |= DIRTY_PILES;
      if(s.indexOf('effects') >= 0 || s.indexOf('vfx') >= 0) mask |= DIRTY_EFFECTS;
      if(s.indexOf('hover') >= 0) mask |= DIRTY_HOVER;
      return mask;
    }
    if(s.indexOf('opponent-hand-texture-ready') >= 0 || s.indexOf('opp-hand-texture-ready') >= 0 || s.indexOf('opphand-texture-ready') >= 0) return DIRTY_OPP_HAND;
    if(s.indexOf('pile-texture-ready') >= 0) return DIRTY_PILES;
    if(s.indexOf('hand-texture-ready') >= 0) return DIRTY_HAND;
    if(s.indexOf('texture-ready') >= 0) return DIRTY_BOARD_CARDS;
    if(s.indexOf('opponent') >= 0 || s.indexOf('opphand') >= 0 || s.indexOf('opp-hand') >= 0) return DIRTY_OPP_HAND;
    if(s.indexOf('hand') >= 0) return DIRTY_HAND;
    if(s.indexOf('pile') >= 0 || s.indexOf('deck') >= 0 || s.indexOf('discard') >= 0) return DIRTY_PILES;
    if(s.indexOf('particle') >= 0) return DIRTY_PARTICLES | DIRTY_EFFECTS;
    if(s === 'animation') return DIRTY_BOARD_CARDS | DIRTY_HOVER;
    if(s.indexOf('motion') >= 0 || s.indexOf('animation') >= 0) return DIRTY_MOTION | DIRTY_EFFECTS | DIRTY_PARTICLES;
    if(s.indexOf('asset') >= 0) return DIRTY_HAND | DIRTY_OPP_HAND | DIRTY_PILES;
    if(s.indexOf('texture') >= 0) return DIRTY_BOARD_CARDS;
    if(s.indexOf('renderboard') >= 0 || s.indexOf('board-commit') >= 0) return DIRTY_BOARD_CARDS;
    if(s.indexOf('block') >= 0) return DIRTY_BOARD_CARDS | DIRTY_EFFECTS | DIRTY_HOVER;
    if(s.indexOf('board') >= 0 || s.indexOf('cell') >= 0 || s.indexOf('place') >= 0) return DIRTY_BOARD_CARDS | DIRTY_EFFECTS | DIRTY_HOVER;
    return DIRTY_ALL;
  }

  function isVfxOnlyDirty(mask){
    const value = Number(mask) || 0;
    return !!(value & DIRTY_VFX_ONLY) && !(value & ~DIRTY_VFX_ONLY);
  }

  function heavyActionDirtyMask(mask){
    return (Number(mask) || 0) & (DIRTY_LAYOUT | DIRTY_BACKGROUND | DIRTY_BOARD_CARDS | DIRTY_HAND | DIRTY_OPP_HAND | DIRTY_PILES | DIRTY_MOTION);
  }

  function addUniqueSource(list, source){
    const src = String(source || '').trim();
    if(src && list.indexOf(src) < 0) list.push(src);
  }

  function scheduleDeferredActionFlush(){
    if(deferredActionFlushTimer) return;
    deferredActionFlushTimer = setTimeout(function(){
      deferredActionFlushTimer = 0;
      if(!deferredActionDirtyMask) return;
      if(isActionAnimationActive()){
        scheduleDeferredActionFlush();
        return;
      }
      const mask = deferredActionDirtyMask;
      const sources = deferredActionSources.join('+') || 'action-deferred';
      deferredActionDirtyMask = 0;
      deferredActionSources = [];
      enqueueRender('action-deferred:' + sources, mask);
    }, 34);
  }

  function msSinceLastActionAnimation(){
    const presenter = actionPresenter();
    try {
      if(presenter && typeof presenter.msSinceLastActionAnimation === 'function') {
        return Number(presenter.msSinceLastActionAnimation());
      }
    } catch(e) {}
    return Infinity;
  }

  function msSinceLastAction(){
    const presenter = actionPresenter();
    try {
      if(presenter && typeof presenter.msSinceLastAction === 'function') {
        return Number(presenter.msSinceLastAction());
      }
    } catch(e) {}
    return msSinceLastActionAnimation();
  }

  function wasActionAnimatingRecently(ms){
    const presenter = actionPresenter();
    try {
      if(presenter && typeof presenter.wasActionAnimatingRecently === 'function') {
        return !!presenter.wasActionAnimatingRecently(ms);
      }
    } catch(e) {}
    return msSinceLastActionAnimation() <= Math.max(0, Number(ms) || 0);
  }

  function wasActionRecently(ms){
    const presenter = actionPresenter();
    try {
      if(presenter && typeof presenter.wasActionRecently === 'function') {
        return !!presenter.wasActionRecently(ms);
      }
    } catch(e) {}
    return msSinceLastAction() <= Math.max(0, Number(ms) || 0);
  }

  function schedulePostActionRender(source, dirtyMask, delayMs){
    const mask = Number(dirtyMask) || 0;
    if(!mask) return false;
    postActionDirtyMask |= mask;
    addUniqueSource(postActionSources, source || 'scheduled');
    renderCounters.postActionDeferredFrames++;
    if(postActionRenderTimer) return true;
    postActionRenderTimer = setTimeout(function(){
      postActionRenderTimer = 0;
      if(!postActionDirtyMask) return;
      const maskToFlush = postActionDirtyMask;
      const sources = postActionSources.join('+') || 'post-action';
      postActionDirtyMask = 0;
      postActionSources = [];
      enqueueRender('post-action-deferred:' + sources, maskToFlush);
    }, Math.max(18, Math.min(260, Number(delayMs) || 72)));
    return true;
  }

  function deferActionDirtyRender(source, dirtyMask){
    const mask = Number(dirtyMask) || 0;
    if(!mask) return false;
    deferredActionDirtyMask |= mask;
    addUniqueSource(deferredActionSources, source || 'scheduled');
    renderCounters.deferredActionDirtyFrames++;
    noteActionRendererEvent('renderer-dirty-deferred', {
      dirtySource:source || '',
      dirtyMask:mask,
      forbiddenMask:forbiddenActionDirtyMask(mask)
    });
    scheduleDeferredActionFlush();
    return true;
  }

  function noteGameplayBurst(dirtyMask){
    if(dirtyMask & (DIRTY_BOARD_CARDS | DIRTY_HAND | DIRTY_OPP_HAND | DIRTY_PILES | DIRTY_MOTION)) {
      lastGameplayBurstMs = nowMs();
    }
  }

  function scheduleTextureRender(source){
    const key = String(source || 'texture-ready');
    if(!(lastReport && lastReport.available)) return;
    if(isActionAnimationActive() || wasActionAnimatingRecently(180) || wasActionRecently(260)) {
      const dirtyMask = dirtyMaskForSource(key);
      schedulePostActionRender(key, dirtyMask, isActionAnimationActive() ? 180 : 160);
      return;
    }
    if(pendingTextureTimers[key]) return;
    pendingTextureTimers[key] = setTimeout(function(){
      pendingTextureTimers[key] = 0;
      scheduleRender(key);
    }, 42);
  }

  function isActiveMatchScreen(){
    const gameScreen = document.getElementById('s-game');
    return !!(gameScreen && gameScreen.classList.contains('active'));
  }

  function clearCanvas(canvas){
    if(!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d', {alpha:true});
    if(!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width || 0, canvas.height || 0);
  }

  function teardownScene(reason){
    if(fateOdometerRaf) cancelAnimationFrame(fateOdometerRaf);
    if(fateOdometerWatchdog) clearTimeout(fateOdometerWatchdog);
    fateOdometerRaf = fateOdometerWatchdog = 0;
    pendingDirtyMask = 0;
    pendingDirtySources = [];
    pendingPostFrameVfx = false;
    if(lowMoralePulseTimer) clearTimeout(lowMoralePulseTimer);
    if(highTBeatTimer) clearTimeout(highTBeatTimer);
    lowMoralePulseTimer = 0;
    highTBeatTimer = 0;
    if(redrawRaf) {
      cancelAnimationFrame(redrawRaf);
      redrawRaf = 0;
    }
    if(actionVfxRaf) {
      cancelAnimationFrame(actionVfxRaf);
      actionVfxRaf = 0;
    }
    if(dedicatedVfxRaf) {
      cancelAnimationFrame(dedicatedVfxRaf);
      dedicatedVfxRaf = 0;
    }
    if(dedicatedVfxWatchdog) {
      clearTimeout(dedicatedVfxWatchdog);
      dedicatedVfxWatchdog = 0;
    }
    dedicatedVfxSource = '';
    if(hoverRaf) {
      cancelAnimationFrame(hoverRaf);
      hoverRaf = 0;
    }
    Object.keys(pendingTextureTimers).forEach(function(key){
      if(pendingTextureTimers[key]) clearTimeout(pendingTextureTimers[key]);
      pendingTextureTimers[key] = 0;
    });
    deferredPlacementFatePulseByIid.forEach(function(record){
      if(record && record.timer) clearTimeout(record.timer);
    });
    deferredPlacementFatePulseByIid.clear();
    completedPlacementFateRevealAtByIid.clear();
    lastCardRectByIid.clear();
    lastBoardSlotByIid.clear();
    pendingPlacementRectByIid.clear();
    suppressedInitialPlacementUntilByIid.clear();
    clearFateNumberPresentations();
    if(input && typeof input.detach === 'function') input.detach();
    hoverHit = null;
    lastHitMap = {cards:[], cells:[], handCards:[], handEffectIcons:[], opponentHandCards:[], piles:[], uiCommands:[]};
    lastLayout = null;
    lastSnapshot = null;
    lastCanvasMetrics = null;
    lastHoverMetrics = null;
    lastLayoutStructureKey = '';
    layerIds.forEach(function(id){
      const canvas = document.getElementById(id);
      if(canvas) {
        canvas.style.display = 'none';
        // Clearing pixels retains the full backing store. Match entry sizes
        // these layers again, so leave only the small prewarm surfaces.
        if(canvas.width !== 1) canvas.width = 1;
        if(canvas.height !== 1) canvas.height = 1;
      }
    });
    const ghost = document.getElementById('fate-v2-drag-ghost');
    if(ghost) ghost.remove();
    if(document.body) document.body.classList.remove('fate-v2-dragging-card');
    const gameScreen = document.getElementById('s-game');
    if(gameScreen && !gameScreen.classList.contains('active')) gameScreen.classList.remove('fate-renderer-v2');
    const board = document.getElementById('board');
    if(board && !isActiveMatchScreen()) board.classList.remove('fate-match-v2-owned-board');
    if(!isActiveMatchScreen()) document.documentElement.classList.remove('fate-match-renderer-v2-mode');
    lastReport = Object.assign({}, lastReport || {}, {
      available:false,
      reason:reason || 'inactive-match-screen',
      version:ADAPTER_VERSION,
      hand:{v2Cards:0},
      opponentHand:{v2Cards:0},
      piles:{v2Piles:false, v2PileCount:0},
      hitMap:{cards:0, cells:0, handCards:0, handEffectIcons:0, opponentHandCards:0, piles:0, uiCommands:0}
    });
    return lastReport;
  }

  function enable(){
    localSet('fateEnableMatchRendererV2', '1');
    localSet('fateDisableMatchRendererV2', null);
    return report();
  }

  function disable(){
    localSet('fateEnableMatchRendererV2', null);
    localSet('fateDisableMatchRendererV2', '1');
    teardownScene('disabled');
    const gameScreen = document.getElementById('s-game');
    if(gameScreen) gameScreen.classList.remove('fate-renderer-v2');
    const board = document.getElementById('board');
    if(board) board.classList.remove('fate-match-v2-owned-board');
    document.documentElement.classList.remove('fate-match-renderer-v2-mode');
    return report();
  }

  function makeLayerCanvas(id, label){
    let canvas = document.getElementById(id);
    if(!canvas){
      canvas = document.createElement('canvas');
      canvas.id = id;
      if(label) canvas.setAttribute('aria-label', label);
      else canvas.setAttribute('aria-hidden', 'true');
    }
    if(!canvas.classList.contains('fate-match-v2-layer-canvas')) canvas.classList.add('fate-match-v2-layer-canvas');
    canvas.style.position = (id === uiCanvasId || id === hoverCanvasId || id === topEffectCanvasId) ? 'fixed' : 'absolute';
    canvas.style.left = '0';
    canvas.style.top = '0';
    canvas.style.display = 'block';
    canvas.style.pointerEvents = 'none';
    canvas.style.contain = 'strict';
    return canvas;
  }

  function clearFateNumberPresentation(key){
    const node = fateNumberNodesByKey.get(key);
    if(node && node.parentNode) node.remove();
    fateNumberNodesByKey.delete(key);
    const timer = fateNumberTimersByKey.get(key);
    if(timer) clearTimeout(timer);
    fateNumberTimersByKey.delete(key);
  }

  function clearFateNumberPresentations(){
    fateOdometersByIid.clear();
    Array.from(fateNumberNodesByKey.keys()).forEach(clearFateNumberPresentation);
    fateNumberNodesByKey.clear();
    fateNumberTimersByKey.clear();
    recentFateNumbersByKey.clear();
    deferredFateNumbersByKey.forEach(function(record){ if(record && record.timer) clearTimeout(record.timer); });
    deferredFateNumbersByKey.clear();
    const layer = document.getElementById(fateNumberLayerId);
    if(layer) layer.remove();
  }

  function fateNumberPresentationKey(payload){
    const p = payload || {};
    const iid = String(p.iid || p.targetIid || '');
    if(iid) return 'iid:' + iid;
    if(Number.isInteger(Number(p.z)) && Number.isInteger(Number(p.r)) && Number.isInteger(Number(p.c))) {
      return 'cell:' + [p.z, p.r, p.c].join(':');
    }
    return 'global';
  }

  function deferFateNumberUntilPresentationEnds(payload, blockedUntil){
    const p = Object.assign({}, payload || {});
    if(p.fromValue == null && p.before != null) p.fromValue = p.before;
    if(p.toValue == null && p.after != null) p.toValue = p.after;
    const key = fateNumberPresentationKey(p);
    const previous = deferredFateNumbersByKey.get(key);
    if(previous && previous.timer) clearTimeout(previous.timer);
    if(previous && previous.payload) {
      const previousFrom = Number(previous.payload.fromValue);
      const nextTo = Number(p.toValue);
      if(Number.isFinite(previousFrom) && Number.isFinite(nextTo)) {
        p.fromValue = previous.payload.fromValue;
        p.delta = nextTo - previousFrom;
      }
    }
    const record = {
      payload:p,
      until:Math.max(Number(blockedUntil) || 0, previous ? Number(previous.until) || 0 : 0),
      timer:null
    };
    const flush = function(){
      const current = deferredFateNumbersByKey.get(key);
      if(!current || current !== record) return;
      if(record.payload.card && record.payload.card._flipResolutionPromise){
        record.timer = setTimeout(flush, 80);
        return;
      }
      const dynamicUntil = typeof window.getFateFeedbackPresentationBlockUntil === 'function'
        ? Number(window.getFateFeedbackPresentationBlockUntil()) || 0
        : 0;
      if(dynamicUntil > Date.now()) {
        record.until = Math.max(record.until, dynamicUntil);
        record.timer = setTimeout(flush, Math.max(24, record.until - Date.now() + 24));
        return;
      }
      deferredFateNumbersByKey.delete(key);
      presentFateDelta(Object.assign({}, record.payload, {_fatePresentationReady:true, _fateNumberSettled:true}));
    };
    record.timer = setTimeout(flush, Math.max(24, record.until - Date.now() + 24));
    deferredFateNumbersByKey.set(key, record);
    return true;
  }

  function ensureFateNumberLayer(board){
    if(!board) return null;
    let layer = document.getElementById(fateNumberLayerId);
    if(!layer){
      layer = document.createElement('div');
      layer.id = fateNumberLayerId;
      layer.setAttribute('aria-hidden', 'true');
    }
    layer.style.display = 'block';
    if(layer.parentNode !== board) board.appendChild(layer);
    return layer;
  }

  function fateNumberTargetRect(payload){
    const p = payload || {};
    const direct = p.rect || p.targetRect || p.cardRect;
    if(direct && Number(direct.w) > 0 && Number(direct.h) > 0) return direct;
    const iid = String(p.iid || p.targetIid || '');
    const cards = lastHitMap && Array.isArray(lastHitMap.cards) ? lastHitMap.cards : [];
    if(iid){
      const hit = cards.find(function(entry){
        return String(entry && (entry.iid || entry.card && entry.card.iid) || '') === iid;
      });
      if(hit && hit.rect) return hit.rect;
    }
    if(Number.isInteger(Number(p.z)) && Number.isInteger(Number(p.r)) && Number.isInteger(Number(p.c))){
      const hit = cards.find(function(entry){
        return entry && Number(entry.z) === Number(p.z) && Number(entry.r) === Number(p.r) && Number(entry.c) === Number(p.c);
      });
      if(hit && hit.rect) return hit.rect;
    }
    return null;
  }

  function presentFateDelta(payload){
    if(window.deferDonJulioFate?.(payload?.iid||payload?.targetIid,()=>presentFateDelta(payload)))return true;
    if(animationsOff()) return false;
    const p = payload || {};
    const delta = Number(p.delta != null ? p.delta : p.fateDelta != null ? p.fateDelta : p.amount);
    if(!Number.isFinite(delta)) return false;
    // Coalesce recalculations before painting, retaining the first displayed value
    // and the latest result. A zero-net update must also cancel a pending number.
    if(!p._fateNumberSettled && (delta !== 0 || deferredFateNumbersByKey.has(fateNumberPresentationKey(p)))) {
      return deferFateNumberUntilPresentationEnds(p, Date.now() + 80);
    }
    if(delta === 0) return false;
    if(!p._fatePresentationReady || postConsolidationAnimationUntil() > Date.now()) {
      const blockedUntil = typeof window.getFateFeedbackPresentationBlockUntil === 'function'
        ? Number(window.getFateFeedbackPresentationBlockUntil()) || 0
        : 0;
      const animationUntil = Math.max(blockedUntil, postConsolidationAnimationUntil());
      if(animationUntil > Date.now()) return deferFateNumberUntilPresentationEnds(p, animationUntil);
    }
    const board = activeBoardSurface();
    const layer = ensureFateNumberLayer(board);
    if(!layer) return false;
    const iid = String(p.iid || p.targetIid || '');
    const positionKey = Number.isInteger(Number(p.z)) && Number.isInteger(Number(p.r)) && Number.isInteger(Number(p.c))
      ? [p.z, p.r, p.c].join(':')
      : '';
    const key = iid ? 'iid:' + iid : positionKey ? 'cell:' + positionKey : 'global';
    const signature = (delta > 0 ? '+' : '') + String(delta);
    // Authoritative presentation events use before/after while generic canvas
    // observation uses fromValue/toValue. Treat them as the same transition so
    // the explicit effect feedback and the following canonical snapshot cannot
    // produce two visible Fate numbers for one change (notably Snowball Fight).
    const fromValue = Number(p.fromValue != null ? p.fromValue : p.before);
    const toValue = Number(p.toValue != null ? p.toValue : p.after);
    const hasTransition = Number.isFinite(fromValue) && Number.isFinite(toValue);
    const eventSignature = hasTransition ? String(fromValue) + '>' + String(toValue) : signature;
    const now = Date.now();
    // An authority event can reach the renderer through both the explicit
    // presentation batch and the subsequent canonical snapshot observation.
    // Deduplicate by its durable event identity, not only by a timing window.
    const authorityEventKey = p.batchId && p.eventId
      ? ['authority-fate', String(p.batchId), String(p.eventId), key, eventSignature].join(':')
      : '';
    if(authorityEventKey && recentFateNumbersByKey.get(authorityEventKey)){
      renderCounters.fateNumberDuplicatesSuppressed++;
      return true;
    }
    if(authorityEventKey) recentFateNumbersByKey.set(authorityEventKey, {
      signature:eventSignature,
      at:now,
      delta,
      authoritative:true
    });
    const recent = recentFateNumbersByKey.get(key);
    const duplicateWindow = iid && hasTransition ? 6000 : 420;
    // The canonical render that follows an explicit authority event may only
    // know the card's observed delta, not the presentation event id or even
    // the exact pre-commit value.  In that one direction (authority first,
    // generic observation second), the matching card/delta is still the same
    // visible change and must not produce a second number.  A later explicit
    // authority event keeps its own event id and is never swallowed here.
    if(recent && recent.authoritative === true && !authorityEventKey
      && Number(recent.delta) === delta && now - recent.at < 6000){
      renderCounters.fateNumberDuplicatesSuppressed++;
      return true;
    }
    if(recent && recent.signature === eventSignature && now - recent.at < duplicateWindow){
      renderCounters.fateNumberDuplicatesSuppressed++;
      return true;
    }
    recentFateNumbersByKey.set(key, {
      signature:eventSignature,
      at:now,
      delta,
      authoritative:!!authorityEventKey
    });
    clearFateNumberPresentation(key);

    // Changes are presented by the existing badge as its visible value changes.
    // Keep event deduplication and deferral, but never create a second number.
    scheduleRender('fate-odometer');
    return true;
  }

  function ensureCanvas(board){
    if(!board) return null;
    if(!isActiveMatchScreen()) return null;
    if(!board.classList.contains('fate-match-v2-owned-board')) board.classList.add('fate-match-v2-owned-board');
    const gameScreen = document.getElementById('s-game');
    // The HUD observes the game class. Even re-adding an existing class
    // generates an attribute mutation and can trigger a complete HUD sync.
    if(gameScreen && !gameScreen.classList.contains('fate-renderer-v2')) gameScreen.classList.add('fate-renderer-v2');
    const modes=document.documentElement.classList;
    if(!modes.contains('fate-match-renderer-v2-mode')) modes.add('fate-match-renderer-v2-mode');
    for(const name of ['fate-canvas-board-mode','fate-canvas-board-ready','fate-render-v2-card-layer-mode']){
      if(modes.contains(name)) modes.remove(name);
    }
    if(document.body?.classList.contains('fate-canvas-board-ready')) document.body.classList.remove('fate-canvas-board-ready');
    window.FATE_USE_CANVAS_BOARD = false;

    const legacyCanvas = document.getElementById('fate-board-canvas');
    if(legacyCanvas) legacyCanvas.remove();

    const backgroundCanvas = makeLayerCanvas(backgroundCanvasId);
    const canvas = makeLayerCanvas(cardCanvasId, 'Fates Entwined match board');
    const effectCanvas = makeLayerCanvas(effectCanvasId);
    const particleCanvas = makeLayerCanvas(particleCanvasId);
    const topEffectCanvas = makeLayerCanvas(topEffectCanvasId);
    const uiCanvas = makeLayerCanvas(uiCanvasId);
    const hoverCanvas = makeLayerCanvas(hoverCanvasId);
    const fateNumberLayer = ensureFateNumberLayer(board);
    const viewportW = Math.max(1, window.innerWidth || 1280);
    const viewportH = Math.max(1, (window.FateMobileInput?.gameHeight() || window.innerHeight) || 720);
    const boardLayers = [backgroundCanvas, canvas, effectCanvas, particleCanvas];
    Array.from(board.children).forEach(function(child){
      if(boardLayers.indexOf(child) < 0 && child !== fateNumberLayer) child.remove();
    });
    boardLayers.forEach(function(layer){
      if(layer.parentNode !== board) board.appendChild(layer);
    });
    uiCanvas.style.setProperty('position', 'fixed', 'important');
    uiCanvas.style.setProperty('left', '0', 'important');
    uiCanvas.style.setProperty('top', '0', 'important');
    uiCanvas.style.setProperty('right', 'auto', 'important');
    uiCanvas.style.setProperty('bottom', 'auto', 'important');
    uiCanvas.style.setProperty('width', viewportW + 'px', 'important');
    uiCanvas.style.setProperty('height', viewportH + 'px', 'important');
    uiCanvas.style.setProperty('display', 'block', 'important');
    uiCanvas.style.pointerEvents = 'none';
    uiCanvas.style.zIndex = '410';
    topEffectCanvas.style.setProperty('position', 'fixed', 'important');
    topEffectCanvas.style.setProperty('left', '0', 'important');
    topEffectCanvas.style.setProperty('top', '0', 'important');
    topEffectCanvas.style.setProperty('right', 'auto', 'important');
    topEffectCanvas.style.setProperty('bottom', 'auto', 'important');
    topEffectCanvas.style.setProperty('width', viewportW + 'px', 'important');
    topEffectCanvas.style.setProperty('height', viewportH + 'px', 'important');
    topEffectCanvas.style.setProperty('display', 'block', 'important');
    topEffectCanvas.style.pointerEvents = 'none';
    topEffectCanvas.style.zIndex = '415';
    hoverCanvas.style.setProperty('position', 'fixed', 'important');
    hoverCanvas.style.setProperty('left', '0', 'important');
    hoverCanvas.style.setProperty('top', '0', 'important');
    hoverCanvas.style.setProperty('right', 'auto', 'important');
    hoverCanvas.style.setProperty('bottom', 'auto', 'important');
    hoverCanvas.style.setProperty('width', viewportW + 'px', 'important');
    hoverCanvas.style.setProperty('height', viewportH + 'px', 'important');
    hoverCanvas.style.setProperty('display', 'block', 'important');
    hoverCanvas.style.pointerEvents = 'none';
    hoverCanvas.style.zIndex = '420';
    if(document.body && uiCanvas.parentNode !== document.body) document.body.appendChild(uiCanvas);
    if(document.body && topEffectCanvas.parentNode !== document.body) document.body.appendChild(topEffectCanvas);
    if(document.body && hoverCanvas.parentNode !== document.body) document.body.appendChild(hoverCanvas);

    const freshSurface = board.dataset && String(board.dataset.rendererSurface || '').startsWith('fresh-');
    if(!freshSurface) {
      board.style.position = 'relative';
      board.style.left = '';
      board.style.top = '';
      board.style.width = '';
      board.style.height = '';
      board.style.minHeight = 'min(70vh, 760px)';
      board.style.maxHeight = '';
      board.style.overflow = 'hidden';
      board.style.pointerEvents = '';
      board.style.zIndex = '';
    }
    backgroundCanvas.style.position = 'absolute';
    backgroundCanvas.style.left = '0';
    backgroundCanvas.style.top = '0';
    backgroundCanvas.style.width = '100%';
    backgroundCanvas.style.height = '100%';
    backgroundCanvas.style.display = 'block';
    backgroundCanvas.style.pointerEvents = 'none';
    backgroundCanvas.style.zIndex = '0';
    canvas.style.position = freshSurface ? 'absolute' : 'relative';
    canvas.style.left = '0';
    canvas.style.top = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.pointerEvents = 'auto';
    canvas.style.zIndex = '1';
    effectCanvas.style.position = 'absolute';
    effectCanvas.style.left = '0';
    effectCanvas.style.top = '0';
    effectCanvas.style.width = '100%';
    effectCanvas.style.height = '100%';
    effectCanvas.style.display = 'block';
    effectCanvas.style.pointerEvents = 'none';
    effectCanvas.style.zIndex = '2';
    particleCanvas.style.position = 'absolute';
    particleCanvas.style.left = '0';
    particleCanvas.style.top = '0';
    particleCanvas.style.width = '100%';
    particleCanvas.style.height = '100%';
    particleCanvas.style.display = 'block';
    particleCanvas.style.pointerEvents = 'none';
    particleCanvas.style.zIndex = '3';
    canvas.__fateLayers = {
      background:backgroundCanvas,
      cards:canvas,
      effects:effectCanvas,
      particles:particleCanvas,
      topEffects:topEffectCanvas,
      ui:uiCanvas,
      hover:hoverCanvas
    };
    return canvas;
  }

  function getStableBoardViewport(board, measuredRect){
    const fallback = measuredRect || {left:0, top:0, width:window.innerWidth || 1280, height:(window.FateMobileInput?.gameHeight() || window.innerHeight) || 720};
    const winW = Math.max(1, Math.round(window.innerWidth || fallback.width || 1280));
    const winH = Math.max(1, Math.round((window.FateMobileInput?.gameHeight() || window.innerHeight) || fallback.height || 720));
    const key = winW + 'x' + winH;
    const measured = {
      key,
      left:Number(fallback.left) || 0,
      top:Number(fallback.top) || 0,
      width:Math.max(1, Number(fallback.width) || (board && board.clientWidth) || winW),
      height:Math.max(1, Number(fallback.height) || (board && board.clientHeight) || winH)
    };
    if(stableBoardViewport) {
      const dWinW = Math.abs(winW - (stableBoardViewport.winW || winW));
      const dWinH = Math.abs(winH - (stableBoardViewport.winH || winH));
      const dx = Math.abs(measured.left - stableBoardViewport.left);
      const dy = Math.abs(measured.top - stableBoardViewport.top);
      const dw = Math.abs(measured.width - stableBoardViewport.width);
      const dh = Math.abs(measured.height - stableBoardViewport.height);
      if(dWinW <= 2 && dWinH <= 2 && dx < 36 && dy < 36 && dw < 72 && dh < 72) return stableBoardViewport;
    }
    stableBoardViewport = {
      key:measured.key,
      winW,
      winH,
      left:measured.left,
      top:measured.top,
      width:measured.width,
      height:measured.height
    };
    return stableBoardViewport;
  }

  function resetBoardViewport(source){
    stableBoardViewport = null;
    lastResizeKey = '';
    lastLayout = null;
    lastLayoutStructureKey = '';
    scheduleRender(source || 'board-viewport-reset');
  }

  function rect(r, originX, originY){
    return {
      x:(Number(r && r.x) || 0) - originX,
      y:(Number(r && r.y) || 0) - originY,
      w:Number(r && r.w) || 0,
      h:Number(r && r.h) || 0
    };
  }

  function roundedPath(ctx, x, y, w, h, radius){
    const r = Math.max(0, Math.min(radius || 4, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawImageCover(ctx, img, x, y, w, h){
    try {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
    } catch(e) {}
    const iw = img.naturalWidth || img.width || 1;
    const ih = img.naturalHeight || img.height || 1;
    const scale = Math.max(w / iw, h / ih);
    const sw = w / scale;
    const sh = h / scale;
    const sx = Math.max(0, (iw - sw) / 2);
    const sy = Math.max(0, (ih - sh) * 0.22);
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }

  function drawImageContain(ctx, img, x, y, w, h, options){
    const opts = options || {};
    try {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
    } catch(e) {}
    const iw = img.naturalWidth || img.width || 1;
    const ih = img.naturalHeight || img.height || 1;
    const scale = Math.min(w / iw, h / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = x + (w - dw) / 2 + (Number(opts.offsetX) || 0);
    const dy = y + (h - dh) / 2 + (Number(opts.offsetY) || 0);
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  function getAssetImage(src, onChange){
    const key = String(src || '');
    if(!key) return null;
    let rec = assetImageCache.get(key);
    if(rec) return rec;
    const img = new Image();
    rec = {img, loaded:false, failed:false};
    img.onload = function(){
      rec.loaded = true;
      if(typeof onChange === 'function') onChange();
    };
    img.onerror = function(){
      rec.failed = true;
      if(typeof onChange === 'function') onChange();
    };
    img.src = key;
    assetImageCache.set(key, rec);
    return rec;
  }

  function prewarmAssetImages(srcs){
    const list = Array.isArray(srcs) ? srcs : [];
    const promises = list.map(function(src){
      const rec = getAssetImage(src);
      if(!rec || rec.loaded || rec.failed) return Promise.resolve({src, ready:!!(rec && rec.loaded), failed:!!(rec && rec.failed)});
      return new Promise(function(resolve){
        const img = rec.img;
        if(!img) return resolve({src, ready:false, failed:true});
        const finish = function(){
          resolve({src, ready:!!rec.loaded, failed:!!rec.failed});
        };
        const prevLoad = img.onload;
        const prevError = img.onerror;
        img.onload = function(){
          if(typeof prevLoad === 'function') prevLoad.apply(this, arguments);
          finish();
        };
        img.onerror = function(){
          if(typeof prevError === 'function') prevError.apply(this, arguments);
          finish();
        };
        if(img.complete) finish();
        setTimeout(finish, 2400);
      });
    });
    return Promise.all(promises);
  }

  function drawAssetCover(ctx, src, r, onChange){
    const rec = getAssetImage(src, onChange);
    if(rec && rec.loaded && !rec.failed && rec.img) {
      roundedPath(ctx, r.x, r.y, r.w, r.h, Math.max(4, r.w * .06));
      ctx.save();
      ctx.clip();
      drawImageCover(ctx, rec.img, r.x, r.y, r.w, r.h);
      ctx.restore();
      return true;
    }
    return false;
  }

  function drawFallbackCard(ctx, visual, r){
    const grd = ctx.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
    grd.addColorStop(0, '#182032');
    grd.addColorStop(1, '#080a10');
    roundedPath(ctx, r.x, r.y, r.w, r.h, Math.max(3, Math.min(8, r.w * .045)));
    ctx.fillStyle = grd;
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.72)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = Math.max(18, Math.round(r.w * .26)) + 'px Cinzel, serif';
    const aff = (visual && visual.aff && visual.aff !== 'hidden') ? String(visual.aff).slice(0, 1).toUpperCase() : '?';
    ctx.fillText(localizeCanvasText(aff), r.x + r.w / 2, r.y + r.h / 2);
  }

  function runtimeArtSource(src){
    if(!src) return '';
    if(typeof window.getRuntimeCardImageSrc === 'function') return window.getRuntimeCardImageSrc(src, 'board');
    return String(src || '');
  }

  function isHandCardDragging(){
    return !!window.__fateV2DraggingCard ||
      !!(document.body && document.body.classList && document.body.classList.contains('fate-v2-dragging-card'));
  }

  function fullArtSource(card, visual){
    if(visual && visual.runtimeImg) return runtimeArtSource(visual.runtimeImg);
    if(card && card.runtimeImg) return runtimeArtSource(card.runtimeImg);
    if(card && card.visual && card.visual.runtimeImg) return runtimeArtSource(card.visual.runtimeImg);
    if(visual && visual.img) return runtimeArtSource(visual.img);
    if(card && card.visual && card.visual.img) return runtimeArtSource(card.visual.img);
    if(card && card.img) return runtimeArtSource(card.img);
    return '';
  }

  function getReadyTexture(card, visual, r){
    if(!window.FateCardTextureCache) return null;
    const size = {w:r.w, h:r.h};
    const dpr = Math.min(2.5, Math.max(1, Number(window.devicePixelRatio || 1), Number(lastCanvasMetrics && lastCanvasMetrics.effectiveDpr) || 1));
    const src = fullArtSource(card, visual);
    const options = {
      visual,
      src,
      dpr,
      preferFullArt:true,
      source:'match-v2-card'
    };
    try {
      if(typeof window.FateCardTextureCache.peekBaseCardTexture === 'function') {
        const exact = window.FateCardTextureCache.peekBaseCardTexture(card, size, options);
        if(exact && exact.loaded && exact.canvas && !exact.failed) return exact;
      }
      if(typeof window.FateCardTextureCache.findReadyBaseCardTexture === 'function') {
        const ready = window.FateCardTextureCache.findReadyBaseCardTexture(card, size, options);
        if(ready && ready.loaded && ready.canvas && !ready.failed) return ready;
      }
    } catch(e) {}
    return null;
  }

  function getTexture(card, visual, r, onChange, textureOptions){
    const texOpts = textureOptions || {};
    if(texOpts.readyOnly) return getReadyTexture(card, visual, r);
    if(!window.FateCardTextureCache || typeof window.FateCardTextureCache.getBaseCardTexture !== 'function') return null;
    const size = {w:r.w, h:r.h};
    const dpr = Math.min(2.5, Math.max(1, Number(window.devicePixelRatio || 1), Number(lastCanvasMetrics && lastCanvasMetrics.effectiveDpr) || 1));
    const src = fullArtSource(card, visual);
    const options = {
      visual,
      src,
      dpr,
      preferFullArt:true,
      source:'match-v2-card',
      onChange
    };
    try {
      if(typeof window.FateCardTextureCache.peekBaseCardTexture === 'function') {
        const exact = window.FateCardTextureCache.peekBaseCardTexture(card, size, options);
        if(exact && exact.loaded && exact.canvas && !exact.failed) return exact;
      }
      return window.FateCardTextureCache.getBaseCardTexture(card, size, options);
    } catch(e) {
      return null;
    }
  }

  function numericFateValue(value){
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
  }

  function fateBadgeState(card, visual){
    if(visual && visual.isHidden) return '';
    const current = numericFateValue(
      (visual && visual.displayFate != null) ? visual.displayFate :
      (visual && visual.currentFate != null) ? visual.currentFate :
      (card && card.currentFate != null) ? card.currentFate : null
    );
    const base = numericFateValue(
      (visual && visual.fate != null) ? visual.fate :
      (card && card.fate != null) ? card.fate : null
    );
    if(current == null || base == null) return '';
    if(current > base) return 'up';
    if(current < base) return 'down';
    return '';
  }

  function coordinatorFatePresentationVisual(card, visual){
    // Viewer concealment takes precedence over every placement/staged number.
    // Check live status too: motion ghosts may carry a pre-placement visual.
    if(visual && !visual.isHidden && (
      String(visual.displayFate || '').includes('bh21-concealed-fate-icon')
      || (typeof window.isBh21ViewerConcealed === 'function' && window.isBh21ViewerConcealed())
    )) return Object.assign({}, visual, {
      displayFate:'<img class="bh21-concealed-fate-icon" src="assets/ui/bh21-concealed-fate.svg" alt="Fate concealed">'
    });
    const iid = getCardIid(card);
    const placementPending = iid ? deferredPlacementFatePulseByIid.get(iid) : null;
    const live = iid && typeof window.findBoardCardByIid === 'function' ? window.findBoardCardByIid(iid) : null;
    const meta = (live && live._placementFateReveal) || (card && card._placementFateReveal);
    const completedAt = iid ? Number(completedPlacementFateRevealAtByIid.get(iid)) || 0 : 0;
    // Placement artwork can paint before the board observer registers its
    // timer. Hold printed Fate from that very first paint until the reveal
    // callback actually releases it, including extensions to the cinematic.
    const placementHeld = placementPending || (meta && (!completedAt || completedAt < Number(meta.createdAt || 0)) ? meta : null);
    if(placementHeld) {
      const base = Number(card.fate);
      const from = Number.isFinite(base) ? base : Number(placementHeld.fromValue);
      return Object.assign({}, visual || {}, {displayFate:String(from),currentFate:from,_placementFateHeld:true});
    }
    const stagedFate = card && typeof window.getSequentialFateDisplayValue === 'function'
      ? window.getSequentialFateDisplayValue(card)
      : (card && card._sequentialFateDisplayActive && Number.isFinite(Number(card._sequentialFateDisplayValue)) ? Number(card._sequentialFateDisplayValue) : null);
    if(stagedFate != null && Number.isFinite(Number(stagedFate))){
      return Object.assign({}, visual || {}, {
        displayFate:String(stagedFate),
        currentFate:Number(stagedFate)
      });
    }
    const coordinatorPending = iid ? deferredCoordinatorFatePulseByIid.get(iid) : null;
    const pending = coordinatorPending;
    if(!pending) return visual;
    return Object.assign({}, visual || {}, {
      displayFate:String(pending.fromValue),
      currentFate:pending.fromValue
    });
  }

  function drawFateBadge(ctx, visual, r, card){
    visual = coordinatorFatePresentationVisual(card, visual);
    const iid = getCardIid(card);
    const deferred = deferredFateNumbersByKey.get('iid:' + iid);
    if(deferred && deferred.payload && Number(deferred.payload.delta) !== 0
      && visual && !visual._placementFateHeld && !visual.isHidden && /^\d+$/.test(String(visual.displayFate))) {
      const before = deferred.payload.fromValue != null ? deferred.payload.fromValue : deferred.payload.before;
      if(Number.isFinite(Number(before))) visual = Object.assign({}, visual, {displayFate:String(before), currentFate:Number(before)});
    }
    const julioHeld = window.donJulioHeldFate?.(iid);
    if(julioHeld != null && visual && !visual.isHidden){
      visual = Object.assign({},visual,{displayFate:String(julioHeld),currentFate:Number(julioHeld),_placementFateHeld:true});
    }
    const fate = visual && visual.displayFate != null ? String(visual.displayFate) : '';
    if(!fate) return;
    const bh21Concealed = fate.indexOf('bh21-concealed-fate-icon') >= 0;
    const deltaState = fateBadgeState(card, visual);
    const label = visual && visual.isHidden ? '-' : (bh21Concealed ? '' : fate);
    const decreasing = fateBadgeIsDecreasing(iid, label, card, visual);
    const isUp = !decreasing && deltaState === 'up';
    const isDown = decreasing || deltaState === 'down';
    const accent = isUp ? '#7fff90' : isDown ? '#ff6060' : '#f1c40f';
    const accentGlow = isUp ? 'rgba(127,255,144,.82)' : isDown ? 'rgba(255,96,96,.78)' : 'rgba(241,196,15,.76)';
    const badgeH = Math.max(24, Math.min(34, r.w * .255));
    const badgeW = Math.max(badgeH, Math.min(43, badgeH + Math.max(0, label.length - 1) * 5.4));
    const bx = r.x + r.w - badgeW - Math.max(1, badgeH * .04);
    const by = r.y + Math.max(1, badgeH * .035);
    const cx = bx + badgeW / 2;
    const cy = by + badgeH / 2;
    const radius = badgeH / 2;

    ctx.save();
    roundedPath(ctx, bx, by, badgeW, badgeH, radius);
    ctx.shadowColor = accentGlow;
    ctx.shadowBlur = Math.max(7, badgeH * .34);
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    ctx.fillStyle = 'rgba(5,6,10,.96)';
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.lineWidth = Math.max(2.25, badgeH * .092);
    ctx.strokeStyle = accent;
    ctx.stroke();
    ctx.shadowBlur = 0;
    roundedPath(ctx, bx + 1.2, by + 1.2, badgeW - 2.4, badgeH - 2.4, Math.max(4, radius - 1.2));
    ctx.strokeStyle = 'rgba(255,246,190,.20)';
    ctx.lineWidth = 1;
    ctx.stroke();

    if(bh21Concealed){
      fateOdometersByIid.delete(iid);
      ctx.strokeStyle='#ffd84a';ctx.lineWidth=Math.max(2,badgeH*.09);ctx.shadowColor='rgba(255,216,74,.9)';ctx.shadowBlur=Math.max(9,badgeH*.4);
      ctx.beginPath();ctx.ellipse(cx,cy,badgeW*.27,badgeH*.20,0,0,Math.PI*2);ctx.stroke();
      ctx.beginPath();ctx.arc(cx,cy,Math.max(2,badgeH*.09),0,Math.PI*2);ctx.fillStyle='#ffd84a';ctx.fill();
      ctx.lineWidth=Math.max(3,badgeH*.12);ctx.beginPath();ctx.moveTo(cx-badgeW*.25,cy-badgeH*.27);ctx.lineTo(cx+badgeW*.25,cy+badgeH*.27);ctx.stroke();ctx.restore();return;
    }
    ctx.fillStyle = accent;
    ctx.font = '950 ' + Math.max(15, Math.round(label.length > 1 ? badgeH * .60 : badgeH * .72)) + 'px Cinzel, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = accentGlow;
    ctx.shadowBlur = Math.max(12, badgeH * .46);
    // Holding a presentation value is not a Fate change. Do not animate the
    // temporary base or let an earlier preview count survive the hold.
    if(visual._placementFateHeld) {
      fateOdometersByIid.set(iid, {to:Number(label),from:Number(label),start:nowMs(),duration:0});
    }
    const rolling = !visual._placementFateHeld && drawFateOdometer(ctx, iid, label, cx, cy + badgeH * .04, badgeH, badgeW, card);
    if(!rolling) drawSettledFateDigits(ctx, label, cx, cy + badgeH * .04, badgeW);
    ctx.shadowColor = 'rgba(0,0,0,.85)';
    ctx.shadowBlur = 1.5;
    if(!rolling) drawSettledFateDigits(ctx, label, cx, cy + badgeH * .04, badgeW);
    ctx.restore();
  }

  function fateBadgeIsDecreasing(iid, label, card, visual){
    if(!iid || visual?.isHidden || visual?._placementFateHeld || !/^\d+$/.test(label)
      || animationsOff() || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return false;
    const value = Number(label);
    if(!Number.isSafeInteger(value)) return false;
    const state = fateOdometersByIid.get(iid);
    // Use the same direction as the odometer, including its first frame and
    // reversals before the previous count has finished.
    if(state && state.to !== value) return value < state.to;
    if(state) return !!state.decreasing && state.duration > 0 && nowMs() - state.start < state.duration;
    const base = card?.fate != null ? Number(card.fate) : NaN;
    return Number.isSafeInteger(base) && base >= 0 && value < base;
  }

  function fateDigitLayout(ctx, label, digits){
    // Use the final centered text's actual glyph positions. No extra slots,
    // synthetic tracking, or font changes when the rolling digits settle.
    const measure = text => ctx.measureText(localizeCanvasText(text)).width;
    const left = -measure(label) / 2;
    const extra = digits - label.length;
    return Array.from({length:digits}, function(_, i){
      const index = i - extra;
      if(index < 0) return left + (index + .5) * measure('0');
      return left + measure(label.slice(0, index + 1)) - measure(label[index]) / 2;
    });
  }

  function drawSettledFateDigits(ctx, label, cx, cy, width){
    ctx.fillText(localizeCanvasText(label), cx, cy);
  }

  function drawFateOdometer(ctx, iid, label, cx, cy, height, width, card){
    const value = /^\d+$/.test(label) ? Number(label) : NaN;
    if(!iid || !Number.isSafeInteger(value)) {
      fateOdometersByIid.delete(iid);
      return false;
    }
    const now = nowMs();
    let state = fateOdometersByIid.get(iid);
    const reduced = animationsOff() || (typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if(reduced) {
      fateOdometersByIid.set(iid, {to:value, from:value, start:now, duration:0});
      return false;
    }
    if(!state) {
      // A newly visible board card may already carry hand/deck modifications
      // (for example Hugh's +7 on Mailman). Seed the first roll from printed
      // Fate rather than treating the boosted first snapshot as settled.
      const base = card && card.fate != null ? Number(card.fate) : NaN;
      const initial = Number.isSafeInteger(base) && base >= 0 ? base : value;
      state = {to:initial, from:initial, start:now, duration:0};
      fateOdometersByIid.set(iid, state);
      if(initial === value) return false;
    }
    if(state.to !== value) {
      // Continue from the visible amount, unless a reversal needs the previous
      // target to preserve the direction of the new change.
      const progress = state.duration ? Math.min(1, (now - state.start) / state.duration) : 1;
      const shown = Math.floor(state.from + (state.to - state.from) * (1 - Math.pow(1 - progress, 3)));
      const decreasing = value < state.to;
      const base = Number(card && card.fate);
      const from = decreasing ? Math.max(shown, value + 1)
        : Number.isSafeInteger(base) && base >= 0 && base < value ? base : Math.min(shown, value - 1);
      state = {from, to:value, start:now, duration:1100, decreasing};
      fateOdometersByIid.set(iid, state);
    }
    const progress = state.duration ? Math.min(1, (now - state.start) / state.duration) : 1;
    if(progress >= 1) { state.duration = 0; state.from = state.to; return false; }
    const eased = 1 - Math.pow(1 - progress, 3);
    if(typeof window.playFateCountTick === 'function') {
      const live = (typeof window.findBoardCardByIid === 'function' && window.findBoardCardByIid(iid)) || card;
      const flash = live && live._effectFlash;
      const overlayActive = flash && Date.now() < Number(flash.at) + Number(flash.duration || 1200);
      const blocked = typeof window.getFateFeedbackPresentationBlockUntil === 'function'
        && Number(window.getFateFeedbackPresentationBlockUntil()) > Date.now();
      const interval = 55 + progress * 75;
      // Gain ticks follow the visible count even during overlay audio.
      const soundAllowed = !state.decreasing || (!overlayActive && !blocked);
      if(soundAllowed && (state.lastTick == null || now - state.lastTick >= interval)) {
        window.playFateCountTick(eased, Math.min(100, state.duration * (1 - progress)), state.decreasing);
        state.lastTick = now;
      }
    }
    const digits = Math.max(String(state.from).length, String(state.to).length);
    const layout = fateDigitLayout(ctx, label, digits);
    const step = height * .82;
    ctx.save();
    ctx.beginPath();
    ctx.rect(cx - width / 2 + 2, cy - step / 2, width - 4, step);
    ctx.clip();
    ctx.shadowBlur = 1.5;
    // Match the red outline during decreases. Once settled, the badge returns
    // to its normal base-Fate comparison.
    if(state.decreasing) {
      ctx.fillStyle = '#ff6060';
      ctx.shadowColor = 'rgba(255,96,96,.78)';
    }
    for(let i = 0; i < digits; i++) {
      const place = Math.pow(10, digits - i - 1);
      const start = Math.floor(state.from / place);
      const end = Math.floor(state.to / place);
      const position = start + (end - start) * eased;
      const whole = state.decreasing ? Math.ceil(position) : Math.floor(position);
      const offset = (position - whole) * step;
      const x = cx + layout[i];
      const text = n => place > 1 && n === 0 ? '' : String(n % 10);
      ctx.fillText(localizeCanvasText(text(whole)), x, cy - offset);
      const direction = state.decreasing ? -1 : 1;
      ctx.fillText(localizeCanvasText(text(whole + direction)), x, cy - offset + direction * step);
    }
    ctx.restore();
    scheduleFateOdometerFrame();
    return true;
  }

  function getTimeline(){
    return window.FateMatchAnimationTimeline || null;
  }

  function actionPresenter(){
    return window.FateActionPresentation || null;
  }

  function isActionAnimationActive(){
    const presenter = actionPresenter();
    try {
      return !!(presenter && typeof presenter.isActionAnimating === 'function' && presenter.isActionAnimating());
    } catch(e) {
      return false;
    }
  }

  function isActionCommitRenderAllowed(){
    try {
      return typeof window !== 'undefined'
        && Number(window.__fateAllowActionCommitRenderUntil || 0) > nowMs();
    } catch(e) {
      return false;
    }
  }

  function noteActionRendererEvent(kind, details){
    const presenter = actionPresenter();
    try {
      if(presenter && typeof presenter.noteRendererEvent === 'function') {
        presenter.noteRendererEvent(kind, Object.assign({source:'FateMatchRendererAdapter'}, details || {}));
      }
    } catch(e) {}
  }

  function forbiddenActionDirtyMask(mask){
    return (Number(mask) || 0) & (DIRTY_LAYOUT | DIRTY_BACKGROUND | DIRTY_BOARD_CARDS | DIRTY_HAND | DIRTY_OPP_HAND | DIRTY_PILES | DIRTY_MOTION);
  }

  function layoutStructureKey(layout){
    if(!layout) return '';
    const parts = [];
    const vp = layout.viewport || {};
    parts.push('vp', Math.round(Number(vp.w) || 0), Math.round(Number(vp.h) || 0), Math.round((Number(vp.renderScale) || 1) * 100));
    const zones = Array.isArray(layout.zones) ? layout.zones : [];
    zones.forEach(function(zone){
      const rows = Array.isArray(zone.rows) ? zone.rows : [];
      parts.push('z', zone.z, 'rows', rows.length);
      rows.forEach(function(row){
        const cells = Array.isArray(row.cells) ? row.cells : [];
        parts.push('r', row.r, 'owner', row.owner, 'full', row.fullExtraRow ? 1 : 0, 'cells', cells.length);
      });
    });
    return parts.join('|');
  }

  function getCardIid(card){
    return card && card.iid != null ? String(card.iid) : '';
  }

  function boardCardIidCounts(entries){
    const counts = new Map();
    const list = Array.isArray(entries) ? entries : [];
    list.forEach(function(entry){
      const iid = getCardIid(entry && entry.card);
      if(!iid) return;
      counts.set(iid, (counts.get(iid) || 0) + 1);
    });
    return counts;
  }

  function clearBoardMotionStateForIid(iid){
    const key = String(iid == null ? '' : iid);
    if(!key) return;
    lastCardRectByIid.delete(key);
    lastBoardSlotByIid.delete(key);
    pendingPlacementRectByIid.delete(key);
    suppressedInitialPlacementUntilByIid.delete(key);
    vfxHiddenBoardCardUntilByIid.delete(key);
    const timeline = getTimeline();
    if(timeline && typeof timeline.clearForCardKind === 'function') timeline.clearForCardKind(key, 'card-move');
    else if(timeline && typeof timeline.clearForCard === 'function') timeline.clearForCard(key, 'card-move');
    try {
      if(window.FateVfxEventBridge && typeof window.FateVfxEventBridge.cancelForCard === 'function') {
        window.FateVfxEventBridge.cancelForCard(key);
      }
      if(window.FateVfxDirector && typeof window.FateVfxDirector.cancelForCard === 'function') {
        window.FateVfxDirector.cancelForCard(key);
      }
    } catch(e) {}
  }

  function refreshBoardMotionIdentityQuarantine(iidCounts){
    const next = new Set();
    if(iidCounts && typeof iidCounts.forEach === 'function'){
      iidCounts.forEach(function(count, iid){
        if(Number(count) > 1){
          next.add(String(iid));
          clearBoardMotionStateForIid(iid);
        }
      });
    }
    quarantinedBoardMotionIids.forEach(function(iid){
      if(!next.has(iid)) clearBoardMotionStateForIid(iid);
    });
    quarantinedBoardMotionIids = next;
  }

  function canTrackBoardMotionIid(iid, iidCounts){
    const key = String(iid == null ? '' : iid);
    if(!key) return false;
    if(quarantinedBoardMotionIids.has(key)) return false;
    if(!iidCounts || typeof iidCounts.get !== 'function') return true;
    return Number(iidCounts.get(key) || 0) === 1;
  }

  function getCardFateValue(card, visual){
    const held=window.donJulioHeldFate?.(card?.iid);
    if(held!=null)return String(held);
    if(visual && visual.displayFate != null) return String(visual.displayFate);
    if(card && card.currentFate != null) return String(card.currentFate);
    if(card && card.fate != null) return String(card.fate);
    return '';
  }

  // Recheck this at release time: the signature starts after consolidation.
  function postConsolidationAnimationUntil(){
    if(typeof G === 'undefined' || !G) return 0;
    return Math.max(Number(G._coordinatorSignatureUntil) || 0,
      Number(G._postConsolidationFateFeedbackUntil) || 0,
      Number(G._effectActivationPresentationLockUntil) || 0);
  }

  function coordinatorCinematicDelayUntil(){
    if(window.FATE_SKIP_CONSOLIDATION_CINEMATICS)return Date.now()+140;
    let totalMs = 3260;
    try {
      if(typeof window.getConsolidationCinematicTotalMs === 'function') {
        totalMs = Math.max(totalMs, Number(window.getConsolidationCinematicTotalMs()) || 0);
      }
    } catch(e) {}
    const gameLockUntil = typeof G !== 'undefined' && G ? Number(G._cinematicUiLockUntil) || 0 : 0;
    return Math.max(Date.now() + totalMs + 140, gameLockUntil + 100);
  }

  function scheduleBh07OverclockPresentation(placedCard, sourceIids, targetIids, until){
    const placedIid = getCardIid(placedCard);
    if(!placedIid || !sourceIids.length || !targetIids.length) return;
    const previous = pendingBh07OverclockByPlacedIid.get(placedIid);
    if(previous && previous.timer) clearTimeout(previous.timer);
    const record = {
      sourceIids:Array.from(new Set(sourceIids.map(String))),
      targetIids:Array.from(new Set(targetIids.map(String))),
      until:Number(until) || Date.now(),
      timer:null
    };
    const revealBh07Overclock = function(){
      const pending = pendingBh07OverclockByPlacedIid.get(placedIid);
      if(!pending || pending !== record) return;
      const extendedUntil = placementFateRevealUntil(placedCard, pending.until);
      if(extendedUntil > pending.until) {
        pending.until = extendedUntil;
        const placementPending = deferredPlacementFatePulseByIid.get(placedIid);
        if(placementPending && Number(placementPending.until) < extendedUntil) {
          placementPending.until = extendedUntil;
          schedulePlacementFateReveal(placedCard, placementPending);
        }
        pending.targetIids.forEach(function(targetIid){
          coordinatorAuraFateDelayUntilByIid.set(targetIid, Math.max(Number(coordinatorAuraFateDelayUntilByIid.get(targetIid)) || 0, extendedUntil));
          const fatePending = deferredCoordinatorFatePulseByIid.get(targetIid);
          if(fatePending && Number(fatePending.until) < extendedUntil) {
            deferCoordinatorFatePulse(targetIid, fatePending.fromValue, fatePending.toValue, fatePending.delta, extendedUntil);
          }
        });
        pending.timer = setTimeout(revealBh07Overclock, Math.max(0, extendedUntil - Date.now()));
        return;
      }
      pendingBh07OverclockByPlacedIid.delete(placedIid);
      try {
        if(typeof window.flashBh07OverclockTargets === 'function') {
          window.flashBh07OverclockTargets(pending.sourceIids, pending.targetIids, 'bh07-overclock-placement:' + placedIid);
        }
      } catch(e) {}
      scheduleRender('bh07-overclock-after-consolidation');
    };
    record.timer = setTimeout(revealBh07Overclock, Math.max(0, record.until - Date.now()));
    pendingBh07OverclockByPlacedIid.set(placedIid, record);
  }

  function prepareCoordinatorAuraFateDelays(entries){
    const currentBoardCardIids = new Set();
    (entries || []).forEach(function(entry){
      const iid = getCardIid(entry && entry.card);
      if(iid) currentBoardCardIids.add(iid);
    });
    const hadPreviousBoard = lastBoardCardIids.size > 0;
    const previousBoardCardIids = lastBoardCardIids;
    lastBoardCardIids = currentBoardCardIids;
    fateOdometersByIid.forEach(function(_state, iid){
      if(!currentBoardCardIids.has(iid)) fateOdometersByIid.delete(iid);
    });
    Array.from(lastSupporterAuraPresentationByIid.keys()).forEach(function(iid){
      if(!currentBoardCardIids.has(iid)) lastSupporterAuraPresentationByIid.delete(iid);
    });
    if(!hadPreviousBoard) return;
    const coordinatorIds = new Set(['01','10','11','15','19','23','57']);
    (entries || []).forEach(function(entry){
      const source = entry && entry.card;
      const sourceIid = getCardIid(source);
      if(!source || !sourceIid || previousBoardCardIids.has(sourceIid)) return;
      if(coordinatorIds.has(String(source.id || '')) && typeof window.getCoordinatorPlacementFlashTargets === 'function') {
        const until = coordinatorCinematicDelayUntil();
        const targets = window.getCoordinatorPlacementFlashTargets(source, Number(entry.z), Number(entry.r), Number(entry.c)) || [];
        targets.forEach(function(target){
          const targetIid = getCardIid(target);
          if(!targetIid) return;
          coordinatorAuraFateDelayUntilByIid.set(targetIid, Math.max(Number(coordinatorAuraFateDelayUntilByIid.get(targetIid)) || 0, until));
          const soundMode = 'overlay';
          if(soundMode === 'generic' || !coordinatorAuraFateSoundModeByIid.has(targetIid)){
            coordinatorAuraFateSoundModeByIid.set(targetIid, soundMode);
          }
        });
      }
      if(String(source.type || '') !== 'Dauntless' || source.faceDown || typeof window.getBh07OverclockSourcesForPlacedDauntless !== 'function') return;
      const overclockSources = window.getBh07OverclockSourcesForPlacedDauntless(source, Number(entry.z), Number(entry.r), Number(entry.c)) || [];
      if(!overclockSources.length || typeof window.getBh07OverclockTargets !== 'function') return;
      const overclockUntil = Math.max(coordinatorCinematicDelayUntil(), placementFateRevealUntil(source, 0));
      const sourceIids = [];
      const targetIids = [];
      overclockSources.forEach(function(sourceEntry){
        const overclockSourceIid = getCardIid(sourceEntry && sourceEntry.card);
        if(overclockSourceIid) sourceIids.push(overclockSourceIid);
        const targets = window.getBh07OverclockTargets(sourceEntry) || [];
        targets.forEach(function(target){
          const targetIid = getCardIid(target);
          if(!targetIid) return;
          targetIids.push(targetIid);
          coordinatorAuraFateDelayUntilByIid.set(targetIid, Math.max(Number(coordinatorAuraFateDelayUntilByIid.get(targetIid)) || 0, overclockUntil));
          coordinatorAuraFateSoundModeByIid.set(targetIid, 'overlay');
        });
      });
      scheduleBh07OverclockPresentation(source, sourceIids, targetIids, overclockUntil);
    });
  }

  function deferCoordinatorFatePulse(iid, fromValue, toValue, delta, until){
    const key = String(iid || '');
    if(!key || !Number.isFinite(Number(delta)) || Number(delta) === 0) return false;
    const previous = deferredCoordinatorFatePulseByIid.get(key);
    if(previous && previous.timer) clearTimeout(previous.timer);
    const record = {
      fromValue:previous ? previous.fromValue : fromValue,
      toValue,
      delta:Number(toValue) - Number(previous ? previous.fromValue : fromValue),
      until:Math.max(Number(until) || 0, previous ? Number(previous.until) || 0 : 0),
      soundMode:coordinatorAuraFateSoundModeByIid.get(key) || (previous && previous.soundMode) || 'generic',
      timer:null
    };
    const waitMs = Math.max(0, record.until - Date.now());
    record.timer = setTimeout(function finishCoordinatorFatePulse(){
      const pending = deferredCoordinatorFatePulseByIid.get(key);
      if(!pending || pending !== record) return;
      const animationUntil = postConsolidationAnimationUntil();
      if(animationUntil > Date.now()) {
        pending.until = Math.max(pending.until, animationUntil + 24);
        pending.timer = setTimeout(finishCoordinatorFatePulse, pending.until - Date.now());
        return;
      }
      deferredCoordinatorFatePulseByIid.delete(key);
      coordinatorAuraFateDelayUntilByIid.delete(key);
      coordinatorAuraFateSoundModeByIid.delete(key);
      const timeline = getTimeline();
      if(!timeline || !Number.isFinite(Number(pending.delta)) || Number(pending.delta) === 0) return;
      if(typeof timeline.clearForCardKind === 'function') timeline.clearForCardKind(key, 'fate-pulse');
      else if(typeof timeline.clearForCard === 'function') timeline.clearForCard(key, 'fate-pulse');
      presentFateDelta({
        iid:key,
        fromValue:pending.fromValue,
        toValue:pending.toValue,
        delta:pending.delta
      });
      if(Number(pending.delta) < 0 || (pending.soundMode !== 'kvetka' && pending.soundMode !== 'overlay')){
        try {
          if(typeof window.playSfx === 'function'){
            window.playSfx(Number(pending.delta) > 0 ? 'fateGain' : 'fateLose');
          }
        } catch(e) {}
      }
      scheduleRender('coordinator-fate-after-cinematic');
    }, waitMs);
    deferredCoordinatorFatePulseByIid.set(key, record);
    return true;
  }

  function placementFateRevealUntil(card, existingUntil, settleOnly){
    const now = Date.now();
    const meta = card && card._placementFateReveal;
    const mode = String(meta && meta.mode || 'set');
    const isFaceDown = !!(card && card.faceDown);
    const gameLockUntil = typeof G !== 'undefined' && G ? Number(G._cinematicUiLockUntil) || 0 : 0;
    const actionLockUntil = typeof G !== 'undefined' && G ? Number(G._actionPresentationLockUntil) || 0 : 0;
    let until = Math.max(0, Number(existingUntil) || 0);
    if(!until) {
      let settleMs = 340;
      if(String(card && card.id || '') === '76' && typeof G !== 'undefined' && G && !G._onlineRoomCode && !G._phase7CurrentMultiplayer) settleMs = 100;
      if(mode === 'consolidation' && !isFaceDown) {
        let cinematicMs = 3260;
        try {
          if(typeof window.getConsolidationCinematicTotalMs === 'function') {
            cinematicMs = Math.max(cinematicMs, Number(window.getConsolidationCinematicTotalMs()) || 0);
          }
        } catch(e) {}
        settleMs = window.FATE_SKIP_CONSOLIDATION_CINEMATICS ? 260 : cinematicMs + 260;
      }
      const createdAt = Math.max(0, Number(meta && meta.createdAt) || now);
      until = createdAt + settleMs;
      if(until <= now) until = now + 180;
    }
    if(settleOnly) return until;
    const animationUntil = postConsolidationAnimationUntil();
    if(animationUntil > now) until = Math.max(until, animationUntil + 24);
    if(gameLockUntil > now) until = Math.max(until, gameLockUntil + 100);
    if(actionLockUntil > now) until = Math.max(until, actionLockUntil + 100);
    return until;
  }

  function clearLivePlacementFateReveal(iid){
    const key = String(iid || '');
    if(!key || typeof G === 'undefined' || !G || !Array.isArray(G.board)) return;
    G.board.forEach(function(zone){
      (zone || []).forEach(function(row){
        (row || []).forEach(function(card){
          if(card && String(card.iid || '') === key) {
            try { delete card._placementFateReveal; } catch(e) {}
          }
        });
      });
    });
  }

  function schedulePlacementFateReveal(card, record){
    if(!record) return;
    if(record.timer) clearTimeout(record.timer);
    record.timer = setTimeout(function finishPlacementFateReveal(){
      const pending = deferredPlacementFatePulseByIid.get(record.iid);
      if(!pending || pending !== record) return;
      // Reservation deadlines can shrink when a cinematic finishes early.
      // Recompute from the physical placement floor, not yesterday's lock.
      const batchUntil = Number(pendingBh07OverclockByPlacedIid.get(record.iid)?.until) || 0;
      const extendedUntil = Math.max(placementFateRevealUntil(card, pending.settleUntil), batchUntil);
      pending.until = extendedUntil;
      if(extendedUntil > Date.now()) {
        schedulePlacementFateReveal(card, pending);
        return;
      }
      deferredPlacementFatePulseByIid.delete(record.iid);
      completedPlacementFateRevealAtByIid.set(record.iid, Number(record.createdAt) || Date.now());
      try { delete card._placementFateReveal; } catch(e) {}
      clearLivePlacementFateReveal(record.iid);
      const delta = Number(pending.toValue) - Number(pending.fromValue);
      let incomingCoordinatorFeedback = {flashed:false, hasNonKvetka:false, kvetkaGainAmount:0};
      if(pending.majaBoost && delta > 0 && typeof window.flashCardEffect === 'function') {
        const live = typeof window.findBoardCardByIid === 'function' ? window.findBoardCardByIid(record.iid) : null;
        window.flashCardEffect(live || card, 'maja_tank', {label:'Oblique Order', soundKey:'maja-placement:' + record.iid + ':' + record.createdAt});
      }
      try {
        if(Number.isFinite(delta) && delta !== 0 && typeof window.flashIncomingCoordinatorEffects === 'function') {
          incomingCoordinatorFeedback = window.flashIncomingCoordinatorEffects(record.iid, {
            createdAt:record.createdAt,
            fromValue:pending.fromValue,
            toValue:pending.toValue
          }) || incomingCoordinatorFeedback;
        }
      } catch(e) {}
      const timeline = getTimeline();
      if(timeline && Number.isFinite(delta) && delta !== 0) {
        if(typeof timeline.clearForCardKind === 'function') timeline.clearForCardKind(record.iid, 'fate-pulse');
        else if(typeof timeline.clearForCard === 'function') timeline.clearForCard(record.iid, 'fate-pulse');
        presentFateDelta({
          iid:record.iid,
          fromValue:pending.fromValue,
          toValue:pending.toValue,
          delta,
          synchronizeResultFeedback:true,
          _fatePresentationReady:true
        });
      }
      const kvetkaGainAmount = Math.max(0, Number(pending.kvetkaGainAmount) || 0)
        + Math.max(0, Number(incomingCoordinatorFeedback.kvetkaGainAmount) || 0);
      const genericSoundRequested = !!pending.genericSoundRequested || !!incomingCoordinatorFeedback.hasNonKvetka;
      const forceFateGainSound = !!pending.forceFateGainSound && delta > 0;
      const kvetkaOnlyGain = delta > 0
        && !genericSoundRequested
        && !forceFateGainSound
        && kvetkaGainAmount > 0
        && delta === kvetkaGainAmount;
      if(Number.isFinite(delta) && delta !== 0 && !kvetkaOnlyGain
        && !(delta > 0 && incomingCoordinatorFeedback.flashed)) {
        try {
          const soundType = delta > 0 ? 'fateGain' : 'fateLose';
          const soundKey = forceFateGainSound
            ? 'alpine-infantry-fate:' + record.iid + ':' + String(pending.toValue)
            : 'placement-fate:' + record.iid + ':' + record.createdAt + ':' + soundType;
          if(typeof window.playFateSfxOnce === 'function') window.playFateSfxOnce(soundType, soundKey, 700);
          else if(typeof window.playSfx === 'function') window.playSfx(soundType);
        } catch(e) {}
      }
      scheduleRender('placement-fate-after-settle');
    }, Math.min(80, Math.max(0, Number(record.until || 0) - Date.now())));
  }

  function deferPlacementFateReveal(card, fateValue){
    const iid = getCardIid(card);
    const meta = card && card._placementFateReveal;
    const pendingBh07Batch = iid ? pendingBh07OverclockByPlacedIid.get(iid) : null;
    const bh07BatchUntil = Math.max(0, Number(pendingBh07Batch && pendingBh07Batch.until) || 0);
    const createdAt = Math.max(0, Number(meta && meta.createdAt) || 0);
    const completedAt = iid ? Math.max(0, Number(completedPlacementFateRevealAtByIid.get(iid)) || 0) : 0;
    if(!iid || !meta || (completedAt && (!createdAt || completedAt >= createdAt))) return false;
    let record = deferredPlacementFatePulseByIid.get(iid);
    if(!record) {
      record = {
        iid,
        createdAt:createdAt || Date.now(),
        fromValue:String(meta.fromValue == null ? fateValue : meta.fromValue),
        toValue:String(fateValue),
        genericSoundRequested:!!meta.genericSoundRequested,
        forceFateGainSound:!!meta.forceFateGainSound,
        majaBoost:!!meta.majaBoost,
        kvetkaGainAmount:Math.max(0, Number(meta.kvetkaGainAmount) || 0),
        settleUntil:placementFateRevealUntil(card, 0, true),
        until:Math.max(placementFateRevealUntil(card, 0), bh07BatchUntil),
        timer:null
      };
      deferredPlacementFatePulseByIid.set(iid, record);
    } else {
      record.toValue = String(fateValue);
      record.genericSoundRequested = record.genericSoundRequested || !!meta.genericSoundRequested;
      record.forceFateGainSound = record.forceFateGainSound || !!meta.forceFateGainSound;
      record.kvetkaGainAmount = Math.max(record.kvetkaGainAmount || 0, Number(meta.kvetkaGainAmount) || 0);
      record.until = Math.max(placementFateRevealUntil(card, record.settleUntil), bh07BatchUntil);
    }
    schedulePlacementFateReveal(card, record);
    return Date.now() < Number(record.until || 0);
  }

  function observeCardForAnimations(card, visual, cardRect){
    const timeline = getTimeline();
    const iid = getCardIid(card);
    if(!timeline || !iid) return;
    const fateValue = getCardFateValue(card, visual);
    const prev = lastCardFateByIid.get(iid);
    const flowerBlessed = !!(card && card.flags && card.flags.flowerKingBlessed);
    const flowerWasBlessed = lastFlowerBlessedByIid.get(iid);
    const flowerPickerOpen = typeof document !== 'undefined'
      && !!document.querySelector('#modal.on .board-target-picker');
    let supporterAuraState = null;
    try {
      if(typeof window.getSupporterAuraPresentationState === 'function') {
        const position = typeof getBoardCardPosition === 'function' ? getBoardCardPosition(card) : null;
        if(position) supporterAuraState = window.getSupporterAuraPresentationState(card, Number(position.z), Number(position.r), Number(position.c));
      }
    } catch(_err) {}
    const previousSupporterAuraState = lastSupporterAuraPresentationByIid.get(iid);
    if(supporterAuraState) lastSupporterAuraPresentationByIid.set(iid, supporterAuraState);
    const synchronizedFlowerReveal = flowerBlessed && flowerWasBlessed === false && !flowerPickerOpen;
    const playObservedFateChange = delta=>{
      if(!Number.isFinite(Number(delta)) || Number(delta) <= 0) return;
      if(!synchronizedFlowerReveal){
        // Continuous bonuses (including Rozsi Youth's character count) change
        // effective Fate without passing through modifyFate. Announce those
        // observed gains in both local and authoritative snapshots. Losses are
        // already represented visually and must not be mistaken for gain cues.
        // Render snapshots omit transient sound/overlay markers; consult the live card.
        const live = (typeof window.findBoardCardByIid === 'function' && window.findBoardCardByIid(iid)) || card;
        const marker = live && live._effectFateVisualDelta;
        const pending = live && live._pendingFateOverlaySync;
        if(pending && Number(pending.after) - Number(pending.before) === Number(delta)) return;
        if(marker && Number(marker.before) === Number(prev)
          && Number(marker.after) === Number(fateValue)
          && Date.now() - Number(marker.at || 0) <= 3500) return;
        if(typeof window.playResolvedFateChangeSfx === 'function') {
          window.playResolvedFateChangeSfx(card, prev, fateValue, card.owner);
        } else if(typeof window.playSfx === 'function') window.playSfx('fateGain');
        return;
      }
      try{
        const soundKey = 'louis-finalized-fate-gain:' + iid + ':' + String(fateValue);
        if(typeof window.playFateSfxOnce === 'function') window.playFateSfxOnce('fateGain', soundKey, 700);
        else if(typeof window.playSfx === 'function') window.playSfx('fateGain');
      }catch(_){ }
    };
    lastFlowerBlessedByIid.set(iid, flowerBlessed);
    const coordinatorDelayUntil = Number(coordinatorAuraFateDelayUntilByIid.get(iid)) || 0;
    if(deferPlacementFateReveal(card, fateValue)) {
      lastCardFateByIid.set(iid, fateValue);
      return;
    }
    if(prev != null && previousSupporterAuraState && supporterAuraState && Number(prev) !== Number(fateValue) && typeof window.queueSynchronizedSupporterAuraChange === 'function') {
      const changes = [];
      if(Number(previousSupporterAuraState.czechoslovak || 0) !== Number(supporterAuraState.czechoslovak || 0)) changes.push({kind:'czechoslovak_maroon_knights',label:'Heraldry of the Lion'});
      if(Number(previousSupporterAuraState.zimbabwean || 0) !== Number(supporterAuraState.zimbabwean || 0)) changes.push({kind:'zimbabwean_honor_guard',label:'Africa, United'});
      if(changes.length && window.queueSynchronizedSupporterAuraChange(card,{iid:iid,fromValue:Number(prev),toValue:Number(fateValue),changes:changes})) {
        lastCardFateByIid.set(iid, fateValue);
        return;
      }
    }
    if(prev == null && coordinatorDelayUntil > Date.now()){
      const storedFate = Number(card && (card.currentFate ?? card.fate));
      const displayedFate = Number(fateValue);
      const coordinatorDelta = Number.isFinite(storedFate) && Number.isFinite(displayedFate) ? displayedFate - storedFate : 0;
      if(coordinatorDelta !== 0) deferCoordinatorFatePulse(iid, storedFate, fateValue, coordinatorDelta, coordinatorDelayUntil);
    }
    if(card && card._suppressNextFatePulse && prev != null && prev !== fateValue) {
      delete card._suppressNextFatePulse;
      if(typeof timeline.clearForCardKind === 'function') timeline.clearForCardKind(iid, 'fate-pulse');
      else if(typeof timeline.clearForCard === 'function') timeline.clearForCard(iid, 'fate-pulse');
      lastCardFateByIid.set(iid, fateValue);
      return;
    }
    if(prev != null && prev !== fateValue && coordinatorDelayUntil > Date.now()){
      const prevNum = Number(prev);
      const nextNum = Number(fateValue);
      const coordinatorDelta = Number.isFinite(prevNum) && Number.isFinite(nextNum) ? nextNum - prevNum : 0;
      if(coordinatorDelta !== 0){
        deferCoordinatorFatePulse(iid, prev, fateValue, coordinatorDelta, coordinatorDelayUntil);
        lastCardFateByIid.set(iid, fateValue);
        return;
      }
    }
    if(animationsOff()){
      if(prev != null && prev !== fateValue){
        const prevNum = Number(prev);
        const nextNum = Number(fateValue);
        const delta = Number.isFinite(prevNum) && Number.isFinite(nextNum) ? nextNum - prevNum : 0;
        if(delta){
          if(typeof timeline.clearForCardKind === 'function') timeline.clearForCardKind(iid, 'fate-pulse');
          else if(typeof timeline.clearForCard === 'function') timeline.clearForCard(iid, 'fate-pulse');
          presentFateDelta({
            iid,
            fromValue:prev,
            toValue:fateValue,
            delta,
            numbersOnly:true
          });
          playObservedFateChange(delta);
          lastCardFateByIid.set(iid, fateValue);
          return;
        }
        if(window.FateVfxEventBridge && typeof window.FateVfxEventBridge.cancelForCard === 'function') {
          window.FateVfxEventBridge.cancelForCard(iid);
        }
      }
      if(typeof timeline.clearForCardKind === 'function') timeline.clearForCardKind(iid, 'fate-pulse');
      else if(typeof timeline.clearForCard === 'function') timeline.clearForCard(iid, 'fate-pulse');
      lastCardFateByIid.set(iid, fateValue);
      return;
    }
    if(prev != null && prev !== fateValue){
      const prevNum = Number(prev);
      const nextNum = Number(fateValue);
      const delta = Number.isFinite(prevNum) && Number.isFinite(nextNum) ? nextNum - prevNum : 0;
      if(delta){
        if(typeof timeline.clearForCardKind === 'function') timeline.clearForCardKind(iid, 'fate-pulse');
        else timeline.clearForCard(iid, 'fate-pulse');
        presentFateDelta({
          iid,
          rect:cardRect,
          fromValue:prev,
          toValue:fateValue,
          delta,
          // Louis's permanent flower and its +6 number are one result. Bypass
          // an older cinematic feedback lock only after the picker is closed,
          // so both become visible in the same first paint frame.
          _fatePresentationReady:synchronizedFlowerReveal
        });
        playObservedFateChange(delta);
      }
    }
    lastCardFateByIid.set(iid, fateValue);
  }

  function getTributeState(entry){
    try {
      if(typeof G === 'undefined' || !G || !G._consolidating || !entry) return '';
      if(typeof isLocalConsolidationActive === 'function' && !isLocalConsolidationActive()) return '';
      const con = G._consolidating;
      const viewer = typeof getPerspectivePlayerIndex === 'function'
        ? Number(getPerspectivePlayerIndex())
        : (G && Number.isInteger(G.viewerPlayerIndex) ? Number(G.viewerPlayerIndex) : Number(G.currentPlayer || 0));
      if(entry.card && Number(entry.card.owner) !== viewer) return '';
      const all = Array.isArray(con.allPossible) ? con.allPossible : [];
      const entryZ = Number(entry.z);
      const entryR = Number(entry.r);
      const entryC = Number(entry.c);
      const entryIid = getCardIid(entry.card);
      const entryId = entry && entry.card && entry.card.id != null ? String(entry.card.id) : '';
      const idx = all.findIndex(function(s){
        const card = s && s.card;
        const sameCoords = s && Number(s.z) === entryZ && Number(s.r) === entryR && Number(s.c) === entryC;
        const sameIid = entryIid && card && card.iid != null && String(card.iid) === entryIid;
        const sameIdAtCoords = sameCoords && entryId && card && card.id != null && String(card.id) === entryId;
        return sameIid || sameIdAtCoords || sameCoords;
      });
      if(idx < 0) return '';
      const chosen = Array.isArray(con.chosenIdxs) && con.chosenIdxs.indexOf(idx) >= 0;
      const running = Array.isArray(con.chosenIdxs)
        ? con.chosenIdxs.reduce(function(sum, i){
          const possible = all[i];
          return sum + (possible ? Math.max(0, Number(possible.reinforcement) || 0) : 0);
        }, 0)
        : 0;
      const requiredCost = typeof window !== 'undefined' && typeof window.getSelectedConsolidationRequiredCost === 'function'
        ? window.getSelectedConsolidationRequiredCost(con)
        : Number(con.cost || 0);
      const requirementsMet = con.phase === 'select_placement'
        || (con._phase7Authoritative === true
          ? con._phase7VisualReady === true
          : (running >= requiredCost && con.phase === 'select_tributes'));
      if(chosen && con.phase === 'select_placement') return 'placement';
      if(chosen && requirementsMet) return 'ready';
      if(chosen) return 'selected';
      return '';
    } catch(e) {
      return '';
    }
  }

  function alpineConsolidationTone(opponent, state){
    // Blue/red is the Snow on the Carpathians "ready to place" signal.
    // A merely selected tribute keeps the ordinary gold selection cue.
    if(state !== 'ready' && state !== 'placement') return null;
    const active = typeof isLandscapeActive === 'function'
      ? isLandscapeActive('igb15')
      : !!(typeof G !== 'undefined' && G && String(G.landscapeId || '') === 'igb15');
    if(!active) return null;
    return opponent
      ? {line:'rgba(255,96,108,.98)', glow:'rgba(255,58,72,.28)'}
      : {line:'rgba(83,176,255,.98)', glow:'rgba(47,140,255,.28)'};
  }

  function drawTributeCue(ctx, r, state, opponent){
    if(!state) return;
    const selected = state === 'selected';
    const placement = state === 'placement';
    const ready = state === 'ready';
    if(!selected && !placement && !ready) return;
    const tone = alpineConsolidationTone(opponent, state);
    const color = tone ? tone.line : (ready ? 'rgba(146,230,255,.96)' : selected ? 'rgba(255,244,132,.96)' : placement ? 'rgba(255,225,92,.92)' : 'rgba(255,220,72,.86)');
    const radius = Math.max(5, Math.min(10, r.w * .06));
    const inset = 2.4;
    ctx.save();
    if(tone) {
      ctx.shadowColor = tone.glow;
      ctx.shadowBlur = Math.max(3, r.w * .038);
    }
    roundedPath(ctx, r.x + inset, r.y + inset, Math.max(1, r.w - inset * 2), Math.max(1, r.h - inset * 2), radius);
    ctx.lineWidth = 1.25;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.restore();
  }

  function drawConsolidationCardOverlay(ctx, r, state, opponent){
    if(!ctx || !r || !state) return;
    const selected = state === 'selected';
    const ready = state === 'ready';
    const placement = state === 'placement';
    if(!selected && !ready && !placement) return;
    const tone = alpineConsolidationTone(opponent, state);
    const color = tone ? tone.line : (selected
      ? 'rgba(255,244,132,.98)'
      : ready
        ? 'rgba(146,230,255,.96)'
        : 'rgba(255,225,92,.94)');
    const glow = tone ? tone.glow : (selected
      ? 'rgba(255,215,64,.26)'
      : ready
        ? 'rgba(90,205,255,.22)'
        : 'rgba(255,205,55,.18)');
    const inset = Math.max(2, Math.min(4, r.w * .025));
    const radius = Math.max(6, Math.min(11, r.w * .07));
    ctx.save();
    ctx.shadowColor = glow;
    ctx.shadowBlur = Math.max(3, r.w * .035);
    ctx.lineJoin = 'round';
    roundedPath(ctx, r.x + inset, r.y + inset, Math.max(1, r.w - inset * 2), Math.max(1, r.h - inset * 2), radius);
    ctx.lineWidth = 1.25;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.restore();
  }

  function scheduleNonFateTimelineFrame(){
    const timeline = getTimeline();
    if(!timeline || typeof timeline.hasActiveAnimations !== 'function') return;
    if(timeline.hasActiveAnimations('card-move')) scheduleRender('animation');
  }

  function drawBlockOverlay(ctx, r, block){
    if(!block) return;
    if(block.type === 'blackRoseBomb'){
      // Match Anne's approved outline grenade, never Zoe's lock treatment.
      ctx.save();
      const size=Math.min(r.w,r.h)*.68;
      ctx.translate(r.x+(r.w-size)/2,r.y+(r.h-size)/2);
      ctx.scale(size/64,size/64);
      ctx.strokeStyle='#f0d9b0';ctx.lineWidth=4;ctx.lineCap='round';ctx.lineJoin='round';
      ctx.shadowColor='rgba(219,150,70,.65)';ctx.shadowBlur=8;
      ctx.beginPath();ctx.arc(29,39,18,0,Math.PI*2);ctx.stroke();
      ctx.stroke(new Path2D('M26 21v-6h8v7 M30 15C30 7 43 12 43 5'));
      ctx.lineWidth=3;ctx.stroke(new Path2D('M46 7l5-2 M48 13l5 2 M39 5l-2-3'));
      ctx.globalAlpha=.45;ctx.stroke(new Path2D('M18 36c0-5 4-9 8-10'));
      ctx.restore();return;
    }
    const type = block.type === 'carolyn' ? 'carolyn' : (block.type === 'jaime' ? 'jaime' : 'zoe');
    const isCarolyn = type === 'carolyn';
    const isJaime = type === 'jaime';
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    ctx.save();
    roundedPath(ctx, r.x + 1, r.y + 1, Math.max(0, r.w - 2), Math.max(0, r.h - 2), 5);
    ctx.fillStyle = isCarolyn ? 'rgba(88,12,18,.34)' : (isJaime ? 'rgba(235,143,204,.22)' : 'rgba(70,42,120,.22)');
    ctx.fill();
    ctx.lineWidth = isCarolyn ? 1.8 : 1.45;
    ctx.strokeStyle = isCarolyn ? 'rgba(255,86,92,.72)' : (isJaime ? 'rgba(255,190,231,.78)' : 'rgba(190,150,255,.66)');
    ctx.stroke();
    if(isCarolyn){
      const size = Math.max(30, Math.min(44, Math.min(r.w, r.h) * .32));
      const bodyW = size * .66;
      const bodyH = size * .48;
      const bodyX = cx - bodyW / 2;
      const bodyY = cy - bodyH * .24;
      const shackleW = bodyW * .58;
      const shackleH = size * .42;
      const shackleY = bodyY - shackleH * .72;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx - shackleW / 2, bodyY + bodyH * .10);
      ctx.lineTo(cx - shackleW / 2, shackleY + shackleH * .56);
      ctx.quadraticCurveTo(cx - shackleW / 2, shackleY, cx, shackleY);
      ctx.quadraticCurveTo(cx + shackleW / 2, shackleY, cx + shackleW / 2, shackleY + shackleH * .56);
      ctx.lineTo(cx + shackleW / 2, bodyY + bodyH * .10);
      ctx.lineWidth = Math.max(2.6, size * .075);
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(250,252,255,.96)';
      ctx.stroke();
      roundedPath(ctx, bodyX, bodyY, bodyW, bodyH, Math.max(3, size * .10));
      ctx.fillStyle = 'rgba(245,248,252,.96)';
      ctx.fill();
      ctx.lineWidth = Math.max(1.4, size * .042);
      ctx.strokeStyle = 'rgba(198,206,216,.86)';
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, bodyY + bodyH * .48, Math.max(2.2, size * .055), 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(36,26,24,.90)';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx, bodyY + bodyH * .52);
      ctx.lineTo(cx, bodyY + bodyH * .74);
      ctx.lineWidth = Math.max(1.4, size * .034);
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(36,26,24,.90)';
      ctx.stroke();
      ctx.restore();
    } else if(isJaime){
      const size=Math.max(12,Math.min(24,Math.min(r.w,r.h)*.24));
      ctx.strokeStyle='rgba(246,209,239,.96)';ctx.lineWidth=Math.max(1.8,size*.11);ctx.lineJoin='round';ctx.shadowColor='rgba(238,169,220,.9)';ctx.shadowBlur=10;
      ctx.beginPath();ctx.moveTo(cx-size*.22,cy-size*.62);ctx.lineTo(cx+size*.22,cy-size*.62);ctx.lineTo(cx+size*.22,cy-size*.22);ctx.lineTo(cx+size*.62,cy-size*.22);ctx.lineTo(cx+size*.62,cy+size*.22);ctx.lineTo(cx+size*.22,cy+size*.22);ctx.lineTo(cx+size*.22,cy+size*.62);ctx.lineTo(cx-size*.22,cy+size*.62);ctx.lineTo(cx-size*.22,cy+size*.22);ctx.lineTo(cx-size*.62,cy+size*.22);ctx.lineTo(cx-size*.62,cy-size*.22);ctx.lineTo(cx-size*.22,cy-size*.22);ctx.closePath();ctx.stroke();
    } else {
      const iconR = Math.max(9, Math.min(16, Math.min(r.w, r.h) * .13));
      ctx.beginPath();
      ctx.arc(cx, cy, iconR, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(112,72,184,.95)';
      ctx.fill();
      ctx.lineWidth = Math.max(1.2, iconR * .12);
      ctx.strokeStyle = 'rgba(220,202,255,.78)';
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - iconR * .54, cy);
      ctx.lineTo(cx + iconR * .54, cy);
      ctx.lineWidth = Math.max(2, iconR * .24);
      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgba(255,255,255,.96)';
      ctx.stroke();
    }
    ctx.restore();
  }

  function getBoardCell(z, r, c){
    try {
      return G && G.board && G.board[z] && G.board[z][r] ? G.board[z][r][c] : null;
    } catch(e) {
      return null;
    }
  }

  function cellHasBlock(z, r, c, type){
    const list = G && Array.isArray(G.blockedCells) ? G.blockedCells : [];
    for(let i = 0; i < list.length; i++){
      const b = list[i];
      if(!b || Number(b.z) !== Number(z) || Number(b.r) !== Number(r) || Number(b.c) !== Number(c)) continue;
      if(!type || b.type === type) return true;
    }
    if(type === 'jaime'){
      const statuses=G&&G._phase7Geometry&&Array.isArray(G._phase7Geometry.squareStatuses)?G._phase7Geometry.squareStatuses:[];
      return statuses.some(function(status){return status&&status.type==='MORALE_RECOVERY_SQUARE'&&Number(status.z)===Number(z)&&Number(status.r)===Number(r)&&Number(status.c)===Number(c);});
    }
    return false;
  }

  function isCellBlockedForTarget(z, r, c){
    if(typeof isBlocked === 'function') {
      try { return !!isBlocked(z, r, c); } catch(e) {}
    }
    return cellHasBlock(z, r, c);
  }

  function squareMatchesOption(options, z, r, c){
    return Array.isArray(options) && options.some(function(o){
      return o && Number(o.z) === Number(z) && Number(o.r) === Number(r) && Number(o.c) === Number(c);
    });
  }

  function isOpenSquareTarget(z, r, c){
    return !getBoardCell(z, r, c) && !isCellBlockedForTarget(z, r, c);
  }

  function drawHenrySuppressionSquare(ctx, r){
    if(!ctx || !r) return;
    ctx.save();
    roundedPath(ctx, r.x + 1, r.y + 1, Math.max(0, r.w - 2), Math.max(0, r.h - 2), 5);
    ctx.fillStyle = 'rgba(142,18,28,.34)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255,72,82,.88)';
    ctx.shadowColor = 'rgba(255,42,58,.52)';
    ctx.shadowBlur = Math.max(6, Math.min(15, r.w * .12));
    ctx.stroke();
    ctx.shadowBlur = 0;
    drawStatusBadge(ctx, r, 'suppressed');
    ctx.restore();
  }

  function selectionOptionForCell(mv, z, r, c){
    if(!mv || !Array.isArray(mv.options)) return null;
    if(selectionOptionCacheState !== mv){
      selectionOptionCacheState = mv;
      selectionOptionCache = new Map();
      mv.options.forEach(function(option){
        if(!option) return;
        selectionOptionCache.set(Number(option.z) + ':' + Number(option.r) + ':' + Number(option.c), option);
      });
    }
    return selectionOptionCache ? selectionOptionCache.get(Number(z) + ':' + Number(r) + ':' + Number(c)) || null : null;
  }

  function isSelectionTargetCell(cell){
    if(!cell || typeof G === 'undefined' || !G) return false;
    const z = Number(cell.z);
    const r = Number(cell.r);
    const c = Number(cell.c);
    // Authoritative placement/movement choices live outside the legacy
    // single-player targeting fields. Carry those exact server-issued squares
    // into the production canvas so a legal choice is visibly clickable.
    if(squareMatchesOption(G._phase7DestinationOptions, z, r, c)
      || squareMatchesOption(G._singlePlayerPlacementOptions, z, r, c)) return true;
    if(G.blockingCell){
      const rawBlockZone = typeof window !== 'undefined' ? window._blockZone : null;
      const blockType = G._blockingEffectType === 'jaime' ? 'jaime' : (Number(rawBlockZone) === -1 ? 'carolyn' : 'zoe');
      const blockZ = blockType === 'carolyn' || blockType === 'jaime' ? z : Number(rawBlockZone);
      const owner = Number(G.currentPlayer) || 0;
      if(blockType === 'jaime'){
        if(cellHasBlock(z, r, c)) return false;
        if(typeof isOwnSafeRowSquare === 'function') {
          try { return !!isOwnSafeRowSquare(z, r, c, owner); } catch(e) { return false; }
        }
        return r === (owner === 0 ? 2 : 0);
      }
      if(blockType === 'zoe'){
        if(z !== blockZ || cellHasBlock(z, r, c)) return false;
        if(typeof isZoeBlockTargetAllowed === 'function') {
          try { if(!isZoeBlockTargetAllowed(blockZ, r, c, owner)) return false; } catch(e) {}
        }
        return true;
      }
      if(typeof isOwnSafeRowSquare === 'function') {
        try { if(isOwnSafeRowSquare(blockZ, r, c, owner)) return false; } catch(e) {}
      }
      return !getBoardCell(z, r, c) && !cellHasBlock(z, r, c, 'carolyn');
    }
    if(G._markSelecting){
      const sel = G._markSelecting;
      if(Number(sel.player) !== Number(G.currentPlayer)) return false;
      if(typeof sel.zone === 'number' && z !== Number(sel.zone)) return false;
      const expectedRow = Number.isInteger(sel.row)
        ? sel.row
        : (typeof getMarkSafeSquareChoiceRow === 'function' ? getMarkSafeSquareChoiceRow(z, Number(sel.player)) : (typeof getNextExtraRowIndex === 'function' ? getNextExtraRowIndex(z) : 3));
      return (cell && cell.markSafeChoice === true && !cell.markSafe) || (r === expectedRow && !cell.markSafe);
    }
    const havanoDeploying = G._havanoDeploying || G._onlineHavanoReactionDeploying || null;
    const havanoOptions = havanoDeploying && (havanoDeploying.options || havanoDeploying.deploymentOptions);
    if(havanoDeploying && squareMatchesOption(havanoOptions, z, r, c)){
      return isOpenSquareTarget(z, r, c);
    }
    const optionStates = [G._wolfCreekMoving, G._berkeleyMoving, G._landscapeMoving, G._busserMoving];
    for(let i = 0; i < optionStates.length; i++){
      const mv = optionStates[i];
      if(mv){
        const option = selectionOptionForCell(mv, z, r, c);
        if(option) {
          if(mv === G._wolfCreekMoving) return true;
          return String(option.kind || 'move') === 'swap' ? !!getBoardCell(z, r, c) : isOpenSquareTarget(z, r, c);
        }
      }
    }
    if(G._expMoving && (typeof isLocalPlayerActionTurn !== 'function' || isLocalPlayerActionTurn())) {
      const card = G._expMoving.card || null;
      const owner = card && typeof card.owner === 'number' ? card.owner : G.currentPlayer;
      if(Number(owner) !== Number(G.currentPlayer)) return false;
      if(typeof isContestedOrOwnSafeSquare === 'function') {
        try { if(!isContestedOrOwnSafeSquare(z, r, c, owner)) return false; } catch(e) {}
      }
      return isOpenSquareTarget(z, r, c);
    }
    if(G._bh01Moving) return squareMatchesOption(G._bh01Moving.options, z, r, c) && isOpenSquareTarget(z, r, c);
    if(G._busserMovingCard){
      const mv = G._busserMovingCard;
      const cp = mv && mv.card && typeof mv.card._busserOwner === 'number' ? mv.card._busserOwner : G.currentPlayer;
      const ownerSafeRow = Number(cp) === 0 ? 2 : 0;
      const adjacent = Number.isFinite(Number(mv.fromZ)) && Math.abs(z - Number(mv.fromZ)) === 1;
      return adjacent && (r === 1 || r === ownerSafeRow) && isOpenSquareTarget(z, r, c);
    }
    return false;
  }

  function getSelectionTargetKind(cell){
    if(!isSelectionTargetCell(cell)) return '';
    const z = Number(cell.z);
    const r = Number(cell.r);
    const c = Number(cell.c);
    if(['jaime','zoe','carolyn'].includes(G._phase7EffectSquareKind)) return G._phase7EffectSquareKind;
    if(G.blockingCell && G._blockingEffectType === 'jaime') return 'jaime';
    if(G.blockingCell) return Number(G._blockingEffectZone ?? window._blockZone) === -1 ? 'carolyn' : 'zoe';
    if(squareMatchesOption(G._phase7DestinationOptions, z, r, c)
      || squareMatchesOption(G._singlePlayerPlacementOptions, z, r, c)) return 'move';
    const optionStates = [G._wolfCreekMoving, G._berkeleyMoving, G._landscapeMoving, G._busserMoving];
    for(let i = 0; i < optionStates.length; i++){
      const mv = optionStates[i];
      const option = selectionOptionForCell(mv, z, r, c);
      if(option) {
        const kind = String(option.kind || 'move');
        return mv === G._wolfCreekMoving && kind !== 'swap' ? 'wolf-creek-move' : kind;
      }
    }
    if(G._bh01Moving) return 'brave-horizons-move';
    return getBoardCell(z, r, c) ? 'card' : 'move';
  }

  function isTutorialTargetCell(cell){
    if(!cell || typeof window.tutorialCurrentTargetSquare !== 'function') return false;
    let target = null;
    try { target = window.tutorialCurrentTargetSquare(); } catch(e) { target = null; }
    return !!(target
      && Number(target.z) === Number(cell.z)
      && Number(target.r) === Number(cell.r)
      && Number(target.c) === Number(cell.c));
  }

  function requestTutorialTargetPulseFrame(){
    if(tutorialTargetPulseTimer || animationsOff()) return;
    tutorialTargetPulseTimer = setTimeout(function(){
      tutorialTargetPulseTimer = 0;
      scheduleRender('tutorial-target-pulse');
    }, 90);
  }

  function requestSelectionTargetPulseFrame(){
    if(selectionTargetPulseTimer || animationsOff()) return;
    selectionTargetPulseTimer = setTimeout(function(){
      selectionTargetPulseTimer = 0;
      scheduleRender('selection-target-pulse');
    }, 90);
  }

  function drawWolfCreekOpenSquareCue(ctx, r){
    ctx.save();
    roundedPath(ctx, r.x + 1, r.y + 1, Math.max(0, r.w - 2), Math.max(0, r.h - 2), 5);
    ctx.fillStyle = 'rgba(201,168,76,.16)';
    ctx.fill();
    ctx.lineWidth = 1.45;
    ctx.strokeStyle = 'rgba(255,222,104,.72)';
    ctx.stroke();
    ctx.restore();
  }

  function drawSquareSelectionCue(ctx, r, kind){
    if(String(kind || '') === 'jaime') {
      const t = animationsOff() ? .5 : ((Math.sin(nowMs() / 240) + 1) / 2);
      ctx.save();
      roundedPath(ctx, r.x + 3, r.y + 3, Math.max(0, r.w - 6), Math.max(0, r.h - 6), 6);
      ctx.fillStyle = 'rgba(180,145,242,' + (.10 + t * .05).toFixed(3) + ')';
      ctx.fill();
      ctx.lineWidth = 1.6 + t * .7;
      ctx.strokeStyle = 'rgba(218,198,255,' + (.68 + t * .20).toFixed(3) + ')';
      ctx.shadowColor = 'rgba(174,132,242,' + (.25 + t * .18).toFixed(3) + ')';
      ctx.shadowBlur = 9 + t * 7;
      ctx.stroke();
      ctx.restore();
      requestSelectionTargetPulseFrame();
      return;
    }
    if(['zoe','carolyn'].includes(String(kind || ''))) {
      const carolyn = kind === 'carolyn';
      const fill = carolyn ? '50,160,95' : '128,80,190';
      const stroke = carolyn ? '104,239,154' : '193,145,244';
      const glow = carolyn ? '65,205,120' : '151,89,217';
      const t = animationsOff() ? .5 : ((Math.sin(nowMs() / 240) + 1) / 2);
      ctx.save();
      roundedPath(ctx, r.x + 3, r.y + 3, Math.max(0, r.w - 6), Math.max(0, r.h - 6), 6);
      ctx.fillStyle = 'rgba(' + fill + ',' + (.10 + t * .05).toFixed(3) + ')';
      ctx.fill();
      ctx.lineWidth = 1.6 + t * .7;
      ctx.strokeStyle = 'rgba(' + stroke + ',' + (.70 + t * .20).toFixed(3) + ')';
      ctx.shadowColor = 'rgba(' + glow + ',' + (.28 + t * .18).toFixed(3) + ')';
      ctx.shadowBlur = 9 + t * 7;
      ctx.stroke();
      ctx.restore();
      requestSelectionTargetPulseFrame();
      return;
    }
    if(String(kind || '') === 'brave-horizons-move') {
      const t = animationsOff() ? .5 : ((Math.sin(nowMs() / 210) + 1) / 2);
      ctx.save();
      roundedPath(ctx, r.x + 2, r.y + 2, Math.max(0, r.w - 4), Math.max(0, r.h - 4), 5);
      ctx.fillStyle = 'rgba(93,190,224,' + (.14 + t * .08).toFixed(3) + ')';
      ctx.fill();
      ctx.lineWidth = 2.2 + t;
      ctx.strokeStyle = 'rgba(116,207,237,.95)';
      ctx.shadowColor = 'rgba(93,190,224,.65)';
      ctx.shadowBlur = 12 + t * 8;
      ctx.stroke();
      ctx.restore();
      requestSelectionTargetPulseFrame();
      return;
    }
    if(String(kind || '') === 'wolf-creek-move') {
      drawWolfCreekOpenSquareCue(ctx, r);
      return;
    }
    const t = animationsOff() ? .5 : ((Math.sin(nowMs() / 210) + 1) / 2);
    const isSwap = String(kind || '') === 'swap' || String(kind || '') === 'card';
    ctx.save();
    roundedPath(ctx, r.x + 3, r.y + 3, Math.max(0, r.w - 6), Math.max(0, r.h - 6), 6);
    if(!isSwap) {
      ctx.fillStyle = 'rgba(255,216,96,' + (.07 + t * .04).toFixed(3) + ')';
      ctx.fill();
    }
    ctx.lineWidth = isSwap ? 1.35 : (2.2 + t * 1.05);
    ctx.strokeStyle = isSwap
      ? 'rgba(255,222,104,' + (.88 + t * .08).toFixed(3) + ')'
      : 'rgba(255,232,118,' + (.78 + t * .18).toFixed(3) + ')';
    ctx.shadowColor = 'rgba(255,211,74,' + (isSwap ? (.18 + t * .10) : (.32 + t * .25)).toFixed(3) + ')';
    ctx.shadowBlur = isSwap ? 5 + t * 3 : 12 + t * 10;
    ctx.stroke();
    ctx.restore();
    if(!isSwap) requestSelectionTargetPulseFrame();
  }

  function drawTutorialTargetCue(ctx, r){
    const t = animationsOff() ? .5 : ((Math.sin(nowMs() / 230) + 1) / 2);
    const alpha = .32 + t * .34;
    ctx.save();
    roundedPath(ctx, r.x + 4, r.y + 4, Math.max(0, r.w - 8), Math.max(0, r.h - 8), 6);
    ctx.fillStyle = 'rgba(255,216,96,' + (.045 + t * .035).toFixed(3) + ')';
    ctx.fill();
    ctx.lineWidth = 1.65 + t * .75;
    ctx.strokeStyle = 'rgba(255,226,122,' + alpha.toFixed(3) + ')';
    ctx.shadowColor = 'rgba(255,213,91,' + (.24 + t * .22).toFixed(3) + ')';
    ctx.shadowBlur = 13 + t * 10;
    ctx.stroke();
    ctx.restore();
    requestTutorialTargetPulseFrame();
  }

  function sameRect(a, b){
    if(!a || !b) return false;
    return Math.abs(a.x - b.x) < .75
      && Math.abs(a.y - b.y) < .75
      && Math.abs(a.w - b.w) < .75
      && Math.abs(a.h - b.h) < .75;
  }

  function cloneRect(r){
    return {
      x:Number(r && r.x) || 0,
      y:Number(r && r.y) || 0,
      w:Number(r && r.w) || 0,
      h:Number(r && r.h) || 0
    };
  }

  function lerp(a, b, t){
    return (Number(a) || 0) + ((Number(b) || 0) - (Number(a) || 0)) * t;
  }

  function transformedRectBounds(r, radians, pivot){
    if(!r) return null;
    const angle = Number(radians) || 0;
    if(!angle) return cloneRect(r);
    const cx = pivot && Number.isFinite(pivot.x) ? pivot.x : r.x + r.w / 2;
    const cy = pivot && Number.isFinite(pivot.y) ? pivot.y : r.y + r.h / 2;
    const sin = Math.sin(angle);
    const cos = Math.cos(angle);
    const corners = [
      {x:r.x, y:r.y},
      {x:r.x + r.w, y:r.y},
      {x:r.x + r.w, y:r.y + r.h},
      {x:r.x, y:r.y + r.h}
    ].map(function(p){
      const dx = p.x - cx;
      const dy = p.y - cy;
      return {
        x:cx + dx * cos - dy * sin,
        y:cy + dx * sin + dy * cos
      };
    });
    const xs = corners.map(function(p){ return p.x; });
    const ys = corners.map(function(p){ return p.y; });
    const minX = Math.min.apply(Math, xs);
    const maxX = Math.max.apply(Math, xs);
    const minY = Math.min.apply(Math, ys);
    const maxY = Math.max.apply(Math, ys);
    return {x:minX, y:minY, w:Math.max(0, maxX - minX), h:Math.max(0, maxY - minY)};
  }

  function rectFromMove(anim, fallback){
    const from = anim && anim.fromRect ? anim.fromRect : fallback;
    const to = anim && anim.toRect ? anim.toRect : fallback;
    const t = Number(anim && anim.eased) || 0;
    return {
      x:lerp(from.x, to.x, t),
      y:lerp(from.y, to.y, t),
      w:lerp(from.w, to.w, t),
      h:lerp(from.h, to.h, t)
    };
  }

  function queuePlacementMotion(iid, fromRect){
    return false;
  }

  function fallbackBoardEntrySourceRect(card, targetRect){
    const owner = card && typeof card.owner === 'number' ? Number(card.owner) : null;
    const viewer = typeof G !== 'undefined' && G && typeof getPerspectivePlayerIndex === 'function'
      ? getPerspectivePlayerIndex()
      : (lastLayout && lastLayout.snapshot && Number(lastLayout.snapshot.viewer) || 0);
    const iid = getCardIid(card);
    const oldHands = owner === viewer ? lastHitMap.handCards : lastHitMap.opponentHandCards;
    const byIid = Array.isArray(oldHands) && iid
      ? oldHands.find(function(item){ return String(item && item.iid) === iid; })
      : null;
    const anySlot = Array.isArray(oldHands) && oldHands.length
      ? oldHands[Math.min(oldHands.length - 1, Math.max(0, Math.floor(oldHands.length / 2)))]
      : null;
    const source = byIid || anySlot;
    if(source && source.rect) return cloneRect(source.rect);
    const pileList = Array.isArray(lastHitMap.piles) ? lastHitMap.piles : [];
    const deck = pileList.find(function(item){
      return item && item.pile === 'deck' && (owner == null || Number(item.playerIndex) === owner);
    }) || pileList.find(function(item){ return item && item.pile === 'deck'; });
    if(deck && deck.rect) return cloneRect(deck.rect);
    if(!targetRect) return null;
    const w = Math.max(36, Math.min(84, targetRect.w * (owner === viewer ? .72 : .48)));
    const h = Math.round(w * 1.4);
    if(owner === viewer) return {x:targetRect.x, y:targetRect.y + targetRect.h + h * .72, w, h};
    return {x:34, y:130, w, h};
  }

  function hideBoardCardForVfx(iid, duration){
    const key = String(iid == null ? '' : iid);
    if(!key) return;
    const ms = Math.max(120, Number(duration) || 460);
    const until = Math.max(Number(vfxHiddenBoardCardUntilByIid.get(key)) || 0, nowMs() + ms);
    vfxHiddenBoardCardUntilByIid.set(key, until);
    setTimeout(function(){
      // A previous motion's timeout must not release a newer flip's hold.
      if(vfxHiddenBoardCardUntilByIid.get(key) !== until || nowMs() < until) return;
      vfxHiddenBoardCardUntilByIid.delete(key);
      scheduleRender('board-commit');
    }, Math.max(0, until - nowMs()) + 24);
  }

  function boardCellVfxKey(z, r, c){
    const zi = Number(z), ri = Number(r), ci = Number(c);
    if(!Number.isInteger(zi) || !Number.isInteger(ri) || !Number.isInteger(ci)) return '';
    return zi + ':' + ri + ':' + ci;
  }

  function hideBoardCellForVfx(z, r, c, duration){
    const key = boardCellVfxKey(z, r, c);
    if(!key) return;
    const ms = Math.max(120, Number(duration) || 460);
    vfxHiddenBoardCellUntilByKey.set(key, nowMs() + ms);
    setTimeout(function(){
      vfxHiddenBoardCellUntilByKey.delete(key);
      scheduleRender('board-commit');
    }, ms + 24);
  }

  function suppressInitialPlacementMotion(iid, duration){
    const key = String(iid == null ? '' : iid);
    if(!key) return;
    const ms = Math.max(120, Number(duration) || 560);
    suppressedInitialPlacementUntilByIid.set(key, nowMs() + ms);
    setTimeout(function(){
      suppressedInitialPlacementUntilByIid.delete(key);
    }, ms + 48);
  }

  function isInitialPlacementMotionSuppressed(iid){
    const key = String(iid == null ? '' : iid);
    if(!key) return false;
    const until = Number(suppressedInitialPlacementUntilByIid.get(key)) || 0;
    if(!until) return false;
    if(nowMs() > until){
      suppressedInitialPlacementUntilByIid.delete(key);
      return false;
    }
    return true;
  }

  function isBoardCardHiddenForVfx(iid){
    const key = String(iid == null ? '' : iid);
    if(!key) return false;
    const until = Number(vfxHiddenBoardCardUntilByIid.get(key)) || 0;
    if(!until) return false;
    if(nowMs() > until){
      vfxHiddenBoardCardUntilByIid.delete(key);
      return false;
    }
    return true;
  }

  function isBoardCellHiddenForVfx(z, r, c){
    const key = boardCellVfxKey(z, r, c);
    if(!key) return false;
    const until = Number(vfxHiddenBoardCellUntilByKey.get(key)) || 0;
    if(!until) return false;
    if(nowMs() > until){
      vfxHiddenBoardCellUntilByKey.delete(key);
      return false;
    }
    return true;
  }

  function observeCardForMove(entry, r, snapshotChanged, boardIidCounts){
    const timeline = getTimeline();
    const card = entry && entry.card;
    const iid = getCardIid(card);
    if(!timeline || !iid || !r) return null;
    if(!canTrackBoardMotionIid(iid, boardIidCounts)){
      clearBoardMotionStateForIid(iid);
      return null;
    }
    const nextRect = cloneRect(r);
    const prevRect = lastCardRectByIid.get(iid);
    const nextSlot = String(entry.z) + ':' + String(entry.r) + ':' + String(entry.c);
    const prevSlot = lastBoardSlotByIid.get(iid);
    lastCardRectByIid.set(iid, nextRect);
    lastBoardSlotByIid.set(iid, nextSlot);
    if(animationsOff()){
      pendingPlacementRectByIid.delete(iid);
      if(typeof timeline.clearForCardKind === 'function') timeline.clearForCardKind(iid, 'card-move');
      else if(typeof timeline.clearForCard === 'function') timeline.clearForCard(iid, 'card-move');
      return null;
    }
    if(!prevRect && isInitialPlacementMotionSuppressed(iid)){
      pendingPlacementRectByIid.delete(iid);
      return null;
    }
    const pendingPlacementRect = pendingPlacementRectByIid.get(iid);
    if(!prevRect && pendingPlacementRect){
      pendingPlacementRectByIid.delete(iid);
      return null;
    }
    if(!prevRect && lastReport && window.FateVfxEventBridge && typeof window.FateVfxEventBridge.onAcceptedGameEvent === 'function'){
      const fromRect = fallbackBoardEntrySourceRect(card, nextRect);
      if(fromRect){
        return null;
      }
    }
    if(!prevRect || sameRect(prevRect, nextRect)) return timeline.getForCard && timeline.getForCard(iid, 'card-move');
    // A card that is still in the same logical board cell has only moved because
    // the row/layout was remeasured.  This is common when a delayed placement
    // snapshot arrives in stages and used to look like a stray horizontal set
    // animation.  Snap layout reflows; reserve motion for actual cell changes.
    if(prevSlot === nextSlot){
      if(typeof timeline.clearForCardKind === 'function') timeline.clearForCardKind(iid, 'card-move');
      else if(typeof timeline.clearForCard === 'function') timeline.clearForCard(iid, 'card-move');
      return null;
    }
    if(!snapshotChanged) return timeline.getForCard && timeline.getForCard(iid, 'card-move');
    if(window.FateVfxEventBridge && typeof window.FateVfxEventBridge.onAcceptedGameEvent === 'function'){
      const vfxId = window.FateVfxEventBridge.onAcceptedGameEvent({
        type:'MOVE_CARD',
        payload:{
          iid,
          card,
          fromRect:prevRect,
          toRect:nextRect,
          targetRect:nextRect,
          duration:170,
          path:'direct',
          arc:0,
          lift:0,
          sideArc:0,
          rotate:0,
          bank:0,
          scale:1,
          textureScale:1,
          overshoot:0,
          settleMs:0,
          noShadow:true,
          fastBoardMove:true
        }
      });
      if(vfxId) hideBoardCardForVfx(iid, 190);
      return null;
    }
    if(typeof timeline.clearForCardKind === 'function') timeline.clearForCardKind(iid, 'card-move');
    else if(typeof timeline.clearForCard === 'function') timeline.clearForCard(iid, 'card-move');
    return timeline.add({
      kind:'card-move',
      iid,
      start:nowMs(),
      duration:170,
      easing:'out-cubic',
      fromRect:prevRect,
      toRect:nextRect,
      flight:false,
      profile:'board-fast'
    });
  }

  function isRenderFaceDownCard(card, visual){
    return !!((card && (card.faceDown || (card.flags && card.flags.faceDown))) || (visual && visual.isHidden));
  }

  function drawCardContent(ctx, entry, visual, r, onChange, options){
    const opts = options || {};
    if(isRenderFaceDownCard(entry && entry.card, visual)){
      drawCardBack(ctx, r, '', 'back.png');
      return;
    }
    const texture = getTexture(entry.card, visual, r, onChange, {readyOnly:!!opts.readyTextureOnly});
    if(texture && texture.loaded && !texture.failed && texture.canvas) {
      ctx.drawImage(texture.canvas, r.x, r.y, r.w, r.h);
    } else if(opts.readyTextureOnly) {
      drawFallbackCard(ctx, visual, r);
    } else {
      const fullArtSrc = fullArtSource(entry && entry.card, visual);
      const art = window.FateCardTextureCache && typeof window.FateCardTextureCache.getArtBitmap === 'function'
        ? window.FateCardTextureCache.getArtBitmap(fullArtSrc, {source:'match-v2-full-art', onChange})
        : null;
      const img = art && (art.bitmap || art.img);
      if(art && art.loaded && !art.failed && img) {
        roundedPath(ctx, r.x, r.y, r.w, r.h, Math.max(3, Math.min(8, r.w * .045)));
        ctx.save();
        ctx.clip();
        drawImageCover(ctx, img, r.x, r.y, r.w, r.h);
        ctx.restore();
      } else {
        drawFallbackCard(ctx, visual, r);
      }
    }
    if(!opts.hideFateBadge) drawFateBadge(ctx, visual, r, entry && entry.card);
    drawTributeCue(ctx, r, opts.tributeState || '', opts.opponent);
  }

  function stableCardTilt(entry){
    const c = Number(entry && entry.c) || 0;
    const z = Number(entry && entry.z) || 0;
    const r = Number(entry && entry.r) || 0;
    const iid = getCardIid(entry && entry.card);
    let hash = 0;
    for(let i = 0; i < iid.length; i++) hash = ((hash << 5) - hash + iid.charCodeAt(i)) | 0;
    if(window.FATE_FOUR_PLAYER_MODE===true){
      const col=r===1?c%3+1:c%5;
      return (col-2)*.009+(z-1)*.004+((Math.abs(hash)%11)-5)*.003;
    }
    const jitter = ((Math.abs(hash) % 7) - 3) * .0022;
    return (c - 1) * .014 + (z - 1) * .007 + (r - 1) * .004 + jitter;
  }

  function stableCardOffset(entry){
    const iid = getCardIid(entry && entry.card);
    let hash = 17;
    for(let i = 0; i < iid.length; i++) hash = ((hash * 31) + iid.charCodeAt(i)) | 0;
    const c = Number(entry && entry.c) || 0;
    const r = Number(entry && entry.r) || 0;
    return {
      x: ((Math.abs(hash) % 5) - 2) * .8 + (c - 1.5) * .45,
      y: ((Math.abs(hash >> 3) % 5) - 2) * .65 + (r - 1) * .35
    };
  }

  function drawCardContactShadow(ctx, r, options){
    const opts = options || {};
    const boardH = Math.max(1, Number(opts.boardH) || 720);
    const depth = Math.max(0, Math.min(1, r.y / boardH));
    const lift = Math.max(0, Math.min(1, Number(opts.lift) || 0));
    const shadowW = r.w * (1.08 + depth * .18 + lift * .18);
    const shadowH = Math.max(8, r.h * (.105 + depth * .035 + lift * .035));
    const x = r.x + r.w / 2 - shadowW / 2;
    const y = r.y + r.h - shadowH * (.38 - lift * .12);
    const grd = ctx.createRadialGradient(r.x + r.w / 2, y + shadowH / 2, 2, r.x + r.w / 2, y + shadowH / 2, shadowW / 2);
    grd.addColorStop(0, 'rgba(0,0,0,' + (.42 + depth * .12) + ')');
    grd.addColorStop(.58, 'rgba(0,0,0,.20)');
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.fillStyle = grd;
    ctx.beginPath();
    ctx.ellipse(r.x + r.w / 2, y + shadowH / 2, shadowW / 2, shadowH / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCardPlaneGleam(ctx, r, tilt){
    const sheen = ctx.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
    sheen.addColorStop(0, 'rgba(255,255,255,.16)');
    sheen.addColorStop(.18, 'rgba(255,255,255,0)');
    sheen.addColorStop(.68, 'rgba(255,255,255,0)');
    sheen.addColorStop(1, 'rgba(255,235,155,.13)');
    ctx.save();
    roundedPath(ctx, r.x, r.y, r.w, r.h, Math.max(4, r.w * .052));
    ctx.clip();
    ctx.fillStyle = sheen;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = tilt < 0 ? 'rgba(118,196,255,.35)' : 'rgba(255,214,104,.34)';
    ctx.lineWidth = 1.1;
    roundedPath(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, Math.max(4, r.w * .048));
    ctx.stroke();
    ctx.restore();
  }

  function drawOpponentTint(ctx, r){
    ctx.save();
    roundedPath(ctx, r.x, r.y, r.w, r.h, Math.max(4, r.w * .052));
    ctx.clip();
    const tint = ctx.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
    tint.addColorStop(0, 'rgba(255,52,66,.34)');
    tint.addColorStop(.52, 'rgba(255,52,66,.16)');
    tint.addColorStop(1, 'rgba(104,0,18,.36)');
    ctx.fillStyle = tint;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = 'rgba(255,104,124,.66)';
    ctx.lineWidth = 1.35;
    roundedPath(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, Math.max(4, r.w * .048));
    ctx.stroke();
    ctx.restore();
  }

  function cardHasPendingWhenSetVisual(card, hit){
    if(!card) return false;
    if(card._pendingWhenSetEffect || (card.flags && (card.flags.pendingWhenSet || card.flags.activationReady))) return true;
    if(hit && typeof window.canShowBoardActivateEffect === 'function') {
      try {
        const viewer = typeof getPerspectivePlayerIndex === 'function'
          ? getPerspectivePlayerIndex()
          : (G && Number.isInteger(G.viewerPlayerIndex) ? G.viewerPlayerIndex : G.currentPlayer);
        return !!window.canShowBoardActivateEffect(card, hit.z, hit.r, hit.c, viewer);
      } catch(e) {}
    }
    return false;
  }

  function liveBoardCardForHit(hit){
    if(!hit) return null;
    try {
      const g = (typeof G !== 'undefined' && G) ? G : null;
      if(g && g.board && Number.isFinite(hit.z) && Number.isFinite(hit.r) && Number.isFinite(hit.c)) {
        const live = g.board[hit.z] && g.board[hit.z][hit.r] ? g.board[hit.z][hit.r][hit.c] : null;
        if(live) return live;
      }
      const iid = hit.card && hit.card.iid != null ? String(hit.card.iid) : String(hit.iid || '');
      if(iid && typeof forEachBoardCard === 'function') {
        let found = null;
        forEachBoardCard(function(card){
          if(!found && card && String(card.iid || '') === iid) found = card;
        });
        return found;
      }
    } catch(e) {}
    return null;
  }

  function pendingWhenSetVisualCardForHit(hit){
    if(!hit) return null;
    const live = liveBoardCardForHit(hit);
    // If the card still exists on the live board, its current eligibility is
    // authoritative. Never revive a spent effect from an older render snapshot.
    if(live) return cardHasPendingWhenSetVisual(live, hit) ? live : null;
    if(cardHasPendingWhenSetVisual(hit.card, hit)) return hit.card;
    return null;
  }

  function drawPendingWhenSetGlow(ctx, r, card, startedAt){
    if(!card) return;
    const now = nowMs();
    const age = Math.max(0, now - (Number(startedAt) || now));
    const intro = Math.min(1, age / 650);
    const phasePulse = .5 + .5 * Math.sin(age / 720 - Math.PI / 2);
    const pulse = (.28 + phasePulse * .42) * intro;
    ctx.save();
    const rr = Math.max(4, r.w * .052);
    const outerInset = 2.5 + pulse * 1.4;
    roundedPath(ctx, r.x - outerInset, r.y - outerInset, r.w + outerInset * 2, r.h + outerInset * 2, rr + outerInset);
    ctx.shadowColor = 'rgba(174,93,255,' + (.26 + pulse * .14).toFixed(3) + ')';
    ctx.shadowBlur = 7 + pulse * 6;
    ctx.strokeStyle = 'rgba(196,126,255,' + (.50 + pulse * .16).toFixed(3) + ')';
    ctx.lineWidth = 1.2 + pulse * .55;
    ctx.stroke();
    ctx.shadowBlur = 0;
    roundedPath(ctx, r.x + .8, r.y + .8, r.w - 1.6, r.h - 1.6, Math.max(3, rr - .8));
    ctx.strokeStyle = 'rgba(242,222,255,' + (.22 + pulse * .18).toFixed(3) + ')';
    ctx.lineWidth = .8 + pulse * .32;
    ctx.stroke();
    ctx.restore();
    if(!pendingWhenSetPulseRaf) {
      pendingWhenSetPulseRaf = setTimeout(function(){
        pendingWhenSetPulseRaf = 0;
        scheduleRender('pending-when-set-pulse');
      }, 240);
    }
  }

  function shouldShowPendingWhenSetGlow(card, hit){
    // During an activation/consolidation presentation the cinematic owns the
    // card frame.  Do not paint the interactive blue/purple readiness aura on
    // top of it; the aura returns only after the presentation is idle.
    if(document.querySelector('.effect-activation-cinematic,.consolidation-cinematic-overlay,.cc-overlay-v2')) return false;
    if(!cardHasPendingWhenSetVisual(card, hit)) return false;
    const pending = card._pendingWhenSetEffect || {};
    const owner = Number.isInteger(card.owner) ? card.owner : Number(pending.owner);
    const viewer = typeof getPerspectivePlayerIndex === 'function'
      ? getPerspectivePlayerIndex()
      : (G && Number.isInteger(G.viewerPlayerIndex) ? G.viewerPlayerIndex : G.currentPlayer);
    return Number.isInteger(owner) ? owner === viewer : true;
  }

  function drawPendingWhenSetGlows(ctx){
    if(!ctx || !lastHitMap || !Array.isArray(lastHitMap.cards)) return;
    const seen = new Set();
    const activeKeys = new Set();
    const now = nowMs();
    lastHitMap.cards.forEach(function(hit){
      if(!hit || !hit.rect) return;
      const card = pendingWhenSetVisualCardForHit(hit);
      if(!shouldShowPendingWhenSetGlow(card, hit)) return;
      const iid = card && card.iid != null ? String(card.iid) : '';
      const key = iid ? 'iid:' + iid : 'cell:' + [hit.z, hit.r, hit.c].join(':');
      if(seen.has(key)) return;
      seen.add(key);
      activeKeys.add(key);
      if(!pendingWhenSetGlowStartedAtByKey.has(key)) pendingWhenSetGlowStartedAtByKey.set(key, now);
      drawPendingWhenSetGlow(ctx, hit.rect, card, pendingWhenSetGlowStartedAtByKey.get(key));
    });
    pendingWhenSetGlowStartedAtByKey.forEach(function(value, key){
      if(!activeKeys.has(key)) pendingWhenSetGlowStartedAtByKey.delete(key);
    });
  }

  function handEffectRows(card) {
    if(!card) return [];
    if(Array.isArray(card.handEffectModifiers)) return card.handEffectModifiers;
    if(typeof getHandCardEffectModifiers === 'function') {
      try { return getHandCardEffectModifiers(card); } catch(e) {}
    }
    return [];
  }

  function truncateCanvasText(ctx, text, maxW) {
    text = localizeCanvasText(text);
    const raw = String(text || '');
    if(ctx.measureText(localizeCanvasText(raw)).width <= maxW) return raw;
    let out = raw;
    while(out.length > 3 && ctx.measureText(localizeCanvasText(out + '...')).width > maxW) out = out.slice(0, -1);
    return out.length > 3 ? out + '...' : raw.slice(0, 3);
  }

  function wrapCanvasText(ctx, text, maxW, maxLines) {
    text = localizeCanvasText(text);
    const raw = String(text || '').trim();
    if(!raw) return [''];
    const words = raw.split(/\s+/);
    const lines = [];
    let line = '';
    function pushLine(value) {
      if(maxLines && lines.length >= maxLines) return false;
      lines.push(value);
      return true;
    }
    words.forEach(function(word){
      if(maxLines && lines.length >= maxLines) return;
      const next = line ? line + ' ' + word : word;
      if(ctx.measureText(localizeCanvasText(next)).width <= maxW) {
        line = next;
        return;
      }
      if(line) {
        if(!pushLine(line)) return;
        line = '';
      }
      if(ctx.measureText(localizeCanvasText(word)).width <= maxW) {
        line = word;
        return;
      }
      let chunk = '';
      for(let i = 0; i < word.length; i++) {
        const candidate = chunk + word[i];
        if(ctx.measureText(localizeCanvasText(candidate)).width > maxW && chunk) {
          if(!pushLine(chunk)) return;
          chunk = word[i];
        } else {
          chunk = candidate;
        }
      }
      line = chunk;
    });
    if(line && (!maxLines || lines.length < maxLines)) lines.push(line);
    return lines.length ? lines : [''];
  }

  function handEffectIconRect(cardRect) {
    const size = Math.max(17, Math.min(22, cardRect.w * .21));
    return {x:cardRect.x + cardRect.w - size - Math.max(4, cardRect.w * .055), y:cardRect.y + Math.max(4, cardRect.w * .055) + 2, w:size, h:size};
  }

  function drawHandEffectIcon(ctx, card, cardRect) {
    const rows = handEffectRows(card);
    if(!rows.length) return null;
    const r = handEffectIconRect(cardRect);
    ctx.save();
    ctx.beginPath();
    ctx.arc(r.x + r.w / 2, r.y + r.h / 2, r.w / 2, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(8,10,16,.88)';
    ctx.fill();
    ctx.lineWidth = 1.15;
    ctx.strokeStyle = 'rgba(118,210,255,.78)';
    ctx.stroke();
    ctx.fillStyle = 'rgba(218,244,255,.92)';
    ctx.font = '900 ' + Math.max(9, Math.round(r.h * .68)) + 'px Cinzel, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(localizeCanvasText('i'), r.x + r.w / 2, r.y + r.h / 2 + r.h * .03);
    ctx.restore();
    return r;
  }

  function drawHandEffectTooltip(ctx, hit) {
    const rows = hit && Array.isArray(hit.effects) ? hit.effects : handEffectRows(hit && hit.card);
    const anchor = hit && (hit.iconRect || hit.rect);
    if(!rows.length || !anchor) return;
    const cssW = Math.max(1, Number(window.innerWidth) || 1280);
    const cssH = Math.max(1, Number((window.FateMobileInput?.gameHeight() || window.innerHeight)) || 720);
    const panelW = Math.min(320, Math.max(260, cssW - 24));
    const pad = 10;
    const textW = panelW - pad * 2;
    ctx.save();
    ctx.font = '600 11px Crimson Pro, serif';
    const preparedRows = rows.map(function(row){
      const textLines = wrapCanvasText(ctx, row.text || 'Card modified.', textW, 5);
      return {
        name:String(row.name || 'Effect'),
        textLines,
        h:22 + textLines.length * 13 + 4
      };
    });
    const panelH = pad * 2 + preparedRows.reduce(function(sum, row){ return sum + row.h; }, 0) + Math.max(0, preparedRows.length - 1) * 7;
    const cardAnchor = hit && hit.cardRect ? hit.cardRect : (hit && hit.kind === 'hand-card' ? hit.rect : anchor);
    const hoverLiftClearance = cardAnchor ? Math.max(30, cardAnchor.h * .38) : 0;
    let x = cardAnchor.x + cardAnchor.w / 2 - panelW / 2;
    let y = cardAnchor.y - hoverLiftClearance - panelH + 53;
    x = Math.max(10, Math.min(x, cssW - panelW - 10));
    y = Math.max(10, y);
    if(y + panelH > cssH - 10) y = Math.max(10, cssH - panelH - 10);
    roundedPath(ctx, x, y, panelW, panelH, 7);
    ctx.fillStyle = 'rgba(5,7,12,.95)';
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = 'rgba(118,210,255,.42)';
    ctx.stroke();
    let cursorY = y + pad;
    preparedRows.forEach(function(row, idx){
      const ry = cursorY;
      if(idx > 0) {
        ctx.strokeStyle = 'rgba(255,246,191,.08)';
        ctx.beginPath();
        ctx.moveTo(x + pad, ry - 4);
        ctx.lineTo(x + panelW - pad, ry - 4);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(218,244,255,.96)';
      ctx.font = '800 11px Cinzel, serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(localizeCanvasText(truncateCanvasText(ctx, row.name || 'Effect', panelW - pad * 2)), x + pad, ry);
      ctx.fillStyle = 'rgba(231,226,205,.86)';
      ctx.font = '600 11px Crimson Pro, serif';
      row.textLines.forEach(function(line, lineIdx){
        ctx.fillText(localizeCanvasText(line), x + pad, ry + 18 + lineIdx * 13);
      });
      cursorY += row.h + 7;
    });
    ctx.restore();
  }

  function getCardVisualStatusState(entry, statuses){
    if(typeof window !== 'undefined' && typeof window.getCardStatusVisualState === 'function') {
      try { return window.getCardStatusVisualState(entry && entry.card, statuses); } catch(e) {}
    }
    if(statuses && statuses.effectFlash) return {primary:'effect_flash', immune:false, lowMoraleExpiry:!!statuses.lowMoraleExpiry, flashKind:statuses.effectFlash.kind || ''};
    const order = ['snowball','flower','negated','suppressed','blocked','marked','immune'];
    for(let i = 0; i < order.length; i++){
      if(statuses && statuses[order[i]]) return {primary:order[i], immune:order[i] === 'immune', lowMoraleExpiry:!!statuses.lowMoraleExpiry};
    }
    return {primary:'', immune:false, lowMoraleExpiry:!!(statuses && statuses.lowMoraleExpiry)};
  }

  let lowMoralePulseTimer = 0;
  let highTBeatTimer = 0;
  let fateOdometerRaf = 0;
  let fateOdometerWatchdog = 0;
  function scheduleFateOdometerFrame(){
    if(fateOdometerRaf || fateOdometerWatchdog) return;
    const paint = function(){
      cancelAnimationFrame(fateOdometerRaf);
      clearTimeout(fateOdometerWatchdog);
      fateOdometerRaf = 0;
      fateOdometerWatchdog = 0;
      // Do not coalesce this with gameplay commits: consolidation defers those
      // batches, which otherwise strands an already rolling Fate badge.
      if(ownsBoard() && isActiveMatchScreen()) {
        renderFromGameState({source:'fate-odometer', dirtyMask:DIRTY_BOARD_CARDS});
      }
    };
    fateOdometerRaf = requestAnimationFrame(paint);
    fateOdometerWatchdog = setTimeout(paint, 40);
  }
  // Only animation-only batches may reuse the last snapshot. A pulse coalesced
  // with a gameplay commit must still rebuild state, even with the same mask.
  function isCardOverlayPulseSource(source){
    return String(source || '').toLowerCase().split('+').every(function(part){
      return part === 'low-morale-supporter-pulse' || part === 'high-t-beat' || part === 'fate-odometer';
    });
  }
  function rollingBadgeRegions(cards, dpr){
    if(getTimeline()?.hasActiveAnimations?.('card-move')) return null;
    const regions=[];
    for(const hit of cards || []){
      const roll=fateOdometersByIid.get(getCardIid(hit.card));
      // Include the settling frame. drawFateOdometer resets duration after
      // the last roll, including when the badge changes back to gold.
      if(!roll?.duration) continue;
      if(isMusicAnimatedCard(hit)) return null;
      const r=hit.motionRect || hit.rect;
      const pad=Math.max(32,Math.ceil(r.h*.12));
      const x=Math.floor((r.x+r.w-45-pad)*dpr)/dpr;
      const y=Math.floor((r.y-pad)*dpr)/dpr;
      regions.push({x,y,w:Math.ceil((r.x+r.w+pad)*dpr)/dpr-x,h:Math.ceil((r.y+36+pad)*dpr)/dpr-y});
    }
    return regions.length ? regions : null;
  }
  function scheduleLowMoraleSupporterPulse(){
    if(lowMoralePulseTimer || typeof setTimeout !== 'function') return;
    lowMoralePulseTimer = setTimeout(function(){
      lowMoralePulseTimer = 0;
      // Keep pulses independent of deferred gameplay redraws.
      if(ownsBoard() && isActiveMatchScreen()) renderFromGameState({source:'low-morale-supporter-pulse', dirtyMask:DIRTY_BOARD_CARDS});
    }, 180);
  }

  function isPersistentOverlayAnimationFrame(source, mask){
    return isCardOverlayPulseSource(source)
      && mask === DIRTY_BOARD_CARDS
      && !!(lastReport && lastReport.available && lastLayout && lastSnapshot && lastCanvasMetrics);
  }

  function isHighTAnimationFrame(source, mask){
    return String(source || '').toLowerCase() === 'high-t-beat'
      && mask === DIRTY_BOARD_CARDS
      && !!(lastReport && lastReport.available && lastLayout && lastSnapshot && lastCanvasMetrics);
  }
  function scheduleHighTBeat(){
    if(highTBeatTimer || typeof setTimeout !== 'function') return;
    highTBeatTimer = setTimeout(function(){
      highTBeatTimer = 0;
      if(!ownsBoard() || !isActiveMatchScreen()) return;
      // Keep the turn-long beat independent of queued gameplay/action redraws.
      renderFromGameState({source:'high-t-beat', dirtyMask:DIRTY_BOARD_CARDS});
      if((lastHitMap.cards || []).some(isMusicAnimatedCard)) scheduleHighTBeat();
    }, 34);
  }

  function isMusicAnimatedCard(entry){
    return isHighTBeatCard(entry) || !!(entry?.card && !entry.card.faceDown && !entry.card.hidden && window.isCustardSourceActive?.(entry.card));
  }
  function isHighTBeatCard(entry){
    return !!(entry && entry.card && typeof window !== 'undefined'
      && typeof window.isHighTSourceCardActive === 'function'
      && window.isHighTSourceCardActive(entry.card));
  }

  function drawCardVisual(ctx, entry, visual, r, onChange, options){
    const alpha=entry?.z!=null ? (window.FateSaboteurClouds?.cardAlpha(entry.card) ?? 1) : 1;
    if(alpha<=0)return;
    ctx.save();ctx.globalAlpha*=alpha;
    try{return drawCardVisualContent(ctx,entry,visual,r,onChange,options);}
    finally{ctx.restore();}
  }
  function drawCardVisualContent(ctx, entry, visual, r, onChange, options){
    const opts = options || {};
    const showStatus = opts.showStatus !== false;
    const tilt = Number.isFinite(opts.tilt) ? opts.tilt : stableCardTilt(entry);
    const offset = Number.isFinite(opts.tilt) ? {x:0,y:0} : stableCardOffset(entry);
    const lift = Number(opts.lift) || 0;
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    const highTBeat = isHighTBeatCard(entry);
    const beatPhase = highTBeat ? (nowMs() % 468.75) / 468.75 : 0;
    const beat = highTBeat ? Math.pow(.5 - .5 * Math.cos(beatPhase * Math.PI * 2), 1.55) : 0;
    if(!opts.noShadow) drawCardContactShadow(ctx, r, opts);
    ctx.save();
    const custardLift=entry?.z!=null ? Number(window.getCustardBounceOffset?.(entry.card)||0) : 0;
    ctx.translate(cx + offset.x, cy + offset.y - lift * 4 - custardLift);
    if(entry?.z!=null && isMusicAnimatedCard(entry))scheduleHighTBeat();
    ctx.rotate(tilt);
    ctx.scale((1 + lift * .012) * (1 + beat * .035), (1 - Math.abs(tilt) * .22 + lift * .008) * (1 + beat * .035));
    ctx.translate(-cx, -cy);
    if(highTBeat){
      ctx.shadowColor='rgba(255,211,105,'+(.22+beat*.48).toFixed(3)+')';
      ctx.shadowBlur=7+beat*15;
      scheduleHighTBeat();
    }
    const flags = entry && entry.card && entry.card.flags ? entry.card.flags : {};
    const markedForDeath = !!(showStatus && entry && entry.card && (entry.card._markedForDeath || flags.markedForDeath));
    const liveAtSquare=(typeof G!=='undefined' && entry?.z!=null && entry?.r!=null && entry?.c!=null)
      ? G?.board?.[entry.z]?.[entry.r]?.[entry.c] : null;
    const haunted=!!(entry?.card?.statuses?.includes('HAUNTED_NO_EFFECTS')
      || entry?.card?.counters?.ellieHauntedVisual===true
      || (liveAtSquare && String(liveAtSquare.iid)===String(entry?.card?.iid)
        && (liveAtSquare.statuses?.includes('HAUNTED_NO_EFFECTS')||liveAtSquare.counters?.ellieHauntedVisual===true)));
    const suppressed = !!(showStatus && entry && entry.card && flags.suppressed && !haunted);
    const negated = !!(showStatus && entry && entry.card && flags.negated);
    const snowballHit = !!(showStatus && entry && entry.card && flags.snowballHit);
    const flowerKingBlessed = !!(showStatus && entry && entry.card && flags.flowerKingBlessed);
    const effectFlashKind = showStatus && entry && entry.card && flags.effectFlashKind ? String(flags.effectFlashKind) : '';
    const immune = !!(showStatus && entry && entry.card && (flags.immune || (typeof window !== 'undefined' && typeof window.shouldShowProtectionStatusIcon === 'function' && window.shouldShowProtectionStatusIcon(entry.card))));
    const zoeBlocked = !!(showStatus && entry && entry.card && (
      typeof window !== 'undefined' && typeof window.isZoeFieldLeaveLockedAt === 'function'
        ? window.isZoeFieldLeaveLockedAt(entry.card, entry.z, entry.r, entry.c)
        : (flags.zoeBlocked || cellHasBlock(entry.z, entry.r, entry.c, 'zoe'))
    ));
    const jaimeHealing = !!(showStatus && entry && entry.card && cellHasBlock(entry.z, entry.r, entry.c, 'jaime'));
    const lowMoraleExpiry = !!(showStatus && entry && entry.card && typeof window !== 'undefined'
      && typeof window.getLowMoraleSupporterExpiryState === 'function'
      && window.getLowMoraleSupporterExpiryState(entry.card).active);
    const showZoePulse = zoeBlocked && !lowMoraleExpiry;
    const showJaimePulse = jaimeHealing && !lowMoraleExpiry && !zoeBlocked;
    const statusState = getCardVisualStatusState(entry, {
      negated,
      suppressed,
      snowball:snowballHit,
      marked:markedForDeath,
      blocked:false,
      immune,
      flower:flowerKingBlessed,
      lowMoraleExpiry,
      effectFlash:effectFlashKind ? {kind:effectFlashKind, at:Number(flags.effectFlashAt) || 0} : null
    });
    const primaryStatus = statusState.primary || '';
    if(primaryStatus === 'marked' && typeof ctx.filter === 'string') ctx.filter = 'saturate(.68) brightness(.84) contrast(.97) sepia(.16) hue-rotate(325deg)';
    if(isRenderFaceDownCard(entry && entry.card, visual)){
      drawCardBack(ctx, r, '', 'back.png');
      drawCardPlaneGleam(ctx, r, tilt);
      ctx.restore();
      return;
    }
    const contentOpts = opts.hideFateBadge ? opts : Object.assign({}, opts, {hideFateBadge:true});
    drawCardContent(ctx, entry, visual, r, onChange, contentOpts);
    if(entry?.z!=null && window.isCustardSourceActive?.(entry.card)){
      window.drawCustardRainbow?.(ctx,r,nowMs()/1000);
    }
    if(opts.opponent) drawOpponentTint(ctx, r);
    drawCardPlaneGleam(ctx, r, tilt);
    if(showStatus){
      presentMilitaryBlockadeTransition(entry.card,!!flags.militaryBlockade);
      if(flags.militaryBlockade) drawMilitaryBlockadeChains(ctx,r,entry.card);
    }
    if(statusState.lowMoraleExpiry){
      drawLowMoraleSupporterOverlay(ctx, r, entry && entry.card);
      scheduleLowMoraleSupporterPulse();
    }
    if(showZoePulse){
      drawBlockedActionCardOverlay(ctx, r);
      scheduleLowMoraleSupporterPulse();
    }
    if(showJaimePulse){
      drawJaimeHealingCardOverlay(ctx,r);
      scheduleLowMoraleSupporterPulse();
    }
    if(primaryStatus === 'negated') drawNegatedCardOverlay(ctx, r);
    else if(primaryStatus === 'suppressed') drawSuppressedCardOverlay(ctx, r);
    else if(primaryStatus === 'snowball') drawSnowballFightCardOverlay(ctx, r);
    else if(primaryStatus === 'effect_flash') drawEffectFlashCardOverlay(ctx, r, statusState.flashKind || effectFlashKind);
    else if(primaryStatus === 'marked') drawMarkedForDeathCardOverlay(ctx, r);
    else if(primaryStatus === 'blocked') drawBlockedActionCardOverlay(ctx, r);
    else if(primaryStatus === 'immune') drawImmuneCardOverlay(ctx, r);
    else if(primaryStatus === 'flower'){
      drawFlowerKingCardOverlay(ctx, r);
      scheduleLowMoraleSupporterPulse();
    }
    if(haunted && showStatus) drawHauntedCardOverlay(ctx,r);
    const counterCardId=String(entry?.card?.id||'');
    const counterKey=({'134':'gatchaCounters',bh01:'braveHorizonsCounters','36':'deterranceCounters','86':'boleslawCounters','103':'santiagoSupporterCounters','121':'infernoCounters'})[counterCardId]||'storyCounters';
    const rawCounterValue=counterKey==='braveHorizonsCounters'
      ? (entry.card.counters?.[counterKey]??entry.card._braveHorizonsCounters)
      : entry.card.counters?.[counterKey];
    const count=Math.max(0,Math.floor(Number(rawCounterValue)||0));
    if(!opts.hideFateBadge) drawFateBadge(ctx, visual, r, entry && entry.card);
    if(opts.showCounters !== false && count>0){
      const shown=Math.min(count,6),radius=Math.max(7,Math.min(9,r.w*.06));
      const step=radius*2+2,overflow=count>shown;
      const badgeH=Math.max(24,Math.min(34,r.w*.255));
      const badgeW=Math.max(badgeH,Math.min(43,badgeH+Math.max(0,String(visual?.displayFate??'').length-1)*5.4));
      const x=r.x+r.w-badgeW/2-Math.max(1,badgeH*.04),top=r.y+badgeH+8;
      const holderW=radius*2+8,holderH=Math.max(1,shown)*step+6+(overflow?17:0);
      ctx.save();
      ctx.fillStyle='rgba(20,26,35,.96)';ctx.strokeStyle='#d9c8a4';ctx.lineWidth=1.2;
      ctx.beginPath();ctx.roundRect(x-holderW/2,top,holderW,holderH,radius+4);ctx.fill();ctx.stroke();
      ctx.textAlign='center';ctx.textBaseline='middle';
      for(let index=0;index<shown;index++){
        const cy=top+4+radius+index*step;
        ctx.beginPath();ctx.arc(x,cy,radius,0,Math.PI*2);
        ctx.fillStyle='#f6ead6';ctx.fill();
        ctx.fillStyle='#263241';ctx.font='bold '+Math.max(10,radius*1.5)+'px Georgia';
        ctx.fillText('✦',x,cy+1);
      }
      if(overflow){
        ctx.fillStyle='#f4e6c9';ctx.font='bold 9px Georgia';
        ctx.fillText('+'+(count-shown),x,top+holderH-12);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  const militaryBlockadeSoundSeen = new Map();
  let militaryBlockadeTransitionSequence = 0;
  function presentMilitaryBlockadeTransition(card,active){
    if(!card?.iid) return;
    const key=String(card.iid)+':'+String(card._setTurn ?? card.counters?.fieldEnteredTurn);
    const previous=militaryBlockadeSoundSeen.get(key) === true;
    militaryBlockadeSoundSeen.set(key,active);
    if(militaryBlockadeSoundSeen.size>1000) militaryBlockadeSoundSeen.delete(militaryBlockadeSoundSeen.keys().next().value);
    if(previous===active) return;
    window.playCardEffectFlashSfx?.(active?'military_blockade':'military_blockade_release',{key:'blockade:'+key+':'+(++militaryBlockadeTransitionSequence)});
  }
  function drawMilitaryBlockadeChains(ctx,r,card){
    // The approved chains are static. Rasterize once, instead of shading 66
    // individual links on every card on every animation frame.
    if(!drawMilitaryBlockadeChains.building && typeof document !== 'undefined'){
      if(!drawMilitaryBlockadeChains.texture){
        const texture=document.createElement('canvas');
        texture.width=480;texture.height=672;
        const textureCtx=texture.getContext('2d');
        if(textureCtx){
          drawMilitaryBlockadeChains.building=true;
          try{drawMilitaryBlockadeChains(textureCtx,{x:0,y:0,w:480,h:672},null);}
          finally{drawMilitaryBlockadeChains.building=false;}
          drawMilitaryBlockadeChains.texture=texture;
        }
      }
      if(drawMilitaryBlockadeChains.texture){
        ctx.drawImage(drawMilitaryBlockadeChains.texture,r.x,r.y,r.w,r.h);
        return;
      }
    }
    ctx.save();roundedPath(ctx,r.x,r.y,r.w,r.h,4);ctx.clip();ctx.translate(r.x,r.y);ctx.scale(r.w/120,r.h/168);
    ctx.fillStyle='rgba(12,19,29,.10)';ctx.fillRect(0,0,120,168);
    function link(x,y,a,n){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.shadowColor='#05080e';ctx.shadowBlur=2;ctx.shadowOffsetY=1.2;const w=n%2?2.5:4.5;ctx.beginPath();ctx.roundRect(-6,-w,12,w*2,w);ctx.strokeStyle='#111722';ctx.lineWidth=3.6;ctx.stroke();ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.strokeStyle=n%2?'#8295a9':'#d1dae1';ctx.lineWidth=1.8;ctx.stroke();ctx.beginPath();ctx.moveTo(-3,-w+.5);ctx.lineTo(2,-w+.5);ctx.strokeStyle='#f0e7cf';ctx.lineWidth=.6;ctx.stroke();ctx.restore();}
    function chain(fn,count){for(let i=0;i<count;i++){const t=i/(count-1),p=fn(t),p2=fn(Math.min(1,t+.002)),p0=fn(Math.max(0,t-.002));link(p[0],p[1],Math.atan2(p2[1]-p0[1],p2[0]-p0[0]),i);}}
    chain(t=>[-5+37*t,31-37*t],7);chain(t=>[88+37*t,-6+37*t],7);
    chain(t=>[-5+37*t,137+37*t],7);chain(t=>[88+37*t,174-37*t],7);
    chain(t=>[-5+130*t,15+25*t],19);chain(t=>[-5+130*t,145-25*t],19);
    ctx.restore();
  }

  function drawLowMoraleSupporterOverlay(ctx, r, card){
    if(!ctx || !r) return;
    const phase = (Math.sin((Date.now() % 2800) / 2800 * Math.PI * 2) + 1) / 2;
    const alpha = .30 + phase * .30;
    const radius = Math.max(3, Math.min(8, r.w * .08));
    ctx.save();
    roundedPath(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, radius);
    ctx.fillStyle = 'rgba(112,18,31,' + (.11 + phase * .08).toFixed(3) + ')';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,116,122,' + alpha.toFixed(3) + ')';
    ctx.lineWidth = Math.max(1.5, r.w * .025);
    ctx.stroke();
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    const s = Math.max(36, Math.min(72, r.w * .62)) / 64;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.translate(-32, -32);
    ctx.globalAlpha = .62 + phase * .30;
    ctx.strokeStyle = 'rgba(255,155,149,.98)';
    ctx.lineWidth = 4.6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(255,70,82,.70)';
    ctx.shadowBlur = 9;
    ctx.beginPath();
    ctx.moveTo(8,20);
    ctx.bezierCurveTo(8,9,22,6,32,18);
    ctx.bezierCurveTo(42,6,56,9,56,20);
    ctx.bezierCurveTo(56,34,43,45,32,55);
    ctx.bezierCurveTo(21,45,8,34,8,20);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(32,17); ctx.lineTo(25,29); ctx.lineTo(35,35); ctx.lineTo(28,48);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  function drawSuppressedCardOverlay(ctx, r){
    if(!ctx || !r) return;
    const radius = Math.max(3, Math.min(8, r.w * .08));
    ctx.save();
    roundedPath(ctx, r.x, r.y, r.w, r.h, radius);
    ctx.clip();
    // Codex 2026-07-14 reversible status-overlay v5: suppression uses a bare lock glyph.
    ctx.fillStyle = 'rgba(32,14,48,.18)';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    drawStatusBadge(ctx, r, 'suppressed');
    ctx.restore();
  }

  function drawHauntedCardOverlay(ctx,r){
    if(!ctx || !r) return;
    ctx.save();
    roundedPath(ctx,r.x,r.y,r.w,r.h,Math.max(3,Math.min(8,r.w*.08)));
    ctx.clip();
    ctx.fillStyle='rgba(64,57,110,.21)';
    ctx.fillRect(r.x,r.y,r.w,r.h);
    ctx.strokeStyle='rgba(193,206,255,.72)';
    ctx.lineWidth=Math.max(1.2,r.w*.018);
    ctx.strokeRect(r.x+2,r.y+2,r.w-4,r.h-4);
    ctx.globalAlpha=.88;
    drawEffectFlashIcon(ctx,r.x+r.w/2,r.y+r.h/2,Math.max(64,Math.min(144,r.w*1.0)),'specter_ghost');
    ctx.restore();
  }

  function drawNegatedCardOverlay(ctx, r){
    if(!ctx || !r) return;
    const radius = Math.max(3, Math.min(8, r.w * .08));
    ctx.save();
    roundedPath(ctx, r.x, r.y, r.w, r.h, radius);
    ctx.clip();
    // Codex 2026-07-14 reversible status-overlay v5: negation uses a bare broken-link glyph.
    ctx.fillStyle = 'rgba(178,84,24,.14)';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    drawStatusBadge(ctx, r, 'negated');
    ctx.restore();
  }

  function drawSnowballFightCardOverlay(ctx, r){
    if(!ctx || !r) return;
    const radius = Math.max(3, Math.min(8, r.w * .08));
    ctx.save();
    roundedPath(ctx, r.x, r.y, r.w, r.h, radius);
    ctx.clip();
    ctx.fillStyle = 'rgba(68,153,198,.15)';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    drawStatusBadge(ctx, r, 'snowball');
    ctx.restore();
  }

  const CARD_EFFECT_FLASH_PALETTE = Object.freeze({
    societal_parasite:{color:'#adff99',glow:'#27ef72',tint:'rgba(0,91,46,.36)'},
    military_blockade:{color:'#efce99',glow:'rgba(222,150,70,.66)',tint:'rgba(126,66,30,.22)'},
    revolutionary_spirit:{color:'rgba(255,226,163,.99)',glow:'rgba(238,148,71,.66)',tint:'rgba(142,46,34,.18)'},
    don_julio_dice:{color:'rgba(255,235,188,.99)',glow:'rgba(235,183,91,.66)',tint:'rgba(117,79,29,.16)'},
    jorge_pineapple:{color:'rgba(255,233,173,.99)',glow:'rgba(236,183,83,.72)',tint:'rgba(145,99,30,.18)'},
    jake_burger:{color:'rgba(255,236,176,.99)',glow:'rgba(235,173,62,.72)',tint:'rgba(139,86,28,.20)'},
    specter_ghost:{color:'rgba(224,239,255,.98)',glow:'rgba(140,184,255,.58)',tint:'rgba(104,126,174,.16)'},
    yokai_judgement:{color:'rgba(221,242,245,.98)',glow:'rgba(105,209,220,.72)',tint:'rgba(29,104,119,.22)'},
    fua_tulip:{color:'rgba(255,246,207,.99)',glow:'#93efbb',tint:'#16594144'},
    elemental_mastery:{color:'rgba(244,231,177,.99)',glow:'rgba(124,204,226,.72)',tint:'rgba(74,117,119,.17)'},
    kvetka_ballad:{color:'rgba(255,202,238,.98)',glow:'rgba(244,94,184,.60)',tint:'rgba(142,42,104,.16)'},
    marie_deterrence:{color:'rgba(255,225,211,.98)',glow:'rgba(225,105,78,.52)',tint:'rgba(170,78,64,.14)'},
    movement_boot:{color:'rgba(255,224,166,.98)',glow:'rgba(255,158,61,.60)',tint:'rgba(172,91,24,.15)'},
    anicka_voyager_boat:{color:'rgba(142,231,255,.98)',glow:'rgba(62,190,255,.62)',tint:'rgba(30,126,172,.16)'},
    bh04_selva_paradise:{color:'rgba(255,214,178,.99)',glow:'rgba(255,96,76,.72)',tint:'rgba(165,45,40,.18)'},
    joie_thousand_reel:{color:'rgba(255,183,232,.99)',glow:'rgba(255,78,190,.66)',tint:'rgba(177,38,126,.18)'},
    boleslaw_exclaim:{color:'rgba(255,226,130,.99)',glow:'rgba(255,150,54,.68)',tint:'rgba(175,86,24,.17)'},
    santiago_bloody_knife:{color:'rgba(255,226,218,.99)',glow:'rgba(196,42,55,.78)',tint:'rgba(129,17,32,.24)'},
    jimmy_wrath:{color:'rgba(255,92,82,.99)',glow:'rgba(244,67,58,.68)',tint:'rgba(148,29,29,.20)'},
    jose_clock:{color:'rgba(255,226,150,.99)',glow:'rgba(230,177,76,.72)',tint:'rgba(155,103,25,.20)'},
    alpine_engineer_proc:{color:'rgba(154,222,255,.99)',glow:'rgba(48,156,255,.72)',tint:'rgba(24,88,168,.20)'},
    bh07_overclock:{color:'rgba(146,232,255,.99)',glow:'rgba(58,190,255,.66)',tint:'rgba(24,122,176,.17)'},
    bh08_mischief:{color:'rgba(255,174,229,.99)',glow:'rgba(255,70,190,.66)',tint:'rgba(144,37,136,.18)'},
    bh15_chinese_macarthur:{color:'rgba(225,239,255,.99)',glow:'rgba(105,159,235,.66)',tint:'rgba(48,82,142,.18)'},
    bh16_storm_blades:{color:'rgba(187,255,249,.99)',glow:'rgba(69,214,205,.68)',tint:'rgba(26,131,126,.18)'},
    bh17_crushing_momentum:{color:'rgba(255,240,189,.99)',glow:'rgba(239,189,88,.70)',tint:'rgba(151,98,28,.18)'},
    bh18_genesis_inceldom:{color:'rgba(255,173,163,.99)',glow:'rgba(255,117,107,.72)',tint:'rgba(156,48,45,.19)'},
    bh19_high_t:{color:'rgba(255,231,166,.99)',glow:'rgba(220,174,85,.70)',tint:'rgba(137,96,28,.18)'},
    sebastyen_visegrad:{color:'rgba(224,255,189,.99)',glow:'rgba(145,223,85,.70)',tint:'rgba(65,135,31,.18)'},
    rozsi_dance:{color:'rgba(255,208,242,.98)',glow:'rgba(246,108,203,.60)',tint:'rgba(142,51,119,.15)'},
    sebastian_fish:{color:'rgba(232,246,255,.98)',glow:'rgba(126,183,255,.62)',tint:'rgba(48,91,168,.16)'},
    maja_tank:{color:'rgba(232,246,255,.98)',glow:'rgba(126,183,255,.62)',tint:'rgba(48,91,168,.16)'},
    british_union_jack:{color:'rgba(232,246,255,.98)',glow:'rgba(126,183,255,.62)',tint:'rgba(48,91,168,.16)'},
    oathbound_crescent:{color:'rgba(255,185,177,.98)',glow:'rgba(240,93,82,.60)',tint:'rgba(146,36,40,.17)'},
    isaac_beaker:{color:'rgba(220,252,255,.98)',glow:'rgba(106,222,244,.58)',tint:'rgba(34,128,148,.15)'},
    coord_anne_trio:{color:'rgba(255,233,168,.98)',glow:'rgba(240,190,82,.58)',tint:'rgba(164,116,30,.15)'},
    coord_kvetka_bloom:{color:'rgba(226,255,224,.98)',glow:'rgba(118,232,126,.56)',tint:'rgba(44,134,63,.15)'},
    coord_cathy_cardigan:{color:'rgba(199,255,231,.98)',glow:'rgba(100,214,176,.58)',tint:'rgba(42,130,105,.15)'},
    coord_felicyta_eagle:{color:'rgba(255,239,224,.98)',glow:'rgba(240,123,91,.56)',tint:'rgba(163,67,38,.15)'},
    coord_zsofia_river:{color:'rgba(224,249,255,.98)',glow:'rgba(106,205,238,.56)',tint:'rgba(38,121,159,.15)'},
    coord_jeremiah_snowseal:{color:'rgba(235,247,255,.98)',glow:'rgba(164,214,255,.56)',tint:'rgba(72,119,157,.14)'},
    coord_heyward_compass:{color:'rgba(232,238,255,.98)',glow:'rgba(156,170,255,.56)',tint:'rgba(65,69,152,.16)'},
    coord_postmodern_dylan:{color:'rgba(242,226,255,.98)',glow:'rgba(182,126,255,.56)',tint:'rgba(94,50,154,.16)'},
    rivera_crest:{color:'rgba(204,255,216,.98)',glow:'rgba(99,219,132,.60)',tint:'rgba(40,126,65,.15)'},
    phil_crown:{color:'rgba(255,224,138,.98)',glow:'rgba(255,199,79,.62)',tint:'rgba(154,105,18,.15)'},
    wintertide:{color:'rgba(224,249,255,.98)',glow:'rgba(110,214,246,.58)',tint:'rgba(92,174,210,.14)'},
    idyllic_polish_village:{color:'rgba(214,248,255,.99)',glow:'rgba(92,213,248,.62)',tint:'rgba(54,151,195,.16)'},
    maria_target:{color:'rgba(255,226,220,.98)',glow:'rgba(235,92,72,.56)',tint:'rgba(164,48,48,.16)'},
    mark_menz_reality:{color:'rgba(255,232,142,.99)',glow:'rgba(226,198,87,.68)',tint:'rgba(154,124,30,.18)'},
    mark_menz_third_great_war:{color:'rgba(255,166,156,.99)',glow:'rgba(226,90,79,.70)',tint:'rgba(156,43,35,.20)'},
    mark_menz_expanded_worlds:{color:'rgba(171,255,190,.99)',glow:'rgba(73,191,105,.68)',tint:'rgba(31,132,63,.19)'},
    mark_menz_eventide:{color:'rgba(164,229,255,.99)',glow:'rgba(88,196,240,.70)',tint:'rgba(35,116,171,.19)'}
    ,czechoslovak_maroon_knights:{color:'rgba(255,216,166,.99)',glow:'rgba(221,92,105,.68)',tint:'rgba(105,31,48,.18)'}
    ,west_caribbea_marines:{color:'rgba(166,242,255,.99)',glow:'rgba(65,198,229,.66)',tint:'rgba(25,116,145,.17)'}
    ,zimbabwean_honor_guard:{color:'rgba(255,226,148,.99)',glow:'rgba(226,173,67,.66)',tint:'rgba(104,75,23,.17)'}
    ,soviet_grenadiers:{color:'rgba(255,206,178,.99)',glow:'rgba(222,85,72,.68)',tint:'rgba(116,35,31,.18)'}
    ,alexander_hellenic_glory:{color:'rgba(255,232,154,.99)',glow:'rgba(232,190,79,.70)',tint:'rgba(108,82,28,.17)'}
    ,rozsi_hungarian_crest:{color:'rgba(255,218,129,.99)',glow:'rgba(224,62,72,.72)',tint:'rgba(116,24,37,.20)'}
  });
  const DEFAULT_EFFECT_FLASH_PALETTE = Object.freeze({
    color:'rgba(255,246,210,.98)',
    glow:'rgba(235,194,92,.52)',
    tint:'rgba(210,174,82,.13)'
  });

  function getEffectFlashPalette(kind){
    return CARD_EFFECT_FLASH_PALETTE[kind] || DEFAULT_EFFECT_FLASH_PALETTE;
  }

  function drawEffectFlashCardOverlay(ctx, r, kind){
    if(!ctx || !r) return;
    const radius = Math.max(3, Math.min(8, r.w * .08));
    const palette = getEffectFlashPalette(kind);
    ctx.save();
    if(kind === 'kvetka_ballad') ctx.globalAlpha = .84 + Math.sin(Date.now() / 650 * Math.PI * 2) * .12;
    roundedPath(ctx, r.x, r.y, r.w, r.h, radius);
    ctx.clip();
    ctx.fillStyle = palette.tint;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    const iconYOffset = kind === 'anicka_voyager_boat' ? -15 : 0;
    drawEffectFlashIcon(ctx, r.x + r.w / 2, r.y + r.h / 2 + iconYOffset, Math.max(60, Math.min(104, r.w * .88)), kind);
    ctx.restore();
  }

  function prepareDiscardSource(iid, duration){
    if(iid == null) return;
    hideBoardCardForVfx(iid, duration + 100);
    // Remove the intact source from cached layers once, before fragment frames.
    const previous = window.__fateAllowActionCommitRenderUntil;
    window.__fateAllowActionCommitRenderUntil = nowMs() + 100;
    try {
      renderFromGameState({source:'discard-source-hide', dirtyMask:DIRTY_BOARD_CARDS | DIRTY_HAND | DIRTY_OPP_HAND | DIRTY_EFFECTS});
    } finally {
      window.__fateAllowActionCommitRenderUntil = previous;
    }
  }

  function revealBoardCardAfterVfx(iid){
    vfxHiddenBoardCardUntilByIid.delete(String(iid == null ? '' : iid));
    const previous = window.__fateAllowActionCommitRenderUntil;
    window.__fateAllowActionCommitRenderUntil = nowMs() + 100;
    try { renderFromGameState({source:'board-commit', dirtyMask:DIRTY_BOARD_CARDS}); }
    finally { window.__fateAllowActionCommitRenderUntil = previous; }
  }

  function drawMarkedForDeathCardOverlay(ctx, r){
    if(!ctx || !r) return;
    const radius = Math.max(3, Math.min(8, r.w * .08));
    ctx.save();
    roundedPath(ctx, r.x, r.y, r.w, r.h, radius);
    ctx.clip();
    ctx.fillStyle = 'rgba(118,44,54,.16)';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    drawStatusBadge(ctx, r, 'marked');
    ctx.restore();
  }

  function drawBlockedActionCardOverlay(ctx, r){
    if(!ctx || !r) return;
    const radius = Math.max(3, Math.min(8, r.w * .08));
    const phase = (Math.sin((Date.now() % 2800) / 2800 * Math.PI * 2) + 1) / 2;
    ctx.save();
    roundedPath(ctx, r.x, r.y, r.w, r.h, radius);
    ctx.clip();
    ctx.globalAlpha = .38 + phase * .42;
    ctx.fillStyle = 'rgba(94,54,150,.18)';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    const cx = r.x + r.w * .5;
    const cy = r.y + r.h * .5;
    const iw = r.w * .52;
    const ih = r.h * .25;
    ctx.strokeStyle = 'rgba(234,216,255,.96)';
    ctx.fillStyle = 'rgba(234,216,255,.96)';
    ctx.lineWidth = Math.max(1.5, r.w * .025);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(174,116,237,.9)';
    ctx.shadowBlur = 7 + phase * 7;
    ctx.beginPath();
    ctx.moveTo(cx - iw * .5, cy);
    ctx.quadraticCurveTo(cx, cy - ih, cx + iw * .5, cy);
    ctx.quadraticCurveTo(cx, cy + ih, cx - iw * .5, cy);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(2, r.w * .075), 0, Math.PI * 2);
    ctx.fill();
    const bx = iw * .48;
    const by = ih * 1.05;
    const notch = Math.max(4, r.w * .09);
    ctx.beginPath();
    ctx.moveTo(cx - bx, cy - by + notch); ctx.lineTo(cx - bx, cy - by); ctx.lineTo(cx - bx + notch, cy - by);
    ctx.moveTo(cx + bx - notch, cy - by); ctx.lineTo(cx + bx, cy - by); ctx.lineTo(cx + bx, cy - by + notch);
    ctx.moveTo(cx - bx, cy + by - notch); ctx.lineTo(cx - bx, cy + by); ctx.lineTo(cx - bx + notch, cy + by);
    ctx.moveTo(cx + bx - notch, cy + by); ctx.lineTo(cx + bx, cy + by); ctx.lineTo(cx + bx, cy + by - notch);
    ctx.stroke();
    ctx.restore();
  }

  function drawJaimeHealingCardOverlay(ctx,r){
    if(!ctx||!r)return;
    const phase=(Math.sin((Date.now()%2800)/2800*Math.PI*2)+1)/2;
    const cx=r.x+r.w*.5,cy=r.y+r.h*.5,size=Math.min(r.w,r.h)*(.25+phase*.025);
    ctx.save();roundedPath(ctx,r.x,r.y,r.w,r.h,Math.max(3,Math.min(8,r.w*.08)));ctx.clip();
    ctx.globalAlpha=.4+phase*.42;ctx.fillStyle='rgba(123,82,171,.17)';ctx.fillRect(r.x,r.y,r.w,r.h);
    ctx.strokeStyle='rgba(222,202,255,.96)';ctx.lineWidth=Math.max(1.8,size*.1);ctx.lineJoin='round';ctx.shadowColor='rgba(196,157,239,.95)';ctx.shadowBlur=8+phase*7;
    ctx.beginPath();ctx.moveTo(cx-size*.2,cy-size*.58);ctx.lineTo(cx+size*.2,cy-size*.58);ctx.lineTo(cx+size*.2,cy-size*.2);ctx.lineTo(cx+size*.58,cy-size*.2);ctx.lineTo(cx+size*.58,cy+size*.2);ctx.lineTo(cx+size*.2,cy+size*.2);ctx.lineTo(cx+size*.2,cy+size*.58);ctx.lineTo(cx-size*.2,cy+size*.58);ctx.lineTo(cx-size*.2,cy+size*.2);ctx.lineTo(cx-size*.58,cy+size*.2);ctx.lineTo(cx-size*.58,cy-size*.2);ctx.lineTo(cx-size*.2,cy-size*.2);ctx.closePath();ctx.stroke();
    ctx.restore();
  }

  function drawImmuneCardOverlay(ctx, r){
    if(!ctx || !r) return;
    const radius = Math.max(3, Math.min(8, r.w * .08));
    ctx.save();
    roundedPath(ctx, r.x, r.y, r.w, r.h, radius);
    ctx.clip();
    ctx.fillStyle = 'rgba(32,95,124,.12)';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    drawStatusBadge(ctx, r, 'immune');
    ctx.restore();
  }

  function drawFlowerKingCardOverlay(ctx, r){
    if(!ctx || !r) return;
    const phase = (Math.sin((Date.now() % 2800) / 2800 * Math.PI * 2) + 1) / 2;
    const radius = Math.max(3, Math.min(8, r.w * .08));
    const baseSize = Math.max(60, Math.min(104, r.w * .88));
    const size = baseSize * (.94 + phase * .09);
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    ctx.save();
    roundedPath(ctx, r.x, r.y, r.w, r.h, radius);
    ctx.clip();
    ctx.globalAlpha = .44 + phase * .44;
    ctx.fillStyle = 'rgba(164,126,25,.10)';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = 'rgba(255,224,106,.99)';
    ctx.lineWidth = Math.max(2.4, size * .044);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(255,224,106,.66)';
    ctx.shadowBlur = 7 + phase * 7;
    ctx.translate(cx - size / 2, cy - size / 2);
    ctx.scale(size / 64, size / 64);
    // LJ-01: one balanced five-petal heraldic flower. Repeating one petal
    // keeps the mark symmetrical and readable at the board-card size.
    ctx.lineWidth = 2.8;
    for(let petal = 0; petal < 5; petal += 1){
      ctx.save();
      ctx.translate(32, 32);
      ctx.rotate(petal * Math.PI * 2 / 5);
      ctx.translate(-32, -32);
      ctx.beginPath();
      ctx.moveTo(32, 27);
      ctx.bezierCurveTo(25, 22, 24, 13, 32, 7);
      ctx.bezierCurveTo(40, 13, 39, 22, 32, 27);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }
    ctx.beginPath();
    ctx.moveTo(32, 25);
    ctx.lineTo(39, 32);
    ctx.lineTo(32, 39);
    ctx.lineTo(25, 32);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  function drawStatusBadge(ctx, r, kind){
    const suppressed = kind === 'suppressed';
    const size = Math.max(60, Math.min(104, r.w * .88));
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    ctx.save();
    ctx.shadowColor = suppressed ? 'rgba(154,108,218,.42)'
      : kind === 'negated' ? 'rgba(235,135,45,.40)'
      : kind === 'snowball' ? 'rgba(138,224,255,.48)'
      : kind === 'marked' ? 'rgba(190,92,112,.34)'
      : kind === 'blocked' ? 'rgba(154,108,218,.38)'
      : 'rgba(108,208,226,.34)';
    ctx.shadowBlur = Math.max(6, size * .18);
    if(suppressed) drawSuppressionLockIcon(ctx, cx, cy, size);
    else if(kind === 'snowball') drawSnowballFightIcon(ctx, cx, cy, size);
    else if(kind === 'marked') drawMarkedForDeathIcon(ctx, cx, cy, size);
    else if(kind === 'blocked') drawBlockedActionIcon(ctx, cx, cy, size);
    else if(kind === 'immune') drawImmuneShieldIcon(ctx, cx, cy, size);
    else drawNegationBrokenLinkIcon(ctx, cx, cy, size);
    ctx.restore();
  }

  function drawSnowballFightIcon(ctx, cx, cy, size){
    const radius = size * .34;
    const branchStart = radius * .54;
    const branchLength = radius * .24;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.strokeStyle = 'rgba(222,248,255,.98)';
    ctx.lineWidth = Math.max(2.4, size * .064);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for(let arm = 0; arm < 6; arm++){
      const angle = arm * Math.PI / 3 - Math.PI / 2;
      const dx = Math.cos(angle);
      const dy = Math.sin(angle);
      ctx.beginPath();
      ctx.moveTo(-dx * radius, -dy * radius);
      ctx.lineTo(dx * radius, dy * radius);
      ctx.stroke();
      const bx = dx * branchStart;
      const by = dy * branchStart;
      const left = angle + Math.PI * .76;
      const right = angle - Math.PI * .76;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(left) * branchLength, by + Math.sin(left) * branchLength);
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(right) * branchLength, by + Math.sin(right) * branchLength);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(222,248,255,.98)';
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(2.2, size * .048), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Cache only the static paths and their blur. The caller still animates
  // opacity, clipping, size and position on the board.
  const flashSprites=new Map();
  function drawEffectFlashIcon(ctx,cx,cy,size,kind){
    if(!ctx.getTransform || !ctx.drawImage || typeof document==='undefined')return paintFlashIcon(ctx,cx,cy,size,kind);
    const scale=Math.min(3,Math.max(1,Math.abs(ctx.getTransform().a)));
    const pixels=Math.round(size*scale),key=kind+':'+pixels;
    let sprite=flashSprites.get(key);
    if(!sprite){
      sprite=document.createElement('canvas');
      sprite.width=sprite.height=pixels+48;
      const pen=sprite.getContext('2d',{willReadFrequently:true});
      if(!pen)return paintFlashIcon(ctx,cx,cy,size,kind);
      paintFlashIcon(pen,sprite.width/2,sprite.height/2,pixels,kind);
      if(flashSprites.size>=48)flashSprites.delete(flashSprites.keys().next().value);
      flashSprites.set(key,sprite);
    }
    const side=sprite.width/scale;
    ctx.drawImage(sprite,cx-side/2,cy-side/2,side,side);
  }

  function paintFlashIcon(ctx, cx, cy, size, kind){
    const s = size / 64;
    const palette = getEffectFlashPalette(kind);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.translate(-32, -32);
    ctx.strokeStyle = palette.color;
    ctx.fillStyle = palette.color;
    ctx.lineWidth = 4.4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = palette.glow;
    ctx.shadowBlur = 9;
    if(kind==='societal_parasite'){
      ctx.stroke(new Path2D('M25 19 19 7l13 4 13-4-6 12M22 20h20M25 21C-3 43 8 58 32 57S67 43 39 21M39 31H29a4 4 0 0 0 0 8h6a4 4 0 0 1 0 8H25M32 27v24'));
      ctx.restore();
      return;
    }
    const line = function(points, close){
      if(!points || !points.length) return;
      ctx.beginPath();
      ctx.moveTo(points[0][0], points[0][1]);
      for(let i=1;i<points.length;i++) ctx.lineTo(points[i][0], points[i][1]);
      if(close) ctx.closePath();
      ctx.stroke();
    };
    const circle = function(x,y,r){ ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.stroke(); };
    const dot = function(x,y,r){ ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill(); };

    if(kind === 'military_blockade') {
      line([[8,22],[56,22],[56,39],[8,39]],true);
      line([[15,39],[11,55]],false);line([[49,39],[53,55]],false);
      for(let x=13;x<50;x+=14) line([[x,36],[x+9,25]],false);
    }else if(kind === 'revolutionary_spirit') {
      ctx.stroke(new Path2D('M25 39H40L36 56H29Z M24 34C9 22 28 17 28 5C43 12 53 25 40 34 M30 31C23 24 35 21 34 15C43 24 40 29 36 32'));
    }else if(kind === 'don_julio_dice') {
      ctx.lineWidth=3.8;
      line([[10,19],[32,7],[54,19],[54,45],[32,57],[10,45]],true);
      line([[10,19],[32,31],[54,19]],false);
      line([[32,31],[32,57]],false);
      dot(32,19,2.5);
      dot(18,30,2.4);dot(24,44,2.4);
      dot(40,32,2.4);dot(47,28,2.4);dot(40,46,2.4);dot(47,42,2.4);
    }else if(kind === 'sebastian_fish') {
      ctx.translate(.5,.5);
      ctx.lineWidth=3.8;
      ctx.beginPath();ctx.moveTo(17,32);
      ctx.bezierCurveTo(28,13,47,13,58,32);
      ctx.bezierCurveTo(47,51,28,51,17,32);ctx.closePath();ctx.stroke();
      line([[17,32],[5,21],[5,43],[17,32]],false);
      line([[28,21],[34,12],[40,20]],false);
      line([[28,43],[35,51],[40,44]],false);
      ctx.beginPath();ctx.moveTo(44,23);ctx.quadraticCurveTo(37,32,44,41);ctx.stroke();
      dot(49,29,2);
    } else if(kind === 'maja_tank') {
      ctx.lineWidth=4.2;
      ctx.beginPath();ctx.roundRect(9,34,46,18,9);ctx.stroke();
      line([[14,33],[20,23],[43,23],[50,33]],false);
      line([[26,23],[26,15],[39,15],[44,23]],false);
      line([[40,18],[58,18]],false);
      circle(21,43,3);circle(32,43,3);circle(43,43,3);
    } else if(kind === 'jorge_pineapple') {
      ctx.translate(32,32);
      ctx.scale(1.3,1.3);
      ctx.translate(-32,-32);
      ctx.lineWidth = 3.6;
      line([[32,20],[20,11],[28,15],[27,6],[33,15],[39,6],[37,15],[46,11],[34,20]],false);
      ctx.beginPath();ctx.ellipse(32,39,15,20,0,0,Math.PI*2);ctx.stroke();
      ctx.save();ctx.beginPath();ctx.ellipse(32,39,14,19,0,0,Math.PI*2);ctx.clip();
      ctx.lineWidth = 2.2;
      for(let offset=-24;offset<=24;offset+=10){
        line([[11,22+offset],[53,54+offset]],false);
        line([[53,22+offset],[11,54+offset]],false);
      }
      ctx.restore();
    } else if(kind === 'jake_burger') {
      ctx.lineWidth = 4;
      line([[10,27],[14,14],[23,8],[32,6],[41,8],[50,14],[54,27]],false);
      line([[10,27],[8,37],[10,48]],false);
      line([[54,27],[56,37],[54,48]],false);
      line([[10,30],[54,30]],false);
      line([[11,36],[21,42],[32,36],[43,42],[53,36]],false);
      line([[10,48],[20,51],[32,52],[44,51],[54,48],[51,57],[13,57],[10,48]],true);
      dot(23,16,1.7); dot(34,12,1.7); dot(43,19,1.7);
    } else if(kind === 'mark_menz_reality') {
      ctx.lineWidth = 3.4;
      circle(32,32,12);
      line([[32,8],[32,18]],false); line([[32,46],[32,56]],false);
      line([[8,32],[18,32]],false); line([[46,32],[56,32]],false);
      line([[15,15],[22,22]],false); line([[42,42],[49,49]],false);
      line([[49,15],[42,22]],false); line([[22,42],[15,49]],false);
    } else if(kind === 'mark_menz_third_great_war') {
      ctx.lineWidth = 3.2;
      circle(32,32,22);
      line([[32,13],[36,21],[32,25],[28,21],[32,13]],true);
      ctx.lineWidth = 4;
      line([[32,25],[32,46]],false); line([[24,31],[40,31]],false); line([[28,46],[36,46]],false);
      ctx.lineWidth = 2.8;
      line([[18,22],[24,28]],false); line([[46,22],[40,28]],false);
      line([[18,42],[24,36]],false); line([[46,42],[40,36]],false);
    } else if(kind === 'mark_menz_expanded_worlds') {
      ctx.lineWidth = 3.6;
      line([[32,8],[56,52],[8,52],[32,8]],true);
      ctx.lineWidth = 3;
      line([[32,50],[19.5,33],[44.5,33],[32,50]],true);
      ctx.lineWidth = 2.2;
      circle(32,39.5,4);
    } else if(kind === 'mark_menz_eventide') {
      ctx.lineWidth = 3.2;
      line([[32,8],[37,27],[56,32],[37,37],[32,56],[27,37],[8,32],[27,27],[32,8]],true);
      ctx.lineWidth = 2.6;
      circle(32,32,7);
    } else if(kind === 'yokai_judgement') {
      line([[16,18],[9,4],[27,12]],false);line([[48,18],[55,4],[37,12]],false);
      line([[12,23],[22,15],[32,11],[42,15],[52,23],[48,48],[32,59],[16,48],[12,23]],false);
      line([[16,31],[23,27],[30,33],[16,37]],false);line([[48,31],[41,27],[34,33],[48,37]],false);
      line([[32,38],[28,44],[36,44],[32,38]],false);
    } else if(kind === 'fua_tulip') {
      ctx.stroke(new Path2D('M16 10L26 19L32 7L38 19L48 10Q50 34 32 34Q14 34 16 10Z M32 34V56Q14 56 9 39Q24 39 32 56Q50 56 55 39Q40 39 32 56'));
    } else if(kind === 'elemental_mastery') {
      circle(32,32,25);
      line([[32,7],[27,15],[32,23],[37,15],[32,7]],false);
      line([[57,32],[49,27],[41,32],[49,37],[57,32]],false);
      line([[32,57],[37,49],[32,41],[27,49],[32,57]],false);
      line([[7,32],[15,37],[23,32],[15,27],[7,32]],false);
      line([[32,23],[36,32],[32,41],[28,32],[32,23]],false);
    } else if(kind === 'specter_ghost') {
      ctx.beginPath();
      ctx.moveTo(17,49); ctx.lineTo(17,29); ctx.bezierCurveTo(17,15,25,9,32,9); ctx.bezierCurveTo(41,9,48,17,48,29);
      ctx.lineTo(48,50); ctx.lineTo(41,44); ctx.lineTo(35,51); ctx.lineTo(29,44); ctx.lineTo(23,51); ctx.closePath(); ctx.stroke();
      circle(27,28,2); circle(38,28,2);
    } else if(kind === 'kvetka_ballad') {
      line([[38,11],[38,43]],false); line([[38,12],[52,16],[52,27],[38,23]],true);
      ctx.beginPath(); ctx.ellipse(25,46,11,7,-.15,0,Math.PI*2); ctx.stroke();
    } else if(kind === 'marie_deterrence') {
      line([[14,15],[50,15],[50,30],[47,40],[40,49],[32,55],[24,49],[17,40],[14,30]],true);
      line([[21,34],[43,34]],false); line([[25,26],[39,26]],false); line([[32,18],[32,47]],false);
    } else if(kind === 'anicka_voyager_boat') {
      ctx.lineWidth = 3.35;
      line([[25,20],[13,49],[25,49]],false);
      line([[40,26],[51,49],[40,49]],false);
      ctx.lineWidth = 3.25;
      line([[23,51],[45,51]],false);
      ctx.lineWidth = 4.25;
      ctx.beginPath();
      ctx.moveTo(9,61);
      ctx.bezierCurveTo(21,68,44,68,56,61);
      ctx.lineTo(47,71);
      ctx.lineTo(18,71);
      ctx.closePath();
      ctx.stroke();
      ctx.fillStyle = 'rgba(190,246,255,.98)';
      ctx.fillRect(29.2,13,6.6,47);
      ctx.fillStyle = 'rgba(228,253,255,.82)';
      ctx.fillRect(31.1,15,2.8,43);
      ctx.lineWidth = 2.35;
      ctx.strokeStyle = 'rgba(142,231,255,.88)';
      ctx.beginPath();
      ctx.moveTo(14,76);
      ctx.bezierCurveTo(20,78,26,78,32,76);
      ctx.bezierCurveTo(38,74,44,74,50,76);
      ctx.stroke();
      ctx.lineWidth = 1.95;
      ctx.strokeStyle = 'rgba(142,231,255,.72)';
      ctx.beginPath();
      ctx.moveTo(20,81);
      ctx.bezierCurveTo(24,82,28,82,32,81);
      ctx.bezierCurveTo(36,80,40,80,44,81);
      ctx.stroke();
      ctx.strokeStyle = palette.color;
      ctx.fillStyle = palette.color;
      ctx.lineWidth = 4.4;
    } else if(kind === 'joie_thousand_reel') {
      ctx.lineWidth = 4.2;
      roundedPath(ctx, 10, 10, 44, 44, 9);
      ctx.stroke();
      circle(32,32,11);
      dot(45,19,3.2);
    } else if(kind === 'bh04_selva_paradise') {
      ctx.lineWidth = 4.8;
      line([[32,6],[39,24],[59,32],[39,40],[32,58],[25,40],[5,32],[25,24],[32,6]],true);
      line([[32,19],[40,32],[32,45],[24,32],[32,19]],true);
    } else if(kind === 'bh07_overclock') {
      ctx.lineWidth = 4.2;
      roundedPath(ctx, 16, 16, 32, 32, 7);
      ctx.stroke();
      roundedPath(ctx, 25, 25, 14, 14, 2.5);
      ctx.stroke();
      line([[16,22],[8,22]],false); line([[16,32],[8,32]],false); line([[16,42],[8,42]],false);
      line([[48,22],[56,22]],false); line([[48,32],[56,32]],false); line([[48,42],[56,42]],false);
      line([[22,16],[22,8]],false); line([[32,16],[32,8]],false); line([[42,16],[42,8]],false);
      line([[22,48],[22,56]],false); line([[32,48],[32,56]],false); line([[42,48],[42,56]],false);
      line([[32,26],[32,33]],false);
      ctx.beginPath();
      ctx.moveTo(27,31);
      ctx.bezierCurveTo(25,34,26,39,29,41);
      ctx.bezierCurveTo(32,43,37,43,39,40);
      ctx.bezierCurveTo(41,37,41,33,37,31);
      ctx.stroke();
    } else if(kind === 'bh08_mischief') {
      ctx.lineWidth = 4.2;
      circle(32,32,24);
      ctx.beginPath();
      ctx.moveTo(20,27);
      ctx.bezierCurveTo(24,23,28,23,32,27);
      ctx.stroke();
      line([[48,25],[42,28],[48,31]],false);
      line([[21,38],[48,38]],false);
      ctx.beginPath();
      ctx.moveTo(21,38);
      ctx.bezierCurveTo(28,50,41,50,48,38);
      ctx.stroke();
    } else if(kind === 'santiago_bloody_knife') {
      ctx.lineWidth = 3.6;
      ctx.lineJoin = 'round';
      line([[18,7],[30,7],[33,21],[22,27],[18,7]],true);
      line([[34,7],[46,7],[42,27],[31,21],[34,7]],true);
      circle(32,40,16);
      ctx.lineWidth = 1.8;
      line([[20,28],[28,36],[27,41],[36,43],[44,53]],false);
    } else if(kind === 'boleslaw_exclaim') {
      ctx.lineWidth = 7.5;
      ctx.lineCap = 'round';
      [[18,13,20,40],[32,11,32,40],[46,13,44,40]].forEach(function(mark){
        ctx.beginPath();
        ctx.moveTo(mark[0], mark[1]);
        ctx.lineTo(mark[2], mark[3]);
        ctx.stroke();
      });
      [[20,52],[32,52],[44,52]].forEach(function(dot){
        ctx.beginPath();
        ctx.arc(dot[0], dot[1], 4.5, 0, Math.PI * 2);
        ctx.fillStyle = palette.color;
        ctx.fill();
      });
    } else if(kind === 'jimmy_wrath') {
      ctx.lineWidth = 4.2;
      line([[10,14],[19,6],[45,6],[54,14],[58,33],[50,53],[40,64],[24,64],[13,53],[6,33],[10,14]],true);
      line([[13,24],[27,29]],false); line([[55,24],[40,29]],false);
      line([[16,34],[26,34]],false); line([[38,34],[48,34]],false);
      line([[17,48],[46,48],[41,55],[23,55],[17,48]],true);
      ctx.lineWidth = 2.9;
      line([[27,48],[27,55]],false); line([[37,48],[37,55]],false);
      ctx.lineWidth = 4.4;
    } else if(kind === 'sebastyen_visegrad') {
      ctx.lineWidth = 2.7;
      circle(32,32,27);
      ctx.lineWidth = 2.8;
      line([[7,23],[32,45],[57,23]],false); line([[32,45],[32,58]],false);
      ctx.lineWidth = 2.35;
      line([[32,13],[38,19],[32,25],[26,19],[32,13]],true);
      line([[19,19],[25,14],[32,19],[25,24],[19,19]],true);
      line([[45,19],[39,14],[32,19],[39,24],[45,19]],true);
      ctx.lineWidth = 4.4;
    } else if(kind === 'bh17_crushing_momentum') {
      // JE-06: a heavy downward arrow compressing into a broad weight.
      // Every secondary edge reinforces the direction of motion.
      ctx.lineWidth = 4;
      line([[27,5],[37,5],[37,30],[46,30],[32,45],[18,30],[27,30],[27,5]],true);
      ctx.lineWidth = 3.5;
      line([[15,49],[49,49],[44,58],[20,58],[15,49]],true);
      ctx.lineWidth = 4.4;
    } else if(kind === 'bh18_genesis_inceldom') {
      ctx.lineWidth = 4;
      line([[32,7],[51,27],[39,27],[51,39],[32,57],[13,39],[25,39],[13,27],[32,7]],true);
      ctx.lineWidth = 3.4;
      line([[32,23],[41,32],[32,41],[23,32],[32,23]],true);
      ctx.lineWidth = 4.4;
    } else if(kind === 'bh19_high_t') {
      ctx.lineWidth = 3.5;
      line([[20,6],[44,6],[51,18],[44,30],[20,30],[13,18],[20,6]],true);
      line([[20,34],[44,34],[51,46],[44,58],[20,58],[13,46],[20,34]],true);
      circle(32,32,4.5);
      ctx.save();
      ctx.shadowBlur = 0;
      ctx.font = '700 10px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(localizeCanvasText('Zn'),32,18.5);
      ctx.fillText(localizeCanvasText('Mg'),32,46.5);
      ctx.restore();
      ctx.lineWidth = 4.4;
    } else if(kind === 'bh15_chinese_macarthur') {
      // HL-A01: classic teardrop aviators. Kept as canvas geometry so the
      // selected glyph stays crisp at every board-card render scale.
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(7,18); ctx.lineTo(28,18); ctx.lineTo(27,35);
      ctx.bezierCurveTo(26,45,21,51,15,51);
      ctx.bezierCurveTo(8,51,6,42,6,33); ctx.closePath(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(36,18); ctx.lineTo(57,18); ctx.lineTo(58,33);
      ctx.bezierCurveTo(58,42,55,51,49,51);
      ctx.bezierCurveTo(42,51,37,45,36,35); ctx.closePath(); ctx.stroke();
      line([[28,23],[32,20],[36,23]],false);
      line([[7,20],[1,16]],false); line([[57,20],[63,16]],false);
      ctx.lineWidth = 2.5;
      line([[13,27],[20,23]],false); line([[43,27],[50,23]],false);
      ctx.lineWidth = 4.4;
    } else if(kind === 'bh16_storm_blades') {
      // LH-02: exactly two crossed Chinese jian with one open center diamond.
      // The reduced blade count preserves the storm-of-blades identity while
      // removing the dense three-way intersection of the previous mark.
      const drawJian = function(angle){
        ctx.save();
        ctx.translate(32,32);
        ctx.rotate(angle);
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(0,-29); ctx.lineTo(4,-22); ctx.lineTo(3,13);
        ctx.lineTo(0,18); ctx.lineTo(-3,13); ctx.lineTo(-4,-22);
        ctx.closePath(); ctx.stroke();
        ctx.lineWidth = 3.1;
        ctx.beginPath();
        ctx.moveTo(-9,13); ctx.quadraticCurveTo(0,9,9,13);
        ctx.lineTo(6,17); ctx.lineTo(-6,17); ctx.closePath(); ctx.stroke();
        ctx.lineWidth = 2.7;
        line([[0,17],[0,27]],false); line([[-3,20],[3,20]],false); line([[-3,27],[3,27]],false);
        ctx.restore();
      };
      drawJian(-Math.PI / 4);
      drawJian(Math.PI / 4);
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(32,27); ctx.lineTo(37,32); ctx.lineTo(32,37); ctx.lineTo(27,32); ctx.closePath();
      ctx.stroke();
      ctx.lineWidth = 4.4;
    } else if(kind === 'movement_boot' || kind === 'rozsi_dance') {
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(25,15); ctx.lineTo(43,15); ctx.bezierCurveTo(40,25,40,33,43,41);
      ctx.lineTo(57,45); ctx.bezierCurveTo(61,46,63,49,63,53); ctx.lineTo(63,58); ctx.lineTo(12,58);
      ctx.lineTo(12,50); ctx.lineTo(24,50); ctx.lineTo(24,38); ctx.bezierCurveTo(24,31,24,24,25,15);
      ctx.stroke();
      line([[28,25],[39,25]],false); line([[14,58],[62,58]],false);
      ctx.lineWidth = 2.75;
      line([[17,50],[26,50],[26,58]],false); line([[8,24],[1,24]],false); line([[11,32],[1,32]],false); line([[13,40],[4,40]],false);
      ctx.lineWidth = 4.4;
    } else if(kind === 'british_union_jack') {
      ctx.lineWidth = 3.15;
      ctx.beginPath();
      ctx.moveTo(13,14);
      ctx.lineTo(51,14);
      ctx.lineTo(51,38);
      ctx.bezierCurveTo(47,48,40,55,32,59);
      ctx.bezierCurveTo(24,55,17,48,13,38);
      ctx.closePath();
      ctx.stroke();
      ctx.lineWidth = 4.2;
      line([[15,33],[32,19],[49,33]],false);
      line([[16,44],[32,31],[48,44]],false);
      ctx.lineWidth = 2.25;
      line([[24,52],[40,52]],false);
    } else if(kind === 'oathbound_crescent') {
      ctx.lineWidth = 4.2;
      ctx.beginPath(); ctx.moveTo(32,0); ctx.lineTo(39,10); ctx.lineTo(36,41); ctx.lineTo(28,41); ctx.lineTo(25,10); ctx.closePath(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(17,47); ctx.bezierCurveTo(25,55,39,55,47,47); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(17,47); ctx.bezierCurveTo(22,40,42,40,47,47); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(27,52); ctx.lineTo(37,52); ctx.lineTo(37,67); ctx.lineTo(27,67); ctx.closePath(); ctx.stroke();
      ctx.lineWidth = 4.4;
    } else if(kind === 'isaac_beaker') {
      ctx.lineWidth = 4.2;
      line([[24,9],[40,9]],false);
      ctx.beginPath(); ctx.moveTo(27,9); ctx.lineTo(27,26); ctx.lineTo(15,49); ctx.bezierCurveTo(13,53,16,56,21,56);
      ctx.lineTo(43,56); ctx.bezierCurveTo(48,56,51,53,49,49); ctx.lineTo(37,26); ctx.lineTo(37,9); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(19,43); ctx.bezierCurveTo(27,40,36,46,45,43); ctx.stroke();
      dot(28,47,2); dot(39,38,2);
    } else if(kind === 'coord_anne_trio') {
      ctx.lineWidth = 4.2;
      circle(32,13,6); circle(13,47,6); circle(51,47,6);
      line([[29,19],[16,41]],false); line([[35,19],[48,41]],false); line([[19,47],[45,47]],false);
    } else if(kind === 'coord_kvetka_bloom') {
      ctx.lineWidth = 4.2;
      circle(32,32,6);
      ctx.beginPath(); ctx.moveTo(32,26); ctx.bezierCurveTo(27,16,30,9,32,7); ctx.bezierCurveTo(37,12,39,19,32,26); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(38,32); ctx.bezierCurveTo(48,27,55,30,57,32); ctx.bezierCurveTo(52,37,45,39,38,32); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(32,38); ctx.bezierCurveTo(37,48,34,55,32,57); ctx.bezierCurveTo(27,52,25,45,32,38); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(26,32); ctx.bezierCurveTo(16,37,9,34,7,32); ctx.bezierCurveTo(12,27,19,25,26,32); ctx.stroke();
    } else if(kind === 'coord_cathy_cardigan') {
      ctx.lineWidth = 4.2;
      line([[23,10],[32,18],[41,10],[53,18],[47,30],[47,56],[17,56],[17,30],[11,18],[23,10],[21,24],[32,18],[43,24],[41,10]],false);
      line([[32,18],[32,56]],false); dot(36,31,1.8); dot(36,40,1.8); dot(36,49,1.8);
    } else if(kind === 'coord_felicyta_eagle') {
      ctx.lineWidth = 4.2;
      ctx.beginPath(); ctx.moveTo(10,29); ctx.bezierCurveTo(20,28,26,32,32,41); ctx.bezierCurveTo(38,32,44,28,54,29);
      ctx.bezierCurveTo(50,39,43,46,32,52); ctx.bezierCurveTo(21,46,14,39,10,29); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(18,25); ctx.bezierCurveTo(23,18,28,15,32,11); ctx.bezierCurveTo(36,15,41,18,46,25); ctx.stroke();
      line([[18,25],[18,29]],false); line([[46,25],[46,29]],false); line([[29,28],[32,25],[35,28]],false);
    } else if(kind === 'coord_zsofia_river') {
      ctx.lineWidth = 4.2;
      circle(32,32,24);
      [[20],[32],[44]].forEach(function(yArr){
        const y = yArr[0];
        ctx.beginPath(); ctx.moveTo(11,y); ctx.bezierCurveTo(18,y-6,25,y+6,32,y); ctx.bezierCurveTo(39,y-6,46,y+6,53,y); ctx.stroke();
      });
    } else if(kind === 'coord_jeremiah_snowseal') {
      ctx.lineWidth = 4.2;
      circle(32,32,24);
      line([[13,47],[32,13],[51,47]],false);
      ctx.beginPath(); ctx.moveTo(17.5,39); ctx.bezierCurveTo(21,35,24,44,28,39); ctx.bezierCurveTo(31,34,34,45,38,39); ctx.bezierCurveTo(41,35,44,42,46.5,39); ctx.stroke();
    } else if(kind === 'coord_heyward_compass') {
      ctx.lineWidth = 4.2;
      circle(32,32,23);
      line([[32,15],[38,26],[49,32],[38,38],[32,49],[26,38],[15,32],[26,26],[32,15]],true);
      circle(32,32,5);
    } else if(kind === 'coord_postmodern_dylan') {
      ctx.lineWidth = 4.2;
      line([[32,9],[54,32],[32,55],[10,32],[32,9]],true);
      line([[32,19],[44,32],[32,45],[20,32],[32,19]],true);
      line([[10,32],[20,32]],false); line([[44,32],[54,32]],false);
    } else if(kind === 'czechoslovak_maroon_knights') {
      // Selected design 08F: Crown Lance order crest.
      ctx.lineWidth = 4.2;
      line([[32,7],[56,31],[32,57],[8,31],[32,7]],true);
      line([[18,31],[46,31]],false);
      line([[24,24],[32,14],[40,24],[32,32],[24,24]],true);
      line([[32,32],[32,49]],false);
    } else if(kind === 'west_caribbea_marines') {
      // Selected Marines 01: clean anchor/wave insignia.
      ctx.lineWidth = 4.2;
      line([[32,7],[32,49]],false); line([[17,20],[47,20]],false);
      ctx.beginPath(); ctx.moveTo(9,39); ctx.bezierCurveTo(18,57,46,57,55,39); ctx.stroke();
      line([[10,48],[5,41]],false); line([[54,48],[59,41]],false);
      circle(32,10,3.5);
    } else if(kind === 'zimbabwean_honor_guard') {
      // Selected Honor Guard 05: linked affiliation diamonds.
      ctx.lineWidth = 4.1;
      line([[9,31],[21,31],[30,16],[39,31],[52,31]],false);
      line([[9,42],[21,42],[30,57],[39,42],[52,42]],false);
      line([[21,31],[21,42]],false); line([[39,31],[39,42]],false);
    } else if(kind === 'soviet_grenadiers') {
      // Selected regimental spearhead: a disciplined pre-damage marker.
      ctx.lineWidth = 4.2;
      line([[32,7],[32,43]],false); line([[25,16],[32,7],[39,16]],false);
      line([[15,40],[32,51],[49,40]],false); line([[19,51],[32,59],[45,51]],false);
      line([[21,29],[43,29]],false);
    } else if(kind === 'alexander_hellenic_glory') {
      // Selected Alexander 06: Hellenic sun, kept deliberately spare.
      ctx.lineWidth = 3.5;
      circle(32,32,10);
      for(let arm=0; arm<8; arm++){
        const angle = arm * Math.PI / 4;
        const x1 = 32 + Math.cos(angle) * 16;
        const y1 = 32 + Math.sin(angle) * 16;
        const x2 = 32 + Math.cos(angle) * 27;
        const y2 = 32 + Math.sin(angle) * 27;
        line([[x1,y1],[x2,y2]],false);
      }
      dot(32,32,3.2);
    } else if(kind === 'rozsi_hungarian_crest') {
      // Crowned double cross: Rozsi's Morale-contribution crest, deliberately
      // distinct from the movement boot used by his original movement passive.
      ctx.lineWidth = 3.6;
      line([[32,13],[32,47]],false);
      line([[22,22],[42,22]],false);
      line([[25,31],[39,31]],false);
      line([[18,47],[46,47],[42,56],[22,56],[18,47]],true);
      line([[19,47],[14,34],[24,41],[32,32],[40,41],[50,34],[45,47]],false);
      circle(14,32,2.2); circle(32,29,2.2); circle(50,32,2.2);
    } else if(kind === 'phil_crown') {
      line([[12,21],[22,40],[32,18],[42,40],[52,21],[48,49],[16,49]],true);
      line([[17,43],[47,43]],false); circle(12,19,2); circle(32,16,2); circle(52,19,2);
    } else if(kind === 'wintertide') {
      ctx.lineWidth = 3.4;
      for(let arm=0;arm<6;arm++){
        ctx.save();
        ctx.translate(32,32);
        ctx.rotate(arm*Math.PI/3);
        line([[0,0],[0,-27]],false);
        line([[0,-21],[-4,-16]],false);
        line([[0,-21],[4,-16]],false);
        line([[0,-12],[-3.5,-8]],false);
        line([[0,-12],[3.5,-8]],false);
        ctx.restore();
      }
      ctx.beginPath(); ctx.arc(32,32,3.2,0,Math.PI*2); ctx.fill();
    } else if(kind === 'idyllic_polish_village') {
      ctx.lineWidth = 3.2;
      for(let arm=0;arm<8;arm++){
        ctx.save();
        ctx.translate(32,32);
        ctx.rotate(arm*Math.PI/4);
        line([[0,-6],[0,-24]],false);
        line([[0,-20],[-4,-15]],false);
        line([[0,-20],[4,-15]],false);
        ctx.restore();
      }
      line([[32,25],[39,32],[32,39],[25,32],[32,25]],true);
    } else if(kind === 'maria_target') {
      circle(32,32,16); circle(32,32,6);
      line([[32,8],[32,19]],false); line([[32,45],[32,56]],false); line([[8,32],[19,32]],false); line([[45,32],[56,32]],false);
    } else if(kind === 'jose_clock') {
      ctx.lineWidth = 4.2; circle(32,32,22); line([[32,18],[32,32],[42,38]],false);
    } else if(kind === 'alpine_engineer_proc') {
      // G-01: a clean, centered engineer's gear with no secondary markings.
      ctx.lineWidth = 4.2;
      line([[32,6],[37,14],[46,13],[48,22],[56,27],[52,32],[56,37],[48,42],[46,51],[37,50],[32,58],[27,50],[18,51],[16,42],[8,37],[12,32],[8,27],[16,22],[18,13],[27,14],[32,6]],true);
      circle(32,32,10);
    } else if(kind === 'rivera_crest') {
      circle(32,32,20); line([[32,14],[32,50]],false); line([[14,32],[50,32]],false);
      line([[21,21],[43,43]],false); line([[43,21],[21,43]],false);
    } else {
      // Fallback effect crest.
      line([[32,10],[48,17],[46,38],[32,54],[18,38],[16,17]],true);
      line([[19,24],[28,20],[32,28],[36,20],[45,24]],false); line([[32,28],[32,43]],false);
      line([[24,37],[32,43],[40,37]],false);
    }
    ctx.restore();
  }

  function drawSuppressionLockIcon(ctx, cx, cy, size){
    const bodyW = size * .44;
    const bodyH = size * .31;
    const bodyX = cx - bodyW / 2;
    const bodyY = cy - size * .05;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(242,226,255,.98)';
    ctx.lineWidth = Math.max(2.3, size * .075);
    ctx.beginPath();
    ctx.moveTo(cx - size * .156, bodyY);
    ctx.lineTo(cx - size * .156, cy - size * .14);
    ctx.quadraticCurveTo(cx - size * .156, cy - size * .30, cx, cy - size * .30);
    ctx.quadraticCurveTo(cx + size * .156, cy - size * .30, cx + size * .156, cy - size * .14);
    ctx.lineTo(cx + size * .156, bodyY);
    ctx.stroke();
    roundedPath(ctx, bodyX, bodyY, bodyW, bodyH, Math.max(4, size * .08));
    ctx.stroke();
    ctx.lineWidth = Math.max(2, size * .065);
    ctx.beginPath();
    ctx.moveTo(cx - size * .078, bodyY + bodyH * .50);
    ctx.lineTo(cx + size * .078, bodyY + bodyH * .50);
    ctx.stroke();
    ctx.restore();
  }

  function drawNegationBrokenLinkIcon(ctx, cx, cy, size){
    function px(v){ return cx + (v - 32) / 64 * size; }
    function py(v){ return cy + (v - 32) / 64 * size; }
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(255,202,124,.98)';
    ctx.lineWidth = Math.max(2.5, size * .0875);
    ctx.beginPath();
    ctx.moveTo(px(21), py(34));
    ctx.bezierCurveTo(px(16), py(29), px(16), py(21), px(21), py(16));
    ctx.bezierCurveTo(px(26), py(11), px(34), py(11), px(39), py(16));
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(px(43), py(30));
    ctx.bezierCurveTo(px(48), py(35), px(48), py(43), px(43), py(48));
    ctx.bezierCurveTo(px(38), py(53), px(30), py(53), px(25), py(48));
    ctx.stroke();
    ctx.lineWidth = Math.max(2.8, size * .09);
    ctx.beginPath();
    ctx.moveTo(px(20), py(48));
    ctx.lineTo(px(48), py(20));
    ctx.stroke();
    ctx.restore();
  }

  function drawImmuneShieldIcon(ctx, cx, cy, size){
    function px(v){ return cx + (v - 32) / 64 * size; }
    function py(v){ return cy + (v - 32) / 64 * size; }
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(214,246,255,.96)';
    ctx.lineWidth = Math.max(2.5, size * .082);
    ctx.beginPath();
    ctx.moveTo(px(32), py(9));
    ctx.lineTo(px(49), py(17));
    ctx.lineTo(px(49), py(31));
    ctx.bezierCurveTo(px(49), py(43), px(42), py(51), px(32), py(56));
    ctx.bezierCurveTo(px(22), py(51), px(15), py(43), px(15), py(31));
    ctx.lineTo(px(15), py(17));
    ctx.closePath();
    ctx.stroke();
    ctx.lineWidth = Math.max(2.1, size * .07);
    ctx.beginPath();
    ctx.moveTo(px(24), py(33));
    ctx.lineTo(px(30), py(39));
    ctx.lineTo(px(42), py(26));
    ctx.stroke();
    ctx.restore();
  }

  function drawMarkedForDeathIcon(ctx, cx, cy, size){
    function px(v){ return cx + (v - 32) / 64 * size; }
    function py(v){ return cy + (v - 32) / 64 * size; }
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(224,220,216,.96)';
    ctx.lineWidth = Math.max(2.4, size * .078);
    ctx.beginPath();
    ctx.moveTo(px(22), py(47));
    ctx.lineTo(px(22), py(39));
    ctx.bezierCurveTo(px(15), py(35), px(14), py(24), px(21), py(17));
    ctx.bezierCurveTo(px(27), py(10), px(37), py(10), px(43), py(17));
    ctx.bezierCurveTo(px(50), py(24), px(49), py(35), px(42), py(39));
    ctx.lineTo(px(42), py(47));
    ctx.lineTo(px(22), py(47));
    ctx.stroke();
    ctx.fillStyle = 'rgba(224,220,216,.96)';
    ctx.beginPath();
    ctx.arc(px(26), py(30), Math.max(2, size * .055), 0, Math.PI * 2);
    ctx.arc(px(38), py(30), Math.max(2, size * .055), 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = Math.max(2, size * .064);
    ctx.beginPath();
    ctx.moveTo(px(32), py(35));
    ctx.lineTo(px(29), py(40));
    ctx.lineTo(px(35), py(40));
    ctx.lineTo(px(32), py(35));
    ctx.moveTo(px(27), py(47));
    ctx.lineTo(px(27), py(52));
    ctx.moveTo(px(32), py(47));
    ctx.lineTo(px(32), py(53));
    ctx.moveTo(px(37), py(47));
    ctx.lineTo(px(37), py(52));
    ctx.stroke();
    ctx.restore();
  }

  function drawBlockedActionIcon(ctx, cx, cy, size){
    function px(v){ return cx + (v - 32) / 64 * size; }
    function py(v){ return cy + (v - 32) / 64 * size; }
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(238,222,255,.96)';
    ctx.lineWidth = Math.max(2.4, size * .06);
    ctx.beginPath();
    ctx.arc(cx, cy, size * .33, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = Math.max(3.2, size * .105);
    ctx.beginPath();
    ctx.moveTo(px(24), py(24));
    ctx.lineTo(px(40), py(40));
    ctx.moveTo(px(40), py(24));
    ctx.lineTo(px(24), py(40));
    ctx.stroke();
    ctx.restore();
  }

  function zoneScore(z, player){
    try {
      if(typeof window.isBh21ViewerConcealed === 'function' && window.isBh21ViewerConcealed()) return '?';
    } catch(e) {}
    try {
      if(typeof window.getCachedZoneScore === 'function') return window.getCachedZoneScore(z, player);
    } catch(e) {}
    return 0;
  }

  function drawCornerRails(ctx, r, color, alpha){
    const len = Math.max(24, Math.min(52, r.w * .09, r.h * .16));
    const inset = 8;
    ctx.save();
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.35;
    ctx.beginPath();
    ctx.moveTo(r.x + inset, r.y + len);
    ctx.lineTo(r.x + inset, r.y + inset);
    ctx.lineTo(r.x + len, r.y + inset);
    ctx.moveTo(r.x + r.w - len, r.y + inset);
    ctx.lineTo(r.x + r.w - inset, r.y + inset);
    ctx.lineTo(r.x + r.w - inset, r.y + len);
    ctx.moveTo(r.x + inset, r.y + r.h - len);
    ctx.lineTo(r.x + inset, r.y + r.h - inset);
    ctx.lineTo(r.x + len, r.y + r.h - inset);
    ctx.moveTo(r.x + r.w - len, r.y + r.h - inset);
    ctx.lineTo(r.x + r.w - inset, r.y + r.h - inset);
    ctx.lineTo(r.x + r.w - inset, r.y + r.h - len);
    ctx.stroke();
    ctx.restore();
  }

  function drawTopCornerRails(ctx, r, color, alpha){
    const len = Math.max(24, Math.min(42, r.w * .076));
    const inset = 15;
    const y = r.y + inset;
    ctx.save();
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.35;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(r.x + inset, r.y + len);
    ctx.lineTo(r.x + inset, y);
    ctx.lineTo(r.x + len, y);
    ctx.moveTo(r.x + r.w - len, y);
    ctx.lineTo(r.x + r.w - inset, y);
    ctx.lineTo(r.x + r.w - inset, r.y + len);
    ctx.stroke();
    ctx.restore();
  }

  function drawCellHatch(ctx, r, color){
    return;
  }

  function drawZonePanel(ctx, zone, zoneRect, headerRect, snapshot){
    if(document.getElementById('s-game')?.classList.contains('poster-raster-live')){
      const zi=Math.max(0,Math.min(2,Number(zone.z)||0)),tone=['#087884','#b27a12','#b12438'][zi],x=zoneRect.x,y=zoneRect.y,w=zoneRect.w,cx=x+w/2,roman=['I','II','III'][zi];
      const s0=zoneScore(zone.z,0),s1=zoneScore(zone.z,1),left=snapshot.viewer===1?s1:s0,right=snapshot.viewer===1?s0:s1;
      ctx.save();ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillStyle=zi===1?'#111':'#f6e9c8';ctx.font='900 12px "Arial Narrow",Arial';ctx.fillText(localizeCanvasText('REALM '+roman),cx,y+18);ctx.font='800 6px Arial';ctx.fillText(localizeCanvasText('FATE CONTROL'),cx,y+32);
      ctx.font='900 18px Georgia';ctx.fillStyle='#0b8c97';ctx.textAlign='left';ctx.fillText(localizeCanvasText(String(left)),x+30,y+27);ctx.fillStyle='#bd2c45';ctx.textAlign='right';ctx.fillText(localizeCanvasText(String(right)),x+w-30,y+27);ctx.restore();return;
    }
    if(document.getElementById('s-game')?.classList.contains('match-ui-v19-live')){
      const zi=Math.max(0,Math.min(2,Number(zone.z)||0)),tone=['#38d5df','#e5b94e','#f05a82'][zi],roman=['I','II','III'][zi],x=zoneRect.x,y=zoneRect.y,w=zoneRect.w,h=Math.max(0,zoneRect.h-4),cx=x+w/2;
      ctx.save();
      ctx.beginPath();ctx.moveTo(x+13,y);ctx.lineTo(x+w-13,y);ctx.lineTo(x+w,y+13);ctx.lineTo(x+w,y+h-13);ctx.lineTo(x+w-13,y+h);ctx.lineTo(x+13,y+h);ctx.lineTo(x,y+h-13);ctx.lineTo(x,y+13);ctx.closePath();
      const wash=ctx.createLinearGradient(x,y,x+w,y+h);wash.addColorStop(0,'rgba(5,20,31,.48)');wash.addColorStop(.5,'rgba(6,8,18,.16)');wash.addColorStop(1,'rgba(31,7,24,.34)');ctx.fillStyle=wash;ctx.fill();ctx.strokeStyle=tone;ctx.globalAlpha=.72;ctx.lineWidth=2.3;ctx.stroke();ctx.globalAlpha=1;
      const hy=y+10,half=66;
      ctx.beginPath();ctx.moveTo(cx-half,hy);ctx.lineTo(cx+half,hy);ctx.lineTo(cx+84,hy+18);ctx.lineTo(cx+half,hy+38);ctx.lineTo(cx-half,hy+38);ctx.lineTo(cx-84,hy+18);ctx.closePath();ctx.fillStyle='rgba(4,7,15,.96)';ctx.fill();ctx.strokeStyle=tone;ctx.lineWidth=1.2;ctx.stroke();
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=tone;ctx.font='800 16px Georgia,serif';ctx.fillText(localizeCanvasText('ZONE '+roman),cx,hy+19);
      const s0=zoneScore(zone.z,0),s1=zoneScore(zone.z,1),left=snapshot.viewer===1?s1:s0,right=snapshot.viewer===1?s0:s1;
      const badge=(px,val,col)=>{ctx.beginPath();ctx.moveTo(px-21,hy+6);ctx.lineTo(px+14,hy+6);ctx.lineTo(px+23,hy+19);ctx.lineTo(px+14,hy+32);ctx.lineTo(px-21,hy+32);ctx.lineTo(px-30,hy+19);ctx.closePath();ctx.fillStyle='rgba(5,8,17,.95)';ctx.fill();ctx.strokeStyle=col;ctx.lineWidth=1.2;ctx.stroke();ctx.fillStyle=col;ctx.font='900 16px Georgia,serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(localizeCanvasText(String(val)),px-3,hy+19)};
      badge(cx-109,left,'#38d5df');badge(cx+116,right,'#f05a82');
      ctx.restore();return;
    }
    if(document.getElementById('s-game')?.classList.contains('match-ui-v18-live')){
      const zi=Math.max(0,Math.min(2,Number(zone.z)||0)),tone=['#55d7d8','#c99743','#ed6684'][zi],x=zoneRect.x,y=zoneRect.y,w=zoneRect.w,h=Math.max(0,zoneRect.h-5),cx=x+w/2;ctx.save();ctx.fillStyle='rgba(3,7,13,.2)';ctx.fillRect(x+5,y+47,w-10,h-52);ctx.strokeStyle=tone;ctx.globalAlpha=.55;ctx.strokeRect(x+5,y+47,w-10,h-52);ctx.globalAlpha=1;ctx.fillStyle='rgba(4,8,14,.96)';ctx.fillRect(x+14,y+5,w-28,39);ctx.strokeStyle=tone;ctx.strokeRect(x+14,y+5,w-28,39);ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle=tone;ctx.font='800 9px Georgia';ctx.fillText(localizeCanvasText('ZONE '+(zi+1)),x+30,y+18);ctx.fillStyle='rgba(242,223,183,.5)';ctx.font='700 6px Arial';ctx.fillText(localizeCanvasText('FATE CONTROL'),x+30,y+32);const s0=zoneScore(zone.z,0),s1=zoneScore(zone.z,1),left=snapshot.viewer===1?s1:s0,right=snapshot.viewer===1?s0:s1;ctx.font='800 16px Georgia';ctx.fillStyle='#55d7d8';ctx.textAlign='right';ctx.fillText(localizeCanvasText(String(left)),cx-16,y+25);ctx.fillStyle='#ed6684';ctx.textAlign='left';ctx.fillText(localizeCanvasText(String(right)),cx+16,y+25);ctx.restore();return;
    }
    if(document.getElementById('s-game')?.classList.contains('match-ui-v17-live')){
      const zi=Math.max(0,Math.min(2,Number(zone.z)||0)),tone=['#55d7d8','#c99743','#ed6684'][zi],x=zoneRect.x,y=zoneRect.y,w=zoneRect.w,h=Math.max(0,zoneRect.h-5),cx=x+w/2;ctx.save();ctx.fillStyle='rgba(3,7,13,.18)';ctx.fillRect(x+5,y+47,w-10,h-52);ctx.beginPath();ctx.moveTo(x+10,y+44);ctx.lineTo(cx-86,y+44);ctx.moveTo(cx+86,y+44);ctx.lineTo(x+w-10,y+44);ctx.strokeStyle=tone;ctx.globalAlpha=.65;ctx.stroke();ctx.globalAlpha=1;ctx.beginPath();ctx.moveTo(cx-74,y+3);ctx.lineTo(cx+74,y+3);ctx.lineTo(cx+88,y+23);ctx.lineTo(cx+74,y+44);ctx.lineTo(cx-74,y+44);ctx.lineTo(cx-88,y+23);ctx.closePath();ctx.fillStyle='rgba(4,8,14,.96)';ctx.fill();ctx.strokeStyle=tone;ctx.stroke();ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=tone;ctx.font='800 9px Georgia';ctx.fillText(localizeCanvasText('ZONE '+(zi+1)),cx,y+17);ctx.fillStyle='rgba(242,223,183,.5)';ctx.font='700 6px Arial';ctx.fillText(localizeCanvasText('FATE CONTROL'),cx,y+31);const s0=zoneScore(zone.z,0),s1=zoneScore(zone.z,1),left=snapshot.viewer===1?s1:s0,right=snapshot.viewer===1?s0:s1;ctx.font='800 15px Georgia';ctx.fillStyle='#55d7d8';ctx.textAlign='right';ctx.fillText(localizeCanvasText(String(left)),cx-105,y+24);ctx.fillStyle='#ed6684';ctx.textAlign='left';ctx.fillText(localizeCanvasText(String(right)),cx+105,y+24);ctx.restore();return;
    }
    if(document.getElementById('s-game')?.classList.contains('match-ui-v16-live')){
      const zi=Math.max(0,Math.min(2,Number(zone.z)||0)),tone=['#49d8df','#e3b94e','#f05e82'][zi],x=zoneRect.x,y=zoneRect.y,w=zoneRect.w,h=Math.max(0,zoneRect.h-5),cx=x+w/2;
      ctx.save();ctx.fillStyle='rgba(3,7,13,.2)';ctx.fillRect(x+4,y+49,w-8,h-54);ctx.strokeStyle='rgba(246,232,196,.12)';ctx.strokeRect(x+4,y+49,w-8,h-54);ctx.beginPath();ctx.moveTo(x+14,y+43);ctx.lineTo(cx-94,y+43);ctx.moveTo(cx+94,y+43);ctx.lineTo(x+w-14,y+43);ctx.strokeStyle=tone;ctx.globalAlpha=.55;ctx.stroke();ctx.globalAlpha=1;ctx.beginPath();ctx.moveTo(cx-82,y+5);ctx.lineTo(cx+82,y+5);ctx.lineTo(cx+94,y+24);ctx.lineTo(cx+82,y+43);ctx.lineTo(cx-82,y+43);ctx.lineTo(cx-94,y+24);ctx.closePath();ctx.fillStyle='rgba(4,8,15,.95)';ctx.fill();ctx.strokeStyle=tone;ctx.stroke();ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=tone;ctx.font='800 9px Georgia';ctx.fillText(localizeCanvasText('DOMAIN '+['I','II','III'][zi]),cx,y+19);ctx.fillStyle='rgba(246,232,196,.48)';ctx.font='700 6px Arial';ctx.fillText(localizeCanvasText('FIELD OF FATE'),cx,y+33);const s0=zoneScore(zone.z,0),s1=zoneScore(zone.z,1),left=snapshot.viewer===1?s1:s0,right=snapshot.viewer===1?s0:s1;ctx.font='800 15px Georgia';ctx.fillStyle='#49d8df';ctx.textAlign='right';ctx.fillText(localizeCanvasText(String(left)),cx-112,y+25);ctx.fillStyle='#f05e82';ctx.textAlign='left';ctx.fillText(localizeCanvasText(String(right)),cx+112,y+25);ctx.restore();return;
    }
    if(document.getElementById('s-game')?.classList.contains('match-ui-v15-live')){
      const zi=Math.max(0,Math.min(2,Number(zone.z)||0)),tone=['#51d5db','#d3ad58','#ec6380'][zi],x=zoneRect.x,y=zoneRect.y,w=zoneRect.w,h=Math.max(0,zoneRect.h-5),cx=x+w/2;
      ctx.save();ctx.fillStyle='rgba(4,7,13,.18)';ctx.fillRect(x+3,y+45,w-6,h-50);ctx.beginPath();ctx.moveTo(x+10,y+43);ctx.lineTo(x+w-10,y+43);ctx.strokeStyle='rgba(240,229,202,.18)';ctx.stroke();ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillStyle=tone;ctx.font='800 8px Arial';ctx.fillText(localizeCanvasText('ZONE '+(zi+1)),x+18,y+20);ctx.fillStyle='rgba(240,229,202,.42)';ctx.font='700 6px Arial';ctx.fillText(localizeCanvasText('CONTROL'),x+18,y+33);const s0=zoneScore(zone.z,0),s1=zoneScore(zone.z,1),left=snapshot.viewer===1?s1:s0,right=snapshot.viewer===1?s0:s1;ctx.textAlign='center';ctx.font='800 15px Georgia';ctx.fillStyle='#51d5db';ctx.fillText(localizeCanvasText(String(left)),cx-25,y+26);ctx.fillStyle='#ec6380';ctx.fillText(localizeCanvasText(String(right)),cx+25,y+26);ctx.beginPath();ctx.moveTo(cx,y+15);ctx.lineTo(cx,y+37);ctx.strokeStyle='rgba(211,173,88,.5)';ctx.stroke();ctx.restore();return;
    }
    if(document.getElementById('s-game')?.classList.contains('match-ui-v14-live')){
      const zi=Math.max(0,Math.min(2,Number(zone.z)||0)),tone=['#55dbe0','#e4c87b','#ee6684'][zi],x=zoneRect.x,y=zoneRect.y,w=zoneRect.w,h=Math.max(0,zoneRect.h-5),cx=x+w/2;
      ctx.save();ctx.fillStyle='rgba(5,8,15,.22)';ctx.fillRect(x+4,y+54,w-8,h-59);ctx.beginPath();ctx.moveTo(x+12,y+52);ctx.lineTo(x+w-12,y+52);ctx.strokeStyle='rgba(245,237,216,.2)';ctx.stroke();ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillStyle=tone;ctx.font='800 9px Arial';ctx.fillText(localizeCanvasText('ZONE '+(zi+1)),x+22,y+25);ctx.fillStyle='rgba(245,237,216,.45)';ctx.font='700 6px Arial';ctx.fillText(localizeCanvasText('FATE'),x+22,y+40);const s0=zoneScore(zone.z,0),s1=zoneScore(zone.z,1),left=snapshot.viewer===1?s1:s0,right=snapshot.viewer===1?s0:s1;ctx.textAlign='right';ctx.fillStyle='#55dbe0';ctx.font='800 16px Georgia';ctx.fillText(localizeCanvasText(String(left)),cx-18,y+31);ctx.textAlign='left';ctx.fillStyle='#ee6684';ctx.fillText(localizeCanvasText(String(right)),cx+18,y+31);ctx.beginPath();ctx.moveTo(cx,y+20);ctx.lineTo(cx,y+42);ctx.strokeStyle='rgba(228,200,123,.6)';ctx.stroke();ctx.restore();return;
    }
    if(document.getElementById('s-game')?.classList.contains('match-ui-v13-live')){
      const zi=Math.max(0,Math.min(2,Number(zone.z)||0)),tone=['#60cbd1','#bd7d45','#d95b70'][zi],x=zoneRect.x,y=zoneRect.y,w=zoneRect.w,h=Math.max(0,zoneRect.h-5),cx=x+w/2;
      ctx.save();ctx.fillStyle='rgba(7,16,26,.34)';ctx.fillRect(x+5,y+58,w-10,h-63);ctx.strokeStyle='rgba(232,223,197,.18)';ctx.strokeRect(x+5,y+58,w-10,h-63);ctx.fillStyle='rgba(9,17,24,.96)';roundedPath(ctx,x+18,y+8,w-36,48,8);ctx.fill();ctx.strokeStyle=tone;ctx.stroke();ctx.beginPath();ctx.moveTo(x+30,y+50);ctx.lineTo(x+w-30,y+50);ctx.strokeStyle='rgba(189,125,69,.6)';ctx.stroke();ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle=tone;ctx.font='800 9px "Trebuchet MS",Arial';ctx.fillText(localizeCanvasText('SURVEY '+String(zi+1).padStart(2,'0')),x+34,y+25);ctx.fillStyle='rgba(232,223,197,.55)';ctx.font='700 6px Arial';ctx.fillText(localizeCanvasText('FATE MEASUREMENT FIELD'),x+34,y+40);
      const s0=zoneScore(zone.z,0),s1=zoneScore(zone.z,1),left=snapshot.viewer===1?s1:s0,right=snapshot.viewer===1?s0:s1;ctx.textAlign='center';[[cx-38,left,'#60cbd1'],[cx+38,right,'#d95b70']].forEach(([px,v,c])=>{ctx.fillStyle='#e8dfc5';ctx.fillRect(px-24,y+16,48,28);ctx.strokeStyle='#05090d';ctx.strokeRect(px-24,y+16,48,28);ctx.fillStyle=c;ctx.font='900 15px Georgia';ctx.fillText(localizeCanvasText(String(v)),px,y+30)});ctx.restore();return;
    }
    if(document.getElementById('s-game')?.classList.contains('match-ui-v12-live')){
      const zi=Math.max(0,Math.min(2,Number(zone.z)||0)),tone=['#42d2d8','#d8c98f','#ef5e83'][zi],roman=['I','II','III'][zi],x=zoneRect.x,y=zoneRect.y,w=zoneRect.w,h=Math.max(0,zoneRect.h-5),cx=x+w/2;
      ctx.save();ctx.fillStyle='rgba(5,8,16,.3)';ctx.fillRect(x+5,y+68,w-10,h-73);ctx.beginPath();ctx.moveTo(x+16,y+63);ctx.lineTo(cx-100,y+63);ctx.moveTo(cx+100,y+63);ctx.lineTo(x+w-16,y+63);ctx.strokeStyle=tone;ctx.globalAlpha=.58;ctx.stroke();ctx.globalAlpha=1;
      ctx.beginPath();ctx.arc(cx,y+33,96,Math.PI,0);ctx.lineTo(cx+78,y+55);ctx.quadraticCurveTo(cx,y+72,cx-78,y+55);ctx.closePath();const glass=ctx.createRadialGradient(cx,y+28,4,cx,y+32,96);glass.addColorStop(0,'rgba(216,201,143,.16)');glass.addColorStop(.55,'rgba(8,10,19,.95)');glass.addColorStop(1,'rgba(5,7,14,.98)');ctx.fillStyle=glass;ctx.fill();ctx.strokeStyle=tone;ctx.lineWidth=1.2;ctx.stroke();ctx.beginPath();ctx.arc(cx,y+33,58,Math.PI,0);ctx.strokeStyle='rgba(216,201,143,.28)';ctx.stroke();ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=tone;ctx.font='800 10px Georgia,serif';ctx.fillText(localizeCanvasText('WINDOW '+roman),cx,y+26);ctx.fillStyle='rgba(243,232,200,.55)';ctx.font='700 6px Arial,sans-serif';ctx.fillText(localizeCanvasText('FATE CONVERGENCE'),cx,y+43);
      const s0=zoneScore(zone.z,0),s1=zoneScore(zone.z,1),left=snapshot.viewer===1?s1:s0,right=snapshot.viewer===1?s0:s1;ctx.font='800 16px Georgia,serif';ctx.fillStyle='#42d2d8';ctx.textAlign='right';ctx.fillText(localizeCanvasText(String(left)),cx-112,y+35);ctx.fillStyle='#ef5e83';ctx.textAlign='left';ctx.fillText(localizeCanvasText(String(right)),cx+112,y+35);ctx.restore();return;
    }
    if(document.getElementById('s-game')?.classList.contains('match-ui-v11-live')){
      const zi=Math.max(0,Math.min(2,Number(zone.z)||0)),tone=['#46d6db','#e4b852','#f05e80'][zi],roman=['I','II','III'][zi],x=zoneRect.x,y=zoneRect.y,w=zoneRect.w,h=Math.max(0,zoneRect.h-5),cx=x+w/2;
      ctx.save();const fog=ctx.createLinearGradient(x,y,x,y+h);fog.addColorStop(0,'rgba(7,12,23,.42)');fog.addColorStop(.18,'rgba(7,10,18,.16)');fog.addColorStop(1,'rgba(7,9,17,.3)');ctx.fillStyle=fog;ctx.fillRect(x+2,y+62,w-4,h-67);
      ctx.beginPath();ctx.moveTo(x+14,y+56);ctx.lineTo(cx-104,y+56);ctx.moveTo(cx+104,y+56);ctx.lineTo(x+w-14,y+56);ctx.strokeStyle=tone;ctx.globalAlpha=.55;ctx.lineWidth=1;ctx.stroke();ctx.globalAlpha=1;
      ctx.beginPath();ctx.arc(cx,y+30,94,Math.PI,0);ctx.lineTo(cx+94,y+43);ctx.quadraticCurveTo(cx,y+70,cx-94,y+43);ctx.closePath();ctx.fillStyle='rgba(5,7,14,.95)';ctx.fill();ctx.strokeStyle=tone;ctx.lineWidth=1.2;ctx.stroke();ctx.fillStyle=tone;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='800 10px Georgia,serif';ctx.fillText(localizeCanvasText('PROVINCE '+roman),cx,y+25);ctx.fillStyle='rgba(244,231,195,.54)';ctx.font='700 6px Arial,sans-serif';ctx.fillText(localizeCanvasText('FIELD OF FATE'),cx,y+41);
      const s0=zoneScore(zone.z,0),s1=zoneScore(zone.z,1),left=snapshot.viewer===1?s1:s0,right=snapshot.viewer===1?s0:s1;ctx.font='800 16px Georgia,serif';ctx.fillStyle='#46d6db';ctx.textAlign='right';ctx.fillText(localizeCanvasText(String(left)),cx-112,y+31);ctx.fillStyle='#f05e80';ctx.textAlign='left';ctx.fillText(localizeCanvasText(String(right)),cx+112,y+31);ctx.beginPath();ctx.moveTo(x+3,y+80);ctx.lineTo(x+3,y+h-12);ctx.moveTo(x+w-3,y+80);ctx.lineTo(x+w-3,y+h-12);ctx.strokeStyle='rgba(244,231,195,.13)';ctx.stroke();ctx.restore();return;
    }
    if(document.getElementById('s-game')?.classList.contains('match-ui-v10-live')){
      const zi=Math.max(0,Math.min(2,Number(zone.z)||0)),tone=['#38d5df','#e5b94e','#f05a82'][zi],roman=['I','II','III'][zi],x=zoneRect.x,y=zoneRect.y,w=zoneRect.w,h=Math.max(0,zoneRect.h-4),cx=x+w/2;
      ctx.save();ctx.beginPath();ctx.moveTo(x+13,y);ctx.lineTo(x+w-13,y);ctx.lineTo(x+w,y+13);ctx.lineTo(x+w,y+h-13);ctx.lineTo(x+w-13,y+h);ctx.lineTo(x+13,y+h);ctx.lineTo(x,y+h-13);ctx.lineTo(x,y+13);ctx.closePath();const wash=ctx.createLinearGradient(x,y,x+w,y+h);wash.addColorStop(0,'rgba(5,20,31,.68)');wash.addColorStop(.5,'rgba(6,8,18,.28)');wash.addColorStop(1,'rgba(31,7,24,.5)');ctx.fillStyle=wash;ctx.fill();ctx.strokeStyle=tone;ctx.globalAlpha=.72;ctx.lineWidth=1.3;ctx.stroke();ctx.globalAlpha=1;
      ctx.beginPath();ctx.moveTo(x+22,y+9);ctx.lineTo(cx-96,y+9);ctx.moveTo(cx+96,y+9);ctx.lineTo(x+w-22,y+9);ctx.moveTo(x+9,y+22);ctx.lineTo(x+9,y+h-22);ctx.moveTo(x+w-9,y+22);ctx.lineTo(x+w-9,y+h-22);ctx.strokeStyle='rgba(239,226,188,.22)';ctx.lineWidth=.8;ctx.stroke();
      ctx.beginPath();ctx.moveTo(cx-83,y);ctx.lineTo(cx+83,y);ctx.lineTo(cx+98,y+24);ctx.lineTo(cx+83,y+56);ctx.lineTo(cx-83,y+56);ctx.lineTo(cx-98,y+24);ctx.closePath();ctx.fillStyle='rgba(4,7,15,.96)';ctx.fill();ctx.strokeStyle=tone;ctx.stroke();ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=tone;ctx.font='800 9px Georgia,serif';ctx.fillText(localizeCanvasText('REALM '+roman),cx,y+20);ctx.fillStyle='rgba(239,226,188,.54)';ctx.font='700 6px Arial,sans-serif';ctx.fillText(localizeCanvasText('CONTESTED THREAD'),cx,y+36);
      const s0=zoneScore(zone.z,0),s1=zoneScore(zone.z,1),left=snapshot.viewer===1?s1:s0,right=snapshot.viewer===1?s0:s1;[[cx-124,left,'#38d5df'],[cx+124,right,'#f05a82']].forEach(([px,val,col])=>{ctx.beginPath();ctx.moveTo(px-22,y+15);ctx.lineTo(px+15,y+15);ctx.lineTo(px+24,y+28);ctx.lineTo(px+15,y+41);ctx.lineTo(px-22,y+41);ctx.lineTo(px-30,y+28);ctx.closePath();ctx.fillStyle='rgba(5,8,17,.95)';ctx.fill();ctx.strokeStyle=col;ctx.stroke();ctx.fillStyle=col;ctx.font='800 13px Georgia,serif';ctx.fillText(localizeCanvasText(String(val)),px-2,y+28)});ctx.restore();return;
    }
    if(document.getElementById('s-game')?.classList.contains('match-ui-v9-live')){
      const zi=Math.max(0,Math.min(2,Number(zone.z)||0)),accent=['#6fc7bb','#c69a4b','#d4584f'][zi],roman=['I','II','III'][zi],x=zoneRect.x,y=zoneRect.y,w=zoneRect.w,h=Math.max(0,zoneRect.h-3);
      ctx.save();roundedPath(ctx,x,y,w,h,10);const g=ctx.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,'rgba(12,19,17,.82)');g.addColorStop(.5,'rgba(17,20,17,.48)');g.addColorStop(1,'rgba(20,13,12,.62)');ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='rgba(3,5,4,.94)';ctx.lineWidth=4;ctx.stroke();ctx.strokeStyle='rgba(198,154,75,.82)';ctx.lineWidth=1.25;ctx.stroke();
      roundedPath(ctx,x+8,y+8,w-16,h-16,7);ctx.strokeStyle='rgba(230,213,169,.18)';ctx.lineWidth=.8;ctx.stroke();
      ctx.fillStyle='rgba(5,10,9,.94)';roundedPath(ctx,x+14,y+14,w-28,50,5);ctx.fill();ctx.strokeStyle=accent;ctx.globalAlpha=.58;ctx.stroke();ctx.setLineDash([4,3]);ctx.strokeStyle='rgba(198,154,75,.25)';ctx.strokeRect(x+20,y+20,w-40,38);ctx.setLineDash([]);ctx.globalAlpha=1;
      ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillStyle=accent;ctx.font='800 8px "Trebuchet MS",Arial,sans-serif';ctx.fillText(localizeCanvasText('SECTOR '+roman),x+30,y+32);ctx.fillStyle='rgba(230,213,169,.55)';ctx.font='700 6px "Trebuchet MS",Arial,sans-serif';ctx.fillText(localizeCanvasText('FATE CONTROL GRID'),x+30,y+48);
      const s0=zoneScore(zone.z,0),s1=zoneScore(zone.z,1),left=snapshot.viewer===1?s1:s0,right=snapshot.viewer===1?s0:s1,cx=x+w/2;
      ctx.beginPath();ctx.arc(cx-42,y+39,18,0,Math.PI*2);ctx.fillStyle='rgba(8,31,39,.95)';ctx.fill();ctx.strokeStyle='#78d7db';ctx.stroke();ctx.beginPath();ctx.arc(cx+42,y+39,18,0,Math.PI*2);ctx.fillStyle='rgba(48,12,29,.95)';ctx.fill();ctx.strokeStyle='#e56b83';ctx.stroke();ctx.textAlign='center';ctx.font='800 13px Cinzel,serif';ctx.fillStyle='#78d7db';ctx.fillText(localizeCanvasText(String(left)),cx-42,y+39);ctx.fillStyle='#e56b83';ctx.fillText(localizeCanvasText(String(right)),cx+42,y+39);ctx.fillStyle='#bd8152';ctx.font='700 6px Cinzel,serif';ctx.fillText(localizeCanvasText('FATE'),cx,y+39);ctx.restore();return;
    }
    if(document.getElementById('s-game')?.classList.contains('match-ui-v8-live')){
      const zi=Math.max(0,Math.min(2,Number(zone.z)||0));
      const accent=['#63e5ea','#e2bc5b','#f15f86'][zi],roman=['I','II','III'][zi];
      const x=zoneRect.x,y=zoneRect.y,w=zoneRect.w,h=zoneRect.h;
      ctx.save();
      const arch=18;
      ctx.beginPath();ctx.moveTo(x+arch,y);ctx.lineTo(x+w-arch,y);ctx.quadraticCurveTo(x+w,y,x+w,y+arch);ctx.lineTo(x+w,y+h-8);ctx.lineTo(x+w-8,y+h);ctx.lineTo(x+8,y+h);ctx.lineTo(x,y+h-8);ctx.lineTo(x,y+arch);ctx.quadraticCurveTo(x,y,x+arch,y);ctx.closePath();
      const glass=ctx.createLinearGradient(x,y,x,y+h);glass.addColorStop(0,'rgba(5,14,28,.78)');glass.addColorStop(.14,'rgba(8,23,38,.44)');glass.addColorStop(1,'rgba(4,9,20,.34)');ctx.fillStyle=glass;ctx.fill();ctx.strokeStyle=accent;ctx.globalAlpha=.72;ctx.lineWidth=1.2;ctx.stroke();ctx.globalAlpha=1;
      ctx.beginPath();ctx.moveTo(x+22,y+8);ctx.lineTo(x+w-22,y+8);ctx.moveTo(x+8,y+22);ctx.lineTo(x+8,y+h-20);ctx.moveTo(x+w-8,y+22);ctx.lineTo(x+w-8,y+h-20);ctx.strokeStyle='rgba(246,237,217,.15)';ctx.lineWidth=.8;ctx.stroke();
      ctx.fillStyle='rgba(3,9,20,.94)';ctx.fillRect(x+10,y+10,w-20,48);ctx.strokeStyle='rgba(246,237,217,.10)';ctx.strokeRect(x+10.5,y+10.5,w-21,h?47:47);
      ctx.textBaseline='middle';ctx.fillStyle=accent;ctx.font='700 9px Cinzel,serif';ctx.textAlign='left';ctx.fillText(localizeCanvasText('ZONE '+roman),x+28,y+29);ctx.fillStyle='rgba(246,237,217,.5)';ctx.font='600 6px Cinzel,serif';ctx.fillText(localizeCanvasText('DOMINION THEATRE'),x+28,y+43);
      const s0=zoneScore(zone.z,0),s1=zoneScore(zone.z,1),left=snapshot.viewer===1?s1:s0,right=snapshot.viewer===1?s0:s1,cx=x+w/2;
      ctx.beginPath();ctx.moveTo(cx-92,y+34);ctx.lineTo(cx-78,y+21);ctx.lineTo(cx-50,y+21);ctx.lineTo(cx-39,y+34);ctx.lineTo(cx-50,y+47);ctx.lineTo(cx-78,y+47);ctx.closePath();ctx.fillStyle='rgba(6,31,42,.96)';ctx.fill();ctx.strokeStyle='#63e5ea';ctx.stroke();
      ctx.beginPath();ctx.moveTo(cx+39,y+34);ctx.lineTo(cx+50,y+21);ctx.lineTo(cx+78,y+21);ctx.lineTo(cx+92,y+34);ctx.lineTo(cx+78,y+47);ctx.lineTo(cx+50,y+47);ctx.closePath();ctx.fillStyle='rgba(47,11,30,.96)';ctx.fill();ctx.strokeStyle='#f15f86';ctx.stroke();
      ctx.textAlign='center';ctx.font='800 14px Cinzel,serif';ctx.fillStyle='#63e5ea';ctx.fillText(localizeCanvasText(String(left)),cx-65,y+34);ctx.fillStyle='#f15f86';ctx.fillText(localizeCanvasText(String(right)),cx+65,y+34);ctx.fillStyle='#e2bc5b';ctx.font='700 6px Cinzel,serif';ctx.fillText(localizeCanvasText('FATE'),cx,y+34);
      ctx.restore();return;
    }
    if(document.getElementById('s-game')?.classList.contains('match-ui-v7-live')){
      const zoneIndex=Math.max(0,Math.min(2,Number(zone.z)||0)),accents=['#7be7dc','#d5b66b','#ef718b'],accent=accents[zoneIndex],roman=['I','II','III'][zoneIndex],x=zoneRect.x,y=zoneRect.y,w=zoneRect.w,h=zoneRect.h;
      ctx.save();roundedPath(ctx,x,y,w,h,10);const veil=ctx.createLinearGradient(x,y,x,y+h);veil.addColorStop(0,'rgba(7,18,30,.72)');veil.addColorStop(.15,'rgba(8,21,34,.42)');veil.addColorStop(1,'rgba(4,10,20,.34)');ctx.fillStyle=veil;ctx.fill();ctx.strokeStyle=accent;ctx.globalAlpha=.7;ctx.lineWidth=1.25;ctx.stroke();ctx.globalAlpha=1;
      ctx.fillStyle='rgba(4,10,20,.94)';roundedPath(ctx,x+7,y+7,w-14,44,6);ctx.fill();ctx.strokeStyle='rgba(255,255,255,.1)';ctx.stroke();ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillStyle=accent;ctx.font='800 12px Cinzel,serif';ctx.fillText(localizeCanvasText('ZONE '+roman),x+22,y+24);ctx.fillStyle='rgba(255,243,220,.48)';ctx.font='600 7px Cinzel,serif';ctx.fillText(localizeCanvasText('CONTROL THEATRE'),x+22,y+39);
      const s0=zoneScore(zone.z,0),s1=zoneScore(zone.z,1),left=snapshot.viewer===1?s1:s0,right=snapshot.viewer===1?s0:s1;ctx.textAlign='right';ctx.fillStyle='#7be7dc';ctx.font='800 16px Cinzel,serif';ctx.fillText(localizeCanvasText(String(left)),x+w/2-28,y+28);ctx.textAlign='center';ctx.fillStyle='rgba(255,255,255,.4)';ctx.font='700 7px Cinzel,serif';ctx.fillText(localizeCanvasText('FATE'),x+w/2,y+28);ctx.textAlign='left';ctx.fillStyle='#ef718b';ctx.font='800 16px Cinzel,serif';ctx.fillText(localizeCanvasText(String(right)),x+w/2+28,y+28);
      ctx.restore();return;
    }
    if(document.getElementById('s-game')?.classList.contains('match-ui-v6-live')){
      const accent=['#61e5ee','#e9bd58','#ff6686'][Math.max(0,Math.min(2,Number(zone.z)||0))],roman=['I','II','III'][Math.max(0,Math.min(2,Number(zone.z)||0))];
      const x=zoneRect.x,y=zoneRect.y,w=zoneRect.w,h=zoneRect.h,cut=10;ctx.save();ctx.beginPath();ctx.moveTo(x+cut,y);ctx.lineTo(x+w-cut,y);ctx.lineTo(x+w,y+cut);ctx.lineTo(x+w,y+h-cut);ctx.lineTo(x+w-cut,y+h);ctx.lineTo(x+cut,y+h);ctx.lineTo(x,y+h-cut);ctx.lineTo(x,y+cut);ctx.closePath();
      const glass=ctx.createLinearGradient(x,y,x,y+h);glass.addColorStop(0,'rgba(8,14,30,.52)');glass.addColorStop(.48,'rgba(8,17,31,.25)');glass.addColorStop(1,'rgba(4,8,18,.45)');ctx.fillStyle=glass;ctx.fill();ctx.strokeStyle=accent;ctx.globalAlpha=.62;ctx.lineWidth=1.1;ctx.stroke();ctx.globalAlpha=1;
      ctx.beginPath();ctx.moveTo(x+18,y+6);ctx.lineTo(x+w-18,y+6);ctx.moveTo(x+6,y+18);ctx.lineTo(x+6,y+h-18);ctx.moveTo(x+w-6,y+18);ctx.lineTo(x+w-6,y+h-18);ctx.strokeStyle='rgba(255,243,220,.16)';ctx.lineWidth=.8;ctx.stroke();
      const crownW=150,cx=x+w/2,top=y+3;ctx.beginPath();ctx.moveTo(cx-crownW/2,top);ctx.lineTo(cx-crownW/2+14,top-13);ctx.lineTo(cx+crownW/2-14,top-13);ctx.lineTo(cx+crownW/2,top);ctx.lineTo(cx+crownW/2-14,top+26);ctx.lineTo(cx-crownW/2+14,top+26);ctx.closePath();ctx.fillStyle='rgba(5,8,18,.96)';ctx.fill();ctx.strokeStyle=accent;ctx.lineWidth=1.1;ctx.stroke();
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=accent;ctx.font='700 8px Cinzel,serif';ctx.fillText(localizeCanvasText('ZONE '+roman),cx,top+7);ctx.fillStyle='rgba(255,243,220,.45)';ctx.font='600 6px Cinzel,serif';ctx.fillText(localizeCanvasText('DOMINION FIELD'),cx,top+18);
      const s0=zoneScore(zone.z,0),s1=zoneScore(zone.z,1),left=snapshot.viewer===1?s1:s0,right=snapshot.viewer===1?s0:s1;
      function gem(gx,value,color){ctx.beginPath();ctx.moveTo(gx-17,y+29);ctx.lineTo(gx-10,y+19);ctx.lineTo(gx+10,y+19);ctx.lineTo(gx+17,y+29);ctx.lineTo(gx+10,y+39);ctx.lineTo(gx-10,y+39);ctx.closePath();ctx.fillStyle='rgba(5,8,18,.94)';ctx.fill();ctx.strokeStyle=color;ctx.stroke();ctx.fillStyle=color;ctx.font='800 12px Cinzel,serif';ctx.fillText(localizeCanvasText(String(value)),gx,y+29);}gem(x+34,left,'#61e5ee');gem(x+w-34,right,'#ff6686');
      ctx.beginPath();ctx.moveTo(x+58,y+29);ctx.lineTo(cx-crownW/2-8,y+29);ctx.moveTo(cx+crownW/2+8,y+29);ctx.lineTo(x+w-58,y+29);ctx.strokeStyle=accent;ctx.globalAlpha=.36;ctx.stroke();ctx.globalAlpha=1;
      // Paint the 4x4x4 placement lattice as part of the preserved zone surface.
      // This is deliberately renderer-owned so no legacy DOM layer can obscure it.
      const sourceRect=zone.rect||zoneRect,dx=x-(Number(sourceRect.x)||0),dy=y-(Number(sourceRect.y)||0);
      (zone.rows||[]).forEach(function(row){(row.cells||[]).forEach(function(cell){if(!cell||!cell.rect)return;const r=cell.rect,rx=(Number(r.x)||0)+dx,ry=(Number(r.y)||0)+dy,rw=Number(r.w)||0,rh=Number(r.h)||0;if(rw<2||rh<2)return;const own=Number(row.owner)===Number(snapshot.viewer);roundedPath(ctx,rx+.7,ry+.7,rw-1.4,rh-1.4,3);ctx.fillStyle=own?'rgba(19,82,101,.17)':'rgba(102,27,55,.16)';ctx.fill();ctx.strokeStyle=own?'rgba(97,229,238,.34)':'rgba(255,102,134,.31)';ctx.lineWidth=.75;ctx.stroke();});});
      ctx.restore();return;
    }
    if(document.getElementById('s-game')?.classList.contains('match-ui-v5-live')){
      const palette=[['#5fe3f4','rgba(16,75,91,.34)'],['#e4b852','rgba(72,52,24,.30)'],['#ff6389','rgba(92,23,49,.31)']][Math.max(0,Math.min(2,Number(zone.z)||0))];
      const label=['I','II','III'][Math.max(0,Math.min(2,Number(zone.z)||0))];
      const cut=13,x=zoneRect.x,y=zoneRect.y,w=zoneRect.w,h=zoneRect.h;
      ctx.save();ctx.beginPath();ctx.moveTo(x+cut,y);ctx.lineTo(x+w-cut,y);ctx.lineTo(x+w,y+cut);ctx.lineTo(x+w,y+h-cut);ctx.lineTo(x+w-cut,y+h);ctx.lineTo(x+cut,y+h);ctx.lineTo(x,y+h-cut);ctx.lineTo(x,y+cut);ctx.closePath();
      const veil=ctx.createLinearGradient(x,y,x+w,y+h);veil.addColorStop(0,'rgba(10,22,40,.48)');veil.addColorStop(.5,palette[1]);veil.addColorStop(1,'rgba(5,8,18,.43)');ctx.fillStyle=veil;ctx.fill();ctx.strokeStyle=palette[0];ctx.globalAlpha=.72;ctx.lineWidth=1.25;ctx.stroke();ctx.globalAlpha=1;
      ctx.beginPath();ctx.moveTo(x+22,y+7);ctx.lineTo(x+w-22,y+7);ctx.moveTo(x+7,y+22);ctx.lineTo(x+7,y+h-22);ctx.moveTo(x+w-7,y+22);ctx.lineTo(x+w-7,y+h-22);ctx.strokeStyle='rgba(245,237,218,.18)';ctx.lineWidth=.8;ctx.stroke();
      ctx.fillStyle='rgba(5,8,18,.90)';ctx.fillRect(x+1,y+1,w-2,45);ctx.fillStyle=palette[0];ctx.globalAlpha=.7;ctx.fillRect(x+18,y+45,w-36,1);ctx.globalAlpha=1;
      ctx.beginPath();ctx.moveTo(x+w/2-22,y);ctx.lineTo(x+w/2-14,y-8);ctx.lineTo(x+w/2+14,y-8);ctx.lineTo(x+w/2+22,y);ctx.closePath();ctx.fillStyle=palette[0];ctx.globalAlpha=.6;ctx.fill();ctx.globalAlpha=1;
      ctx.textBaseline='middle';ctx.textAlign='left';ctx.fillStyle='rgba(245,237,218,.12)';ctx.font='700 39px Cinzel, Georgia, serif';ctx.fillText(localizeCanvasText(label),x+18,y+23);
      ctx.fillStyle='#fff5dd';ctx.font='700 11px Cinzel, Georgia, serif';ctx.fillText(localizeCanvasText('ZONE '+label),x+53,y+18);ctx.fillStyle=palette[0];ctx.font='700 7px Cinzel, Georgia, serif';ctx.fillText(localizeCanvasText('FATE CONVERGENCE'),x+53,y+32);
      const s0=zoneScore(zone.z,0),s1=zoneScore(zone.z,1),left=snapshot.viewer===1?s1:s0,right=snapshot.viewer===1?s0:s1,cx=x+w-67,cy=y+23;
      ctx.beginPath();ctx.moveTo(cx-48,cy);ctx.lineTo(cx-38,cy-13);ctx.lineTo(cx-15,cy-13);ctx.lineTo(cx-5,cy);ctx.lineTo(cx-15,cy+13);ctx.lineTo(cx-38,cy+13);ctx.closePath();ctx.fillStyle='rgba(10,26,40,.92)';ctx.fill();ctx.strokeStyle='#5fe3f4';ctx.stroke();ctx.fillStyle='#5fe3f4';ctx.textAlign='center';ctx.font='800 14px Cinzel,serif';ctx.fillText(localizeCanvasText(String(left)),cx-26,cy);
      ctx.beginPath();ctx.moveTo(cx+5,cy);ctx.lineTo(cx+15,cy-13);ctx.lineTo(cx+38,cy-13);ctx.lineTo(cx+48,cy);ctx.lineTo(cx+38,cy+13);ctx.lineTo(cx+15,cy+13);ctx.closePath();ctx.fillStyle='rgba(45,13,28,.92)';ctx.fill();ctx.strokeStyle='#ff6389';ctx.stroke();ctx.fillStyle='#ff6389';ctx.fillText(localizeCanvasText(String(right)),cx+26,cy);
      ctx.fillStyle='#e4b852';ctx.font='700 6px Cinzel,serif';ctx.fillText(localizeCanvasText('FATE'),cx,cy);ctx.restore();return;
    }
    if(document.getElementById('s-game')?.classList.contains('match-ui-v4-live')){
      const accents=['#69bfd0','#c69462','#d36f81'];
      const accent=accents[Math.max(0,Math.min(2,Number(zone.z)||0))];
      const roman=['I','II','III'][Math.max(0,Math.min(2,Number(zone.z)||0))];
      ctx.save();
      const wash=ctx.createLinearGradient(zoneRect.x,zoneRect.y,zoneRect.x+zoneRect.w,zoneRect.y+zoneRect.h);
      wash.addColorStop(0,'rgba(18,25,28,.52)');wash.addColorStop(.52,'rgba(38,33,27,.27)');wash.addColorStop(1,'rgba(10,15,19,.48)');
      roundedPath(ctx,zoneRect.x,zoneRect.y,zoneRect.w,zoneRect.h,5);ctx.fillStyle=wash;ctx.fill();ctx.lineWidth=1.2;ctx.strokeStyle=accent;ctx.globalAlpha=.68;ctx.stroke();ctx.globalAlpha=1;
      ctx.strokeStyle='rgba(232,218,193,.16)';ctx.lineWidth=1;roundedPath(ctx,zoneRect.x+7,zoneRect.y+7,zoneRect.w-14,zoneRect.h-14,3);ctx.stroke();
      ctx.fillStyle='rgba(8,13,16,.92)';ctx.fillRect(zoneRect.x+1,zoneRect.y+1,zoneRect.w-2,44);
      ctx.fillStyle=accent;ctx.globalAlpha=.7;ctx.fillRect(zoneRect.x+15,zoneRect.y+44,zoneRect.w-30,1);ctx.globalAlpha=1;
      ctx.fillStyle='rgba(232,218,193,.055)';ctx.font='700 42px Georgia,serif';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(localizeCanvasText(roman),zoneRect.x+15,zoneRect.y+23);
      ctx.fillStyle='#eee8dc';ctx.font='700 12px Georgia,serif';ctx.fillText(localizeCanvasText('ZONE '+roman),zoneRect.x+54,zoneRect.y+22);
      ctx.fillStyle='rgba(232,218,193,.52)';ctx.font='700 7px Arial,sans-serif';ctx.fillText(localizeCanvasText('CONTROL THEATRE'),zoneRect.x+54,zoneRect.y+34);
      const s0=zoneScore(zone.z,0),s1=zoneScore(zone.z,1),left=snapshot.viewer===1?s1:s0,right=snapshot.viewer===1?s0:s1;
      const cy=zoneRect.y+23,r=15,lx=zoneRect.x+zoneRect.w-82,rx=zoneRect.x+zoneRect.w-34;
      [ [lx,left,'#69bfd0'],[rx,right,'#d36f81'] ].forEach(function(item){ctx.beginPath();ctx.arc(item[0],cy,r,0,Math.PI*2);ctx.fillStyle='rgba(5,10,13,.9)';ctx.fill();ctx.strokeStyle=item[2];ctx.lineWidth=1.4;ctx.stroke();ctx.fillStyle=item[2];ctx.font='800 14px Arial,sans-serif';ctx.textAlign='center';ctx.fillText(localizeCanvasText(String(item[1])),item[0],cy+.5);});
      ctx.fillStyle='rgba(232,218,193,.54)';ctx.font='700 7px Arial,sans-serif';ctx.textAlign='center';ctx.fillText(localizeCanvasText('FATE'),zoneRect.x+zoneRect.w-58,cy);
      ctx.restore();
      return;
    }
    if(document.getElementById('s-game')?.classList.contains('match-ui-v3-live')){
      const colors = [
        ['rgba(16,45,58,.44)','rgba(112,214,243,.50)'],
        ['rgba(27,37,43,.43)','rgba(151,177,187,.42)'],
        ['rgba(55,25,34,.42)','rgba(255,115,137,.48)']
      ][Math.max(0,Math.min(2,Number(zone.z)||0))];
      roundedPath(ctx,zoneRect.x,zoneRect.y,zoneRect.w,zoneRect.h,13);
      ctx.fillStyle=colors[0];ctx.fill();ctx.lineWidth=1;ctx.strokeStyle=colors[1];ctx.stroke();
      ctx.fillStyle='rgba(5,13,20,.88)';ctx.fillRect(zoneRect.x+1,zoneRect.y+1,zoneRect.w-2,43);
      ctx.fillStyle=colors[1];ctx.fillRect(zoneRect.x+18,zoneRect.y+42,zoneRect.w-36,1);
      ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillStyle='#dce8eb';ctx.font='700 11px "Segoe UI", sans-serif';
      ctx.fillText(localizeCanvasText('FRONT 0'+(zone.z+1)),zoneRect.x+18,zoneRect.y+22);
      const s0=zoneScore(zone.z,0),s1=zoneScore(zone.z,1),left=snapshot.viewer===1?s1:s0,right=snapshot.viewer===1?s0:s1;
      ctx.textAlign='right';ctx.font='800 15px "Segoe UI", sans-serif';ctx.fillStyle='#70d6f3';ctx.fillText(localizeCanvasText(String(left)),zoneRect.x+zoneRect.w-92,zoneRect.y+22);
      ctx.fillStyle='rgba(210,224,229,.52)';ctx.font='700 8px "Segoe UI", sans-serif';ctx.fillText(localizeCanvasText('FATE'),zoneRect.x+zoneRect.w-53,zoneRect.y+22);
      ctx.fillStyle='#ff7389';ctx.font='800 15px "Segoe UI", sans-serif';ctx.fillText(localizeCanvasText(String(right)),zoneRect.x+zoneRect.w-18,zoneRect.y+22);
      return;
    }
    const ownerTint = 'rgba(74,76,70,.20)';
    const panelGrad = ctx.createLinearGradient(zoneRect.x, zoneRect.y, zoneRect.x, zoneRect.y + zoneRect.h);
    panelGrad.addColorStop(0, 'rgba(20,22,22,.48)');
    panelGrad.addColorStop(.38, ownerTint);
    panelGrad.addColorStop(1, 'rgba(8,10,12,.45)');

    roundedPath(ctx, zoneRect.x, zoneRect.y, zoneRect.w, zoneRect.h, 8);
    ctx.fillStyle = panelGrad;
    ctx.fill();
    const innerGlow = ctx.createLinearGradient(zoneRect.x, zoneRect.y, zoneRect.x + zoneRect.w, zoneRect.y + zoneRect.h);
    innerGlow.addColorStop(0, 'rgba(255,244,194,.035)');
    innerGlow.addColorStop(.55, 'rgba(255,255,255,.012)');
    innerGlow.addColorStop(1, 'rgba(8,8,8,.055)');
    roundedPath(ctx, zoneRect.x + 2, zoneRect.y + 2, zoneRect.w - 4, zoneRect.h - 4, 6);
    ctx.fillStyle = innerGlow;
    ctx.fill();
    ctx.lineWidth = 1.95;
    ctx.strokeStyle = 'rgba(255,224,92,.98)';
    ctx.stroke();

    drawTopCornerRails(ctx, zoneRect, 'rgba(255,226,96,.95)', .9);

    const badgeW = Math.min(136, Math.max(108, zoneRect.w * .28));
    const badgeX = headerRect.x + headerRect.w / 2 - badgeW / 2;
    const badgeH = 24;
    const badgeY = Math.max(2, headerRect.y - 11);
    roundedPath(ctx, badgeX, badgeY, badgeW, badgeH, 7);
    const badgeGrad = ctx.createLinearGradient(badgeX, badgeY, badgeX, badgeY + badgeH);
    badgeGrad.addColorStop(0, 'rgba(18,18,15,.96)');
    badgeGrad.addColorStop(1, 'rgba(2,3,6,.88)');
    ctx.fillStyle = badgeGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,224,116,.76)';
    ctx.stroke();
    ctx.fillStyle = '#f2d778';
    ctx.font = '800 10px Cinzel, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(localizeCanvasText('ZONE ' + (zone.z + 1)), headerRect.x + headerRect.w / 2, badgeY + badgeH / 2);

    const s0 = zoneScore(zone.z, 0);
    const s1 = zoneScore(zone.z, 1);
    const scoreW = Math.min(302, Math.max(226, zoneRect.w * .62));
    const scoreX = headerRect.x + headerRect.w / 2 - scoreW / 2;
    // Leave a deliberate lane between the Fate pill and the opponent safe row.
    // The previous +27 placement ended one pixel into the row at 4/4/4 scale.
    const scoreY = headerRect.y + 19;
    roundedPath(ctx, scoreX, scoreY, scoreW, 25, 12.5);
    const scoreGrad = ctx.createLinearGradient(scoreX, scoreY, scoreX + scoreW, scoreY + 25);
    scoreGrad.addColorStop(0, 'rgba(13,13,11,.94)');
    scoreGrad.addColorStop(.48, 'rgba(5,5,6,.96)');
    scoreGrad.addColorStop(1, 'rgba(18,14,8,.94)');
    ctx.fillStyle = scoreGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,224,103,.74)';
    ctx.lineWidth = 1.25;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,228,126,.12)';
    ctx.fillRect(scoreX + scoreW * .5 - .5, scoreY + 4, 1, 17);

    const leftScore = snapshot.viewer === 1 ? s1 : s0;
    const rightScore = snapshot.viewer === 1 ? s0 : s1;
    ctx.font = '900 15px system-ui, sans-serif';
    ctx.fillStyle = '#86c9ff';
    ctx.fillText(localizeCanvasText(String(leftScore)), scoreX + 34, scoreY + 13);
    ctx.fillStyle = '#ff8795';
    ctx.fillText(localizeCanvasText(String(rightScore)), scoreX + scoreW - 34, scoreY + 13);
    ctx.fillStyle = 'rgba(255,229,136,.76)';
    ctx.font = '800 7px Cinzel, serif';
    ctx.fillText(localizeCanvasText('FATE'), scoreX + scoreW / 2, scoreY + 12);
    ctx.fillStyle = 'rgba(255,229,136,.34)';
    ctx.fillRect(scoreX + 60, scoreY + 18, scoreW - 120, 1);
  }

  function drawZoneCellPerimeter(ctx, zone, originX, originY, scrollY, clip){
    return;
    const rows = zone && Array.isArray(zone.rows) ? zone.rows : [];
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    rows.forEach(function(row){
      (row.cells || []).forEach(function(cell){
        const r = rect(cell.rect, originX, originY);
        r.y -= Number(scrollY) || 0;
        if(clip && !intersects(r, clip)) return;
        if(!r || !r.w || !r.h) return;
        minX = Math.min(minX, r.x);
        minY = Math.min(minY, r.y);
        maxX = Math.max(maxX, r.x + r.w);
        maxY = Math.max(maxY, r.y + r.h);
      });
    });
    if(!Number.isFinite(minX) || !Number.isFinite(minY) || maxX <= minX || maxY <= minY) return;
    return;
  }

  function intersects(a, b){
    return !!(a && b && a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y);
  }

  function intersectRect(a, b){
    if(!intersects(a, b)) return null;
    const x = Math.max(a.x, b.x);
    const y = Math.max(a.y, b.y);
    const maxX = Math.min(a.x + a.w, b.x + b.w);
    const maxY = Math.min(a.y + a.h, b.y + b.h);
    return {x, y, w:Math.max(0, maxX - x), h:Math.max(0, maxY - y)};
  }

  function zoneScrollMax(zone){
    const rows = zone && zone.rowsRect ? zone.rowsRect : null;
    const content = zone && zone.rowsContentRect ? zone.rowsContentRect : rows;
    if(!rows || !content) return 0;
    return Math.max(0, (Number(content.h) || 0) - (Number(rows.h) || 0));
  }

  function getZoneScroll(zone){
    if(!zone) return 0;
    const max = zoneScrollMax(zone);
    const z = String(zone.z);
    const value = Math.max(0, Math.min(max, Number(zoneScroll[z]) || 0));
    zoneScroll[z] = value;
    return value;
  }

  function drawZoneScrollRail(ctx, zone, clip){
    return;
    const max = zoneScrollMax(zone);
    if(max <= 0 || !clip) return;
    const scrollY = getZoneScroll(zone);
    const railX = clip.x + clip.w - 8;
    const railY = clip.y + 8;
    const railH = Math.max(20, clip.h - 16);
    const thumbH = Math.max(24, railH * (clip.h / (clip.h + max)));
    const thumbY = railY + (railH - thumbH) * (scrollY / max);
    ctx.save();
    ctx.strokeStyle = 'rgba(255,226,96,.18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(railX, railY);
    ctx.lineTo(railX, railY + railH);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,226,96,.54)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(railX, thumbY);
    ctx.lineTo(railX, thumbY + thumbH);
    ctx.stroke();
    ctx.restore();
  }

  function drawTableAtmosphere(ctx, cssW, cssH, boardRect){
    return;
  }

  function drawHoverCue(ctx, hit){
    if(!hit || !hit.rect) return;
    const cardLikeCell = hit.kind === 'cell' && hit.hasCard && hit.cardRect;
    const r = cardLikeCell ? hit.cardRect : (hit.visualRect || hit.rect);
    const good = hit.dragState !== 'invalid';
    ctx.save();
    if(hit.kind === 'card' || cardLikeCell){
      roundedPath(ctx, r.x - 1.5, r.y - 1.5, r.w + 3, r.h + 3, 6);
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = good ? 'rgba(255,224,96,.86)' : 'rgba(255,101,115,.82)';
      ctx.shadowColor = good ? 'rgba(255,218,80,.35)' : 'rgba(255,101,115,.35)';
      ctx.shadowBlur = 8;
      ctx.stroke();
    } else {
      roundedPath(ctx, r.x, r.y, Math.max(0, r.w), Math.max(0, r.h), 5);
      ctx.lineWidth = good ? 1.6 : 2.1;
      ctx.strokeStyle = good ? 'rgba(255,238,142,.76)' : 'rgba(255,101,115,.82)';
      ctx.stroke();
      ctx.fillStyle = good ? 'rgba(236,203,101,.055)' : 'rgba(255,80,92,.08)';
      ctx.fill();
    }
    ctx.restore();
  }

  function drawCardBack(ctx, r, label, assetSrc){
    if(assetSrc && drawAssetCover(ctx, assetSrc, r, function(){ scheduleTextureRender('asset-ready'); })) {
      return;
    }
    const grd = ctx.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
    grd.addColorStop(0, '#142338');
    grd.addColorStop(.48, '#070b15');
    grd.addColorStop(1, '#281420');
    roundedPath(ctx, r.x, r.y, r.w, r.h, Math.max(4, r.w * .06));
    ctx.fillStyle = grd;
    ctx.fill();
    ctx.lineWidth = 1.25;
    ctx.strokeStyle = 'rgba(228,190,83,.72)';
    ctx.stroke();
    ctx.save();
    ctx.globalAlpha = .72;
    ctx.strokeStyle = 'rgba(228,190,83,.38)';
    ctx.lineWidth = 1;
    roundedPath(ctx, r.x + r.w * .12, r.y + r.h * .11, r.w * .76, r.h * .78, Math.max(3, r.w * .04));
    ctx.stroke();
    ctx.fillStyle = 'rgba(242,215,120,.78)';
    ctx.font = '800 ' + Math.max(10, Math.round(r.w * .14)) + 'px Cinzel, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if(label) ctx.fillText(localizeCanvasText(label), r.x + r.w / 2, r.y + r.h / 2);
    ctx.restore();
  }

  function drawPileDeckBack(ctx, r){
    const rec = getAssetImage('deck.png', function(){ scheduleTextureRender('asset-ready'); });
    if(rec && rec.loaded && !rec.failed && rec.img) {
      roundedPath(ctx, r.x, r.y, r.w, r.h, Math.max(4, r.w * .06));
      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#07101d';
      ctx.fillRect(r.x, r.y, r.w, r.h);
      drawImageContain(ctx, rec.img, r.x + 1, r.y + 1, Math.max(1, r.w - 2), Math.max(1, r.h - 2));
      ctx.restore();
      return;
    }
    drawCardBack(ctx, r, 'Deck', 'deck.png');
  }

  function drawPileDiscardCard(ctx, card, r){
    if(!card) return false;
    const visual = card.visual || card;
    const src = fullArtSource(card, visual);
    const rec = getAssetImage(src, function(){ scheduleTextureRender('pile-texture-ready'); });
    if(rec && rec.loaded && !rec.failed && rec.img) {
      roundedPath(ctx, r.x, r.y, r.w, r.h, Math.max(4, r.w * .06));
      ctx.save();
      ctx.clip();
      ctx.fillStyle = '#05070d';
      ctx.fillRect(r.x, r.y, r.w, r.h);
      drawImageContain(ctx, rec.img, r.x + 1, r.y + 1, Math.max(1, r.w - 2), Math.max(1, r.h - 2));
      ctx.restore();
      return true;
    }
    return false;
  }

  function drawEmptyPileSlot(ctx, r){
    const grd = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
    grd.addColorStop(0, 'rgba(14,18,29,.86)');
    grd.addColorStop(1, 'rgba(3,5,10,.92)');
    roundedPath(ctx, r.x, r.y, r.w, r.h, Math.max(4, r.w * .06));
    ctx.fillStyle = grd;
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = 'rgba(255,226,105,.62)';
    ctx.stroke();
    ctx.save();
    ctx.globalAlpha = .72;
    ctx.strokeStyle = 'rgba(255,226,105,.58)';
    ctx.lineWidth = 1.25;
    roundedPath(ctx, r.x + r.w * .14, r.y + r.h * .13, r.w * .72, r.h * .74, Math.max(3, r.w * .04));
    ctx.stroke();
    ctx.restore();
  }

  function drawPileLabelStrip(ctx, pile, r){
    const label = pile && pile.pile === 'deck' ? 'Deck' : 'Discard';
    const count = String(Number(pile && pile.count) || 0);
    const stripH = Math.max(21, Math.min(29, r.h * .23));
    const stripY = r.y + r.h - stripH - 3;
    roundedPath(ctx, r.x + 2, stripY, Math.max(1, r.w - 4), stripH, 4);
    ctx.fillStyle = 'rgba(2,3,7,.88)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(239,205,91,.54)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#d7bd60';
    ctx.font = '800 ' + Math.max(10, Math.round(stripH * .42)) + 'px Cinzel, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(localizeCanvasText(label + ' (' + count + ')'), r.x + r.w / 2, stripY + stripH / 2 + 1);
  }

  function drawPile(ctx, pile){
    if(!pile || !pile.rect) return;
    const r = pile.rect;
    const isDeck = pile.pile === 'deck';
    const top = pile.topCard || null;
    ctx.save();
    roundedPath(ctx, r.x, r.y, r.w, r.h, 7);
    ctx.fillStyle = 'rgba(4,7,13,.78)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(224,188,84,.42)';
    ctx.lineWidth = 1;
    ctx.stroke();
    const cardR = {x:r.x + 1, y:r.y + 1, w:Math.max(1, r.w - 2), h:Math.max(1, r.h - 2)};
    if(isDeck) {
      drawPileDeckBack(ctx, cardR);
    } else if(!top) {
      drawEmptyPileSlot(ctx, cardR);
    } else if(drawPileDiscardCard(ctx, top, cardR)) {
      // The pile preview uses the source image directly for readability.
    } else {
      drawCardContent(ctx, {card:top}, top.visual || top, cardR, function(){ scheduleTextureRender('pile-texture-ready'); }, {pulse:false, tilt:0, hideFateBadge:true});
    }
    drawPileLabelStrip(ctx, pile, r);
    ctx.restore();
  }

  function isPileViewportHovered(pile){
    return !!(pile
      && viewportHoverHit
      && viewportHoverHit.kind === 'pile'
      && Number(viewportHoverHit.playerIndex) === Number(pile.playerIndex)
      && viewportHoverHit.pile === pile.pile);
  }

  function drawPileHoverBorder(ctx, pile, rectOverride){
    const r = rectOverride || (pile && pile.rect);
    if(!r || (pile && !isPileViewportHovered(pile))) return;
    ctx.save();
    roundedPath(ctx, r.x + 1.5, r.y + 1.5, Math.max(1, r.w - 3), Math.max(1, r.h - 3), 8);
    ctx.shadowColor = 'rgba(255,216,92,.54)';
    ctx.shadowBlur = 9;
    ctx.strokeStyle = 'rgba(255,226,100,.86)';
    ctx.lineWidth = 1.9;
    ctx.stroke();
    ctx.shadowBlur = 0;
    roundedPath(ctx, r.x + 5, r.y + 5, Math.max(1, r.w - 10), Math.max(1, r.h - 10), 6);
    ctx.strokeStyle = 'rgba(255,241,151,.36)';
    ctx.lineWidth = .85;
    ctx.stroke();
    ctx.restore();
  }

  function freeSetIids(snapshot){
    return snapshot && snapshot.interaction && Array.isArray(snapshot.interaction.freeSetIids)
      ? snapshot.interaction.freeSetIids
      : [];
  }

  function isSupporterLimitDisabled(item, snapshot){
    const card = item && item.card;
    if(!card || card.type !== 'Supporter') return false;
    const interaction = snapshot && snapshot.interaction ? snapshot.interaction : {};
    if(!interaction.supporterLimitReached) return false;
    if(interaction.currentPlayer !== snapshot.viewer) return false;
    if((interaction.phase || '') !== 'main') return false;
    if(interaction.supporterHardCapReached) return true;
    if(card.counters?.chauffeurFreeSet) return false;
    const iid = card.iid != null ? String(card.iid) : '';
    return freeSetIids(snapshot).indexOf(iid) < 0;
  }

  function isTutorialHandCardDisabled(item, snapshot){
    const card = item && item.card;
    if(!card || typeof tutorialCanPlayHandCardNow !== 'function') return false;
    const interaction = snapshot && snapshot.interaction ? snapshot.interaction : {};
    if(interaction.currentPlayer !== snapshot.viewer) return false;
    return !tutorialCanPlayHandCardNow(card);
  }

  function handHoverEase(){
    return viewportHoverHit && (viewportHoverHit.kind === 'hand-card' || viewportHoverHit.kind === 'hand-effect-icon') ? 1 : 0;
  }

  function isViewportHoveredHandItem(item){
    if(!item || !viewportHoverHit || (viewportHoverHit.kind !== 'hand-card' && viewportHoverHit.kind !== 'hand-effect-icon')) return false;
    const hitIid = viewportHoverHit.iid != null ? String(viewportHoverHit.iid) : '';
    const itemIid = item.iid != null ? String(item.iid) : String(item.card && item.card.iid || '');
    if(hitIid && itemIid && hitIid === itemIid) return true;
    return Number(item.index) === Number(viewportHoverHit.index);
  }

  function hoverHandRect(item){
    if(!item || !item.rect) return null;
    const base = item.rect;
    const eased = handHoverEase();
    const scale = 1 + .025 * eased;
    const lift = 10 * eased;
    const r = {
      x:base.x + base.w / 2 - (base.w * scale) / 2,
      y:base.y - lift,
      w:base.w * scale,
      h:base.h * scale
    };
    const cssW = Math.max(1, Number(window.innerWidth) || 1280);
    const cssH = Math.max(1, Number((window.FateMobileInput?.gameHeight() || window.innerHeight)) || 720);
    r.x = Math.max(8, Math.min(r.x, cssW - r.w - 8));
    r.y = Math.max(8, Math.min(r.y, cssH - r.h - 8));
    return r;
  }

  function drawDisabledCardOverlay(ctx, r, label){
    const radius = Math.max(5, r.w * .055);
    ctx.save();
    roundedPath(ctx, r.x, r.y, r.w, r.h, radius);
    ctx.clip();
    ctx.fillStyle = 'rgba(120,124,130,.38)';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.fillStyle = 'rgba(7,8,11,.28)';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.globalAlpha = .52;
    ctx.fillStyle = 'rgba(210,212,208,.16)';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(218,218,205,.34)';
    ctx.lineWidth = 1.1;
    roundedPath(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, Math.max(4, r.w * .048));
    ctx.stroke();
    ctx.restore();
  }

  function drawHandFanCard(ctx, item, visual, onChange, disabled){
    const baseRect = item && item.rect;
    if(!baseRect) return null;
    const hovered = isViewportHoveredHandItem(item)
      && !isHandCardDragging()
      && !(item.card && item.card.flags && item.card.flags.presentationDeparting)
      && !disabled;
    const r = hovered ? (hoverHandRect(item) || baseRect) : baseRect;
    const angle = hovered ? (Number(item.angle) || 0) * .62 : Number(item.angle) || 0;
    const entry = {card:item.card, c:item.index, r:0, z:0};
    const drawOptions = {pulse:false, tilt:0, lift:hovered ? .06 : 0, hideFateBadge:true, noShadow:true, showStatus:false, showCounters:false};
    if(!angle) {
      drawCardVisual(ctx, entry, visual, r, onChange, drawOptions);
      const plainIconRect = drawHandEffectIcon(ctx, item.card, r);
      if(disabled) drawDisabledCardOverlay(ctx, r);
      return plainIconRect ? {iconRect:plainIconRect, iconHitRect:plainIconRect, cardRect:r} : null;
    }
    const pivot = {x:r.x + r.w / 2, y:r.y + r.h / 2};
    let iconRect = null;
    ctx.save();
    ctx.translate(pivot.x, pivot.y);
    ctx.rotate(angle);
    ctx.translate(-pivot.x, -pivot.y);
    drawCardVisual(ctx, entry, visual, r, onChange, drawOptions);
    iconRect = drawHandEffectIcon(ctx, item.card, r);
    if(disabled) drawDisabledCardOverlay(ctx, r);
    ctx.restore();
    return iconRect
      ? {iconRect, iconHitRect:transformedRectBounds(iconRect, angle, pivot), cardRect:transformedRectBounds(r, angle, pivot)}
      : null;
  }

  function drawViewportHoverOverlay(ctx){
    if(!ctx || !viewportHoverHit || !lastLayout || !lastSnapshot) return;
    if(viewportHoverHit.kind === 'hand-effect-icon') {
      drawHandEffectTooltip(ctx, viewportHoverHit);
      return;
    }
    if(viewportHoverHit.kind === 'hand-card') {
      const handCards = lastLayout.hand && Array.isArray(lastLayout.hand.cards) ? lastLayout.hand.cards : [];
      const item = handCards.find(function(candidate){
        return candidate && viewportHoverHit.iid && String(candidate.iid || (candidate.card && candidate.card.iid) || '') === String(viewportHoverHit.iid);
      }) || handCards.find(function(candidate){ return candidate && Number(candidate.index) === Number(viewportHoverHit.index); });
      if(!item || !item.card || !item.rect) return;
      if(isHandCardDragging() || (item.card.flags && item.card.flags.presentationDeparting)) return;
      const disabled = isSupporterLimitDisabled(item, lastSnapshot) || isTutorialHandCardDisabled(item, lastSnapshot);
      if(disabled) return;
      const hoverRect = hoverHandRect(item) || viewportHoverHit.rect || item.rect;
      const effects = handEffectRows(item.card);
      if(effects.length) {
        drawHandEffectTooltip(ctx, {kind:'hand-card', rect:hoverRect, iconRect:handEffectIconRect(hoverRect), cardRect:hoverRect, card:item.card, effects});
      }
      return;
    }
    if(viewportHoverHit.kind === 'pile') {
      if(viewportHoverHit.rect) {
        drawPileHoverBorder(ctx, null, viewportHoverHit.rect);
        return;
      }
      const piles = lastLayout.piles && Array.isArray(lastLayout.piles.items) ? lastLayout.piles.items : [];
      const pile = piles.find(function(candidate){
        return candidate
          && Number(candidate.playerIndex) === Number(viewportHoverHit.playerIndex)
          && candidate.pile === viewportHoverHit.pile;
      });
      if(pile) drawPileHoverBorder(ctx, pile);
    }
  }

  function drawHandPanel(ctx, handRect, snapshot, count){
    if(!handRect) return;
    const r = handRect;
    ctx.save();
    roundedPath(ctx, r.x, r.y, r.w, r.h, 8);
    const bg = ctx.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
    bg.addColorStop(0, 'rgba(12,13,16,.58)');
    bg.addColorStop(.46, 'rgba(3,4,8,.70)');
    bg.addColorStop(1, 'rgba(10,10,12,.56)');
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(255,226,105,.82)';
    ctx.stroke();
    roundedPath(ctx, r.x + 10, r.y + 10, Math.max(1, r.w - 20), Math.max(1, r.h - 20), 5);
    ctx.lineWidth = 1.3;
    ctx.strokeStyle = 'rgba(255,226,105,.58)';
    ctx.stroke();
    drawCornerRails(ctx, {x:r.x + 17, y:r.y + 17, w:Math.max(1, r.w - 34), h:Math.max(1, r.h - 34)}, 'rgba(255,226,105,.90)', .94);
    const viewer = Number(snapshot && snapshot.viewer) || 0;
    const player = snapshot && snapshot.players && snapshot.players[viewer] ? snapshot.players[viewer] : null;
    const name = player && player.name ? String(player.name) : 'Your';
    const title = name.toUpperCase() + "'S HAND (" + (Number(count) || 0) + ')';
    const tabW = Math.min(260, Math.max(178, title.length * 7.3));
    const tabH = 28;
    const tabX = r.x + r.w / 2 - tabW / 2;
    const tabY = r.y - 14;
    roundedPath(ctx, tabX, tabY, tabW, tabH, 7);
    const tabGrad = ctx.createLinearGradient(tabX, tabY, tabX, tabY + tabH);
    tabGrad.addColorStop(0, 'rgba(29,24,13,.96)');
    tabGrad.addColorStop(1, 'rgba(2,3,7,.94)');
    ctx.fillStyle = tabGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,226,105,.76)';
    ctx.lineWidth = 1.25;
    ctx.stroke();
    ctx.fillStyle = '#d9bb61';
    ctx.font = '800 11px Cinzel, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(localizeCanvasText(title), r.x + r.w / 2, tabY + tabH / 2 + 1);
    ctx.restore();
  }

  function drawCommandGlyph(ctx, command, rect, color){
    const cx = rect.x + rect.w / 2;
    const cy = rect.y + rect.h / 2;
    const s = Math.min(rect.w, rect.h);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = Math.max(1.3, s * .075);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if(command === 'end-turn'){
      ctx.beginPath();
      ctx.moveTo(cx - s * .32, cy - s * .24);
      ctx.lineTo(cx - s * .02, cy);
      ctx.lineTo(cx - s * .32, cy + s * .24);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - s * .02, cy - s * .30);
      ctx.lineTo(cx + s * .34, cy);
      ctx.lineTo(cx - s * .02, cy + s * .30);
      ctx.stroke();
      ctx.globalAlpha *= .55;
      ctx.beginPath();
      ctx.moveTo(cx - s * .38, cy);
      ctx.lineTo(cx - s * .25, cy);
      ctx.moveTo(cx + s * .26, cy);
      ctx.lineTo(cx + s * .40, cy);
      ctx.stroke();
    } else if(command === 'consolidate'){
      ctx.beginPath();
      ctx.moveTo(cx, cy - s * .34);
      ctx.lineTo(cx + s * .34, cy);
      ctx.lineTo(cx, cy + s * .34);
      ctx.lineTo(cx - s * .34, cy);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - s * .18, cy);
      ctx.lineTo(cx + s * .18, cy);
      ctx.moveTo(cx, cy - s * .18);
      ctx.lineTo(cx, cy + s * .18);
      ctx.stroke();
    } else if(command === 'audio'){
      ctx.beginPath();
      ctx.moveTo(cx - s * .34, cy - s * .12);
      ctx.lineTo(cx - s * .14, cy - s * .12);
      ctx.lineTo(cx + s * .08, cy - s * .30);
      ctx.lineTo(cx + s * .08, cy + s * .30);
      ctx.lineTo(cx - s * .14, cy + s * .12);
      ctx.lineTo(cx - s * .34, cy + s * .12);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx + s * .08, cy, s * .20, -0.75, 0.75);
      ctx.arc(cx + s * .10, cy, s * .34, -0.68, 0.68);
      ctx.stroke();
    } else if(command === 'world-chat'){
      roundedPath(ctx, cx - s * .34, cy - s * .24, s * .68, s * .46, s * .11);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - s * .12, cy + s * .22);
      ctx.lineTo(cx - s * .24, cy + s * .36);
      ctx.lineTo(cx + s * .05, cy + s * .22);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - s * .16, cy - s * .02);
      ctx.lineTo(cx + s * .16, cy - s * .02);
      ctx.stroke();
    } else if(command === 'end-game'){
      ctx.beginPath();
      ctx.moveTo(cx - s * .24, cy - s * .24);
      ctx.lineTo(cx + s * .24, cy + s * .24);
      ctx.moveTo(cx + s * .24, cy - s * .24);
      ctx.lineTo(cx - s * .24, cy + s * .24);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawCommandButton(ctx, hitMap, command, label, rect, opts){
    const options = opts || {};
    const disabled = !!options.disabled;
    const primary = !!options.primary;
    const active = !!options.active;
    const danger = !!options.danger;
    const compact = !!options.compact;
    const glyph = options.glyph || command;
    ctx.save();
    const grad = ctx.createLinearGradient(rect.x, rect.y, rect.x, rect.y + rect.h);
    if(primary){
      grad.addColorStop(0, disabled ? 'rgba(48,50,56,.92)' : 'rgba(198,148,50,.97)');
      grad.addColorStop(.42, disabled ? 'rgba(30,32,38,.96)' : 'rgba(84,53,22,.98)');
      grad.addColorStop(1, disabled ? 'rgba(14,16,21,.98)' : 'rgba(7,9,14,.99)');
    } else if(danger) {
      grad.addColorStop(0, disabled ? 'rgba(31,34,39,.88)' : 'rgba(92,33,35,.95)');
      grad.addColorStop(1, disabled ? 'rgba(14,16,20,.94)' : 'rgba(17,8,11,.97)');
    } else if(active) {
      grad.addColorStop(0, disabled ? 'rgba(31,34,39,.88)' : 'rgba(31,83,67,.95)');
      grad.addColorStop(1, disabled ? 'rgba(14,16,20,.94)' : 'rgba(8,17,19,.97)');
    } else {
      grad.addColorStop(0, disabled ? 'rgba(31,34,39,.88)' : 'rgba(28,42,58,.95)');
      grad.addColorStop(1, disabled ? 'rgba(14,16,20,.94)' : 'rgba(7,10,17,.97)');
    }
    roundedPath(ctx, rect.x, rect.y, rect.w, rect.h, primary ? 10 : 7);
    ctx.shadowColor = disabled ? 'transparent' : (active ? 'rgba(102,238,183,.24)' : primary ? 'rgba(255,210,88,.18)' : 'rgba(96,168,255,.12)');
    ctx.shadowBlur = disabled ? 0 : (primary ? 14 : 9);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = primary ? 1.7 : 1.15;
    ctx.strokeStyle = disabled ? 'rgba(156,156,150,.34)' : (active ? 'rgba(123,220,165,.82)' : danger ? 'rgba(255,143,128,.62)' : 'rgba(236,203,101,.68)');
    ctx.stroke();
    ctx.save();
    ctx.globalAlpha = disabled ? .13 : .30;
    ctx.strokeStyle = primary ? 'rgba(255,246,184,.42)' : 'rgba(255,236,159,.22)';
    ctx.beginPath();
    ctx.moveTo(rect.x + 12, rect.y + 8);
    ctx.lineTo(rect.x + rect.w - 12, rect.y + 8);
    ctx.moveTo(rect.x + 12, rect.y + rect.h - 8);
    ctx.lineTo(rect.x + rect.w - 12, rect.y + rect.h - 8);
    ctx.stroke();
    ctx.restore();
    if(glyph){
      const iconSize = primary ? Math.min(34, rect.h - 18) : Math.min(19, rect.h - 11);
      const iconRect = primary
        ? {x:rect.x + 16, y:rect.y + (rect.h - iconSize) / 2, w:iconSize, h:iconSize}
        : {x:rect.x + 9, y:rect.y + (rect.h - iconSize) / 2, w:iconSize, h:iconSize};
      drawCommandGlyph(ctx, glyph, iconRect, disabled ? 'rgba(214,214,206,.36)' : (danger ? 'rgba(255,194,184,.86)' : active ? 'rgba(146,245,198,.88)' : 'rgba(255,224,112,.88)'));
    }
    const labelText = String(label || '');
    ctx.fillStyle = disabled ? 'rgba(200,200,192,.48)' : (danger ? '#ffc4b8' : active ? '#a4f2c8' : '#f2d778');
    const labelScale = labelText.length > 13 ? .20 : (compact ? .28 : .25);
    const labelPx = labelText.length > 16 ? 7 : Math.max(8, Math.round(rect.h * labelScale));
    ctx.font = '800 ' + labelPx + 'px Cinzel, serif';
    ctx.textAlign = glyph ? 'left' : 'center';
    ctx.textBaseline = 'middle';
    const textX = glyph ? rect.x + (primary ? 62 : 34) : rect.x + rect.w / 2;
    const maxTextW = glyph ? Math.max(28, rect.w - (primary ? 72 : 42)) : Math.max(28, rect.w - 16);
    ctx.fillText(localizeCanvasText(labelText), textX, rect.y + rect.h / 2 + 1, maxTextW);
    if(primary && options.subLabel){
      ctx.fillStyle = disabled ? 'rgba(210,210,204,.34)' : 'rgba(255,238,168,.48)';
      ctx.font = '700 8px Cinzel, serif';
      ctx.fillText(localizeCanvasText(String(options.subLabel).toUpperCase()), textX, rect.y + rect.h / 2 + 17);
    }
    ctx.restore();
    hitMap.uiCommands.push({kind:'ui-command', command, disabled, rect});
  }

  function drawCommandDock(ctx, hitMap, snapshot, cssW, cssH){
    const interaction = snapshot && snapshot.interaction ? snapshot.interaction : {};
    const canEndTurn = !!interaction.localActionTurn && !interaction.aiTurnLocked && (interaction.phase || 'main') === 'main';
    const w = clamp(cssW * .218, 268, 312);
    const h = 186;
    const x = Math.max(12, cssW - w - 42);
    const y = Math.max(92, cssH - h - 34);
    const r = {x, y, w, h};
    function dockPath(px, py, pw, ph, cut){
      ctx.beginPath();
      ctx.moveTo(px + cut, py);
      ctx.lineTo(px + pw - cut * .82, py);
      ctx.lineTo(px + pw, py + cut * .82);
      ctx.lineTo(px + pw, py + ph - cut * 1.08);
      ctx.lineTo(px + pw - cut * 1.08, py + ph);
      ctx.lineTo(px + cut * .74, py + ph);
      ctx.lineTo(px, py + ph - cut * .74);
      ctx.lineTo(px, py + cut);
      ctx.closePath();
    }
    ctx.save();
    dockPath(x, y, w, h, 22);
    const bg = ctx.createLinearGradient(x, y, x + w, y + h);
    bg.addColorStop(0, 'rgba(45,35,17,.97)');
    bg.addColorStop(.26, 'rgba(7,11,18,.985)');
    bg.addColorStop(.70, 'rgba(5,8,14,.985)');
    bg.addColorStop(1, 'rgba(18,40,50,.94)');
    ctx.fillStyle = bg;
    ctx.shadowColor = 'rgba(0,0,0,.46)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 10;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.strokeStyle = 'rgba(255,222,92,.82)';
    ctx.lineWidth = 1.45;
    ctx.stroke();
    dockPath(x + 9, y + 9, w - 18, h - 18, 15);
    ctx.strokeStyle = 'rgba(255,226,105,.34)';
    ctx.lineWidth = 1;
    ctx.stroke();
    hitMap.uiCommands.push({kind:'ui-command', command:'dock', disabled:true, rect:r});

    const turnKey = {x:x + 46, y:y + 17, w:w - 92, h:37};
    function turnKeyPath(rg){
      const cut = 8;
      const point = 17;
      ctx.beginPath();
      ctx.moveTo(rg.x + cut, rg.y);
      ctx.lineTo(rg.x + rg.w - point, rg.y);
      ctx.lineTo(rg.x + rg.w, rg.y + rg.h / 2);
      ctx.lineTo(rg.x + rg.w - point, rg.y + rg.h);
      ctx.lineTo(rg.x + cut, rg.y + rg.h);
      ctx.lineTo(rg.x, rg.y + rg.h - cut);
      ctx.lineTo(rg.x, rg.y + cut);
      ctx.closePath();
    }
    ctx.save();
    turnKeyPath(turnKey);
    const keyGrad = ctx.createLinearGradient(turnKey.x, turnKey.y, turnKey.x + turnKey.w, turnKey.y);
    keyGrad.addColorStop(0, canEndTurn ? 'rgba(37,31,18,.98)' : 'rgba(24,27,33,.90)');
    keyGrad.addColorStop(.16, 'rgba(7,10,16,.99)');
    keyGrad.addColorStop(.76, 'rgba(3,6,11,.99)');
    keyGrad.addColorStop(1, canEndTurn ? 'rgba(27,25,14,.98)' : 'rgba(5,7,12,.98)');
    ctx.shadowColor = canEndTurn ? 'rgba(255,211,83,.16)' : 'rgba(0,0,0,.20)';
    ctx.shadowBlur = canEndTurn ? 9 : 5;
    ctx.fillStyle = keyGrad;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 1.45;
    ctx.strokeStyle = canEndTurn ? 'rgba(255,220,94,.74)' : 'rgba(210,210,200,.26)';
    ctx.stroke();

    ctx.fillStyle = canEndTurn ? '#f3d46c' : 'rgba(210,210,202,.43)';
    ctx.font = '900 13px Cinzel, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(localizeCanvasText('END TURN'), turnKey.x + turnKey.w / 2 - 4, turnKey.y + turnKey.h / 2 + .5);

    const arrowX = turnKey.x + turnKey.w - 22;
    const arrowY = turnKey.y + turnKey.h / 2;
    ctx.beginPath();
    [-12, 0].forEach(function(offset){
      ctx.moveTo(arrowX + offset - 3, arrowY - 9);
      ctx.lineTo(arrowX + offset + 9, arrowY);
      ctx.lineTo(arrowX + offset - 3, arrowY + 9);
    });
    ctx.strokeStyle = canEndTurn ? 'rgba(255,231,128,.74)' : 'rgba(210,210,202,.18)';
    ctx.lineWidth = 1.9;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
    hitMap.uiCommands.push({
      kind:'ui-command',
      command:'end-turn',
      disabled:!canEndTurn,
      rect:turnKey
    });
    ctx.strokeStyle = 'rgba(255,226,105,.26)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + 18, y + 63);
    ctx.lineTo(x + w - 18, y + 63);
    ctx.stroke();

    const gap = 9;
    const innerX = x + 18;
    const innerW = w - 36;
    const smallH = 34;
    const row1Y = y + 75;
    const row2Y = row1Y + smallH + 8;
    const row3Y = row2Y + smallH + 8;
    const colW = (innerW - gap) / 2;
    const buttons = [];
    if(typeof G !== 'undefined' && G && G._phase7CurrentMultiplayer === true && typeof window.fatePhase7CanvasActions === 'function'){
      window.fatePhase7CanvasActions().forEach(function(action){ buttons.push(action); });
    }
    if(interaction.consolidating) buttons.push({command:'consolidate', label:'STOP CONSOLIDATION', active:true});
    buttons.push({command:'audio', label:'AUDIO'});
    buttons.push({command:'world-chat', label:'CHAT'});
    buttons.push({command:'end-game', label:'END GAME', danger:true});
    buttons.forEach(function(button, index){
      const col = index % 2;
      const row = Math.floor(index / 2);
      const isLastOdd = buttons.length % 2 === 1 && index === buttons.length - 1;
      const rect = {
        x:isLastOdd ? innerX : innerX + col * (colW + gap),
        y:row === 0 ? row1Y : (row === 1 ? row2Y : row3Y),
        w:isLastOdd ? innerW : colW,
        h:smallH
      };
      drawCommandButton(ctx, hitMap, button.command, button.label, rect, {
        active:!!button.active,
        danger:!!button.danger,
        disabled:!!button.disabled,
        compact:true
      });
    });
    ctx.fillStyle = interaction.consolidating ? 'rgba(143,244,196,.76)' : 'rgba(255,232,132,.42)';
    ctx.font = '700 7px Cinzel, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.restore();
  }

  function drawSceneUi(ctx, layout, snapshot, cssW, cssH){
    const hitMap = {handCards:[], handEffectIcons:[], opponentHandCards:[], piles:[], uiCommands:[]};
    if(!ctx || !layout || !snapshot) return hitMap;
    const handCards = layout.hand && Array.isArray(layout.hand.cards) ? layout.hand.cards : [];
    const handDrawCards = handCards.slice().sort(function(a, b){
      const ah = isViewportHoveredHandItem(a) ? 1 : 0;
      const bh = isViewportHoveredHandItem(b) ? 1 : 0;
      if(ah !== bh) return ah - bh;
      const af = Math.abs(Number(a && a.fanOffset) || 0);
      const bf = Math.abs(Number(b && b.fanOffset) || 0);
      return bf - af || (Number(a && a.index) || 0) - (Number(b && b.index) || 0);
    });
    function drawHandItem(item){
      if(!item || !item.card || !item.rect) return;
      if(isBoardCardHiddenForVfx(item.iid || getCardIid(item.card))) return;
      if(item.card.hidden || item.card._spectatorHidden){
        drawCardBack(ctx, item.rect, '', 'back.png');
        hitMap.handCards.push({kind:'hand-card', index:item.index, iid:item.iid, rect:item.hitRect || item.rect, motionRect:item.rect, card:null, disabled:true});
        return;
      }
      if(item.card.flags && item.card.flags.presentationDeparting) {
        hitMap.handCards.push({kind:'hand-card', index:item.index, iid:item.iid, rect:item.hitRect || item.rect, motionRect:item.rect, card:item.card, disabled:true, departing:true});
        return;
      }
      const visual = item.card.visual || item.card;
      const disabled = isSupporterLimitDisabled(item, snapshot) || isTutorialHandCardDisabled(item, snapshot);
      // Pointer interaction needs the padded, rotation-aware hit rectangle, but
      // card motion must land on the actual 5:7 card plane. Feeding hitRect to
      // the VFX director changes its aspect ratio and visibly stretches draws.
      hitMap.handCards.push({kind:'hand-card', index:item.index, iid:item.iid, rect:item.hitRect || item.rect, motionRect:item.rect, card:item.card, disabled});
      const onChange = function(){ scheduleTextureRender('hand-texture-ready'); };
      const effectIcon = drawHandFanCard(ctx, item, visual, onChange, disabled);
      if(effectIcon && effectIcon.iconRect) {
        hitMap.handEffectIcons.push({
          kind:'hand-effect-icon',
          index:item.index,
          iid:item.iid,
          rect:effectIcon.iconHitRect || effectIcon.iconRect,
          iconRect:effectIcon.iconHitRect || effectIcon.iconRect,
          cardRect:effectIcon.cardRect || item.visualBounds || item.rect,
          card:item.card,
          effects:handEffectRows(item.card)
        });
      }
    }
    handDrawCards.forEach(drawHandItem);

    const oppCards = layout.opponentHand && Array.isArray(layout.opponentHand.cards) ? layout.opponentHand.cards : [];
    oppCards.forEach(function(item){
      if(!item || !item.rect) return;
      if(isBoardCardHiddenForVfx(item.iid || getCardIid(item.card))) return;
      if(item.faceDown || !item.card || item.card.hidden) drawCardBack(ctx, item.rect, '', 'back.png');
      else drawCardContent(ctx, {card:item.card}, item.card.visual || item.card, item.rect, function(){ scheduleTextureRender('opponent-hand-texture-ready'); }, {pulse:false, hideFateBadge:true});
      hitMap.opponentHandCards.push({kind:'opponent-hand-card', index:item.index, iid:item.iid, playerIndex:item.playerIndex, rect:item.rect, card:item.card || null});
    });

    const commandUi = !!document.querySelector(
      '#fate-match-ui-v3, #fate-match-ui-v4, #fate-match-ui-v5, #fate-match-ui-v6, ' +
      '#fate-match-ui-v7, #fate-match-ui-v8, #fate-atlas-ui, [data-renderer-surface="fresh-v8"], ' +
      '[data-renderer-surface="fresh-v9"]'
    ) || document.getElementById('s-game')?.classList.contains('match-ui-v3-live')
      || document.getElementById('s-game')?.classList.contains('match-ui-v4-live')
      || document.getElementById('s-game')?.classList.contains('match-ui-v5-live')
      || document.getElementById('s-game')?.classList.contains('match-ui-v6-live')
      || document.getElementById('s-game')?.classList.contains('match-ui-v7-live')
      || document.getElementById('s-game')?.classList.contains('match-ui-v8-live')
      || document.getElementById('s-game')?.classList.contains('match-ui-v9-live')
      || document.getElementById('s-game')?.classList.contains('match-ui-v10-live')
      || document.getElementById('s-game')?.classList.contains('match-ui-v11-live')
      || document.getElementById('s-game')?.classList.contains('match-ui-v12-live')
      || document.getElementById('s-game')?.classList.contains('match-ui-v13-live')
      || document.getElementById('s-game')?.classList.contains('match-ui-v14-live')
      || document.getElementById('s-game')?.classList.contains('match-ui-v15-live')
      || document.getElementById('s-game')?.classList.contains('match-ui-v16-live')
      || document.getElementById('s-game')?.classList.contains('match-ui-v17-live')
      || document.getElementById('s-game')?.classList.contains('match-ui-v18-live')
      || document.getElementById('s-game')?.classList.contains('match-ui-v19-live');
    const piles = commandUi ? [] : (layout.piles && Array.isArray(layout.piles.items) ? layout.piles.items : []);
    piles.forEach(function(pile){
      if(!pile || !pile.rect) return;
      drawPile(ctx, pile);
      hitMap.piles.push({kind:'pile', playerIndex:pile.playerIndex, pile:pile.pile, rect:pile.hitRect || pile.rect, count:pile.count});
    });
    if(!commandUi) drawCommandDock(ctx, hitMap, snapshot, cssW, cssH);
    return hitMap;
  }

  function drawFinalZoneFlash(ctx, zone, zoneRect){
    const flash = (typeof G !== 'undefined' && G) ? G._finalZoneCanvasFlash : null;
    if(!flash || Number(flash.z) !== Number(zone && zone.z)) return;
    const now = nowMs();
    const start = Number(flash.start) || now;
    const duration = Math.max(120, Number(flash.duration) || 1260);
    const t = Math.max(0, Math.min(1, (now - start) / duration));
    const pulse = Math.sin(Math.PI * t);
    const ctrl = Number(flash.ctrl);
    const color = ctrl === 0 ? '86,165,255' : ctrl === 1 ? '255,104,104' : '232,196,82';
    ctx.save();
    roundedPath(ctx, zoneRect.x, zoneRect.y, zoneRect.w, zoneRect.h, 8);
    ctx.fillStyle = 'rgba(' + color + ',' + (.12 + pulse * .24).toFixed(3) + ')';
    ctx.fill();
    const sweepW = zoneRect.w * (.22 + .40 * pulse);
    const sweepX = zoneRect.x - sweepW + (zoneRect.w + sweepW * 2) * t;
    ctx.save();
    roundedPath(ctx, zoneRect.x, zoneRect.y, zoneRect.w, zoneRect.h, 8);
    ctx.clip();
    const sweep = ctx.createLinearGradient(sweepX, zoneRect.y, sweepX + sweepW, zoneRect.y + zoneRect.h);
    sweep.addColorStop(0, 'rgba(' + color + ',0)');
    sweep.addColorStop(.42, 'rgba(' + color + ',' + (.06 + pulse * .34).toFixed(3) + ')');
    sweep.addColorStop(1, 'rgba(' + color + ',0)');
    ctx.fillStyle = sweep;
    ctx.fillRect(sweepX, zoneRect.y, sweepW, zoneRect.h);
    ctx.restore();
    ctx.lineWidth = 2.8 + pulse * 2.2;
    ctx.strokeStyle = 'rgba(' + color + ',' + (.46 + pulse * .54).toFixed(3) + ')';
    ctx.shadowColor = 'rgba(' + color + ',' + (.34 + pulse * .56).toFixed(3) + ')';
    ctx.shadowBlur = 24 + pulse * 42;
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(255,246,191,' + (.22 + pulse * .34).toFixed(3) + ')';
    roundedPath(ctx, zoneRect.x + 7, zoneRect.y + 7, zoneRect.w - 14, zoneRect.h - 14, 6);
    ctx.stroke();
    ctx.restore();
    if(t < 1) scheduleRender('final-zone-flash');
  }

  function drawFinalZoneFlashOverlay(ctx){
    const flash = (typeof G !== 'undefined' && G) ? G._finalZoneCanvasFlash : null;
    if(!ctx || !flash || !lastLayout) return;
    const layout = lastLayout;
    const originX = Number(layout.boardRect && layout.boardRect.x) || 0;
    const originY = Number(layout.boardRect && layout.boardRect.y) || 0;
    const zones = Array.isArray(layout.zones) ? layout.zones : [];
    const zone = zones.find(function(item){ return Number(item && item.z) === Number(flash.z); });
    if(!zone || !zone.rect) return;
    drawFinalZoneFlash(ctx, zone, rect(zone.rect, originX, originY));
  }

  function drawScene(ctx, layout, snapshot, cssW, cssH, dpr, repaintRegions){
    const originX = Number(layout.boardRect && layout.boardRect.x) || 0;
    const originY = Number(layout.boardRect && layout.boardRect.y) || 0;
    const boardRect = rect(layout.boardRect, originX, originY);
    const hitMap = {cards:[], cells:[], handCards:[], opponentHandCards:[], piles:[]};
    const timeline = getTimeline();
    if(timeline && typeof timeline.tick === 'function') timeline.tick(nowMs());
    const snapshotChangedForMove = !!(snapshot && snapshot.signature && lastMoveSnapshotSignature && snapshot.signature !== lastMoveSnapshotSignature);
    if(snapshot && snapshot.signature) lastMoveSnapshotSignature = snapshot.signature;
    try {
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
    } catch(e) {}
    ctx.clearRect(0, 0, cssW, cssH);
    drawTableAtmosphere(ctx, cssW, cssH, boardRect);

    const zones = Array.isArray(layout.zones) ? layout.zones : [];
    const zoneById = {};
    const bombOverlays = [];
    zones.forEach(function(zone){
      zoneById[String(zone.z)] = zone;
      const zr = rect(zone.rect, originX, originY);
      const hr = rect(zone.headerRect, originX, originY);
      const rowClip = rect(zone.rowsRect, originX, originY);
      const scrollY = getZoneScroll(zone);
      drawZonePanel(ctx, zone, zr, hr, snapshot);

      ctx.save();
      roundedPath(ctx, rowClip.x, rowClip.y, rowClip.w, rowClip.h, 5);
      ctx.clip();
      (zone.rows || []).forEach(function(row){
        const rr = rect(row.rect, originX, originY);
        const cells = row.cells || [];

        cells.forEach(function(cell){
          const cr = rect(cell.rect, originX, originY);
          cr.y -= scrollY;
          if(!intersects(cr, rowClip)) return;
          const hitRect = intersectRect(cr, rowClip);
          hitMap.cells.push({
            z:cell.z,
            r:cell.r,
            c:cell.c,
            rect:hitRect || cr,
            visualRect:cr,
            cardRect:(function(){
              const rr = rect(cell.cardRect || cell.rect, originX, originY);
              rr.y -= scrollY;
              return rr;
            })(),
            hasCard:!!cell.card,
            blocked:cell.blocked || null,
            markSafe:!!cell.markSafe
          });
          roundedPath(ctx, cr.x, cr.y, cr.w, cr.h, 5);
          ctx.fillStyle = row.owner === snapshot.viewer ? 'rgba(45,136,184,.15)' : row.owner < 0 ? 'rgba(184,153,54,.13)' : 'rgba(166,62,76,.14)';
          ctx.fill();
          ctx.lineWidth = 1;
          ctx.strokeStyle = cell.card ? 'rgba(255,232,141,.42)' : (row.owner === snapshot.viewer ? 'rgba(122,202,255,.26)' : row.owner < 0 ? 'rgba(242,214,126,.25)' : 'rgba(255,128,144,.26)');
          ctx.stroke();
          ctx.save();
          ctx.globalAlpha = cell.card ? .10 : .16;
          ctx.strokeStyle = row.owner === snapshot.viewer ? 'rgba(122,202,255,.48)' : row.owner < 0 ? 'rgba(242,214,126,.42)' : 'rgba(255,128,144,.44)';
          ctx.beginPath();
          ctx.moveTo(cr.x + 8, cr.y + 8);
          ctx.lineTo(cr.x + 26, cr.y + 8);
          ctx.moveTo(cr.x + 8, cr.y + 8);
          ctx.lineTo(cr.x + 8, cr.y + 26);
          ctx.moveTo(cr.x + cr.w - 8, cr.y + cr.h - 8);
          ctx.lineTo(cr.x + cr.w - 26, cr.y + cr.h - 8);
          ctx.moveTo(cr.x + cr.w - 8, cr.y + cr.h - 8);
          ctx.lineTo(cr.x + cr.w - 8, cr.y + cr.h - 26);
          ctx.stroke();
          ctx.restore();
          if(cell.blocked?.type === 'blackRoseBomb'){
            // Bombs mark the square even when a card occupies it. Paint them
            // after the cards so the artwork cannot cover the owner's marker.
            bombOverlays.push({rect:cr, clip:rowClip, block:cell.blocked});
          }else if(cell.blocked){
            drawBlockOverlay(ctx, cr, cell.blocked);
          }
          if(cell.henrySuppressed){
            drawHenrySuppressionSquare(ctx, cr);
          }
          const cellSelectionKind = getSelectionTargetKind(cell);
          if(cellSelectionKind) drawSquareSelectionCue(ctx, cr, cellSelectionKind);
          if(isTutorialTargetCell(cell)) drawTutorialTargetCue(ctx, cr);
        });
      });
      drawZoneCellPerimeter(ctx, zone, originX, originY, scrollY, rowClip);
      ctx.restore();
      drawZoneScrollRail(ctx, zone, rowClip);
    });

    let cards = 0;
    const onChange = function(rec, reason){
      if(reason === 'bitmap-ready') return;
      scheduleTextureRender('texture-ready');
    };
    const movingCards = [];
    const depthSortedCards = (layout.cardRects || []).slice().sort(function(a, b){
      const az = a ? zoneById[String(a.z)] : null;
      const bz = b ? zoneById[String(b.z)] : null;
      const ar = rect((a && (a.cardRect || a.rect)) || null, originX, originY);
      const br = rect((b && (b.cardRect || b.rect)) || null, originX, originY);
      ar.y -= getZoneScroll(az);
      br.y -= getZoneScroll(bz);
      return (ar.y + ar.h) - (br.y + br.h);
    });
    prepareCoordinatorAuraFateDelays(depthSortedCards);
    const boardIidCountsForMotion = boardCardIidCounts(layout.cardRects || []);
    refreshBoardMotionIdentityQuarantine(boardIidCountsForMotion);
    depthSortedCards.forEach(function(entry){
      if(!entry || !entry.card) return;
      const zone = zoneById[String(entry.z)];
      const rowClip = zone ? rect(zone.rowsRect, originX, originY) : null;
      const r = rect(entry.cardRect || entry.rect, originX, originY);
      r.y -= getZoneScroll(zone);
      if(rowClip && !intersects(r, rowClip)) return;
      const visibleHitRect = rowClip ? intersectRect(r, rowClip) : r;
      hitMap.cards.push({
        z:entry.z,
        r:entry.r,
        c:entry.c,
        rect:visibleHitRect || r,
        motionRect:r,
        card:entry.card || null
      });
      // Keep the complete hit map while rasterizing only cards that can touch
      // the damaged area, including their tilt, lift and shadow margins.
      const paintMargin = Math.max(48, r.w * .25, r.h * .25);
      if(repaintRegions && !repaintRegions.some(region=>intersects({x:r.x-paintMargin,y:r.y-paintMargin,w:r.w+paintMargin*2,h:r.h+paintMargin*2}, region))){ cards++; return; }
      const visual = entry.card.visual || null;
      const iid = getCardIid(entry.card);
      if(isBoardCardHiddenForVfx(iid) || isBoardCellHiddenForVfx(entry.z, entry.r, entry.c)){
        cards++;
        return;
      }
      observeCardForAnimations(entry.card, visual, r);
      const tributeState = getTributeState(entry);
      if(window.FateSquareFeedbackFx?.captureSet(entry, r, function(captureCtx){
        drawCardVisual(captureCtx, entry, visual, r, onChange, {tributeState, boardH:boardRect.h, opponent:entry.card && entry.card.owner !== snapshot.viewer});
      })){
        cards++;
        return;
      }
      const move = observeCardForMove(entry, r, snapshotChangedForMove, boardIidCountsForMotion);
      if(move && move.kind === 'card-move' && !move.done){
        movingCards.push({entry, visual, rect:r, move, tributeState});
      } else {
        const setPose = window.FateSquareFeedbackFx?.pose(entry, r);
        // A set descends from above its destination, independent of the hand or drag path.
        if(rowClip && !setPose){ ctx.save(); roundedPath(ctx, rowClip.x, rowClip.y, rowClip.w, rowClip.h, 5); ctx.clip(); }
        if(setPose){
          window.FateSquareFeedbackFx.drawSet(ctx, entry, r);
          ctx.save();
          const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
          ctx.translate(cx, cy + setPose.y);
          ctx.rotate(setPose.angle);
          ctx.scale(setPose.scale, setPose.scale);
          ctx.translate(-cx, -cy);
        }
        drawCardVisual(ctx, entry, visual, r, onChange, {tributeState, boardH:boardRect.h, opponent:entry.card && entry.card.owner !== snapshot.viewer});
        if(setPose) ctx.restore();
        const cardSelectionKind = getSelectionTargetKind(entry);
        if(cardSelectionKind) drawSquareSelectionCue(ctx, r, cardSelectionKind);
        if(rowClip && !setPose) ctx.restore();
      }
      cards++;
    });
    movingCards.forEach(function(item){
      const zone = zoneById[String(item.entry.z)];
      const rowClip = zone ? rect(zone.rowsRect, originX, originY) : null;
      const r = rectFromMove(item.move, item.rect);
      const raw = Number(item.move && item.move.progress) || 0;
      const arc = Math.sin(Math.PI * Math.max(0, Math.min(1, raw)));
      const fastBoardMove = item.move && item.move.profile === 'board-fast';
      const lift = fastBoardMove ? 0 : (item.move && item.move.flight ? (.36 + arc * .9) : (.22 + arc * .36));
      const rotate = !fastBoardMove && item.move && item.move.profile === 'tcg-set'
        ? Math.sin(Math.PI * Math.max(0, Math.min(1, raw))) * (Number(item.move.rotatePeak) || 4) * Math.PI / 180
        : 0;
      if(rowClip){ ctx.save(); roundedPath(ctx, rowClip.x, rowClip.y, rowClip.w, rowClip.h, 5); ctx.clip(); }
      drawCardVisual(ctx, item.entry, item.visual, r, onChange, {tributeState:item.tributeState, boardH:boardRect.h, lift, tilt:rotate, opponent:item.entry.card && item.entry.card.owner !== snapshot.viewer});
      const movingSelectionKind = getSelectionTargetKind(item.entry);
      if(movingSelectionKind) drawSquareSelectionCue(ctx, r, movingSelectionKind);
      if(rowClip) ctx.restore();
    });
    bombOverlays.forEach(function(overlay){
      ctx.save();
      const clip = overlay.clip;
      roundedPath(ctx, clip.x, clip.y, clip.w, clip.h, 5);
      ctx.clip();
      drawBlockOverlay(ctx, overlay.rect, overlay.block);
      ctx.restore();
    });
    depthSortedCards.forEach(function(entry){
      if(!entry || !entry.card) return;
      const tributeState = getTributeState(entry);
      if(!tributeState) return;
      const iid = getCardIid(entry.card);
      if(isBoardCardHiddenForVfx(iid) || isBoardCellHiddenForVfx(entry.z, entry.r, entry.c)) return;
      const zone = zoneById[String(entry.z)];
      const rowClip = zone ? rect(zone.rowsRect, originX, originY) : null;
      const r = rect(entry.cardRect || entry.rect, originX, originY);
      r.y -= getZoneScroll(zone);
      if(rowClip && !intersects(r, rowClip)) return;
      if(rowClip){ ctx.save(); roundedPath(ctx, rowClip.x, rowClip.y, rowClip.w, rowClip.h, 5); ctx.clip(); }
      drawConsolidationCardOverlay(ctx, r, tributeState, entry.card && entry.card.owner !== snapshot.viewer);
      if(rowClip) ctx.restore();
    });
    return {cards, zones:zones.length, boardRect, hitMap};
  }

  function syncHoverCanvas(canvas, cssW, cssH, dpr, scaleMetrics){
    const layers = canvas && canvas.__fateLayers ? canvas.__fateLayers : {};
    // Hover is viewport-sized below. Resizing it to the board first discards
    // its backing store twice every time the scene is synchronized.
    const boardLayers = [layers.background, layers.effects, layers.particles].filter(Boolean);
    boardLayers.forEach(function(layer){
      const pxW = Math.max(1, Math.round(cssW * dpr));
      const pxH = Math.max(1, Math.round(cssH * dpr));
      if(layer.width !== pxW) layer.width = pxW;
      if(layer.height !== pxH) layer.height = pxH;
      layer.__fateCssW = cssW;
      layer.__fateCssH = cssH;
      layer.style.width = cssW + 'px';
      layer.style.height = cssH + 'px';
    });
    [layers.ui, layers.topEffects].filter(Boolean).forEach(function(uiLayer){
      const uiW = Math.max(1, window.innerWidth || cssW);
      const uiH = Math.max(1, (window.FateMobileInput?.gameHeight() || window.innerHeight) || cssH);
      const uiPxW = Math.max(1, Math.round(uiW * dpr));
      const uiPxH = Math.max(1, Math.round(uiH * dpr));
      if(uiLayer.width !== uiPxW) uiLayer.width = uiPxW;
      if(uiLayer.height !== uiPxH) uiLayer.height = uiPxH;
      uiLayer.__fateCssW = uiW;
      uiLayer.__fateCssH = uiH;
      uiLayer.style.setProperty('position', 'fixed', 'important');
      uiLayer.style.setProperty('left', '0', 'important');
      uiLayer.style.setProperty('top', '0', 'important');
      uiLayer.style.setProperty('right', 'auto', 'important');
      uiLayer.style.setProperty('bottom', 'auto', 'important');
      uiLayer.style.setProperty('width', uiW + 'px', 'important');
      uiLayer.style.setProperty('height', uiH + 'px', 'important');
    });
    const hoverCanvas = layers.hover || document.getElementById(hoverCanvasId);
    if(!hoverCanvas || !canvas) return null;
    const boardRect = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : {left:0, top:0};
    const hoverW = Math.max(1, window.innerWidth || cssW);
    const hoverH = Math.max(1, (window.FateMobileInput?.gameHeight() || window.innerHeight) || cssH);
    const hoverPxW = Math.max(1, Math.round(hoverW * dpr));
    const hoverPxH = Math.max(1, Math.round(hoverH * dpr));
    if(hoverCanvas.width !== hoverPxW) hoverCanvas.width = hoverPxW;
    if(hoverCanvas.height !== hoverPxH) hoverCanvas.height = hoverPxH;
    hoverCanvas.__fateCssW = hoverW;
    hoverCanvas.__fateCssH = hoverH;
    hoverCanvas.style.setProperty('position', 'fixed', 'important');
    hoverCanvas.style.setProperty('left', '0', 'important');
    hoverCanvas.style.setProperty('top', '0', 'important');
    hoverCanvas.style.setProperty('right', 'auto', 'important');
    hoverCanvas.style.setProperty('bottom', 'auto', 'important');
    hoverCanvas.style.setProperty('width', hoverW + 'px', 'important');
    hoverCanvas.style.setProperty('height', hoverH + 'px', 'important');
    lastCanvasMetrics = Object.assign({cssW, cssH, dpr}, scaleMetrics || {});
    lastHoverMetrics = Object.assign({
      cssW:hoverW,
      cssH:hoverH,
      dpr,
      boardX:Number(boardRect.left) || 0,
      boardY:Number(boardRect.top) || 0
    }, scaleMetrics || {});
    return hoverCanvas;
  }

  function refreshHoverHitFromHitMap(hitMap){
    if(!hoverHit || !hitMap) return;
    const list = hoverHit.kind === 'card' ? hitMap.cards : hitMap.cells;
    const found = Array.isArray(list) ? list.find(function(hit){
      return hit && hit.z === hoverHit.z && hit.r === hoverHit.r && hit.c === hoverHit.c;
    }) : null;
    if(found) hoverHit = Object.assign({kind:hoverHit.kind, dragState:hoverHit.dragState || ''}, found, {dragState:hoverHit.dragState || ''});
  }

  function drawHoverOverlay(options){
    const opts = options || {};
    const metrics = lastHoverMetrics || lastCanvasMetrics;
    const hoverCanvas = document.getElementById(hoverCanvasId);
    const ctx = hoverCanvas && hoverCanvas.getContext ? hoverCanvas.getContext('2d', {alpha:true}) : null;
    if(!ctx || !metrics) return false;
    ctx.setTransform(metrics.dpr, 0, 0, metrics.dpr, 0, 0);
    ctx.clearRect(0, 0, metrics.cssW, metrics.cssH);
    if(hoverHit) {
      ctx.save();
      ctx.translate(Number(metrics.boardX) || 0, Number(metrics.boardY) || 0);
      drawHoverCue(ctx, hoverHit);
      ctx.restore();
    }
    drawViewportHoverOverlay(ctx);
    if(window.FateVfxDirector && typeof window.FateVfxDirector.drawDragPreviewOverlay === 'function'){
      ctx.save();
      ctx.translate(Number(metrics.boardX) || 0, Number(metrics.boardY) || 0);
      window.FateVfxDirector.drawDragPreviewOverlay(ctx);
      ctx.restore();
    }
    renderCounters.hoverLayerRedraws++;
    if(opts.dirty !== false) {
      renderCounters.hoverOnlyDraws++;
      renderCounters.lastDirtyMask = DIRTY_HOVER;
      renderCounters.lastDirtySource = 'hover';
    }
    return true;
  }

  function activationFlashRect(flash){
    if(!flash) return null;
    const iid = String(flash.iid || '');
    const cards = lastHitMap && Array.isArray(lastHitMap.cards) ? lastHitMap.cards : [];
    let hit = null;
    if(iid) {
      hit = cards.find(function(item){ return String(item && item.card && item.card.iid) === iid; });
    }
    if(!hit && Number.isFinite(flash.z) && Number.isFinite(flash.r) && Number.isFinite(flash.c)) {
      hit = cards.find(function(item){
        return item && item.z === flash.z && item.r === flash.r && item.c === flash.c;
      });
    }
    return hit && hit.rect ? hit.rect : flash.rect || null;
  }

  function drawActivationFlashes(ctx){
    if(!ctx || !activeActivationFlashes.length) return;
    const now = nowMs();
    const remaining = [];
    activeActivationFlashes.forEach(function(flash){
      const duration = Math.max(80, Number(flash.duration) || 520);
      const age = now - (Number(flash.startedAt) || now);
      if(age > duration) return;
      remaining.push(flash);
      const r = activationFlashRect(flash);
      if(!r) return;
      const t = Math.max(0, Math.min(1, age / duration));
      const pulse = Math.sin(Math.PI * t);
      const inset = -Math.max(4, r.w * (.035 + pulse * .015));
      const rr = {
        x:r.x + inset,
        y:r.y + inset,
        w:r.w - inset * 2,
        h:r.h - inset * 2
      };
      ctx.save();
      roundedPath(ctx, rr.x, rr.y, rr.w, rr.h, Math.max(6, r.w * .065));
      ctx.shadowColor = 'rgba(255,215,90,.95)';
      ctx.shadowBlur = 10 + pulse * 20;
      ctx.strokeStyle = 'rgba(255,218,86,' + (.92 - t * .15).toFixed(3) + ')';
      ctx.lineWidth = Math.max(2.5, r.w * .034);
      ctx.stroke();
      ctx.shadowBlur = 0;
      roundedPath(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, Math.max(4, r.w * .052));
      ctx.strokeStyle = 'rgba(255,246,184,' + (.55 * pulse).toFixed(3) + ')';
      ctx.lineWidth = Math.max(1, r.w * .012);
      ctx.stroke();
      ctx.restore();
    });
    activeActivationFlashes = remaining;
    if(activeActivationFlashes.length) scheduleRender('activation-flash');
  }

  function flashBoardCardActivation(card, z, r, c, opts){
    const options = opts || {};
    const iid = getCardIid(card);
    const rect = activationFlashRect({iid, z, r, c});
    activeActivationFlashes.push({
      iid,
      z:Number(z),
      r:Number(r),
      c:Number(c),
      rect:rect ? cloneRect(rect) : null,
      startedAt:nowMs(),
      duration:Number(options.duration) || 520
    });
    if(activeActivationFlashes.length > 8) activeActivationFlashes.splice(0, activeActivationFlashes.length - 8);
    scheduleRender('activation-flash');
    return true;
  }

  function drawActivationCinematics(ctx){
    if(!ctx || !activeActivationCinematics.length) return;
    const pending = activeActivationCinematics.splice(0);
    pending.forEach(function(item){
      if(item && typeof item.resolve === 'function' && !item.resolved) {
        item.resolved = true;
        item.resolve(false);
      }
    });
  }

  function playEffectActivationCinematic(card, z, r, c, opts){
    return Promise.resolve(false);
  }

  // Only the director paints the particle and top canvases. Clear each once
  // after its last effect, and conservatively clear unknown canvases.
  const emptyVfxLayers = new WeakSet();
  function drawVfxLayers(layers, cssW, cssH, dpr, options){
    const opts = options || {};
    const director = window.FateVfxDirector;
    const effects = layers && layers.effects;
    const particles = layers && layers.particles;
    const topEffects = layers && layers.topEffects;
    const effectsCtx = effects && effects.getContext ? effects.getContext('2d', {alpha:true}) : null;
    const particleCtx = particles && particles.getContext ? particles.getContext('2d', {alpha:true}) : null;
    const topEffectsCtx = topEffects && topEffects.getContext ? topEffects.getContext('2d', {alpha:true}) : null;
    if(effectsCtx){
      effectsCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if(opts.clearEffects !== false) {
        effectsCtx.clearRect(0, 0, effects.width / dpr, effects.height / dpr);
        renderCounters.effectLayerRedraws++;
      }
    }
    if(particleCtx){
      particleCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if(opts.clearParticles !== false && !emptyVfxLayers.has(particles)) {
        particleCtx.clearRect(0, 0, particles.width / dpr, particles.height / dpr);
        renderCounters.particleLayerRedraws++;
      }
    }
    if(topEffectsCtx){
      topEffectsCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if(opts.clearTopEffects !== false && !emptyVfxLayers.has(topEffects)) {
        topEffectsCtx.clearRect(0, 0, topEffects.width / dpr, topEffects.height / dpr);
      }
    }
    // Invalidate before drawing so a failed frame is cleaned up on retry.
    if(particles) emptyVfxLayers.delete(particles);
    if(topEffects) emptyVfxLayers.delete(topEffects);
    let viewport;
    const result = director && typeof director.draw === 'function' ? director.draw({
      effectsCtx,
      particleCtx,
      topEffectsCtx,
      skipReport:true,
      // Only effects drawn above the board need a viewport conversion.
      get boardViewport(){
        if(viewport === undefined){
          const b=layers.cards?.getBoundingClientRect?.();
          viewport=b ? {x:b.left,y:b.top,sx:b.width/cssW,sy:b.height/cssH} : null;
        }
        return viewport;
      },
      cssW,
      cssH,
      dpr
    }) : null;
    if(result && particleCtx && opts.clearParticles !== false && result.drewParticles === false) emptyVfxLayers.add(particles);
    if(result && topEffectsCtx && opts.clearTopEffects !== false && result.drewTop === false) emptyVfxLayers.add(topEffects);
    if(effectsCtx) {
      drawActivationFlashes(effectsCtx);
      drawActivationCinematics(effectsCtx);
      drawPendingWhenSetGlows(effectsCtx);
      drawFinalZoneFlashOverlay(effectsCtx);
    }
    return result;
  }

  function drawActionCompositorOnlyFrame(layers, source, dirtyMask, started){
    if(!(lastReport && lastReport.available && lastCanvasMetrics)) return null;
    const metrics = lastCanvasMetrics;
    drawVfxLayers(layers, metrics.cssW, metrics.cssH, metrics.dpr, {clearEffects:true, clearParticles:true});
    drawHoverOverlay({dirty:false});
    renderCounters.dirtyDraws++;
    renderCounters.vfxOnlyDraws++;
    renderCounters.actionVfxOnlyDraws++;
    renderCounters.lastVfxLayerOnly = true;
    renderCounters.lastDirtyMask = dirtyMask;
    renderCounters.lastDirtySource = source || '';
    const frameMs = nowMs() - started;
    recordFrameMs(frameMs);
    const layerCount = layerIds.reduce(function(total, id){ return total + (document.getElementById(id) ? 1 : 0); }, 0);
    lastReport = Object.assign({}, lastReport || {}, {
      dirtyDraws:renderCounters.dirtyDraws,
      fullSceneRedraws:renderCounters.fullSceneRedraws,
      backgroundLayerRedraws:renderCounters.backgroundLayerRedraws,
      cardLayerRedraws:renderCounters.cardLayerRedraws,
      effectLayerRedraws:renderCounters.effectLayerRedraws,
      particleLayerRedraws:renderCounters.particleLayerRedraws,
      uiLayerRedraws:renderCounters.uiLayerRedraws,
      hoverLayerRedraws:renderCounters.hoverLayerRedraws,
      hoverOnlyDraws:renderCounters.hoverOnlyDraws,
      vfxOnlyDraws:renderCounters.vfxOnlyDraws,
      actionVfxOnlyDraws:renderCounters.actionVfxOnlyDraws,
      actionVfxFrameRequests:renderCounters.actionVfxFrameRequests,
      vfxFullSceneFallbacks:renderCounters.vfxFullSceneFallbacks,
      deferredVfxFrames:renderCounters.deferredVfxFrames,
      lastVfxLayerOnly:renderCounters.lastVfxLayerOnly,
      lastDirtyMask:renderCounters.lastDirtyMask,
      lastDirtySource:renderCounters.lastDirtySource,
      canvas:Object.assign({}, lastReport.canvas || {}, {
        totalLayerPixelArea:totalLayerPixelArea(),
        layers:layerCount
      }),
      vfx:window.FateVfxDirector && typeof window.FateVfxDirector.report === 'function' ? window.FateVfxDirector.report() : null,
      animations:getTimeline() && typeof getTimeline().report === 'function' ? getTimeline().report() : null,
      lastMs:roundMs(frameMs),
      avgMs:roundMs(averageFrameMs()),
      maxMs:roundMs(maxFrameMs()),
      rafAvgGapMs:roundMs(averageRafGapMs()),
      rafMaxGapMs:roundMs(maxRafGapMs()),
      rafSamples:rafGapSamples.length,
      rafLongIdleGaps,
      renderThroughputFps:averageFrameMs() > 0 ? roundMs(1000 / averageFrameMs()) : 0,
      source
    });
    return lastReport;
  }

  function scheduleHoverDraw(){
    if(hoverRaf) return;
    hoverRaf = requestAnimationFrame(function(){
      recordRafGap();
      hoverRaf = 0;
      drawHoverOverlay();
    });
  }

  function ensureInput(canvas){
    const target = activeBoardSurface() || canvas;
    if(!target || !ownsBoard() || !isActiveMatchScreen()) return;
    if(!window.FateMatchSceneInput) return;
    if(!input) input = new window.FateMatchSceneInput(window.FateMatchRendererAdapter);
    else if(typeof input.updateScene === 'function') input.updateScene(window.FateMatchRendererAdapter);
    input.attach(target);
  }

  function renderFromGameState(options){
    const started = nowMs();
    const source = options && options.source || '';
    let dirtyMask = Number(options && options.dirtyMask) || dirtyMaskForSource(source);
    noteGameplayBurst(dirtyMask);
    if(!isActiveMatchScreen()) return teardownScene('inactive-match-screen');
    const board = activeBoardSurface();
    if(!board) return teardownScene('board-unavailable');
    if(typeof G!=='undefined' && G?.board && typeof forEachBoardCard==='function')window.FuaGarden?.observe();
    const canvas = ensureCanvas(board);
    const layers = canvas && canvas.__fateLayers ? canvas.__fateLayers : {};
    const ctx = canvas && canvas.getContext ? canvas.getContext('2d', {alpha:true}) : null;
    if(!ctx) return null;

    const sourceLower = String(source || '').toLowerCase();
    const actionAnimating = isActionAnimationActive();
    const inspectionSwitch = /^(local-)?allied-hand-switch$/.test(sourceLower);
    if(inspectionSwitch) dirtyMask = DIRTY_HAND | DIRTY_OPP_HAND | DIRTY_PILES | DIRTY_UI;
    const actionHandHover = sourceLower.indexOf('hand-hover') >= 0;
    const forbiddenMask = inspectionSwitch || actionHandHover || isPersistentOverlayAnimationFrame(sourceLower, dirtyMask) ? 0 : forbiddenActionDirtyMask(dirtyMask);
    if(actionAnimating && forbiddenMask && !isActionCommitRenderAllowed()){
      deferActionDirtyRender(source || 'action-active-render', dirtyMask);
      const compositorOnly = drawActionCompositorOnlyFrame(layers, source || 'action-forbidden-render', dirtyMask, started);
      if(compositorOnly) return compositorOnly;
    }

    const vfxOnly = !!(lastReport && lastReport.available && lastCanvasMetrics)
      && !!(dirtyMask & (DIRTY_EFFECTS | DIRTY_PARTICLES))
      && !(dirtyMask & (DIRTY_LAYOUT | DIRTY_BACKGROUND | DIRTY_BOARD_CARDS | DIRTY_HAND | DIRTY_OPP_HAND | DIRTY_PILES | DIRTY_MOTION));
    if(vfxOnly){
      const metrics = lastCanvasMetrics;
      drawVfxLayers(layers, metrics.cssW, metrics.cssH, metrics.dpr, {clearEffects:true, clearParticles:true});
      drawHoverOverlay({dirty:false});
      renderCounters.dirtyDraws++;
      renderCounters.vfxOnlyDraws++;
      renderCounters.lastVfxLayerOnly = true;
      renderCounters.lastDirtyMask = dirtyMask;
      renderCounters.lastDirtySource = source || '';
      const frameMs = nowMs() - started;
      recordFrameMs(frameMs);
      const layerCount = layerIds.reduce(function(total, id){ return total + (document.getElementById(id) ? 1 : 0); }, 0);
      lastReport = Object.assign({}, lastReport || {}, {
        dirtyDraws:renderCounters.dirtyDraws,
        fullSceneRedraws:renderCounters.fullSceneRedraws,
        backgroundLayerRedraws:renderCounters.backgroundLayerRedraws,
        cardLayerRedraws:renderCounters.cardLayerRedraws,
        effectLayerRedraws:renderCounters.effectLayerRedraws,
        particleLayerRedraws:renderCounters.particleLayerRedraws,
        uiLayerRedraws:renderCounters.uiLayerRedraws,
        hoverLayerRedraws:renderCounters.hoverLayerRedraws,
        hoverOnlyDraws:renderCounters.hoverOnlyDraws,
        vfxOnlyDraws:renderCounters.vfxOnlyDraws,
        actionVfxOnlyDraws:renderCounters.actionVfxOnlyDraws,
        actionVfxFrameRequests:renderCounters.actionVfxFrameRequests,
        vfxFullSceneFallbacks:renderCounters.vfxFullSceneFallbacks,
        deferredVfxFrames:renderCounters.deferredVfxFrames,
        deferredActionDirtyFrames:renderCounters.deferredActionDirtyFrames,
        postActionDeferredFrames:renderCounters.postActionDeferredFrames,
        hoverDuringActionSkips:renderCounters.hoverDuringActionSkips,
        pendingWhenSetPulseSkips:renderCounters.pendingWhenSetPulseSkips,
        lastVfxLayerOnly:renderCounters.lastVfxLayerOnly,
        lastDirtyMask:renderCounters.lastDirtyMask,
        lastDirtySource:renderCounters.lastDirtySource,
        canvas:Object.assign({}, lastReport.canvas || {}, {
          totalLayerPixelArea:totalLayerPixelArea(),
          layers:layerCount
        }),
        vfx:window.FateVfxDirector && typeof window.FateVfxDirector.report === 'function' ? window.FateVfxDirector.report() : null,
        lastMs:roundMs(frameMs),
        avgMs:roundMs(averageFrameMs()),
        maxMs:roundMs(maxFrameMs()),
        rafAvgGapMs:roundMs(averageRafGapMs()),
        rafMaxGapMs:roundMs(maxRafGapMs()),
        rafSamples:rafGapSamples.length,
        rafLongIdleGaps,
        renderThroughputFps:averageFrameMs() > 0 ? roundMs(1000 / averageFrameMs()) : 0,
        vfx:window.FateVfxDirector && typeof window.FateVfxDirector.report === 'function' ? window.FateVfxDirector.report() : null,
        animations:getTimeline() && typeof getTimeline().report === 'function' ? getTimeline().report() : null,
        source
      });
      return lastReport;
  }

  function currentLayerSet(){
    const board = activeBoardSurface();
    if(!board) return null;
    const canvas = document.getElementById(canvasId) || ensureCanvas(board);
    return canvas && canvas.__fateLayers ? canvas.__fateLayers : null;
  }

  function scheduleActionVfxFrame(source, dirtyMask){
    if(actionVfxRaf) return true;
    renderCounters.actionVfxFrameRequests++;
    actionVfxRaf = requestAnimationFrame(function(){
      recordRafGap();
      actionVfxRaf = 0;
      if(!isActiveMatchScreen()) {
        teardownScene('action-vfx-offscreen');
        return;
      }
      const layers = currentLayerSet();
      if(!layers) {
        scheduleRender(source || 'vfx-animation');
        return;
      }
      drawActionCompositorOnlyFrame(layers, source || 'action-vfx-animation', dirtyMask || DIRTY_VFX_ONLY, nowMs());
    });
    return true;
  }

    const hoverOnly = !!(lastReport && lastReport.available && lastCanvasMetrics)
      && !!(dirtyMask & DIRTY_HOVER)
      && !(dirtyMask & (DIRTY_LAYOUT | DIRTY_BACKGROUND | DIRTY_BOARD_CARDS | DIRTY_HAND | DIRTY_OPP_HAND | DIRTY_PILES | DIRTY_EFFECTS | DIRTY_MOTION | DIRTY_PARTICLES));
    if(hoverOnly){
      drawHoverOverlay({dirty:true});
      renderCounters.dirtyDraws++;
      renderCounters.lastDirtyMask = dirtyMask;
      renderCounters.lastDirtySource = source || '';
      const frameMs = nowMs() - started;
      recordFrameMs(frameMs);
      lastReport = Object.assign({}, lastReport || {}, {
        dirtyDraws:renderCounters.dirtyDraws,
        hoverLayerRedraws:renderCounters.hoverLayerRedraws,
        hoverOnlyDraws:renderCounters.hoverOnlyDraws,
        lastDirtyMask:renderCounters.lastDirtyMask,
        lastDirtySource:renderCounters.lastDirtySource,
        lastMs:roundMs(frameMs),
        avgMs:roundMs(averageFrameMs()),
        maxMs:roundMs(maxFrameMs()),
        rafAvgGapMs:roundMs(averageRafGapMs()),
        rafMaxGapMs:roundMs(maxRafGapMs()),
        rafSamples:rafGapSamples.length,
        rafLongIdleGaps,
        renderThroughputFps:averageFrameMs() > 0 ? roundMs(1000 / averageFrameMs()) : 0,
        source
      });
      return lastReport;
    }

    const sourceText = sourceLower;
    const overlayPulseOnly = isCardOverlayPulseSource(sourceText);
    // A texture arrival in the same frame must not hide newly marked cards
    // behind the cached snapshot.
    const cardLayerOnly = !sourceText.includes('paired-effect-overlay-fate-start') && !sourceText.includes('card-effect-flash-started')
      && (overlayPulseOnly || sourceText === 'saboteur-card-reveal' || sourceText.indexOf('zone-scroll') >= 0 || sourceText.indexOf('texture-ready') >= 0 || sourceText.indexOf('square-feedback') >= 0)
      && !!(lastReport && lastReport.available && lastLayout && lastSnapshot && lastCanvasMetrics)
      && !!(dirtyMask & DIRTY_BOARD_CARDS)
      && !(dirtyMask & (DIRTY_LAYOUT | DIRTY_BACKGROUND | DIRTY_HAND | DIRTY_OPP_HAND | DIRTY_PILES | DIRTY_MOTION));
    if(cardLayerOnly){
      const metrics = lastCanvasMetrics;
      const cssW = metrics.cssW;
      const cssH = metrics.cssH;
      const dpr = metrics.dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // A High T beat changes one card, not the entire board. Restore its
      // surrounding scene under a clip so overlapping neighbours remain correct.
      const repaintRegions = sourceText === 'fate-odometer' && !actionAnimating
        ? rollingBadgeRegions(lastHitMap.cards, dpr)
        : sourceText === 'high-t-beat' ? (lastHitMap.cards || []).filter(isMusicAnimatedCard).map(hit=>{
        const r = hit.motionRect || hit.rect;
        const margin = Math.max(48, r.w * .25, r.h * .25);
        const x=Math.floor((r.x-margin)*dpr)/dpr, y=Math.floor((r.y-margin)*dpr)/dpr;
        return {x,y,w:Math.ceil((r.x+r.w+margin)*dpr)/dpr-x,h:Math.ceil((r.y+r.h+margin)*dpr)/dpr-y};
      }) : null;
      ctx.save();
      if(repaintRegions && repaintRegions.length){
        ctx.beginPath();
        repaintRegions.forEach(r=>ctx.rect(r.x,r.y,r.w,r.h));
        ctx.clip();
      }
      let draw;
      try { draw = drawScene(ctx, lastLayout, lastSnapshot, cssW, cssH, dpr, repaintRegions && repaintRegions.length ? repaintRegions : null); }
      finally { ctx.restore(); }
      renderCounters.cardLayerRedraws++;
      lastHitMap = {
        cards:draw.hitMap.cards || [],
        cells:draw.hitMap.cells || [],
        handCards:lastHitMap.handCards || [],
        handEffectIcons:lastHitMap.handEffectIcons || [],
        opponentHandCards:lastHitMap.opponentHandCards || [],
        piles:lastHitMap.piles || [],
        uiCommands:lastHitMap.uiCommands || []
      };
      // Persistent card pulses do not invalidate the independent VFX canvases.
      if(!overlayPulseOnly || (dirtyMask & DIRTY_VFX_ONLY)) {
        drawVfxLayers(layers, cssW, cssH, dpr, {clearEffects:true, clearParticles:false});
      }
      refreshHoverHitFromHitMap(draw.hitMap);
      drawHoverOverlay({dirty:false});
      drawCount++;
      renderCounters.dirtyDraws++;
      if(sourceText.indexOf('zone-scroll') >= 0) renderCounters.zoneScrollOnlyDraws++;
      else renderCounters.cardLayerOnlyDraws++;
      renderCounters.lastDirtyMask = dirtyMask;
      renderCounters.lastDirtySource = source || '';
      const frameMs = nowMs() - started;
      recordFrameMs(frameMs);
      const layerCount = layerIds.reduce(function(total, id){ return total + (document.getElementById(id) ? 1 : 0); }, 0);
      lastReport = Object.assign({}, lastReport, {
        draws:drawCount,
        dirtyDraws:renderCounters.dirtyDraws,
        cardLayerRedraws:renderCounters.cardLayerRedraws,
        zoneScrollOnlyDraws:renderCounters.zoneScrollOnlyDraws,
        cardLayerOnlyDraws:renderCounters.cardLayerOnlyDraws,
        deferredVfxFrames:renderCounters.deferredVfxFrames,
        deferredActionDirtyFrames:renderCounters.deferredActionDirtyFrames,
        postActionDeferredFrames:renderCounters.postActionDeferredFrames,
        hoverDuringActionSkips:renderCounters.hoverDuringActionSkips,
        pendingWhenSetPulseSkips:renderCounters.pendingWhenSetPulseSkips,
        lastDirtyMask:renderCounters.lastDirtyMask,
        lastDirtySource:renderCounters.lastDirtySource,
        cards:draw.cards,
        zones:draw.zones,
        hitMap:{cards:lastHitMap.cards.length, cells:lastHitMap.cells.length, handCards:lastHitMap.handCards.length, handEffectIcons:(lastHitMap.handEffectIcons || []).length, opponentHandCards:lastHitMap.opponentHandCards.length, piles:lastHitMap.piles.length, uiCommands:lastHitMap.uiCommands.length},
        canvas:Object.assign({}, lastReport.canvas || {}, {
          totalLayerPixelArea:totalLayerPixelArea(),
          layers:layerCount
        }),
        lastMs:roundMs(frameMs),
        avgMs:roundMs(averageFrameMs()),
        maxMs:roundMs(maxFrameMs()),
        rafAvgGapMs:roundMs(averageRafGapMs()),
        rafMaxGapMs:roundMs(maxRafGapMs()),
        rafSamples:rafGapSamples.length,
        rafLongIdleGaps,
        renderThroughputFps:averageFrameMs() > 0 ? roundMs(1000 / averageFrameMs()) : 0,
        source
      });
      return lastReport;
    }

    let snapshot = options && options.snapshot
      ? options.snapshot
      : (typeof window.fateBuildRenderSnapshot === 'function' ? window.fateBuildRenderSnapshot() : null);
    if(inspectionSwitch && lastSnapshot && snapshot){
      // Keep the presented board fixed while replacing the inspected hand.
      snapshot = {...lastSnapshot, players:snapshot.players, interaction:snapshot.interaction};
    }
    if(actionAnimating) {
      noteActionRendererEvent('layout-rebuild', {dirtySource:source || '', dirtyMask});
    }
    if(!snapshot) {
      lastReport = {available:false, reason:'snapshot-unavailable', version:ADAPTER_VERSION};
      return lastReport;
    }
    // Broad gameplay refreshes request hand and piles even for a board-only
    // Fate change. Preserve those layers when their complete inputs match.
    // Texture arrivals and geometry changes must still paint independently.
    if(lastSnapshot && !actionAnimating && !(dirtyMask & (DIRTY_LAYOUT | DIRTY_BACKGROUND | DIRTY_MOTION))
      && !/texture|asset|hover|resize/i.test(source)){
      const sceneUiKey = s=>JSON.stringify([s.viewer,s.mode,s.players,s.interaction,s.landscape]);
      if(sceneUiKey(lastSnapshot) === sceneUiKey(snapshot)) dirtyMask &= ~(DIRTY_HAND | DIRTY_OPP_HAND | DIRTY_PILES);
    }
    // A turn can expire a blockade without changing Fate, positions or hand.
    // Its chains live on the card layer, which must still be repainted.
    const blockadeKey = value=>JSON.stringify((value?.board || []).flatMap(zone=>
      (zone.rows || []).flatMap(row=>(row.cells || []).filter(cell=>cell.card?.flags?.militaryBlockade)
        .map(cell=>[cell.z,cell.r,cell.c,cell.card.iid]))));
    if(lastSnapshot && blockadeKey(lastSnapshot) !== blockadeKey(snapshot)) dirtyMask |= DIRTY_BOARD_CARDS;
    lastSnapshot = snapshot;

    const measuredBoardRect = board.getBoundingClientRect ? board.getBoundingClientRect() : {left:0, top:0, width:board.clientWidth || 1280, height:board.clientHeight || 720};
    const boardRect = getStableBoardViewport(board, measuredBoardRect);
    const viewportW = Math.max(1, boardRect.width || board.clientWidth || 1280);
    const viewportH = Math.max(1, boardRect.height || board.clientHeight || 720);
    const cssW = viewportW;
    const cssH = viewportH;
    const scaleMetrics = getRenderScaleMetrics(cssW, cssH);
    const effectiveDpr = scaleMetrics.effectiveDpr;
    const layout = typeof window.fateBuildMatchLayout === 'function'
      ? window.fateBuildMatchLayout({
        snapshot,
        viewport:{
          x:boardRect.left || 0,
          y:boardRect.top || 0,
          w:cssW,
          h:cssH,
          dpr:scaleMetrics.rawDpr,
          renderScale:scaleMetrics.renderScale,
          effectiveDpr,
          windowW:window.innerWidth || cssW,
          windowH:(window.FateMobileInput?.gameHeight() || window.innerHeight) || viewportH
        }
      })
      : null;
    if(!layout) {
      lastReport = {available:false, reason:'layout-unavailable', version:ADAPTER_VERSION};
      return lastReport;
    }
    const prevLayoutStructureKey = lastLayoutStructureKey;
    const nextLayoutStructureKey = layoutStructureKey(layout);
    lastLayout = layout;
    lastLayoutStructureKey = nextLayoutStructureKey;
    const dpr = effectiveDpr;
    const pxW = Math.max(1, Math.round(cssW * dpr));
    const pxH = Math.max(1, Math.round(cssH * dpr));
    let canvasResized = false;
    if(canvas.width !== pxW || canvas.height !== pxH){
      if(canvas.width !== pxW) canvas.width = pxW;
      if(canvas.height !== pxH) canvas.height = pxH;
      canvasResized = true;
    }
    canvas.__fateCssW = cssW;
    canvas.__fateCssH = cssH;
    canvas.style.width = cssW + 'px';
    canvas.style.height = cssH + 'px';
    syncHoverCanvas(canvas, cssW, cssH, dpr, scaleMetrics);
    const uiOnly = !!(lastReport && lastReport.available)
      && !(dirtyMask & (DIRTY_LAYOUT | DIRTY_BACKGROUND | DIRTY_BOARD_CARDS | DIRTY_MOTION))
      && !!(dirtyMask & (DIRTY_HAND | DIRTY_OPP_HAND | DIRTY_PILES | DIRTY_EFFECTS | DIRTY_UI));
    if(uiOnly){
      ensureInput(canvas);
      const uiLayer = layers.ui;
      const uiCtx = uiLayer && uiLayer.getContext ? uiLayer.getContext('2d', {alpha:true}) : null;
      if(uiCtx){
        uiCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        uiCtx.clearRect(0, 0, uiLayer.width / dpr, uiLayer.height / dpr);
        renderCounters.uiLayerRedraws++;
      }
      const uiHitMap = uiCtx ? drawSceneUi(uiCtx, layout, snapshot, uiLayer.width / dpr, uiLayer.height / dpr) : {handCards:[], handEffectIcons:[], opponentHandCards:[], piles:[], uiCommands:[]};
      lastHitMap = {
        cards:lastHitMap.cards || [],
        cells:lastHitMap.cells || [],
        handCards:uiHitMap.handCards || [],
        handEffectIcons:uiHitMap.handEffectIcons || [],
        opponentHandCards:uiHitMap.opponentHandCards || [],
        piles:uiHitMap.piles || [],
        uiCommands:uiHitMap.uiCommands || []
      };
      if(dirtyMask & (DIRTY_EFFECTS | DIRTY_PARTICLES | DIRTY_MOTION)) {
        drawVfxLayers(layers, cssW, cssH, dpr, {clearEffects:true, clearParticles:true});
      }
      refreshHoverHitFromHitMap(lastHitMap);
      drawHoverOverlay({dirty:false});
      renderCounters.dirtyDraws++;
      renderCounters.lastDirtyMask = dirtyMask;
      renderCounters.lastDirtySource = source || '';
      const frameMs = nowMs() - started;
      recordFrameMs(frameMs);
      const layerCount = layerIds.reduce(function(total, id){ return total + (document.getElementById(id) ? 1 : 0); }, 0);
      lastReport = Object.assign({}, lastReport, {
        draws:drawCount,
        dirtyDraws:renderCounters.dirtyDraws,
        fullSceneRedraws:renderCounters.fullSceneRedraws,
        backgroundLayerRedraws:renderCounters.backgroundLayerRedraws,
        cardLayerRedraws:renderCounters.cardLayerRedraws,
        effectLayerRedraws:renderCounters.effectLayerRedraws,
        particleLayerRedraws:renderCounters.particleLayerRedraws,
        uiLayerRedraws:renderCounters.uiLayerRedraws,
        hoverLayerRedraws:renderCounters.hoverLayerRedraws,
        hoverOnlyDraws:renderCounters.hoverOnlyDraws,
        vfxOnlyDraws:renderCounters.vfxOnlyDraws,
        actionVfxOnlyDraws:renderCounters.actionVfxOnlyDraws,
        actionVfxFrameRequests:renderCounters.actionVfxFrameRequests,
        vfxFullSceneFallbacks:renderCounters.vfxFullSceneFallbacks,
        deferredVfxFrames:renderCounters.deferredVfxFrames,
        lastVfxLayerOnly:renderCounters.lastVfxLayerOnly,
        lastDirtyMask:renderCounters.lastDirtyMask,
        lastDirtySource:renderCounters.lastDirtySource,
        hand:{v2Cards:lastHitMap.handCards.length},
        opponentHand:{v2Cards:lastHitMap.opponentHandCards.length},
        piles:{v2Piles:lastHitMap.piles.length > 0, v2PileCount:lastHitMap.piles.length},
        hitMap:{cards:lastHitMap.cards.length, cells:lastHitMap.cells.length, handCards:lastHitMap.handCards.length, handEffectIcons:(lastHitMap.handEffectIcons || []).length, opponentHandCards:lastHitMap.opponentHandCards.length, piles:lastHitMap.piles.length, uiCommands:lastHitMap.uiCommands.length},
        canvas:Object.assign({}, lastReport.canvas || {}, {
          dpr:scaleMetrics.rawDpr,
          maxDpr:scaleMetrics.maxDpr,
          renderScale:scaleMetrics.renderScale,
          effectiveDpr,
          totalLayerPixelArea:totalLayerPixelArea(),
          layers:layerCount
        }),
        lastMs:roundMs(frameMs),
        avgMs:roundMs(averageFrameMs()),
        maxMs:roundMs(maxFrameMs()),
        rafAvgGapMs:roundMs(averageRafGapMs()),
        rafMaxGapMs:roundMs(maxRafGapMs()),
        rafSamples:rafGapSamples.length,
        rafLongIdleGaps,
        renderThroughputFps:averageFrameMs() > 0 ? roundMs(1000 / averageFrameMs()) : 0,
        vfx:window.FateVfxDirector && typeof window.FateVfxDirector.report === 'function' ? window.FateVfxDirector.report() : null,
        source
      });
      if(maybeAdaptRenderScale()) scheduleRender('adaptive-render-scale');
      return lastReport;
    }

    const freshCardLayerOnly = !!(lastReport && lastReport.available)
      && !canvasResized
      && !!(dirtyMask & DIRTY_BOARD_CARDS)
      && prevLayoutStructureKey
      && prevLayoutStructureKey === nextLayoutStructureKey
      && !(dirtyMask & (DIRTY_LAYOUT | DIRTY_BACKGROUND | DIRTY_HAND | DIRTY_OPP_HAND | DIRTY_PILES | DIRTY_MOTION));
    if(freshCardLayerOnly){
      ensureInput(canvas);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);
      const draw = drawScene(ctx, layout, snapshot, cssW, cssH, dpr);
      renderCounters.cardLayerRedraws++;
      lastHitMap = {
        cards:draw.hitMap.cards || [],
        cells:draw.hitMap.cells || [],
        handCards:lastHitMap.handCards || [],
        handEffectIcons:lastHitMap.handEffectIcons || [],
        opponentHandCards:lastHitMap.opponentHandCards || [],
        piles:lastHitMap.piles || [],
        uiCommands:lastHitMap.uiCommands || []
      };
      if(dirtyMask & (DIRTY_EFFECTS | DIRTY_PARTICLES)) {
        drawVfxLayers(layers, cssW, cssH, dpr, {clearEffects:true, clearParticles:true});
      } else {
        drawVfxLayers(layers, cssW, cssH, dpr, {clearEffects:true, clearParticles:false});
      }
      refreshHoverHitFromHitMap(draw.hitMap);
      drawHoverOverlay({dirty:false});
      drawCount++;
      renderCounters.dirtyDraws++;
      renderCounters.cardLayerOnlyDraws++;
      renderCounters.lastDirtyMask = dirtyMask;
      renderCounters.lastDirtySource = source || '';
      const layerCount = layerIds.reduce(function(total, id){ return total + (document.getElementById(id) ? 1 : 0); }, 0);
      const frameMs = nowMs() - started;
      recordFrameMs(frameMs);
      lastReport = Object.assign({}, lastReport, {
        draws:drawCount,
        dirtyDraws:renderCounters.dirtyDraws,
        cardLayerRedraws:renderCounters.cardLayerRedraws,
        cardLayerOnlyDraws:renderCounters.cardLayerOnlyDraws,
        zoneScrollOnlyDraws:renderCounters.zoneScrollOnlyDraws,
        deferredVfxFrames:renderCounters.deferredVfxFrames,
        lastDirtyMask:renderCounters.lastDirtyMask,
        lastDirtySource:renderCounters.lastDirtySource,
        cards:draw.cards,
        expectedCards:snapshot.counts && snapshot.counts.boardCards || 0,
        zones:draw.zones,
        hitMap:{cards:lastHitMap.cards.length, cells:lastHitMap.cells.length, handCards:lastHitMap.handCards.length, handEffectIcons:(lastHitMap.handEffectIcons || []).length, opponentHandCards:lastHitMap.opponentHandCards.length, piles:lastHitMap.piles.length, uiCommands:lastHitMap.uiCommands.length},
        canvas:Object.assign({}, lastReport.canvas || {}, {
          dpr:scaleMetrics.rawDpr,
          maxDpr:scaleMetrics.maxDpr,
          renderScale:scaleMetrics.renderScale,
          effectiveDpr,
          totalLayerPixelArea:totalLayerPixelArea(),
          layers:layerCount
        }),
        snapshotSignature:snapshot.signature || '',
        layoutSignature:layout.snapshotSignature || '',
        lastMs:roundMs(frameMs),
        avgMs:roundMs(averageFrameMs()),
        maxMs:roundMs(maxFrameMs()),
        rafAvgGapMs:roundMs(averageRafGapMs()),
        rafMaxGapMs:roundMs(maxRafGapMs()),
        rafSamples:rafGapSamples.length,
        rafLongIdleGaps,
        renderThroughputFps:averageFrameMs() > 0 ? roundMs(1000 / averageFrameMs()) : 0,
        source
      });
      if(maybeAdaptRenderScale()) scheduleRender('adaptive-render-scale');
      scheduleNonFateTimelineFrame();
      return lastReport;
    }

    ['background', 'effects', 'particles', 'topEffects', 'ui'].forEach(function(name){
      const layer = layers[name];
      const layerCtx = layer && layer.getContext ? layer.getContext('2d', {alpha:true}) : null;
      const shouldClear = canvasResized
        || (name === 'background' && !!(dirtyMask & (DIRTY_LAYOUT | DIRTY_BACKGROUND)))
        || (name === 'effects' && !!(dirtyMask & (DIRTY_LAYOUT | DIRTY_EFFECTS | DIRTY_MOTION)))
        || (name === 'particles' && !!(dirtyMask & (DIRTY_LAYOUT | DIRTY_PARTICLES | DIRTY_EFFECTS | DIRTY_MOTION)))
        || (name === 'topEffects' && !!(dirtyMask & (DIRTY_LAYOUT | DIRTY_EFFECTS | DIRTY_MOTION)))
        || (name === 'ui' && !!(dirtyMask & (DIRTY_LAYOUT | DIRTY_HAND | DIRTY_OPP_HAND | DIRTY_PILES | DIRTY_UI)));
      if(!shouldClear) return;
      if(layerCtx){
        layerCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        layerCtx.clearRect(0, 0, layer.width / dpr, layer.height / dpr);
        if(name === 'background') renderCounters.backgroundLayerRedraws++;
        else if(name === 'effects') renderCounters.effectLayerRedraws++;
        else if(name === 'particles') renderCounters.particleLayerRedraws++;
        else if(name === 'ui') renderCounters.uiLayerRedraws++;
      }
    });
    ensureInput(canvas);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);
    const draw = drawScene(ctx, layout, snapshot, cssW, cssH, dpr);
    renderCounters.cardLayerRedraws++;
    const uiCtx = layers.ui && layers.ui.getContext ? layers.ui.getContext('2d', {alpha:true}) : null;
    const shouldDrawUi = canvasResized || !!(dirtyMask & (DIRTY_LAYOUT | DIRTY_HAND | DIRTY_OPP_HAND | DIRTY_PILES | DIRTY_UI));
    const uiHitMap = shouldDrawUi && uiCtx ? drawSceneUi(uiCtx, layout, snapshot, layers.ui.width / dpr, layers.ui.height / dpr) : {
      handCards:lastHitMap.handCards || [],
      handEffectIcons:lastHitMap.handEffectIcons || [],
      opponentHandCards:lastHitMap.opponentHandCards || [],
      piles:lastHitMap.piles || [],
      uiCommands:lastHitMap.uiCommands || []
    };
    lastHitMap = {
      cards:draw.hitMap.cards || [],
      cells:draw.hitMap.cells || [],
      handCards:uiHitMap.handCards || [],
      handEffectIcons:uiHitMap.handEffectIcons || [],
      opponentHandCards:uiHitMap.opponentHandCards || [],
      piles:uiHitMap.piles || [],
      uiCommands:uiHitMap.uiCommands || []
    };
    drawVfxLayers(layers, cssW, cssH, dpr, {clearEffects:true, clearParticles:false});
    refreshHoverHitFromHitMap(draw.hitMap);
    drawHoverOverlay({dirty:false});
    drawCount++;
    if(isActionAnimationActive()) {
      noteActionRendererEvent('full-scene-redraw', {dirtySource:source || '', dirtyMask});
    }
    renderCounters.fullSceneRedraws++;
    if(String(source || '').toLowerCase().indexOf('vfx') >= 0) {
      renderCounters.vfxFullSceneFallbacks++;
      renderCounters.lastVfxLayerOnly = false;
    }
    renderCounters.lastDirtyMask = dirtyMask;
    renderCounters.lastDirtySource = source || '';
    const domCells = 0;
    const domCards = 0;
    const layerCount = layerIds.reduce(function(total, id){ return total + (document.getElementById(id) ? 1 : 0); }, 0);
    const frameMs = nowMs() - started;
    recordFrameMs(frameMs);
    const layerPixelArea = totalLayerPixelArea();
    lastReport = {
      available:true,
      version:ADAPTER_VERSION,
      ownsBoard:ownsBoard(),
      draws:drawCount,
      dirtyDraws:renderCounters.dirtyDraws,
      fullSceneRedraws:renderCounters.fullSceneRedraws,
      zoneScrollOnlyDraws:renderCounters.zoneScrollOnlyDraws,
      cardLayerOnlyDraws:renderCounters.cardLayerOnlyDraws,
      deferredVfxFrames:renderCounters.deferredVfxFrames,
      deferredActionDirtyFrames:renderCounters.deferredActionDirtyFrames,
      postActionDeferredFrames:renderCounters.postActionDeferredFrames,
      hoverDuringActionSkips:renderCounters.hoverDuringActionSkips,
      pendingWhenSetPulseSkips:renderCounters.pendingWhenSetPulseSkips,
      backgroundLayerRedraws:renderCounters.backgroundLayerRedraws,
      cardLayerRedraws:renderCounters.cardLayerRedraws,
      effectLayerRedraws:renderCounters.effectLayerRedraws,
      particleLayerRedraws:renderCounters.particleLayerRedraws,
      uiLayerRedraws:renderCounters.uiLayerRedraws,
      hoverLayerRedraws:renderCounters.hoverLayerRedraws,
      hoverOnlyDraws:renderCounters.hoverOnlyDraws,
      vfxOnlyDraws:renderCounters.vfxOnlyDraws,
      actionVfxOnlyDraws:renderCounters.actionVfxOnlyDraws,
      actionVfxFrameRequests:renderCounters.actionVfxFrameRequests,
      vfxFullSceneFallbacks:renderCounters.vfxFullSceneFallbacks,
      lastVfxLayerOnly:renderCounters.lastVfxLayerOnly,
      lastDirtyMask:renderCounters.lastDirtyMask,
      lastDirtySource:renderCounters.lastDirtySource,
      cards:draw.cards,
      expectedCards:snapshot.counts && snapshot.counts.boardCards || 0,
      zones:draw.zones,
      domCells,
      domCards,
      layerCanvases:layerCount,
      layers:layerCount,
      ownsHand:ownsHand(),
      ownsOpponentHand:ownsOpponentHand(),
      ownsPiles:ownsPiles(),
      hand:{v2Cards:lastHitMap.handCards.length},
      opponentHand:{v2Cards:lastHitMap.opponentHandCards.length},
      piles:{v2Piles:lastHitMap.piles.length > 0, v2PileCount:lastHitMap.piles.length},
      hitMap:{cards:lastHitMap.cards.length, cells:lastHitMap.cells.length, handCards:lastHitMap.handCards.length, handEffectIcons:(lastHitMap.handEffectIcons || []).length, opponentHandCards:lastHitMap.opponentHandCards.length, piles:lastHitMap.piles.length, uiCommands:lastHitMap.uiCommands.length},
      hover:hoverHit ? {kind:hoverHit.kind, z:hoverHit.z, r:hoverHit.r, c:hoverHit.c} : null,
      animations:getTimeline() && typeof getTimeline().report === 'function' ? getTimeline().report() : null,
      vfx:window.FateVfxDirector && typeof window.FateVfxDirector.report === 'function' ? window.FateVfxDirector.report() : null,
      canvas:{
        width:canvas.width,
        height:canvas.height,
        cssW,
        cssH,
        dpr:scaleMetrics.rawDpr,
        maxDpr:scaleMetrics.maxDpr,
        renderScale:scaleMetrics.renderScale,
        effectiveDpr,
        environment:scaleMetrics.environment,
        dprCapped:!!scaleMetrics.dprCapped,
        pixelArea:canvas.width * canvas.height,
        totalLayerPixelArea:layerPixelArea,
        layers:layerCount
      },
      snapshotSignature:snapshot.signature || '',
      layoutSignature:layout.snapshotSignature || '',
      lastMs:roundMs(frameMs),
      avgMs:roundMs(averageFrameMs()),
      maxMs:roundMs(maxFrameMs()),
      rafAvgGapMs:roundMs(averageRafGapMs()),
      rafMaxGapMs:roundMs(maxRafGapMs()),
      rafSamples:rafGapSamples.length,
      rafLongIdleGaps,
      renderThroughputFps:averageFrameMs() > 0 ? roundMs(1000 / averageFrameMs()) : 0,
      source
    };
    if(maybeAdaptRenderScale()) scheduleRender('adaptive-render-scale');
    scheduleNonFateTimelineFrame();
    return lastReport;
  }

  function enqueueRender(source, dirtyMask){
    const src = source || 'scheduled';
    const nextMask = Number(dirtyMask) || dirtyMaskForSource(src);
    const srcLower = String(src || '').toLowerCase();
    const nextIsVfxOnly = isVfxOnlyDirty(nextMask);
    if(isActionAnimationActive() && !isActionCommitRenderAllowed()) {
      if(srcLower.indexOf('viewport-hover') >= 0 || srcLower.indexOf('pile-hover') >= 0) {
        renderCounters.hoverDuringActionSkips++;
        return;
      }
      const forbiddenMask = srcLower.indexOf('hand-hover') >= 0 || isPersistentOverlayAnimationFrame(srcLower, nextMask) ? 0 : forbiddenActionDirtyMask(nextMask);
      if(forbiddenMask) {
        deferActionDirtyRender(src, nextMask);
        return;
      }
    }
    if(!isPersistentOverlayAnimationFrame(srcLower, nextMask) && srcLower.indexOf('hand-hover') < 0 && srcLower.indexOf('post-action-deferred') < 0 && !isActionAnimationActive() && wasActionAnimatingRecently(180) && heavyActionDirtyMask(nextMask)) {
      const age = msSinceLastActionAnimation();
      schedulePostActionRender(src, nextMask, Math.max(24, 180 - (Number.isFinite(age) ? age : 0)));
      return;
    }
    if(redrawRaf && nextIsVfxOnly && (pendingDirtyMask & ~DIRTY_VFX_ONLY)) {
      pendingPostFrameVfx = true;
      renderCounters.deferredVfxFrames++;
      return;
    }
    if(redrawRaf && !nextIsVfxOnly && isVfxOnlyDirty(pendingDirtyMask)) {
      pendingDirtyMask = 0;
      pendingDirtySources = [];
      pendingPostFrameVfx = true;
      renderCounters.deferredVfxFrames++;
    }
    pendingDirtyMask |= nextMask;
    if(pendingDirtySources.indexOf(src) < 0) pendingDirtySources.push(src);
    if(redrawRaf) return;
    redrawRaf = requestAnimationFrame(function(){
      recordRafGap();
      redrawRaf = 0;
      const dirtyMask = pendingDirtyMask || DIRTY_ALL;
      const sources = pendingDirtySources.join('+') || 'scheduled';
      pendingDirtyMask = 0;
      pendingDirtySources = [];
      if(!isActiveMatchScreen()) {
        pendingPostFrameVfx = false;
        teardownScene('scheduled-offscreen');
        return;
      }
      if(ownsBoard()) renderFromGameState({source:sources, dirtyMask});
      if(pendingPostFrameVfx) {
        pendingPostFrameVfx = false;
        scheduleRender('vfx-animation');
      }
    });
  }

  function scheduleRender(source){
    const src = source || 'scheduled';
    enqueueRender(src, dirtyMaskForSource(src));
  }

  function clearDedicatedVfxFrameRequest(){
    if(dedicatedVfxRaf) cancelAnimationFrame(dedicatedVfxRaf);
    if(dedicatedVfxWatchdog) clearTimeout(dedicatedVfxWatchdog);
    dedicatedVfxRaf = 0;
    dedicatedVfxWatchdog = 0;
  }

  function flushDedicatedVfxFrame(){
    const source = dedicatedVfxSource || 'vfx-animation';
    dedicatedVfxSource = '';
    clearDedicatedVfxFrameRequest();
    if(!isActiveMatchScreen()) return;
    const board = activeBoardSurface();
    const canvas = document.getElementById(canvasId) || (board ? ensureCanvas(board) : null);
    const layers = canvas && canvas.__fateLayers ? canvas.__fateLayers : null;
    if(!layers || !(lastReport && lastReport.available && lastCanvasMetrics)) {
      enqueueRender(source, DIRTY_VFX_ONLY);
      return;
    }
    drawActionCompositorOnlyFrame(layers, source, DIRTY_VFX_ONLY, nowMs());
  }

  // Fate deltas are functional feedback. Give them an independent compositor
  // clock so gameplay redraw coalescing, AI work, or a recovery frame cannot
  // strand a number halfway through its rise. The timeout is a watchdog for a
  // starved rAF; progress itself remains wall-clock based in FateVfxDirector.
  function scheduleVfxFrame(source){
    const src = source || 'vfx-animation';
    if(dedicatedVfxSource.indexOf(src) < 0) {
      dedicatedVfxSource = dedicatedVfxSource ? dedicatedVfxSource + '+' + src : src;
    }
    if(dedicatedVfxRaf || dedicatedVfxWatchdog) return true;
    dedicatedVfxRaf = requestAnimationFrame(flushDedicatedVfxFrame);
    if(!document.hidden) dedicatedVfxWatchdog = setTimeout(flushDedicatedVfxFrame, 40);
    return true;
  }

  function report(){
    return Object.assign({
      available:true,
      version:ADAPTER_VERSION,
      ownsBoard:ownsBoard(),
      ownsHand:ownsHand(),
      ownsOpponentHand:ownsOpponentHand(),
      ownsPiles:ownsPiles(),
      enableFlag:localGet('fateEnableMatchRendererV2') === '1',
      defaultEnabled:true,
      disabled:localGet('fateDisableMatchRendererV2') === '1'
    }, lastReport || {}, {
      fateNumberPerformance:{
        presentations:renderCounters.fateNumberPresentations,
        duplicatesSuppressed:renderCounters.fateNumberDuplicatesSuppressed,
        mainThreadFramesAvoided:renderCounters.fateNumberMainThreadFramesAvoided,
        renderer:'css-compositor'
      }
    });
  }

  function getHitMap(){
    return lastHitMap;
  }

  function getSquareViewportRect(z,r,c){
    if(!ownsBoard()) return null;
    const cell=(lastHitMap.cells || []).find(cell=>Number(cell.z)===Number(z)&&Number(cell.r)===Number(r)&&Number(cell.c)===Number(c));
    const box=cell && (cell.cardRect || cell.visualRect || cell.rect);
    const canvas=document.getElementById(cardCanvasId);
    const bounds=canvas?.getBoundingClientRect();
    if(!box || !bounds || !bounds.width || !bounds.height) return null;
    return {left:bounds.left+box.x,top:bounds.top+box.y,width:box.w,height:box.h};
  }

  function setHoverHit(hit){
    const prev = hoverHit;
    const next = hit || null;
    function keyFor(item){
      if(!item) return '';
      const r = item.visualRect || item.rect || item.cardRect || {};
      return [
        item.kind,
        item.z,
        item.r,
        item.c,
        item.dragState || '',
        Math.round(Number(r.x) || 0),
        Math.round(Number(r.y) || 0),
        Math.round(Number(r.w) || 0),
        Math.round(Number(r.h) || 0)
      ].join(':');
    }
    const prevKey = keyFor(prev);
    const nextKey = keyFor(next);
    if(prevKey === nextKey) return;
    hoverHit = next;
    scheduleHoverDraw();
  }

  function viewportHoverKey(hit){
    if(!hit) return '';
    const r = hit.rect || hit.iconRect || hit.cardRect || {};
    const rectKey = [
      Math.round(Number(r.x) || 0),
      Math.round(Number(r.y) || 0),
      Math.round(Number(r.w) || 0),
      Math.round(Number(r.h) || 0)
    ].join(',');
    if(hit.kind === 'hand-card' || hit.kind === 'hand-effect-icon' || hit.kind === 'opponent-hand-card') return [hit.kind, hit.iid || '', hit.index || 0, rectKey].join(':');
    if(hit.kind === 'pile') return [hit.kind, hit.playerIndex, hit.pile || '', rectKey].join(':');
    if(hit.kind === 'ui-command') return [hit.kind, hit.command || '', rectKey].join(':');
    return hit.kind || '';
  }

  function setViewportHoverHit(hit){
    const next = hit && (hit.kind === 'hand-card' || hit.kind === 'hand-effect-icon' || hit.kind === 'pile') ? hit : null;
    const prev = viewportHoverHit;
    if(viewportHoverKey(prev) === viewportHoverKey(next)) return;
    viewportHoverHit = next;
    const prevWasHand = !!(prev && (prev.kind === 'hand-card' || prev.kind === 'hand-effect-icon'));
    const nextIsHand = !!(next && (next.kind === 'hand-card' || next.kind === 'hand-effect-icon'));
    if(prevWasHand || nextIsHand) scheduleRender('hand-hover');
    else scheduleHoverDraw();
  }

  function scrollZoneAtClient(clientX, clientY, deltaY){
    if(!lastLayout || !Array.isArray(lastLayout.zones)) return false;
    const originX = Number(lastLayout.boardRect && lastLayout.boardRect.x) || 0;
    const originY = Number(lastLayout.boardRect && lastLayout.boardRect.y) || 0;
    const zone = lastLayout.zones.find(function(item){
      // Scene input and this adapter API use canvas-local coordinates. Layout
      // rectangles remain viewport-absolute because the board sits beside the
      // profile panel, so normalize the zone rectangle before hit-testing.
      const r = item && item.rowsRect ? rect(item.rowsRect, originX, originY) : null;
      return r && clientX >= r.x && clientX <= r.x + r.w && clientY >= r.y && clientY <= r.y + r.h;
    });
    if(!zone) return false;
    const max = zoneScrollMax(zone);
    if(max <= 0) return false;
    const key = String(zone.z);
    const current = getZoneScroll(zone);
    const next = Math.max(0, Math.min(max, current + (Number(deltaY) || 0) * .72));
    if(Math.abs(next - current) < .5) return true;
    zoneScroll[key] = next;
    scheduleRender('zone-scroll');
    return true;
  }

  function prewarmMatchEntryLayers(options){
    const opts = options || {};
    const started = nowMs();
    const board = activeBoardSurface();
    if(!board) return {ok:false, reason:'missing-board'};
    const cssW = Math.max(960, Math.round(Number(opts.width) || window.innerWidth || 1280));
    const cssH = Math.max(540, Math.round(Number(opts.height) || (window.FateMobileInput?.gameHeight() || window.innerHeight) || 720));
    const scaleMetrics = getRenderScaleMetrics(cssW, cssH);
    const dpr = scaleMetrics.effectiveDpr;
    const pxW = Math.max(1, Math.round(cssW * dpr));
    const pxH = Math.max(1, Math.round(cssH * dpr));
    const ids = [backgroundCanvasId, cardCanvasId, effectCanvasId, particleCanvasId, topEffectCanvasId, hoverCanvasId, uiCanvasId];
    let prepared = 0;
    ids.forEach(function(id){
      const canvas = makeLayerCanvas(id, id === cardCanvasId ? 'Fates Entwined match board' : '');
      if((id === uiCanvasId || id === hoverCanvasId || id === topEffectCanvasId) && document.body && canvas.parentNode !== document.body) document.body.appendChild(canvas);
      else if(id !== uiCanvasId && id !== hoverCanvasId && id !== topEffectCanvasId && canvas.parentNode !== board) board.appendChild(canvas);
      // Creating a 2D context is enough to warm Chromium's canvas path. The
      // prior code allocated seven fullscreen buffers here, then resized them
      // again on the first visible frame, causing a large transient GPU spike.
      if(canvas.width !== 1) canvas.width = 1;
      if(canvas.height !== 1) canvas.height = 1;
      canvas.__fatePrewarmed = true;
      canvas.__fatePrewarmCssW = cssW;
      canvas.__fatePrewarmCssH = cssH;
      canvas.style.display = 'none';
      try{
        const ctx = canvas.getContext && canvas.getContext('2d', {alpha:true});
        if(ctx) {
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.clearRect(0, 0, 1, 1);
          prepared += 1;
        }
      }catch(e){}
    });
    const report = {
      ok:true,
      source:opts.source || 'match-entry-prewarm',
      layers:prepared,
      cssW,
      cssH,
      dpr,
      pxW,
      pxH,
      allocatedPxW:1,
      allocatedPxH:1,
      layerPixelBudget:scaleMetrics.layerPixelBudget,
      ms:roundMs(nowMs() - started)
    };
    try{
      const perf = window.__fatePerf = window.__fatePerf || {};
      perf.matchEntryLayerPrewarm = report;
    }catch(e){}
    return report;
  }

  window.FateMatchRendererAdapter = {
    version:ADAPTER_VERSION,
    ownsBoard,
    ownsHand,
    ownsOpponentHand,
    ownsPiles,
    renderFromGameState,
    scheduleRender,
    resetBoardViewport,
    scheduleVfxFrame,
    presentFateDelta,
    drawHandEffectIcon,
    drawHandEffectTooltip,
    getHitMap,
    getSquareViewportRect,
    setHoverHit,
    setViewportHoverHit,
    scrollZoneAtClient,
    prewarmMatchEntryLayers,
    flashBoardCardActivation,
    playEffectActivationCinematic,
    prewarmAssetImages,
    queuePlacementMotion,
    suppressInitialPlacementMotion,
    hideBoardCardForVfx,
    prepareDiscardSource,
    revealBoardCardAfterVfx,
    hideBoardCellForVfx,
    teardownScene,
    resetPerformanceSamples,
    report,
    enable,
    disable
  };
  window.fateEnableMatchRendererV2 = function(){
    const result = enable();
    if(typeof window.renderBoard === 'function') setTimeout(window.renderBoard, 0);
    return result;
  };
  window.fateDisableMatchRendererV2 = function(){
    const result = disable();
    location.reload();
    return result;
  };
  window.fateMatchRendererV2Report = report;

  window.addEventListener('resize', function(){
    if(!ownsBoard()) return;
    const key = Math.round(window.innerWidth || 0) + 'x' + Math.round((window.FateMobileInput?.gameHeight() || window.innerHeight) || 0) + '@' + Math.round((window.devicePixelRatio || 1) * 100);
    if(key === lastResizeKey) return;
    lastResizeKey = key;
    scheduleRender('resize');
  }, {passive:true});
  window.addEventListener('fate-screen-changed', function(ev){
    const to = ev && ev.detail ? ev.detail.to : '';
    if(to !== 's-game') teardownScene('screen-change');
    else if(window.__fateSkipNextRendererV2ScreenEnter) window.__fateSkipNextRendererV2ScreenEnter = false;
    else if(ownsBoard()) scheduleRender('screen-enter');
  });
})();
