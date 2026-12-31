//  RENDER
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
let _renderGameScheduled = false;
let _renderGameDirty = null;
let _lastBoardRenderSignature = '';
let _lastHandRenderSignature = '';
let _lastHandLabelSignature = '';
let _lastOppHandRenderSignature = '';
let _lastPileRenderSignature = '';
let _lastLandscapeRenderSignature = '';
let _lastBoardStructureSignature = '';
let _lastBoardCellSignatures = null;
let _lastBlockOverlaySignature = '';
let _lastTopBarShellSignature = '';
let _lastPlayerBannersSignature = '';
let _lastTopBarEffectsSourceSignature = '';
let _lastActionBarLayoutSignature = '';
let _lastPlayerBannerActiveSignature = '';
let _renderCalcCache = null;
const jimmyFatePresentationByIid = new Map();
let _renderDiagnosticsEnabled = null;
const RENDER_ALL_PARTS = Object.freeze({
  board:true,
  hand:true,
  scores:true,
  piles:true,
  landscape:true,
  oppHand:true,
  blocks:true,
  topbar:true
});
function roundRenderMs(ms) {
  return Math.round((Number(ms) || 0) * 10) / 10;
}
function isFateSuperPerformanceMode() {
  const root = document.documentElement;
  const body = document.body;
  return !!(
    (root && root.classList && root.classList.contains('fate-super-performance-mode')) ||
    (body && body.classList && body.classList.contains('fate-super-performance-mode'))
  );
}
function getRenderDiagnosticsEnabled() {
  if(_renderDiagnosticsEnabled !== null) return _renderDiagnosticsEnabled;
  try { _renderDiagnosticsEnabled = localStorage.getItem('fateRenderDiagnosticsEnabled') === '1'; }
  catch(e) { _renderDiagnosticsEnabled = false; }
  return _renderDiagnosticsEnabled;
}
function shouldCollectRenderDiagnostics() {
  const perf = typeof window !== 'undefined' ? window.__fatePerf : null;
  return getRenderDiagnosticsEnabled() || !!(perf && perf.fpsWatchdogEnabled);
}
function setRenderDiagnosticsEnabled(enabled) {
  _renderDiagnosticsEnabled = !!enabled;
  try {
    if(enabled) localStorage.setItem('fateRenderDiagnosticsEnabled', '1');
    else localStorage.removeItem('fateRenderDiagnosticsEnabled');
  } catch(e) {}
  return _renderDiagnosticsEnabled;
}
if(typeof window !== 'undefined') {
  window.fateEnableRenderDiagnostics = function(){ return setRenderDiagnosticsEnabled(true); };
  window.fateDisableRenderDiagnostics = function(){ return setRenderDiagnosticsEnabled(false); };
}
function noteRenderBreakdown(totalMs, detail) {
  if(typeof window === 'undefined' || totalMs < 12) return;
  const perf = window.__fatePerf = window.__fatePerf || {};
  if(!Array.isArray(perf.renderBreakdowns)) perf.renderBreakdowns = [];
  perf.renderBreakdowns.push(Object.assign({
    totalMs: roundRenderMs(totalMs),
    screen: document.querySelector('.screen.active')?.id || '',
    inGame: !!document.getElementById('s-game')?.classList.contains('active'),
    at: Date.now()
  }, detail || {}));
  if(perf.renderBreakdowns.length > 40) perf.renderBreakdowns.splice(0, perf.renderBreakdowns.length - 40);
}
function noteRenderRequest(parts, normalized) {
  if(typeof window === 'undefined') return;
  const isBroad = !parts || parts === true || parts === 'all';
  const perf = window.__fatePerf = window.__fatePerf || {};
  const partList = Object.keys(normalized || {}).filter(k => normalized[k]).join(',');
  perf.renderRequests = (perf.renderRequests || 0) + 1;
  perf.lastRenderRequestParts = partList;
  if(isBroad) {
    perf.broadRenderRequests = (perf.broadRenderRequests || 0) + 1;
    perf.lastBroadRenderParts = partList;
    try {
      if(window.FateActionPresentation && typeof window.FateActionPresentation.noteRendererEvent === 'function') {
        window.FateActionPresentation.noteRendererEvent('broad-render-request', {
          source:'renderGame',
          parts:partList
        });
      }
    } catch(e) {}
  } else {
    perf.scopedRenderRequests = (perf.scopedRenderRequests || 0) + 1;
    perf.lastScopedRenderParts = partList;
  }
  if(!shouldCollectRenderDiagnostics()) return;
  let caller = 'unknown';
  try{
    const stack = String(new Error().stack || '').split('\n').map(s=>s.trim()).filter(Boolean);
    caller = stack.find(line => line.indexOf('noteRenderRequest') < 0 && line.indexOf('renderGame') < 0 && line.indexOf('Error') !== 0) || stack[3] || 'unknown';
    caller = caller.replace(/^at\s+/, '').slice(0, 180);
  }catch(e){}
  const stats = perf.renderCallerStats = perf.renderCallerStats || {};
  const item = stats[caller] || { count:0, broad:0, scoped:0, lastAt:0, parts:'' };
  item.count += 1;
  if(isBroad) item.broad += 1;
  else item.scoped += 1;
  item.lastAt = Date.now();
  item.parts = partList;
  stats[caller] = item;
}
function normalizeRenderParts(parts) {
  if(!parts || parts === true || parts === 'all') return {...RENDER_ALL_PARTS};
  if(typeof parts === 'string') return RENDER_ALL_PARTS[parts] ? {[parts]:true} : {};
  const out = {};
  Object.keys(parts || {}).forEach(k=>{
    if(parts[k] && RENDER_ALL_PARTS[k]) out[k] = true;
  });
  return out;
}
function getHandRenderPartForPlayer(player) {
  const viewer = typeof getPerspectivePlayerIndex === 'function' ? getPerspectivePlayerIndex() : 0;
  return Number(player) === viewer ? 'hand' : 'oppHand';
}
function getBoardActionRenderPartsForPlayer(player, options) {
  const opts = options || {};
  const parts = {
    board:true,
    scores:opts.scores !== false,
    blocks:opts.blocks === true,
    topbar:opts.topbar === true
  };
  if(opts.hand !== false) parts[getHandRenderPartForPlayer(player)] = true;
  if(opts.oppHand) parts[getHandRenderPartForPlayer(1 - Number(player))] = true;
  if(opts.bothHands) {
    parts.hand = true;
    parts.oppHand = true;
  }
  if(opts.piles) parts.piles = true;
  if(opts.landscape) parts.landscape = true;
  if(opts.effects) parts.effects = true;
  if(opts.hover) parts.hover = true;
  return parts;
}
function renderBoardActionForPlayer(player, options) {
  const parts = getBoardActionRenderPartsForPlayer(player, options);
  if(typeof scheduleBattleOfPellaThresholdCheck === 'function') scheduleBattleOfPellaThresholdCheck();
  if(typeof rendererV2OwnsBoardScene === 'function' && rendererV2OwnsBoardScene()){
    const partSource = renderPartSource(parts);
    try {
      const perf = window.__fatePerf = window.__fatePerf || {};
      perf.v2BoardActionFastPathRenders = (perf.v2BoardActionFastPathRenders || 0) + 1;
      perf.lastV2BoardActionFastPath = {
        parts:partSource,
        mode:'match-frame-scheduler',
        at:Date.now()
      };
    } catch(e) {}
    FateMatchFrameScheduler.request({
      dirty:parts,
      reason:'board-action-fast-path',
      adapterSource:'board-action-fast-path:' + partSource
    });
    return;
  }
  renderGame(parts);
}
// Placement is a rules commit, not a presentation effect. Paint the new board
// state synchronously so a picker, reaction, or cinematic can never win the
// frame race against the card that caused it.
function renderPlacementCommitImmediately(player, options) {
  const parts = getBoardActionRenderPartsForPlayer(player, Object.assign({
    hand:true,
    scores:true,
    effects:false,
    hover:false
  }, options || {}));
  if(typeof scheduleBattleOfPellaThresholdCheck === 'function') scheduleBattleOfPellaThresholdCheck();
  if(typeof rendererV2OwnsBoardScene === 'function' && rendererV2OwnsBoardScene()
    && window.FateMatchRendererAdapter
    && typeof window.FateMatchRendererAdapter.renderFromGameState === 'function'){
    const source = 'board-action-fast-path:placement-commit,' + renderPartSource(parts);
    const commitRenderNow = (window.performance && performance.now) ? performance.now() : Date.now();
    window.__fateAllowActionCommitRenderUntil = Math.max(
      Number(window.__fateAllowActionCommitRenderUntil) || 0,
      commitRenderNow + 240
    );
    window.FateMatchRendererAdapter.renderFromGameState({source:source});
    if(parts.topbar && typeof updateTopBar === 'function') updateTopBar();
    if(parts.landscape && typeof renderLandscapePanel === 'function') renderLandscapePanel();
    return true;
  }
  renderGameImmediate(parts);
  return true;
}
function afterPlacementPaint(callback) {
  if(typeof callback !== 'function') return false;
  if(typeof requestAnimationFrame !== 'function') {
    setTimeout(callback, 0);
    return true;
  }
  // The first callback is before the browser's next paint. The second runs
  // after that committed board frame has had an opportunity to be displayed.
  requestAnimationFrame(function(){ requestAnimationFrame(callback); });
  return true;
}
if(typeof window !== 'undefined') {
  window.renderPlacementCommitImmediately = renderPlacementCommitImmediately;
  window.fateAfterPlacementPaint = afterPlacementPaint;
}
function shouldDeferGameRenderForPointer(dirty) {
  if(!_pointerDown) return false;
  const parts = dirty || {};
  const gameplayDirty = !!(parts.board || parts.hand || parts.oppHand || parts.piles || parts.scores || parts.blocks || parts.topbar);
  if(!gameplayDirty) return true;
  try {
    const presenter = window.FateActionPresentation;
    if(presenter) {
      if(typeof presenter.isActive === 'function' && presenter.isActive()) return false;
      if(typeof presenter.wasActionRecently === 'function' && presenter.wasActionRecently(420)) return false;
    }
  } catch(e) {}
  try {
    if(typeof G !== 'undefined' && G && (G._actionPresentationActive || G._consolidating || G.placing)) return false;
  } catch(e) {}
  return true;
}
function notePointerRenderDecision(kind, dirty) {
  try {
    const perf = window.__fatePerf = window.__fatePerf || {};
    if(kind === 'deferred') perf.pointerDeferredGameRenders = (perf.pointerDeferredGameRenders || 0) + 1;
    else if(kind === 'bypassed') perf.pointerBypassedGameRenderDeferrals = (perf.pointerBypassedGameRenderDeferrals || 0) + 1;
    perf.lastPointerRenderDecision = {
      kind,
      parts:Object.keys(dirty || {}).filter(function(k){ return dirty[k]; }).join(','),
      at:Date.now()
    };
  } catch(e) {}
}
function mergeRenderParts(a, b) {
  const out = {...(a || {})};
  Object.keys(b || {}).forEach(k=>{ if(b[k]) out[k] = true; });
  return out;
}
function renderPartSource(parts) {
  return Object.keys(parts || {}).filter(function(k){ return parts[k]; }).join(',');
}
function isGameRenderScreenActive() {
  const game = document.getElementById('s-game');
  return !!(game && game.classList.contains('active'));
}
function noteSuppressedOffscreenGameRender(source) {
  if(typeof window === 'undefined') return;
  const perf = window.__fatePerf = window.__fatePerf || {};
  perf.suppressedOffscreenGameRenders = (perf.suppressedOffscreenGameRenders || 0) + 1;
  perf.lastSuppressedGameRender = {
    source: source || 'renderGame',
    screen: document.querySelector('.screen.active')?.id || '',
    at: Date.now()
  };
}
function invalidateRenderCaches() {
  _renderGameScheduled = false;
  _renderGameDirty = null;
  if(window.FateMatchFrameScheduler && typeof window.FateMatchFrameScheduler.reset === 'function') {
    window.FateMatchFrameScheduler.reset('invalidate-render-caches');
  }
  _lastBoardRenderSignature = '';
  _lastHandRenderSignature = '';
  _lastHandLabelSignature = '';
  _lastOppHandRenderSignature = '';
  _lastPileRenderSignature = '';
  _lastLandscapeRenderSignature = '';
  _lastBoardStructureSignature = '';
  _lastBoardCellSignatures = null;
  _lastBlockOverlaySignature = '';
  _lastTopBarShellSignature = '';
  _lastPlayerBannersSignature = '';
  _lastTopBarEffectsSourceSignature = '';
  _lastActionBarLayoutSignature = '';
  _lastPlayerBannerActiveSignature = '';
  _renderCalcCache = null;
}
window.invalidateFateRenderCaches = invalidateRenderCaches;

const FateMatchFrameScheduler = (function(){
  let scheduled = false;
  let flushing = false;
  let dirty = null;
  let adapterSources = [];
  let afterPaint = [];
  let nonCritical = [];
  let lastFlushAt = 0;
  let lastFlushMs = 0;
  let flushCount = 0;
  let requestCount = 0;
  let mergedRequestCount = 0;
  let lastReason = '';
  let lastDirty = '';
  let lastAdapterSources = '';

  function addUnique(list, value){
    const text = String(value || '').trim();
    if(text && list.indexOf(text) < 0) list.push(text);
  }
  function noteRequest(reason, parts){
    try {
      const perf = window.__fatePerf = window.__fatePerf || {};
      perf.matchFrameSchedulerRequests = (perf.matchFrameSchedulerRequests || 0) + 1;
      perf.lastMatchFrameSchedulerRequest = {
        reason:reason || '',
        parts:renderPartSource(parts),
        scheduled,
        at:Date.now()
      };
    } catch(e) {}
  }
  function enqueueTask(list, fn, label){
    if(typeof fn !== 'function') return;
    list.push({fn, label:label || fn.name || 'task'});
  }
  function enqueueTasks(list, tasks){
    if(!tasks) return;
    if(Array.isArray(tasks)) {
      tasks.forEach(function(task){
        if(typeof task === 'function') enqueueTask(list, task, task.name);
        else if(task && typeof task.fn === 'function') enqueueTask(list, task.fn, task.label);
      });
    } else if(typeof tasks === 'function') {
      enqueueTask(list, tasks, tasks.name);
    }
  }
  function runTaskList(list, budgetMs){
    if(!list.length) return 0;
    const started = performance.now ? performance.now() : Date.now();
    let ran = 0;
    while(list.length){
      const task = list.shift();
      try { task.fn(); } catch(err) { console.error('MatchFrameScheduler task failed:', task.label, err); }
      ran++;
      const now = performance.now ? performance.now() : Date.now();
      if(budgetMs && now - started >= budgetMs) {
        setTimeout(function(){ runTaskList(list, budgetMs); }, 0);
        break;
      }
    }
    return ran;
  }
  function v2OwnsMatchScene(){
    try {
      return typeof rendererV2OwnsBoardScene === 'function' && rendererV2OwnsBoardScene();
    } catch(e) {
      return false;
    }
  }
  function adapterOwnedParts(parts){
    return !!(parts && (parts.board || parts.hand || parts.oppHand || parts.piles || parts.scores || parts.blocks || parts.effects || parts.hover));
  }
  function domDirtyFrom(parts){
    const out = {};
    if(parts && parts.topbar) out.topbar = true;
    if(parts && parts.landscape) out.landscape = true;
    return out;
  }
  function schedule(){
    if(scheduled) return;
    scheduled = true;
    _renderGameScheduled = true;
    requestAnimationFrame(flush);
  }
  function request(options){
    const opts = options || {};
    const parts = normalizeRenderParts(opts.dirty || opts.parts || {});
    noteRequest(opts.reason || opts.source || 'request', parts);
    requestCount++;
    if(dirty) mergedRequestCount++;
    dirty = mergeRenderParts(dirty, parts);
    if(opts.adapterSource) addUnique(adapterSources, opts.adapterSource);
    enqueueTasks(afterPaint, opts.afterPaint);
    enqueueTasks(nonCritical, opts.nonCritical);
    lastReason = opts.reason || opts.source || lastReason || 'request';
    schedule();
  }
  function requestRender(parts, reason){
    request({dirty:parts, reason:reason || 'renderGame'});
  }
  function commit(options){
    const opts = options || {};
    if(typeof opts.stateMutation === 'function') opts.stateMutation();
    request({
      dirty:opts.dirty || opts.parts || {},
      reason:opts.reason || 'commit',
      adapterSource:opts.adapterSource,
      afterPaint:opts.afterPaint,
      nonCritical:opts.nonCritical
    });
  }
  function flush(){
    scheduled = false;
    _renderGameScheduled = false;
    if(flushing) return;
    if(!dirty && !adapterSources.length && !afterPaint.length && !nonCritical.length) return;
    flushing = true;
    const started = performance.now ? performance.now() : Date.now();
    const frameDirty = dirty || {};
    const frameSources = adapterSources.slice();
    dirty = null;
    adapterSources = [];
    _renderGameDirty = null;
    try {
      if(!isGameRenderScreenActive()){
        noteSuppressedOffscreenGameRender('MatchFrameScheduler');
        return;
      }
      if(shouldDeferGameRenderForPointer(frameDirty)){
        dirty = mergeRenderParts(dirty, frameDirty);
        frameSources.forEach(function(src){ addUnique(adapterSources, src); });
        _renderDeferredByPointer = true;
        notePointerRenderDecision('deferred', frameDirty);
        return;
      }
      if(_pointerDown) notePointerRenderDecision('bypassed', frameDirty);
      const ownsV2 = v2OwnsMatchScene();
      if(ownsV2 && adapterOwnedParts(frameDirty)) {
        const source = frameSources.join('+') || ('match-frame:' + renderPartSource(frameDirty));
        if(window.FateMatchRendererAdapter && typeof window.FateMatchRendererAdapter.scheduleRender === 'function') {
          window.FateMatchRendererAdapter.scheduleRender(source);
        }
        const domDirty = domDirtyFrom(frameDirty);
        if(domDirty.topbar && typeof updateTopBar === 'function') enqueueTask(afterPaint, function(){ updateTopBar(); }, 'updateTopBar');
        if(domDirty.landscape && typeof renderLandscapePanel === 'function') enqueueTask(afterPaint, function(){ renderLandscapePanel(); }, 'renderLandscapePanel');
      } else {
        performGameRender(frameDirty);
      }
      requestAnimationFrame(function(){
        runTaskList(afterPaint, 3);
        if(nonCritical.length) setTimeout(function(){ runTaskList(nonCritical, 4); }, 0);
      });
    } finally {
      flushing = false;
      const ended = performance.now ? performance.now() : Date.now();
      lastFlushAt = Date.now();
      lastFlushMs = roundRenderMs(ended - started);
      flushCount++;
      lastDirty = renderPartSource(frameDirty);
      lastAdapterSources = frameSources.join('+');
      try {
        const perf = window.__fatePerf = window.__fatePerf || {};
        perf.matchFrameSchedulerFlushes = flushCount;
        perf.matchFrameSchedulerLastFlushMs = lastFlushMs;
        perf.matchFrameSchedulerMergedRequests = mergedRequestCount;
        perf.lastMatchFrameSchedulerFlush = report();
      } catch(e) {}
      if(dirty || afterPaint.length || nonCritical.length) schedule();
    }
  }
  function reset(reason){
    scheduled = false;
    flushing = false;
    dirty = null;
    adapterSources = [];
    afterPaint = [];
    nonCritical = [];
    lastReason = reason || 'reset';
  }
  function report(){
    return {
      available:true,
      version:1,
      scheduled,
      flushing,
      dirty:renderPartSource(dirty || {}),
      adapterSources:adapterSources.join('+'),
      afterPaint:afterPaint.length,
      nonCritical:nonCritical.length,
      flushCount,
      requestCount,
      mergedRequestCount,
      lastFlushAt,
      lastFlushMs,
      lastReason,
      lastDirty,
      lastAdapterSources
    };
  }
  return {request, requestRender, commit, flush, reset, report};
})();
if(typeof window !== 'undefined') window.FateMatchFrameScheduler = FateMatchFrameScheduler;
function replaceElementChildren(el, childOrFrag) {
  if(!el) return;
  if(typeof el.replaceChildren === 'function') el.replaceChildren(childOrFrag);
  else {
    el.innerHTML = '';
    if(childOrFrag) el.appendChild(childOrFrag);
  }
}
function isElectronCardImageRuntime() {
  try {
    return location.protocol === 'file:' || /Electron/i.test(navigator.userAgent || '') || /\belectron=1\b/i.test(location.search || '');
  } catch(e) {
    return false;
  }
}
function getRuntimeCardImageSrc(src, role) {
  if(/^128\.png(?:[?#]|$)/.test(String(src||'')))return '128.png?v=6d09e4276551';
  const refreshedArtVersions={"136":"garden3","20":"20261211-shield-wall","86": "20261125-new-art", "103": "20261125-new-art", "bh21": "eafe10d4d5b1", "108": "3a31783c0a90", "109": "20261109-new-art", "110": "9a612fa44a10", "111": "74d40b6aa868", "112": "e4f6f817509c", "113": "6f1a7a14be76", "114": "311af41dcce1", "115": "b85cd436dea2", "116": "b779d5cc4592", "117": "4b8a523f8e83", "118": "3c4bd09948da", "120": "b549245e0626"};
  const refreshedArtId=String(src||'').split(/[.?]/)[0];
  if(refreshedArtVersions[refreshedArtId]) src=refreshedArtId+'.png?v='+refreshedArtVersions[refreshedArtId];
  if(/^109\.png(?:[?#]|$)/.test(String(src||'')))return src;
  if(/^121\.png(?:[?#]|$)/.test(String(src||'')))return src;
  if(/^122\.png(?:[?#]|$)/.test(String(src||'')))return src;
  if(/^107\.png(?:[?#]|$)/.test(String(src||''))) return '107.png?v=20261011';
  if(/^106\.png(?:[?#]|$)/.test(String(src||''))) return '106.png?v=1a1e0a223fc3';
  if(/^105\.png(?:[?#]|$)/.test(String(src||''))) return '105.png?v=20261009-triangle';
  if(/^(102|104|105)\.png(?:[?#]|$)/.test(String(src||''))) return String(src).split(/[?#]/)[0]+'?v=20261008-card-art';
  if(/^bh10\.png(?:[?#]|$)/.test(String(src||'')))return src;
  if(!src) return src;
  const raw = String(src);
  const m = raw.match(/^([A-Za-z0-9_-]+)\.png([?#].*)?$/);
  if(!m) return raw;
  if(isElectronCardImageRuntime() && (role === 'board' || role === 'hand' || role === 'detail' || role === 'full')) return raw;
  return 'optimized/card-thumbs/' + m[1] + '.jpg' + (m[2] || '');
}
function getFullCardImageFallbackSrc(src) {
  if(!src) return '';
  const raw = String(src);
  const m = raw.match(/(?:^|\/)optimized\/card-thumbs\/([A-Za-z0-9_-]+)\.jpg(?:[?#].*)?$/);
  if(m) return m[1] + '.png';
  // Installed builds made before the nested card-art folders were packaged
  // can still recover the original root card image instead of rendering a
  // blank deck slot, board letter, or empty information-window portrait.
  const nested = raw.match(/(?:^|\/)assets\/(?:morale|pressure)-card-reworks\/([A-Za-z0-9_-]+)\.png(?:[?#].*)?$/);
  return nested ? (nested[1] + '.png') : raw;
}
window.getFullCardImageFallbackSrc = getFullCardImageFallbackSrc;
// Optimized card art is preferred for dense grids, but a newly added card can
// briefly exist before its generated thumbnail does. Recover every card-image
// surface—including deck pickers—through the packaged full PNG instead of
// leaving a broken image/alt-text tile.
if(typeof document !== 'undefined') document.addEventListener('error', function(event){
  const image = event && event.target;
  if(typeof HTMLImageElement === 'undefined' || !(image instanceof HTMLImageElement)) return;
  const current = String(image.getAttribute('src') || '');
  const fallback = getFullCardImageFallbackSrc(current);
  if(!fallback || fallback === current || image.dataset.cardFullFallbackApplied === '1') return;
  image.dataset.cardFullFallbackApplied = '1';
  image.src = fallback;
}, true);
function shouldUseCanvasBoardVisuals() {
  try {
    if(window.FATE_RUNTIME_FORCE_DOM_BOARD) return false;
    if(window.FATE_FORCE_DOM_BOARD_UNTIL && typeof performance !== 'undefined' && performance.now && performance.now() < window.FATE_FORCE_DOM_BOARD_UNTIL) return false;
    if(/\bdomBoard=1\b/i.test(location.search || '')) return false;
    if(localStorage && localStorage.getItem('fateDisableCanvasBoard') === '1') return false;
    if(/\bcanvasBoard=1\b/i.test(location.search || '')) return true;
    if(localStorage && localStorage.getItem('fateEnableCanvasBoard') === '1') return true;
    if(typeof G !== 'undefined' && G && (G._markSelecting || (Array.isArray(G.extraRows) && G.extraRows.some(function(n){ return Number(n) > 0; })))) return false;
  } catch(e) {}
  return !!(window.HTMLCanvasElement && window.requestAnimationFrame);
}
window.shouldUseCanvasBoardVisuals = shouldUseCanvasBoardVisuals;
if(shouldUseCanvasBoardVisuals()) {
  document.documentElement.classList.add('fate-canvas-board-mode');
  window.FATE_USE_CANVAS_BOARD = true;
} else {
  document.documentElement.classList.remove('fate-canvas-board-mode');
  window.FATE_USE_CANVAS_BOARD = false;
}
const _cardDetailImagePreloadCache = new Set();
function preloadCardDetailImage(card) {
  if(!card || !card.img || typeof Image === 'undefined') return;
  const src = String(card.img);
  if(_cardDetailImagePreloadCache.has(src)) return;
  _cardDetailImagePreloadCache.add(src);
  const img = new Image();
  img.decoding = 'async';
  img.src = src;
  if(typeof img.decode === 'function') img.decode().catch(function(){});
}
function beginRenderCalculationFrame() {
  _renderCalcCache = { effectiveFate:new Map(), zoneScores:new Map(), baseScores:new Map() };
}
function jimmyFatePresentationSignature(owner) {
  const direct = Math.max(0, Number(Array.isArray(G && G.damageDoneP) ? G.damageDoneP[owner] : 0) || 0);
  let continuous = 0;
  const sources = G && G._phase7CurrentMultiplayer === true ? null : (G && G._continuousDamageSources);
  if(sources && typeof sources.forEach === 'function') {
    sources.forEach(function(key){
      if(typeof key === 'string' && key.startsWith(String(owner) + ':')) continuous += 1;
    });
  }
  return direct + ':' + continuous;
}
function presentJimmyDynamicFateGain(card, value) {
  if(!card || !(typeof cardActsAsPassive === 'function' && cardActsAsPassive(card, '41'))) return;
  const iid = String(card.iid || card.id || 'jimmy');
  const signature = jimmyFatePresentationSignature(card.owner);
  const previous = jimmyFatePresentationByIid.get(iid);
  const next = {value:Math.max(0, Number(value) || 0), signature};
  jimmyFatePresentationByIid.set(iid, next);
  if(jimmyFatePresentationByIid.size > 512) jimmyFatePresentationByIid.delete(jimmyFatePresentationByIid.keys().next().value);
  if(!previous || previous.signature === signature || next.value <= previous.value) return;
  if(typeof playFateChangeSound === 'function') playFateChangeSound(card, previous.value, next.value, card.owner);
  if(typeof window.queueLegacyJimmyWrathPresentation === 'function' && !G._phase7CurrentMultiplayer && !G._onlineRoomCode) {
    window.queueLegacyJimmyWrathPresentation(card, Math.max(0, Number(G.damageDoneP?.[card.owner] || 0)), {source:'derived-render'});
    return;
  }
  if(typeof flashCardEffect === 'function') {
    flashCardEffect(card, 'jimmy_wrath', {
      label:"A True Incel's Wrath",
      soundKey:['jimmy-wrath', iid, signature].join(':'),
      onlineRemote:true
    });
  }
}
function getCachedEffectiveFate(card, z) {
  if(!card) return 0;
  // Projected Fate can change while a hidden card's local fields stay identical.
  if(G?._phase7CurrentMultiplayer === true && G?._phase7ZoneScores && Number.isFinite(card._authoritativeFate)) return card._authoritativeFate;
  if(!_renderCalcCache || typeof getEffectiveFate !== 'function') {
    const value = getEffectiveFate(card, z);
    presentJimmyDynamicFateGain(card, value);
    if(typeof observeChineseMacArthurDerivedFate === 'function') observeChineseMacArthurDerivedFate(card, value);
    return value;
  }
  const flowerSquare = card._bh12FlowerSquare
    ? [card._bh12FlowerSquare.z, card._bh12FlowerSquare.r, card._bh12FlowerSquare.c].join(',')
    : '';
  const key = String(z) + ':' + String(card.iid || card.id || '') + ':' + String(card.currentFate) + ':'
    + String(Number(card._permanentFateOverflowDebuff) || 0) + ':' + flowerSquare + ':'
    + (card.faceDown ? 1 : 0) + ':' + (card.immuneFlag ? 1 : 0) + ':'
    + (card._markedForDeath ? 1 : 0) + ':' + (card.usesLeft || 0);
  if(_renderCalcCache.effectiveFate.has(key)) return _renderCalcCache.effectiveFate.get(key);
  const value = getEffectiveFate(card, z);
  _renderCalcCache.effectiveFate.set(key, value);
  presentJimmyDynamicFateGain(card, value);
  if(typeof observeChineseMacArthurDerivedFate === 'function') observeChineseMacArthurDerivedFate(card, value);
  return value;
}
function getCachedBaseZoneScore(z, player) {
  if(!_renderCalcCache || typeof getBaseZoneScore !== 'function') return getBaseZoneScore(z, player);
  const key = z + ':' + player;
  if(_renderCalcCache.baseScores.has(key)) return _renderCalcCache.baseScores.get(key);
  let score = 0;
  const zone = G.board?.[z] || [];
  zone.forEach((row)=> {
    if(!row) return;
    row.forEach((cell)=>{ if(cell && cell.owner === player) score += getCachedEffectiveFate(cell, z); });
  });
  const dm = G.fateModifiers?.['deterrance_z'+z] || 0;
  let deterranceOwner = -1;
  zone.forEach(row=>row && row.forEach(cell=>{
    if(cell
      && (typeof cardActsAsPassive === 'function' ? cardActsAsPassive(cell, '36') : cell.id === '36')
      && !(typeof isCardEffectSuppressed === 'function' && isCardEffectSuppressed(cell))) deterranceOwner = cell.owner;
  }));
  if(deterranceOwner >= 0 && deterranceOwner !== player && dm < 0) score = Math.max(0, score + dm);
  const liHuaReduction = Number(G.fateModifiers?.['lihua_z' + z + '_p' + player] || 0) || 0;
  if(liHuaReduction < 0) score = Math.max(0, score + liHuaReduction);
  if(typeof getLandscapeZoneFateBonus === 'function') score = Math.max(0, score + getLandscapeZoneFateBonus(player, z));
  _renderCalcCache.baseScores.set(key, score);
  return score;
}
function getCachedZoneScore(z, player) {
  // Hidden identities and effects are absent from the opponent's projection.
  // Use the complete authority total before consulting any local render cache.
  if(G?._phase7CurrentMultiplayer === true && Number.isFinite(G?._phase7ZoneScores?.[z]?.[player])) return G._phase7ZoneScores[z][player];
  if(!_renderCalcCache || typeof getZoneScore !== 'function') return getZoneScore(z, player);
  const key = z + ':' + player;
  if(_renderCalcCache.zoneScores.has(key)) return _renderCalcCache.zoneScores.get(key);
  if(G?._expedition?.milestone){
    const total=getZoneScore(z,player);
    _renderCalcCache.zoneScores.set(key,total);
    return total;
  }
  let score = getCachedBaseZoneScore(z, player);
  if(G?._phase7CurrentMultiplayer === true && typeof applyMoraleZoneFatePenalty === 'function'){
    score = applyMoraleZoneFatePenalty(score, player);
  }else{
    const multiplier = typeof getPlayerZoneFateMultiplier === 'function' ? getPlayerZoneFateMultiplier(player) : 1;
    if(multiplier > 1) score = Math.ceil(score * multiplier);
  }
  _renderCalcCache.zoneScores.set(key, score);
  return score;
}
function getBoardScrollSnapshot() {
  const board = document.getElementById('board');
  if(!board) return null;
  return {
    el: board,
    left: board.scrollLeft || 0,
    top: board.scrollTop || 0,
    winLeft: window.scrollX || document.documentElement.scrollLeft || document.body.scrollLeft || 0,
    winTop: window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0
  };
}
function restoreBoardScrollSnapshot(snap) {
  if(!snap || !snap.el || !document.body.contains(snap.el)) return;
  snap.el.scrollLeft = snap.left;
  snap.el.scrollTop = snap.top;
  if(Number.isFinite(snap.winLeft) && Number.isFinite(snap.winTop) && typeof window.scrollTo === 'function') {
    window.scrollTo(snap.winLeft, snap.winTop);
  }
}
let _zoneRowManualScroll = [false, false, false];
let _zoneRowScrollTops = [0, 0, 0];
function captureZoneRowScrollSnapshots(root) {
  const board = root || document.getElementById('board');
  if(!board) return [];
  return Array.from(board.querySelectorAll('.zone')).map(function(zoneEl, idx){
    const z = Number(zoneEl.dataset.zone || idx);
    const rows = zoneEl.querySelector('.zone-rows');
    return {
      z,
      top: rows ? rows.scrollTop || 0 : 0,
      manual: !!_zoneRowManualScroll[z]
    };
  });
}
function restoreZoneRowScrollSnapshots(root, snaps) {
  const board = root || document.getElementById('board');
  if(!board) return;
  const byZone = {};
  (snaps || []).forEach(function(snap){ if(snap) byZone[snap.z] = snap; });
  Array.from(board.querySelectorAll('.zone')).forEach(function(zoneEl, idx){
    const z = Number(zoneEl.dataset.zone || idx);
    const rows = zoneEl.querySelector('.zone-rows');
    if(!rows) return;
    const snap = byZone[z] || {};
    const snapTop = Number(snap.top);
    const top = Number.isFinite(snapTop) ? snapTop : (snap.manual ? (_zoneRowScrollTops[z] || 0) : 0);
    rows.dataset.restoringScroll = '1';
    rows.scrollTop = top;
    _zoneRowScrollTops[z] = top;
    const finish = function(){
      if(!document.body.contains(rows)) return;
      rows.scrollTop = top;
      rows.dataset.restoringScroll = '0';
    };
    if(typeof requestAnimationFrame === 'function') requestAnimationFrame(finish);
    else setTimeout(finish, 0);
  });
}
function installZoneRowScrollGuard(rowsEl, z) {
  if(!rowsEl) return;
  rowsEl.dataset.zone = z;
  rowsEl.dataset.manualScroll = _zoneRowManualScroll[z] ? '1' : '0';
  const getMarkScrollLockTop = function(){
    if(!(window.FATE_SUPPRESS_MARK_SCROLL_UNTIL && Date.now() < window.FATE_SUPPRESS_MARK_SCROLL_UNTIL)) return null;
    const zoneSnaps = window.FATE_MARK_SCROLL_SNAP && window.FATE_MARK_SCROLL_SNAP.zones;
    const snap = Array.isArray(zoneSnaps) ? zoneSnaps.find(function(s){ return s && Number(s.z) === Number(z); }) : null;
    return snap ? (snap.top || 0) : 0;
  };
  const markManual = function(){
    const lockedTop = getMarkScrollLockTop();
    if(lockedTop !== null){
      window.FATE_SUPPRESS_MARK_SCROLL_UNTIL = 0;
    }
    _zoneRowManualScroll[z] = true;
    rowsEl.dataset.manualScroll = '1';
  };
  rowsEl.addEventListener('wheel', markManual, {passive:true});
  rowsEl.addEventListener('touchmove', markManual, {passive:true});
  rowsEl.addEventListener('pointerdown', markManual, {passive:true});
  rowsEl.addEventListener('keydown', markManual, {passive:true});
  rowsEl.addEventListener('scroll', function(){
    if(rowsEl.dataset.restoringScroll === '1') return;
    const lockedTop = getMarkScrollLockTop();
    if(lockedTop !== null){
      rowsEl.scrollTop = lockedTop;
      _zoneRowScrollTops[z] = lockedTop;
      return;
    }
    _zoneRowScrollTops[z] = rowsEl.scrollTop || 0;
  }, {passive:true});
}
function resetZoneRowScrollState(z) {
  const zi = Number(z);
  if(!Number.isFinite(zi)) return;
  _zoneRowManualScroll[zi] = false;
  _zoneRowScrollTops[zi] = 0;
}
window.resetZoneRowScrollState = resetZoneRowScrollState;
let _boardViewportLock = null;
function hasMarkExtraBoardGeometry() {
  if(typeof G === 'undefined' || !G) return false;
  if(Array.isArray(G.markSafeSquares) && G.markSafeSquares.length) return true;
  return Array.isArray(G.extraRows) && G.extraRows.some(v => Number(v || 0) > 0);
}
function captureBoardViewportLock() {
  const board = document.getElementById('board');
  if(!board || !hasMarkExtraBoardGeometry()) {
    _boardViewportLock = null;
    return null;
  }
  _boardViewportLock = {
    el: board,
    left: board.scrollLeft || 0,
    top: board.scrollTop || 0,
    zoneRows: captureZoneRowScrollSnapshots(board)
  };
  return _boardViewportLock;
}
function restoreBoardViewportLockSoon() {
  const snap = _boardViewportLock;
  if(!snap || !snap.el || !document.body.contains(snap.el)) return;
  restoreBoardScrollSnapshot(snap);
  restoreZoneRowScrollSnapshots(snap.el, snap.zoneRows);
  if(typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(function(){
      restoreBoardScrollSnapshot(snap);
      restoreZoneRowScrollSnapshots(snap.el, snap.zoneRows);
      requestAnimationFrame(function(){
        restoreBoardScrollSnapshot(snap);
        restoreZoneRowScrollSnapshots(snap.el, snap.zoneRows);
      });
    });
  } else {
    setTimeout(function(){
      restoreBoardScrollSnapshot(snap);
      restoreZoneRowScrollSnapshots(snap.el, snap.zoneRows);
    }, 0);
  }
  setTimeout(function(){
    if(_boardViewportLock === snap) _boardViewportLock = null;
  }, 120);
}
window.captureFateBoardViewportLock = captureBoardViewportLock;
window.restoreFateBoardViewportLockSoon = restoreBoardViewportLockSoon;
function performGameRender(parts) {
  if(!isGameRenderScreenActive()){
    noteSuppressedOffscreenGameRender('performGameRender');
    return;
  }
  const collectDiagnostics = shouldCollectRenderDiagnostics();
  const renderStart = collectDiagnostics ? performance.now() : 0;
  const dirty = normalizeRenderParts(parts);
  const breakdown = collectDiagnostics ? { parts: Object.keys(dirty).filter(function(k){ return dirty[k]; }).join(',') } : null;
  const timed = collectDiagnostics
    ? function(name, fn){
        const t0 = performance.now();
        try{ return fn(); }
        finally{
          const ms = performance.now() - t0;
          breakdown[name] = roundRenderMs((breakdown[name] || 0) + ms);
        }
      }
    : function(name, fn){ return fn(); };
  try{
    beginRenderCalculationFrame();
    const gameScreen = document.getElementById('s-game');
    const localConsolidationActive = typeof isLocalConsolidationActive === 'function' ? isLocalConsolidationActive() : !!G._consolidating;
    if(gameScreen) gameScreen.classList.toggle('is-consolidating', localConsolidationActive);
    const boardOwnedByRendererV2 = dirty.board && rendererV2OwnsBoardScene();
    const boardScrollSnap = dirty.board && !boardOwnedByRendererV2 ? timed('boardScrollSnap', getBoardScrollSnapshot) : null;
    if(dirty.board) {
      if(boardOwnedByRendererV2) {
        timed('renderBoardV2', renderBoard);
      } else {
        const boardState = timed('boardSignatures', getBoardRenderState);
        const nextBoardSig = boardState.renderSignature;
        const nextStructureSig = boardState.structureSignature;
        const nextCellSigs = boardState.cellSignatures;
        const boardEl = document.getElementById('board');
        const boardHasZones = !!(boardEl && boardEl.querySelector('.zone'));
        if(nextBoardSig !== _lastBoardRenderSignature || !boardEl || !boardHasZones){
          const patched = boardEl && boardEl.children.length && nextStructureSig === _lastBoardStructureSignature && _lastBoardCellSignatures
            ? timed('patchBoard', function(){ return patchChangedBoardCells(nextCellSigs, _lastBoardCellSignatures); })
            : false;
          if(breakdown) breakdown.boardPatched = !!patched;
          if(!patched) timed('renderBoard', renderBoard);
          _lastBoardRenderSignature = nextBoardSig;
          _lastBoardStructureSignature = nextStructureSig;
          _lastBoardCellSignatures = nextCellSigs;
          timed('restoreBoardScroll', function(){ restoreBoardScrollSnapshot(boardScrollSnap); });
          if(boardScrollSnap && (boardScrollSnap.left || boardScrollSnap.top) && typeof requestAnimationFrame === 'function') {
            requestAnimationFrame(function(){ restoreBoardScrollSnapshot(boardScrollSnap); });
          }
        }
      }
    }
    if(dirty.hand) timed('renderHand', renderHand);
    // Toggle cancel-consolidation button visibility
    var cancelBtn = document.getElementById('cancel-consolidate-btn');
    if(cancelBtn) cancelBtn.style.display = localConsolidationActive ? '' : 'none';
    if(dirty.scores) timed('renderZoneScores', renderZoneScores);
    if(dirty.piles) timed('renderPiles', renderPiles);
    if((dirty.landscape || dirty.scores) && typeof renderLandscapePanel === 'function') timed('renderLandscapePanel', renderLandscapePanel);
    if(dirty.oppHand) timed('renderOppHand', renderOppHand);
    if(localConsolidationActive) timed('highlightTributeCards', highlightTributeCards);
    if(dirty.blocks && typeof refreshBlockOverlays === 'function') timed('refreshBlockOverlays', refreshBlockOverlays);
    if(dirty.topbar && typeof updateTopBar === 'function') timed('updateTopBar', updateTopBar);
    if(typeof refreshWojciechInformationBanners === 'function') timed('refreshWojciechInformationBanners', refreshWojciechInformationBanners);
    timed('restoreViewportLock', restoreBoardViewportLockSoon);
  } finally {
    _renderCalcCache = null;
    if((dirty.board || dirty.scores || dirty.landscape) && typeof scheduleBattleOfPellaThresholdCheck === 'function') {
      scheduleBattleOfPellaThresholdCheck();
    }
    if(collectDiagnostics) noteRenderBreakdown(performance.now() - renderStart, breakdown);
  }
}

function isCardVisuallySuppressed(card, z, r, c) {
  if(!card) return false;
  if(typeof isFullyEffectImmuneCard === 'function' && isFullyEffectImmuneCard(card)) return false;
  try {
    if(typeof isCardEffectSuppressed === 'function' && isCardEffectSuppressed(card, z, r, c)) return true;
  } catch(e) {}
  try {
    if(card.type === 'Supporter' && typeof isSupporterEffectSuppressed === 'function' && isSupporterEffectSuppressed(card)) return true;
  } catch(e) {}
  try {
    if(card.type === 'Coordinator' && Number.isInteger(z) && Number.isInteger(r) && Number.isInteger(c)
      && typeof isCoordinatorSuppressedAt === 'function' && isCoordinatorSuppressedAt(z, r, c)) return true;
  } catch(e) {}
  return !!(card._effectSuppressedByReaction || card._lydiaSuppressed || card._reactionSuppressed || card._lumberjackSuppressed);
}
if(typeof window !== 'undefined') window.isCardVisuallySuppressed = isCardVisuallySuppressed;

function isCardVisuallyNegated(card) {
  return !!(card && card._effectNegatedByReaction && !isCardVisuallySuppressed(card));
}
if(typeof window !== 'undefined') window.isCardVisuallyNegated = isCardVisuallyNegated;

function isInnateProtectionIconHiddenCard(card) {
  const id = String(card && card.id || '');
  return id === '70' || id === '76' || id === 'bh01' || id === '124';
}

function shouldShowProtectionStatusIcon(card) {
  if(!card || isFaceDownCard(card) || isInnateProtectionIconHiddenCard(card)) return false;
  if(typeof isWojciechPierogiCounter === 'function' && isWojciechPierogiCounter(card)) return false;
  if(typeof frenchFusiliersCopies === 'function' && frenchFusiliersCopies(card, '20')) return true;
  return !!(card.immuneFlag || card.opponentEffectImmune || card._igb24OpponentEffectImmune);
}
if(typeof window !== 'undefined') window.shouldShowProtectionStatusIcon = shouldShowProtectionStatusIcon;

const TEMPORARY_CARD_STATUS_VISUAL_PRIORITY = Object.freeze([
  'effect_flash',
  'snowball'
]);
const PERMANENT_CARD_STATUS_VISUAL_FALLBACK_ORDER = Object.freeze([
  'immune',
  'marked',
  'blocked',
  'suppressed',
  'negated',
  'flower'
]);
const cardStatusVisualPrimarySeen = new Map();
const cardPermanentStatusRecency = new Map();
let cardPermanentStatusSequence = 0;
const snowballFightStatusTimers = new Map();
const cardEffectFlashTimers = new Map();
const TEMPORARY_CARD_OVERLAY_MS = 3500;

function temporaryCardOverlayDurationMs(kind) {
  return TEMPORARY_CARD_OVERLAY_MS;
}

function sanitizeCardEffectFlashKind(kind) {
  return String(kind || '').toLowerCase().replace(/[^a-z0-9_-]/g, '');
}

function markCardEffectFlash(card, kind, options) {
  if(!card) return false;
  const opts = options || {};
  const cleanKind = sanitizeCardEffectFlashKind(kind);
  if(!cleanKind) return false;
  const at = Date.now();
  const requestedSoundKey = String(opts.soundKey || '');
  const currentFlash = card._effectFlash;
  if(
    requestedSoundKey &&
    currentFlash &&
    sanitizeCardEffectFlashKind(currentFlash.kind) === cleanKind &&
    String(currentFlash.soundKey || '') === requestedSoundKey &&
    (
      cleanKind === 'kvetka_ballad' ||
      at < Number(currentFlash.at || 0) + temporaryCardOverlayDurationMs(cleanKind)
    )
  ){
    return false;
  }
  card._effectFlash = {
    kind:cleanKind,
    at,
    duration:cleanKind === 'kvetka_ballad' ? 0 : temporaryCardOverlayDurationMs(cleanKind),
    turn:cleanKind === 'kvetka_ballad' && typeof G !== 'undefined' && G ? Number(G.turn) || 0 : null,
    visibleAt:opts.waitForConsolidationCinematic ? at + 90 : at,
    waitForConsolidationCinematic:!!opts.waitForConsolidationCinematic,
    soundKey:requestedSoundKey || (cleanKind + ':' + String(card.iid || card.id || 'card') + ':' + at),
    pitchStep:Math.max(0, Number(opts.pitchStep) || 0),
    label:String(opts.label || cleanKind.replace(/[_-]+/g, ' '))
  };
  try {
    if(opts.onlineRemote !== true && typeof window !== 'undefined' && typeof window.fateBroadcastOnlineEffectFlash === 'function') {
      window.fateBroadcastOnlineEffectFlash(card, card._effectFlash, opts);
    }
  } catch(e) {}
  return true;
}
if(typeof window !== 'undefined') window.markCardEffectFlash = markCardEffectFlash;

function scheduleCardEffectFlashExpiry(card, flash) {
  if(typeof window === 'undefined' || !card || !flash || !flash.at) return;
  const key = String(card.iid || card.id || 'card');
  const previous = cardEffectFlashTimers.get(key);
  if(previous && previous.at === flash.at) return;
  if(previous && previous.timer) clearTimeout(previous.timer);
  if(sanitizeCardEffectFlashKind(flash.kind) === 'kvetka_ballad') {
    const flashTurn = Number(flash.turn) || 0;
    const pollMs = flash.waitForConsolidationCinematic ? 120 : 650;
    const timer = setInterval(function(){
      const current = cardEffectFlashTimers.get(key);
      const sameFlash = current && current.at === flash.at && card._effectFlash && card._effectFlash.at === flash.at;
      const sameTurn = typeof G !== 'undefined' && G && (Number(G.turn) || 0) === flashTurn;
      if(!sameFlash || !sameTurn) {
        clearInterval(timer);
        if(current && current.at === flash.at) cardEffectFlashTimers.delete(key);
        try { renderGame({board:true}); } catch(e) {}
        return;
      }
      try {
        if(window.FateMatchRendererAdapter && typeof window.FateMatchRendererAdapter.scheduleRender === 'function') {
          window.FateMatchRendererAdapter.scheduleRender('kvetka-ballad-overlay-pulse');
        }
      } catch(e) {}
    }, pollMs);
    cardEffectFlashTimers.set(key, {at:flash.at, timer, turn:flashTurn, persistentForTurn:true});
    return;
  }
  const remaining = Math.max(0, Number(flash.at) + temporaryCardOverlayDurationMs(flash.kind) - Date.now());
  const timer = setTimeout(function(){
    const current = cardEffectFlashTimers.get(key);
    if(!current || current.at !== flash.at) return;
    cardEffectFlashTimers.delete(key);
    try { renderGame({board:true}); } catch(e) {}
    try {
      if(window.FateMatchRendererAdapter && typeof window.FateMatchRendererAdapter.scheduleRender === 'function') {
        window.FateMatchRendererAdapter.scheduleRender('card-effect-flash-expired');
      }
    } catch(e) {}
  }, remaining);
  cardEffectFlashTimers.set(key, {at:flash.at, timer});
}

function scheduleCardEffectFlashVisibilityPoll(card, flash) {
  if(typeof window === 'undefined' || !card || !flash || !flash.at) return;
  const key = String(card.iid || card.id || 'card');
  const previous = cardEffectFlashTimers.get(key);
  if(previous && previous.at === flash.at && previous.waitingForCinematic) return;
  if(previous && previous.timer) {
    if(previous.persistentForTurn) clearInterval(previous.timer);
    else clearTimeout(previous.timer);
  }
  const timer = setTimeout(function(){
    const current = cardEffectFlashTimers.get(key);
    if(!current || current.at !== flash.at || !current.waitingForCinematic) return;
    cardEffectFlashTimers.delete(key);
    try {
      if(window.FateMatchRendererAdapter && typeof window.FateMatchRendererAdapter.scheduleRender === 'function') {
        window.FateMatchRendererAdapter.scheduleRender('card-effect-flash-cinematic-wait');
      } else if(typeof renderGame === 'function') {
        renderGame({board:true});
      }
    } catch(e) {}
  }, 120);
  cardEffectFlashTimers.set(key, {at:flash.at, timer, waitingForCinematic:true});
}

function getActiveCardEffectFlash(card) {
  const cardIid = String(card?.iid || '');
  const projectedPersistent = card?._persistentEffectOverlay;
  const legacyPersistent = cardIid && typeof G !== 'undefined' && G && Array.isArray(G._balladEffects)
    ? G._balladEffects.some(function(ownerEffects){
        return Array.isArray(ownerEffects) && ownerEffects.some(function(fx){
          return fx && fx.active && !fx.ended && Array.isArray(fx.affectedIids)
            && fx.affectedIids.some(function(iid){ return String(iid) === cardIid; });
        });
      })
    : false;
  const flash = card && card._effectFlash;
  const cleanKind = sanitizeCardEffectFlashKind(flash?.kind);
  if(flash && flash.at && flash.kind && cleanKind !== 'kvetka_ballad' && flash.waitForConsolidationCinematic) {
    const now = Date.now();
    const actionPresentationActive = typeof G !== 'undefined' && G && (Number(G._actionPresentationLockUntil) || 0) > now;
    const cinematicLockActive = typeof G !== 'undefined' && G && (Number(G._cinematicUiLockUntil) || 0) > now;
    const postConsolidationFeedbackActive = typeof G !== 'undefined' && G
      && (Number(G._postConsolidationFateFeedbackUntil) || 0) > now;
    const cinematicDomActive = typeof document !== 'undefined' && !!document.body?.classList.contains('cinematic-lock');
    if(now < (Number(flash.visibleAt) || 0) || actionPresentationActive || cinematicLockActive || postConsolidationFeedbackActive || cinematicDomActive) {
      scheduleCardEffectFlashVisibilityPoll(card, flash);
      return null;
    }
    const oldAt = flash.at;
    flash.waitForConsolidationCinematic = false;
    flash.visibleAt = now;
    if(cleanKind !== 'kvetka_ballad') flash.at = now;
    const key = String(card.iid || card.id || 'card');
    const pending = cardEffectFlashTimers.get(key);
    if(pending && pending.at === oldAt && pending.timer) {
      if(pending.persistentForTurn) clearInterval(pending.timer);
      else clearTimeout(pending.timer);
    }
    if(pending && pending.at === oldAt) cardEffectFlashTimers.delete(key);
  }
  if(flash && flash.at && flash.kind && cleanKind === 'kvetka_ballad'
    && (typeof G !== 'undefined' && G && (Number(G.turn) || 0) === (Number(flash.turn) || 0))) {
    scheduleCardEffectFlashExpiry(card, flash);
    return flash;
  }
  if(flash && flash.at && flash.kind && cleanKind !== 'kvetka_ballad'
    && Date.now() < Number(flash.at) + temporaryCardOverlayDurationMs(flash.kind)) {
    scheduleCardEffectFlashExpiry(card, flash);
    return flash;
  }
  if(projectedPersistent?.kind === 'kvetka_ballad' || legacyPersistent){
    return {
      kind:'kvetka_ballad',
      label:String(projectedPersistent?.label || 'A Noble Effort at a Ballad'),
      persistent:true,
      at:1,
      duration:0
    };
  }
  return null;
}
if(typeof window !== 'undefined') window.getActiveCardEffectFlash = getActiveCardEffectFlash;

function scheduleSnowballFightStatusExpiry(card, hitAt) {
  if(typeof window === 'undefined' || !card || !hitAt) return;
  const key = String(card.iid || card.id || 'card');
  const previous = snowballFightStatusTimers.get(key);
  if(previous && previous.hitAt === hitAt) return;
  if(previous && previous.timer) clearTimeout(previous.timer);
  const remaining = Math.max(0, hitAt + TEMPORARY_CARD_OVERLAY_MS - Date.now());
  const timer = setTimeout(function(){
    const current = snowballFightStatusTimers.get(key);
    if(!current || current.hitAt !== hitAt) return;
    snowballFightStatusTimers.delete(key);
    try { renderGame({board:true}); } catch(e) {}
    try {
      if(window.FateMatchRendererAdapter && typeof window.FateMatchRendererAdapter.scheduleRender === 'function') {
        window.FateMatchRendererAdapter.scheduleRender('snowball-fight-status-expired');
      }
    } catch(e) {}
  }, remaining);
  snowballFightStatusTimers.set(key, {hitAt, timer});
}

function isSnowballFightHitActive(card) {
  const hitAt = Number(card && card._snowballFightHitAt) || 0;
  if(!hitAt || Date.now() >= hitAt + TEMPORARY_CARD_OVERLAY_MS) return false;
  scheduleSnowballFightStatusExpiry(card, hitAt);
  return true;
}
if(typeof window !== 'undefined') window.isSnowballFightHitActive = isSnowballFightHitActive;

function queueCardStatusIconSfx(kind, cardKey, effectFlash) {
  if(kind !== 'immune' && kind !== 'marked' && kind !== 'blocked' && kind !== 'snowball' && kind !== 'effect_flash') return;
  if(typeof window === 'undefined') return;
  if(kind === 'effect_flash') {
    const flash = effectFlash || {};
    setTimeout(function(){
      try {
        if(typeof window.playCardEffectFlashSfx === 'function') window.playCardEffectFlashSfx(flash.kind, {
          key:flash.soundKey || ('effect-flash-' + String(cardKey || 'card') + '-' + String(flash.at || '')),
          pitchStep:flash.pitchStep
        });
      } catch(e) {}
    }, 0);
    return;
  }
  const type = kind === 'immune' ? 'immuneShield'
    : (kind === 'marked' ? 'statusMarked' : (kind === 'snowball' ? 'snowballFight' : 'statusBlocked'));
  const key = 'status-icon-' + kind + '-' + String(cardKey || 'card');
  setTimeout(function(){
    try {
      if(typeof window.playFateSfxOnce === 'function') window.playFateSfxOnce(type, key, 260);
      else if(typeof playSfx === 'function') playSfx(type);
    } catch(e) {}
  }, 0);
}

function getBoardCardStatusEligibility(card, z, r, c, isHidden) {
  const hidden = !!isHidden || !card;
  return {
    negated:!hidden && isCardVisuallyNegated(card),
    suppressed:!hidden && !card.statuses?.includes('HAUNTED_NO_EFFECTS') && card.counters?.ellieHauntedVisual!==true && isCardVisuallySuppressed(card, z, r, c),
    snowball:!hidden && isSnowballFightHitActive(card),
    marked:!hidden && !!card._markedForDeath,
    blocked:!hidden && !!((G.blockedCells || []).find(function(b){ return b && b.z === z && b.r === r && b.c === c && b.type === 'zoe'; })),
    immune:!hidden && shouldShowProtectionStatusIcon(card),
    flower:!hidden && typeof isFlowerKingBlessedCard === 'function' && isFlowerKingBlessedCard(card, z, r, c),
    lowMoraleExpiry:!hidden && getLowMoraleSupporterExpiryState(card).active,
    effectFlash:!hidden ? getActiveCardEffectFlash(card) : null
  };
}

function getLowMoraleSupporterExpiryState(card) {
  if(!card || typeof card !== 'object') return {active:false, turnsCompleted:0, turnsLeft:0};
  const counters = card.counters && typeof card.counters === 'object' ? card.counters : {};
  const startedTurn = Number(counters.moraleSupporterExpiryStartedTurn ?? card._moraleSupporterExpiryStartedTurn);
  const rawTurns = Number(counters.moraleSupporterExpiryTurns ?? card._moraleSupporterExpiryTurns);
  const owner = Number(card.owner);
  const system = typeof G !== 'undefined' && G ? G._moralePressure : null;
  const maxMorale = Math.max(1, Number(system && system.maxMorale || 200));
  const rawOwnerMorale = Number.isInteger(owner) && Array.isArray(system && system.morale)
    ? system.morale[owner]
    : undefined;
  // An authoritative projection can arrive one frame after the placed card.
  // Missing Morale is unknown, not zero; Number(null) previously produced a
  // false low-Morale icon without the server ever scheduling the discard.
  const ownerMorale = rawOwnerMorale == null || rawOwnerMorale === '' ? NaN : Number(rawOwnerMorale);
  const isSupporter = Number.isInteger(owner) && typeof isCardSupporterForRules === 'function'
    ? isCardSupporterForRules(card, owner)
    : card.type === 'Supporter';
  const hasExpiryCounter = Number.isFinite(startedTurn) || Number.isFinite(rawTurns);
  const thresholdActive = Number.isFinite(ownerMorale) && ownerMorale <= maxMorale * .2;
  const active = !!(isSupporter && (Number.isFinite(ownerMorale) ? thresholdActive : hasExpiryCounter));
  if(!active) return {active:false, turnsCompleted:0, turnsLeft:0};
  const turnsCompleted = Math.max(0, Number.isFinite(rawTurns) ? Math.floor(rawTurns) : 0);
  return {
    active:true,
    turnsCompleted,
    turnsLeft:Math.max(0, 2 - turnsCompleted),
    startedTurn:Number.isFinite(startedTurn) ? startedTurn : null
  };
}

function getMoscowSupporterTenureState(card) {
  if(!card || typeof card !== 'object' || typeof G === 'undefined' || !G) return {active:false, turnsOnField:0, turnsRequired:10};
  if(typeof isLandscapeActive !== 'function' || !isLandscapeActive('igb24') || Number(G.turn) >= 20) return {active:false, turnsOnField:0, turnsRequired:10};
  // Protection is not evidence that Moscow has resolved (for example Makenna).
  if(card._igb24DawnFateGranted === true || card.counters?.igb24DawnFateGranted === true) return {active:false, turnsOnField:10, turnsRequired:10};
  const owner = Number(card.owner);
  const isSupporter = Number.isInteger(owner) && typeof isCardSupporterForRules === 'function'
    ? isCardSupporterForRules(card, owner)
    : String(card.type || '') === 'Supporter';
  if(!isSupporter) return {active:false, turnsOnField:0, turnsRequired:10};
  const enteredTurn = Number(card._setTurn ?? card.counters?.fieldEnteredTurn);
  const turnsOnField = Number.isFinite(enteredTurn) ? Math.max(0, Math.min(10, Math.floor(Number(G.turn) - enteredTurn))) : 0;
  return {active:true, turnsOnField, turnsRequired:10};
}

function buildConsolidationChainBadgeHTML(card) {
  if(!card || card.hidden || !card.iid || typeof G === 'undefined') return '';
  const zone = (G.board || []).findIndex(rows=>rows.some(row=>row.some(entry=>entry && entry.iid === card.iid)));
  if(zone < 0) return '';
  const turns = window.getMilitaryBlockadeTurns?.(card, zone) || 0;
  if(turns <= 0) return '';
  const text = 'Cannot be used for consolidation for ' + turns + ' more owner turn' + (turns === 1 ? '' : 's') + '.';
  return '<span class="cd-consolidation-chain" role="status" tabindex="0" aria-label="'+text+'">' +
    '<svg viewBox="0 0 32 32" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" transform="rotate(-40 16 16)"><rect x="3" y="11" width="16" height="10" rx="5"/><rect x="13" y="11" width="16" height="10" rx="5"/></g></svg><b>'+turns+'</b><span class="cd-moscow-tooltip">'+text+'</span></span>';
}

function buildLowMoraleSupporterWarningHTML(card) {
  const expiry = getLowMoraleSupporterExpiryState(card);
  const chain = buildConsolidationChainBadgeHTML(card);
  if(!expiry.active) return chain;
  const turns = expiry.turnsLeft;
  const warning = 'This Supporter will discard itself in ' + turns + ' turn' + (turns === 1 ? '' : 's') + '.';
  return '<span class="cd-low-morale-expiry" role="status" tabindex="0" aria-label="' + warning + '">' +
    '<span class="cd-low-morale-heart" aria-hidden="true">♥</span>' +
    '<span class="cd-low-morale-tooltip">' + warning + '</span>' +
  '</span>' + chain;
}

function buildMoscowSupporterTenureHTML(card) {
  const tenure = getMoscowSupporterTenureState(card);
  if(!tenure.active) return '';
  const text = 'This card has been on the field for ' + tenure.turnsOnField + ' turn' + (tenure.turnsOnField === 1 ? '' : 's') + '.';
  return '<span class="cd-moscow-tenure" role="status" tabindex="0" title="' + text + '" aria-label="' + text + '">' +
    '<span class="cd-moscow-symbol" aria-hidden="true">☭</span><b>' + tenure.turnsOnField + '</b>' +
    '<span class="cd-moscow-tooltip">' + text + '</span></span>';
}
if(typeof window !== 'undefined') {
  window.getLowMoraleSupporterExpiryState = getLowMoraleSupporterExpiryState;
  window.getMoscowSupporterTenureState = getMoscowSupporterTenureState;
  window.buildLowMoraleSupporterWarningHTML = buildLowMoraleSupporterWarningHTML;
  window.buildMoscowSupporterTenureHTML = buildMoscowSupporterTenureHTML;
}

function getCardStatusVisualState(card, statuses) {
  const active = statuses || {};
  const key = String(card && (card.iid || card.id) || '');
  const flash = active.effectFlash && active.effectFlash.kind ? active.effectFlash : null;
  let primary = '';
  // Temporary overlays always cover persistent statuses for their full
  // duration. Once they expire, suppression stays visible; otherwise the most
  // recent persistent overlay resumes. DOM and canvas share this selector.
  for(let i = 0; i < TEMPORARY_CARD_STATUS_VISUAL_PRIORITY.length; i++) {
    const kind = TEMPORARY_CARD_STATUS_VISUAL_PRIORITY[i];
    if((kind === 'effect_flash' && flash) || (kind !== 'effect_flash' && active[kind])) {
      primary = kind;
      break;
    }
  }
  const activePermanent = PERMANENT_CARD_STATUS_VISUAL_FALLBACK_ORDER.filter(function(kind){ return !!active[kind]; });
  let latestPermanent = '';
  if(key){
    let recency = cardPermanentStatusRecency.get(key);
    if(!recency) recency = {active:new Set(), applied:new Map()};
    activePermanent.forEach(function(kind){
      if(!recency.active.has(kind)) recency.applied.set(kind, ++cardPermanentStatusSequence);
    });
    recency.active = new Set(activePermanent);
    if(activePermanent.length) cardPermanentStatusRecency.set(key, recency);
    else cardPermanentStatusRecency.delete(key);
    latestPermanent = activePermanent.slice().sort(function(a, b){
      return (Number(recency.applied.get(b)) || 0) - (Number(recency.applied.get(a)) || 0);
    })[0] || '';
  }else{
    latestPermanent = activePermanent[activePermanent.length - 1] || '';
  }
  if(!primary) primary = active.suppressed ? 'suppressed' : latestPermanent;
  if(key) {
    const signature = primary === 'effect_flash'
      ? primary + ':' + String(flash && flash.at || '') + ':' + String(flash && flash.kind || '')
      : primary;
    if(cardStatusVisualPrimarySeen.get(key) !== signature) {
      cardStatusVisualPrimarySeen.set(key, signature);
      if(primary === 'effect_flash') queueCardStatusIconSfx(primary, key, flash);
      else if(primary && primary !== 'negated' && primary !== 'suppressed') queueCardStatusIconSfx(primary, key);
    }
  }
  return {
    primary,
    immune:primary === 'immune',
    flower:primary === 'flower',
    lowMoraleExpiry:!!active.lowMoraleExpiry,
    flashKind:flash ? flash.kind : ''
  };
}
if(typeof window !== 'undefined') window.getCardStatusVisualState = getCardStatusVisualState;

function cardRenderSignature(card, z, r, c) {
  if(!card) return '0';
  let eff = '';
  try{ eff = z == null ? getLiveCardFate(card) : getCachedEffectiveFate(card, z); }catch(e){}
  return [
    card.iid, card.id, card.img || '', card.owner, card.type, card.rarity, card.aff,
    card.fate, card.xFate ? 1 : 0, card.currentFate, eff, card.faceDown ? 1 : 0,
    card.immuneFlag ? 1 : 0, card.opponentEffectImmune ? 1 : 0, card._markedForDeath ? 1 : 0, Number(card._pierogiTurnsRemaining) || 0,
    Number(card.counters?.moraleSupporterExpiryTurns ?? card._moraleSupporterExpiryTurns) || 0,
    Number(card.counters?.moraleSupporterExpiryStartedTurn ?? card._moraleSupporterExpiryStartedTurn) || 0,
    getLowMoraleSupporterExpiryState(card).active ? 1 : 0,
    Number(card._snowballFightHitAt) || 0,
    Number(card._permanentFateOverflowDebuff) || 0,
    card._bh12FlowerSquare ? [card._bh12FlowerSquare.z, card._bh12FlowerSquare.r, card._bh12FlowerSquare.c].join(',') : '',
    card._effectFlash ? [card._effectFlash.kind, card._effectFlash.at, card._effectFlash.duration, card._effectFlash.pitchStep].join(',') : '',
    shouldShowProtectionStatusIcon(card) ? 1 : 0,
    isCardVisuallySuppressed(card, z, r, c) ? 1 : 0,
    isCardVisuallyNegated(card) ? 1 : 0,
    card.noConsolidate ? 1 : 0, card.usesLeft || 0, card._copiedPassiveId || card.copiedPassiveId || '',
    card.vigilanteUsed ? 1 : 0, card.wolfCreekUsed ? 1 : 0,
    card._expMoved ? 1 : 0, card._busserMovedThisTurn ? 1 : 0,
    Number(card.counters?.braveHorizonsCounters ?? card._braveHorizonsCounters) || 0,
    Number(card.counters?.deterranceCounters) || 0,
    Number(card.counters?.boleslawCounters) || 0,
    Number(card.counters?.santiagoSupporterCounters) || 0,
    Number(card.counters?.infernoCounters) || 0,
    Number(card.counters?.gatchaCounters) || 0,
    Number(card.counters?.storyCounters) || 0,
    card.statuses?.includes('HAUNTED_NO_EFFECTS') || card.counters?.ellieHauntedVisual === true ? 1 : 0
  ].join(':');
}

function safeInteractionStateSignature(value) {
  try{
    const seen = new WeakSet();
    return JSON.stringify(value, function(key, val){
      if(key === 'card' && val && typeof val === 'object') return val.iid || val.id || 'card';
      if(val && typeof val === 'object'){
        if(seen.has(val)) return '[cycle]';
        seen.add(val);
      }
      return val;
    });
  }catch(e){
    return String(value && (value.iid || value.id || value.type || value.constructor?.name) || 'state');
  }
}

function getBoardRenderSignature() {
  return getBoardRenderState().renderSignature;
}

function appendBoardInteractionSignature(parts) {
  const viewer = typeof getPerspectivePlayerIndex === 'function' ? getPerspectivePlayerIndex() : 0;
  parts.push('viewer', viewer, 'cur', G.currentPlayer, 'placing', G.placing ? 1 : 0, 'selH', G.selectedHandCard ?? '', 'con', G._consolidating ? 1 : 0);
  if(G.selectedBoardCard?.card) parts.push('selB', G.selectedBoardCard.card.iid);
  if(G._markSelecting) parts.push('mark', G._markSelecting.player, G._markSelecting.zone ?? '', G._markSelecting.row ?? '');
  ['_boardTargeting','_wolfCreekMoving','_expMoving','_berkeleyMoving','_bh01Moving','_landscapeMoving','_busserMoving','_busserMovingCard'].forEach(k=>{
    if(G[k]) parts.push(k, safeInteractionStateSignature(G[k]));
  });
  if(G._singlePlayerPlacementOptions) parts.push('singlePlayerPlacement', safeInteractionStateSignature(G._singlePlayerPlacementOptions));
  parts.push('extraRows', JSON.stringify(G.extraRows || []));
  parts.push('extraRowOwners', JSON.stringify(G.extraRowOwners || []));
  parts.push('extraCells', JSON.stringify(G.extraCells || []));
  parts.push('blocked', JSON.stringify(G.blockedCells || []));
}

function getBoardCellStateSignature(z, r, c, card) {
  const block = (G.blockedCells || []).find(function(b){ return b && b.z === z && b.r === r && b.c === c; });
  const henrySuppressed = !card && typeof isActiveHenrySuppressionSquare === 'function' && isActiveHenrySuppressionSquare(z, r, c, G);
  const fullExtraRow = typeof isFullExtraSafeRow === 'function' && isFullExtraSafeRow(z, r);
  let markState = '';
  if(r >= 3 && !fullExtraRow){
    if(typeof isMarkSafeSquare === 'function' && isMarkSafeSquare(z,r,c)) markState = 'safe';
    else if(G._markSelecting && G._markSelecting.player === G.currentPlayer && (typeof G._markSelecting.zone !== 'number' || G._markSelecting.zone === z) && (Number.isInteger(G._markSelecting.row) ? r === G._markSelecting.row : (typeof getMarkSafeSquareChoiceRow !== 'function' || r === getMarkSafeSquareChoiceRow(z, G.currentPlayer)))) markState = 'choice';
    else markState = 'inactive';
  }
  return [
    card ? 1 : 0,
    card && G.selectedBoardCard?.card?.iid === card.iid ? 1 : 0,
    c >= 3 && r !== 1 ? 1 : 0,
    block?.type === 'carolyn' ? 1 : 0,
    block?.type === 'zoe' ? 1 : 0,
    henrySuppressed ? 1 : 0,
    markState
  ].join(':');
}

function applyBoardCellStateClasses(cellEl, z, r, c, card) {
  if(!cellEl) return;
  const block = (G.blockedCells || []).find(function(b){ return b && b.z === z && b.r === r && b.c === c; });
  const fullExtraRow = typeof isFullExtraSafeRow === 'function' && isFullExtraSafeRow(z, r);
  cellEl.classList.toggle('has-card', !!card);
  cellEl.classList.toggle('cell-empty', !card);
  cellEl.classList.toggle('blocked', !!block && block.type === 'carolyn');
  cellEl.classList.toggle('no-consolidate', !!block && block.type === 'zoe');
  cellEl.classList.toggle('extra-safe', c >= 3 && r !== 1);
  cellEl.classList.toggle('henry-suppressed-empty', !card && typeof isActiveHenrySuppressionSquare === 'function' && isActiveHenrySuppressionSquare(z, r, c, G));
  cellEl.classList.remove('mark-safe-square','mark-safe-choice','mark-safe-inactive');
  if(r >= 3 && !fullExtraRow){
    if(typeof isMarkSafeSquare === 'function' && isMarkSafeSquare(z,r,c)) cellEl.classList.add('mark-safe-square');
    else if(G._markSelecting && G._markSelecting.player === G.currentPlayer && (typeof G._markSelecting.zone !== 'number' || G._markSelecting.zone === z) && (Number.isInteger(G._markSelecting.row) ? r === G._markSelecting.row : (typeof getMarkSafeSquareChoiceRow !== 'function' || r === getMarkSafeSquareChoiceRow(z, G.currentPlayer)))) cellEl.classList.add('mark-safe-choice');
    else cellEl.classList.add('mark-safe-inactive');
  }
}

function collectReusableBoardCards(boardEl) {
  const reuse = new Map();
  if(!boardEl || !boardEl.querySelectorAll) return reuse;
  boardEl.querySelectorAll('.bc[data-iid][data-board-card-sig]').forEach(function(el){
    const iid = el.dataset && el.dataset.iid;
    if(iid && !reuse.has(iid)) reuse.set(iid, el);
  });
  return reuse;
}

function boardCardDomSignature(card, z, r, c, visual, perspectivePlayer, isHidden, selected) {
  const block = (G.blockedCells || []).find(function(b){ return b && b.z === z && b.r === r && b.c === c; });
  const statusState = getCardStatusVisualState(card, getBoardCardStatusEligibility(card, z, r, c, isHidden));
  const moscowTenure = getMoscowSupporterTenureState(card);
  return [
    z, r, c, perspectivePlayer, isHidden ? 1 : 0, selected ? 1 : 0,
    block && block.type === 'zoe' ? 1 : 0, statusState.primary || '', statusState.immune ? 1 : 0, statusState.lowMoraleExpiry ? 1 : 0,
    moscowTenure.active ? moscowTenure.turnsOnField : '',
    isHighTSourceCardActive(card) ? 1 : 0,
    typeof isFlowerKingBlessedCard === 'function' && isFlowerKingBlessedCard(card, z, r, c) ? 1 : 0,
    visual && visual.runtimeImg || '', visual && visual.img || '', visual && visual.name || '',
    visual && visual.displayFate || '',
    cardRenderSignature(card, z, r, c)
  ].join('|');
}

function getBoardRenderState() {
  if(typeof G === 'undefined' || !G) return {renderSignature:'', structureSignature:'', cellSignatures:new Map()};
  const parts = [];
  const structureParts = [];
  const cellSignatures = new Map();
  appendBoardInteractionSignature(parts);
  const viewer = typeof getPerspectivePlayerIndex === 'function' ? getPerspectivePlayerIndex() : 0;
  structureParts.push('viewer', viewer, 'extraCells', JSON.stringify(G.extraCells || []));
  for(let z=0; z<3; z++){
    parts.push('z', z);
    const zone = G.board?.[z] || [];
    const extraRowCount = (G.extraRows && G.extraRows[z]) || 0;
    const showMarkChoiceRow = !!(G._markSelecting && (typeof G._markSelecting.zone !== 'number' || G._markSelecting.zone === z));
    const markChoiceRow = showMarkChoiceRow
      ? (Number.isInteger(G._markSelecting.row) ? G._markSelecting.row : (typeof getMarkSafeSquareChoiceRow === 'function' ? getMarkSafeSquareChoiceRow(z, G._markSelecting.player) : 3 + extraRowCount))
      : -1;
    const totalRows = Math.max(zone.length, 3 + extraRowCount, showMarkChoiceRow && markChoiceRow >= 3 ? markChoiceRow + 1 : 0);
    structureParts.push('z', z, 'rows', totalRows);
    for(let r=0; r<totalRows; r++){
      const extraCols = r<3?(r===2?G.extraCells?.[z]?.[r]?.p1:(r===0?G.extraCells?.[z]?.[r]?.p2:0)):0;
      const totalCols = Math.max((zone[r] || []).length, 3 + (Number(extraCols) || 0), r >= 3 ? 4 : 0);
      let rowOwner = r===0 ? 1 : (r===1 ? -1 : (r===2 ? 0 : 0));
      let fullExtraRow = false;
      if(r >= 3) {
        const isMarkChoiceRow = !!(showMarkChoiceRow && r === markChoiceRow);
        rowOwner = isMarkChoiceRow
          ? G._markSelecting.player
          : (typeof getExtraSafeRowOwner === 'function' ? getExtraSafeRowOwner(z, r) : 0);
        fullExtraRow = typeof isFullExtraSafeRow === 'function' && isFullExtraSafeRow(z, r);
      }
      structureParts.push('r', r, 'owner', rowOwner, 'full', fullExtraRow ? 1 : 0, 'len', totalCols);
    }
    for(let r=0; r<totalRows; r++){
      const row = zone[r] || [];
      const extraCols = r<3?(r===2?G.extraCells?.[z]?.[r]?.p1:(r===0?G.extraCells?.[z]?.[r]?.p2:0)):0;
      const totalCols = Math.max(row.length, 3 + (Number(extraCols) || 0), r >= 3 ? 4 : 0);
      parts.push('r', r, 'len', row.length);
      for(let c=0; c<totalCols; c++){
        const card = row[c] || null;
        const sig = cardRenderSignature(card, z, r, c) + ';cell=' + getBoardCellStateSignature(z, r, c, card);
        parts.push(c, sig);
        cellSignatures.set(z + ':' + r + ':' + c, sig);
      }
    }
  }
  return {
    renderSignature: parts.join('|'),
    structureSignature: structureParts.join('|'),
    cellSignatures
  };
}

function getBoardStructureSignature() {
  return getBoardRenderState().structureSignature;
}

function collectBoardCellSignatures() {
  return getBoardRenderState().cellSignatures;
}

function getBoardRenderSignatureLegacy() {
  if(typeof G === 'undefined' || !G) return '';
  const viewer = typeof getPerspectivePlayerIndex === 'function' ? getPerspectivePlayerIndex() : 0;
  const parts = ['viewer', viewer, 'cur', G.currentPlayer, 'placing', G.placing ? 1 : 0, 'selH', G.selectedHandCard ?? '', 'con', G._consolidating ? 1 : 0];
  if(G.selectedBoardCard?.card) parts.push('selB', G.selectedBoardCard.card.iid);
  if(G._markSelecting) parts.push('mark', G._markSelecting.player, G._markSelecting.zone ?? '', G._markSelecting.row ?? '');
  ['_boardTargeting','_wolfCreekMoving','_expMoving','_berkeleyMoving','_bh01Moving','_landscapeMoving','_busserMoving','_busserMovingCard'].forEach(k=>{
    if(G[k]) parts.push(k, safeInteractionStateSignature(G[k]));
  });
  parts.push('extraRows', JSON.stringify(G.extraRows || []));
  parts.push('extraCells', JSON.stringify(G.extraCells || []));
  parts.push('blocked', JSON.stringify(G.blockedCells || []));
  for(let z=0; z<3; z++){
    parts.push('z', z);
    const zone = G.board?.[z] || [];
    for(let r=0; r<zone.length; r++){
      const row = zone[r] || [];
      parts.push('r', r, 'len', row.length);
      for(let c=0; c<row.length; c++) parts.push(c, cardRenderSignature(row[c], z, r, c));
    }
  }
  return parts.join('|');
}

function getHandRenderSignature() {
  if(typeof G === 'undefined' || !G) return '';
  const cp = getPerspectivePlayerIndex();
  const canActFromHand = !G._isSpectator && (cp === G.currentPlayer);
  const canInspectHand = !G._isSpectator || G._onlineRole === 'spectator';
  const force = G._forceHandEnterIids ? Array.from(G._forceHandEnterIids).sort().join(',') : '';
  const tutorialSig = typeof tutorialHandRenderStateSignature === 'function' ? tutorialHandRenderStateSignature() : '';
  const hand = G.players?.[cp]?.hand || [];
  return [
    cp, G.currentPlayer, G.phase, window.isPoopHand?.(cp), canActFromHand ? 1 : 0, canInspectHand ? 1 : 0, G.selectedHandCard ?? '',
    G.supportsPlacedThisTurn, G.maxSupportsPerTurn, G.extraSupportsThisTurn,
    JSON.stringify(G.supportersSetForCapThisTurn || []),
    JSON.stringify(G._bh24DefenseInDepth || []), JSON.stringify(G._phase7Statuses || []) + ":seat:" + (window.getFourPlayerStatusSeat?.()??''),
    G.majaEffectThisTurn ? 1 : 0, force, tutorialSig,
    hand.map(card=>[
      card.iid, card.id, card.owner, card.type, card.rarity, card.aff,
       card.fate, card.currentFate, card._wciBonus ? 1 : 0,
       card._drawPresentationPending ? 1 : 0,
       card._handCostDelta || 0, card.guerilla_transferred ? 1 : 0,
      typeof getHandCardEffectModifiers === 'function' ? JSON.stringify(getHandCardEffectModifiers(card)) : ''
    ].join(':')).join(',')
  ].join('|');
}

function getOppHandRenderSignature() {
  if(typeof G === 'undefined' || !G) return '';
  const oppP = getPerspectiveOpponentIndex();
  const oppHand = G.players?.[oppP]?.hand || [];
  const revealed = G._revealedCards || {};
  const landscapeReveal = typeof isLandscapeActive === 'function' && isLandscapeActive('igb12') ? 1 : 0;
  return [oppP, landscapeReveal, oppHand.map(card=>card.iid + ':' + card.id + ':' + (landscapeReveal || revealed[card.iid] ? 1 : 0)).join(',')].join('|');
}

const OPPONENT_HAND_PANEL_CARD_LIMIT = 12;

function applyOpponentHandDensity(container, count) {
  if(!container) return;
  const handCount = Math.max(0, Number(count) || 0);
  container.dataset.count = String(handCount);
  const handLabel = document.getElementById('opp-hand-lbl');
  if(handLabel && (handCount < 9 || handCount > 12)) handLabel.classList.remove('opp-hand-label-compact-wrap');
  if(handCount < 9 || handCount > 12) container.classList.remove('opp-hand-label-two-lines');
  const large = handCount > 0 && handCount <= 4;
  const medium = handCount >= 5 && handCount <= 8;
  const compact = handCount >= 9;
  container.classList.toggle('opp-hand-large', large);
  container.classList.toggle('opp-hand-medium', medium);
  container.classList.toggle('opp-hand-compact', compact);
  if(large) {
    container.style.setProperty('--opp-hand-card-w', '68px');
    container.style.setProperty('--opp-hand-card-h', '95px');
  } else if(medium) {
    container.style.setProperty('--opp-hand-card-w', '56px');
    container.style.setProperty('--opp-hand-card-h', '78px');
  } else if(compact) {
    container.style.setProperty('--opp-hand-card-w', '44px');
    container.style.setProperty('--opp-hand-card-h', '62px');
  } else {
    container.style.removeProperty('--opp-hand-card-w');
    container.style.removeProperty('--opp-hand-card-h');
  }
}

function isHighTSourceCardActive(card) {
  if(!card || String(card.id || '') !== 'bh19') return false;
  const iid = String(card.iid || '');
  if(!iid) return false;
  const onBoard = Array.isArray(G?.board) && G.board.some(function(zone){
    return Array.isArray(zone) && zone.some(function(row){
      return Array.isArray(row) && row.some(function(boardCard){
        return boardCard && String(boardCard.iid || '') === iid;
      });
    });
  });
  if(!onBoard) return false;
  const legacy = Array.isArray(G?._bh19HighTStatuses) ? G._bh19HighTStatuses : [];
  if(legacy.some(function(status){
    return Number(status?.playerIndex) === Number(card.controller ?? card.owner)
      && Number(status?.turn) === Number(G?.turn);
  })) return true;
  const authoritative = Array.isArray(G?._phase7Statuses) ? G._phase7Statuses : [];
  return authoritative.some(function(status){
    return String(status?.type || '') === 'PERMANENT_FATE_GAIN_POTENCY'
      && Number(status?.playerIndex) === Number(card.controller ?? card.owner)
      && Number(status?.remainingOwnerTurns ?? status?.remaining ?? 1) > 0;
  });
}
if(typeof window !== 'undefined') window.isHighTSourceCardActive = isHighTSourceCardActive;

function updateOpponentHandLabelDensity(label, count) {
  if(!label) return;
  const handCount = Math.max(0, Number(count) || 0);
  const handContainer = document.getElementById('opp-hand');
  label.classList.remove('opp-hand-label-compact-wrap');
  if(handContainer) handContainer.classList.remove('opp-hand-label-two-lines');
  if(handCount < 9 || handCount > 12 || !label.firstChild) return;
  const textRange = document.createRange();
  textRange.selectNodeContents(label);
  const lineTops = [];
  Array.from(textRange.getClientRects()).forEach(function(rect){
    if(rect.width <= 0 || rect.height <= 0) return;
    if(!lineTops.some(function(top){ return Math.abs(top - rect.top) < 2; })) lineTops.push(rect.top);
  });
  textRange.detach();
  const isTwoLines = lineTops.length >= 2;
  label.classList.toggle('opp-hand-label-compact-wrap', isTwoLines);
  if(handContainer) handContainer.classList.toggle('opp-hand-label-two-lines', isTwoLines);
}

var _pointerDown = false;
var _renderDeferredByPointer = false;
const RENDER_V2_LEGACY_LIVE_VISUAL_SELECTOR = '.placement-anim-ghost, .draw-fly-card, .guerilla-transfer-fly, .maria-discard-badge, .aff-change-overlay, .effect-activation-aura, .block-overlay, .effect-blocked-flash, .consolidation-cinematic-overlay, .cc-overlay-v2';

function buildHandEffectMarkerHTML(card, extraClass) {
  const rows = typeof getHandCardEffectModifiers === 'function' ? getHandCardEffectModifiers(card) : [];
  if(!rows.length) return '';
  const markerClass = ['hand-effect-marker', String(extraClass || '').trim()].filter(Boolean).join(' ');
  return '<div class="' + markerClass + '" role="button" tabindex="0" aria-label="Card effect modifiers" onclick="event.preventDefault();event.stopPropagation();showHandEffectTooltip(event);positionHandEffectTooltip(event);" onkeydown="if(event.key===\'Enter\'||event.key===\' \'){event.preventDefault();event.stopPropagation();showHandEffectTooltip(event);positionHandEffectTooltip(event);}" onmouseenter="showHandEffectTooltip(event)" onmousemove="positionHandEffectTooltip(event)" onmouseleave="hideHandEffectTooltip()">' +
    '<span class="hand-effect-marker-icon" aria-hidden="true">i</span>' +
    '<div class="hand-effect-tooltip">' +
      rows.map(function(row){
        return '<div class="hand-effect-row">' +
          '<div class="hand-effect-name">' + escapePlacementAnimHtml(row.name || 'Effect') + '</div>' +
          '<div class="hand-effect-text">' + escapePlacementAnimHtml(row.text || 'Card modified.') + '</div>' +
        '</div>';
      }).join('') +
    '</div>' +
  '</div>';
}

let _handEffectTooltipPortal = null;
function getHandEffectTooltipPortal() {
  if(_handEffectTooltipPortal && _handEffectTooltipPortal.isConnected) return _handEffectTooltipPortal;
  _handEffectTooltipPortal = document.createElement('div');
  _handEffectTooltipPortal.className = 'hand-effect-tooltip hand-effect-tooltip-portal';
  document.body.appendChild(_handEffectTooltipPortal);
  return _handEffectTooltipPortal;
}

function resolveHandEffectMarker(ev, explicitMarker) {
  if(explicitMarker && explicitMarker.classList?.contains('hand-effect-marker')) return explicitMarker;
  const current = ev && ev.currentTarget instanceof Element ? ev.currentTarget : null;
  if(current?.classList?.contains('hand-effect-marker')) return current;
  const target = ev && ev.target instanceof Element ? ev.target : null;
  return target?.closest?.('.hand-effect-marker') || null;
}

function positionHandEffectTooltip(ev, explicitMarker) {
  if(!_handEffectTooltipPortal || !_handEffectTooltipPortal.isConnected) return;
  const marker = resolveHandEffectMarker(ev, explicitMarker);
  const pickerMarker = !!(marker && marker.classList && marker.classList.contains('picker-effect-marker'));
  const deckPickerMarker = pickerMarker && !marker.classList.contains('hand-limit-picker-effect-marker');
  const card = marker && marker.closest
    ? marker.closest(pickerMarker ? '.visual-mc,.board-target-card,.hand-limit-card,.ledger-card' : '.hc')
    : null;
  let rect = card && card.getBoundingClientRect ? card.getBoundingClientRect() : null;
  if(!rect && pickerMarker && marker?.classList?.contains('canvas-picker-effect-marker')){
    const layer = marker.parentElement;
    const layerRect = layer && layer.getBoundingClientRect ? layer.getBoundingClientRect() : null;
    const leftRatio = Number(marker.dataset.pickerCardLeftRatio);
    const topRatio = Number(marker.dataset.pickerCardTopRatio);
    const widthRatio = Number(marker.dataset.pickerCardWidthRatio);
    const heightRatio = Number(marker.dataset.pickerCardHeightRatio);
    if(layerRect && [leftRatio, topRatio, widthRatio, heightRatio].every(Number.isFinite)){
      const left = layerRect.left + layerRect.width * leftRatio;
      const top = layerRect.top + layerRect.height * topRatio;
      const width = layerRect.width * widthRatio;
      const height = layerRect.height * heightRatio;
      rect = {left:left, top:top, width:width, height:height, right:left + width, bottom:top + height};
    }
  }
  if(!rect) rect = marker && marker.getBoundingClientRect ? marker.getBoundingClientRect() : null;
  if(!rect) return;
  const width = Math.min(300, Math.max(240, window.innerWidth - 32));
  const gap = 24;
  const estimatedHeight = Math.min(170, Math.max(96, _handEffectTooltipPortal.offsetHeight || 118));
  let x;
  let y;
  if(pickerMarker){
    // Picker cards live in a centered modal (and canvas cards only have a DOM
    // marker). Anchor the tooltip directly above that card/marker instead of
    // using the hand's left-side placement, which collapsed it into the
    // screen's top-left corner.
    x = rect.left + rect.width / 2 - width / 2;
    y = rect.top - estimatedHeight - 10;
    if(y < 12) y = rect.bottom + 10;
    // Deck/search pickers sit higher than hand discard panels. Keep their
    // information panel close to the card without changing hand placement.
    y += deckPickerMarker ? 24 : 12;
  }else{
    x = rect.left - width - gap;
    if(x < 12) x = Math.max(12, rect.left - Math.min(220, width - 40));
    y = rect.top + Math.min(12, rect.height * .12) + 67;
  }
  x = Math.max(12, Math.min(x, window.innerWidth - width - 12));
  if(y + estimatedHeight > window.innerHeight - 12) y = window.innerHeight - estimatedHeight - 12;
  if(y < 12) y = 12;
  _handEffectTooltipPortal.style.setProperty('width', width + 'px', 'important');
  _handEffectTooltipPortal.style.setProperty('left', Math.round(x) + 'px', 'important');
  _handEffectTooltipPortal.style.setProperty('top', Math.round(y) + 'px', 'important');
}

function showHandEffectTooltip(ev, explicitMarker) {
  const marker = resolveHandEffectMarker(ev, explicitMarker);
  const source = marker && marker.querySelector ? marker.querySelector('.hand-effect-tooltip') : null;
  if(!source) return;
  if(marker.classList?.contains('picker-effect-marker') && typeof removeHoverPreview === 'function') removeHoverPreview();
  const portal = getHandEffectTooltipPortal();
  if(marker.closest?.('#ledger-archive')) portal.style.setProperty('z-index','2147483001','important');
  else portal.style.removeProperty('z-index');
  portal.innerHTML = source.innerHTML;
  portal.classList.add('is-visible');
  positionHandEffectTooltip(ev, marker);
}

function hideHandEffectTooltip() {
  if(!_handEffectTooltipPortal) return;
  _handEffectTooltipPortal.classList.remove('is-visible');
}

function bindPickerEffectMarker(marker) {
  if(!marker || marker.dataset?.pickerTooltipBound === 'true') return;
  if(marker.closest?.('.board-target-picker,.board-target-picker-modal,.zone-picker-wrap')) return;
  marker.dataset.pickerTooltipBound = 'true';
  marker.addEventListener('pointerenter', function(ev){
    showHandEffectTooltip(ev, marker);
    positionHandEffectTooltip(ev, marker);
  });
  marker.addEventListener('pointermove', function(ev){ positionHandEffectTooltip(ev, marker); });
  marker.addEventListener('pointerleave', function(){ hideHandEffectTooltip(); });
  marker.addEventListener('focus', function(ev){ showHandEffectTooltip(ev, marker); }, true);
  marker.addEventListener('blur', function(){ hideHandEffectTooltip(); }, true);
}

function bindPickerEffectMarkers(root) {
  const scope = root && root.querySelectorAll ? root : document;
  scope.querySelectorAll('.picker-effect-marker').forEach(bindPickerEffectMarker);
}
window.bindPickerEffectMarkers = bindPickerEffectMarkers;

const _pickerEffectMarkerRoot = document.getElementById('modal');
if(_pickerEffectMarkerRoot && !window.__fatePickerEffectMarkerObserver){
  window.__fatePickerEffectMarkerObserver = new MutationObserver(function(){
    bindPickerEffectMarkers(_pickerEffectMarkerRoot);
  });
  window.__fatePickerEffectMarkerObserver.observe(_pickerEffectMarkerRoot, {childList:true, subtree:true});
}

// Picker cards are frequently rebuilt while a modal stays open. Delegating
// these events keeps every information marker live after pagination, redraws,
// or an authoritative snapshot replaces the picker DOM.
if(!window.__fatePickerEffectTooltipDelegationInstalled){
  window.__fatePickerEffectTooltipDelegationInstalled = true;
  document.addEventListener('pointerover', function(ev){
    const marker = resolveHandEffectMarker(ev);
    if(!marker?.classList?.contains('picker-effect-marker')) return;
    if(marker.contains(ev.relatedTarget)) return;
    showHandEffectTooltip(ev, marker);
  }, true);
  document.addEventListener('pointermove', function(ev){
    const marker = resolveHandEffectMarker(ev);
    if(marker?.classList?.contains('picker-effect-marker')) positionHandEffectTooltip(ev, marker);
  }, true);
  document.addEventListener('pointerout', function(ev){
    const marker = resolveHandEffectMarker(ev);
    if(!marker?.classList?.contains('picker-effect-marker')) return;
    if(marker.contains(ev.relatedTarget)) return;
    hideHandEffectTooltip();
  }, true);
  document.addEventListener('focusin', function(ev){
    const marker = resolveHandEffectMarker(ev);
    if(marker?.classList?.contains('picker-effect-marker')) showHandEffectTooltip(ev, marker);
  }, true);
  document.addEventListener('focusout', function(ev){
    const marker = resolveHandEffectMarker(ev);
    if(marker?.classList?.contains('picker-effect-marker')) hideHandEffectTooltip();
  }, true);
}

function rendererV2OwnsBoardScene() {
  return !!(window.FateMatchRendererAdapter
    && typeof window.FateMatchRendererAdapter.ownsBoard === 'function'
    && window.FateMatchRendererAdapter.ownsBoard());
}

function removeRenderV2LegacyLiveVisuals() {
  if(!rendererV2OwnsBoardScene()) return 0;
  let removed = 0;
  try {
    document.querySelectorAll(RENDER_V2_LEGACY_LIVE_VISUAL_SELECTOR).forEach(function(el){
      if(el && el.parentNode) {
        el.remove();
        removed++;
      }
    });
  } catch(e) {}
  return removed;
}

function cleanupStaleEffectActivationDomVisuals() {
  if(typeof document === 'undefined') return 0;
  let removed = 0;
  try {
    document.querySelectorAll('.effect-activation-aura').forEach(function(el){
      if(el && el.parentNode) {
        el.remove();
        removed++;
      }
    });
    document.querySelectorAll('.effect-activate-onfield,.effect-activate-star,.effect-activate-square,.effect-activate-triangle,.effect-activate-circle').forEach(function(el){
      el.classList.remove('effect-activate-onfield','effect-activate-star','effect-activate-square','effect-activate-triangle','effect-activate-circle');
    });
  } catch(e) {}
  return removed;
}

function _flushDeferredRender(){
  if(!_renderDeferredByPointer) return;
  _renderDeferredByPointer = false;
  if(_renderGameScheduled) return;
  const dirty = _renderGameDirty || {...RENDER_ALL_PARTS};
  _renderGameDirty = null;
  if(!isGameRenderScreenActive()){
    noteSuppressedOffscreenGameRender('renderGame:pointerFlush');
    return;
  }
  FateMatchFrameScheduler.requestRender(dirty, 'pointer-flush');
}
document.addEventListener('pointerdown', function(){ _pointerDown = true; }, true);
document.addEventListener('pointerup', function(){ _pointerDown = false; setTimeout(_flushDeferredRender, 80); }, true);
document.addEventListener('pointercancel', function(){ _pointerDown = false; setTimeout(_flushDeferredRender, 80); }, true);

function renderGame(parts) {
  window.FateAnnePlanning?.observe();
  const v3LocalScreen = window.FateAuthorityV3SinglePlayer?.currentScreen?.();
  if(v3LocalScreen){
    v3LocalScreen.render(window.FateAuthorityV3SinglePlayer.view());
    return;
  }
  cleanupStaleEffectActivationDomVisuals();
  if(typeof window.refreshLegacyMoralePressure === 'function') {
    window.refreshLegacyMoralePressure({announce:false});
  }
  if(!isGameRenderScreenActive()){
    _renderGameScheduled = false;
    _renderGameDirty = null;
    noteSuppressedOffscreenGameRender('renderGame');
    return;
  }
  const normalizedParts = normalizeRenderParts(parts);
  noteRenderRequest(parts, normalizedParts);
  _renderGameDirty = mergeRenderParts(_renderGameDirty, normalizedParts);
  FateMatchFrameScheduler.requestRender(normalizedParts, 'renderGame');
}
// Immediate render for critical moments (game start, turn change)
function renderGameImmediate(parts) {
  window.FateAnnePlanning?.observe();
  const v3LocalScreen = window.FateAuthorityV3SinglePlayer?.currentScreen?.();
  if(v3LocalScreen){
    v3LocalScreen.render(window.FateAuthorityV3SinglePlayer.view());
    return;
  }
  _renderGameScheduled = false;
  _renderGameDirty = null;
  FateMatchFrameScheduler.reset('renderGameImmediate');
  cleanupStaleEffectActivationDomVisuals();
  if(typeof window.refreshLegacyMoralePressure === 'function') {
    window.refreshLegacyMoralePressure({announce:false});
  }
  if(!isGameRenderScreenActive()){
    noteSuppressedOffscreenGameRender('renderGameImmediate');
    return;
  }
  performGameRender(parts);
}
function renderGameParts(parts) {
  renderGame(parts);
}

function renderPiles() {
  if(typeof G === 'undefined' || !G || !G.players) return;
  if(window.FateMatchRendererAdapter && typeof window.FateMatchRendererAdapter.ownsPiles === 'function' && window.FateMatchRendererAdapter.ownsPiles()){
    const myP = getPerspectivePlayerIndex();
    const oppP = getPerspectiveOpponentIndex();
    const myDeck = G.players[myP].deck.length;
    const myDisc = G.players[myP].discard.length;
    const oppDisc = G.players[oppP].discard.length;
    const set = (id,n,slotId)=>{
      const el=document.getElementById(id);
      if(el) el.textContent='('+n+')';
      const slot=document.getElementById(slotId);
      if(slot) slot.classList.toggle('empty', n===0);
    };
    set('my-deck-count',myDeck,'my-deck');
    set('my-discard-count',myDisc,'my-discard');
    set('opp-discard-count',oppDisc,'opp-discard');
    if(!renderPiles._v2DomCleared) {
      document.querySelectorAll('.pile-card-canvas').forEach(function(canvas){ canvas.remove(); });
      document.querySelectorAll('.pile-slot .pile-cards').forEach(function(slot){
        if(slot.textContent) slot.textContent = '';
        if(slot.style && slot.style.background) slot.style.background = '';
      });
      renderPiles._v2DomCleared = true;
    }
    const myDeckEl = document.getElementById('my-deck');
    const myDiscardEl = document.getElementById('my-discard');
    const oppDeckEl = document.getElementById('opp-deck');
    const oppDiscardEl = document.getElementById('opp-discard');
    if(myDeckEl) myDeckEl.onclick = () => showDeckInfo(myP);
    if(myDiscardEl) myDiscardEl.onclick = () => showDiscard(myP);
    if(oppDeckEl) oppDeckEl.onclick = () => showDeckInfo(oppP);
    if(oppDiscardEl) oppDiscardEl.onclick = () => showDiscard(oppP);
    if(typeof window.FateMatchRendererAdapter.scheduleRender === 'function') window.FateMatchRendererAdapter.scheduleRender('renderPiles');
    else window.FateMatchRendererAdapter.renderFromGameState({piles:true, source:'renderPiles'});
    return;
  }
  // Determine "my" and "opp" perspective (in AI mode, you're always P1)
  const myP = getPerspectivePlayerIndex();
  const oppP = getPerspectiveOpponentIndex();
  const myDeck = G.players[myP].deck.length;
  const oppDeck = G.players[oppP].deck.length;
  const myDisc = G.players[myP].discard.length;
  const oppDisc = G.players[oppP].discard.length;
  const lastDisc = G.players[myP].discard[G.players[myP].discard.length - 1];
  const oppLastDisc = G.players[oppP].discard[G.players[oppP].discard.length - 1];
  const nextSig = [myP, oppP, myDeck, oppDeck, myDisc, oppDisc, lastDisc && lastDisc.img || '', oppLastDisc && oppLastDisc.img || ''].join('|');
  if(nextSig === _lastPileRenderSignature) return;
  _lastPileRenderSignature = nextSig;
  const set = (id,n,slotId)=>{
    const el=document.getElementById(id);
    if(el) el.textContent='('+n+')';
    const slot=document.getElementById(slotId);
    if(slot) slot.classList.toggle('empty', n===0);
  };
  set('my-deck-count',myDeck,'my-deck');
  set('my-discard-count',myDisc,'my-discard');
  set('opp-discard-count',oppDisc,'opp-discard');

  const myDeckEl = document.getElementById('my-deck');
  const myDiscardEl = document.getElementById('my-discard');
  const oppDeckEl = document.getElementById('opp-deck');
  const oppDiscardEl = document.getElementById('opp-discard');
  if(myDeckEl) myDeckEl.onclick = () => showDeckInfo(myP);
  if(myDiscardEl) myDiscardEl.onclick = () => showDiscard(myP);
  if(oppDeckEl) oppDeckEl.onclick = () => showDeckInfo(oppP);
  if(oppDiscardEl) oppDiscardEl.onclick = () => showDiscard(oppP);
  
  // Show latest discarded cards with full PNGs; cover avoids thin letterbox seams in the pile slot.
  const paintDiscardSlot = (selector, card) => {
    const slot = document.querySelector(selector);
    if(!slot) return;
    const src = card && card.img ? getRuntimeCardImageSrc(card.img, 'full') : '';
    const paintKey = [
      src,
      Math.round(slot.clientWidth || 0),
      Math.round(slot.clientHeight || 0),
      Math.round((window.devicePixelRatio || 1) * 100) / 100
    ].join('|');
    if(typeof window.renderCanvasImage === 'function' && window.HTMLCanvasElement) {
      let canvas = slot.querySelector(':scope > canvas.pile-card-canvas');
      if(!canvas) {
        slot.textContent = '';
        slot.style.background = 'linear-gradient(135deg,#1a1a2a,#0a0a12)';
        canvas = document.createElement('canvas');
        canvas.className = 'pile-card-canvas';
        canvas.setAttribute('aria-hidden','true');
        slot.appendChild(canvas);
      }
      if(canvas.__fatePilePaintKey === paintKey && canvas.width > 0 && canvas.height > 0) return;
      canvas.__fatePilePaintKey = paintKey;
      window.renderCanvasImage(canvas, src, { mode:'cover', parent:slot, background:'#0a0a0f' });
      return;
    }
    if(slot.__fatePilePaintKey === paintKey) return;
    slot.__fatePilePaintKey = paintKey;
    if(src) slot.style.background = `#0a0a0f url('${src}') center/cover no-repeat`;
    else slot.style.background = 'linear-gradient(135deg,#1a1a2a,#0a0a12)';
  };
  paintDiscardSlot('#my-discard .pile-cards', lastDisc);
  paintDiscardSlot('#opp-discard .pile-cards', oppLastDisc);
}

function syncGameLandscapeClass(landscapeId) {
  const gameScreen = document.getElementById('s-game');
  if(!gameScreen || !gameScreen.classList) return;
  Array.from(gameScreen.classList).forEach(function(cls){
    if(/^landscape-id-/.test(cls)) gameScreen.classList.remove(cls);
  });
  if(landscapeId) gameScreen.classList.add('landscape-id-' + landscapeId);
}

function renderLandscapePanel() {
  const panel = document.getElementById('landscape-panel');
  if(!panel) return;
  let landscape = typeof getCurrentLandscape === 'function' ? getCurrentLandscape() : null;
  const tutorialLandscapeDisplay = !landscape && typeof _tutorialActive !== 'undefined' && _tutorialActive && typeof LANDSCAPES !== 'undefined' && LANDSCAPES && LANDSCAPES.igb1;
  if(tutorialLandscapeDisplay) landscape = LANDSCAPES.igb1;
  const st = typeof getLandscapeState === 'function' ? getLandscapeState() : null;
  if(!landscape) {
    panel.innerHTML = '';
    panel.classList.add('empty');
    panel.classList.remove('tutorial-landscape');
    Array.from(panel.classList).forEach(function(cls){
      if(/^landscape-id-/.test(cls)) panel.classList.remove(cls);
    });
    syncGameLandscapeClass('');
    return;
  }
  syncGameLandscapeClass(landscape.id);
  if(!tutorialLandscapeDisplay && typeof G!=='undefined' && G)
    window.enterLandscapeAudio?.(G._landscapeMatchId || G.matchId || G,landscape.id);
  const perspectivePlayer = (typeof getPerspectivePlayerIndex === 'function') ? getPerspectivePlayerIndex() : (typeof G !== 'undefined' && G ? G.currentPlayer : 0);
  let note = '';
  let noteHtml = '';
  if((landscape.id === 'igb3' || landscape.id === 'igb8') && st && typeof st.targetZone === 'number') {
    note = 'Chosen Zone: Zone ' + (st.targetZone + 1);
  } else if(landscape.id === 'igb2' && st && Array.isArray(st.consolidations)) {
    const myConsolidations = Math.max(0, Number(st.consolidations[perspectivePlayer]) || 0);
    const opponentConsolidations = Math.max(0, Number(st.consolidations[1 - perspectivePlayer]) || 0);
    noteHtml = 'Consolidations: <span class="alpine-consolidations-value is-you">' + myConsolidations + '</span>' +
      '<span class="alpine-consolidations-separator"> / </span>' +
      '<span class="alpine-consolidations-value is-opponent">' + opponentConsolidations + '</span>';
  } else if(landscape.id === 'igb5') {
    const perspective = (typeof getPerspectivePlayerIndex === 'function') ? getPerspectivePlayerIndex() : 0;
    const myTotal = typeof getLandscapeTotalFate === 'function' ? getLandscapeTotalFate(perspective) : 0;
    const oppTotal = typeof getLandscapeTotalFate === 'function' ? getLandscapeTotalFate(1 - perspective) : 0;
    note = 'Total Fate: You ' + myTotal + ' / Opp ' + oppTotal;
  } else if(landscape.id === 'igb20') {
    const thresholdNote = typeof getBattleOfPellaFateThresholdPanelNote === 'function' ? getBattleOfPellaFateThresholdPanelNote(st, perspectivePlayer) : '';
    if(thresholdNote) noteHtml = thresholdNote;
  } else if(landscape.id === 'igb22' && st && Array.isArray(st.targetZones)) {
    note = 'Fortified Zones: ' + st.targetZones.map(function(zone){ return 'Zone ' + (Number(zone) + 1); }).join(' & ');
  }
  let whiteboardActionHtml = '';
  let whiteboardActionSig = '';
  if(landscape.id === 'igb21' && !tutorialLandscapeDisplay) {
    const uses = st && Array.isArray(st.igb21CatalogUses) ? st.igb21CatalogUses : (st && Array.isArray(st.oncePerGameUses) ? st.oncePerGameUses : [0,0]);
    const spent = (Number(uses[perspectivePlayer]) || 0) >= 1;
    const isLocalTurn = G && G.currentPlayer === perspectivePlayer && G.phase === 'main' && !G._isSpectator && G._onlineRole !== 'spectator';
    const enabled = !spent && isLocalTurn;
    const buttonText = spent ? 'Catalog Used' : 'Open Whiteboard Catalog';
    whiteboardActionSig = [perspectivePlayer, spent ? 1 : 0, enabled ? 1 : 0].join(':');
    whiteboardActionHtml = '<div class="landscape-whisper-action ' + (spent ? 'is-spent' : 'is-ready') + '">' +
      '<button type="button" class="landscape-whisper-button" onclick="activateWhiteboardDrawingsLandscape()"' + (enabled ? '' : ' disabled') + '>' + escapeHtml(buttonText) + '</button></div>';
  }
  let snowLimitHtml = '';
  let snowLimitSig = '';
  if(landscape.id === 'igb15' && !tutorialLandscapeDisplay) {
    const counts = st && Array.isArray(st.supporterEffectsThisTurn) ? st.supporterEffectsThisTurn : [0,0];
    const used = Math.max(0, Number(counts[perspectivePlayer]) || 0);
    const spent = used >= 1;
    snowLimitSig = perspectivePlayer + ':' + used + ':' + (spent ? 'spent' : 'ready');
    snowLimitHtml =
      '<div class="landscape-note landscape-supporter-limit ' + (spent ? 'is-spent' : 'is-ready') + '" style="' + (spent ? 'color:#9a2f3f!important;font-weight:700!important;' : 'color:#9bdcff!important;') + '">' +
        (spent ? 'Supporter Effect Blocked' : 'Supporter Effect Available') +
      '</div>';
  }
  let whisperActionHtml = '';
  let whisperActionSig = '';
  if(landscape.id === 'igb17' && !tutorialLandscapeDisplay) {
    const uses = Array.isArray(G && G._whisperLandscapeUses) ? G._whisperLandscapeUses : [0,0];
    const spent = (Number(uses[perspectivePlayer]) || 0) >= 1;
    const isLocalTurn = G && G.currentPlayer === perspectivePlayer && G.phase === 'main' && !G._isSpectator && G._onlineRole !== 'spectator';
    const hasCoordinator = typeof getWhisperCoordinatorEntries === 'function' ? getWhisperCoordinatorEntries(perspectivePlayer).length > 0 : true;
    const hasHandCost = true;
    const enabled = !spent && isLocalTurn && hasCoordinator && hasHandCost;
    const buttonText = spent ? 'Token Created' : 'Create Shizuku Token';
    whisperActionSig = [perspectivePlayer, spent ? 1 : 0, enabled ? 1 : 0, buttonText, hasCoordinator ? 1 : 0, hasHandCost ? 1 : 0, isLocalTurn ? 1 : 0].join(':');
    whisperActionHtml =
      '<div class="landscape-whisper-action ' + (spent ? 'is-spent' : 'is-ready') + '">' +
        '<button type="button" class="landscape-whisper-button" onclick="activateWhisperOfTheHeartLandscape()"' + (enabled ? '' : ' disabled') + '>' + escapeHtml(buttonText) + '</button>' +
      '</div>';
  }
  const sig = [landscape.id, landscape.name, landscape.description, note, noteHtml, snowLimitSig, whisperActionSig, whiteboardActionSig, tutorialLandscapeDisplay ? 'tutorial' : 'live'].join('|');
  if(sig === _lastLandscapeRenderSignature && panel.children.length) return;
  _lastLandscapeRenderSignature = sig;
  panel.classList.remove('empty');
  panel.classList.toggle('tutorial-landscape', !!tutorialLandscapeDisplay);
  Array.from(panel.classList).forEach(function(cls){
    if(/^landscape-id-/.test(cls)) panel.classList.remove(cls);
  });
  panel.classList.add('landscape-id-' + landscape.id);
  const landscapeNameHtml = escapeHtml(landscape.name).replace(/:\s+/, ':<br>');
  const panelDescription = landscape.id === 'igb17'
    ? 'Once per game: discard a Coordinator to create a 5 Fate Shizuku Token that copies its effect field-wide. Some Coordinators are ineligible.'
    : landscape.description;
  panel.innerHTML =
    '<div class="landscape-name">' + landscapeNameHtml + '</div>' +
    '<div class="landscape-desc">' + escapeHtml(panelDescription) + '</div>' +
    (noteHtml ? '<div class="landscape-note ' + (landscape.id === 'igb2' ? 'landscape-alpine-consolidations' : 'landscape-pella-race') + '">' + noteHtml + '</div>' : (note ? '<div class="landscape-note">' + escapeHtml(note) + '</div>' : '')) +
    snowLimitHtml +
    whisperActionHtml +
    whiteboardActionHtml;
}

function showLandscapeChoiceModal(page, onChoose, promptState) {
  const choiceState = promptState || {committed:false};
  const entries = Object.keys(LANDSCAPES || {}).sort(function(a,b){
    return (parseInt(a.replace('igb',''),10)||0) - (parseInt(b.replace('igb',''),10)||0);
  }).filter(id=>!Array.isArray(choiceState.allowedLandscapeIds) || choiceState.allowedLandscapeIds.includes(id)).map(function(id){
    const n = Math.max(1, Math.min(24, parseInt(id.replace('igb',''), 10) || 1));
    return {
      id:id,
      num:n,
      song:'board' + n,
      landscape:LANDSCAPES[id],
      img:(typeof getGameLandscapeBackgroundPath === 'function') ? getGameLandscapeBackgroundPath(n) : ((typeof INGAME_BG_PATH === 'function') ? INGAME_BG_PATH(n) : ('optimized/backgrounds/ingamebackgrouds_igb' + n + '.jpg'))
    };
  });
  if(!entries.length){ toast('No landscapes available.'); return; }
  const perPage = 3;
  const maxPage = Math.max(0, Math.ceil(entries.length / perPage) - 1);
  const currentPage = Math.max(0, Math.min(maxPage, Number(page) || 0));
  const shown = entries.slice(currentPage * perPage, currentPage * perPage + perPage);
  const selectActionStart = currentPage > 0 ? 1 : 0;
  const body = '<div class="landscape-choice-grid">' + shown.map(function(entry, idx){
    const landscape = entry.landscape || {};
    const blockReason = choiceState.ignoreRestrictions !== true && typeof getFelicitaLandscapeChangeBlockReason === 'function'
      ? getFelicitaLandscapeChangeBlockReason(entry.id)
      : '';
    return '<button type="button" class="landscape-choice-card' + (blockReason ? ' is-blocked' : '') + '" data-landscape-action-index="' + (selectActionStart + idx) + '" data-landscape-id="' + escapeHtml(entry.id) + '" data-landscape-block-reason="' + escapeHtml(blockReason) + '">' +
      '<div class="landscape-choice-art"><img src="' + escapeHtml(entry.img) + '" alt=""></div>' +
      '<div class="landscape-choice-copy">' +
        '<div class="landscape-choice-kicker">Landscape ' + entry.num + '</div>' +
        '<div class="landscape-choice-title">' + escapeHtml(landscape.name || ('Landscape ' + entry.num)).replace(/:\s+/, ':<br>') + '</div>' +
        '<div class="landscape-choice-desc">' + escapeHtml(landscape.description || '') + '</div>' +
        (blockReason ? '<div class="landscape-choice-blocked">' + escapeHtml(blockReason) + '</div>' : '') +
      '</div>' +
    '</button>';
  }).join('') + '</div>' +
  '<div class="landscape-choice-page">Page ' + (currentPage + 1) + ' / ' + (maxPage + 1) + '</div>';
  const actions = [];
  if(currentPage > 0) actions.push({label:'Prev', action:function(){ showLandscapeChoiceModal(currentPage - 1, onChoose, choiceState); }});
  shown.forEach(function(entry){
    actions.push({label:'Choose ' + (entry.landscape && entry.landscape.shortName ? entry.landscape.shortName : ('Landscape ' + entry.num)), pri:true, hidden:true, action:function(){
      if(choiceState.committed) return;
      if(choiceState.ignoreRestrictions !== true && typeof getFelicitaLandscapeChangeBlockReason === 'function') {
        const blockReason = getFelicitaLandscapeChangeBlockReason(entry.id);
        if(blockReason) {
          if(typeof showFelicitaLandscapeChangeBlockedBanner === 'function') showFelicitaLandscapeChangeBlockedBanner(blockReason);
          return;
        }
      }
      choiceState.committed = true;
      document.querySelectorAll('#modal .landscape-choice-card').forEach(function(choiceCard){ choiceCard.disabled = true; });
      closeModal();
      if(typeof onChoose === 'function') onChoose(entry.song, entry.landscape, entry.num);
    }});
  });
  if(currentPage < maxPage) actions.push({label:'Next', action:function(){ showLandscapeChoiceModal(currentPage + 1, onChoose, choiceState); }});
  if(choiceState.allowCancel !== false) actions.push({label:'Cancel', action:function(){
      if(choiceState.committed) return;
      choiceState.committed = true;
      choiceState.cancelled = true;
      closeModal();
      if(typeof choiceState.onCancel === 'function') choiceState.onCancel();
    }});
  showModal('Choose Landscape', body, actions, {
    onOpen:function(){
      const modalBox = document.querySelector('#modal .modal');
      if(modalBox) modalBox.classList.add('landscape-choice-modal');
      const modalBody = document.getElementById('modal-body');
      if(modalBody) {
        modalBody.querySelectorAll('.landscape-choice-card[data-landscape-action-index]').forEach(function(cardEl){
          cardEl.addEventListener('click', function(e){
            const idx = Number(cardEl.dataset.landscapeActionIndex);
            const modalActions = Array.isArray(window.__fateCurrentModalActions) ? window.__fateCurrentModalActions : actions;
            const action = modalActions[idx];
            if(action && typeof action.action === 'function') action.action(e);
          });
        });
      }
    }
  });
}
window.showLandscapeChoiceModal = showLandscapeChoiceModal;

function triggerLandscapeFlash(label, sfxKind) {
  // Landscape state changes are synchronous. Mark their matching Fate feedback
  // as immediate so a stale presentation timestamp cannot hold the number.
  if(typeof G !== 'undefined' && G) G._landscapeFeedbackImmediateUntil = Date.now() + 900;
  const panel = document.getElementById('landscape-panel');
  if(sfxKind !== 'none' && sfxKind !== false && typeof playSfx === 'function'){
    const id=typeof G!=='undefined' && G?.landscapeId;
    if(id && label!=='Landscape change blocked' && label!=='Shizuku Token activated'){
      if(label!=='Landscape resolved') window.playLandscapeCue?.(id);
    }else playSfx(sfxKind==='major' ? 'landscapeMajor' : 'landscapePulse');
  }
  if(!panel) return;
  panel.classList.remove('landscape-flash');
  void panel.offsetWidth;
  panel.classList.add('landscape-flash');
  if(label) panel.dataset.flashLabel = label;
  clearTimeout(panel.__landscapeFlashTimer);
  panel.__landscapeFlashTimer = setTimeout(function(){ panel.classList.remove('landscape-flash'); }, 760);
}

function getAllBoardCardEntries(filter) {
  const entries = [];
  if(!G || !G.board) return entries;
  G.board.forEach(function(zone, z){
    if(!zone) return;
    zone.forEach(function(row, r){
      if(!row) return;
      row.forEach(function(card, c){
        if(card && (!filter || filter(card, z, r, c))) entries.push({card, z, r, c});
      });
    });
  });
  return entries;
}

let _battleOfPellaThresholdTimer = 0;
let _battleOfPellaPromptWinner = null;
const BATTLE_OF_PELLA_FATE_DISCARD_THRESHOLDS = [20, 35, 50];

function isBattleOfPellaDiscardableCard(card) {
  if(!card) return false;
  if(typeof isFullyEffectImmuneCard === 'function' && isFullyEffectImmuneCard(card)) return false;
  if(typeof isWojciechPierogiCounter === 'function' && isWojciechPierogiCounter(card)) return false;
  return String(card.id || '') !== '76';
}

function getBattleOfPellaTotalFate(player) {
  return typeof getLandscapeTotalFate === 'function' ? getLandscapeTotalFate(player) : 0;
}

function isLandscapeFateDiscardRaceActive() {
  return !!(G && String(G.landscapeId || '') === 'igb20');
}

function getActiveLandscapeFateDiscardConfig() {
  const id = String(G && G.landscapeId || '');
  if(id === 'igb20') {
    return {
      id:'igb20',
      title:'The Battle of Pella, 2052',
      shortName:'The Battle of Pella, 2052',
      thresholds:BATTLE_OF_PELLA_FATE_DISCARD_THRESHOLDS,
      flashLabel:'Charge of the Greek War Carts'
    };
  }
  return null;
}

function getBattleOfPellaFateThresholdPanelNote(st, perspectivePlayer) {
  const myTotal = typeof getLandscapeTotalFate === 'function' ? getLandscapeTotalFate(perspectivePlayer) : 0;
  const oppTotal = typeof getLandscapeTotalFate === 'function' ? getLandscapeTotalFate(1 - perspectivePlayer) : 0;
  const claims = st && st.igb20FateThresholdClaims && typeof st.igb20FateThresholdClaims === 'object' ? st.igb20FateThresholdClaims : {};
  const thresholdHtml = BATTLE_OF_PELLA_FATE_DISCARD_THRESHOLDS.map(function(threshold){
    const claim = claims[String(threshold)] || {};
    const winner = Number(claim.winner);
    const cls = claim.ignored
      ? 'is-ignored'
      : winner === Number(perspectivePlayer)
      ? 'is-you'
      : winner === 1 - Number(perspectivePlayer) ? 'is-opponent' : 'is-unclaimed';
    return '<span class="pella-fate-threshold ' + cls + '"' + (claim.ignored ? ' title="Ignored because this threshold was already reached before Battle of Pella began"' : '') + '>' + threshold + '</span>';
  }).join('<span class="pella-fate-separator">/</span>');
  return 'Fate races ' + thresholdHtml + ':<br>Your Fate: ' + myTotal + ' / Opp: ' + oppTotal;
}
window.getBattleOfPellaFateThresholdPanelNote = getBattleOfPellaFateThresholdPanelNote;

function getLandscapeFateThresholdClaim(st, threshold) {
  if(!st) return null;
  if(String(G && G.landscapeId || '') === 'igb20') {
    if(!st.igb20FateThresholdClaims || typeof st.igb20FateThresholdClaims !== 'object') st.igb20FateThresholdClaims = {};
    const claim = st.igb20FateThresholdClaims[String(threshold)];
    if(claim) return claim;
    if(Number(threshold) !== 50) return null;
    return {
      winner:st.igb20Winner,
      winningTotal:st.igb20WinningTotal,
      choiceResolved:!!st.igb20ChoiceResolved,
      declined:!!st.igb20Declined,
      discardedIid:st.igb20DiscardedIid
    };
  }
  return null;
}

function setLandscapeFateThresholdClaim(st, threshold, patch) {
  if(!st) return null;
  if(String(G && G.landscapeId || '') === 'igb20') {
    if(!st.igb20FateThresholdClaims || typeof st.igb20FateThresholdClaims !== 'object') st.igb20FateThresholdClaims = {};
    const key = String(threshold);
    const current = st.igb20FateThresholdClaims[key] || {};
    st.igb20FateThresholdClaims[key] = Object.assign({}, current, patch || {}, {threshold:Number(threshold)});
    if(Number(threshold) === 50) {
      if(Object.prototype.hasOwnProperty.call(patch, 'winner')) st.igb20Winner = patch.winner;
      if(Object.prototype.hasOwnProperty.call(patch, 'winningTotal')) st.igb20WinningTotal = patch.winningTotal;
      if(Object.prototype.hasOwnProperty.call(patch, 'choiceResolved')) st.igb20ChoiceResolved = !!patch.choiceResolved;
      if(Object.prototype.hasOwnProperty.call(patch, 'declined')) st.igb20Declined = !!patch.declined;
      if(Object.prototype.hasOwnProperty.call(patch, 'discardedIid')) st.igb20DiscardedIid = patch.discardedIid;
    }
    return st.igb20FateThresholdClaims[key];
  }
  return null;
}

function getPendingLandscapeFateThreshold(st, config) {
  if(!st || !config) return null;
  if(config.id === 'igb20') {
    const pending = Number(st.igb20PendingFateThreshold);
    return config.thresholds.includes(pending) ? pending : null;
  }
  return null;
}

function isBattleOfPellaBlockedByConsolidation() {
  if(!G) return false;
  if(G._consolidating) return true;
  if(typeof _scheduledCharacterSetCinematicCount !== 'undefined' && _scheduledCharacterSetCinematicCount > 0) return true;
  if(typeof _consolidationCinematicQueue !== 'undefined' && _consolidationCinematicQueue.length > 0) return true;
  if(typeof consolidationCinematicIsActive === 'function' && consolidationCinematicIsActive()) return true;
  if(typeof document !== 'undefined' && typeof document.querySelector === 'function' && document.querySelector('.cc-overlay-v2')) return true;
  const presenter = window.FateActionPresentation;
  return !!(presenter && typeof presenter.isActive === 'function' && presenter.isActive());
}

function finishBattleOfPellaChoice(winner, details) {
  const st = typeof getLandscapeState === 'function' ? getLandscapeState() : null;
  const config = getActiveLandscapeFateDiscardConfig();
  const threshold = getPendingLandscapeFateThreshold(st, config);
  const claim = threshold ? getLandscapeFateThresholdClaim(st, threshold) : null;
  const storedWinner = claim && (claim.winner === 0 || claim.winner === 1) ? claim.winner : -1;
  if(!st || !config || !threshold || (claim && claim.choiceResolved) || storedWinner !== Number(winner)) return false;
  const info = details || {};
  setLandscapeFateThresholdClaim(st, threshold, {
    choiceResolved:true,
    declined:!!info.declined,
    discardedIid:info.card ? String(info.card.iid || '') : null
  });
  if(config.id === 'igb20') st.igb20PendingFateThreshold = null;
  _battleOfPellaPromptWinner = null;
  if(typeof triggerLandscapeFlash === 'function') triggerLandscapeFlash(config.flashLabel, 'major');
  if(info.declined) {
    toast(G.players[winner].name + ' declined ' + config.shortName + ' ' + threshold + '-Fate discard.');
    log('sys', G.players[winner].name + ' declined ' + config.shortName + ' ' + threshold + '-Fate landscape effect.');
  } else if(info.card) {
    toast(config.shortName + ': ' + info.card.name + ' was discarded.');
    log(winner === 0 ? 'p1' : 'p2', config.shortName + ' ' + threshold + '-Fate reward discarded ' + info.card.name + ' from Zone ' + (Number(info.z) + 1));
  }
  renderGame({board:true, scores:true, piles:true, landscape:true, topbar:true});
  scheduleBattleOfPellaThresholdCheck(80);
  if(typeof window.fatePublishClientOwnedState === 'function') window.fatePublishClientOwnedState(config.id + '-fate-threshold-resolved');
  return true;
}

function resolveBattleOfPellaDiscard(winner, choice) {
  const st = typeof getLandscapeState === 'function' ? getLandscapeState() : null;
  const config = getActiveLandscapeFateDiscardConfig();
  const threshold = getPendingLandscapeFateThreshold(st, config);
  const claim = threshold ? getLandscapeFateThresholdClaim(st, threshold) : null;
  const storedWinner = claim && (claim.winner === 0 || claim.winner === 1) ? claim.winner : -1;
  if(!st || !config || !threshold || (claim && claim.choiceResolved) || storedWinner !== Number(winner) || !choice) return false;
  const z = Number(choice.z), r = Number(choice.r), c = Number(choice.c);
  const live = G && G.board && G.board[z] && G.board[z][r] ? G.board[z][r][c] : null;
  const expectedIid = String(choice.card && choice.card.iid || '');
  if(!live || (expectedIid && String(live.iid || '') !== expectedIid) || !isBattleOfPellaDiscardableCard(live)) {
    toast('That card can no longer be discarded. Choose another card.');
    _battleOfPellaPromptWinner = null;
    scheduleBattleOfPellaThresholdCheck(80);
    return false;
  }
  G._landscapeFateThresholdResolvingDiscard = true;
  G._igb20ResolvingDiscard = true;
  G._onlineResolvingPickerAction = (Number(G._onlineResolvingPickerAction || 0) || 0) + 1;
  try {
    discardBoardCard(live, z, r, c);
  } finally {
    delete G._landscapeFateThresholdResolvingDiscard;
    delete G._igb20ResolvingDiscard;
    G._onlineResolvingPickerAction = Math.max(0, (Number(G._onlineResolvingPickerAction || 0) || 0) - 1);
    if(!G._onlineResolvingPickerAction) delete G._onlineResolvingPickerAction;
  }
  if(G.board && G.board[z] && G.board[z][r] && G.board[z][r][c] === live) {
    toast(live.name + ' could not be discarded. Choose another card.');
    _battleOfPellaPromptWinner = null;
    scheduleBattleOfPellaThresholdCheck(80);
    return false;
  }
  if(typeof window.invalidateFateRenderCaches === 'function') window.invalidateFateRenderCaches();
  if(window.FateMatchRendererAdapter?.renderFromGameState) {
    window.FateMatchRendererAdapter.renderFromGameState({source:'battle-of-pella-discard-immediate'});
  } else {
    renderGame({board:true, scores:true, piles:true, landscape:true, topbar:true});
  }
  return finishBattleOfPellaChoice(winner, {card:live, z:z, r:r, c:c});
}

function chooseBattleOfPellaAiTarget(winner, entries) {
  const opponentCards = entries.filter(function(entry){ return Number(entry.card.owner) !== Number(winner); });
  const pool = opponentCards.length ? opponentCards : entries;
  return pool.slice().sort(function(a, b){
    const av = typeof getEffectiveFate === 'function' ? getEffectiveFate(a.card, a.z) : Number(a.card.currentFate ?? a.card.fate) || 0;
    const bv = typeof getEffectiveFate === 'function' ? getEffectiveFate(b.card, b.z) : Number(b.card.currentFate ?? b.card.fate) || 0;
    return opponentCards.length ? bv - av : av - bv;
  })[0] || null;
}

function maybeResolveBattleOfPellaThreshold() {
  const config = getActiveLandscapeFateDiscardConfig();
  if(!G || !config) return false;
  if(G.phase === 'ended' || G._isSpectator || G._onlineRole === 'spectator') return false;
  if(isBattleOfPellaBlockedByConsolidation()) {
    scheduleBattleOfPellaThresholdCheck(180);
    return true;
  }
  const st = typeof getLandscapeState === 'function' ? getLandscapeState() : null;
  if(!st) return false;
  let threshold = getPendingLandscapeFateThreshold(st, config);
  let claim = threshold ? getLandscapeFateThresholdClaim(st, threshold) : null;
  let winner = claim && (claim.winner === 0 || claim.winner === 1) ? claim.winner : -1;
  const hasOnlineSeat = G._onlinePlayerIndex === 0 || G._onlinePlayerIndex === 1;
  const isOnlinePella = !!G._onlineRoomCode || hasOnlineSeat;
  const onlinePlayer = G._onlinePlayerIndex;
  const localPlayer = onlinePlayer === 0 || onlinePlayer === 1 ? onlinePlayer : Number(G.localPlayerIndex);
  if(winner !== 0 && winner !== 1) {
    // A claim can arrive before its pending pointer during an online state merge.
    // Recover that claim without recalculating its winner from the current turn.
    const unresolvedThreshold = config.thresholds.find(function(candidate){
      const existing = getLandscapeFateThresholdClaim(st, candidate);
      return existing && !existing.choiceResolved && (existing.winner === 0 || existing.winner === 1);
    });
    if(unresolvedThreshold) {
      threshold = unresolvedThreshold;
      claim = getLandscapeFateThresholdClaim(st, threshold);
      winner = claim.winner;
      if(config.id === 'igb20') st.igb20PendingFateThreshold = threshold;
    }
  }
  if(winner !== 0 && winner !== 1) {
    const totals = [getBattleOfPellaTotalFate(0), getBattleOfPellaTotalFate(1)];
    threshold = config.thresholds.find(function(candidate){
      const existing = getLandscapeFateThresholdClaim(st, candidate);
      if(existing) return false;
      return totals[0] >= candidate || totals[1] >= candidate;
    });
    if(!threshold) return false;
    const reached = [0, 1].filter(function(player){ return totals[player] >= threshold; });
    winner = reached.indexOf(Number(G.currentPlayer)) >= 0 ? Number(G.currentPlayer) : reached[0];
    // Remote snapshots can omit a client-owned pending claim until it resolves.
    // The losing client must not recreate or announce that claim on every action.
    if(isOnlinePella && (localPlayer !== winner || G._onlineApplyingRemoteAction)) return true;
    setLandscapeFateThresholdClaim(st, threshold, {
      winner:winner,
      winningTotal:totals[winner],
      choiceResolved:false,
      declined:false,
      discardedIid:null
    });
    if(config.id === 'igb20') st.igb20PendingFateThreshold = threshold;
    if(!G._igb20AnnouncedThresholds || typeof G._igb20AnnouncedThresholds !== 'object') G._igb20AnnouncedThresholds = {};
    const announcementKey = String(threshold) + ':p' + String(winner);
    if(!G._igb20AnnouncedThresholds[announcementKey]) {
      G._igb20AnnouncedThresholds[announcementKey] = true;
      if(typeof triggerLandscapeFlash === 'function') triggerLandscapeFlash(threshold + ' Fate reached', 'major');
    }
    renderGame({landscape:true});
  }
  const entries = getAllBoardCardEntries(function(card){ return isBattleOfPellaDiscardableCard(card); });
  if(!entries.length) return finishBattleOfPellaChoice(winner, {declined:true});
  if(G.aiEnabled && Number(G.aiPlayer) === winner) {
    return resolveBattleOfPellaDiscard(winner, chooseBattleOfPellaAiTarget(winner, entries));
  }
  if(isOnlinePella) {
    if(localPlayer !== winner || G._onlineApplyingRemoteAction) return true;
  }
  if(_battleOfPellaPromptWinner === winner) return true;
  const presenter = window.FateActionPresentation;
  if((presenter && typeof presenter.isActive === 'function' && presenter.isActive()) || document.getElementById('modal')?.classList.contains('on')) {
    scheduleBattleOfPellaThresholdCheck(180);
    return true;
  }
  _battleOfPellaPromptWinner = winner;
  showBoardTargetPicker({
    title:config.title,
    prompt:G.players[winner].name + ' reached ' + threshold + ' total Fate first. Choose any discardable card on the field, or decline.',
    maxCount:1,
    confirmLabel:'Discard Card',
    viewerPlayerIndex:winner,
    zones:[0,1,2],
    entries:entries,
    showOpponentOverlay:true,
    onlineClientOwnedChoice:true,
    onCancel:function(){ finishBattleOfPellaChoice(winner, {declined:true}); }
  }, function(chosen){
    resolveBattleOfPellaDiscard(winner, chosen && chosen[0]);
  });
  return true;
}

function scheduleBattleOfPellaThresholdCheck(delay) {
  if(_battleOfPellaThresholdTimer || !G || !isLandscapeFateDiscardRaceActive()) return false;
  _battleOfPellaThresholdTimer = setTimeout(function(){
    _battleOfPellaThresholdTimer = 0;
    maybeResolveBattleOfPellaThreshold();
  }, Math.max(0, Number(delay) || 0));
  return true;
}
window.maybeResolveBattleOfPellaThreshold = maybeResolveBattleOfPellaThreshold;
window.resolveBattleOfPellaDiscard = resolveBattleOfPellaDiscard;

function getSantaAnnaProsperityTargets(player) {
  if(player !== 0 && player !== 1) return [];
  if(!(typeof isLandscapeActive === 'function' && isLandscapeActive('igb16'))) return [];
  return getAllBoardCardEntries(function(card, z, r, c){
    if(!card || card.owner !== player || isFaceDownCard(card)) return false;
    if(typeof isFullyEffectImmuneCard === 'function' && isFullyEffectImmuneCard(card)) return false;
    return true;
  });
}

function resolveSantaAnnaProsperity(card, targetPayload) {
  const payloadPlayer = targetPayload && Number.isInteger(targetPayload.playerIndex) ? targetPayload.playerIndex : null;
  const player = payloadPlayer !== null ? payloadPlayer : (G._onlineRoomCode
    ? (Number.isInteger(G.localPlayerIndex) ? G.localPlayerIndex : G._onlinePlayerIndex)
    : getPerspectivePlayerIndex());
  if(player !== 0 && player !== 1 || !card) return false;
  if(G.currentPlayer !== player || G.phase !== 'main') {
    toast('Prosperity can only be activated during your turn.');
    return false;
  }
  if(typeof isFullyEffectImmuneCard === 'function' && isFullyEffectImmuneCard(card)) return false;
  const hand = G.players && G.players[player] ? G.players[player].hand : null;
  if(!Array.isArray(hand)) return false;
  let handIndex = hand.findIndex(function(c){ return c && card.iid && c.iid === card.iid; });
  if(handIndex < 0) handIndex = hand.findIndex(function(c){ return c && c.id === card.id; });
  if(handIndex < 0) return false;
  if((typeof cardActsAsPassive === 'function' ? cardActsAsPassive(card, '70') : card.id==='70') && card.guerilla_transferred){
    toast('Wine Country Guerilla cannot be discarded while infiltrating.');
    return false;
  }
  const target = targetPayload && typeof targetPayload.z === 'number'
    ? { z:targetPayload.z, r:targetPayload.r, c:targetPayload.c, card:G.board?.[targetPayload.z]?.[targetPayload.r]?.[targetPayload.c] || null }
    : null;
  if(!target || !target.card || target.card.owner !== player || isFaceDownCard(target.card)) return false;
  if(typeof isFullyEffectImmuneCard === 'function' && isFullyEffectImmuneCard(target.card)) return false;
  const legal = getSantaAnnaProsperityTargets(player).some(function(entry){
    return entry.z === target.z && entry.r === target.r && entry.c === target.c && entry.card && entry.card.iid === target.card.iid;
  });
  if(!legal) {
    toast('Santa Anna can only increase Fate on cards you control.');
    return false;
  }
  const discarded = hand.splice(handIndex, 1)[0];
  fatePushDiscard(player, discarded);
  modifyFate(target.card, 4, 'permanent');
  G.selectedHandCard = null;
  if(typeof triggerLandscapeFlash === 'function') triggerLandscapeFlash('Santa Anna: Prosperity of a Treasure Port', 'minor');
  toast('Santa Anna: ' + discarded.name + ' was discarded. ' + target.card.name + ' gains 4 Fate.');
  renderGame({board:true, hand:true, scores:true, piles:true, landscape:true, topbar:true});
  return true;
}

function activateSantaAnnaProsperityFromHand(card, targetPayload) {
  if(!(typeof isLandscapeActive === 'function' && isLandscapeActive('igb16'))) {
    toast('Santa Anna is not the current landscape.');
    return false;
  }
  if(!card) return false;
  if(typeof isFullyEffectImmuneCard === 'function' && isFullyEffectImmuneCard(card)) {
    toast('Fully immune cards cannot be used by landscape effects.');
    return false;
  }
  if(targetPayload) return resolveSantaAnnaProsperity(card, targetPayload);
  const player = G._onlineRoomCode
    ? (Number.isInteger(G.localPlayerIndex) ? G.localPlayerIndex : G._onlinePlayerIndex)
    : getPerspectivePlayerIndex();
  if(player !== 0 && player !== 1 || G._isSpectator || G._onlineRole === 'spectator') return false;
  if(G.currentPlayer !== player || G.phase !== 'main') {
    toast('Prosperity can only be activated during your turn.');
    return false;
  }
  const hand = G.players && G.players[player] ? G.players[player].hand : null;
  const handIndex = Array.isArray(hand) ? hand.findIndex(function(c){ return c && card.iid && c.iid === card.iid; }) : -1;
  if(handIndex < 0) {
    toast('Select a card in your hand to discard.');
    return false;
  }
  const targets = getSantaAnnaProsperityTargets(player);
  if(!targets.length) {
    toast('No cards on your side can gain Fate.');
    return false;
  }
  closeModal();
  showBoardTargetPicker({
    title:'Prosperity of a Treasure Port',
    prompt:'Select one card you control to gain 4 Fate.',
    confirmLabel:'+4 Fate',
    maxCount:1,
    viewerPlayerIndex:player,
    zones:[0,1,2],
    entries:targets
  }, function(selected){
    const target = selected && selected[0] ? selected[0] : null;
    if(!target) return;
    const handSnapshot = { index:handIndex, iid:card.iid || '', id:card.id || '' };
    const payload = {
      z:target.z,
      r:target.r,
      c:target.c,
      iid:target.card && target.card.iid,
      id:target.card && target.card.id,
      name:target.card && target.card.name,
      playerIndex:player
    };
    const applied = resolveSantaAnnaProsperity(card, payload);
    if(applied && G._onlineRoomCode && typeof window.__fateSendSantaAnnaAction === 'function') {
      window.__fateSendSantaAnnaAction(handSnapshot, payload);
    }
  });
  return true;
}
window.activateSantaAnnaProsperityFromHand = activateSantaAnnaProsperityFromHand;

function landscapeZonePromptKey(player, title, opts) {
  opts = opts || {};
  if(opts.promptKey) return String(opts.promptKey);
  const landscape = typeof getCurrentLandscape === 'function' ? getCurrentLandscape() : null;
  const matchKey = G && (G._onlineSeed || G._onlineRoomCode || G._matchStartedAt || G._turnStartedAt || G.song || G.landscapeId) || 'local';
  return [
    String(matchKey),
    String(G && G.landscapeId || landscape && landscape.id || ''),
    String(G && G.turn || 0),
    String(player),
    String(opts.kind || 'zone'),
    String(title || 'Choose Zone')
  ].join('|');
}

function landscapeZonePromptRegistry() {
  if(!window.__fateLandscapeZonePromptRegistry) {
    window.__fateLandscapeZonePromptRegistry = {active:Object.create(null), resolved:Object.create(null)};
  }
  return window.__fateLandscapeZonePromptRegistry;
}

function pruneLandscapeZonePromptRegistry(registry) {
  const cutoff = Date.now() - (10 * 60 * 1000);
  Object.keys(registry.resolved).forEach(function(key){
    if(Number(registry.resolved[key] || 0) < cutoff) delete registry.resolved[key];
  });
}

function isLandscapeZonePromptGuarded(key) {
  const registry = landscapeZonePromptRegistry();
  pruneLandscapeZonePromptRegistry(registry);
  return !!(registry.active[key] || registry.resolved[key]);
}

function beginLandscapeZonePrompt(key) {
  const registry = landscapeZonePromptRegistry();
  pruneLandscapeZonePromptRegistry(registry);
  if(registry.active[key] || registry.resolved[key]) return null;
  const token = {key:String(key), openedAt:Date.now(), settled:false};
  registry.active[key] = token;
  return token;
}

function finishLandscapeZonePrompt(token) {
  if(!token || token.settled) return false;
  token.settled = true;
  const registry = landscapeZonePromptRegistry();
  if(registry.active[token.key] === token) delete registry.active[token.key];
  registry.resolved[token.key] = Date.now();
  return true;
}

function releaseLandscapeZonePrompt(keyOrToken) {
  const key = String(keyOrToken && keyOrToken.key || keyOrToken || '');
  if(!key) return false;
  const registry = landscapeZonePromptRegistry();
  if(registry.active[key]) registry.active[key].settled = true;
  delete registry.active[key];
  delete registry.resolved[key];
  return true;
}

window.fateLandscapeZonePromptKey = landscapeZonePromptKey;
window.fateIsLandscapeZonePromptGuarded = isLandscapeZonePromptGuarded;
window.fateBeginLandscapeZonePrompt = beginLandscapeZonePrompt;
window.fateFinishLandscapeZonePrompt = finishLandscapeZonePrompt;
window.fateReleaseLandscapeZonePrompt = releaseLandscapeZonePrompt;

function chooseLandscapeZone(player, title, subtitle, onChoose, opts) {
  opts = opts || {};
  const available = [0, 1, 2].filter(function(z){
    return true;
  });
  if(!available.length) {
    toast('No zones can receive that landscape effect.');
    if(typeof onChoose === 'function') onChoose(null);
    return;
  }
  if(G.aiEnabled && player === G.aiPlayer) {
    let best = available[0];
    if(opts.kind === 'fate') {
      best = available.slice().sort(function(a,b){
        return (getZoneScore(b, 1-player) - getZoneScore(b, player)) - (getZoneScore(a, 1-player) - getZoneScore(a, player));
      })[0];
    } else {
      best = available.slice().sort(function(a,b){ return getZoneScore(b, player) - getZoneScore(a, player); })[0];
    }
    if(typeof onChoose === 'function') onChoose(best);
    return;
  }
  const promptKey = landscapeZonePromptKey(player, title, opts);
  const guardToken = opts._landscapePromptGuardToken || beginLandscapeZonePrompt(promptKey);
  if(!guardToken || guardToken.key !== promptKey || guardToken.settled) return false;
  const body =
    '<div class="landscape-zone-picker">' +
      '<div class="landscape-zone-subtitle">' + escapeHtml(subtitle || '') + '</div>' +
      '<div class="landscape-zone-buttons">' +
        available.map(function(z){
          const s0 = typeof getZoneScore === 'function' ? getZoneScore(z, 0) : 0;
          const s1 = typeof getZoneScore === 'function' ? getZoneScore(z, 1) : 0;
          return '<button type="button" class="landscape-zone-choice" data-zone="' + z + '">' +
            '<span>Zone ' + (z + 1) + '</span>' +
            '<em>' + s0 + ' vs ' + s1 + '</em>' +
          '</button>';
        }).join('') +
      '</div>' +
    '</div>';
  try {
    showModal(title || 'Choose Zone', body, [{label:'Wait', action:function(){}}], {immediate:true});
  } catch(err) {
    releaseLandscapeZonePrompt(guardToken);
    throw err;
  }
  const modal = document.getElementById('modal');
  if(modal) modal.dataset.landscapePromptKey = promptKey;
  const modalBox = modal && modal.querySelector('.modal');
  if(modalBox) modalBox.classList.add('landscape-prompt-modal');
  const acts = document.getElementById('modal-acts');
  if(acts) acts.innerHTML = '';
  let choiceCommitted = false;
  document.querySelectorAll('#modal .landscape-zone-choice').forEach(function(btn){
    btn.onclick = function(){
      if(choiceCommitted || guardToken.settled) return;
      choiceCommitted = true;
      document.querySelectorAll('#modal .landscape-zone-choice').forEach(function(choiceBtn){ choiceBtn.disabled = true; });
      const z = Number(btn.dataset.zone);
      finishLandscapeZonePrompt(guardToken);
      closeModal();
      if(typeof onChoose === 'function') onChoose(z);
    };
  });
  return true;
}
window.chooseLandscapeZone = chooseLandscapeZone;

function continueTurnAfterLandscapeResolution(){
  return new Promise(function(resolve){
    setTimeout(function(){
      if(G) {
        G._turnInputLockUntil = 0;
        if(G._onlineRoomCode) G._onlineLandscapeEndTurnContinuation = true;
      }
      const result = endTurn();
      if(result && typeof result.then === 'function') {
        Promise.resolve(result).finally(resolve);
      } else {
        resolve(result);
      }
    }, 160);
  });
}

function resolvePendingLandscapeEndTurnZone(pending, zone) {
  if(!G || !pending || String(pending.kind || '') !== 'landscapeZone') return false;
  const landscapeId = String(pending.landscapeId || '');
  const winner = Number(pending.playerIndex);
  const z = Number(zone);
  if(!Number.isInteger(winner) || winner < 0 || winner > 1 || !Number.isInteger(z) || z < 0 || z > 2) return false;
  const activePending = G.pendingInteraction;
  if(activePending && activePending.promptId && pending.promptId && String(activePending.promptId) !== String(pending.promptId)) return false;
  G.pendingInteraction = null;
  if(landscapeId === 'igb2') {
    addLandscapeZoneFateBonus(winner, z, 24, 'major');
    toast(G.players[winner].name + ' gains 24 Fate in Zone ' + (z + 1) + '.');
  } else if(landscapeId === 'igb8') {
    addFullExtraSafeRowForPlayer(z, winner, 'Qingdao extra row', {sfxKind:'major'});
    toast(G.players[winner].name + ' gains an extra safe row in Zone ' + (z + 1) + '.');
    renderGame({board:true, scores:true, blocks:true, landscape:true});
  } else {
    return false;
  }
  return continueTurnAfterLandscapeResolution();
}
window.resolvePendingLandscapeEndTurnZone = resolvePendingLandscapeEndTurnZone;

function maybeResolveLandscapeEndTurn() {
  const landscape = typeof getCurrentLandscape === 'function' ? getCurrentLandscape() : null;
  const st = typeof getLandscapeState === 'function' ? getLandscapeState() : null;
  if(!landscape || !st || !st.resolvedTurns) return false;

  function shouldAutoChooseLandscapeZone(player) {
    if(!G) return false;
    if(G.aiEnabled && Number.isInteger(G.aiPlayer) && player === G.aiPlayer) return true;
    const viewer = typeof getPerspectivePlayerIndex === 'function' ? getPerspectivePlayerIndex() : G.currentPlayer;
    return !!(G.aiEnabled && player !== viewer);
  }

  function chooseBestLandscapeZoneForAI(player, opts) {
    const zones = [0, 1, 2].filter(function(zoneIndex){
      if(!opts || !opts.requireOpenExtraRow) return true;
      return !!(G.board && G.board[zoneIndex]);
    });
    if(!zones.length) return 0;
    return zones.map(function(zoneIndex){
      const myScore = typeof getZoneScore === 'function' ? getZoneScore(zoneIndex, player) : 0;
      const oppScore = typeof getZoneScore === 'function' ? getZoneScore(zoneIndex, 1 - player) : 0;
      const friendlyCards = G.board && G.board[zoneIndex]
        ? G.board[zoneIndex].reduce(function(total, row){
            return total + (Array.isArray(row) ? row.filter(function(card){ return card && card.owner === player; }).length : 0);
          }, 0)
        : 0;
      return {zone:zoneIndex, value:(friendlyCards * 8) + Math.max(0, myScore - oppScore) + myScore};
    }).sort(function(a,b){ return b.value - a.value; })[0].zone;
  }

  if(landscape.id === 'igb2' && G.turn >= 14 && !st.resolvedTurns.igb2) {
    st.resolvedTurns.igb2 = true;
    if(typeof triggerLandscapeFlash === 'function') triggerLandscapeFlash('Landscape resolving', 'major');
    const c0 = Number(st.consolidations && st.consolidations[0]) || 0;
    const c1 = Number(st.consolidations && st.consolidations[1]) || 0;
    if(c0 === c1) {
      toast('The Frontier of Innovation ends in a tie. No zone gains Fate.');
      if(typeof triggerLandscapeFlash === 'function') triggerLandscapeFlash('Landscape resolved');
      return false;
    }
    const winner = c0 > c1 ? 0 : 1;
    let frontierResolved = false;
    const frontierPrompt = {
      kind:'landscapeZone',
      bucket:'landscapeZone',
      playerIndex:winner,
      landscapeId:'igb2',
      title:'The Frontier of Innovation',
      subtitle:G.players[winner].name + ' consolidated more times. Choose a zone to gain 24 Fate.',
      pickerKind:'fate',
      promptId:['landscape-zone', String(G._onlineRoomCode || 'local'), 'igb2', String(G.turn || 0), String(winner)].join(':')
    };
    const resolveFrontier = function(z){
      if(frontierResolved) return false;
      frontierResolved = true;
      return resolvePendingLandscapeEndTurnZone(frontierPrompt, z);
    };
    if(shouldAutoChooseLandscapeZone(winner)) resolveFrontier(chooseBestLandscapeZoneForAI(winner, {kind:'fate'}));
    else {
      if(G._onlineRoomCode) G.pendingInteraction = frontierPrompt;
      window.chooseLandscapeZone(winner, frontierPrompt.title, frontierPrompt.subtitle, resolveFrontier, {kind:'fate', promptKey:frontierPrompt.promptId});
    }
    return true;
  }

  if(landscape.id === 'igb8' && G.turn >= 10 && !st.resolvedTurns.igb8) {
    st.resolvedTurns.igb8 = true;
    if(typeof triggerLandscapeFlash === 'function') triggerLandscapeFlash('Landscape resolving', 'major');
    const z = typeof st.targetZone === 'number' ? st.targetZone : 0;
    const s0 = getZoneScore(z, 0);
    const s1 = getZoneScore(z, 1);
    if(s0 === s1) {
      toast('Qingdao is tied. No extra row is created.');
      if(typeof triggerLandscapeFlash === 'function') triggerLandscapeFlash('Landscape resolved');
      return false;
    }
    const winner = s0 > s1 ? 0 : 1;
    let qingdaoResolved = false;
    const qingdaoPrompt = {
      kind:'landscapeZone',
      bucket:'landscapeZone',
      playerIndex:winner,
      landscapeId:'igb8',
      title:'Qingdao Breakthrough',
      subtitle:G.players[winner].name + ' controls more Fate in Zone ' + (z + 1) + '. Choose a zone for an extra safe row.',
      pickerKind:'row',
      requireOpenExtraRow:true,
      promptId:['landscape-zone', String(G._onlineRoomCode || 'local'), 'igb8', String(G.turn || 0), String(winner)].join(':')
    };
    const resolveQingdao = function(targetZ){
      if(qingdaoResolved) return false;
      qingdaoResolved = true;
      return resolvePendingLandscapeEndTurnZone(qingdaoPrompt, targetZ);
    };
    if(shouldAutoChooseLandscapeZone(winner)) resolveQingdao(chooseBestLandscapeZoneForAI(winner, {kind:'row', requireOpenExtraRow:true}));
    else {
      if(G._onlineRoomCode) G.pendingInteraction = qingdaoPrompt;
      window.chooseLandscapeZone(winner, qingdaoPrompt.title, qingdaoPrompt.subtitle, resolveQingdao, {kind:'row', requireOpenExtraRow:true, promptKey:qingdaoPrompt.promptId});
    }
    return true;
  }
  return false;
}

const _landscapeOutsideDrawClaimKeys = new Set();

function queueLandscapeOutsideDrawBonus(player, drawnCard, effectActivationId) {
  if(!(typeof isLandscapeActive === 'function' && isLandscapeActive('igb9'))) return false;
  // Phase 7 owns this landscape trigger on the server.  Do not allow the
  // legacy draw listener to mutate the projected client board before the
  // server-issued prompt arrives; doing so produces a visible +3 that the
  // next authoritative snapshot correctly rolls back.
  // Every multiplayer route is server-authoritative. Never create a second
  // legacy West Coast prompt from projected draw animations.
  if(G && G._onlineRoomCode) return false;
  const activationKey = String(effectActivationId || '');
  // Keep this outside G: online projections replace G between draw events.
  // A latch stored on G disappears and the same effect opens the prompt again.
  if(activationKey && _landscapeOutsideDrawClaimKeys.has(activationKey)) return false;
  if(activationKey) {
    _landscapeOutsideDrawClaimKeys.add(activationKey);
    if(_landscapeOutsideDrawClaimKeys.size > 160) {
      const oldest = _landscapeOutsideDrawClaimKeys.values().next().value;
      if(oldest) _landscapeOutsideDrawClaimKeys.delete(oldest);
    }
  }
  if(!G._landscapeDrawQueue) G._landscapeDrawQueue = [];
  G._landscapeDrawQueue.push({fourPlayerSeat: G._fourPlayer && player === 0 ? window.getFourPlayerActingSeat?.() : null, player:player, cardName:drawnCard && drawnCard.name || 'a card', effectActivationId:activationKey || null});
  processLandscapeDrawQueue();
  return true;
}
if(typeof window !== 'undefined') window.queueLandscapeOutsideDrawBonus = queueLandscapeOutsideDrawBonus;

function resolveLiveLandscapeDrawTarget(choice) {
  if(!choice || !G || !G.board) return null;
  const z = Number(choice.z);
  const r = Number(choice.r);
  const c = Number(choice.c);
  const chosenIid = String(choice.card?.iid ?? choice.iid ?? '');
  if(Number.isInteger(z) && Number.isInteger(r) && Number.isInteger(c)) {
    const live = G.board?.[z]?.[r]?.[c] || null;
    if(live && (!chosenIid || String(live.iid ?? '') === chosenIid)) return {card:live, z, r, c};
  }
  if(chosenIid) {
    const byIid = getAllBoardCardEntries(function(card){
      return card && String(card.iid ?? '') === chosenIid;
    });
    if(byIid.length) return byIid[0];
  }
  // Offline board objects are stable, so preserve the legacy fallback there.
  if(!G._onlineRoomCode && choice.card) return {card:choice.card, z, r, c};
  return null;
}

function processLandscapeDrawQueue() {
  // A queue may have been created immediately before the Phase 7 projection
  // was marked authoritative.  Drop it rather than resolving a legacy
  // client-owned fate change against the authoritative match.
  if(G && G._onlineRoomCode) {
    G._landscapeDrawQueue = [];
    G._landscapeDrawPromptOpen = false;
    return;
  }
  if(!G._landscapeDrawQueue || !G._landscapeDrawQueue.length || G._landscapeDrawPromptOpen) return;
  const presenter = window.FateActionPresentation;
  if(presenter && typeof presenter.isActive === 'function' && presenter.isActive()) {
    if(typeof presenter.waitForIdle === 'function') {
      presenter.waitForIdle({minQuietMs:90, timeoutMs:5200}).then(function(){
        setTimeout(processLandscapeDrawQueue, 0);
      });
    } else {
      setTimeout(processLandscapeDrawQueue, 180);
    }
    return;
  }
  if(document.getElementById('modal')?.classList.contains('on')) {
    setTimeout(processLandscapeDrawQueue, 180);
    return;
  }
  const item = G._landscapeDrawQueue.shift();
  const entries = getAllBoardCardEntries(function(card){
    return card && !isFaceDownCard(card) && !(typeof isFullyEffectImmuneCard === 'function' && isFullyEffectImmuneCard(card));
  });
  if(!entries.length) return;
  G._landscapeDrawPromptOpen = true;
  let drawPromptSettled = false;
  const finish = function(){
    if(drawPromptSettled) return false;
    drawPromptSettled = true;
    G._landscapeDrawPromptOpen = false;
    if(G._landscapeDrawQueue && G._landscapeDrawQueue.length) setTimeout(processLandscapeDrawQueue, 120);
    return true;
  };
  if(G.aiEnabled && (item.player === G.aiPlayer || (G._fourPlayer && item.player === 0 && item.fourPlayerSeat > 0))) {
    const target = entries.filter(e=>e.card.owner===item.player).sort(function(a,b){
      return (getEffectiveFate(b.card, b.z) || 0) - (getEffectiveFate(a.card, a.z) || 0);
    })[0] || entries[0];
    modifyFate(target.card, 3, 'permanent');
    toast('West Coast Dreaming: ' + target.card.name + ' gains 3 Fate.');
    if(typeof triggerLandscapeFlash === 'function') triggerLandscapeFlash('West Coast Dreaming', 'minor');
    renderGame({board:true, scores:true, landscape:true});
    finish();
    return;
  }
  if(G._fourPlayer && item.player === 0) window.claimFourPlayerLandscapePrompt?.(item.fourPlayerSeat ?? 0);
  showBoardTargetPicker({
    title:'West Coast Dreaming',
    prompt:'You drew outside the Draw Phase. Select any card on the field to gain 3 Fate, or cancel.',
    maxCount:1,
    confirmLabel:'+3 Fate',
    viewerPlayerIndex:getPerspectivePlayerIndex(),
    zones:[0,1,2],
    entries:entries,
    showOpponentOverlay:true,
    onlineClientOwnedChoice:true,
    allowOptionalCancelServerAction:true,
    onCancel:finish
  }, function(chosen){
    if(!finish()) return;
    const targetEntry = resolveLiveLandscapeDrawTarget(chosen && chosen[0]);
    const target = targetEntry && targetEntry.card;
    if(target && !(typeof isFullyEffectImmuneCard === 'function' && isFullyEffectImmuneCard(target))) {
      modifyFate(target, 3, 'permanent');
      toast('West Coast Dreaming: ' + target.name + ' gains 3 Fate.');
      if(typeof triggerLandscapeFlash === 'function') triggerLandscapeFlash('West Coast Dreaming', 'minor');
      renderGame({board:true, scores:true, landscape:true});
      if(typeof window.fatePublishClientOwnedState === 'function') {
        window.fatePublishClientOwnedState('west-coast-dreaming-fate-bonus');
      }
    }
  });
}

function createCompactPickerCardElement(card, viewerP, opts) {
  opts = opts || {};
  const visual = getCardVisualData(card, typeof viewerP === 'number' ? viewerP : getPerspectivePlayerIndex(), opts.visualOptions || {});
  const el = document.createElement('div');
  el.className = opts.className || 'mc visual-mc';
  if(opts.selected) el.classList.add('sel');
  el.dataset.iid = String(card && card.iid != null ? card.iid : '');
  el.dataset.cardId = String(card && card.id != null ? card.id : '');
  el.title = opts.title || ((visual.ability || visual.name || '') + (visual.effect ? ' - ' + visual.effect : ''));
  el.setAttribute('aria-label', visual.name || 'Card');
  if(opts.clickable !== false) el.style.cursor = 'pointer';

  const art = document.createElement('div');
  art.className = 'mc-art';
  if(visual.img) {
    const img = document.createElement('img');
    img.src = visual.img;
    img.alt = visual.name || '';
    img.loading = opts.loading || 'eager';
    img.decoding = 'async';
    if(opts.fetchPriority) img.fetchPriority = opts.fetchPriority;
    art.appendChild(img);
  } else {
    const fallback = document.createElement('span');
    fallback.className = 'mc-ico';
    fallback.textContent = getAffIcon(visual.aff);
    art.appendChild(fallback);
  }
  el.appendChild(art);

  if(opts.showFate) {
    const fate = document.createElement('div');
    fate.className = 'mc-fate';
    fate.textContent = typeof getPrintedFateLabel === 'function' ? getPrintedFateLabel(card) : (card.xFate ? 'X' : card.fate);
    el.appendChild(fate);
  }

  el.__fateVisualData = visual;
  return el;
}

function showCanvasCardGalleryModal(title, cards, opts) {
  opts = opts || {};
  if(!opts.immediate){
    const wait = (typeof getInteractionAnimationDelayMs === 'function' ? getInteractionAnimationDelayMs() : getPlacementUiDelayMs());
    if(wait > 0){
      setTimeout(function(){ showCanvasCardGalleryModal(title, cards, opts); }, wait);
      return;
    }
  }
  cards = (Array.isArray(cards) ? cards : []).map(function(card){
    if(!card) return card;
    let definition = null;
    try{
      const definitions = (typeof CARDS !== 'undefined' && Array.isArray(CARDS)) ? CARDS.slice() : (Array.isArray(window.CARDS) ? window.CARDS.slice() : []);
      if(typeof ACHILLES_ADAPTIVE_TOKEN_DEFINITIONS !== 'undefined' && Array.isArray(ACHILLES_ADAPTIVE_TOKEN_DEFINITIONS)) definitions.push(...ACHILLES_ADAPTIVE_TOKEN_DEFINITIONS);
      if(typeof WOJCIECH_PIEROGI_COUNTER !== 'undefined' && WOJCIECH_PIEROGI_COUNTER) definitions.push(WOJCIECH_PIEROGI_COUNTER);
      definition = definitions.find(function(candidate){ return String(candidate && candidate.id || '') === String(card.id || ''); }) || null;
    }catch(e){}
    if(!definition) return card;
    const expanded = Object.assign({}, definition, card);
    ['img','runtimeImg','rarity','type','name','aff','effect','ability','flavor'].forEach(function(key){
      if((expanded[key] == null || expanded[key] === '') && definition[key] != null) expanded[key] = definition[key];
    });
    return expanded;
  }).filter(Boolean);
  if(!cards.length) {
    showModal(title, '<div style="text-align:center;padding:2rem;color:var(--dim);font-style:italic;">No cards to show</div>', [{label:'Close', action:closeModal}], {immediate:true, silentOpen:!!opts.silentOpen});
    return;
  }

  showModal(title, '', [{label:'Close', action:closeModal}], {immediate:true, silentOpen:!!opts.silentOpen});
  const body = document.createElement('div');
  body.className = 'canvas-card-gallery visual-picker-v2';
  body.innerHTML =
    '<canvas class="canvas-card-gallery-surface" width="720" height="420" style="width:100%;max-width:720px;display:block;margin:0 auto;border-radius:10px;background:transparent;"></canvas>'+
    '<div class="canvas-card-gallery-footer" style="display:flex;align-items:center;justify-content:center;gap:1rem;margin-top:.7rem;color:var(--dim);font-family:Cinzel,serif;font-size:.78rem;"></div>'+
    (opts.hideCountText ? '' : '<p style="font-size:.75rem;color:var(--dim);text-align:center;margin-top:.45rem;">'+cards.length+' card'+(cards.length!==1?'s':'')+'</p>');
  const modalBody = document.getElementById('modal-body');
  if(modalBody) {
    modalBody.innerHTML = '';
    modalBody.appendChild(body);
  }

  const canvas = body.querySelector('.canvas-card-gallery-surface');
  const ctx = canvas && canvas.getContext ? canvas.getContext('2d', { alpha:true }) : null;
  const footer = body.querySelector('.canvas-card-gallery-footer');
  const imageCache = new Map();
  let hitboxes = [];
  let page = 0;
  const perPage = 8;
  const totalPages = Math.max(1, Math.ceil(cards.length / perPage));
  let drawToken = 0;
  const viewerP = typeof opts.viewerPlayerIndex === 'number' ? opts.viewerPlayerIndex : getPerspectivePlayerIndex();

  function roundPath(x, y, w, h, r) {
    const rr = Math.min(r, w/2, h/2);
    ctx.beginPath();
    ctx.moveTo(x+rr, y);
    ctx.lineTo(x+w-rr, y);
    ctx.quadraticCurveTo(x+w, y, x+w, y+rr);
    ctx.lineTo(x+w, y+h-rr);
    ctx.quadraticCurveTo(x+w, y+h, x+w-rr, y+h);
    ctx.lineTo(x+rr, y+h);
    ctx.quadraticCurveTo(x, y+h, x, y+h-rr);
    ctx.lineTo(x, y+rr);
    ctx.quadraticCurveTo(x, y, x+rr, y);
    ctx.closePath();
  }
  function cover(img, x, y, w, h) {
    const srcRatio = img.width / Math.max(1, img.height);
    const dstRatio = w / Math.max(1, h);
    let sx = 0, sy = 0, sw = img.width, sh = img.height;
    if(srcRatio > dstRatio) {
      sw = img.height * dstRatio;
      sx = (img.width - sw) / 2;
    } else {
      sh = img.width / dstRatio;
      sy = Math.max(0, (img.height - sh) * 0.25);
      if(sy + sh > img.height) sy = img.height - sh;
    }
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }
  function load(src, token) {
    if(!src || imageCache.has(src)) return;
    const img = new Image();
    img.decoding = 'async';
    img.onload = function(){ imageCache.set(src, img); if(token === drawToken) draw(); };
    img.onerror = function(){ imageCache.set(src, null); };
    imageCache.set(src, img);
    img.src = src;
  }
  function point(ev) {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    return {
      x: (ev.clientX - rect.left) * (canvas.width / Math.max(1, rect.width)) / dpr,
      y: (ev.clientY - rect.top) * (canvas.height / Math.max(1, rect.height)) / dpr
    };
  }
  function hit(ev) {
    const p = point(ev);
    for(let i=hitboxes.length-1; i>=0; i--) {
      const h = hitboxes[i];
      if(p.x >= h.x && p.x <= h.x+h.w && p.y >= h.y && p.y <= h.y+h.h) return h;
    }
    return null;
  }
  function draw() {
    if(!ctx) return;
    drawToken++;
    const token = drawToken;
    const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    const cssW = 720, cols = 4, gap = 14, pad = 14;
    const start = page * perPage;
    const end = Math.min(start + perPage, cards.length);
    const rows = opts.fixedPageSize ? Math.ceil(perPage / cols) : Math.max(1, Math.ceil((end - start) / cols));
    const cardW = Math.floor((cssW - pad*2 - gap*(cols-1)) / cols);
    const cardH = Math.floor(cardW * 1.4);
    const cssH = pad*2 + rows*cardH + gap*(rows-1);
    const pxW = Math.round(cssW * dpr), pxH = Math.round(cssH * dpr);
    if(canvas.width !== pxW || canvas.height !== pxH) { canvas.width = pxW; canvas.height = pxH; }
    canvas.style.setProperty('width','100%','important');
    canvas.style.setProperty('max-width','min(720px, '+(cssW/cssH*62)+'vh)','important');
    canvas.style.setProperty('height','auto','important');
    canvas.style.setProperty('max-height','none','important');
    canvas.style.aspectRatio=cssW+' / '+cssH;
    canvas.style.flexShrink='0';
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,cssW,cssH);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    hitboxes = [];
    for(let i=start; i<end; i++) {
      const card = cards[i];
      const visual = getCardVisualData(card, viewerP);
      const local = i - start;
      const x = pad + (local % cols) * (cardW + gap);
      const y = pad + Math.floor(local / cols) * (cardH + gap);
      const box={x,y,w:cardW,h:cardH,card,visual};
      hitboxes.push(box);
      ctx.save();
      roundPath(x,y,cardW,cardH,8);
      ctx.clip();
      ctx.fillStyle = '#080910';
      ctx.fillRect(x,y,cardW,cardH);
      const galleryImg = opts.imageRole && card.img && typeof getRuntimeCardImageSrc === 'function'
        ? getRuntimeCardImageSrc(card.img, opts.imageRole)
        : visual.img;
      if(galleryImg) {
        const cached = imageCache.get(galleryImg);
        if(cached && cached.complete && cached.naturalWidth !== 0) cover(cached,x,y,cardW,cardH);
        else { load(galleryImg, token); ctx.fillStyle='rgba(214,180,89,.08)'; ctx.fillRect(x,y,cardW,cardH); }
      } else {
        ctx.fillStyle='rgba(214,180,89,.10)';
        ctx.fillRect(x,y,cardW,cardH);
        ctx.fillStyle='rgba(236,224,190,.55)';
        ctx.font='700 18px Cinzel, serif';
        ctx.textAlign='center';
        ctx.textBaseline='middle';
        ctx.fillText(String(visual.name || 'Card').slice(0, 12), x+cardW/2, y+cardH/2);
      }
      ctx.restore();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(238,205,105,.35)';
      roundPath(x+1,y+1,cardW-2,cardH-2,8);
      ctx.stroke();
      if(opts.showHandInfo){
        const handEffectModifiers=getHandCardEffectModifiers(card);
        box.effects=handEffectModifiers;
        box.iconRect=window.FateMatchRendererAdapter?.drawHandEffectIcon(ctx,{handEffectModifiers},box);
      }
    }
    footer.innerHTML = '';
    if(totalPages > 1) {
      const prev = document.createElement('button');
      prev.className = 'btn sm';
      prev.textContent = 'Prev';
      prev.disabled = page === 0;
      prev.onclick = function(){ if(page > 0){ page--; draw(); } };
      const label = document.createElement('span');
      label.textContent = (page+1) + ' / ' + totalPages;
      const next = document.createElement('button');
      next.className = 'btn sm';
      next.textContent = 'Next';
      next.disabled = page >= totalPages - 1;
      next.onclick = function(){ if(page < totalPages - 1){ page++; draw(); } };
      footer.appendChild(prev); footer.appendChild(label); footer.appendChild(next);
    }
  }
  canvas.onclick = function(ev) {
    const h = hit(ev);
    if(h) { if(opts.onInspect) opts.onInspect(h.card); else openCardDetail(h.card); }
  };
  let tooltip=null;
  function hideModifier(){
    if(!tooltip)return;
    tooltip.remove();
    tooltip=null;
  }
  function showModifier(h){
    if(tooltip)return;
    removeHoverPreview();
    const rect=canvas.getBoundingClientRect();
    const dpr=Math.max(1,Math.min(2,window.devicePixelRatio||1));
    const scale=dpr*rect.width/canvas.width;
    const cardRect={x:rect.left+h.x*scale,y:rect.top+h.y*scale,w:h.w*scale,h:h.h*scale};
    tooltip=document.createElement('canvas');
    tooltip.width=Math.ceil(innerWidth*dpr);
    tooltip.height=Math.ceil(innerHeight*dpr);
    tooltip.style.cssText='position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483646';
    const layer=tooltip.getContext('2d');
    layer.scale(dpr,dpr);
    window.FateMatchRendererAdapter.drawHandEffectTooltip(layer,{kind:'hand-card',rect:cardRect,cardRect,effects:h.effects});
    document.body.appendChild(tooltip);
    const current=tooltip;
    const observer=new MutationObserver(()=>{
      if(!current.isConnected){observer.disconnect();return;}
      if(!canvas.isConnected || !canvas.getClientRects().length || !document.querySelector('#modal.on'))hideModifier();
    });
    observer.observe(document.getElementById('modal'),{attributes:true,childList:true,subtree:true});
    observer.observe(document.body,{childList:true});
  }
  canvas.onmousemove = function(ev) {
    const h=hit(ev), icon=h?.iconRect, p=point(ev);
    canvas.style.cursor=h?'pointer':'default';
    if(icon && Math.hypot(p.x-icon.x-icon.w/2,p.y-icon.y-icon.h/2)<=icon.w/2+2){
      showModifier(h);
      return;
    }
    hideModifier();
    if(h){showHoverPreview(h.visual,ev);positionHoverPreview(ev);}
    else removeHoverPreview();
  };
  canvas.onmouseleave=function(){hideModifier();removeHoverPreview();canvas.style.cursor='default';};
  canvas.addEventListener('click',hideModifier,true);
  canvas.oncontextmenu = function(ev) {
    hideModifier();
    const h = hit(ev);
    if(!h) return;
    ev.preventDefault();
    ev.stopPropagation();
    removeHoverPreview();
    showCardInfoOverlay(h.card);
  };
  draw();
  const modalBox = document.querySelector('#modal .modal');
  if(modalBox) {
    modalBox.classList.add('visual-card-picker-modal');
    modalBox.style.maxWidth = '880px';
  }
}

function renderOppHand() {
  // Show opponent's hand — revealed cards face-up, others face-down
  const container = document.getElementById('opp-hand');
  if(!container) return;
  if(window.FateMatchRendererAdapter && typeof window.FateMatchRendererAdapter.ownsOpponentHand === 'function' && window.FateMatchRendererAdapter.ownsOpponentHand()){
    const oppP = getPerspectiveOpponentIndex();
    const oppHand = G.players[oppP].hand;
    applyOpponentHandDensity(container, Math.min(oppHand.length, OPPONENT_HAND_PANEL_CARD_LIMIT));
    if(container.firstChild) container.textContent = '';
    container.style.cursor = '';
    container.onclick = null;
    const lbl=document.getElementById('opp-hand-lbl');
    if(lbl) {
      lbl.textContent=G.players[oppP].name+"'s Hand";
      updateOpponentHandLabelDensity(lbl, oppHand.length);
    }
    if(typeof window.FateMatchRendererAdapter.scheduleRender === 'function') window.FateMatchRendererAdapter.scheduleRender('renderOppHand');
    else window.FateMatchRendererAdapter.renderFromGameState({opponentHand:true, source:'renderOppHand'});
    return;
  }
  const nextSig = getOppHandRenderSignature();
  if(nextSig === _lastOppHandRenderSignature && container.children.length) return;
  _lastOppHandRenderSignature = nextSig;
  const oppP = getPerspectiveOpponentIndex();
  const oppHand = G.players[oppP].hand;
  const visibleOppHand = oppHand.slice(0, OPPONENT_HAND_PANEL_CARD_LIMIT);
  applyOpponentHandDensity(container, visibleOppHand.length);
  const revealed = G._revealedCards || {};
  const landscapeRevealsHands = typeof isLandscapeActive === 'function' && isLandscapeActive('igb12');
  const hasRevealed = landscapeRevealsHands || oppHand.some(c => revealed[c.iid]);
  const existingByIid = new Map();
  Array.from(container.children).forEach(function(child){
    if(child && child.dataset && child.dataset.iid) existingByIid.set(child.dataset.iid, child);
  });
  const frag = document.createDocumentFragment();
  visibleOppHand.forEach((card,i)=>{
    const iidKey = String(card.iid);
    let el = existingByIid.get(iidKey);
    if(!el) el = document.createElement('div');
    el.dataset.iid = iidKey;
    if(landscapeRevealsHands || revealed[card.iid]) {
      // Show face-up with card art
      if(el.className !== 'opp-card-back opp-revealed') el.className='opp-card-back opp-revealed';
      const revealedStyle = 'width:var(--opp-hand-card-w,60px);height:var(--opp-hand-card-h,84px);border-radius:5px;flex-shrink:0;overflow:hidden;position:relative;border:1.5px solid rgba(255,180,50,.6);box-shadow:0 3px 10px rgba(0,0,0,.6),0 0 8px rgba(255,180,50,.25);cursor:pointer;transition:transform .15s;';
      if(el.style.cssText !== revealedStyle) el.style.cssText = revealedStyle;
      const oppImg = card.img ? getRuntimeCardImageSrc(card.img, 'detail') : '';
      const visualSig = [oppImg || '', card.name || ''].join('|');
      if(el.__fateOppHandVisualSig !== visualSig){
        el.__fateOppHandVisualSig = visualSig;
        el.innerHTML=(oppImg?'<img src="'+oppImg+'" style="width:100%;height:100%;object-fit:cover;object-position:center 25%;image-rendering:auto;" decoding="async" loading="eager" fetchpriority="high">':'<div style="display:flex;align-items:center;justify-content:center;height:100%;background:#0a0a0f;font-size:.6rem;color:var(--dim);">'+escapeHtml(card.name)+'</div>');
      }
      el.onclick=(ev)=>{ ev.stopPropagation(); openCardDetail(card); };
      el.title=card.name+' (revealed)';
    } else {
      if(el.className !== 'opp-card-back') el.className='opp-card-back';
      if(el.style.cssText) el.style.cssText = '';
      if(el.__fateOppHandVisualSig !== 'hidden'){
        el.__fateOppHandVisualSig = 'hidden';
        el.innerHTML = '';
      }
      el.onclick = null;
      el.removeAttribute('title');
    }
    frag.appendChild(el);
  });
  container.appendChild(frag);
  Array.from(container.children).forEach(function(child){
    if(!child.dataset || !visibleOppHand.some(function(card){ return String(card.iid) === child.dataset.iid; })) child.remove();
  });
  // Make entire opponent hand area clickable to view revealed cards
  if(hasRevealed) {
    container.style.cursor = 'pointer';
    container.onclick = () => { if(typeof showRevealedHandWindow==='function') showRevealedHandWindow(oppP); };
  } else {
    container.style.cursor = '';
    container.onclick = null;
  }
  // Update label
  const lbl=document.getElementById('opp-hand-lbl');
  if(lbl) {
    lbl.textContent=G.players[oppP].name+"'s Hand";
    updateOpponentHandLabelDensity(lbl, oppHand.length);
  }
}

function showRemainingDeckCards(player) {
  if(!isPerspectivePlayer(player) || G._isSpectator || G._onlineRole === 'spectator') return;
  const localView=G._phase7CurrentMultiplayer ? null : window.FateAuthorityV3SinglePlayer?.currentScreen?.()?.view;
  const seat=G.players?.[player];
  const cards=localView?.state?.players?.[player]?.remainingDeck
    || seat?.remainingDeck || (!G._phase7CurrentMultiplayer ? seat?.deck : null);
  if(!Array.isArray(cards)){ toast('Deck contents are not available yet.'); return; }
  const sorted=sortHowardDevDeckCards(cards.slice());
  showCanvasCardGalleryModal('Remaining Cards · '+sorted.length, sorted, {
    immediate:true, viewerPlayerIndex:player, fixedPageSize:true, hideCountText:true, showHandInfo:true,
    onInspect:card=>openCardDetailFromDeckPreview(card,()=>showRemainingDeckCards(player))
  });
  document.querySelector('#modal .modal')?.classList.add('remaining-deck-modal');
  const back=document.createElement('button');
  back.className='btn sm'; back.textContent='Back to Deck';
  back.onclick=()=>showDeckInfo(player);
  document.getElementById('modal-acts')?.prepend(back);
}
window.showRemainingDeckCards=showRemainingDeckCards;

// Deck summary and an unordered contents gallery for its owner.
function showDeckInfo(player) {
  if(typeof window.playFateSfxOnce === 'function') window.playFateSfxOnce('uiClick', 'pile-inspect', 500);
  else if(typeof playSfx === 'function') playSfx('uiClick');
  const perspectivePlayer = typeof getPerspectivePlayerIndex === 'function' ? getPerspectivePlayerIndex() : (G && typeof G.currentPlayer === 'number' ? G.currentPlayer : 0);
  const isDevDeckOwner = isPerspectivePlayer(player) || Number(player) === Number(perspectivePlayer) || (typeof G !== 'undefined' && G && typeof G.localPlayerIndex === 'number' && Number(player) === Number(G.localPlayerIndex));
  if(typeof isHowardDevMode === 'function' && isHowardDevMode() && isDevDeckOwner){
    showHowardDevDeckList(player);
    return;
  }
  const deck = G.players[player].deck;
  const hand = G.players[player].hand;
  const discard = G.players[player].discard;
  const isOwn = isPerspectivePlayer(player);
  const authorityDeckSets = isOwn && typeof window.fatePhase7DeckSetAvailability === 'function'
    ? window.fatePhase7DeckSetAvailability()
    : null;
  const title = (isOwn ? 'Your' : G.players[player].name+"'s") + ' Deck';
  let boardCount = 0;
  G.board.forEach(function(zone){ zone.forEach(function(row){ if(row) row.forEach(function(cell){ if(cell && cell.owner === player) boardCount++; }); }); });
  const polishCards = isOwn ? deck.filter(c=>c.id==='28' && !c._deckSetNegatedByReaction) : [];
  const canSetPolish = authorityDeckSets ? authorityDeckSets.polish : (isOwn && player===G.currentPlayer && polishCards.length>0 && G.phase==='main' && !G._polishUsedThisTurn && !(typeof isSupporterEffectSuppressed === 'function' && isSupporterEffectSuppressed(polishCards[0])));
  const canSetMaja = authorityDeckSets ? authorityDeckSets.maja : (isOwn && player===G.currentPlayer && deck.some(c=>c.id==='07' && !c._deckSetNegatedByReaction) && G.phase==='main');
  let polishHtml = '';
  if(canSetPolish){
    polishHtml = '<div class="di-action-panel"><div class="di-action-title">2nd Polish-Lithuanian Army</div><div class="di-action-desc">Once per turn, set directly from deck without consuming the Supporter set limit.</div><button class="btn sm pri" data-phase7-deck-set-card-id="28" onclick="' + (authorityDeckSets ? "fatePhase7BeginSetFromDeckCard('28')" : 'setPolishFromDeck()') + '">Set from Deck</button></div>';
  }
  let majaHtml = '';
  if(canSetMaja){
    majaHtml = '<div class="di-action-panel"><div class="di-action-title">Maja Kaminska</div><div class="di-action-desc">Set directly from deck at no cost.</div><button class="btn sm pri" data-phase7-deck-set-card-id="07" onclick="' + (authorityDeckSets ? "fatePhase7BeginSetFromDeckCard('07')" : 'setMajaFromDeck()') + '">Set from Deck</button></div>';
  }
  const totalCards = deck.length + hand.length + discard.length + boardCount;
  showModal(title,
    '<div class="di-window">'
    + '<div class="di-count-row">'
    +   '<div class="di-count-main"><span class="di-count-num">' + deck.length + '</span><span class="di-count-label">In Deck</span></div>'
    +   '<div class="di-count-stats">'
    +     '<div class="di-stat"><span>' + (isOwn ? hand.length : '?') + '</span>In Hand</div>'
    +     '<div class="di-stat"><span>' + boardCount + '</span>On Board</div>'
    +     '<div class="di-stat"><span>' + discard.length + '</span>Discarded</div>'
    +   '</div>'
    + '</div>'
    + '<div class="di-progress-wrap"><div class="di-progress-bar" style="width:' + Math.round((deck.length / Math.max(1,totalCards)) * 100) + '%"></div><div class="di-progress-label">' + deck.length + ' / ' + totalCards + ' Cards Remaining</div></div>'
    + polishHtml
    + majaHtml
    + (typeof window.buildSupportCompanyPanel === 'function' ? window.buildSupportCompanyPanel(player) : '')
    + '</div>',
    [...(isOwn && !G._isSpectator && G._onlineRole !== 'spectator'
      ? [{label:'Remaining Cards',pri:true,action:()=>showRemainingDeckCards(player)}] : []),
      {label:'Close',action:closeModal}], {immediate:true, silentOpen:true});
  const modalBox = document.querySelector('#modal .modal');
  if(modalBox) modalBox.classList.add('deck-info-modal');
}

function showHowardDevDeckList(player) {
  if(typeof isHowardDevMode !== 'function' || !isHowardDevMode()) return;
  if(!G || !G.players || !G.players[player]) return;
  const cards = (typeof CARDS !== 'undefined' && Array.isArray(CARDS))
    ? sortHowardDevDeckCards(CARDS.filter(function(card){
      if(!card || !card.id || card.devOnly === true) return false;
      if(typeof isRetiredCardForBuilder === 'function') return !isRetiredCardForBuilder(card);
      return card.retired !== true;
    }))
    : [];
  if(!cards.length){
    showModal('Howard Dev Deck List',
      '<div class="di-window"><p class="di-note">No cards are available.</p></div>',
      [{label:'Close', action:closeModal}], {immediate:true});
    return;
  }
  pickCardsVisual(cards, {
    title: 'Howard Dev Deck List',
    subtitle: 'Select any card in the game to add to your hand.',
    maxCount: cards.length,
    minCount: 0,
    confirmLabel: 'Add to Hand',
    viewerPlayerIndex: player,
    immediate: true
  }, function(chosen){
    if(!chosen || !chosen.length) return;
    let added = 0;
    chosen.forEach(function(card){
      if(!card) return;
      const moved = typeof createCardInstance === 'function'
        ? createCardInstance(card, player)
        : Object.assign({}, card, { owner:player, iid:'dev-' + Date.now() + '-' + Math.random().toString(36).slice(2) });
      if(typeof addCardToHand === 'function') {
        if(addCardToHand(player, moved, {arrivalKind:'dev-add'})) added++;
      } else {
        G.players[player].hand.push(moved);
        added++;
      }
    });
    if(added && typeof toast === 'function') toast('Added ' + added + ' card' + (added === 1 ? '' : 's') + ' to hand.');
    if(typeof renderGame === 'function') renderGame({ hand:true, piles:true, topbar:true });
  });
}
window.showHowardDevDeckList = showHowardDevDeckList;

function sortHowardDevDeckCards(cards) {
  if(typeof sortCardsByArtNumber === 'function') return sortCardsByArtNumber(cards);
  return [...cards].sort(function(a, b){
    const cardNumber = function(card){
      const id = String(card && card.id || '');
      const img = String(card && card.img || '');
      const brave = String(card && card.set || '') === 'brave_horizons' || /^bh\d+/i.test(id) || /(?:^|\/)bh\d+\./i.test(img);
      const match = img.match(/(\d+)/) || id.match(/(\d+)/);
      const n = match ? Number(match[1]) : 9999;
      return (brave ? 1000 : 0) + n;
    };
    const an = cardNumber(a);
    const bn = cardNumber(b);
    if(an !== bn) return an - bn;
    return String(a && a.name || '').localeCompare(String(b && b.name || ''));
  });
}

function beginLocalSetFromDeckCard(cardId, config) {
  const cp = G.currentPlayer;
  if(!isPerspectivePlayer(cp)){toast('You can only set from your deck on your turn.');return;}
  const deck = G.players[cp].deck;
  const matches = deck.filter(function(card){
    return String(card && card.id || '') === String(cardId || '') && !card._deckSetNegatedByReaction;
  });
  if(!matches.length){toast(config.emptyMessage);closeModal();return;}
  const commit = function(chosenCard){
    const idx = deck.findIndex(function(card){
      return card && chosenCard && String(card.iid || '') === String(chosenCard.iid || '');
    });
    if(idx < 0){ toast(config.emptyMessage); return; }
    const card = deck[idx];
    deck.splice(idx,1);
    if(typeof addCardToHand==='function') addCardToHand(cp, card, { announce:false });
    else G.players[cp].hand.push(card);
    closeModal();
    if(typeof config.onCommitted === 'function') config.onCommitted(cp, card);
    toast(config.readyMessage);
    // Finish all state/UI rendering before arming destinations. Otherwise an
    // asynchronous board paint can replace the cells that were just marked.
    renderBoardActionForPlayer(cp, {hand:true, piles:true});
    if(typeof beginImmediateFreePlacement==='function') {
      beginImmediateFreePlacement(cp, card, config.placementMessage, Object.assign({}, config.effectInfo, {
        destinationUi:'highlighted-board'
      }));
    }
  };
  if(typeof pickCardsVisual !== 'function') { commit(matches[0]); return; }
  pickCardsVisual(matches, {
    title:'Set an Eligible Card From Deck',
    subtitle:'Choose the card to set.',
    minCount:1,
    maxCount:1,
    confirmLabel:'Choose Destination',
    immediate:true,
    viewerPlayerIndex:cp
  }, function(chosen){
    if(chosen && chosen[0]) commit(chosen[0]);
  });
}

window.setPolishFromDeck = function() {
  if(G._polishUsedThisTurn){toast('The Army of Exiles can only be used once per turn.');return;}
  if(typeof isSupporterHardCapReached === 'function' && isSupporterHardCapReached(G.currentPlayer)){
    if(typeof showSupporterHardCapBanner === 'function') showSupporterHardCapBanner(G.currentPlayer);
    toast(G._fourPlayer && G.currentPlayer===0 ? 'Supporter set used: 1/1 this allied turn.' : 'Hard Supporter cap reached: 5/5 this turn.');
    return;
  }
  beginLocalSetFromDeckCard('28', {
    emptyMessage:'No Polish-Lithuanian Army in deck',
    placementMessage:'Place 2nd Polish-Lithuanian Army for free from your deck.',
    readyMessage:'2nd Polish-Lithuanian Army is ready to set immediately for free!',
    effectInfo:{
      key:'polish-lithuanian-deck-set',
      name:'2nd Polish-Lithuanian Army',
      ability:'The Army of Exiles',
      text:'Once per turn, set directly from your deck without counting towards the Supporter set limit.',
      freePlacementKind:'polishLithuanianDeckSet'
    },
    onCommitted:function(player){G._polishUsedThisTurn=true;if(!Array.isArray(G.polishArmyUses))G.polishArmyUses=[0,0];G.polishArmyUses[player]=(Number(G.polishArmyUses[player])||0)+1;}
  });
};

window.setMajaFromDeck = function() {
  beginLocalSetFromDeckCard('07', {
    emptyMessage:'No Maja Kaminska in deck',
    placementMessage:'Place Maja Kaminska for free from your deck.',
    readyMessage:'Maja Kaminska is ready to set immediately for free!',
    effectInfo:{
      key:'maja-deck-set',
      name:'Maja Kaminska',
      ability:'Oblique Order',
      text:'Set directly from your deck at no cost.',
      freePlacementKind:'majaDeckSet'
    }
  });
};

// Show discard pile as a grid of card images. Canvas pointer-up and the DOM
// click fallback can both report the same physical click. Rebuilding the
// shared modal twice makes it flash closed/open and destroys live selection.
let _lastDiscardPileInspectorOpen = {key:'', at:0};
function showDiscard(player) {
  const modal = document.getElementById('modal');
  const key = 'discard:' + String(player);
  const now = Date.now();
  if(modal?.classList?.contains('on') && modal.dataset.pileInspectorKey === key) return false;
  if(_lastDiscardPileInspectorOpen.key === key && now - _lastDiscardPileInspectorOpen.at < 450) return false;
  _lastDiscardPileInspectorOpen = {key, at:now};
  if(typeof window.playFateSfxOnce === 'function') window.playFateSfxOnce('uiClick', 'pile-inspect', 500);
  else if(typeof playSfx === 'function') playSfx('uiClick');
  const disc = G.players[player].discard;
  const isOwn = isPerspectivePlayer(player);
  const title = (isOwn ? 'Your' : G.players[player].name+"'s") + ' Discard Pile';
  if(disc.length===0){
    showModal(title,
      '<div style="text-align:center;padding:2rem;color:var(--dim);font-style:italic;">Discard pile is empty</div>',
      [{label:'Close',action:closeModal}], {immediate:true, silentOpen:true});
    if(modal) modal.dataset.pileInspectorKey = key;
    const emptyModalBox = document.querySelector('#modal .modal');
    if(emptyModalBox) emptyModalBox.classList.add('discard-empty-modal');
    return true;
  }
  showCanvasCardGalleryModal(title, disc, { viewerPlayerIndex:getPerspectivePlayerIndex(), immediate:true, silentOpen:true, hideCountText:true });
  if(modal) modal.dataset.pileInspectorKey = key;
  const galleryModalBox = document.querySelector('#modal .modal');
  if(galleryModalBox) {
    galleryModalBox.classList.add('discard-gallery-modal');
    const galleryFooter = galleryModalBox.querySelector('.canvas-card-gallery-footer');
    const modalActions = galleryModalBox.querySelector('#modal-acts');
    if(galleryFooter && galleryFooter.children.length && modalActions) {
      modalActions.insertBefore(galleryFooter, modalActions.firstChild);
    }
    const galleryBody = galleryModalBox.querySelector('#modal-body');
    const galleryCanvas = galleryModalBox.querySelector('.canvas-card-gallery-surface');
    const fitDiscardGalleryBody = function(){
      if(!galleryBody || !galleryCanvas || !galleryBody.isConnected) return;
      const canvasHeight = galleryCanvas.getBoundingClientRect().height;
      if(canvasHeight > 0) galleryBody.style.setProperty('height', Math.ceil(canvasHeight + 24) + 'px', 'important');
    };
    requestAnimationFrame(function(){ requestAnimationFrame(fitDiscardGalleryBody); });
    if(galleryBody && galleryCanvas && typeof ResizeObserver === 'function') {
      galleryBody.__discardGalleryResizeObserver?.disconnect?.();
      galleryBody.__discardGalleryResizeObserver = new ResizeObserver(fitDiscardGalleryBody);
      galleryBody.__discardGalleryResizeObserver.observe(galleryCanvas);
    }
  }
  return true;
}

window.showCardFromDiscard = function(player, idx) {
  const c = G.players[player].discard[idx];
  if(c) openCardDetail(c);
};

function renderZoneScoreMarkup(z, s0, s1, ctrl) {
  if(typeof isBh21ViewerConcealed === 'function' && isBh21ViewerConcealed(getPerspectivePlayerIndex())) {
    return `<span class="zone-score p1">?</span>
        <span class="zone-score-vs">vs</span>
        <span class="zone-score p2">?</span>
        <span class="zone-score-bar"><span class="zone-score-bar-p1" style="width:50%"></span><span class="zone-score-bar-p2" style="width:50%"></span></span>`;
  }
  const total = s0 + s1 || 1;
  const p1pct = Math.round((s0 / total) * 100);
  const p2pct = 100 - p1pct;
  return `<span class="zone-score p1">${s0}</span>
        <span class="zone-score-vs">vs</span>
        <span class="zone-score p2">${s1}</span>
        <span class="zone-score-bar"><span class="zone-score-bar-p1" style="width:${p1pct}%"></span><span class="zone-score-bar-p2" style="width:${p2pct}%"></span></span>`;
}

function showZoneFateDecrease(zoneIndex, playerIndex, amount, options) {
  const z = Number(zoneIndex);
  const player = Number(playerIndex);
  const loss = Math.max(0, Math.round(Math.abs(Number(amount) || 0)));
  if(!Number.isInteger(z) || z < 0 || z > 2 || (player !== 0 && player !== 1) || !loss) return false;
  const score = document.querySelector('#board .zone[data-zone="' + z + '"] .zone-score.' + (player === 0 ? 'p1' : 'p2'));
  const fallback = document.querySelector('#board .zone[data-zone="' + z + '"] .zone-score-card');
  const anchor = score || fallback;
  if(!anchor) return false;
  const rect = anchor.getBoundingClientRect();
  const burst = document.createElement('div');
  burst.className = 'zone-fate-loss-burst ' + (player === 0 ? 'p1' : 'p2');
  burst.textContent = '-' + loss;
  burst.style.left = (rect.left + rect.width / 2) + 'px';
  burst.style.top = (rect.top + rect.height / 2) + 'px';
  burst.setAttribute('aria-label', 'Zone ' + (z + 1) + ' Fate decreased by ' + loss);
  document.body.appendChild(burst);
  requestAnimationFrame(function(){ burst.classList.add('show'); });
  setTimeout(function(){ if(burst.parentNode) burst.parentNode.removeChild(burst); }, 1450);
  const opts = options || {};
  if(opts.sound !== false){
    if(typeof playFateSfxOnce === 'function') playFateSfxOnce('zoneFateReduce', opts.soundKey || ['zone-fate-loss', z, player, loss, Date.now()].join(':'), 500);
    else if(typeof playSfx === 'function') playSfx('zoneFateReduce');
  }
  return true;
}
if(typeof window !== 'undefined') window.showZoneFateDecrease = showZoneFateDecrease;

function getZoneScoreTooltip(z, s0, s1) {
  if(typeof isBh21ViewerConcealed === 'function' && isBh21ViewerConcealed(getPerspectivePlayerIndex())) {
    return 'Zone Fate values are concealed by The Vast Taklamakan.';
  }
  const base0 = typeof getBaseZoneScore === 'function' ? getCachedBaseZoneScore(z, 0) : s0;
  const base1 = typeof getBaseZoneScore === 'function' ? getCachedBaseZoneScore(z, 1) : s1;
  if(G?._moralePressure){
    const sourceName = function(status){
      const iid = String(status?.sourceIid || '');
      let card = null;
      (G.board?.flat?.(3) || []).some(function(item){
        if(item && String(item.iid || '') === iid){ card = item; return true; }
        return false;
      });
      if(card?.name) return card.name;
      const reason = String(status?.reason || 'Zone Fate effect');
      const labels = {
        MARIE_DETERRANCE:"Marie L'amboure — Deterrance",
        LI_HUA_STORM_OF_TEN_THOUSAND_BLADES:'Li-Hua — Storm of Ten Thousand Blades',
        LANDSCAPE_IGB2_RESOLUTION:'The Frontier of Innovation'
      };
      return labels[reason] || reason.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, function(char){ return char.toUpperCase(); });
    };
    const moraleReason = function(reason){
      if(reason === 'MORALE_DEPLETED') return 'Morale depleted';
      if(reason === 'MORALE_CRITICAL') return 'Morale at 25% or lower';
      if(reason === 'LOWER_MORALE') return 'Lower Morale than opponent';
      return 'Morale';
    };
    const playerLines = function(player, displayed, subtotal){
      let cardFate = 0;
      (G.board?.[z] || []).forEach(function(row){ (row || []).forEach(function(card){
        if(card && Number(card.owner) === player) cardFate += getCachedEffectiveFate(card, z);
      }); });
      const grouped = new Map();
      (Array.isArray(G._phase7Statuses) ? G._phase7Statuses : []).forEach(function(status){
        if(status?.type !== 'ZONE_FATE_MODIFIER') return;
        if(Number(status.zone) !== Number(z) || Number(status.playerIndex) !== player) return;
        if((status.requiresActiveSource === true || String(status.reason || '') === 'MARIE_DETERRANCE') && status.sourceIid != null){
          const source = typeof findBoardCardByIid === 'function' ? findBoardCardByIid(status.sourceIid) : null;
          if(!source || (typeof isCardEffectSuppressed === 'function' && isCardEffectSuppressed(source))) return;
        }
        const name = sourceName(status);
        grouped.set(name, Number(grouped.get(name) || 0) + (Number(status.value) || 0));
      });
      const name = String(G.players?.[player]?.name || ('Player ' + (player + 1)));
      const lines = [name, 'Card Fate: ' + cardFate];
      grouped.forEach(function(value, label){
        lines.push(label + ': ' + (value > 0 ? '+' : '') + value);
      });
      const penalty = typeof getMoraleZoneFatePenalty === 'function'
        ? getMoraleZoneFatePenalty(player)
        : {percent:0, reason:null};
      if(penalty.percent){
        const amount = Math.max(0, Number(subtotal) - Number(displayed));
        lines.push(moraleReason(penalty.reason) + ': -' + penalty.percent + '% (-' + amount + ' Fate)');
      }
      lines.push('Zone Fate: ' + displayed);
      return lines.join('\n');
    };
    return playerLines(0, s0, base0) + '\n\n' + playerLines(1, s1, base1);
  }
  const mult0 = typeof getPlayerZoneFateMultiplier === 'function' ? getPlayerZoneFateMultiplier(0) : 1;
  const mult1 = typeof getPlayerZoneFateMultiplier === 'function' ? getPlayerZoneFateMultiplier(1) : 1;
  const fmt = typeof formatFateMultiplier === 'function' ? formatFateMultiplier : function(n){ return (Number(n) || 1) + 'x'; };
  return 'Base Fate: P1 ' + base0 + ' / P2 ' + base1 + '\n' +
    'AI Fate Bonus: P1 ' + fmt(mult0) + ' / P2 ' + fmt(mult1) + '\n' +
    'Displayed Fate: P1 ' + s0 + ' / P2 ' + s1;
}

function isBoardInputBlockedByModal() {
  if(typeof document === 'undefined') return false;
  const modal = document.getElementById('modal');
  if(modal && modal.classList.contains('on')) return true;
  const overlays = document.querySelectorAll('.overlay.on, .card-info-overlay, [role="dialog"][aria-modal="true"], .modal[aria-modal="true"], .card-detail-modal.on, .card-info-modal.on');
  return Array.from(overlays).some(function(overlay){
    const style = window.getComputedStyle(overlay);
    // Fading backdrops still own input, including those whose children alone
    // enable pointer events.
    return style.display !== 'none' && style.visibility !== 'hidden' && overlay.getClientRects().length > 0;
  });
}

function installBoardClickDelegation(board) {
  if(!board || board.__fateBoardClickDelegated) return;
  board.__fateBoardClickDelegated = true;
  let pendingPointerCell = null;
  let lastHandledBoardClickAt = 0;
  ['pointerdown', 'pointerup', 'click', 'dblclick', 'contextmenu'].forEach(function(type){
    board.addEventListener(type, function(e){
      if(!isBoardInputBlockedByModal()) return;
      pendingPointerCell = null;
      e.preventDefault();
      e.stopImmediatePropagation();
    }, {capture:true, passive:false});
  });
  board.addEventListener('pointerdown', function(e){
    const cell = e.target && e.target.closest ? e.target.closest('.cell[data-z][data-r][data-c]') : null;
    if(cell && board.contains(cell)) {
      captureBoardViewportLock();
      if(e.button === 0) {
        pendingPointerCell = {
          z:Number(cell.dataset.z),
          r:Number(cell.dataset.r),
          c:Number(cell.dataset.c),
          x:e.clientX,
          y:e.clientY,
          at:performance.now(),
          startedOnCard: !!(e.target.closest && e.target.closest('.bc'))
        };
      } else {
        pendingPointerCell = null;
      }
    }
  }, {passive:true});
  board.addEventListener('pointerup', function(e){
    if(!pendingPointerCell || e.button !== 0) return;
    const pending = pendingPointerCell;
    pendingPointerCell = null;
    if(Math.abs(e.clientX - pending.x) > 10 || Math.abs(e.clientY - pending.y) > 10) return;
    setTimeout(function(){
      if(isBoardInputBlockedByModal()) return;
      if(performance.now() - lastHandledBoardClickAt < 80) return;
      if(window._lastBcClickAt && performance.now() - window._lastBcClickAt < 300) return;
      var boardCard = (typeof G!=='undefined'&&G&&G.board&&G.board[pending.z]&&G.board[pending.z][pending.r])?G.board[pending.z][pending.r][pending.c]:null;
      captureBoardViewportLock();
      const isCellActionMode = !!(G._consolidating || G.blockingCell || G._boardTargeting || G.placing || G._wolfCreekMoving || G._expMoving || G._berkeleyMoving || G._bh01Moving || G._landscapeMoving || G._busserMoving || G._busserMovingCard || G._markSelecting);
      if(G._isSpectator){
      if(boardCard) openCardDetail(boardCard, false, true);
      } else if(isCellActionMode) {
        clickCell(pending.z, pending.r, pending.c);
      } else if(boardCard && pending.startedOnCard) {
        activateBoardCard(boardCard, pending.z, pending.r, pending.c);
      }
      restoreBoardViewportLockSoon();
      lastHandledBoardClickAt = performance.now();
    }, 90);
  }, {passive:true});
  board.addEventListener('click', function(e){
    lastHandledBoardClickAt = performance.now();
    var cell = e.target && e.target.closest ? e.target.closest('.cell[data-z][data-r][data-c]') : null;
    if(!cell) return;
    var z = Number(cell.dataset.z), r = Number(cell.dataset.r), c = Number(cell.dataset.c);
    var orphaned = !board.contains(cell);
    if(orphaned){
      cell = board.querySelector('.cell[data-z="'+z+'"][data-r="'+r+'"][data-c="'+c+'"]');
      if(!cell) return;
    }
    var isCellTargetingMode = (typeof G !== 'undefined' && G && (G.blockingCell || G._boardTargeting || G._consolidating || G._wolfCreekMoving || G._expMoving || G._berkeleyMoving || G._bh01Moving || G._landscapeMoving || G._busserMoving || G._busserMovingCard || G._markSelecting));
    var clickedBc = e.target.closest && e.target.closest('.bc');
    if(!isCellTargetingMode && clickedBc && !orphaned) return;
    if(!isCellTargetingMode && clickedBc && orphaned){
      var boardCard = (typeof G!=='undefined'&&G&&G.board&&G.board[z]&&G.board[z][r])?G.board[z][r][c]:null;
      if(boardCard){
        captureBoardViewportLock();
        if(G._isSpectator) openCardDetail(boardCard, false, true);
        else activateBoardCard(boardCard,z,r,c);
        restoreBoardViewportLockSoon();
      }
      return;
    }
    captureBoardViewportLock();
    clickCell(z, r, c);
    restoreBoardViewportLockSoon();
  });
}

function patchChangedBoardCells(nextCellSigs, prevCellSigs) {
  if(!nextCellSigs || !prevCellSigs || nextCellSigs.size !== prevCellSigs.size) return false;
  const boardEl = document.getElementById('board');
  if(!boardEl) return false;
  let changed = 0;
  nextCellSigs.forEach(function(sig, key){
    if(prevCellSigs.get(key) !== sig) changed++;
  });
  if(changed === 0) return true;
  if(changed > 18) return false;
  if(window.fateCanvasBoardPauseDrawing) window.fateCanvasBoardPauseDrawing();
  nextCellSigs.forEach(function(sig, key){
    if(prevCellSigs.get(key) === sig) return;
    const parts = key.split(':').map(Number);
    const z = parts[0], r = parts[1], c = parts[2];
    const cellEl = boardEl.querySelector('.cell[data-z="'+z+'"][data-r="'+r+'"][data-c="'+c+'"]');
    if(!cellEl) return;
    const card = G.board?.[z]?.[r]?.[c] || null;
    const reuseMap = collectReusableBoardCards(cellEl);
    const nextCardEl = card ? createBoardCardEl(card, z, r, c, reuseMap) : null;
    Array.from(cellEl.querySelectorAll('.bc')).forEach(function(el){
      if(el !== nextCardEl) el.remove();
    });
    applyBoardCellStateClasses(cellEl, z, r, c, card);
    if(nextCardEl && nextCardEl.parentNode !== cellEl) cellEl.appendChild(nextCardEl);
  });
  if(window.fateCanvasBoardResumeDrawing) window.fateCanvasBoardResumeDrawing();
  return true;
}

function renderBoard() {
  const board = document.getElementById('board');
  if(!board || typeof G === 'undefined' || !G || !G.board) return;
  window.FuaGarden?.observe();
  const expandedContestedRow = window.FATE_ZONE_CONTROL_REWORK_ENABLED !== false
    && window.FATE_EXPANDED_CONTESTED_ROW_ENABLED !== false
    && G.board.some(function(zone){ return Array.isArray(zone?.[1]) && zone[1].length > 3; });
  const zoneLayout444 = expandedContestedRow
    && window.FATE_ZONE_444_LAYOUT_ENABLED !== false
    && G.board.some(function(zone){
      return [0,1,2].every(function(row){ return Array.isArray(zone?.[row]) && zone[row].length === 4; });
    });
  board.classList.toggle('expanded-contested-row', expandedContestedRow);
  board.classList.toggle('zone-layout-444', zoneLayout444);
  const gameScreen = document.getElementById('s-game');
  if(gameScreen) gameScreen.classList.toggle(
    'wide-zone-layout-444',
    zoneLayout444 && window.FATE_WIDE_444_BOARD_LAYOUT_ENABLED !== false
  );
  const v3LocalScreen = window.FateAuthorityV3SinglePlayer?.currentScreen?.();
  if(v3LocalScreen){
    v3LocalScreen.render(window.FateAuthorityV3SinglePlayer.view());
    return;
  }
  if(rendererV2OwnsBoardScene()){
    removeRenderV2LegacyLiveVisuals();
    if(typeof window.FateMatchRendererAdapter.scheduleRender === 'function') window.FateMatchRendererAdapter.scheduleRender('renderBoard');
    else window.FateMatchRendererAdapter.renderFromGameState({board:true, source:'renderBoard'});
    return;
  }
  document.documentElement.classList.remove('fate-canvas-board-ready');
  if(document.body) document.body.classList.remove('fate-canvas-board-ready');
  if(window.fateCanvasBoardPauseDrawing) window.fateCanvasBoardPauseDrawing();
  const useCanvasBoardNow = typeof shouldUseCanvasBoardVisuals === 'function' && shouldUseCanvasBoardVisuals();
  document.documentElement.classList.toggle('fate-canvas-board-mode', !!useCanvasBoardNow);
  window.FATE_USE_CANVAS_BOARD = !!useCanvasBoardNow;
  if(!useCanvasBoardNow) {
    const canvas = document.getElementById('fate-board-canvas');
    if(canvas) canvas.style.display = 'none';
  }
  installBoardClickDelegation(board);
  const zoneRowScrollSnap = captureZoneRowScrollSnapshots(board);
  const reusableBoardCards = collectReusableBoardCards(board);
  const frag = document.createDocumentFragment();
  const viewerP = typeof getPerspectivePlayerIndex === 'function' ? getPerspectivePlayerIndex() : 0;
  const carolynBlockedCells = new Set();
  const zoeBlockedCells = new Set();
  const blackRoseBombCells = new Set();
  (G.blockedCells || []).forEach(function(b){
    if(!b) return;
    const key = b.z + ':' + b.r + ':' + b.c;
    if(b.type === 'carolyn') carolynBlockedCells.add(key);
    if(b.type === 'zoe') zoeBlockedCells.add(key);
    if(b.type === 'blackRoseBomb' && Number(b.owner)===Number(viewerP)) blackRoseBombCells.add(key);
  });
  for(let z=0;z<3;z++){
    const s0=getCachedZoneScore(z,0), s1=getCachedZoneScore(z,1);
    const ctrl=s0>s1?0:s1>s0?1:-1;
    const visibleCtrl=shouldConcealBh21InformationForViewer()? -1 : ctrl;
    const scoreTip = escapeHtml(getZoneScoreTooltip(z, s0, s1));
    const zoneEl=document.createElement('div');
    zoneEl.className='zone'+(visibleCtrl===0?' zone-p1':visibleCtrl===1?' zone-p2':' zone-tied');
    zoneEl.dataset.zone=z;
    zoneEl.innerHTML=`<div class="zone-banner-over" aria-hidden="true">
      <span class="zone-hdr-ornament">◆</span><span class="zone-title">Zone ${z+1}</span><span class="zone-hdr-ornament">◆</span>
    </div>
    <div class="zone-hdr">
      <span class="zone-hdr-main"><span class="zone-hdr-ornament">◆</span><span class="zone-title">Zone ${z+1}</span><span class="zone-hdr-ornament">◆</span></span>
      <span class="zone-score-card${visibleCtrl>=0?' ctrl':''}" data-zone="${z}" aria-label="${scoreTip}" data-tooltip="${scoreTip}">
        ${renderZoneScoreMarkup(z,s0,s1,visibleCtrl)}
      </span>
    </div>`;
    const extraRowCount = (G.extraRows && G.extraRows[z]) || 0;
    const showMarkChoiceRow = !!(G._markSelecting && (typeof G._markSelecting.zone !== 'number' || G._markSelecting.zone === z));
    const markChoiceRow = showMarkChoiceRow
      ? (Number.isInteger(G._markSelecting.row) ? G._markSelecting.row : (typeof getMarkSafeSquareChoiceRow === 'function' ? getMarkSafeSquareChoiceRow(z, G._markSelecting.player) : 3 + extraRowCount))
      : -1;
    const rowsEl=document.createElement('div');
    rowsEl.className='zone-rows' + ((extraRowCount > 0 || showMarkChoiceRow) ? ' has-extra-rows' : '');
    installZoneRowScrollGuard(rowsEl, z);
    const baseRowClasses=['p2safe','contested','p1safe'];
    const totalRows = Math.max(3 + extraRowCount, showMarkChoiceRow && markChoiceRow >= 3 ? markChoiceRow + 1 : 0);
    const displayRows = viewerP === 1 ? [2,1,0] : [0,1,2];
    for(let r=3;r<totalRows;r++){
      const isMarkChoiceRow = !!(showMarkChoiceRow && r === markChoiceRow);
      const extraRowOwner = isMarkChoiceRow
        ? G._markSelecting.player
        : (typeof getExtraSafeRowOwner === 'function' ? getExtraSafeRowOwner(z, r) : 0);
      if(extraRowOwner === viewerP) displayRows.push(r);
      else displayRows.unshift(r);
    }
    for(const r of displayRows){
      const rowEl=document.createElement('div');
      let rowLabel, rowClass;
      if(r<3){
        const rowOwner = r===0 ? 1 : (r===2 ? 0 : -1);
        rowLabel = rowOwner < 0 ? 'Contested' : (rowOwner === viewerP ? 'Your Side' : 'Opponent');
        rowClass = rowOwner < 0 ? 'contested' : (rowOwner === viewerP ? 'p1safe' : 'p2safe');
      }
      else {
        const fullExtraRow = typeof isFullExtraSafeRow === 'function' && isFullExtraSafeRow(z, r);
        const isMarkChoiceRow = !!(showMarkChoiceRow && r === markChoiceRow);
        const extraRowOwner = isMarkChoiceRow
          ? G._markSelecting.player
          : (typeof getExtraSafeRowOwner === 'function' ? getExtraSafeRowOwner(z, r) : viewerP);
        rowLabel=(extraRowOwner===viewerP?'Your':'Opponent')+(fullExtraRow?' Extra Safe':' Safe Square');
        rowClass=extraRowOwner===viewerP?'p1safe':'p2safe';
      }
      rowEl.className='brow '+rowClass;
      rowEl.innerHTML='<div class="rl">'+rowLabel+'</div>';
      const cells=document.createElement('div');
      cells.className='rcells';
      const boardRow = G.board[z][r] || Array(3).fill(null);
      const extraRow = r<3 ? (G.extraCells?.[z]?.[r] || null) : null;
      const extraCols = extraRow?(r===2?extraRow.p1:(r===0?extraRow.p2:0)):0;
      const totalCols = Math.max(boardRow.length, 3+extraCols, r >= 3 ? 4 : 0);
      for(let c=0;c<totalCols;c++){
        const cellEl=document.createElement('div');
        const blockKey = z + ':' + r + ':' + c;
        const carolynBlocked = carolynBlockedCells.has(blockKey);
        const zoeBlocked = zoeBlockedCells.has(blockKey);
        const blackRoseBomb = blackRoseBombCells.has(blockKey);
        const card=boardRow[c];
        cellEl.className='cell '+(card ? 'has-card' : 'cell-empty')+(carolynBlocked?' blocked':'')+(zoeBlocked?' no-consolidate':'');
        if(blackRoseBomb){
          cellEl.classList.add('black-rose-bomb-square');
          const mark=document.createElement('div');mark.className='black-rose-bomb-overlay';
          mark.title='The Black Rose — hidden bomb';
          const icon=document.createElement('span');icon.className='black-rose-bomb-icon';icon.innerHTML=getStatusEffectIcon('black_rose_bomb');
          mark.appendChild(icon);cellEl.appendChild(mark);
        }
        cellEl.classList.toggle('henry-suppressed-empty', !card && typeof isActiveHenrySuppressionSquare === 'function' && isActiveHenrySuppressionSquare(z, r, c, G));
        if(c>=3 && r!==1) cellEl.classList.add('extra-safe');
        const fullExtraRow = typeof isFullExtraSafeRow === 'function' && isFullExtraSafeRow(z, r);
        if(r>=3 && !fullExtraRow){
          if(typeof isMarkSafeSquare === 'function' && isMarkSafeSquare(z,r,c)) cellEl.classList.add('mark-safe-square');
          else if(G._markSelecting && G._markSelecting.player === G.currentPlayer && (typeof G._markSelecting.zone !== 'number' || G._markSelecting.zone === z) && (Number.isInteger(G._markSelecting.row) ? r === G._markSelecting.row : (typeof getMarkSafeSquareChoiceRow !== 'function' || r === getMarkSafeSquareChoiceRow(z, G.currentPlayer)))) cellEl.classList.add('mark-safe-choice');
          else cellEl.classList.add('mark-safe-inactive');
        }
        cellEl.dataset.z=z;cellEl.dataset.r=r;cellEl.dataset.c=c;
        if(card){ cellEl.appendChild(createBoardCardEl(card,z,r,c,reusableBoardCards)); }
        else { /* cell labels removed */ }
        cells.appendChild(cellEl);
      }
      rowEl.appendChild(cells);
      rowsEl.appendChild(rowEl);
    }
    zoneEl.appendChild(rowsEl);
    ['tl','tr','bl','br'].forEach(function(pos){
      const corner = document.createElement('span');
      corner.className = 'zone-edge-corner '+pos;
      zoneEl.appendChild(corner);
    });
    frag.appendChild(zoneEl);
  }
  const existingCanvas = document.getElementById('fate-board-canvas');
  if(existingCanvas && existingCanvas.parentNode === board){
    Array.from(board.children).forEach(function(child){
      if(child !== existingCanvas) child.remove();
    });
    board.insertBefore(frag, existingCanvas);
  } else {
    replaceElementChildren(board, frag);
  }
  restoreZoneRowScrollSnapshots(board, zoneRowScrollSnap);
  syncFloatingZoneBanners();
  if(useCanvasBoardNow && window.fateRenderBoardCanvas) window.fateRenderBoardCanvas();
}

function syncFloatingZoneBanners(){
  const center = document.querySelector('#s-game .game-center');
  const board = document.getElementById('board');
  if(!center || !board) return;
  let layer = document.getElementById('zone-floating-banners');
  if(!layer){
    layer = document.createElement('div');
    layer.id = 'zone-floating-banners';
    layer.className = 'zone-floating-banners';
    center.appendChild(layer);
  }
  if(window.__fateFloatingZoneBannerRaf) cancelAnimationFrame(window.__fateFloatingZoneBannerRaf);
  window.__fateFloatingZoneBannerRaf = requestAnimationFrame(function(){
    window.__fateFloatingZoneBannerRaf = 0;
    if(!document.body.contains(layer)) return;
    const centerRect = center.getBoundingClientRect();
    const zones = Array.from(board.querySelectorAll('.zone'));
    zones.forEach(function(zoneEl, idx){
      const zoneRect = zoneEl.getBoundingClientRect();
      if(!zoneRect.width || !zoneRect.height) return;
      let banner = layer.children[idx];
      if(!banner){
        banner = document.createElement('div');
        banner.className = 'zone-floating-banner';
        banner.textContent = 'Zone ' + (idx + 1);
        layer.appendChild(banner);
      }
      banner.style.left = (zoneRect.left - centerRect.left + zoneRect.width / 2) + 'px';
      banner.style.top = (zoneRect.top - centerRect.top - 18) + 'px';
    });
    while(layer.children.length > zones.length) layer.removeChild(layer.lastElementChild);
  });
}

if(!window.__fateFloatingZoneBannerResize){
  window.__fateFloatingZoneBannerResize = true;
  window.addEventListener('resize', function(){
    if(document.getElementById('zone-floating-banners')) syncFloatingZoneBanners();
  }, {passive:true});
}

function getBoardCardPosition(card) {
  let found = null;
  if(!card) return found;
  forEachBoardCard((cell, z, r, c)=>{
    if(!found && cell && cell.iid===card.iid) found = {z, r, c};
  });
  return found;
}

function getBh21ViewerConcealmentState(viewerIndex) {
  const viewer = Number.isInteger(Number(viewerIndex)) ? Number(viewerIndex) : Number(getPerspectivePlayerIndex());
  const turn = Number(G && G.turn || 0);
  const canonical = (Array.isArray(G && G._phase7Statuses) ? G._phase7Statuses : []).find(function(status){
    return status && status.type === 'TIMED_PLAYER_STATUS' && status.statusType === 'BH21_FATE_MORALE_CONCEALMENT'
      && Number(status.playerIndex) === viewer && Number(status.activeFromTurn) <= turn && Number(status.remainingTargetTurns) > 0;
  });
  if(canonical) return canonical;
  const legacy = G && G._bh21Concealment;
  return legacy && Number(legacy.targetPlayer) === viewer && Number(legacy.activeFromTurn) <= turn
    && Number(legacy.remainingTargetTurns) > 0 ? legacy : null;
}
function isBh21ViewerConcealed(viewerIndex) { return !!getBh21ViewerConcealmentState(viewerIndex); }
function getBh21ConcealedNumericLabel(value, viewerIndex) {
  const digits = String(Math.max(0, Math.trunc(Math.abs(Number(value) || 0)))).length;
  return isBh21ViewerConcealed(viewerIndex) ? '?'.repeat(Math.max(1, digits)) : String(value);
}
if(typeof window !== 'undefined') { window.getBh21ViewerConcealmentState=getBh21ViewerConcealmentState; window.isBh21ViewerConcealed=isBh21ViewerConcealed; window.getBh21ConcealedNumericLabel=getBh21ConcealedNumericLabel; }

function getCardVisualData(card, viewerP = getPerspectivePlayerIndex(), options = {}) {
  if(!card) return null;
  const boardPos = options.boardPos || getBoardCardPosition(card);
  const covertHidden = !!(boardPos && Number(card.owner) !== Number(viewerP) && window.FateSaboteurClouds?.veilKey(G,viewerP));
  const hiddenOnBoard = covertHidden || !!(boardPos && isFaceDownCard(card) && (options.forceBoardHidden || card.owner !== viewerP));
  if(!hiddenOnBoard){
    // Authoritative/public card instances may omit presentation-only fields.
    // Always recover art from the live canonical definition before allowing the
    // canvas renderer to fall back to a one-letter affiliation placeholder.
    let canonicalDefinition = null;
    if(typeof CARDS !== 'undefined' && Array.isArray(CARDS)) {
      canonicalDefinition = CARDS.find(function(candidate){
        return candidate && String(candidate.id || '') === String(card.id || '');
      }) || null;
    }
    const resolvedCardImg = String(card.img || canonicalDefinition?.img || '');
    const reworkActive = typeof pressureCardReworkTimingActive === 'function'
      ? pressureCardReworkTimingActive()
      : (window.FATE_PRESSURE_CARD_REWORKS_ENABLED === true || G?.gameSettings?.pressureCardReworks === true || G?._freePlayGameSettings?.pressureCardReworks === true);
    const runtimeRework = reworkActive && window.FATE_PRESSURE_CARD_REWORKS
      ? window.FATE_PRESSURE_CARD_REWORKS[String(card.id || '')]
      : null;
    const displayedCost = runtimeRework ? runtimeRework.cost : (typeof getDisplayedCardCost === 'function' ? getDisplayedCardCost(card) : card.cost);
    const handCost = displayedCost;
    const immutable = typeof isCardEffectImmutable === 'function' && isCardEffectImmutable(card);
    const handBonusFate = card._wciBonus && !immutable ? 2 : 0;
    const liveFate = (immutable && !boardPos ? (Number(card.fate) || 0) : getLiveCardFate(card)) + (!boardPos ? handBonusFate : 0);
    const taylorHasCopiedEffect = String(card.id || '') === 'bh05' && !!card._bh05CopiedCardId;
    const copiedCanonicalDefinition = taylorHasCopiedEffect && typeof CARDS !== 'undefined' && Array.isArray(CARDS)
      ? CARDS.find(function(candidate){
          return candidate && String(candidate.id || '') === String(card._bh05CopiedCardId || '');
        }) || null
      : null;
    const exactPrintedEffect = String(runtimeRework?.effect || canonicalDefinition?.effect || card.effect || '');
    const exactCopiedEffect = String(copiedCanonicalDefinition?.effect || card._bh05CopiedPrintedEffect || card.effect || '');
    let displayedType = runtimeRework?.type || (typeof getCardEffectType === 'function' ? getCardEffectType(card) : card.type);
    if(typeof isCardCharacterForRules === 'function' && card.type === 'Supporter' && isCardCharacterForRules(card, card.owner)) displayedType = 'Character';
    if(displayedType === 'Improvisor') displayedType = 'Improviser';
    return {
      card,
      isHidden: false,
      name: String(card.id || '') === 'whisper17' ? 'Shizuku' : card.name,
      ability: taylorHasCopiedEffect ? String(card._bh05CopiedAbility || card.ability || '') : card.ability,
      effect: taylorHasCopiedEffect ? exactCopiedEffect : exactPrintedEffect,
      // Chloe's declaration is a real effect-facing classification and must be
      // visible in every information window. Structural placement remains tied
      // to the printed type elsewhere (supporter limit vs consolidation).
      type:displayedType,
      aff: card.aff,
      rarity: card.rarity || 'circle',
      fate: runtimeRework ? runtimeRework.fate : (typeof getPrintedFateLabel === 'function' ? getPrintedFateLabel(card) : (card.xFate ? 'X' : card.fate)),
      currentFate: liveFate,
      displayFate: boardPos && isBh21ViewerConcealed(viewerP)
        ? '<img class="bh21-concealed-fate-icon" src="assets/ui/bh21-concealed-fate.svg" alt="Fate concealed">'
        : (typeof getSequentialFateDisplayValue === 'function' && getSequentialFateDisplayValue(card) != null
        ? getSequentialFateDisplayValue(card)
        : (boardPos ? getCachedEffectiveFate(card, boardPos.z) : (card.xFate ? 'X' : liveFate))),
      img: getRuntimeCardImageSrc(resolvedCardImg, 'detail'),
      runtimeImg: getRuntimeCardImageSrc(resolvedCardImg, boardPos ? 'board' : 'hand'),
      cost: handCost,
      xCost: card.xCost
    };
  }
  return {
    card,
    isHidden: true,
    name: '?',
    ability: '?',
    effect: '?',
    type: '?',
    aff: '?',
    rarity: '?',
    fate: '?',
    currentFate: 0,
    displayFate: '?',
    img: 'back.png',
    runtimeImg: 'back.png',
    cost: 0,
    xCost: false
  };
}


function getAffIconImageSrc(aff) {
  return (typeof AFF_ICON_IMG !== 'undefined' && AFF_ICON_IMG && AFF_ICON_IMG[aff]) ? AFF_ICON_IMG[aff] : '';
}

function getAnnePlanningStatusEffects(game,viewer) {
  const effects=[];
  (game.board || []).flat(2).forEach(function(card){
    if(!card || String(card.id) !== '107' || coerceStatusOwner(card.controller ?? card.owner,-1) !== viewer) return;
    const labels={DRAW:'Draw',SEARCH:'Search',FATE:'Fate Increase/Decrease',MOVEMENT:'Movement',STATUS:'Status Effect Activation',MORALE:'Morale Increase/Decrease'};
    (card.counters?.anneDeclarations || card._anneDeclarations || []).forEach(function(declaration,index){
      if(Number(declaration.turn) < Number(game.turn)) return;
      const label=labels[declaration.action];if(!label) return;
      const definition=CARDS.find(entry=>String(entry.id)==='107');
      effects.push({icon:getStatusEffectIcon('private_anne_planning'),label:'Planning: '+label,
        cardName:definition?.name || 'Anne Stone (Revolutionary)',cardAbility:'Strategy of a Revolution',
        cardEffect:'If the opponent performs '+label+' through an effect on their next turn, Anne gains 8 Fate once.',
        owner:viewer,sourceIid:card.iid,extraClass:'effect-pill-private-special effect-pill-anne-planning effect-pill-anne-plan-'+declaration.action.toLowerCase(),
        statusInstanceKey:'anne-planning:'+String(card.iid || '')+':'+index});
    });
  });
  return effects;
}

function getStatusEffectIcon(kind) {
  const icons = {
    time_stop: '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 5h16M8 27h16M10 5c0 8 4 8 6 11-2 3-6 3-6 11M22 5c0 8-4 8-6 11 2 3 6 3 6 11M4 12v8m24-8v8"/><path fill="currentColor" stroke="none" d="M12 9h8l-4 5zM11 25l5-5 5 5z"/></svg>',
    covert_moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6.25 6.25 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/></svg>',
    merchant_bargain: '<svg class="merchant-bargain-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 15h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 17"/><path d="m7 21 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9"/><path d="m2 16 6 6"/><circle cx="16" cy="9" r="2.9"/><circle cx="6" cy="5" r="3"/></svg>',
    concealed_cards: '<svg viewBox="0 -2.25 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12.83 2.18 8.18 4.5a.93.93 0 0 1 0 1.64l-8.18 4.5a1.75 1.75 0 0 1-1.66 0l-8.18-4.5a.93.93 0 0 1 0-1.64l8.18-4.5a1.75 1.75 0 0 1 1.66 0Z"/><path d="m2 12 9.17 5.04a1.75 1.75 0 0 0 1.66 0L22 12"/></svg>',
    revolutionary_spirit: '<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"><path d="M25 39H40L36 56H29Z M24 34C9 22 28 17 28 5C43 12 53 25 40 34 M30 31C23 24 35 21 34 15C43 24 40 29 36 32"/></g></svg>',
    private_anne_planning: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 52V15h31M48 31v21H12M18 20h13m-13 9h8" stroke-width="3.5"/><path d="M24 47l4-13 19-21 8 8-20 21zM29 34l7 7M44 17l8 8" stroke-width="4"/><path d="M21 53h23" stroke-width="3" opacity=".5"/></g></svg>`,
    private_black_rose: `<svg class="private-black-rose-icon" viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="30" cy="39" r="16.5" stroke-width="4"/><path d="M27 22v-6h8v7M31 16c0-7 11-5 13-11" stroke-width="4"/><path d="M46 7l5-3M48 13l6 1M40 5l-1-4" stroke-width="3"/><path d="M19 36c1-5 4-8 8-10" stroke-width="3" opacity=".45"/></g></svg>`,
    private_rivera_converge: `<svg class="private-rivera-converge-icon" viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 17h13c7 0 11 5 11 12M56 17H43c-7 0-11 5-11 12"/><path d="M8 17l7-7M8 17l7 7M56 17l-7-7M56 17l-7 7" stroke-width="4"/><path d="M32 27l14 14-14 16-14-16z"/></g></svg>`,
    private_jorge_mobilized: `<svg class="private-jorge-mobilized-icon" viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="18" r="7"/><circle cx="13" cy="27" r="5"/><circle cx="51" cy="27" r="5"/><path d="M20 50v-3c0-11 5-17 12-17s12 6 12 17v3"/><path d="M5 49v-2c0-8 3-13 8-13 4 0 7 3 8 9M59 49v-2c0-8-3-13-8-13-4 0-7 3-8 9"/></g></svg>`,
    jorge_pineapple: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="32" cy="39" rx="15" ry="20"/><path d="M30 21L18 12l11 4-2-11 6 10 6-10-2 11 10-4-12 9"/><path d="M20 27l24 26M18 37l22 20M29 20l18 21M44 27L20 53M47 37L26 57M35 20L17 40" stroke-width="2.3" opacity=".72"/></g></svg>`,
    black_rose_bomb: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><circle cx="29" cy="39" r="18"/><path d="M26 21v-6h8v7M30 15c0-8 13-3 13-10"/><path d="M46 7l5-2M48 13l5 2M39 5l-2-3" stroke-width="3"/><path d="M18 36c0-5 4-9 8-10" stroke-width="3" opacity=".45"/></g></svg>`,
    buff: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M32 10v44M10 32h44" stroke-width="5"/><path d="M20 20l24 24M44 20L20 44" stroke-width="3" opacity=".35"/></g></svg>`,
    debuff: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M14 32h36" stroke-width="6"/><path d="M44 18l8 14-8 14" stroke-width="4"/></g></svg>`,
    suppression: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18h36M14 46h36" stroke-width="4"/><path d="M20 26h24v12H20z" stroke-width="3.4"/><path d="M25 32h14" stroke-width="4.8"/></g></svg>`,
    protection: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 8l18 8v14c0 12-7.2 20.4-18 26-10.8-5.6-18-14-18-26V16l18-8z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><path d="M24 32l5 5 11-12" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    movement: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 32h36"/><path d="M34 18l14 14-14 14"/><circle cx="14" cy="32" r="6"/></g></svg>`,
    movement_debuff: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 32h28" opacity=".45"/><path d="M56 14L14 56"/><circle cx="18" cy="32" r="6"/><path d="M34 18l14 14-14 14" opacity=".45"/></g></svg>`,
    zone_lock: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"><rect x="12" y="18" width="40" height="34" rx="5"/><path d="M22 18v-4a10 10 0 0 1 20 0v4"/><circle cx="32" cy="35" r="4"/><path d="M32 39v7" stroke-linecap="round"/></g></svg>`,
    cell_lock: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="18" y="30" width="28" height="20" rx="4" stroke-width="4"/><path d="M24 30v-7a8 8 0 0 1 16 0v7" stroke-width="4"/><path d="M24 18h16" stroke-width="2.6" opacity=".45"/></g></svg>`,
    consolidation_block: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M18 18h28v28H18z" stroke-width="3.5"/><path d="M14 50L50 14" stroke-width="5"/><path d="M32 12v9M32 43v9M12 32h9M43 32h9" stroke-width="3" opacity=".55"/></g></svg>`,
    artillery_lock: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M10 43h28l13-13" stroke-width="4"/><path d="M21 43l-5 9M34 43l5 9" stroke-width="3"/><circle cx="47" cy="27" r="6" stroke-width="3.5"/><path d="M16 33h15" stroke-width="4"/></g></svg>`,
    scout: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><circle cx="28" cy="28" r="12"/><path d="M37 37l13 13"/><path d="M28 22v12M22 28h12" opacity=".7"/></g></svg>`,
    unlimited: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M9 37c4-9 10-13 16-13 8 0 10 8 16 8 4 0 8-2 14-9" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M9 27c4 9 10 13 16 13 8 0 10-8 16-8 4 0 8 2 14 9" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    ready: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="32" r="20"/><path d="M32 20v14l9 6"/><path d="M48 16l4-4"/></g></svg>`,
    affiliation_buff: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="32" r="18"/><path d="M32 18v28M18 32h28"/><path d="M20 20l8 8M44 20l-8 8" opacity=".35"/></g></svg>`,
    music: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M38 12v32" stroke-width="4"/><path d="M38 12l14 5v10l-14-5" stroke-width="4"/><ellipse cx="25" cy="46" rx="11" ry="7" stroke-width="4"/></g></svg>`,
    mail: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"><rect x="10" y="18" width="44" height="30" rx="4"/><path d="M12 21l20 16 20-16"/><path d="M12 46l15-14M52 46L37 32" stroke-linecap="round"/></g></svg>`,
    house: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 31L32 13l22 18"/><path d="M17 29v24h30V29"/><path d="M27 53V38h10v15"/><path d="M24 26h16" opacity=".45"/></g></svg>`,
    semper: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 18h40M12 46h40" stroke-width="4"/><path d="M22 26h20v12H22z" stroke-width="3.4"/><path d="M28 32h8" stroke-width="5"/><path d="M20 12l24 40" stroke-width="2.5" opacity=".38"/></g></svg>`,
    carolyn_lock: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><rect x="16" y="16" width="32" height="32" rx="4" stroke-width="3.5"/><path d="M24 24h16v16H24z" stroke-width="3"/><path d="M20 32h24M32 20v24" stroke-width="2.6" opacity=".45"/></g></svg>`,
    zoe_block: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 25V14h11M52 25V14H41M12 39v11h11M52 39v11H41" stroke-width="4"/><path d="M17 32c5-7 10-10 15-10s10 3 15 10c-5 7-10 10-15 10s-10-3-15-10z" stroke-width="3.5"/><circle cx="32" cy="32" r="4" stroke-width="3"/></g></svg>`,
    zoe_overlay: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M22 29V24h7M42 29V24h-7M22 35v5h7M42 35v5h-7" stroke-width="4"/><path d="M17 32c5-7 10-10 15-10s10 3 15 10c-5 7-10 10-15 10s-10-3-15-10z" stroke-width="3.5"/><circle cx="32" cy="32" r="4" stroke-width="3"/></g></svg>`,
    oktai_conceal: `<svg viewBox="0 0 64 64" aria-hidden="true"><g transform="translate(0 -3.5)" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M8 43c8-10 16-10 24 0s16 10 24 0M8 51c8-8 16-8 24 0s16 8 24 0" stroke-width="3.5"/><path d="M14 28c6-7 12-10 18-10s12 3 18 10c-6 7-12 10-18 10s-12-3-18-10z" stroke-width="3.5"/><circle cx="32" cy="28" r="4" stroke-width="3"/></g></svg>`,
    heal: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M25 10h14v15h15v14H39v15H25V39H10V25h15z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>`,
    heal_outline: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M25 10h14v15h15v14H39v15H25V39H10V25h15z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/></svg>`,
    wci_bonus: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="32" r="14" stroke-width="4"/><circle cx="32" cy="32" r="5" stroke-width="3.5"/><path d="M32 8v10M32 46v10M8 32h10M46 32h10M15 15l7 7M42 42l7 7M49 15l-7 7M22 42l-7 7" stroke-width="3.5"/></g></svg>`,
    shield_wall: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 8l18 8v14c0 12-7.2 20.4-18 26-10.8-5.6-18-14-18-26V16l18-8z" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/><path d="M22 34l7 7 14-17" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    defense_in_depth: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 46h44"/><path d="M14 46c6-15 12-22 18-22s12 7 18 22"/><path d="M22 24l10-14 10 14"/><path d="M20 36h24"/></g></svg>`,
    maja_unlimited: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M10 46l14-14-14-14M24 46l14-14-14-14M38 46l14-14-14-14" stroke-width="4"/></g></svg>`,
    fort_calvin: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><circle cx="27" cy="27" r="12"/><path d="M36 36l14 14"/><path d="M24 27h6M27 24v6" opacity=".7"/></g></svg>`,
    berkeley_lock: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 43h25l14-14" stroke-width="4"/><path d="M20 43l-5 9M34 43l5 9" stroke-width="3"/><rect x="42" y="16" width="12" height="12" rx="2" stroke-width="3.5"/><path d="M16 34h14" stroke-width="3.5"/></g></svg>`,
    erbs_ready: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M24 31c-6-6-6-15 0-21 6-6 16-6 22 0l4 4" stroke-width="4.2"/><path d="M40 33c6 6 6 15 0 21-6 6-16 6-22 0l-4-4" stroke-width="4.2"/><path d="M23 42L42 23" stroke-width="5"/><path d="M18 20l-5-5M46 49l5 5" stroke-width="2.8" opacity=".48"/></g></svg>`,
    selva: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M15 40a17 17 0 0 1 34 0" stroke-width="4"/><path d="M32 9v8M13 17l6 6M51 17l-6 6M16 35l-7-5M48 35l7-5" stroke-width="3.5"/><path d="M9 43c6-3 11-3 17 0s11 3 17 0 9-3 12-2M11 51c6-3 11-3 17 0s11 3 17 0 7-2 10-2" stroke-width="3"/></g></svg>`,
    guerilla: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M16 27h28l7 4-7 4H16z" stroke-width="2.8"/><path d="M16 28l-6-4v13l6-4" stroke-width="2.6"/><path d="M46 31h9" stroke-width="2.6"/><path d="M24 23h17" stroke-width="2.4"/><path d="M30 36h7l-2 10h-9z" stroke-width="2.6"/><path d="M40 36l7 8" stroke-width="2.6"/><circle cx="24" cy="31" r="1.8" stroke-width="2.4"/></g></svg>`,
    ballad: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M38 12v32" stroke-width="4"/><path d="M38 12l14 5v10l-14-5" stroke-width="4"/><ellipse cx="25" cy="46" rx="11" ry="7" stroke-width="4"/></g></svg>`,
    mail_delivery: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"><rect x="10" y="18" width="44" height="30" rx="4"/><path d="M12 21l20 16 20-16"/></g></svg>`,
    village_lock: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 31L32 13l22 18"/><path d="M17 29v24h30V29"/><path d="M27 53V38h10v15"/><path d="M19 18h10" opacity=".45"/></g></svg>`,
    rivera_aff: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="32" r="18"/><path d="M32 18v28M18 32h28"/><path d="M22 22l20 20M42 22L22 42" opacity=".35"/></g></svg>`,
    wojciech: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M17 40c0 8 7 13 15 13s15-5 15-13" stroke-width="4"/><path d="M17 40c5-9 25-9 30 0" stroke-width="4"/><path d="M22 31c1-8 7-13 14-13 5 0 9 2 12 6" stroke-width="3"/><path d="M21 40c4 3 18 3 22 0" stroke-width="2.5" opacity=".5"/></g></svg>`,
    pierogi_timer: `<svg class="pierogi-timer-icon" viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M29 9h10M34 9v6M47 15l4 4" stroke-width="3.4"/><circle cx="34" cy="35" r="20" stroke-width="3.5"/><path d="M34 22v13l8 5" stroke-width="3.5"/><path d="M18 43c5-8 17-8 22 0-1 7-6 11-11 11s-10-4-11-11z" fill="currentColor" fill-opacity=".13" stroke-width="3"/><path d="M21 43c4 3 12 3 16 0" stroke-width="2" opacity=".62"/></g></svg>`,
    pierogi_fold: `<svg class="pierogi-fold-icon" viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M12 40c7-14 33-14 40 0-1 10-9 16-20 16S13 50 12 40z" stroke-width="4"/><path d="M16 40c7 5 25 5 32 0" stroke-width="3"/><path d="M22 36l3 4M31 33v6M40 36l-3 4" stroke-width="2.6"/><path d="M19 18l4 5M32 12v7M45 18l-4 5" stroke-width="3" opacity=".72"/></g></svg>`,
    pierogi_clock: `<svg class="pierogi-clock-icon" viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="32" r="23" stroke-width="3.5"/><path d="M32 15v5M49 32h-5M32 49v-5M15 32h5" stroke-width="2.8"/><path d="M18 37c5-10 23-10 28 0-1 8-6 12-14 12s-13-4-14-12z" stroke-width="3.5"/><path d="M21 37c5 4 17 4 22 0" stroke-width="2.4"/><path d="M32 20v10l7 4" stroke-width="3" opacity=".74"/></g></svg>`,
    pierogi_hourglass: `<svg class="pierogi-hourglass-icon" viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M17 10h30M17 54h30M21 11c0 12 4 16 11 21-7 5-11 9-11 21M43 11c0 12-4 16-11 21 7 5 11 9 11 21" stroke-width="3.6"/><path d="M23 45c4-7 14-7 18 0-2 5-5 7-9 7s-7-2-9-7z" fill="currentColor" fill-opacity=".15" stroke-width="2.8"/><path d="M25 20h14l-7 9z" fill="currentColor" fill-opacity=".18" stroke-width="2.5"/></g></svg>`,
    pierogi_trio: `<svg class="pierogi-trio-icon" viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M7 43c3-7 13-7 16 0-1 6-4 9-8 9s-7-3-8-9zM24 32c3-8 13-8 16 0-1 7-4 10-8 10s-7-3-8-10zM41 20c3-7 13-7 16 0-1 6-4 9-8 9s-7-3-8-9z" stroke-width="3"/><path d="M10 43c3 2 7 2 10 0M27 32c3 2 7 2 10 0M44 20c3 2 7 2 10 0" stroke-width="2" opacity=".66"/><path d="M48 34v15M42 43l6 6 7-7" stroke-width="3.2"/></g></svg>`,
    lydia: `<svg class="lydia-berknomaly-icon" viewBox="0 0 64 64" aria-hidden="true"><g transform="translate(32 27) scale(.48)" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M-45 11C-37-31-8-47 0-47C8-47 37-31 45 11" stroke-width="7.5"/><path d="M-30 32L-47 50L-30 67" stroke-width="7.5"/><path d="M30 32L47 50L30 67" stroke-width="7.5"/><path d="M-17 5L0-14L17 5L0 24Z" stroke-width="6"/><path d="M0 31V76" stroke-width="7.5"/></g></svg>`,
    secules: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M18 20h28M14 32h36M20 44h24" stroke-width="4"/><path d="M48 16L16 48" stroke-width="4"/><circle cx="32" cy="32" r="21" stroke-width="2.5" opacity=".38"/></g></svg>`,
    administrative_bloat: `<svg class="administrative-bloat-icon" viewBox="0 0 64 64" aria-hidden="true"><path d="M19 11h20l9 9v33H19z" fill="currentColor" opacity=".12"/><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M19 11h20l9 9v33H19z" stroke-width="4"/><path d="M39 11v10h9" stroke-width="4"/><path d="M25 29h17M25 36h17M25 43h12" stroke-width="3.5"/></g></svg>`,
    blame_game: `<svg class="blame-game-icon" viewBox="0 0 64 64" aria-hidden="true"><g transform="translate(32 32) scale(1.16) translate(-32 -32)" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M32 6v9M32 49v9M6 32h9M49 32h9" stroke-width="3.5"/><circle cx="32" cy="25" r="6.5" stroke-width="3.5"/><path d="M20 47c1-10.5 5.5-16 12-16s11 5.5 12 16" stroke-width="4.2"/></g></svg>`,
    boleslaw: `<svg class="boleslaw-bombastic-icon" viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M10 39c0-13 10-22 24-22h3c14 0 24 9 24 22s-10 22-24 22h-9l-15 8 5-14c-5-4-8-9-8-16z" stroke-width="4.2"/><path d="M24 31h22M24 40h18M24 49h10" stroke-width="3.4"/></g></svg>`,
    jose_clock: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="32" r="22"/><path d="M32 18v14l10 6"/></g></svg>`,
    alpine_engineer_proc: `<svg class="alpine-engineer-icon" viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="4.2" stroke-linecap="round" stroke-linejoin="round"><path d="M32 6l5 8 9-1 2 9 8 5-4 5 4 5-8 5-2 9-9-1-5 8-5-8-9 1-2-9-8-5 4-5-4-5 8-5 2-9 9 1z"/><circle cx="32" cy="32" r="10"/></g></svg>`,
    ali_indomitable: `<svg class="ali-indomitable-icon" viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M18 29V18c0-4 6-4 6 0v8-12c0-4 7-4 7 0v12-14c0-4 7-4 7 0v14-10c0-4 7-4 7 0v18l-5 16H23l-8-13c-3-5 3-9 7-5l5 5" stroke-width="4"/><path d="M23 50h17v7H23z" stroke-width="3.5"/></g></svg>`,
    busser_boot: `<svg class="busser-boot-icon" viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M11 40h42M16 40c1-11 7-18 16-18s15 7 16 18" stroke-width="4"/><path d="M28 17h8M32 17v5M10 49h35" stroke-width="3.5"/><path d="M42 14h12M49 9l5 5-5 5" stroke-width="3.5"/></g></svg>`,
    duelist: `<svg class="cook-islands-duelist-icon" viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M15 13l27 27" stroke-width="5"/><path d="M12 10l8 3-5 5z" fill="currentColor" stroke="none"/><path d="M42 40l8 8" stroke-width="5"/><path d="M49 45l5 5-4 4-5-5" stroke-width="3.5"/><path d="M49 13L22 40" stroke-width="5"/><path d="M52 10l-8 3 5 5z" fill="currentColor" stroke="none"/><path d="M22 40l-8 8" stroke-width="5"/><path d="M15 45l-5 5 4 4 5-5" stroke-width="3.5"/><path d="M37 34l7 7M27 34l-7 7" stroke-width="3.5"/></g></svg>`,
    high_t: `<svg class="high-t-status-icon" viewBox="0 0 64 64" aria-hidden="true"><g transform="translate(32 32) scale(.72)" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M-31-17v34M-21-25v50M21-25v50M31-17v34M-21 0h42"/></g></svg>`,
    marie_deterrence: `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M14 18h36v12c0 11-7 20-18 26-11-6-18-15-18-26V18z" stroke-width="4"/><path d="M22 35h20" stroke-width="5"/><path d="M20 13h24" stroke-width="3" opacity=".5"/></g></svg>`
  };
  return icons[kind] || icons.buff;
}
if(typeof window !== 'undefined') window.getStatusEffectIcon = getStatusEffectIcon;

// One presentation map is consumed by authoritative multiplayer and the
// authoritative single-player screen. Card rules remain engine-owned; this
// descriptor only selects the established transient crest and label.
function getAuthoritativeEffectOverlayDescriptor(event, source, target) {
  if((event?.type==='PARASITE_OVERLAY'||(event?.type==='FATE_CHANGED' && event.reason==='SOCIETAL_PARASITE')) && source && !source.hidden && !isHiddenEffectForViewer(source))
    return {kind:'societal_parasite',label:'Societal Parasite'};
  // Conceal the source's identity, not the public Fate delta on its target.
  if(source?.faceDown) return null;
  const type = String(event?.type || '').toUpperCase();
  const sourceId = String(event?.semanticSourceCardId || source?.id || '');
  const targetId = String(target?.id || '');
  if(type === 'CARD_COUNTER_SET' && sourceId === '86'
    && event.counterKey === 'boleslawCounters' && event.reason === 'BOLESLAW_CONSOLIDATION')
    return {kind:'boleslaw_exclaim',label:'!!!'};
  if(type === 'CARD_COUNTER_SET' && sourceId === '103'
    && event.counterKey === 'santiagoSupporterCounters' && event.reason === 'SANTIAGO_SUPPORTER_DISCARD')
    return {kind:'santiago_bloody_knife',label:'Sangre Por Victoria'};
  if(type === 'SANTIAGO_STRIKE_TARGET')
    return {kind:'santiago_bloody_knife',label:'Sangre Por Victoria'};
  if(type === 'FATE_CHANGED' && String(event?.reason || '').toUpperCase() === 'YOKAI_JUDGEMENT'
    && Number(event.after) !== Number(event.before))
    return {kind:'yokai_judgement',label:'Yokai’s Judgement'};
  if(type === 'FATE_CHANGED' && event.reason === 'REVOLUTIONARY_SPIRIT' && Number(event.after) > Number(event.before))
    return {kind:'revolutionary_spirit',label:'The Revolution Victorious!'};
  if(type === 'FATE_CHANGED' && String(event?.reason || '') === 'MORALE_HEAL_FATE_CONVERSION' && targetId === '101')
    return {kind:'jorge_pineapple',label:'El Viaje Del Hombre Piña'};
  if(type === 'CARD_MOVED') return sourceId === 'bh01' || targetId === 'bh01'
    ? {kind:'anicka_voyager_boat', label:'Brave Horizons'}
    : {kind:'movement_boot', label:'Effect Movement'};
  const bySourceId = {
    '01':{kind:'coord_felicyta_eagle',label:'The White Eagle'},'05':{kind:'british_union_jack',label:'Liberators of Rwanda'},
    '10':{kind:'coord_postmodern_dylan',label:'Esoteric Annihilation'},'11':{kind:'coord_anne_trio',label:'United Arms'},
    '15':{kind:'coord_zsofia_river',label:'Blue Danube Waltz'},'19':{kind:'coord_kvetka_bloom',label:'National Flower'},
    '22':{kind:'isaac_beaker',label:'Scientific Inquiry'},'23':{kind:'coord_cathy_cardigan',label:'Cardigan Onslaught'},
    '31':{kind:'oathbound_crescent',label:'Oathbound Blade'},'34':{kind:'rozsi_dance',label:'Hungarian Dance'},
    '36':{kind:'marie_deterrence',label:'Deterrance'},'38':{kind:'jake_burger',label:'Fat Fuck'},'41':{kind:'jimmy_wrath',label:"A True Incel's Wrath"},
    '44':{kind:'soviet_grenadiers',label:'The Bears of Russia'},'51':{kind:'rivera_crest',label:'Rivera Affiliation Bonus'},
    '57':{kind:'coord_jeremiah_snowseal',label:'ALPINE, The Future'},'61':{kind:'maria_target',label:'Precise Shot Target'},
    '65':{kind:'west_caribbea_marines',label:'Sea-Men'},'77':{kind:'coord_heyward_compass',label:'Declared Affiliation'},
    '83':{kind:'sebastyen_visegrad',label:'Visegrad'},'86':{kind:'boleslaw_exclaim',label:'!!!'},
    '87':{kind:'kvetka_ballad',label:'A Noble Effort at a Ballad'},'93':{kind:'snowball',label:'Snowball Fight'},
    'bh01':{kind:'anicka_voyager_boat',label:'Brave Horizons'},'bh02':{kind:'joie_thousand_reel',label:'Thousand Reel Stare'},
    'bh04':{kind:'bh04_selva_paradise',label:'The Destruction of Paradise'},'bh07':{kind:'bh07_overclock',label:'Overclock'},
    'bh08':{kind:'bh08_mischief',label:'Mischievous Activities'},'bh17':{kind:'bh17_crushing_momentum',label:'Crushing Momentum'},
    'bh24':{kind:'bh24_winter_star',label:'Defense in Depth'},
    'bh25':{kind:'alpine_engineer_proc',label:"An Engineer's Ambition"}
  };
  if(type === 'EFFECT_ACTIVATED'){
    if(['38','93','31','05','22','83','bh24'].includes(sourceId)) return null;
    return bySourceId[sourceId] || null;
  }
  if(type !== 'FATE_CHANGED') return null;
  if(bySourceId[sourceId]) return bySourceId[sourceId];
  if(String(event?.sourceIid || '') === 'landscape:igb18') return {kind:'idyllic_polish_village',label:'An Idyllic Polish Village'};
  return ({'46':{kind:'phil_crown',label:'Monarchist Manifesto'},'95':{kind:'specter_ghost',label:'Thousand Year Sorrow'},'100':{kind:'wintertide',label:'Wintertide'}})[targetId] || null;
}
if(typeof window !== 'undefined') window.getAuthoritativeEffectOverlayDescriptor = getAuthoritativeEffectOverlayDescriptor;

function renderAffBadgeHTML(aff, extraClass) {
  if(!aff || aff === 'hidden') return '';
  const label = (typeof AFF_LABEL !== 'undefined' && AFF_LABEL[aff]) ? AFF_LABEL[aff] : aff;
  const classes = String(extraClass || '');
  const isEffectBadge = classes.indexOf('aff-effect-badge') >= 0;
  const src = isEffectBadge ? '' : getAffIconImageSrc(aff);
  const svg = typeof getAffIcon === 'function' ? getAffIcon(aff) : '';
  const icon = src
    ? '<img src="' + src + '" alt="' + escapePlacementAnimHtml(label) + '" onerror="this.style.display=\'none\';this.nextElementSibling.style.display=\'flex\'">'
    : '';
  return '<div class="aff-badge ' + classes + ' aff-' + String(aff).replace(/[^a-z0-9_-]/gi,'') + '" title="' + escapePlacementAnimHtml(label) + '">' +
    icon + '<span class="aff-badge-fallback" style="' + (src ? 'display:none;' : 'display:flex;') + '">' + svg + '</span>' +
    '</div>';
}

function escapePlacementAnimHtml(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, function(ch){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch];
  });
}

function createBoardCardEl(card, z, r, c, reuseMap) {
  const rarity = card.rarity || 'circle';
  const perspectivePlayer = getPerspectivePlayerIndex();
  const visual = getCardVisualData(card, perspectivePlayer, {forceBoardHidden:true, boardPos:{z,r,c}});
  const isHidden = !!visual?.isHidden;
  const statusEligibility = getBoardCardStatusEligibility(card, z, r, c, isHidden);
  const statusState = getCardStatusVisualState(card, statusEligibility);
  const isSuppressed = statusState.primary === 'suppressed';
  const isNegated = statusState.primary === 'negated';
  const isImmune = statusState.primary === 'immune';
  const isSnowballHit = statusState.primary === 'snowball';
  const isEffectFlash = statusState.primary === 'effect_flash';
  const effectFlashKind = sanitizeCardEffectFlashKind(statusState.flashKind);
  const effectFlashLabel = statusEligibility.effectFlash && statusEligibility.effectFlash.label
    ? statusEligibility.effectFlash.label
    : effectFlashKind.replace(/[_-]+/g, ' ');
  const isMarkedForDeath = !!statusEligibility.marked;
  const showMarkedIcon = statusState.primary === 'marked';
  const isZoeBlocked = statusState.primary === 'blocked';
  const zoeFieldLockedRaw = !isHidden && typeof isZoeFieldLeaveLockedAt === 'function'
    && isZoeFieldLeaveLockedAt(card, z, r, c);
  const jaimeHealingSquareRaw = !isHidden && (
    !!(G.blockedCells || []).find(function(block){ return block && block.type === 'jaime' && block.z === z && block.r === r && block.c === c; })
    || !!(G?._phase7Geometry?.squareStatuses || []).find(function(status){ return status && status.type === 'MORALE_RECOVERY_SQUARE' && Number(status.z) === z && Number(status.r) === r && Number(status.c) === c; })
  );
  const highTActive = !isHidden && isHighTSourceCardActive(card);
  const isFlowerBlessed = statusState.primary === 'flower';
  const lowMoraleExpiry = getLowMoraleSupporterExpiryState(card);
  // A card may qualify for several persistent pulse overlays, but only the
  // highest-priority one is mounted: low Morale > Zoe > Jaime.
  const zoeFieldLocked = zoeFieldLockedRaw && !lowMoraleExpiry.active;
  const jaimeHealingSquare = jaimeHealingSquareRaw && !lowMoraleExpiry.active && !zoeFieldLockedRaw;
  const selected = !!(G.selectedBoardCard && G.selectedBoardCard.card && G.selectedBoardCard.card.iid === card.iid);
  const iidKey = String(card.iid || '');
  const domSig = boardCardDomSignature(card, z, r, c, visual, perspectivePlayer, isHidden, selected);
  if(iidKey && reuseMap && reuseMap.has(iidKey)) {
    const existing = reuseMap.get(iidKey);
    if(existing && existing.dataset && existing.dataset.boardCardSig === domSig) {
      reuseMap.delete(iidKey);
      existing.dataset.owner = String(card.owner);
      existing.dataset.iid = iidKey;
      existing.dataset.z = String(z);
      existing.dataset.r = String(r);
      existing.dataset.c = String(c);
      existing.setAttribute('aria-label', (visual.name || card.name || 'Card') + (isEffectFlash ? ', ' + effectFlashLabel + ' activated' : (isNegated ? ', negated' : (isSuppressed ? ', suppressed' : (isSnowballHit ? ', hit by Snowball Fight' : (isMarkedForDeath ? ', marked for death' : (isZoeBlocked ? ', blocked action' : (isImmune ? ', protected' : ''))))))) + (lowMoraleExpiry.active ? ', low Morale, discards in ' + lowMoraleExpiry.turnsLeft + ' turn' + (lowMoraleExpiry.turnsLeft === 1 ? '' : 's') : ''));
      existing.classList.toggle('sel', selected);
      return existing;
    }
  }
  const el=document.createElement('div');
  el.dataset.owner=String(card.owner);
  el.dataset.iid=iidKey;
  el.dataset.z=String(z);
  el.dataset.r=String(r);
  el.dataset.c=String(c);
  el.dataset.boardCardSig=domSig;
  el.setAttribute('aria-label', (visual.name || card.name || 'Card') + (isEffectFlash ? ', ' + effectFlashLabel + ' activated' : (isNegated ? ', negated' : (isSuppressed ? ', suppressed' : (isSnowballHit ? ', hit by Snowball Fight' : (isMarkedForDeath ? ', marked for death' : (isZoeBlocked ? ', blocked action' : (isImmune ? ', protected' : ''))))))) + (lowMoraleExpiry.active ? ', low Morale, discards in ' + lowMoraleExpiry.turnsLeft + ' turn' + (lowMoraleExpiry.turnsLeft === 1 ? '' : 's') : ''));
  el.className='bc own-'+(card.owner===0?'p1':'p2')
    +(isHidden?' face-down-card':'')
    +(card.immuneFlag && !(typeof isWojciechPierogiCounter === 'function' && isWojciechPierogiCounter(card))?' immune':'')
    +(card.type==='Supporter'?' supporter-card':'')
    +(rarity==='star'?' star-card':'')
    +(rarity==='square'?' square-card':'')
    +(card.owner!==perspectivePlayer?' opponent-card':'')
    +(isNegated?' fate-negated':'')
    +(isSuppressed?' fate-suppressed':'')
    +(isSnowballHit?' fate-snowball-hit':'')
    +(isEffectFlash?' fate-effect-flash effect-flash-'+effectFlashKind:'')
    +(showMarkedIcon?' fate-marked-death':'')
    +(isZoeBlocked?' fate-blocked-action':'')
    +(zoeFieldLocked?' fate-zoe-field-lock':'')
    +(jaimeHealingSquare?' fate-jaime-healing-square':'')
    +(highTActive?' fate-high-t-beat':'')
    +(!isHidden&&window.isCustardSourceActive?.(card)?' fate-custard-bounce':'')
    +(isImmune?' fate-immune':'')
    +(isFlowerBlessed?' fate-flower-blessed':'')
    +(lowMoraleExpiry.active?' fate-low-morale-expiry':'');
  if(selected) el.classList.add('sel');
  const eff=isHidden ? 0 : getCachedEffectiveFate(card,z);
  // Determine buff/debuff state — compare effective fate vs base (printed) fate
  const baseFate = card.fate;
  let fateStateCls = '';
  if(!isHidden){
    if(eff > baseFate) fateStateCls = ' buffed';
    else if(eff < baseFate) fateStateCls = ' debuffed';
  }
  // Track prior effective fate to pulse on change
  if(!G._cardFateMap) G._cardFateMap = {};
  const prev = G._cardFateMap[card.iid];
  const changed = !isHidden && prev!==undefined && prev!==eff;
  const delta = changed ? (eff - prev) : 0;
  G._cardFateMap[card.iid] = eff;
  // Mark Menz still changes affiliation, but no longer renders a persistent icon badge.
  const affBadge = '';
  if(showMarkedIcon) el.classList.add('vigilante-muted'); else el.classList.remove('vigilante-muted');
  if(shouldUseCanvasBoardVisuals()){
    el.dataset.canvasVisual = '1';
    el.dataset.iid = String(card.iid || '');
    if(window.fatePreloadBoardCanvasImage) window.fatePreloadBoardCanvasImage(visual.runtimeImg || visual.img);
  }
  el.innerHTML=`
    <div class="bc-art">${visual.runtimeImg?`<img src="${visual.runtimeImg}" alt="" decoding="async" loading="eager" onerror="this.onerror=null;this.src='${visual.img || 'blank.png'}';">`:''}<span class="bc-ico" style="${visual.runtimeImg?'display:none':''}">${getAffIcon(visual.aff)}</span></div>
    ${affBadge}
    ${!isHidden && (card.statuses?.includes('HAUNTED_NO_EFFECTS')||card.counters?.ellieHauntedVisual===true)?'<span class="bc-haunted-overlay" aria-label="Effects disabled by Call of the Haunted"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M17 49V29C17 15 25 9 32 9S48 17 48 29V50L41 44 35 51 29 44 23 51Z"/><circle cx="27" cy="28" r="2"/><circle cx="38" cy="28" r="2"/></svg></span>':''}
    ${isFlowerBlessed?'<span class="flower-king-overlay" aria-hidden="true"></span>':''}
    ${zoeFieldLocked?'<span class="bc-zoe-field-lock" aria-hidden="true"><span class="bc-zoe-field-lock-icon">'+getStatusEffectIcon('zoe_overlay')+'</span></span>':''}
    ${jaimeHealingSquare?'<span class="bc-jaime-healing-square" aria-hidden="true"><span class="bc-jaime-heal-icon">'+getStatusEffectIcon('heal_outline')+'</span></span>':''}
    ${lowMoraleExpiry.active?'<span class="bc-low-morale-expiry" data-turns-left="'+lowMoraleExpiry.turnsLeft+'" aria-hidden="true"><span class="bc-low-morale-heart">♥</span></span>':''}
    ${(()=>{const key=card.counterResourceKey||({'134':'gatchaCounters',bh01:'braveHorizonsCounters','36':'deterranceCounters','86':'boleslawCounters','103':'santiagoSupporterCounters','121':'infernoCounters'})[String(card.id)]||'storyCounters';const count=Math.max(0,Math.floor(Number(key==='braveHorizonsCounters'?(card.counters?.[key]??card._braveHorizonsCounters):card.counters?.[key])||0));if(!count)return '';const shown=Math.min(count,6);return '<span class="bc-voyager-counters" aria-label="'+count+' counters">'+Array.from({length:shown},()=>'<i aria-hidden="true">✦</i>').join('')+(count>shown?'<b aria-hidden="true">+'+(count-shown)+'</b>':'')+'</span>';})()}
    <div class="bc-fate${fateStateCls}${changed?' pulse':''}">${visual.displayFate}</div>`;
  // Spawn mini floater on the card if fate changed
  if(changed && !shouldUseCanvasBoardVisuals()){
    // Trigger damage/buff visual + sfx
    if(delta<0){
      el.classList.add('shake-damage');
      playSfx('debuff');
    } else if(delta>0){
      playSfx('buff');
    }
    setTimeout(()=>{el.classList.remove('shake-damage');},360);
    setTimeout(()=>{
      const f = document.createElement('div');
      f.className = 'card-fate-floater '+(delta>0?'up':'down');
      f.textContent = (delta>0?'+':'')+delta;
      el.appendChild(f);
      setTimeout(()=>f.remove(), 1400);
    },0);
  }
  el.onclick=(e)=>{
    e.stopPropagation();
    if(isBoardInputBlockedByModal()) return;
    window._lastBcClickAt = performance.now();
    captureBoardViewportLock();
    // If consolidation is active, route to consolidation handler
    if(G._consolidating){
      window._lastBcClickAt = performance.now();
      clickCell(z,r,c);
      restoreBoardViewportLockSoon();
      return;
    }
    if(G._isSpectator){
      if(typeof playSfx === 'function') playSfx('boardCardClick');
      window.__fateSuppressNextCardInfoSfxUntil = Date.now() + 180;
      openCardDetail(card, false, true);
      restoreBoardViewportLockSoon();
      return;
    }
    if(typeof playSfx === 'function') playSfx('boardCardClick');
    window.__fateSuppressNextCardInfoSfxUntil = Date.now() + 180;
    activateBoardCard(card,z,r,c);
    restoreBoardViewportLockSoon();
  };
  return el;
}

function renderHand() {
  const v3LocalScreen = window.FateAuthorityV3SinglePlayer?.currentScreen?.();
  if(v3LocalScreen){
    v3LocalScreen.render(window.FateAuthorityV3SinglePlayer.view());
    return;
  }
  const cp = getPerspectivePlayerIndex();
  window.syncLocalPoopThrow?.(cp);
  const canActFromHand = (cp === G.currentPlayer) && !window.isFourPlayerHandReadOnly?.();
  const canInspectHand = !G._isSpectator || G._onlineRole === 'spectator';
  const visibleHandPlayer = ((G._fourPlayerOnline?window.getLiveFourPlayerVisiblePlayer?.(cp):G._fourPlayer && window.getFourPlayerVisiblePlayer?.(cp))) || G.players[cp];
  const hand = visibleHandPlayer.hand.filter(function(card){ return !(card && card._drawPresentationPending) && !window.isSebastianFishHidden?.(card); });
  const hc = document.getElementById('hand-cards');
  if(!hc) return;
  if(window.FateMatchRendererAdapter && typeof window.FateMatchRendererAdapter.ownsHand === 'function' && window.FateMatchRendererAdapter.ownsHand()){
    if(hc.firstChild) hc.textContent = '';
    const countEl = document.getElementById('hand-count');
    const countText = `(${hand.length})`;
    if(countEl && countEl.textContent !== countText) countEl.textContent = countText;
    const lblEl = document.getElementById('hand-lbl');
    if(lblEl) {
      const showAiThinking = !canActFromHand && G.aiEnabled && cp === G.aiPlayer;
      const nameStr = canActFromHand ? visibleHandPlayer.name+'\'s Hand' : visibleHandPlayer.name+'\'s Hand' + (showAiThinking ? ' (AI thinking)' : '');
      const labelSig = [nameStr, countText].join('|');
      if(labelSig !== _lastHandLabelSignature) {
        _lastHandLabelSignature = labelSig;
        const countSpan = countEl ? countEl.outerHTML : '';
        lblEl.innerHTML = nameStr + ' ' + countSpan;
      }
    }
    if(!G._isSpectator && typeof enforceHandLimit === 'function') enforceHandLimit(cp);
    if(typeof window.FateMatchRendererAdapter.scheduleRender === 'function') window.FateMatchRendererAdapter.scheduleRender('renderHand');
    else window.FateMatchRendererAdapter.renderFromGameState({hand:true, source:'renderHand'});
    return;
  }
  const nextSig = getHandRenderSignature();
  if(nextSig === _lastHandRenderSignature && hc.children.length) return;
  _lastHandRenderSignature = nextSig;
  const existingByIid = new Map();
  Array.from(hc.children).forEach(function(child){
    if(child && child.dataset && child.dataset.iid) existingByIid.set(child.dataset.iid, child);
  });
  const frag = document.createDocumentFragment();
  hand.forEach((card)=>{
    const i = G.players[cp].hand.indexOf(card);
    const iidKey = String(card.iid);
    let el = existingByIid.get(iidKey);
    if(!el) el = document.createElement('div');
    const spectatorHidden = !!(card && (card.hidden || card._spectatorHidden));
    const canPlay = !spectatorHidden && canActFromHand && canPlayCard(card);
    const supporterLimitReached = canActFromHand && isSupporterLimitReachedForCard(card);
    const tutorialBlocked = canActFromHand && typeof tutorialCanPlayHandCardNow === 'function' && !tutorialCanPlayHandCardNow(card);
    const canSelectForDetailAction = (canPlay || supporterLimitReached) && !tutorialBlocked;
    const forceEnter = !!(G._forceHandEnterIids && G._forceHandEnterIids.has(card.iid));
    const isNew = forceEnter || !G._seenHandIids || !G._seenHandIids.has(card.iid);
    if(!G._seenHandIids) G._seenHandIids = new Set();
    G._seenHandIids.add(card.iid);
    if(forceEnter) G._forceHandEnterIids.delete(card.iid);
    const className = 'hc'
      +(G.selectedHandCard===i && canActFromHand?' sel':'')
      +((!canSelectForDetailAction || supporterLimitReached)?' dim':'')
      +(tutorialBlocked?' tutorial-blocked':'')
      +(supporterLimitReached?' supporter-limit-reached':'')
      +(isNew?' hc-entering':'')
      +(card.rarity==='star'?' star-card':'')
      +(card.rarity==='square'?' square-card':'');
    if(el.className !== className) el.className = className;
    el.dataset.iid = iidKey;
    if(isNew && !el.__fateHandEnterListener){
      el.__fateHandEnterListener = true;
      el.addEventListener('animationend',function(){
        el.classList.remove('hc-entering');
        el.__fateHandEnterListener = false;
      },{once:true});
    }
    const fate = getLiveCardFate(card);
    const masked=!spectatorHidden && window.isPoopHand?.(cp);
    const runtimeImg = masked ? 'tok13.png' : !spectatorHidden && card.img ? getRuntimeCardImageSrc(card.img, 'hand') : '';
    const handEffectRows = typeof getHandCardEffectModifiers === 'function' ? getHandCardEffectModifiers(card) : [];
    const handEffectSig = JSON.stringify(handEffectRows);
    const visualSig = [runtimeImg, card.img || '', card.name || '', card.aff || '', fate, handEffectSig].join('|');
    if(el.__fateHandVisualSig !== visualSig){
      el.__fateHandVisualSig = visualSig;
      el.innerHTML=masked ? '<div class="bc-art"><img src="tok13.png" alt="Gorilla Poop"></div>' : spectatorHidden ? '<div class="opp-card-back" aria-label="Hidden card"></div>' : `
        <div class="bc-art">${card.img?`<img src="${runtimeImg}" alt="${escapePlacementAnimHtml(card.name)}" decoding="async" loading="eager" fetchpriority="high" data-full-src="${getFullCardImageFallbackSrc(runtimeImg)}" onerror="this.onerror=null;this.src=this.dataset.fullSrc||'${runtimeImg}';">`:''}<span class="bc-ico" style="${card.img?'display:none':''}">${getAffIcon(card.aff)}</span></div>
        <div class="bc-fate">${fate}</div>
        <div class="bc-name">${escapePlacementAnimHtml(card.name)}</div>
        ${buildHandEffectMarkerHTML(card)}`;
      const img = el.querySelector('.bc-art img');
      if(img && card.img) {
        const fallbackSrc = getFullCardImageFallbackSrc(runtimeImg);
        setTimeout(function(){
          if(!img.isConnected || img.src.endsWith('/' + fallbackSrc) || img.getAttribute('src') === fallbackSrc) return;
          if(!img.complete || !img.naturalWidth) img.src = fallbackSrc;
        }, 650);
      }
    }
    if(canInspectHand && !spectatorHidden) {
      el.onpointerenter = function(){ preloadCardDetailImage(card); };
      el.onclick=()=>{
      if(canSelectForDetailAction) {
        if(typeof playSfx === 'function') playSfx('cardSelect');
      } else if(typeof window.playFateSfxOnce === 'function') window.playFateSfxOnce('cardInfoOpen', 'card-info-open', 180);
      else if(typeof playSfx === 'function') playSfx('cardInfoOpen');
      // Keep card-info modal placement available: clicking a playable hand card
      // selects it before opening the detail modal, so Place on Board can appear.
      if(canSelectForDetailAction) {
        G.selectedHandCard = i;
        G.placing = false;
      }
      openCardDetail(card, true, false);
      };
    } else {
      el.onpointerenter = null;
      el.onclick = null;
    }
    frag.appendChild(el);
  });
  hc.appendChild(frag);
  Array.from(hc.children).forEach(function(child){
    if(!child.dataset || !hand.some(function(card){ return String(card.iid) === child.dataset.iid; })) child.remove();
  });
  const countEl = document.getElementById('hand-count');
  const countText = `(${hand.length})`;
  if(countEl && countEl.textContent !== countText) countEl.textContent = countText;
  const lblEl = document.getElementById('hand-lbl');
  if(lblEl) {
    const showAiThinking = !canActFromHand && G.aiEnabled && cp === G.aiPlayer;
    const nameStr = canActFromHand ? visibleHandPlayer.name+'\'s Hand' : visibleHandPlayer.name+'\'s Hand' + (showAiThinking ? ' (AI thinking)' : '');
    const labelSig = [nameStr, countText].join('|');
    if(labelSig !== _lastHandLabelSignature) {
      _lastHandLabelSignature = labelSig;
      const countSpan = countEl ? countEl.outerHTML : '';
      lblEl.innerHTML = nameStr + ' ' + countSpan;
    }
  }
  if(typeof enforceHandLimit === 'function') enforceHandLimit(cp);
}

function getActiveHandLimit(player) {
  const hand = G && G.players && G.players[player] && Array.isArray(G.players[player].hand) ? G.players[player].hand : [];
  return hand.some(function(card){
    return card
      && String(card.id || '') === 'bh03'
      && card._bh03OpponentHand === true
      && card._bh03HandLimitPendingUntilTurnStart !== true;
  }) ? Math.max(6,hand.filter(c=>c.id==="parakeettoken"||c._bh03OpponentHand).length) : Math.max(12,hand.filter(c=>c.id==="parakeettoken").length);
}

function isAliPendingTransferForOriginalOwner(card, player) {
  return !!(card
    && String(card.id || '') === 'bh03'
    && card._bh03TransferPending === true
    && card._bh03OpponentHand !== true
    && Number(card.owner) === Number(player));
}

function getHandLimitCount(player) {
  const hand = G && G.players && G.players[player] && Array.isArray(G.players[player].hand)
    ? G.players[player].hand
    : [];
  return hand.reduce(function(count, card){
    return count + (isAliPendingTransferForOriginalOwner(card, player) ? 0 : 1);
  }, 0);
}

function getCardRarityLabel(rarity) {
  const key = String(rarity || '').toLowerCase();
  const labels = {
    circle:'Circle',
    square:'Square',
    triangle:'Triangle',
    star:'Star',
    hidden:'Hidden'
  };
  return labels[key] || (key ? key.charAt(0).toUpperCase() + key.slice(1) : 'Circle');
}

function enforceHandLimit(player, options = {}) {
  if(typeof G === 'undefined' || !G || !G.players || !G.players[player]) return false;
  if(G._isSpectator || G._onlineRole === 'spectator') return false;
  // Phase 7 owns this requirement as an exact server command. Its UI bridge
  // renders the authoritative picker; the legacy modal must never race it.
  if(G._phase7CurrentMultiplayer === true) return false;
  // A draw-then-discard effect must finish before checking the resulting hand.
  if(!options.automatic && G._whenSetEffectsResolving > 0) return false;
  if(!options.automatic && Number(G._deferHandLimitEnforcementForPlayer) === Number(player)) return false;
  const handLimit = getActiveHandLimit(player);
  const hand = G.players[player].hand || [];
  if(getHandLimitCount(player) <= handLimit) return false;
  if(options.automatic || player !== getPerspectivePlayerIndex()){
    if(G._onlineRoomCode) return false;
    const autoDiscarded = [];
    while(getHandLimitCount(player) > handLimit){
      const discardIndex = G.players[player].hand.map(function(card, index){ return {card:card,index:index}; }).reverse().find(function(entry){
        return entry.card?.id!=='parakeettoken' && !(entry.card && String(entry.card.id || '') === 'bh03' && (entry.card._bh03OpponentHand === true || entry.card._bh03TransferPending === true));
      });
      if(!discardIndex) break;
      const card = G.players[player].hand.splice(discardIndex.index, 1)[0];
      if(card) {
        fatePushDiscard(player, card, {sound:false});
        autoDiscarded.push(card);
        log(player===0?'p1':'p2', 'Discarded ' + card.name + ' to hand limit');
      }
    }
    if(autoDiscarded.length && typeof playDiscardSfx === 'function') playDiscardSfx({count:autoDiscarded.length});
    return true;
  }
  if(G._handLimitDiscard && G._handLimitDiscard.player === player) {
    const modal = document.getElementById('modal');
    const modalOpen = !!(modal && modal.classList && modal.classList.contains('on') && modal.querySelector && modal.querySelector('.hand-limit-discard'));
    const deferredActive = !!(G._handLimitDiscard.deferred && G._handLimitDiscardTimer);
    if(modalOpen || deferredActive) return true;
    G._handLimitDiscard = null;
  }
  const cinematicWait = Math.max(
    0,
    (Number(G._cinematicUiLockUntil) || 0) - Date.now(),
    document.body && document.body.classList.contains('cinematic-lock') ? 450 : 0
  );
  if(cinematicWait > 0) {
    G._handLimitDiscard = { player: player, deferred: true };
    if(G._handLimitDiscardTimer) clearTimeout(G._handLimitDiscardTimer);
    G._handLimitDiscardTimer = setTimeout(function(){
      G._handLimitDiscardTimer = null;
      if(G._handLimitDiscard && G._handLimitDiscard.player === player && G._handLimitDiscard.deferred) {
        G._handLimitDiscard = null;
      }
      enforceHandLimit(player);
    }, Math.min(3600, cinematicWait + 90));
    return true;
  }
  G._handLimitDiscard = { player: player };
  openHandLimitDiscardModal(player);
  return true;
}

function openHandLimitDiscardModal(player) {
  const p = G.players[player];
  if(!p || !Array.isArray(p.hand)) return;
  const handLimit = getActiveHandLimit(player);
  const countedHandSize = getHandLimitCount(player);
  const needed = Math.max(0, countedHandSize - handLimit);
  const handSignature = p.hand.map(function(card){ return String(card && card.iid || ''); }).join('|');
  G._handLimitDiscard = { player, handLimit, needed, handSignature };
  const viewer = getPerspectivePlayerIndex();
  const isViewer = player === viewer;
  const cards = p.hand.filter(function(card){
    return card?.id!=='parakeettoken' && !(card && String(card.id || '') === 'bh03' && (card._bh03OpponentHand === true || card._bh03TransferPending === true));
  });
  const bodyHtml = `
    <div class="hand-limit-discard" data-player="${player}" data-hand-limit="${handLimit}" data-needed="${needed}" data-hand-signature="${escapePlacementAnimHtml(handSignature)}">
      <div class="hand-limit-copy">Your hand has ${countedHandSize} cards. Select at least ${needed} card${needed===1?'':'s'}, then press <b>Discard Selected</b>. You may select additional cards and discard them all together.</div>
      <div class="hand-limit-count">0 selected (minimum ${needed})</div>
      <div class="hand-limit-grid">
        ${cards.map(function(card, i){
          const visual = getCardVisualData(card, viewer, {forceBoardHidden:!isViewer});
          const img = visual.runtimeImg || visual.img || card.img || '';
          return `<button class="hand-limit-card" type="button" aria-pressed="false" data-i="${i}" data-iid="${escapePlacementAnimHtml(String(card.iid || ''))}">
            <span class="hand-limit-art">${img ? `<img src="${img}" alt="${escapePlacementAnimHtml(visual.name || card.name)}" decoding="async" loading="eager">` : `<span>${getAffIcon(visual.aff || card.aff)}</span>`}</span>
            ${buildHandEffectMarkerHTML(card, 'picker-effect-marker hand-limit-picker-effect-marker')}
            <span class="hand-limit-name">${escapePlacementAnimHtml(visual.name || card.name)}</span>
          </button>`;
        }).join('')}
      </div>
    </div>`;
  showModal('Discard Down to ' + handLimit, bodyHtml, [{label:'Discard Selected', pri:true, action:function(){
    const selectedIids = Array.from(document.querySelectorAll('#modal .hand-limit-card.is-selected')).map(function(el){ return el.dataset.iid; }).filter(Boolean);
    const excess = Math.max(0, getHandLimitCount(player) - handLimit);
    if(excess !== needed){
      toast('Your hand changed while choosing cards. The discard choices were refreshed.');
      reconcileHandLimitDiscardModal(player);
      return;
    }
    if(selectedIids.length < excess){ toast('Select at least ' + excess + ' card' + (excess===1?'':'s') + ' to discard'); return; }
    const applyDiscard = function(){
      const liveHand = G.players?.[player]?.hand || [];
      const liveExcess = Math.max(0, getHandLimitCount(player) - getActiveHandLimit(player));
      const selectedCards = selectedIids.map(function(iid){
        return liveHand.find(function(card){ return card && String(card.iid || '') === String(iid); }) || null;
      });
      if(liveExcess > selectedIids.length || selectedCards.some(function(card){
        return !card || (String(card.id || '') === 'bh03' && (card._bh03OpponentHand === true || card._bh03TransferPending === true));
      })) return false;
      const discardedCards = [];
      selectedIids.forEach(function(iid){
        const idx = G.players[player].hand.findIndex(function(card){ return card && String(card.iid || '') === String(iid); });
        if(idx < 0) return;
        const card = G.players[player].hand.splice(idx, 1)[0];
        if(!card) return;
        fatePushDiscard(player, card, {sound:false});
        discardedCards.push(card);
        log(player===0?'p1':'p2', 'Discarded ' + card.name + ' to hand limit');
      });
      if(discardedCards.length && typeof playDiscardSfx === 'function') playDiscardSfx({count:discardedCards.length});
      G._handLimitDiscard = null;
      closeModal({forceHandLimitClose:true, silent:true, deferQueuedModals:true});
      renderHand();
      if(typeof updateTopBar === 'function') updateTopBar();
      if(getHandLimitCount(player) > getActiveHandLimit(player)) enforceHandLimit(player);
      return true;
    };
    if(typeof window.fateResolveOnlineHandLimitDiscard === 'function' && window.fateResolveOnlineHandLimitDiscard(player, {
      discardedIids:selectedIids,
      handLimit,
      applyLocal:applyDiscard
    })) return;
    if(!applyDiscard()) {
      toast('Your hand changed while choosing cards. Choose again.');
      G._handLimitDiscard = null;
      closeModal();
      enforceHandLimit(player);
    }
  }}], {immediate:true});
  const modalBox = document.querySelector('#modal .modal');
  if(modalBox) modalBox.classList.add('hand-limit-discard-modal');
  const countEl = document.querySelector('#modal .hand-limit-count');
  const okBtn = document.querySelector('#modal-acts .btn.pri');
  if(okBtn) okBtn.disabled = true;
  document.querySelectorAll('#modal .hand-limit-card').forEach(function(btn){
    btn.addEventListener('pointerdown', function(ev){ ev.stopPropagation(); });
    btn.addEventListener('pointerup', function(ev){ ev.stopPropagation(); });
    btn.onclick = function(ev){
      ev?.stopPropagation?.();
      const wasSelected = btn.classList.contains('is-selected');
      btn.classList.toggle('is-selected');
      btn.setAttribute('aria-pressed', btn.classList.contains('is-selected') ? 'true' : 'false');
      const selected = document.querySelectorAll('#modal .hand-limit-card.is-selected').length;
      if(countEl) countEl.textContent = selected + ' selected (minimum ' + needed + ')';
      if(okBtn) okBtn.disabled = selected < needed;
    };
    btn.oncontextmenu = function(ev){
      ev.preventDefault();
      const idx = Number(btn.dataset.i);
      const card = cards[idx];
      if(card && typeof showCardInfoOverlay === 'function') showCardInfoOverlay(card);
    };
  });
}
function reconcileHandLimitDiscardModal(player) {
  if(typeof G === 'undefined' || !G || !G.players || !G.players[player]) return false;
  const modal = document.getElementById('modal');
  const shell = modal && modal.classList.contains('on') ? modal.querySelector('.hand-limit-discard') : null;
  const hand = Array.isArray(G.players[player].hand) ? G.players[player].hand : [];
  const handLimit = getActiveHandLimit(player);
  const needed = Math.max(0, getHandLimitCount(player) - handLimit);
  const handSignature = hand.map(function(card){ return String(card && card.iid || ''); }).join('|');
  if(!shell){
    if(needed <= 0 && G._handLimitDiscard && G._handLimitDiscard.player === player) G._handLimitDiscard = null;
    return false;
  }
  const matches = Number(shell.dataset.player) === Number(player)
    && Number(shell.dataset.handLimit) === Number(handLimit)
    && Number(shell.dataset.needed) === Number(needed)
    && String(shell.dataset.handSignature || '') === handSignature;
  if(matches && needed > 0) return true;
  G._handLimitDiscard = null;
  closeModal({forceHandLimitClose:true, silent:true, deferQueuedModals:true});
  if(needed > 0) setTimeout(function(){ enforceHandLimit(player); }, 0);
  return false;
}
window.enforceHandLimit = enforceHandLimit;
window.reconcileHandLimitDiscardModal = reconcileHandLimitDiscardModal;
window.getHandLimitCount = getHandLimitCount;

function canPlayCard(card) {
  if(G.phase!=='main') return false;
  if(card && (typeof cardActsAsPassive === 'function' ? cardActsAsPassive(card, '70') : card.id==='70') && card.guerilla_transferred) return false;
  if(typeof isStructurallySupporterCard === 'function'
    && isStructurallySupporterCard(card)
    && isSupporterHardCapReached(card.owner)) return false;
  if(typeof isAchillesAdaptiveToken === 'function' && isAchillesAdaptiveToken(card)) return true;
  // Lina free-set: always playable
  if(emeraldChildrenFreeSetLocal(card,card.owner) || card.counters?.chauffeurFreeSet || (G._linaFreeIids && G._linaFreeIids.has(card.iid))) return true;
  if(typeof isCardSupporterForRules === 'function' ? isCardSupporterForRules(card, card.owner) : card.type==='Supporter') {
    const defenseInDepthReady = (Array.isArray(G._bh24DefenseInDepth)
      && G._bh24DefenseInDepth[card.owner]
      && Number(G._bh24DefenseInDepth[card.owner].remaining || 0) > 0)
      || (Array.isArray(G._phase7Statuses) && G._phase7Statuses.some(function(status){
        return status && status.type === 'NEXT_SUPPORTER_SET_EXEMPT'
          && Number(status.playerIndex) === Number(card.owner)
          && Number(status.remaining || 0) > 0;
      }));
    const max=Math.min(SUPPORTER_HARD_TURN_CAP,G.maxSupportsPerTurn+G.extraSupportsThisTurn);
    if(!G.majaEffectThisTurn && !defenseInDepthReady && G.supportsPlacedThisTurn>=max) return false;
  }
  return true;
}

function isSupporterLimitReachedForCard(card) {
  if(!card) return false;
  if(typeof isStructurallySupporterCard === 'function'
    && isStructurallySupporterCard(card)
    && isSupporterHardCapReached(card.owner)) return true;
  if(!(typeof isCardSupporterForRules === 'function' ? isCardSupporterForRules(card, card.owner) : card.type === 'Supporter')) return false;
  if(typeof isAchillesAdaptiveToken === 'function' && isAchillesAdaptiveToken(card)) return false;
  if(G.phase !== 'main') return false;
  if(emeraldChildrenFreeSetLocal(card,card.owner) || card.counters?.chauffeurFreeSet || (G._linaFreeIids && G._linaFreeIids.has(card.iid))) return false;
  if(G.majaEffectThisTurn) return false;
  const defenseInDepthReady = (Array.isArray(G._bh24DefenseInDepth)
    && G._bh24DefenseInDepth[card.owner]
    && Number(G._bh24DefenseInDepth[card.owner].remaining || 0) > 0)
    || (Array.isArray(G._phase7Statuses) && G._phase7Statuses.some(function(status){
      return status && status.type === 'NEXT_SUPPORTER_SET_EXEMPT'
        && Number(status.playerIndex) === Number(card.owner)
        && Number(status.remaining || 0) > 0;
    }));
  if(defenseInDepthReady) return false;
  const max = Math.min(SUPPORTER_HARD_TURN_CAP, G.maxSupportsPerTurn + G.extraSupportsThisTurn);
  return G.supportsPlacedThisTurn >= max;
}

function renderZoneScores() {
  const zs=document.getElementById('zscore');
  if(zs) zs.innerHTML='';
  if(!G._prevZoneScores) G._prevZoneScores = {};
  if(!G._zoneScoreRenderSigs) G._zoneScoreRenderSigs = {};
  for(let z=0;z<3;z++){
    const s0=getCachedZoneScore(z,0),s1=getCachedZoneScore(z,1);
    const ctrl=s0>s1?0:s1>s0?1:-1;
    const concealed=typeof isBh21ViewerConcealed==='function'&&isBh21ViewerConcealed(getPerspectivePlayerIndex());
    const visibleCtrl=concealed?-1:ctrl;
    const el=document.querySelector('#board .zone[data-zone="'+z+'"] .zone-score-card');
    const zoneEl=document.querySelector('#board .zone[data-zone="'+z+'"]');
    if(el){
      const scoreTip = getZoneScoreTooltip(z, s0, s1);
      const sig = [s0, s1, visibleCtrl, scoreTip, concealed?1:0].join('|');
      if(el.dataset.zoneScoreSignature !== sig) {
        el.dataset.zoneScoreSignature = sig;
        G._zoneScoreRenderSigs[z] = sig;
        el.className='zone-score-card'+(visibleCtrl>=0?' ctrl':'');
        el.removeAttribute('title');
        el.setAttribute('aria-label', scoreTip);
        el.dataset.tooltip = scoreTip;
        el.innerHTML=renderZoneScoreMarkup(z,s0,s1,ctrl);
      }
    }
    if(zoneEl){
      zoneEl.classList.toggle('zone-p1', visibleCtrl===0);
      zoneEl.classList.toggle('zone-p2', visibleCtrl===1);
      zoneEl.classList.toggle('zone-tied', visibleCtrl<0);
    }
    // Check for control change
    if(!G._prevZoneCtrl) G._prevZoneCtrl = {};
    const prevCtrl = G._prevZoneCtrl[z];
    if(prevCtrl !== undefined && prevCtrl !== ctrl && ctrl >= 0){
      // Control just gained — trigger flash
      if(el){
        el.classList.add('control-gained');
        setTimeout(()=>el.classList.remove('control-gained'), 1000);
      }
    }
    G._prevZoneCtrl[z] = ctrl;
    // Check for change vs previous
    const prev0 = G._prevZoneScores['z'+z+'_0'];
    const prev1 = G._prevZoneScores['z'+z+'_1'];
    if(el && prev0!==undefined && prev0!==s0){
      const delta = s0 - prev0;
      spawnFloater(el, delta, 'p1');
    }
    if(el && prev1!==undefined && prev1!==s1){
      const delta = s1 - prev1;
      spawnFloater(el, delta, 'p2');
    }
    G._prevZoneScores['z'+z+'_0']=s0;
    G._prevZoneScores['z'+z+'_1']=s1;
  }
}

function spawnFloater(parentEl, delta, color){
  if(delta===0) return;
  const f = document.createElement('div');
  f.className='fate-floater '+(delta>0?'up':'down')+' '+(color||'');
  f.textContent = (delta>0?'+':'')+delta;
  const rect = parentEl.getBoundingClientRect();
  f.style.position = 'fixed';
  f.style.left = (rect.left + rect.width / 2) + 'px';
  f.style.top = (rect.top + rect.height / 2) + 'px';
  f.style.zIndex = '9999';
  document.body.appendChild(f);
  setTimeout(()=>f.remove(), 1500);
}

function updateTopBar() {
  const cp=G.currentPlayer;
  const isAITurn = G.aiEnabled && (G.currentPlayer===G.aiPlayer || G._aiRunning);
  const perspectivePlayer = typeof getPerspectivePlayerIndex === 'function' ? getPerspectivePlayerIndex() : 0;
  const perspectiveOpponent = 1 - perspectivePlayer;
  const isOwnTurn = cp === perspectivePlayer;
  const displayName = isOwnTurn ? 'Your' : 'Opponent';
  const turnText = "Turn "+G.turn+"/"+G.maxTurns+" - "+displayName+" Turn";
  const hudTurnText = 'Turn '+G.turn+'/'+G.maxTurns;
  const hudPlayerText = (G._fourPlayer || G._fourPlayerOnline) ? (G.currentPlayer===0?"Allied Turn":"Headmaster's Turn") : isOwnTurn?"It's Your Turn!":"Opponent's Turn";
  const shellSig = [
    cp, G.turn, G.maxTurns, G.phase || '',
    isAITurn ? 1 : 0, isOwnTurn ? 1 : 0,
    displayName, hudTurnText, hudPlayerText
  ].join('|');
  if(shellSig !== _lastTopBarShellSignature){
    _lastTopBarShellSignature = shellSig;
    const gameScreen = document.getElementById('s-game');
    if(gameScreen){
      gameScreen.classList.toggle('ai-turn', isAITurn);
      gameScreen.classList.toggle('human-turn', !isAITurn);
      gameScreen.classList.toggle('own-turn', isOwnTurn);
      gameScreen.classList.toggle('opponent-turn', !isOwnTurn);
    }
    const curEl = document.getElementById('tp-cur');
    if(curEl && curEl.textContent !== turnText) {
      curEl.textContent = turnText;
      curEl.classList.toggle('turn-title-long', turnText.length > 34);
      curEl.classList.toggle('turn-title-xlong', turnText.length > 46);
    }
    const hudTurn = document.getElementById('turn-hud-turn');
    if(hudTurn && hudTurn.textContent !== hudTurnText) hudTurn.textContent = hudTurnText;
    const hudPlayer = document.getElementById('turn-hud-player');
    if(hudPlayer && hudPlayer.textContent !== hudPlayerText) hudPlayer.textContent = hudPlayerText;
    const phaseEl = document.getElementById('tp-phase');
    if(phaseEl && phaseEl.textContent) phaseEl.textContent='';
    const endBtn = document.getElementById('btn-end-turn');
    if(endBtn){
      if(endBtn.disabled !== isAITurn) endBtn.disabled = isAITurn;
      const btnText = isAITurn ? 'AI Thinking...' : 'End Turn';
      if(endBtn.textContent !== btnText) endBtn.textContent = btnText;
    }
    if(typeof maybeShowSealCheckpointTurnBanner === 'function') maybeShowSealCheckpointTurnBanner();
  }
  const bannerSig = getPlayerBannersSignature(cp, perspectivePlayer);
  if(bannerSig !== _lastPlayerBannersSignature){
    _lastPlayerBannersSignature = bannerSig;
    updatePlayerBanners();
  } else {
    updatePlayerBannerActiveTurn(perspectivePlayer, perspectiveOpponent);
  }
  normalizeActionBarLayout();
  const effectsSig = getTopBarEffectsSourceSignature();
  if(effectsSig !== _lastTopBarEffectsSourceSignature){
    _lastTopBarEffectsSourceSignature = effectsSig;
    renderTopbarEffects();
  }
  if(typeof window.renderMoralePressureHud === 'function') window.renderMoralePressureHud();
}


function showRiveraStatusBanner(aff, turnsLeft, owner) {
  const existing = document.getElementById('rivera-status-banner');
  if(existing) existing.remove();
  return; // Rivera should use only the existing golden topbar status pill.
}


function showBerkeleyStatusBanner(zone, owner) {
  // No floating popup; Berkeley is represented by the existing topbar status pill.
}

function showBusserStatusBanner(card, moves, owner) {
  const turns = Math.max(0, Number(moves) || 0);
  const effectCard = (typeof CARDS !== 'undefined' && Array.isArray(CARDS)) ? CARDS.find(c => c.id === '69') : null;
  const name = card && card.name ? card.name : 'Selected card';
  if(typeof renderTopbarEffects === 'function') renderTopbarEffects();
  const initiatorMorale=window.FATE_PRESSURE_CARD_REWORKS_ENABLED===true&&String(card&&card.id||'')==='69';
  if(typeof toast === 'function') toast(initiatorMorale?'Corner! Behind!: Initiator effects recover 10 Morale this turn.':name + ' can move to adjacent zones' + (turns ? ' (' + turns + ' turn' + (turns === 1 ? '' : 's') + ' remaining)' : '') + '.');
  try {
    window.__fateLastBusserStatusBanner = {
      cardName:name,
      cardId:String(card && card.id || ''),
      sourceName:effectCard ? effectCard.name : 'Breakfast Republic Busser',
      text:initiatorMorale?'For this turn, every Initiator effect you activate recovers 10 Morale.':'Adjacent-zone movement is available once per turn.',
      turnsLeft:turns,
      owner:coerceStatusOwner(owner, typeof G !== 'undefined' && G ? G.currentPlayer : 0),
      at:Date.now()
    };
  } catch(e) {}
}

function coerceStatusOwner(value, fallback) {
  const num = Number(value);
  if(Number.isFinite(num) && (num === 0 || num === 1)) return num;
  return fallback;
}

let _topbarEffectsLastHtml = null;
let _effectTooltipPortal = null;
let _effectTooltipGlobalCleanupBound = false;
const TOPBAR_STATUS_TARGET_VISIBLE = 4;
const TOPBAR_STATUS_OVERFLOW_WIDTH = 116;
const TOPBAR_STATUS_FLEX_MIN_WIDTH = 92;

function clearNodeChildren(node) {
  if(!node) return;
  while(node.firstChild) node.removeChild(node.firstChild);
}

function getEffectTooltipPortal() {
  if(_effectTooltipPortal && _effectTooltipPortal.isConnected) return _effectTooltipPortal;
  _effectTooltipPortal = document.createElement('div');
  _effectTooltipPortal.className = 'effect-pill-tooltip effect-tooltip-portal';
  _effectTooltipPortal.setAttribute('aria-hidden', 'true');
  document.body.appendChild(_effectTooltipPortal);
  return _effectTooltipPortal;
}

function hideEffectTooltipPortal() {
  if(!_effectTooltipPortal) return;
  _effectTooltipPortal.className = 'effect-pill-tooltip effect-tooltip-portal';
  _effectTooltipPortal.classList.remove('is-visible');
  _effectTooltipPortal.style.display = 'none';
  _effectTooltipPortal.style.opacity = '0';
  _effectTooltipPortal.style.visibility = 'hidden';
  _effectTooltipPortal.innerHTML = '';
  _effectTooltipPortal.removeAttribute('data-side');
}

function bindEffectTooltipGlobalCleanup() {
  if(_effectTooltipGlobalCleanupBound) return;
  _effectTooltipGlobalCleanupBound = true;
  document.addEventListener('pointermove', function(ev) {
    if(!_effectTooltipPortal || _effectTooltipPortal.style.display === 'none') return;
    var pill = ev.target && ev.target.closest ? ev.target.closest('.effect-pill') : null;
    if(!pill) hideEffectTooltipPortal();
  }, {passive:true});
  window.addEventListener('blur', hideEffectTooltipPortal);
  document.addEventListener('visibilitychange', function(){
    if(document.hidden) hideEffectTooltipPortal();
  });
}

function positionEffectTooltipPortal(portal, pill, container) {
  if(!portal || !pill) return;
  var rect = pill.getBoundingClientRect();
  var tipW = 260;
  var tipH = Math.max(150, portal.offsetHeight || 170);
  var t = rect.bottom + 6;
  var l = rect.left;
  if(container && container.id === 'tp-status-right') l = rect.right - tipW;
  if(l + tipW > window.innerWidth - 8) l = window.innerWidth - tipW - 8;
  if(l < 8) l = 8;
  if(t + tipH > window.innerHeight - 8) t = rect.top - tipH - 6;
  if(t < 8) t = 8;
  portal.style.top = t + 'px';
  portal.style.left = l + 'px';
}

function ensureEffectTooltipPositioning(container) {
  if(!container || container.dataset.tooltipPositioningBound === '1') return;
  container.dataset.tooltipPositioningBound = '1';
  bindEffectTooltipGlobalCleanup();
  container.addEventListener('mouseover', function(ev) {
    var pill = ev.target && ev.target.closest ? ev.target.closest('.effect-pill') : null;
    if(!pill || !container.contains(pill)) return;
    if(pill.classList.contains('effect-pill-overflow')) {
      hideEffectTooltipPortal();
      return;
    }
    var tip = pill.querySelector('.effect-pill-tooltip');
    if(!tip || !tip.textContent.trim()) {
      hideEffectTooltipPortal();
      return;
    }
    var portal = getEffectTooltipPortal();
    var sideClass = pill.classList.contains('effect-pill-opp') ? ' effect-pill-opp' : ' effect-pill-mine';
    portal.className = 'effect-pill-tooltip effect-tooltip-portal is-visible' + sideClass;
    portal.innerHTML = tip.innerHTML;
    portal.dataset.side = container.id === 'tp-status-right' ? 'right' : 'left';
    portal.style.display = 'block';
    portal.style.opacity = '1';
    portal.style.visibility = 'visible';
    positionEffectTooltipPortal(portal, pill, container);
  });
  container.addEventListener('mousemove', function(ev) {
    var pill = ev.target && ev.target.closest ? ev.target.closest('.effect-pill') : null;
    if(!pill || !container.contains(pill) || !_effectTooltipPortal || _effectTooltipPortal.style.display === 'none') return;
    if(pill.classList.contains('effect-pill-overflow')) {
      hideEffectTooltipPortal();
      return;
    }
    positionEffectTooltipPortal(_effectTooltipPortal, pill, container);
  });
  container.addEventListener('mouseout', function(ev) {
    var pill = ev.target && ev.target.closest ? ev.target.closest('.effect-pill') : null;
    if(!pill || !container.contains(pill)) return;
    if(ev.relatedTarget && pill.contains(ev.relatedTarget)) return;
    hideEffectTooltipPortal();
  });
}

function createEffectPillNode() {
  var pill = document.createElement('div');
  var icon = document.createElement('span');
  var label = document.createElement('span');
  var tip = document.createElement('div');
  var header = document.createElement('div');
  var name = document.createElement('span');
  var ability = document.createElement('span');
  var effect = document.createElement('div');
  var owner = document.createElement('div');
  icon.className = 'effect-pill-icon';
  label.className = 'effect-pill-label';
  tip.className = 'effect-pill-tooltip';
  header.className = 'ept-header';
  name.className = 'ept-name';
  ability.className = 'ept-ability';
  effect.className = 'ept-effect';
  owner.className = 'ept-owner';
  header.appendChild(name);
  header.appendChild(ability);
  tip.appendChild(header);
  tip.appendChild(effect);
  tip.appendChild(owner);
  pill.appendChild(icon);
  pill.appendChild(label);
  pill.appendChild(tip);
  return pill;
}

function getStatusOverflowIcon() {
  return '<svg class="effect-overflow-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' +
    '<path d="M5 7.5h14M5 12h14M5 16.5h14"/>' +
    '<path d="M3.5 7.5h.01M3.5 12h.01M3.5 16.5h.01"/>' +
  '</svg>';
}

function formatStatusOverflowEffects(effects) {
  const safeEffects = Array.isArray(effects) ? effects : [];
  return safeEffects.map(function(e) {
    return [
      e && e.label || '',
      e && e.cardName || '',
      e && e.cardAbility || '',
      e && e.cardEffect || '',
      e && e.printedEffect || '',
      e && e.extraClass || '',
      e && e.icon || '',
      e && e.sourceIid || '',
      e && e.statusInstanceKey || '',
      e && e.turnsLeft || ''
    ].join('|');
  }).join('||');
}

function formatStatusEffectCopyForSide(text, side) {
  let value = String(text || '');
  if(side !== 'right') return value;
  value = value.replace(/\bfrom your deck\b/gi, "from opponent's deck");
  value = value.replace(/\byour deck\b/gi, "opponent's deck");
  value = value.replace(/\bfrom your hand\b/gi, "from opponent's hand");
  value = value.replace(/\byour hand\b/gi, "opponent's hand");
  value = value.replace(/\byour discard pile\b/gi, "opponent's discard pile");
  value = value.replace(/\byour discard\b/gi, "opponent's discard");
  value = value.replace(/\byour opponent\b/gi, 'you');
  value = value.replace(/\bopponent's next turn\b/gi, 'your next turn');
  value = value.replace(/\bopponent draw-phase\b/gi, 'your draw-phase');
  return value;
}

function findStatusEffectSourceCard(entry) {
  if(!entry || !Array.isArray(CARDS)) return null;
  const cardName = String(entry.cardName || '');
  const ability = String(entry.cardAbility || entry.label || '');
  return CARDS.find(function(card) {
    return card && ((cardName && card.name === cardName) || (ability && card.ability === ability));
  }) || null;
}

function getStatusEntryPrintedEffect(entry) {
  const explicit = entry && entry.printedEffect ? String(entry.printedEffect) : '';
  if(explicit) return explicit;
  const sourceCard = findStatusEffectSourceCard(entry);
  return sourceCard && sourceCard.effect ? String(sourceCard.effect) : '';
}

function normalizeStatusEffectText(text) {
  return String(text || '').replace(/\s+/g, ' ').trim();
}

function measuredTopbarStatusWidth(container, count) {
  if(!container || count <= 0) return 0;
  const children = Array.from(container.children || []).slice(0, count);
  const style = typeof getComputedStyle === 'function' ? getComputedStyle(container) : null;
  const gap = style ? (parseFloat(style.columnGap || style.gap) || 0) : 0;
  return children.reduce(function(total, child) {
    const rect = child && child.getBoundingClientRect ? child.getBoundingClientRect() : null;
    return total + Math.ceil(rect && rect.width ? rect.width : (child && child.offsetWidth ? child.offsetWidth : 142));
  }, 0) + Math.max(0, children.length - 1) * gap;
}

function measuredTopbarStatusGap(container) {
  const style = container && typeof getComputedStyle === 'function' ? getComputedStyle(container) : null;
  return style ? (parseFloat(style.columnGap || style.gap) || 0) : 0;
}

function measuredTopbarChildWidth(container, index) {
  const child = container && container.children ? container.children[index] : null;
  if(!child) return 142;
  const rect = child.getBoundingClientRect ? child.getBoundingClientRect() : null;
  return Math.ceil(rect && rect.width ? rect.width : (child.offsetWidth || 142));
}

function getTopbarStatusAvailableWidth(container, side, horizontalPadding) {
  if(!container) return 0;
  const base = Math.max(0, Math.floor(container.clientWidth - (Number(horizontalPadding) || 0)));
  if(!container.getBoundingClientRect || typeof window === 'undefined') return base;
  const rect = container.getBoundingClientRect();
  const safeMargin = 8;
  const viewportWidth = Math.max(0, Number(window.innerWidth) || 0);
  const viewportRoom = side === 'left'
    ? Math.max(0, Math.floor(rect.right - safeMargin))
    : Math.max(0, Math.floor(viewportWidth - rect.left - safeMargin));
  return Math.max(0, Math.min(base, viewportRoom));
}

function cloneTopbarStatusEffect(entry, extra) {
  return Object.assign({}, entry || {}, extra || {});
}

function fitTopbarStatusTail(effects, container, visibleCount, availableWidth, includeOverflow) {
  if(!visibleCount) {
    const width = includeOverflow ? TOPBAR_STATUS_OVERFLOW_WIDTH : 0;
    return width <= availableWidth ? [] : null;
  }
  const gap = measuredTopbarStatusGap(container);
  const prefixCount = Math.max(0, visibleCount - 1);
  const prefixWidth = measuredTopbarStatusWidth(container, prefixCount);
  const gapBeforeTail = prefixCount > 0 ? gap : 0;
  const gapBeforeOverflow = includeOverflow ? gap : 0;
  const reservedOverflow = includeOverflow ? TOPBAR_STATUS_OVERFLOW_WIDTH : 0;
  const remainingForTail = Math.floor(availableWidth - prefixWidth - gapBeforeTail - gapBeforeOverflow - reservedOverflow);
  if(remainingForTail < TOPBAR_STATUS_FLEX_MIN_WIDTH) return null;
  const shown = effects.slice(0, visibleCount).map(function(e){ return cloneTopbarStatusEffect(e); });
  const tail = shown[shown.length - 1];
  const measuredTail = measuredTopbarChildWidth(container, visibleCount - 1);
  if(tail && measuredTail > remainingForTail) {
    tail.extraClass = String(tail.extraClass || '').replace(/\s*effect-pill-flex-tail\b/g, '') + ' effect-pill-flex-tail';
    tail.maxWidth = remainingForTail;
    tail.flexTail = true;
  }
  return shown;
}

function compactTopbarStatusEffects(effects, side, container) {
  const list = Array.isArray(effects) ? effects : [];
  if(list.length <= 1) return list.slice();

  const containerStyle = container && typeof getComputedStyle === 'function' ? getComputedStyle(container) : null;
  const horizontalPadding = containerStyle
    ? (parseFloat(containerStyle.paddingLeft) || 0) + (parseFloat(containerStyle.paddingRight) || 0)
    : 0;
  const availableWidth = container
    ? getTopbarStatusAvailableWidth(container, side, horizontalPadding)
    : 0;
  const allWidth = measuredTopbarStatusWidth(container, list.length);
  if(availableWidth > 0 && allWidth <= availableWidth) return list.slice();

  if(availableWidth > 0) {
    const allWithFlexibleTail = fitTopbarStatusTail(list, container, list.length, availableWidth, false);
    if(allWithFlexibleTail) return allWithFlexibleTail;
  }

  let visibleCount = Math.min(TOPBAR_STATUS_TARGET_VISIBLE, list.length - 1);
  if(availableWidth > 0) {
    while(visibleCount > 0) {
      const flexibleShown = fitTopbarStatusTail(list, container, visibleCount, availableWidth, true);
      if(flexibleShown) break;
      visibleCount--;
    }
    while(visibleCount < list.length - 1) {
      const nextFlexibleShown = fitTopbarStatusTail(list, container, visibleCount + 1, availableWidth, true);
      if(!nextFlexibleShown) break;
      visibleCount++;
    }
  }
  const shown = (availableWidth > 0 && fitTopbarStatusTail(list, container, visibleCount, availableWidth, true)) || list.slice(0, visibleCount);
  const hidden = list.slice(visibleCount);
  shown.push({
    isOverflow: true,
    overflowEffects: hidden,
    overflowSide: side,
    icon: getStatusOverflowIcon(),
    label: '+' + hidden.length + ' Effects',
    cardName: side === 'left' ? 'Your Active Effects' : "Opponent's Active Effects",
    cardAbility: 'Status Summary',
    cardEffect: hidden.map(function(e){ return e && e.label ? e.label : e && e.cardName ? e.cardName : 'Effect'; }).join(', '),
    owner: side === 'left' ? getPerspectivePlayerIndex() : 1 - getPerspectivePlayerIndex(),
    extraClass: 'effect-pill-overflow',
    overflowSig: formatStatusOverflowEffects(hidden)
  });
  return shown;
}

let _statusEffectOverflowDropdown = null;
let _statusEffectOverflowAnchor = null;
let _statusEffectOverflowCloseTimer = 0;

function closeStatusEffectOverflowDropdown() {
  if(_statusEffectOverflowCloseTimer) {
    clearTimeout(_statusEffectOverflowCloseTimer);
    _statusEffectOverflowCloseTimer = 0;
  }
  if(_statusEffectOverflowAnchor) _statusEffectOverflowAnchor.setAttribute('aria-expanded', 'false');
  if(_statusEffectOverflowDropdown) _statusEffectOverflowDropdown.remove();
  _statusEffectOverflowDropdown = null;
  _statusEffectOverflowAnchor = null;
}

function cancelStatusEffectOverflowClose() {
  if(_statusEffectOverflowCloseTimer) {
    clearTimeout(_statusEffectOverflowCloseTimer);
    _statusEffectOverflowCloseTimer = 0;
  }
}

function scheduleStatusEffectOverflowClose() {
  cancelStatusEffectOverflowClose();
  _statusEffectOverflowCloseTimer = setTimeout(function(){
    _statusEffectOverflowCloseTimer = 0;
    closeStatusEffectOverflowDropdown();
  }, 140);
}

function positionStatusEffectOverflowDropdown(dropdown, anchor, side) {
  if(!dropdown || !anchor || !anchor.isConnected) return;
  const anchorRect = anchor.getBoundingClientRect();
  const width = Math.min(430, Math.max(300, window.innerWidth - 24));
  dropdown.style.width = width + 'px';
  const measured = dropdown.getBoundingClientRect();
  let left = side === 'right' ? anchorRect.right - width : anchorRect.left;
  left = Math.max(12, Math.min(window.innerWidth - width - 12, left));
  let top = anchorRect.bottom + 9;
  if(top + measured.height > window.innerHeight - 12) top = Math.max(12, anchorRect.top - measured.height - 9);
  dropdown.style.left = Math.round(left) + 'px';
  dropdown.style.top = Math.round(top) + 'px';
}

function trimStatusOverflowActiveLead(effect, effectName) {
  let text = String(effect || '').trim();
  const name = String(effectName || '').trim();
  if(!text || !name) return text;
  const escapedName = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return text.replace(new RegExp('^' + escapedName + '\\s+is\\s+active\\s*:\\s*', 'i'), '').trim();
}

function showStatusEffectOverflowDropdown(effects, side, anchor) {
  const list = Array.isArray(effects) ? effects : [];
  if(!list.length || !anchor) return;
  cancelStatusEffectOverflowClose();
  if(_statusEffectOverflowAnchor === anchor && _statusEffectOverflowDropdown) {
    positionStatusEffectOverflowDropdown(_statusEffectOverflowDropdown, anchor, side);
    return;
  }
  closeStatusEffectOverflowDropdown();
  const ownerLabel = side === 'left' ? 'Your additional effects' : "Opponent's additional effects";
  const sideClass = side === 'left' ? 'effect-pill-mine' : 'effect-pill-opp';
  const rows = list.map(function(e) {
    const icon = e && e.icon ? e.icon : getStatusOverflowIcon();
    const effectName = e && (e.cardAbility || e.label) ? (e.cardAbility || e.label) : 'Active Effect';
    const sourceName = e && e.cardName ? e.cardName : 'Card Effect';
    const formattedEffect = e && (e.cardEffect || e.label)
      ? formatStatusEffectCopyForSide(e.cardEffect || e.label, side)
      : 'This effect is currently active.';
    const effect = trimStatusOverflowActiveLead(formattedEffect, effectName);
    const printedEffect = formatStatusEffectCopyForSide(getStatusEntryPrintedEffect(e), side);
    const showPrinted = printedEffect && normalizeStatusEffectText(printedEffect) !== normalizeStatusEffectText(effect);
    const turnsLeft = e && e.turnsLeft != null && e.turnsLeft !== ''
      ? String(e.turnsLeft) + ' turn' + (Number(e.turnsLeft) === 1 ? '' : 's') + ' left'
      : '';
    const extraClass = e && e.extraClass ? String(e.extraClass) : '';
    return '<div class="status-overflow-dropdown-row">' +
      '<div class="status-overflow-banner effect-pill ' + sideClass + (extraClass ? ' ' + extraClass : '') + '">' +
        '<span class="effect-pill-icon status-overflow-dropdown-icon">' + icon + '</span>' +
        '<span class="status-overflow-title">' + escapeHtml(effectName) + '</span>' +
        (turnsLeft ? '<span class="status-overflow-duration">' + escapeHtml(turnsLeft) + '</span>' : '') +
        '<div class="status-overflow-dropdown-effect">' + escapeHtml(effect) + '</div>' +
        (showPrinted ? '<div class="status-overflow-dropdown-printed" title="' + escapeHtml(printedEffect) + '"></div>' : '') +
      '</div>' +
    '</div>';
  }).join('');
  const dropdown = document.createElement('div');
  dropdown.id = 'status-effect-overflow-dropdown';
  dropdown.className = 'status-overflow-dropdown status-overflow-dropdown-' + side;
  dropdown.setAttribute('role', 'dialog');
  dropdown.setAttribute('aria-label', ownerLabel);
  dropdown.innerHTML = '<div class="status-overflow-dropdown-head"><span>' + escapeHtml(ownerLabel) + '</span><b>' + list.length + '</b></div>' +
    '<div class="status-overflow-dropdown-list">' + rows + '</div>';
  dropdown.addEventListener('mouseenter', cancelStatusEffectOverflowClose);
  dropdown.addEventListener('mouseleave', scheduleStatusEffectOverflowClose);
  document.body.appendChild(dropdown);
  _statusEffectOverflowDropdown = dropdown;
  _statusEffectOverflowAnchor = anchor;
  anchor.setAttribute('aria-expanded', 'true');
  positionStatusEffectOverflowDropdown(dropdown, anchor, side);
  requestAnimationFrame(function(){ if(dropdown.isConnected) dropdown.classList.add('is-open'); });
}

if(typeof document !== 'undefined' && !window.__fateStatusOverflowDropdownBound) {
  window.__fateStatusOverflowDropdownBound = true;
  document.addEventListener('pointerdown', function(ev){
    if(!_statusEffectOverflowDropdown) return;
    if(_statusEffectOverflowDropdown.contains(ev.target) || (_statusEffectOverflowAnchor && _statusEffectOverflowAnchor.contains(ev.target))) return;
    closeStatusEffectOverflowDropdown();
  }, true);
  let statusResizeFrame = 0;
  window.addEventListener('resize', function(){
    closeStatusEffectOverflowDropdown();
    if(statusResizeFrame) cancelAnimationFrame(statusResizeFrame);
    statusResizeFrame = requestAnimationFrame(function(){
      statusResizeFrame = 0;
      _topbarEffectsLastHtml = null;
      if(typeof renderTopbarEffects === 'function') renderTopbarEffects();
    });
  }, {passive:true});
}

function syncEffectPills(container, effects, side) {
  if(!container) return '';
  if(!effects.length) hideEffectTooltipPortal();
  var sideClass = side === 'left' ? 'effect-pill-mine' : 'effect-pill-opp';
  var signatureParts = [];
  for(var i = 0; i < effects.length; i++) {
    var e = effects[i] || {};
    var displayEffect = formatStatusEffectCopyForSide(e.cardEffect || '', side);
    var extraClass = e.extraClass ? ' ' + e.extraClass : '';
    var sig = [
      sideClass,
      extraClass,
      e.icon || '',
      e.label || '',
      e.cardName || '',
      e.cardAbility || '',
      displayEffect,
      e.effectInstanceCount || 1,
      e.sourceIid || '',
      e.statusInstanceKey || '',
      e.isOverflow ? 'overflow' : '',
      e.overflowSig || '',
      e.flexTail ? 'flex-tail' : '',
      e.maxWidth || ''
    ].join('|');
    signatureParts.push(sig);
    var pill = container.children[i];
    if(!pill || !pill.classList || !pill.classList.contains('effect-pill')) {
      pill = createEffectPillNode();
      if(container.children[i]) container.insertBefore(pill, container.children[i]);
      else container.appendChild(pill);
    }
    if(e.isOverflow) {
      pill._statusOverflowEffects = Array.isArray(e.overflowEffects) ? e.overflowEffects.slice() : [];
      pill._statusOverflowSide = side;
      pill.setAttribute('role', 'button');
      pill.setAttribute('tabindex', '0');
      pill.setAttribute('aria-label', 'Additional active effects');
      pill.setAttribute('aria-haspopup', 'dialog');
      pill.setAttribute('aria-expanded', 'false');
      pill.onmouseenter = function() {
        hideEffectTooltipPortal();
        showStatusEffectOverflowDropdown(this._statusOverflowEffects || [], this._statusOverflowSide || side, this);
      };
      pill.onmouseleave = scheduleStatusEffectOverflowClose;
      pill.onfocus = pill.onmouseenter;
      pill.onblur = scheduleStatusEffectOverflowClose;
      pill.onclick = null;
      pill.onkeydown = function(ev) {
        if(ev && (ev.key === 'Enter' || ev.key === ' ')) {
          ev.preventDefault();
          showStatusEffectOverflowDropdown(this._statusOverflowEffects || [], this._statusOverflowSide || side, this);
        } else if(ev && ev.key === 'Escape') {
          closeStatusEffectOverflowDropdown();
        }
      };
    } else {
      pill._statusOverflowEffects = null;
      pill._statusOverflowSide = null;
      pill.removeAttribute('role');
      pill.removeAttribute('tabindex');
      pill.removeAttribute('aria-label');
      pill.removeAttribute('aria-haspopup');
      pill.removeAttribute('aria-expanded');
      pill.onmouseenter = null;
      pill.onmouseleave = null;
      pill.onfocus = null;
      pill.onblur = null;
      pill.onclick = null;
      pill.onkeydown = null;
    }
    if(pill.dataset.effectSig === sig) continue;
    pill.dataset.effectSig = sig;
    pill.dataset.effectOwner = side;
    pill.dataset.effectCardName = String(e.cardName || '');
    pill.dataset.effectAbility = String(e.cardAbility || e.label || '');
    pill.dataset.effectSourceIid = String(e.sourceIid || '');
    pill.dataset.effectStatusKey = String(e.statusInstanceKey || '');
    pill.dataset.effectCount = String(Math.max(1, Number(e.effectInstanceCount) || 1));
    pill.dataset.effectGroupClass = String(e.extraClass || '');
    pill.className = 'effect-pill ' + sideClass + extraClass;
    var iconEl = pill.querySelector('.effect-pill-icon');
    var labelEl = pill.querySelector('.effect-pill-label');
    var nameEl = pill.querySelector('.ept-name');
    var abilityEl = pill.querySelector('.ept-ability');
    var effectEl = pill.querySelector('.ept-effect');
    var ownerEl = pill.querySelector('.ept-owner');
    if(iconEl && iconEl.dataset.iconHtml !== (e.icon || '')) {
      iconEl.dataset.iconHtml = e.icon || '';
      iconEl.innerHTML = e.icon || '';
    }
    if(labelEl) labelEl.textContent = e.label || '';
    if(nameEl) nameEl.textContent = e.cardName || '';
    if(abilityEl) {
      abilityEl.textContent = e.cardAbility || '';
      abilityEl.style.display = e.cardAbility ? '' : 'none';
    }
    if(effectEl) effectEl.textContent = displayEffect;
    if(ownerEl) ownerEl.textContent = side === 'left' ? 'Your effect' : "Opponent's effect";
    if(e.maxWidth) {
      pill.style.maxWidth = Math.max(TOPBAR_STATUS_FLEX_MIN_WIDTH, Number(e.maxWidth) || TOPBAR_STATUS_FLEX_MIN_WIDTH) + 'px';
    } else {
      pill.style.maxWidth = '';
    }
  }
  while(container.children.length > effects.length) {
    container.removeChild(container.lastElementChild);
  }
  ensureEffectTooltipPositioning(container);
  return signatureParts.join('||');
}

function playerBannerSignatureFor(playerIndex) {
  const p = G.players?.[playerIndex] || {};
  const profile = G.playerProfiles && G.playerProfiles[playerIndex] || {};
  return [
    playerIndex,
    p.name || '',
    profile.name || '',
    profile.img || '',
    profile.crop || '',
    profile.elo ?? '',
    profile.wins ?? '',
    profile.losses ?? '',
    USER_PROFILE?.username || '',
    USER_PROFILE?.challengerElo || 0,
    USER_PROFILE?.elo || 0,
    USER_PROFILE?.challengerWins || 0,
    USER_PROFILE?.wins || 0,
    USER_PROFILE?.challengerLosses || 0,
    USER_PROFILE?.losses || 0
  ].join(':');
}

function getPlayerBannersSignature(currentPlayer, perspectivePlayer) {
  const myP = Number.isInteger(perspectivePlayer) ? perspectivePlayer : 0;
  const oppP = 1 - myP;
  const ai = G._selectedAI || {};
  return [
    myP,
    oppP,
    G.aiEnabled ? 1 : 0,
    G.aiDifficulty || '',
    ai.name || '',
    ai.elo || '',
    ai.img || '',
    CURRENT_MODE || '',
    playerBannerSignatureFor(myP),
    playerBannerSignatureFor(oppP)
  ].join('|');
}

function updatePlayerBannerActiveTurn(myP, oppP) {
  const sig = [myP, oppP, G.currentPlayer].join('|');
  if(sig === _lastPlayerBannerActiveSignature) return;
  _lastPlayerBannerActiveSignature = sig;
  const myBanner = document.querySelector('.my-banner');
  const oppBanner = document.querySelector('.opp-banner');
  if(myBanner) myBanner.classList.toggle('active-turn', G.currentPlayer===myP);
  if(oppBanner) oppBanner.classList.toggle('active-turn', G.currentPlayer===oppP);
}

function getTopBarEffectsSourceSignature() {
  const boardBits = [];
  if(typeof forEachBoardCard === 'function') {
    forEachBoardCard(function(c, z, r, col){
      if(!c) return;
      if(String(c.id)==='116') boardBits.push(['anarquista',c.iid,c.owner,c.faceDown?1:0,c._chaparralAmbushUsed?1:0,typeof isCardEffectSuppressed==='function'&&isCardEffectSuppressed(c)?1:0].join(':'));
      if(String(c.id)==='107'){
        boardBits.push(['anne',c.iid,c.controller??c.owner,c.faceDown?1:0,G.turn,
          JSON.stringify(c.counters?.anneDeclarations || c._anneDeclarations || [])].join(':'));
      }
      if(c.id === '20' || c.id === '07' || c.id === '50' || c.id === '51' || c.id === '56' || c.id === '67' || c.id === '71' || c.id === '87' || c.id === '99' || c.id === 'token1'){
        boardBits.push([c.iid, c.id, c.owner, c.faceDown ? 1 : 0, z, r, col, c.usesLeft ?? '', c._seculesUsed ? 1 : 0, c._pierogiTurnsRemaining ?? '', c._pierogiCreator ?? '', c._pierogiHost ?? ''].join(':'));
      }
    });
  }
  const handBits = [];
  if(G && Array.isArray(G.players)) {
    G.players.forEach(function(player, holder){
      const hand = player && Array.isArray(player.hand) ? player.hand : [];
      hand.forEach(function(c){
        if(!c) return;
        if((typeof cardActsAsPassive === 'function' ? cardActsAsPassive(c, '70') : String(c.id) === '70') && c.guerilla_transferred) {
          handBits.push(['guerilla', holder, c.iid || '', c.guerilla_owner ?? '', c.guerilla_turnsLeft ?? 0].join(':'));
        }
        if(String(c.id || '') === 'bh03' && c._bh03OpponentHand === true) {
          handBits.push(['ali', holder, c.iid || '', c._bh03TransferredFrom ?? '', c._bh03HandLimitPendingUntilTurnStart === true ? 1 : 0].join(':'));
        }
      });
    });
  }
  return [
    typeof getPerspectivePlayerIndex === 'function' ? getPerspectivePlayerIndex() : 0,
    JSON.stringify(G.blockedCells || []),
    G.oppSuppressedNextTurn ? 1 : 0,
    G.suppressTarget ?? '',
    JSON.stringify(G._westCaribNext || null),
    G.majaEffectThisTurn ? 1 : 0,
    JSON.stringify(G._majaSupportBoost || null),
    JSON.stringify(G._fortCalvinActive || []),
    G._artilleryLockedZone ?? '',
    G._artilleryLockTurnsLeft ?? '',
    G._artilleryLockOwner ?? '',
    JSON.stringify(G.erbsActive || []),
    JSON.stringify(G._riveraActiveEffects || {}),
    JSON.stringify(G._balladEffects || []),
    JSON.stringify(G._mailDeliveries || []),
    JSON.stringify(G._blameGameEffects || []),
    JSON.stringify(G._administrativeBloatEffects || []),
    JSON.stringify(G._selvaSupportBoosts || []),
    // Server-authoritative multiplayer stores durable status effects here.
    // Include the canonical collection in the render signature so a status
    // that is created or expires without changing a legacy mirror still
    // mounts/unmounts its normal production top-bar banner immediately.
    JSON.stringify(G._phase7Statuses || []),
    JSON.stringify(G._saboteurConcealment || null),
    G._saboteurCloudUntilTurn ?? "", G._saboteurCloudOwner ?? "",
    JSON.stringify(G._revolutionaryFlipGains || []),
    JSON.stringify(G._bh24DefenseInDepth || []),
    handBits.join(','),
    boardBits.join(',')
  ].join('|');
}

function showMerchantDrawSkippedBanner(playerIndex){
  const viewer=typeof getPerspectivePlayerIndex==='function'?getPerspectivePlayerIndex():0;
  if(Number(playerIndex)!==Number(viewer))return;
  const t=text=>window.FateI18n?.t(text)||text;
  let banner=document.getElementById('merchant-draw-skipped-banner');
  if(!banner){
    banner=document.createElement('div');banner.id='merchant-draw-skipped-banner';
    banner.setAttribute('role','status');banner.setAttribute('aria-live','polite');
    banner.appendChild(document.createElement('strong'));banner.appendChild(document.createElement('span'));
    document.body.appendChild(banner);
  }
  banner.children[0].textContent=t('Havano Merchant')+' — '+t('Art of the Deal');
  banner.children[1].textContent=t(G._fourPlayer && Number(playerIndex)===1?'Headmaster rule: draw 1 card instead of 2 this Draw Phase.':'Your Draw Phase draw was skipped by Art of the Deal.');
  clearTimeout(banner._hideTimer);banner.classList.add('on');
  banner._hideTimer=setTimeout(()=>banner.classList.remove('on'),4800);
}
window.showMerchantDrawSkippedBanner=showMerchantDrawSkippedBanner;
function getMerchantStatusBanners(g){
  if(!g || g.winner!=null || g._phase7Outcome)return [];
  return [0,1].flatMap(owner=>{
    const canonical=(g._phase7Statuses||[]).filter(s=>s.type==='MERCHANT_DRAW_DENIAL' && Number(s.playerIndex)===owner && (!g._fourPlayerOnline || owner===1 || s.seatId==null || s.seatId===(window.getFourPlayerStatusSeat?.()??g._fourPlayerOnline.seatId)));
    const remaining=canonical.length?canonical.reduce((sum,s)=>sum+Math.max(0,Number(s.remainingDrawPhases)||0),0):g._phase7CurrentMultiplayer?0:Number(g.players?.[owner]?._merchantDrawPhases)||0;
    if(remaining<=0)return [];
    return [{icon:getStatusEffectIcon('merchant_bargain'),label:'Art of the Deal',cardName:'Havano Merchant',cardAbility:'Art of the Deal',cardEffect:(g._fourPlayer || g._fourPlayerOnline) && owner===1?'Headmaster rule: draw 1 card instead of 2 for the next '+remaining+' Draw Phase'+(remaining===1?'':'s')+'. Card effects can still draw cards.':remaining===1?'Skip your next Draw Phase draw. Card effects can still draw cards.':'Skip your next '+remaining+' Draw Phase draws. Card effects can still draw cards.',owner,extraClass:'effect-pill-chaparral',statusInstanceKey:'merchant:'+owner+':'+remaining}];
  });
}
function getSaboteurStatusBanner(g){
  if(!g || g.winner!=null || g._phase7Outcome)return null;
  const canonical=(g._phase7Statuses||[]).find(s=>s.type==='SABOTEUR_FIELD_VEIL');
  const veil=g._saboteurConcealment;
  const owner=veil?.active?veil.owner:canonical?canonical.playerIndex:g._saboteurCloudOwner;
  const until=veil?.active?veil.untilTurn:canonical?canonical.untilTurn:g._saboteurCloudUntilTurn;
  const remaining=Number(until)-Number(g.turn)+1;
  if(![0,1].includes(Number(owner)) || !Number.isFinite(remaining) || remaining<=0)return null;
  return {icon:getStatusEffectIcon('covert_moon'),label:'Covert Operations',cardName:'Anarquista Saboteur',cardAbility:'Covert Operations',cardEffect:'Your card actions are concealed.',owner:Number(owner),turnsLeft:remaining,extraClass:'effect-pill-chaparral',statusInstanceKey:'saboteur:'+owner};
}

function renderTopbarEffects() {
  const bar = document.getElementById('topbar-effects');
  const leftBar = document.getElementById('tp-status-left');
  const rightBar = document.getElementById('tp-status-right');
  const statusDock = document.getElementById('game-status-dock');
  const statusLeft = document.getElementById('game-status-left');
  const statusRight = document.getElementById('game-status-right');
  // Clear old central effects bar; effects now live in left/right.
  clearNodeChildren(bar);

  if(!leftBar || !rightBar) return;

  // Determine who "I" am and who the opponent is
  const myP = getPerspectivePlayerIndex();
  const oppP = 1 - myP;

  // Collect all active effects with ownership
  if(typeof normalizeRiveraEffects === 'function') normalizeRiveraEffects();
  const allEffects = [];
  allEffects.push(...getMerchantStatusBanners(G));
  for(const owner of [0,1]){
    if(G._timeStopSide!==owner && !(G._phase7Statuses||[]).some(st=>st.type==='TIME_STOP' && st.playerIndex===owner))continue;
    const boss=(G._fourPlayer||G._fourPlayerOnline)&&owner===1;
    allEffects.push({owner,icon:getStatusEffectIcon('time_stop'),label:'Time Stop',cardName:'Sorcerer of Curses (Sasabiki)',cardAbility:'Time Stop',
      cardEffect:(boss?'Draw one fewer card':'Skip the next normal draw')+' and skip timed card effects next turn.',
      extraClass:'effect-pill-chaparral',statusInstanceKey:'time-stop:'+owner});
  }
  allEffects.push(...(window.getYachimataBanners?.()||[]));
  if(G._fourPlayer && G.players[0]?._emeraldDrawPhaseLocked)allEffects.push({icon:getStatusEffectIcon('emerald-draw-lock'),label:'Draw Phase Locked',cardName:'The Children with Emerald Eyes',cardAbility:'Draw Phase Locked',cardEffect:'This ally cannot draw during their Draw Phase. Other card effects can still draw cards.',owner:0,extraClass:'effect-pill-chaparral'});
  const saboteurBanner=getSaboteurStatusBanner(G);
  if(saboteurBanner)allEffects.push(saboteurBanner);

  for(const status of G._revolutionaryFlipGains || []){
    if(status.turn !== G.turn) continue;
    allEffects.push({icon:getStatusEffectIcon('revolutionary_spirit'),label:'The Revolution Victorious!',cardName:'Caribbea Revolutionary',cardAbility:'The Revolution Victorious!',cardEffect:'For the rest of this turn, your cards that flip face up gain 4 Fate permanently.',owner:status.owner,sourceIid:status.sourceIid,extraClass:'effect-pill-revolutionary-spirit',turnsLeft:1,statusInstanceKey:'revolutionary:'+String(status.sourceIid)});
  }

  // Phase 7 owns these statuses on the authority.  Render them directly from
  // the canonical snapshot instead of requiring the retired multiplayer path
  // to rebuild a parallel collection of client-only flags.
  const selectedStatusSeat=window.getFourPlayerStatusSeat?.();
  const phase7Statuses = (Array.isArray(G && G._phase7Statuses) ? G._phase7Statuses : []).filter(status=>!G._fourPlayerOnline||status.seatId==null||status.seatId===3||status.seatId===selectedStatusSeat);
  if(!G._phase7CurrentMultiplayer && typeof getUnusedChaparralAmbusherInZone==='function'){
    for(const owner of [0,1]){
      if(phase7Statuses.some(status=>status.type==='FACE_DOWN_CONSOLIDATION_PERMISSION' && Number(status.playerIndex)===owner && Number(status.remaining)>0))continue;
      const source=getUnusedChaparralAmbusherInZone(0,owner)?.card;
      if(source)allEffects.push({icon:getStatusEffectIcon('concealed_cards'),label:'The Underground Resistance',cardName:'Anarquista Revolutionary',cardAbility:'The Underground Resistance',cardEffect:'Your next consolidation may be set face down.',owner,sourceIid:source.iid,extraClass:'effect-pill-chaparral',statusInstanceKey:'anarquista:'+owner});
    }
  }
  const phase7StatusCard = function(id){ return CARDS.find(function(card){ return String(card.id) === String(id); }); };
  const phase7StatusOwner = function(status, type, fallback){
    const sourceOwner = Number(status && status.sourceController);
    if(sourceOwner === 0 || sourceOwner === 1) return sourceOwner;
    const affected = Number(status && status.playerIndex);
    // These are controller benefits. Their canonical status does not always
    // need a sourceController for gameplay, so presentation must use the
    // affected/controller seat rather than the inverse lock-owner fallback.
    if([
      'NEXT_CHARACTER_HAND_ARRIVAL',
      'RIVERA_AFFILIATION_BONUS',
      'REVOLUTIONARY_FLIP_GAIN',
      'CONSOLIDATION_FATE_BONUS',
      'DELAYED_HAND_DELIVERY',
      'SUPPORTERS_AS_CHARACTERS',
       'SELVA_EXTRA_SUPPORTER',
       'MAJA_EXTRA_SUPPORTERS',
       'WINE_COUNTRY_GUERILLA_INFILTRATION',
       'FACE_DOWN_CONSOLIDATION_PERMISSION',
      'PERMANENT_FATE_GAIN_POTENCY',
      'NEXT_SUPPORTER_SET_EXEMPT',
       'MOVEMENT_GRANT',
       'BUSSER_INITIATOR_MORALE'
    ].includes(String(type || '').toUpperCase()) && (affected === 0 || affected === 1)) return affected;
    return affected === 0 || affected === 1 ? 1 - affected : fallback;
  };
  phase7Statuses.forEach(function(status, index){
    if(!status || typeof status !== 'object') return;
    const type = String(status.statusType || status.type || '').toUpperCase();
    const affected = Number(status.playerIndex);
    const remaining = Math.max(0, Number(status.remainingTargetTurns ?? status.remainingOwnerTurns ?? status.remaining ?? status.deliveryTurnsRemaining) || 0);
    const sourceOwner = phase7StatusOwner(status, type, myP);
    const add = function(id, icon, fallbackName, fallbackAbility, cardEffect, extraClass){
      const card = phase7StatusCard(id);
      allEffects.push({
        icon:getStatusEffectIcon(icon),
        label:card ? card.ability : fallbackAbility,
        cardName:card ? card.name : fallbackName,
        cardAbility:card ? card.ability : fallbackAbility,
        cardEffect:cardEffect,
        owner:G._fourPlayerOnline && Number.isInteger(status.seatId)?(status.seatId===3?1:0):sourceOwner,
        seatId:status.seatId,
        extraClass:extraClass || '',
        turnsLeft:remaining || undefined,
        sourceIid:status.sourceIid,
        statusInstanceKey:'phase7-status:' + String(status.statusId || status.sourceIid || type + ':' + index)
      });
    };
    if(type === 'REVOLUTIONARY_FLIP_GAIN' && Number(status.turn) === Number(G.turn)){
      add('112','revolutionary_spirit','Caribbea Revolutionary','The Revolution Victorious!','For the rest of this turn, your cards that flip face up gain 4 Fate permanently.','effect-pill-revolutionary-spirit');
      allEffects[allEffects.length-1].turnsLeft = 1;
    }else if(type === 'FORT_CALVIN_WATCHER' && remaining > 0){
      const redirect = status.characterRedirected ? 'Its Character redirect has already been used.' : 'The next revealed Character is sent to the bottom of the deck.';
      add('71', 'fort_calvin', 'Fort Calvin Watcher', 'All Eyes on the I-15', 'Reveals the next ' + remaining + ' eligible opponent Draw Phase card' + (remaining === 1 ? '' : 's') + '. ' + redirect, 'effect-pill-fort-calvin');
    }else if(type === 'SUPPORTER_EFFECTS_BLOCKED' && remaining > 0){
      add('18', 'semper', '1st US Marines', 'Semper Fidelis', 'All affected opposing Supporter effects are suppressed until the end of their next turn, including ongoing effects.', 'effect-pill-semper');
    }else if(type === 'MORALE_DAMAGE_INFLICTED_ZERO' && remaining > 0){
      const activeNow = Number(status.activeFromTurn) <= Number(G.turn);
      add('20', 'shield_wall', 'South Wind Spearman', 'Shield Wall', activeNow
        ? 'Immune to Morale Damage through the end of the opponent’s next turn. Morale payments and Desperate Reinforcement still apply.'
        : "During the affected opponent's next turn, they inflict 0 Morale Damage.", 'effect-pill-shield-wall');
    }else if(type === 'ZONE_ACTIONS_BLOCKED' && remaining > 0){
      const zone = Number.isInteger(Number(status.zone)) ? 'Zone ' + (Number(status.zone) + 1) : 'The selected zone';
      add('50', 'berkeley_lock', 'Berkeley CS Major', 'Artillery Distance', zone + ' is locked for the affected player\'s turn.', 'effect-pill-berkeley');
    }else if(type === 'LANDSCAPE_CHANGE_BLOCKED' && remaining > 0){
      // Retired Villager lock: no status display.
    }else if(type === 'NEXT_CHARACTER_HAND_ARRIVAL'){
      add('33', 'wci_bonus', 'West Caribbea Infantry', 'The West Caribbea Infantry', 'The next Character added to this player\'s hand costs 1 less Reinforcement and gains 2 Fate.', 'effect-pill-wci');
    }else if(type === 'RIVERA_AFFILIATION_BONUS' && remaining > 0){
      const aff = (typeof AFF_LABEL !== 'undefined' && AFF_LABEL[status.affiliation]) ? AFF_LABEL[status.affiliation] : String(status.affiliation || 'the declared affiliation');
      const affClass = String(status.affiliation || '').replace(/[^a-z0-9_-]/gi, '');
      add('51', 'rivera_aff', 'Rivera', "Jorge's Right Hand Man", 'Character cards set with ' + aff + ' gain ' + (Number(status.value) || 4) + ' Fate. ' + remaining + ' owner turn' + (remaining === 1 ? '' : 's') + ' remaining.', 'effect-pill-rivera' + (affClass ? ' aff-' + affClass : ''));
    }else if(type === 'RIVERA_FATE_TRANSFER' && remaining > 0 && sourceOwner === myP){
      add('104', 'private_rivera_converge', 'Rivera (Revolutionary)', 'A Brighter Future', "On the opponent's next turn, Rivera copies every other card's Fate gains, including new continuous bonuses. Original gains are kept; losses are not copied.", 'effect-pill-private-special effect-pill-rivera-revolutionary');
    }else if(type === 'CONSOLIDATION_FATE_BONUS'){
      add('87', 'ballad', 'Kvetka Svoboda', 'A Noble Effort at a Ballad', 'Your consolidations gain ' + (Number(status.value) || 3) + ' Fate permanently until you set a Supporter.', 'effect-pill-music');
    }else if(type === 'CONSOLIDATION_COST_MODIFIER' && remaining > 0){
      add(
        '97',
        'administrative_bloat',
        'Visegrad Politician',
        'Administrative Bloat',
        remaining === 1
          ? "The opponent's next consolidation costs 1 extra Reinforcement."
          : "The opponent's next " + remaining + " consolidations cost 1 extra Reinforcement.",
        'effect-pill-administrative-bloat'
      );
    }else if(type === 'DELAYED_HAND_DELIVERY' && remaining > 0){
      add('94', 'mail_delivery', 'Wodny Potok Mailman', 'Mail Delivery', 'A scheduled card will be added to hand after ' + remaining + ' owner turn' + (remaining === 1 ? '' : 's') + '.', 'effect-pill-mail');
    }else if(type === 'SUPPORTERS_AS_CHARACTERS' && remaining > 0){
      add('99', 'blame_game', 'Rozsi and Zsofia (Youth)', 'The Blame Game', 'Your Supporters are classified as Characters.', 'effect-pill-blame-game');
      // Unlike opponent-facing locks, Blame Game benefits status.playerIndex.
      // Its canonical status did not need sourceController, so the generic
      // inverse-owner fallback put a duplicate banner on the wrong side while
      // the compatibility mirror rendered the correct side.
      if(allEffects.length && (affected === 0 || affected === 1)) allEffects[allEffects.length - 1].owner = affected;
    }else if(type === 'SELVA_EXTRA_SUPPORTER' && status.activeNow === true && ((Number(status.extraSupports) || 0) > 0 || remaining > 0)){
      add('74', 'selva', 'Selva Islands Pirate', 'A New Pacifica', '+' + (Number(status.extraSupports) || 1) + ' Supporter placement this turn.', 'effect-pill-selva');
      if(allEffects.length && (affected === 0 || affected === 1)) allEffects[allEffects.length - 1].owner = affected;
    }else if(type === 'WINE_COUNTRY_GUERILLA_INFILTRATION' && remaining > 0){
      add(
        '70',
        'guerilla',
        'Wine Country Guerilla',
        'A Gun Behind Every Grapevine',
        'Wine Country Guerilla is infiltrating the opposing hand. At the start of that player\'s turn, it reduces a random eligible hand card by 3 Fate. ' + remaining + ' turn' + (remaining === 1 ? '' : 's') + ' remaining.',
        'effect-pill-guerilla'
      );
    }else if(type === 'PERMANENT_DRAW_PHASE_LOCK'){
      add('118', 'emerald-draw-lock', 'The Children with Emerald Eyes', 'Draw Phase Locked', 'You cannot draw cards during your draw phase for the rest of the game. Other card effects can still draw cards.', 'effect-pill-chaparral');
      if(allEffects.length && (affected === 0 || affected === 1)) allEffects[allEffects.length - 1].owner = affected;
    }else if(type === 'FACE_DOWN_CONSOLIDATION_PERMISSION' && remaining > 0){
      const zone = Number.isInteger(Number(status.zone)) ? 'Zone ' + (Number(status.zone) + 1) : 'this zone';
      add('116', 'concealed_cards', 'Anarquista Revolutionary', 'The Underground Resistance', 'Your next consolidation may be set face down.', 'effect-pill-chaparral');
      if(allEffects.length && (affected === 0 || affected === 1)) allEffects[allEffects.length - 1].owner = affected;
    }else if(type === 'MOVEMENT_GRANT' || type === 'BUSSER_INITIATOR_MORALE'){
      // Retired Breakfast Republic Busser statuses are deliberately invisible.
    }else if(type === 'PERMANENT_FATE_GAIN_POTENCY' && remaining > 0){
      add('bh19', 'high_t', 'Abed', 'High-T', 'Permanent Fate gain effects have doubled potency for this turn.', 'effect-pill-high-t');
      if(allEffects.length && (affected === 0 || affected === 1)) allEffects[allEffects.length - 1].owner = affected;
    }else if(type === 'NEXT_SUPPORTER_SET_EXEMPT' && remaining > 0){
      add('bh24','defense_in_depth','Leningrad 4th Rifles','Defense in Depth','The next Supporter you set ignores the ordinary set limit and gains ' + (Number(status.fateBonus) || 4) + ' Fate. The global 5-per-turn cap still applies.','effect-pill-defense-in-depth');
      if(allEffects.length && (affected === 0 || affected === 1)) allEffects[allEffects.length - 1].owner = affected;
    }else if(type === 'BH21_FATE_MORALE_CONCEALMENT' && remaining > 0){
      add('bh21','oktai_conceal','Oktai','The Vast Taklamakan','The affected opponent cannot see Fate values, Morale values or changes, hand counts, the timer, turn count, or other active status banners for ' + remaining + ' remaining turn' + (remaining === 1 ? '' : 's') + '.','effect-pill-oktai-conceal');
    }
  });
  if(G._phase7CurrentMultiplayer !== true && Array.isArray(G._bh24DefenseInDepth)){
    G._bh24DefenseInDepth.forEach(function(status, owner){
      if(!status || Number(status.remaining || 0) <= 0) return;
      const card = phase7StatusCard('bh24');
      allEffects.push({
        icon:getStatusEffectIcon('defense_in_depth'),label:card ? card.ability : 'Defense in Depth',
        cardName:card ? card.name : 'Leningrad 4th Rifles',cardAbility:'Defense in Depth',
        cardEffect:'The next Supporter you set does not contribute to the ordinary Supporter set limit and gains 4 Fate. The global 5-per-turn cap still applies.',
        owner:owner,sourceIid:status.sourceIid,extraClass:'effect-pill-defense-in-depth',
        statusInstanceKey:'bh24-defense-in-depth:' + owner
      });
    });
  }
  const jaimeSquares = Array.isArray(G?._phase7Geometry?.squareStatuses)
    ? G._phase7Geometry.squareStatuses.filter(function(status){ return String(status?.type || '') === 'MORALE_RECOVERY_SQUARE'; })
    : [];
  jaimeSquares.forEach(function(status, index){
    const card = phase7StatusCard('bh22');
    allEffects.push({
      icon:getStatusEffectIcon('heal'),label:card ? card.ability : 'A Moonlit Shore',
      cardName:card ? card.name : 'Jaime',cardAbility:card ? card.ability : 'A Moonlit Shore',
      cardEffect:card ? card.effect : 'At every Morale calculation, recover Morale equal to the Fate of the card on the selected safe-row square.',
      owner:Number(status.sourceController),sourceIid:status.sourceIid,
      extraClass:'effect-pill-jaime-heal',statusInstanceKey:'jaime-square:' + String(status.sourceIid || index)
    });
  });

  // Legacy rules keep South Wind's self-protection while it is face-up. The
  // Morale rework is a separate next-opponent-turn timed status below.
  const pressureCardReworks = window.FATE_PRESSURE_CARD_REWORKS_ENABLED === true
    || G?.gameSettings?.pressureCardReworks === true
    || G?._freePlayGameSettings?.pressureCardReworks === true;
  const fortifiedOwners = new Set();
  if(typeof forEachBoardCard === 'function') {
    forEachBoardCard(function(card, z, r, c){
      if(!card || String(card.id || '') !== '20' || isFaceDownCard(card)) return;
      if(typeof isCardEffectSuppressed === 'function' && isCardEffectSuppressed(card, z, r, c)) return;
      if(pressureCardReworks) return;
      if(card.owner === 0 || card.owner === 1) fortifiedOwners.add(card.owner);
    });
  }
  fortifiedOwners.forEach(function(owner){
    allEffects.push({
      icon:getStatusEffectIcon('shield_wall'),
      label:'Fortified',
      cardName:'South Wind Spearman',
      cardAbility:'Shield Wall',
      cardEffect:'This card is immune to opponent effects.',
      owner:owner,
      extraClass:'effect-pill-shield-wall',
      sourceIid:'south-wind-spearman:' + owner,
      statusInstanceKey:'south-wind-fortified:' + owner
    });
  });
  for(const block of (G._phase7CurrentMultiplayer ? [] : G._southWindMoraleBlocks || (G._southWindMoraleBlock?[G._southWindMoraleBlock]:[]))){
    const owner=Number(block.sourcePlayer);
    const activeNow=Number(block.activeFromTurn)<=Number(G.turn);
    allEffects.push({
      icon:getStatusEffectIcon('shield_wall'),
      label:'Shield Wall',
      cardName:'South Wind Spearman',
      cardAbility:'Shield Wall',
      cardEffect:activeNow
        ? 'Immune to Morale Damage through the end of the opponent’s next turn. Morale payments and Desperate Reinforcement still apply.'
        : "During your opponent's next turn, they inflict 0 Morale Damage.",
      owner:owner===0||owner===1?owner:myP,
      turnsLeft:1,
      extraClass:'effect-pill-shield-wall',
      sourceIid:block.sourceIid,
      statusInstanceKey:'south-wind-morale-zero:' + String(block.sourceIid || owner)
    });
  }

  for(const status of (window.getCustardStatuses?.()||[])){
    allEffects.push({icon:window.CUSTARD_CAT_ICON,label:'',cardName:'Custard (choyo)',cardAbility:'Pampered Kitty',
      cardEffect:'Your opponent cannot negate your effects this turn.',owner:Number(status.playerIndex),
      extraClass:'effect-pill-custard',turnsLeft:1,sourceIid:status.sourceIid,statusInstanceKey:'custard:'+status.playerIndex});
  }
  if(G._phase7CurrentMultiplayer !== true && Array.isArray(G._bh19HighTStatuses)){
    G._bh19HighTStatuses.forEach(function(status, index){
      if(!status || Number(status.turn) !== Number(G.turn)) return;
      const owner = Number(status.playerIndex);
      const card = phase7StatusCard('bh19');
      allEffects.push({
        icon:getStatusEffectIcon('high_t'),
        label:card ? card.ability : 'High-T',
        cardName:card ? card.name : 'Abed',
        cardAbility:card ? card.ability : 'High-T',
        cardEffect:'Permanent Fate gain effects have doubled potency for this turn.',
        owner:owner === 0 || owner === 1 ? owner : myP,
        extraClass:'effect-pill-high-t',
        turnsLeft:1,
        sourceIid:status.sourceIid,
        statusInstanceKey:'high-t:' + String(status.sourceIid || index)
      });
    });
  }
  if(G._phase7CurrentMultiplayer !== true && G._bh21Concealment && Number(G._bh21Concealment.remainingTargetTurns || 0) > 0){
    const status=G._bh21Concealment;
    const card=phase7StatusCard('bh21');
    allEffects.push({
      icon:getStatusEffectIcon('oktai_conceal'),label:card?card.ability:'The Vast Taklamakan',
      cardName:card?card.name:'Oktai',cardAbility:card?card.ability:'The Vast Taklamakan',
      cardEffect:'The affected opponent cannot see Fate values, Morale values or changes, hand counts, the timer, turn count, or other active status banners.',
      owner:Number(status.sourceController),turnsLeft:Number(status.remainingTargetTurns),
      sourceIid:status.sourceIid,extraClass:'effect-pill-oktai-conceal',statusInstanceKey:'bh21:'+String(status.sourceIid||'')
    });
  }

  // Suppression — applied BY suppressor TO suppressTarget
  if(G.oppSuppressedNextTurn && G.suppressTarget !== undefined) {
    const appliedBy = (G.suppressTarget === oppP) ? myP : oppP;
    const card = CARDS.find(c=>c.id==='18');
    allEffects.push({
      icon: getStatusEffectIcon('semper'), label: card ? card.ability : 'Semper Fidelis',
      cardName: card ? card.name : '1st US Marines',
      cardAbility: card ? card.ability : 'Semper Fidelis',
      cardEffect: card ? card.effect : 'Opponent cannot activate supporter when-set effects next turn.',
      owner: appliedBy
    });
  }

  // Blocked cells — determine owner from the card that caused each block
  if(G.blockedCells && G.blockedCells.length > 0) {
    const carolynBlocks = G.blockedCells.filter(b => b.type === 'carolyn');
    const zoeBlocks = G.blockedCells.filter(b => b.type === 'zoe');
    const blackRoseBombs = G.blockedCells.filter(b => b.type === 'blackRoseBomb' && Number(b.owner) === Number(myP));
    blackRoseBombs.forEach(function(block,index){
      const card=CARDS.find(c=>c.id==='102');
      allEffects.push({icon:getStatusEffectIcon('private_black_rose'),label:'Bomb Armed',cardName:card?card.name:'Anne Stone (Anarchist)',cardAbility:'The Black Rose',cardEffect:card?card.effect:'A hidden bomb is armed on one square.',owner:myP,sourceIid:block.sourceIid,extraClass:'effect-pill-black-rose effect-pill-private-special',statusInstanceKey:'black-rose:'+String(block.sourceIid||index)});
    });
    if(carolynBlocks.length > 0) {
      let cOwner = typeof carolynBlocks[0].owner === 'number' ? carolynBlocks[0].owner : oppP;
      const card = CARDS.find(c => c.id === '17');
      allEffects.push({
        icon: getStatusEffectIcon('carolyn_lock'), label: card ? card.ability : 'Entropic Chaos',
        cardName: card ? card.name : 'Carolyn',
        cardAbility: card ? card.ability : '',
        cardEffect: card ? card.effect : 'Permanently locked cells. No cards can be placed there.',
        owner: cOwner
      });
    }
    if(zoeBlocks.length > 0) {
      const card = CARDS.find(c => c.id === '04');
      zoeBlocks.forEach(function(block, index){
        const zOwner = typeof block.owner === 'number' ? block.owner : oppP;
        allEffects.push({
          icon: getStatusEffectIcon('zoe_block'), label: card ? card.ability : 'INTJ Stare',
          cardName: card ? card.name : 'Zoe',
          cardAbility: card ? card.ability : 'INTJ Stare',
          cardEffect: card ? card.effect : 'Opponent cards on the selected square cannot leave the field unless immune.',
          owner: zOwner,
          sourceIid:block.sourceIid,
          statusInstanceKey:'zoe:' + (block.sourceIid || [block.z, block.r, block.c, index].join(':'))
        });
      });
    }
    const jaimeBlocks = jaimeSquares.length ? [] : G.blockedCells.filter(b => b.type === 'jaime');
    jaimeBlocks.forEach(function(block, index){
      const card = CARDS.find(c => c.id === 'bh22');
      allEffects.push({
        icon:getStatusEffectIcon('heal'),label:card ? card.ability : 'A Moonlit Shore',
        cardName:card ? card.name : 'Jaime',cardAbility:card ? card.ability : 'A Moonlit Shore',
        cardEffect:card ? card.effect : 'Recover Morale equal to the Fate on the selected square at every Morale calculation.',
        owner:Number(block.owner),sourceIid:block.sourceIid,
        extraClass:'effect-pill-jaime-heal',statusInstanceKey:'jaime:' + String(block.sourceIid || index)
      });
    });
  }

  // WCI Bonus — benefits the player who placed it (current player context)
  if(G._westCaribNext) {
    const card = CARDS.find(c => c.id === '33');
    const wciOwner = typeof G._westCaribNext === 'object' && typeof G._westCaribNext.owner === 'number' ? G._westCaribNext.owner : myP;
    allEffects.push({
      icon: getStatusEffectIcon('wci_bonus'), label: card ? card.ability : 'The West Caribbea Infantry',
      cardName: card ? card.name : 'West Caribbea Infantry',
      cardAbility: card ? card.ability : '',
      cardEffect: card ? card.effect : 'Next character added to your hand costs 1 less Reinforcement and gains 2 Fate.',
      owner: wciOwner
    });
  }

  const marieCard = CARDS.find(c => c.id === '36');
  forEachBoardCard((c, z) => {
    if(c && (typeof cardActsAsPassive === 'function' ? cardActsAsPassive(c, '36') : c.id === '36') && !isFaceDownCard(c) && !(typeof isCardEffectSuppressed === 'function' && isCardEffectSuppressed(c))) {
      const reductions = Math.max(0, Math.floor(Math.abs(Number(G.fateModifiers?.['deterrance_z' + z] || 0)) / 4));
      allEffects.push({
        icon: getStatusEffectIcon('marie_deterrence'),
        label: marieCard ? marieCard.ability : 'Deterrance',
        cardName: marieCard ? marieCard.name : "Marie L'amboure",
        cardAbility: marieCard ? marieCard.ability : 'Deterrance',
        cardEffect: marieCard ? marieCard.effect : "Opponent consolidations in this zone reduce that zone's total Fate by 4.",
        owner: c.owner,
        extraClass: 'effect-pill-marie'
      });
    }
  });

  // Maja's current text grants exactly two extra Supporter placements. Both
  // local and authoritative matches project the same source marker so the
  // normal status banner is rendered by one shared presentation path.
  const localMajaBoost = G._majaSupportBoost && Number(G._majaSupportBoost.turn) === Number(G.turn)
    ? G._majaSupportBoost
    : null;
  if(G.majaEffectThisTurn || localMajaBoost) {
    let majaOwner = localMajaBoost && (localMajaBoost.owner === 0 || localMajaBoost.owner === 1) ? localMajaBoost.owner : myP;
    if(!localMajaBoost) forEachBoardCard(c => { if(c.id === '07') majaOwner = c.owner; });
    const card = CARDS.find(c => c.id === '07');
    allEffects.push({
      icon: getStatusEffectIcon('maja_unlimited'), label: card ? card.ability : 'Oblique Order',
      cardName: card ? card.name : 'Maja Kaminska',
      cardAbility: card ? card.ability : '',
      cardEffect:'+' + Math.max(1,Number(localMajaBoost?.extraSupports)||2) + ' Supporter placements this turn.',
      owner: majaOwner,
      extraClass:'effect-pill-maja',
      turnsLeft:1,
      statusInstanceKey:'maja-extra-supporters:' + majaOwner + ':' + String(G.turn || 0)
    });
  }

  // Fort Calvin Watcher — reveals opponent's next draws
  // Selva Islands Pirate - extra Supporter placements this turn.
  if(Array.isArray(G._selvaSupportBoosts)) {
    const card = CARDS.find(c => c.id === '74');
    G._selvaSupportBoosts.forEach(function(fx, owner){
      if(!fx || fx.turn !== G.turn || owner !== G.currentPlayer) return;
      if(G._phase7CurrentMultiplayer === true && phase7Statuses.some(function(status){
        return String(status?.type || '').toUpperCase() === 'SELVA_EXTRA_SUPPORTER'
          && status.activeNow === true
          && Number(status.playerIndex) === Number(owner)
          && (Number(status.remainingOwnerTurns || 0) > 0 || Number(status.extraSupports || 0) > 0);
      })) return;
      const extra = Math.max(0, Number(fx.extraSupports) || 0);
      if(extra <= 0) return;
      const total = Math.max(0, Number(G.maxSupportsPerTurn) || 0) + Math.max(0, Number(G.extraSupportsThisTurn) || 0);
      allEffects.push({
        icon: getStatusEffectIcon('selva'),
        label: card ? card.ability : 'A New Pacifica',
        cardName: card ? card.name : 'Selva Islands Pirate',
        cardAbility: card ? card.ability : 'A New Pacifica',
        cardEffect: '+' + extra + ' Supporter placement' + (extra === 1 ? '' : 's') + ' this turn. You can set up to ' + total + ' Supporters this turn.',
        owner: owner,
        extraClass: 'effect-pill-selva',
        turnsLeft: 1
      });
    });
  }

  const wineCountryCard = CARDS.find(c => c.id === '70');
  const phase7HasPublicWineStatus = G._phase7CurrentMultiplayer === true && phase7Statuses.some(function(status){
    return String(status?.type || '').toUpperCase() === 'WINE_COUNTRY_GUERILLA_INFILTRATION'
      && Number(status?.remaining ?? status?.remainingOwnerTurns ?? 0) > 0;
  });
  if(G && Array.isArray(G.players) && !phase7HasPublicWineStatus) {
    G.players.forEach(function(player, holder){
      const hand = player && Array.isArray(player.hand) ? player.hand : [];
      const infiltrators = hand.filter(function(c){
        return c && (typeof cardActsAsPassive === 'function' ? cardActsAsPassive(c, '70') : String(c.id) === '70') && c.guerilla_transferred && (Number(c.guerilla_turnsLeft) || 0) > 0;
      });
      if(!infiltrators.length) return;
      const turns = Math.max(0, Math.max.apply(null, infiltrators.map(function(c){ return Number(c.guerilla_turnsLeft) || 0; })));
      const count = infiltrators.length;
      const sourceOwner = coerceStatusOwner(infiltrators[0].guerilla_owner, 1 - holder);
      allEffects.push({
        icon:getStatusEffectIcon('guerilla'),
        label:'A Gun Behind Every Grapevine',
        cardName:wineCountryCard ? wineCountryCard.name : 'Wine Country Guerilla',
        cardAbility:wineCountryCard ? wineCountryCard.ability : 'A Gun Behind Every Grapevine',
        cardEffect:'Wine Country Guerilla is infiltrating the opposing hand. At the start of that opponent\'s turn, it reduces a random eligible card in their hand by 3 Fate. ' + turns + ' turn' + (turns === 1 ? '' : 's') + ' remaining.',
        owner:sourceOwner,
        extraClass:'effect-pill-guerilla',
        effectInstanceCount:count,
        turnsLeft:turns
      });
    });
  }

  const aliCard = CARDS.find(c => c.id === 'bh03');
  if(G && Array.isArray(G.players)) {
    G.players.forEach(function(player, holder){
      const hand = player && Array.isArray(player.hand) ? player.hand : [];
      const transferredAlis = hand.filter(function(c){
        return c && String(c.id || '') === 'bh03' && c._bh03OpponentHand === true;
      });
      if(!transferredAlis.length) return;
      const sourceOwner = coerceStatusOwner(transferredAlis[0]._bh03TransferredFrom, 1 - holder);
      const count = transferredAlis.length;
      const handLimitActive = transferredAlis.some(function(c){ return c._bh03HandLimitPendingUntilTurnStart !== true; });
      allEffects.push({
        icon:getStatusEffectIcon('ali_indomitable'),
        label:aliCard ? aliCard.ability : 'He, Who is Unyielding',
        cardName:aliCard ? aliCard.name : 'Ali, The Indomitable',
        cardAbility:aliCard ? aliCard.ability : 'He, Who is Unyielding',
        cardEffect:(count > 1 ? count + ' copies of Ali are' : 'Ali is') + ' in the opponent\'s hand, immune to all effects. ' + (handLimitActive ? 'That hand cannot exceed 6 cards.' : 'The 6-card hand limit begins at that player\'s next turn start.') + ' This status remains until ' + (count > 1 ? 'they are' : 'he is') + ' set.',
        owner:sourceOwner,
        extraClass:'effect-pill-ali',
        effectInstanceCount:count,
        sourceIid:transferredAlis[0].iid,
        statusInstanceKey:'ali-indomitable:' + sourceOwner
      });
    });
  }

  // Fort Calvin Watcher - reveals opponent's next draws.
  if(G._fortCalvinActive && G._fortCalvinActive.length > 0) {
    G._fortCalvinActive.filter(w => w.remaining > 0).forEach(w => {
      const card = CARDS.find(c => c.id === '71');
      const limitText = w.characterSent
        ? 'Its one Character redirect has already been used.'
        : 'The next revealed Character is sent to the bottom of the deck.';
      allEffects.push({
        icon: getStatusEffectIcon('fort_calvin'), label: card ? card.ability : 'All Eyes on the I-15',
        cardName: card ? card.name : 'Fort Calvin Watcher',
        cardAbility: card ? card.ability : 'All Eyes on the I-15',
        cardEffect:'Reveals the next ' + w.remaining + ' eligible opponent Draw Phase card' + (w.remaining === 1 ? '' : 's') + '. ' + limitText + ' This effect expires after ' + w.remaining + ' more eligible draw' + (w.remaining === 1 ? '' : 's') + '.',
        owner: w.owner
      });
    });
  }

  // Artillery Lock — Berkeley CS Major zone lock
  if(typeof G._artilleryLockedZone === 'number' && G._artilleryLockTurnsLeft > 0) {
    const sourceOwner = 1 - G._artilleryLockOwner;
    const card = CARDS.find(c => c.id === '50');
    allEffects.push({
      icon: getStatusEffectIcon('berkeley_lock'), label: card ? card.ability : 'Artillery Distance',
      cardName: card ? card.name : 'Berkeley CS Major',
      cardAbility: card ? card.ability : 'Artillery Distance',
      cardEffect: 'Zone ' + (G._artilleryLockedZone + 1) + ' is locked for opponent\'s next turn.',
      owner: sourceOwner,
      extraClass: 'effect-pill-berkeley',
      turnsLeft: G._artilleryLockTurnsLeft
    });
  }

  // Christopher Erbs — waiting for next draw
  const erbsReadyOwners = [false, false];
  if(!G._fourPlayerOnline && Array.isArray(G.erbsActive)) {
    erbsReadyOwners[0] = !!G.erbsActive[0];
    erbsReadyOwners[1] = !!G.erbsActive[1];
  } else if(!G._fourPlayerOnline && G.erbsActive) {
    erbsReadyOwners[myP] = true;
  }
  forEachBoardCard(function(card){
    if(!card || String(card.id || '') !== '40' || isFaceDownCard(card)) return;
    if((G._fourPlayer||G._fourPlayerOnline)&&Number(card.controller??card.owner)===0&&Number.isInteger(card._fourPlayerSeat??card.seatId)&&(card._fourPlayerSeat??card.seatId)!==window.getFourPlayerStatusSeat?.())return;
    if(Array.isArray(card.statuses) && card.statuses.includes('NEXT_DRAW_GAINS_6')){
      const controller = Number(card.controller ?? card.owner);
      if(controller === 0 || controller === 1) erbsReadyOwners[controller] = true;
    }
  });
  if(erbsReadyOwners.some(Boolean)) {
    for(let p = 0; p < 2; p++) {
      if(erbsReadyOwners[p]) {
        const card = CARDS.find(c => c.id === '40');
        allEffects.push({
          icon: getStatusEffectIcon('erbs_ready'), label: card ? card.ability : 'Hard Times, Strong Men',
          cardName: card ? card.name : 'Christopher Erbs',
          cardAbility: card ? card.ability : 'Hard Times, Strong Men',
          cardEffect: card ? card.effect : 'Waiting — will activate on next draw phase.',
          owner: p
        });
      }
    }
  }

  // Rivera — 3 of owner's turns affiliation buff
  const lydiaStatusesByOwner = {0:[], 1:[]};
  const securesStatusesByOwner = {0:[], 1:[]};
  if(typeof forEachBoardCard === 'function') {
    forEachBoardCard(function(c, z){
      if(!c || isFaceDownCard(c)) return;
      if(c.id === '56' && !c.immuneFlag) {
        const uses = Math.max(0, Number(c.usesLeft == null ? 5 : c.usesLeft) || 0);
        if(uses > 0) {
          const controller = Number(c.controller ?? c.owner);
          if(!lydiaStatusesByOwner[controller]) lydiaStatusesByOwner[controller] = [];
          lydiaStatusesByOwner[controller].push({ card: c, uses: uses });
        }
      }
      if(c.id === '67' && !c.immuneFlag) {
        const uses = Math.max(0, Number(c.usesLeft == null ? (c._seculesUsed ? 0 : 1) : c.usesLeft) || 0);
        if(uses > 0) {
          const controller = Number(c.controller ?? c.owner);
          if(!securesStatusesByOwner[controller]) securesStatusesByOwner[controller] = [];
          securesStatusesByOwner[controller].push({ card: c, uses: uses });
        }
      }
    });
  }
  const lydiaCard = CARDS.find(c => c.id === '56');
  [0,1].forEach(function(owner){
    (lydiaStatusesByOwner[owner] || []).forEach(function(entry){
      allEffects.push({
        icon: getStatusEffectIcon('lydia'),
        label: lydiaCard ? lydiaCard.ability : 'Berknomaly!?@#',
        cardName: lydiaCard ? lydiaCard.name : 'Lydia',
        cardAbility: lydiaCard ? lydiaCard.ability : 'Berknomaly!?@#',
        cardEffect: lydiaCard ? lydiaCard.effect : 'Can negate or suppress opponent Supporter effect activations.',
        owner: owner,
        extraClass: 'effect-pill-lydia',
        sourceIid: entry.card && entry.card.iid,
        statusInstanceKey: 'lydia:' + (entry.card && entry.card.iid ? entry.card.iid : entry.uses)
      });
    });
  });

  // Wojciech's Pierogi Tokens — shown on their creator's side and grouped by lifetime.
  const pierogiLifetimeGroups = {0:{}, 1:{}};
  if(typeof forEachBoardCard === 'function') {
    forEachBoardCard(function(c){
      if(!c || !(typeof isWojciechPierogiCounter === 'function' && isWojciechPierogiCounter(c))) return;
      const turns = Math.max(0, Number(c._pierogiTurnsRemaining) || 0);
      const host = Number(c._pierogiHost == null ? c.owner : c._pierogiHost);
      const creator = Number(c._pierogiCreator == null ? ((host === 0 || host === 1) ? 1 - host : null) : c._pierogiCreator);
      if(turns <= 0 || (creator !== 0 && creator !== 1)) return;
      if(!pierogiLifetimeGroups[creator][turns]) pierogiLifetimeGroups[creator][turns] = [];
      pierogiLifetimeGroups[creator][turns].push(c);
    });
  }
  [0,1].forEach(function(creator){
    const lifetimeKeys = Object.keys(pierogiLifetimeGroups[creator]).sort(function(a,b){ return Number(a) - Number(b); });
    const total = lifetimeKeys.reduce(function(sum, turnKey){ return sum + pierogiLifetimeGroups[creator][turnKey].length; }, 0);
    if(!total) return;
    const lifetimeDetails = lifetimeKeys.map(function(turnKey){
      const turns = Number(turnKey);
      const count = pierogiLifetimeGroups[creator][turnKey].length;
      return count + ' ' + (count === 1 ? 'counter expires' : 'counters expire') + ' after ' + turns + ' more turn' + (turns === 1 ? '' : 's') + ' of that field\'s owner';
    });
    allEffects.push({
      icon:getStatusEffectIcon('pierogi_fold'),
      label:'Pierogi Barrage',
      cardName:'Wojciech',
      cardAbility:'Pierogi Barrage',
      cardEffect:total + ' Pierogi Token' + (total === 1 ? ' created by this Wojciech occupies' : 's created by this Wojciech occupy') + ' the other player\'s field: ' + lifetimeDetails.join('; ') + '. Countdown advances only when that field\'s owner finishes a turn.',
      owner:creator,
      extraClass:'effect-pill-pierogi',
      statusInstanceKey:'pierogi:' + creator
    });
  });
  const seculesCard = CARDS.find(c => c.id === '67');
  [0,1].forEach(function(owner){
    (securesStatusesByOwner[owner] || []).forEach(function(entry){
      allEffects.push({
        icon: getStatusEffectIcon('secules'),
        label: seculesCard ? seculesCard.ability : '"You Just Said Nothing"',
        cardName: seculesCard ? seculesCard.name : 'Mr. Secules',
        cardAbility: seculesCard ? seculesCard.ability : '"You Just Said Nothing"',
        cardEffect: seculesCard ? seculesCard.effect : 'One-use negation is ready.',
        owner: owner,
        extraClass: 'effect-pill-secules',
        sourceIid: entry.card && entry.card.iid,
        statusInstanceKey: 'secules:' + (entry.card && entry.card.iid ? entry.card.iid : entry.uses)
      });
    });
  });

  if(Array.isArray(G._balladEffects)) {
    G._balladEffects.forEach(function(ownerEffects, owner){
      const effects = Array.isArray(ownerEffects) ? ownerEffects : (ownerEffects ? [ownerEffects] : []);
      effects.forEach(function(fx, index){
        if(!fx || !fx.active || fx.ended) return;
      const card = CARDS.find(c => c.id === '87');
      allEffects.push({
        icon: getStatusEffectIcon('ballad'),
        label: card ? card.ability : 'A Noble Effort at a Ballad',
        cardName: card ? card.name : 'Kvetka Svoboda',
        cardAbility: card ? card.ability : 'A Noble Effort at a Ballad',
        cardEffect: 'A Noble Effort at a Ballad is active: your consolidations gain 3 Fate permanently until you set a Supporter.',
        printedEffect: card ? card.effect : 'Starting now, when you would consolidate a card, it gains 3 Fate, and this bonus continues until you set a Supporter.',
        owner: owner,
        extraClass: 'effect-pill-music',
        sourceIid: fx.sourceIid,
        statusInstanceKey: 'ballad:' + (fx.sourceIid || index)
      });
      });
    });
  }

  if(Array.isArray(G._mailDeliveries)) {
    const card = CARDS.find(c => c.id === '94');
    G._mailDeliveries.forEach(function(delivery){
      if(!delivery || delivery.player == null) return;
      const incoming = delivery.card && delivery.card.name ? delivery.card.name : 'Triangle card';
      allEffects.push({
        icon: getStatusEffectIcon('mail_delivery'),
        label: card ? card.ability : 'Mail Delivery',
        cardName: card ? card.name : 'Wodny Potok Mailman',
        cardAbility: card ? card.ability : 'Mail Delivery',
        cardEffect: incoming + ' will be added to hand when delivery completes.',
        owner: coerceStatusOwner(delivery.player, myP),
        extraClass: 'effect-pill-mail'
      });
    });
  }

  if(Array.isArray(G._blameGameEffects)) {
    const card = CARDS.find(c => c.id === '99');
    G._blameGameEffects.forEach(function(fx, owner){
      if(!fx || !fx.active || (Number(fx.turnsLeft) || 0) <= 0) return;
      // In authoritative multiplayer this array is a compatibility projection
      // of the canonical SUPPORTERS_AS_CHARACTERS statuses above, not another
      // effect instance. Rendering both inflated ×N and sometimes duplicated
      // the banner. Single-player continues to use this branch unchanged.
      if(G._phase7CurrentMultiplayer === true && phase7Statuses.some(function(status){
        return String(status?.statusType || status?.type || '').toUpperCase() === 'SUPPORTERS_AS_CHARACTERS'
          && Number(status?.playerIndex) === Number(owner)
          && Number(status?.remainingTargetTurns || 0) > 0;
      })) return;
      const turns = Math.max(0, Number(fx.turnsLeft) || 0);
      allEffects.push({
        icon: getStatusEffectIcon('blame_game'),
        label: card ? card.ability : 'The Blame Game',
        cardName: card ? card.name : 'Rozsi and Zsofia (Youth)',
        cardAbility: card ? card.ability : 'The Blame Game',
        cardEffect: card ? card.effect : 'Your Supporters are classified as Characters.',
        owner: coerceStatusOwner(owner, myP),
        extraClass: 'effect-pill-blame-game',
        turnsLeft: turns
      });
    });
  }

  if(G._riveraActiveEffects) {
    Object.keys(G._riveraActiveEffects).forEach(iid => {
      const eff = G._riveraActiveEffects[iid];
      if(eff && eff.turnsLeft > 0) {
        const card = CARDS.find(c => c.id === '51');
        const affLabel = AFF_LABEL[eff.aff] || eff.aff;
        allEffects.push({
          icon: getStatusEffectIcon('rivera_aff'),
          label: card ? card.ability : 'Jorge\'s Right Hand Man',
          cardName: card ? card.name : 'Rivera',
          cardAbility: card ? card.ability : 'Jorge\'s Right Hand Man',
          cardEffect: 'Character cards you set with ' + affLabel + ' gain 3 Fate. ' + eff.turnsLeft + ' of your turns remaining.',
          owner: coerceStatusOwner(eff.owner, myP),
          extraClass: 'effect-pill-rivera aff-' + String(eff.aff || '').replace(/[^a-z0-9_-]/gi,''),
          turnsLeft: eff.turnsLeft
        });
      }
    });
  }

  allEffects.push(...getAnnePlanningStatusEffects(G,myP));

  // Jorge's armed declaration is secret match information. Mount it only for
  // its controller, and only on the exact opponent turn for which it is armed.
  (G.board || []).flat(2).forEach(function(card){
    if(!card || String(card.id || '') !== '105') return;
    const owner = coerceStatusOwner(card.controller ?? card.owner, -1);
    if(owner !== myP) return;
    const declaredType = String(card.counters?.jorgeDeclaredType || card._jorgeDeclaredType || '');
    const triggerTurn = Number(card.counters?.jorgeTriggerTurn ?? card._jorgeTriggerTurn);
    if(!declaredType || !Number.isFinite(triggerTurn) || triggerTurn < Number(G.turn)) return;
    const definition = CARDS.find(function(entry){ return String(entry.id) === '105'; });
    allEffects.push({
      icon:getStatusEffectIcon('private_jorge_mobilized'),
      label:'Mobilized: ' + declaredType,
      cardName:definition ? definition.name : 'Jorge Alvarez (Revolutionary)',
      cardAbility:definition ? definition.ability : 'A Caribbea for All',
      cardEffect:'If the opponent consolidates a ' + declaredType + ' this turn, trigger Call to Arms.',
      owner:myP,
      sourceIid:card.iid,
      extraClass:'effect-pill-private-special effect-pill-jorge-revolutionary',
      statusInstanceKey:'jorge-mobilized:' + String(card.iid || '')
    });
  });

  const phase7OwnsAdministrativeBloat = phase7Statuses.some(function(status){
    return String(status && (status.statusType || status.type) || '').toUpperCase() === 'CONSOLIDATION_COST_MODIFIER'
      && Number(status && status.remaining || 0) > 0;
  });
  if(!phase7OwnsAdministrativeBloat && Array.isArray(G._administrativeBloatEffects)) {
    const card = CARDS.find(c => c.id === '97');
    G._administrativeBloatEffects.forEach(function(fx){
      if(!fx || (Number(fx.remaining) || 0) <= 0) return;
      const remaining = Math.max(0, Number(fx.remaining) || 0);
      allEffects.push({
        icon:getStatusEffectIcon('administrative_bloat'),
        label:card ? card.ability : 'Administrative Bloat',
        cardName:card ? card.name : 'Visegrad Politician',
        cardAbility:card ? card.ability : 'Administrative Bloat',
        cardEffect:remaining === 1
          ? 'The opponent\'s next consolidation costs 1 extra Reinforcement.'
          : 'The opponent\'s next ' + remaining + ' consolidations cost 1 extra Reinforcement.',
        owner:coerceStatusOwner(fx.sourceOwner, myP),
        extraClass:'effect-pill-administrative-bloat',
        turnsLeft:remaining
      });
    });
  }

  const duelistByOwner={0:0,1:0};
  if(typeof forEachBoardCard==='function')forEachBoardCard(function(card){
    if(!card||isFaceDownCard(card)||String(card.id||'')!=='64')return;
    const active=card._doubleNextMoraleDamage===true||card.counters?.doubleNextMoraleDamage===true;
    if(active&&(card.owner===0||card.owner===1))duelistByOwner[card.owner]++;
  });
  if(G._moralePressure?.pendingBladeDance){
    [0,1].forEach(function(owner){duelistByOwner[owner]=G._moralePressure.pendingBladeDance[owner]||0;});
  }
  const duelistCard=CARDS.find(c=>c.id==='64');
  [0,1].forEach(function(owner){
    const count=duelistByOwner[owner];if(!count)return;
    allEffects.push({icon:getStatusEffectIcon('duelist'),label:duelistCard?duelistCard.ability:'Blade Dance',cardName:duelistCard?duelistCard.name:'Cook Islands Duelist',cardAbility:duelistCard?duelistCard.ability:'Blade Dance',cardEffect:'Your next Morale Damage Calculation is doubled.',owner:owner,extraClass:'effect-pill-duelist',turnsLeft:1,effectInstanceCount:count,statusInstanceKey:'duelist-next-morale:'+owner});
  });

  const multiplicityGroups = {};
  allEffects.forEach(function(effect){
    const owner = coerceStatusOwner(effect && effect.owner, myP);
    const key = [
      owner,
      String(effect && effect.cardName || '').trim().toLowerCase(),
      String(effect && (effect.cardAbility || effect.label) || '').trim().toLowerCase(),
      String(effect && effect.extraClass || '').trim().toLowerCase()
    ].join('|');
    if(!multiplicityGroups[key]) multiplicityGroups[key] = [];
    multiplicityGroups[key].push(effect);
  });
  Object.keys(multiplicityGroups).forEach(function(key){
    const group = multiplicityGroups[key];
    const total = group.reduce(function(sum, effect){
      return sum + Math.max(1, Number(effect && effect.effectInstanceCount) || 1);
    }, 0);
    if(total <= 1) return;
    group.forEach(function(effect){
      const baseDescription = String(effect.cardEffect || '').trim();
      effect.cardEffect = (baseDescription ? baseDescription + ' ' : '')
        + total + ' instances of this ability are active.';
      effect.effectInstanceCount = total;
    });
  });

  window.FateAnnePlanning?.statuses(allEffects);
  // Multiple instances from the same card/effect use one banner. The banner's
  // appended multiplicity sentence above communicates the count without consuming a slot
  // for every instance (or for both canonical and compatibility projections).
  const seenEffectGroups = new Set();
  const coalescedEffects = allEffects.filter(function(effect){
    const owner = coerceStatusOwner(effect && effect.owner, myP);
    const key = [
      owner,
      String(effect && effect.cardName || '').trim().toLowerCase(),
      String(effect && (effect.cardAbility || effect.label) || '').trim().toLowerCase(),
      String(effect && effect.extraClass || '').trim().toLowerCase()
    ].join('|');
    if(seenEffectGroups.has(key)) return false;
    seenEffectGroups.add(key);
    return true;
  });
  allEffects.length = 0;
  allEffects.push.apply(allEffects, coalescedEffects);

  // A concealed source must not advertise its ability through either status rail.
  for(let index=allEffects.length-1; index>=0; index--){
    const effect=allEffects[index];
    const source=(G.board || []).flat(2).find(card=>card &&
      (effect.sourceIid ? String(card.iid)===String(effect.sourceIid) :
        (card.name===effect.cardName || card.ability===(effect.cardAbility || effect.label))));
    if(source && isHiddenEffectForViewer(source)) allEffects.splice(index,1);
  }
  // Split effects by ownership
  const myEffects = allEffects.filter(e => coerceStatusOwner(e.owner, myP) === myP);
  const oppEffects = allEffects.filter(e => coerceStatusOwner(e.owner, oppP) === oppP);
  // Preserve the complete normal status collection before the legacy rail is
  // compacted for width. The current match HUD reads this collection for its
  // status count/popover; reading only mounted pills drops effects moved into
  // the overflow pill (for example Selva when Oblique Order becomes active).
  leftBar._fateAllStatusEffects = myEffects.slice();
  rightBar._fateAllStatusEffects = oppEffects.slice();
  const mySig = myEffects.map(e => [e.icon, e.label, e.cardName, e.cardAbility, e.cardEffect, e.extraClass || '', e.sourceIid || '', e.statusInstanceKey || ''].join('|')).join('||');
  const oppSig = oppEffects.map(e => [e.icon, e.label, e.cardName, e.cardAbility, e.cardEffect, e.extraClass || '', e.sourceIid || '', e.statusInstanceKey || ''].join('|')).join('||');
  const nextHtml = mySig + '::' + oppSig;
  // Do not use "at least one pill exists" as a cache hit. A screen transition
  // can remove just one member of a multi-status side while leaving another
  // pill mounted; the old presence-only shortcut then hid the missing status
  // indefinitely (most visibly Mr. Secules beside another active banner).
  // syncEffectPills is keyed and incremental, so running it again is cheap and
  // also gives the production renderer an exact self-heal on every state pass.
  _topbarEffectsLastHtml = nextHtml;
  // Every active effect remains a normal status banner. The current HUD owns
  // the expandable dropdown, so replacing real effects with a synthetic
  // "+N Effects" overflow pill only hides information and makes simultaneous
  // statuses such as Selva and Oblique Order appear to conflict.
  leftBar.dataset.effectPillsSig = syncEffectPills(leftBar, myEffects, 'left');
  rightBar.dataset.effectPillsSig = syncEffectPills(rightBar, oppEffects, 'right');

  if(statusDock) {
    statusDock.classList.remove('active','has-both-sides');
    statusDock.style.display = 'none';
  }
  clearNodeChildren(statusLeft);
  clearNodeChildren(statusRight);
  // The Morale/Pressure layout owns the visible status surface. Refresh it
  // immediately after the canonical top-bar pills change so neither side's
  // icon waits for a later HUD event or briefly overlaps the integrated bar.
  if(typeof window.refreshMoralePressureStatusSummary === 'function') {
    window.refreshMoralePressureStatusSummary();
  }
}

function applyWinScreenGameBackground() {
  const winScreen = document.getElementById('s-win');
  const gameScreen = document.getElementById('s-game');
  if(!winScreen) return;
  let gameBgVar = gameScreen ? gameScreen.style.getPropertyValue('--game-bg-img') : '';
  const lastBg = window.__fateLastGameBackground || null;
  if(!gameBgVar && typeof _lastGameSong !== 'undefined' && typeof INGAME_BG_PATH === 'function') {
    const bgNum = Math.max(1, Math.min(24, parseInt(String(_lastGameSong || 'board1').replace('board',''), 10) || 1));
    const bgPath = typeof getGameLandscapeBackgroundPath === 'function' ? getGameLandscapeBackgroundPath(bgNum) : INGAME_BG_PATH(bgNum);
    gameBgVar = `url(${bgPath})`;
  }
  if(!gameBgVar && lastBg?.cssVar) gameBgVar = lastBg.cssVar;
  if(gameBgVar) {
    winScreen.style.setProperty('--game-bg-img', gameBgVar);
    winScreen.style.setProperty('background-image', `linear-gradient(rgba(3,3,6,.14),rgba(3,3,6,.36)), ${gameBgVar}`, 'important');
    winScreen.style.setProperty('background-size', 'cover, cover', 'important');
    winScreen.style.setProperty('background-position', 'center, center', 'important');
    winScreen.style.setProperty('background-repeat', 'no-repeat, no-repeat', 'important');
  } else if(gameScreen) {
    const gameBg = getComputedStyle(gameScreen).backgroundImage;
    if(gameBg && gameBg !== 'none') winScreen.style.setProperty('background-image', gameBg, 'important');
  } else if(lastBg?.backgroundImage) {
    winScreen.style.setProperty('background-image', lastBg.backgroundImage, 'important');
  }
  winScreen.classList.add('win-screen-game-bg');
}

function renderLevelBadge(level, opts={}){
  const safeLevel = Math.max(1, parseInt(level,10) || 1);
  const badge = getBadgeForLevel(safeLevel) || LEVEL_BADGES[0];
  const sm = opts.small ? ' sm' : '';
  const badgeLabel = opts.small ? badge.name.replace(/[^A-Za-z]/g,'').slice(0,3).toUpperCase() : badge.name.toUpperCase();
  return `<span class="level-badge${sm}" title="${escapeHtml(badge.name)} Tier" style="--badge-color:${badge.color};--badge-glow:${badge.glow};--badge-bg:linear-gradient(180deg,${badge.color},#1a1d27);">
    <span class="lb-crest"><span class="lb-icon">${badge.image?`<img src="${badge.image}" alt="${escapeHtml(badge.name)}">`:escapeHtml(badge.name.slice(0,1))}</span></span>
    <span class="lb-copy"><span class="lb-core"><span class="lb-label">${badgeLabel}</span><span class="lb-lv">${safeLevel}</span></span></span>
  </span>`;
}

function positionOnlineAccountBadgeNearTitleProfile() {
  const badge = document.getElementById('fate-online-account');
  if(!badge) return;
  if(document.getElementById('fate-corner-dock') && typeof window.scheduleFateCornerDock === 'function'){
    window.scheduleFateCornerDock();
    return;
  }
  badge.style.setProperty('position', 'fixed', 'important');
  badge.style.setProperty('left', 'auto', 'important');
  badge.style.setProperty('top', 'auto', 'important');
  badge.style.setProperty('right', '18px', 'important');
  badge.style.setProperty('bottom', '18px', 'important');
  badge.style.setProperty('transform', 'none', 'important');
  badge.style.setProperty('width', 'min(300px, calc(100vw - 24px))', 'important');
  badge.style.setProperty('max-width', '300px', 'important');
}
if(typeof window !== 'undefined') window.positionOnlineAccountBadgeNearTitleProfile = positionOnlineAccountBadgeNearTitleProfile;

let _titleAccountPositionTimer = 0;
let _titleAccountPositionRaf = 0;
function scheduleTitleAccountPosition(delay=40) {
  if(typeof window === 'undefined') return;
  if(_titleAccountPositionTimer) clearTimeout(_titleAccountPositionTimer);
  if(_titleAccountPositionRaf) cancelAnimationFrame(_titleAccountPositionRaf);
  _titleAccountPositionTimer = setTimeout(function(){
    _titleAccountPositionTimer = 0;
    _titleAccountPositionRaf = requestAnimationFrame(function(){
      _titleAccountPositionRaf = 0;
      positionOnlineAccountBadgeNearTitleProfile();
    });
  }, delay);
}
if(typeof window !== 'undefined') window.scheduleTitleAccountPosition = scheduleTitleAccountPosition;

function renderTitleProfile(){
  const el = document.getElementById('title-profile');
  if(!el) return;
  el.classList.remove('title-profile-fallback');
  const fallbackSrc = typeof getDefaultProfileImgSrc === 'function' ? getDefaultProfileImgSrc() : 'blank.png';
  const src = typeof getProfileImgSrc === 'function' ? (getProfileImgSrc() || fallbackSrc) : fallbackSrc;
  const cropStyle = typeof getProfileCropStyle==='function' ? getProfileCropStyle() : 'object-fit:cover;object-position:center 20%;';
  const elo = USER_PROFILE.challengerElo||600;
  const rank = typeof getRank === 'function' ? getRank(elo) : null;
  const picFrame = typeof getRankFrameStyle === 'function' ? getRankFrameStyle(elo,'icon') : '';
  const nextLevelXp = USER_PROFILE.level >= MAX_LEVEL ? 0 : getXpForLevel(USER_PROFILE.level+1);
  const xpPct = USER_PROFILE.level >= MAX_LEVEL ? 100 : Math.max(0, Math.min(100, Math.round(((USER_PROFILE.xp||0) / nextLevelXp) * 100)));
  const rankColor = rank && rank.color ? rank.color : '#c9a84c';
  const idx = typeof getRankTierIndex === 'function' && rank ? getRankTierIndex(rank) : 0;
  const rgb = typeof hexToRgb === 'function' ? hexToRgb(rankColor) : {r:201,g:168,b:76};
  const borderW = 2.5 + idx * 0.3;
  const glowR = 16 + idx * 6;
  const glowA = (0.18 + idx * 0.04).toFixed(2);
  const spreadW = (1.2 + idx * 0.25).toFixed(1);
  const spreadA = (0.06 + idx * 0.015).toFixed(3);
  const panelStyle = `border:${borderW.toFixed(1)}px solid ${rankColor}!important;box-shadow:0 14px 36px rgba(0,0,0,.6),0 0 ${glowR}px rgba(${rgb.r},${rgb.g},${rgb.b},${glowA}),0 0 0 ${spreadW}px rgba(${rgb.r},${rgb.g},${rgb.b},${spreadA}),inset 0 0 0 1px rgba(255,255,255,${(0.04+idx*0.01).toFixed(2)})!important;`;
  const renderSig = [src, cropStyle, elo, USER_PROFILE.level || 0, USER_PROFILE.xp || 0, USER_PROFILE.username || 'Player'].join('|');
  if(el.dataset.titleProfileRenderSig === renderSig) {
    scheduleTitleAccountPosition(40);
    return;
  }
  el.dataset.titleProfileRenderSig = renderSig;
  el.style.cssText = panelStyle + '--title-profile-rank-color:'+rankColor+';--title-profile-rank-r:'+rgb.r+';--title-profile-rank-g:'+rgb.g+';--title-profile-rank-b:'+rgb.b+';';
  el.innerHTML = `
    <div class="tp-pic" style="${picFrame}">${src?`<img src="${src}" style="${cropStyle}" alt="" onerror="this.onerror=null;this.src='${fallbackSrc}';">`:'<span class="pi-placeholder">Profile</span>'}</div>
    <div class="tp-info">
      <div class="tp-head">
        <div class="tp-name">${escapeHtml(USER_PROFILE.username||'Player')}</div>
      </div>
      <div class="tp-rank-block">
        <div class="tp-rank-row">${renderRankBadge(elo,'lg')}</div>
      </div>
      <div class="tp-bottom">
        <div class="tp-stat-row">
          ${renderLevelBadge(USER_PROFILE.level).replace('level-badge','level-badge title-level-badge')}
        </div>
        <div class="tp-xp-wrap">
          <div class="tp-xp"><div class="tp-xp-fill" style="width:${xpPct}%;"></div></div>
          <div class="tp-xp-copy">${USER_PROFILE.level >= MAX_LEVEL ? 'MAX LEVEL' : `${USER_PROFILE.xp||0} / ${nextLevelXp} XP`}</div>
        </div>
      </div>
    </div>`;
  scheduleTitleAccountPosition(40);
}

function updatePlayerStatBadge(el, opts) {
  if(!el) return;
  el.classList.add('in-game-rank-stat');
  const mode = opts && opts.mode ? opts.mode : 'local';
  const elo = opts ? opts.elo : null;
  const wins = opts ? (opts.wins || 0) : 0;
  const losses = opts ? (opts.losses || 0) : 0;
  const sig = [mode, elo ?? '', wins, losses].join('|');
  if(el.dataset.profileStatSig === sig) return;
  el.dataset.profileStatSig = sig;
  if(elo != null) {
    const nextHtml = renderRankBadge(elo, 'sm');
    if(el.innerHTML !== nextHtml) el.innerHTML = nextHtml;
    decorateInGameRankBadge(el);
  } else {
    if(el.textContent !== 'Local Player') el.textContent = 'Local Player';
  }
}

function decorateInGameRankBadge(el) {
  if(!el || !el.querySelector) return;
  const badge = el.querySelector('.rank-badge');
  const label = el.querySelector('.rank-badge-label');
  if(badge) badge.classList.add('in-game-rank-badge');
  if(!label) return;
  const raw = (label.dataset.rawRankName || label.textContent || '').replace(/\s+/g, ' ').trim();
  label.dataset.rawRankName = raw;
  if(badge) badge.classList.remove('rank-badge-two-line');
  label.classList.remove('rank-badge-label-two-line');
  if(badge) {
    badge.classList.add('in-game-rank-adaptive-v2');
    const rankKey = raw.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    if(rankKey) badge.classList.add('in-game-rank-name-' + rankKey);
    const icon = badge.querySelector('.rank-icon-img');
    const iconClass = icon && Array.from(icon.classList || []).find(cls => /^rank-icon-\d+$/.test(cls));
    if(iconClass) badge.classList.add('in-game-rank-' + iconClass);
  }
  let breakAt = raw.indexOf('-');
  let keepDelimiter = true;
  if(breakAt < 0) {
    keepDelimiter = false;
    const spaces = [];
    raw.replace(/\s/g, function(_, idx){ spaces.push(idx); return _; });
    if(spaces.length) {
      const mid = raw.length / 2;
      breakAt = spaces.reduce(function(best, idx){ return Math.abs(idx - mid) < Math.abs(best - mid) ? idx : best; }, spaces[0]);
    }
  }
  const shouldSplit = raw.length > 14 && breakAt > 0 && breakAt < raw.length - 1;
  if(shouldSplit) {
    const first = keepDelimiter ? raw.slice(0, breakAt + 1) : raw.slice(0, breakAt);
    const second = raw.slice(breakAt + 1).trim();
    applyInGameRankBadgeMetrics(badge, raw, [first.trim(), second]);
    if(badge) badge.classList.add('rank-badge-two-line');
    label.classList.add('rank-badge-label-two-line');
    label.innerHTML = '<span class="rank-badge-line rank-badge-line-main">' + escapeHtml(first.trim()) + '</span><span class="rank-badge-line rank-badge-line-sub">' + escapeHtml(second) + '</span>';
    return;
  }
  applyInGameRankBadgeMetrics(badge, raw, [raw]);
  label.innerHTML = escapeHtml(raw);
}

function estimateInGameRankLineUnits(text) {
  const value = String(text || '');
  let units = 0;
  for(let i = 0; i < value.length; i++) {
    const ch = value.charAt(i);
    if(ch === ' ') units += .32;
    else if(ch === '-' || ch === '/') units += .28;
    else if(/[MW]/.test(ch)) units += .78;
    else if(/[A-Z]/.test(ch)) units += .66;
    else if(/[ilI]/.test(ch)) units += .3;
    else if(/[0-9]/.test(ch)) units += .52;
    else units += .52;
  }
  return Math.max(1, units);
}

function applyInGameRankBadgeMetrics(badge, raw, lines) {
  if(!badge || !badge.style) return;
  const rawText = String(raw || '');
  const rankKey = rawText.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const rankLines = Array.isArray(lines) && lines.length ? lines : [raw || ''];
  const maxUnits = rankLines.reduce(function(max, line){
    return Math.max(max, estimateInGameRankLineUnits(line));
  }, 1);
  const twoLine = rankLines.length > 1;
  const labelWidthPx = twoLine ? 106 : 108;
  const fittedPx = labelWidthPx / maxUnits;
  const capPx = rankKey === 'high-marshall' ? 12.2 : (twoLine ? 13.2 : (rawText.length <= 8 ? 17 : 14.4));
  const floorPx = twoLine ? 10.6 : 11.4;
  const fontPx = Math.max(floorPx, Math.min(capPx, fittedPx));
  const baseIconShift = rawText.length <= 8 ? 0 : Math.max(2, Math.min(6, Math.round((14.8 - fontPx) * 1.05 + (twoLine ? 3 : 2))));
  const iconAdjust = rankKey === 'footman' ? 7 : (rankKey === 'captain-officer' ? 15 : (rankKey === 'high-marshall' ? -4 : 0));
  const iconShift = Math.max(-4, Math.min(17, baseIconShift + iconAdjust));
  const labelShift = (iconShift > 0 ? -1 : 0) + (rankKey === 'high-marshall' ? 1 : 0);
  const badgeShift = 0;
  const gapRem = iconShift > 0 ? .1 : .16;
  badge.style.setProperty('--rank-fit-font', (Math.round(fontPx * 100) / 100) + 'px');
  badge.style.setProperty('--rank-fit-line-height', twoLine ? '.88' : '1');
  badge.style.setProperty('--rank-fit-badge-shift', badgeShift + 'px');
  badge.style.setProperty('--rank-fit-icon-shift', iconShift + 'px');
  badge.style.setProperty('--rank-fit-label-shift', labelShift + 'px');
  badge.style.setProperty('--rank-fit-gap', gapRem + 'rem');
}

function shouldDeferMatchEntryCanvasPaint() {
  try {
    const perf = window.__fatePerf || {};
    const entry = perf.matchEntry;
    if(!entry || !entry.until) return false;
    const now = (performance && performance.now) ? performance.now() : Date.now();
    return now < Number(entry.until) + 260;
  } catch(e) {
    return false;
  }
}

function renderBannerCanvasImage(canvas, src, opts) {
  if(!canvas || !src || typeof window.renderCanvasImage !== 'function') return false;
  const options = opts || {};
  const sig = [
    src,
    options.mode || '',
    options.background || '',
    options.cropY == null ? '' : options.cropY,
    options.maxDpr == null ? '' : options.maxDpr
  ].join('|');
  if(canvas.dataset && canvas.dataset.profileCanvasSig === sig && canvas.__fateCanvasImageDrawn) return true;
  if(shouldDeferMatchEntryCanvasPaint()) {
    if(canvas.__fateProfileRenderTimer) clearTimeout(canvas.__fateProfileRenderTimer);
    canvas.__fateProfileRenderTimer = setTimeout(function(){
      canvas.__fateProfileRenderTimer = 0;
      if(!canvas.isConnected) return;
      window.renderCanvasImage(canvas, src, options);
      if(canvas.dataset) canvas.dataset.profileCanvasSig = sig;
    }, 220);
    return true;
  }
  const ok = window.renderCanvasImage(canvas, src, options);
  if(ok && canvas.dataset) canvas.dataset.profileCanvasSig = sig;
  return ok;
}

if(typeof window !== 'undefined' && !window.__fateTitleAccountPositionerInstalled){
  window.__fateTitleAccountPositionerInstalled = true;
  window.addEventListener('resize', ()=>scheduleTitleAccountPosition(40));
  window.addEventListener('fate-online-auth', ()=>scheduleTitleAccountPosition(40));
}

function updatePlayerBanners() {
  // Determine player indices
  const myP = getPerspectivePlayerIndex();
  const oppP = 1 - myP;
  const normalizeOnlineBannerProfile = (profile, playerIndex) => {
    const p = profile || {};
    const name = p.name || p.chosenUsername || p.displayName || p.username || p.baseCode || G.players[playerIndex]?.name || `Player ${playerIndex + 1}`;
    const img = p.isAI && typeof window.getAIProfileImg === 'function'
      ? window.getAIProfileImg({...p, name}, 'square')
      : window.FateOnline?.profilePhoto
      ? window.FateOnline.profilePhoto(p)
      : (p.img || p.photoURL || p.profileImg || p.pfp || 'blank.png');
    const crop = window.FateOnline?.profilePhotoCropStyle
      ? window.FateOnline.profilePhotoCropStyle(p, 'center 22%')
      : 'width:100%;height:100%;object-fit:cover;object-position:center 22%;';
    return {
      ...p,
      name,
      img,
      crop,
      elo:Number(p.elo ?? p.challengerElo ?? 600) || 600,
      wins:Number(p.wins ?? p.challengerWins ?? 0) || 0,
      losses:Number(p.losses ?? p.challengerLosses ?? 0) || 0
    };
  };
  const getBannerProfile = (playerIndex) => {
    const focus=playerIndex===0?window.getHeadmasterOpponentProfile?.():null;if(focus)return {name:focus.name,img:focus.img,crop:'width:100%;height:100%;object-fit:cover;',elo:focus.rankElo??null,wins:null,losses:null};
    if((G._fourPlayer && playerIndex===0) || (G._fourPlayerOnline && playerIndex===(G._fourPlayerOnline.seatId===3?1:0))){
      const seat = G._fourPlayerOnline?window.getLiveFourPlayerVisiblePlayer(playerIndex):window.getFourPlayerVisiblePlayer(0);
      return {
        name:seat.name,
        img:seat.img || getProfileImgSrc(),
        crop:seat.img ? 'width:100%;height:100%;object-fit:cover;' : getProfileCropStyle(),
        elo:null,wins:null,losses:null
      };
    }

    // In single-player the human identity always comes from the selected local
    // profile. Ignore stale seat snapshots left by online/Warfront sessions.
    const isLocalHuman = !!G.aiEnabled && Number(playerIndex) !== Number(G.aiPlayer);
    if(isLocalHuman) {
      return {
        name: USER_PROFILE.username || G.players[playerIndex]?.name || `Player ${playerIndex + 1}`,
        img: getProfileImgSrc(),
        crop: getProfileCropStyle(),
        elo: CURRENT_MODE==='challenger' ? (USER_PROFILE.challengerElo||600) : (USER_PROFILE.elo||600),
        wins: CURRENT_MODE==='challenger' ? (USER_PROFILE.challengerWins||0) : (USER_PROFILE.wins||0),
        losses: CURRENT_MODE==='challenger' ? (USER_PROFILE.challengerLosses||0) : (USER_PROFILE.losses||0)
      };
    }
    if(G._fourPlayer && playerIndex===1){const seat=G._fourPlayerState?.seats?.[3];if(seat)return {name:seat.name,img:seat.img,crop:'width:100%;height:100%;object-fit:cover;',elo:seat.controller==='human'?(USER_PROFILE.elo||600):(G._selectedAI?.elo||600),wins:null,losses:null};}
    if(G.aiEnabled && playerIndex===G.aiPlayer && G._selectedAI){const ai=G._selectedAI;return {name:ai.name,img:getAIProfileImg(ai,'circle'),crop:'width:100%;height:100%;object-fit:cover;',elo:ai.elo||600,wins:null,losses:null};}
    const matchProfile = G.playerProfiles && G.playerProfiles[playerIndex];
    if(matchProfile) return normalizeOnlineBannerProfile(matchProfile, playerIndex);
    if(playerIndex === 0) {
      return {
        name: USER_PROFILE.username || G.players[0].name || 'Player 1',
        img: getProfileImgSrc(),
        crop: getProfileCropStyle(),
        elo: CURRENT_MODE==='challenger' ? (USER_PROFILE.challengerElo||600) : (USER_PROFILE.elo||600),
        wins: CURRENT_MODE==='challenger' ? (USER_PROFILE.challengerWins||0) : (USER_PROFILE.wins||0),
        losses: CURRENT_MODE==='challenger' ? (USER_PROFILE.challengerLosses||0) : (USER_PROFILE.losses||0)
      };
    }
    return {
      name: G.players[playerIndex]?.name || `Player ${playerIndex + 1}`,
      img: null,
      crop: '',
      elo: null,
      wins: null,
      losses: null
    };
  };
  const myProfile = getBannerProfile(myP);
  const myPicEl = document.getElementById('my-pic');
  const myNameEl = document.getElementById('my-name');
  const myStatEl = document.getElementById('my-stat');
  if(myPicEl){
    const _myFrameStyle = (myProfile.elo != null && typeof getRankFrameStyle === 'function') ? getRankFrameStyle(myProfile.elo,'icon') : '';
    if(myPicEl.style.cssText !== _myFrameStyle) myPicEl.style.cssText = _myFrameStyle;
    const _myPicSrc = myProfile.img || '';
    const _myPicCrop = myProfile.crop || '';
    if(typeof window.renderCanvasImage === 'function' && window.HTMLCanvasElement && _myPicSrc) {
      let canvas = myPicEl.querySelector(':scope > canvas.profile-pic-canvas');
      if(!canvas) {
        myPicEl.textContent = '';
        canvas = document.createElement('canvas');
        canvas.className = 'profile-pic-canvas';
        canvas.setAttribute('aria-hidden','true');
        myPicEl.appendChild(canvas);
      }
      renderBannerCanvasImage(canvas, _myPicSrc, { mode:'cover', parent:myPicEl, background:'#080910' });
    } else {
      const _myExImg = myPicEl.querySelector('img');
      if(!_myExImg || _myExImg.getAttribute('src') !== _myPicSrc || _myExImg.style.cssText !== _myPicCrop){
        myPicEl.innerHTML = _myPicSrc ? `<img src="${_myPicSrc}" style="${_myPicCrop}" alt="">` : '<span class="pi-placeholder">Profile</span>';
      }
    }
  }
  if(myNameEl) {
    const myNameText = myProfile.name || 'You';
    if(myNameEl.textContent !== myNameText) myNameEl.textContent = myNameText;
  }
  if(myStatEl){
    updatePlayerStatBadge(myStatEl, {
      mode: 'player',
      elo: myProfile.elo,
      wins: myProfile.wins,
      losses: myProfile.losses
    });
  }
  // Opponent banner
  const oppPicEl = document.getElementById('opp-pic');
  const oppNameEl = document.getElementById('opp-name');
  const oppStatEl = document.getElementById('opp-stat');
  if(G.aiEnabled){
    const ai = G._selectedAI;
    const d = G.aiDifficulty || 'medium';
    const aiName = String((ai ? ai.name : G.players[1].name)||'').replaceAll('(choyo)','(Choyo)');
    const aiElo = ai ? ai.elo : ({easy:800,medium:1000,hard:1200,extreme:1400}[d]||1000);
    if(oppPicEl){
      const _aiFrameStyle = typeof getRankFrameStyle === 'function' ? getRankFrameStyle(aiElo,'icon') : '';
      if(oppPicEl.style.cssText !== _aiFrameStyle) oppPicEl.style.cssText = _aiFrameStyle;
      const aiImg = ai && typeof getAIProfileImg === 'function' ? getAIProfileImg(ai, 'full') : (ai&&ai.img ? ai.img : 'blank.png');
      if(typeof window.renderCanvasImage === 'function' && window.HTMLCanvasElement && aiImg) {
        let canvas = oppPicEl.querySelector(':scope > canvas.profile-pic-canvas');
        if(!canvas) {
          oppPicEl.textContent = '';
          canvas = document.createElement('canvas');
          canvas.className = 'profile-pic-canvas';
          canvas.setAttribute('aria-hidden','true');
          oppPicEl.appendChild(canvas);
        }
        renderBannerCanvasImage(canvas, aiImg, { mode:'cover', parent:oppPicEl, background:'#080910' });
      } else {
        const _oppExImg = oppPicEl.querySelector('img');
        if(!_oppExImg || _oppExImg.getAttribute('src') !== aiImg){
          oppPicEl.innerHTML = `<img src="${aiImg}" style="width:100%;height:100%;object-fit:cover;object-position:center 25%;" alt="" onerror="this.onerror=null;this.src='blank.png';">`;
        }
      }
    }
    if(oppNameEl && oppNameEl.textContent !== aiName) oppNameEl.textContent = aiName;
    if(oppStatEl){
      updatePlayerStatBadge(oppStatEl, {
        mode: 'ai',
        elo: aiElo,
        wins: 0,
        losses: 0
      });
    }
  } else {
    const oppProfile = getBannerProfile(oppP);
    if(oppPicEl){
      const _oppFrameStyle = (oppProfile.elo != null && typeof getRankFrameStyle === 'function') ? getRankFrameStyle(oppProfile.elo,'icon') : '';
      if(oppPicEl.style.cssText !== _oppFrameStyle) oppPicEl.style.cssText = _oppFrameStyle;
      const _oppSrc = oppProfile.img || '';
      const _oppCrop = oppProfile.crop || '';
      if(typeof window.renderCanvasImage === 'function' && window.HTMLCanvasElement && _oppSrc) {
        let canvas = oppPicEl.querySelector(':scope > canvas.profile-pic-canvas');
        if(!canvas) {
          oppPicEl.textContent = '';
          canvas = document.createElement('canvas');
          canvas.className = 'profile-pic-canvas';
          canvas.setAttribute('aria-hidden','true');
          oppPicEl.appendChild(canvas);
        }
        renderBannerCanvasImage(canvas, _oppSrc, { mode:'cover', parent:oppPicEl, background:'#080910' });
      } else {
        const _oppExImg2 = oppPicEl.querySelector('img');
        if(!_oppExImg2 || _oppExImg2.getAttribute('src') !== _oppSrc || _oppExImg2.style.cssText !== _oppCrop){
          oppPicEl.innerHTML = _oppSrc ? `<img src="${_oppSrc}" style="${_oppCrop}" alt="">` : '<span class="pi-placeholder">Profile</span>';
        }
      }
    }
    if(oppNameEl) {
      const oppNameText = (oppProfile.isAI ? oppProfile.name?.replaceAll('(choyo)','(Choyo)') : oppProfile.name) || `Player ${oppP + 1}`;
      if(oppNameEl.textContent !== oppNameText) oppNameEl.textContent = oppNameText;
    }
    if(oppStatEl){
      updatePlayerStatBadge(oppStatEl, {
        mode: 'player',
        elo: oppProfile.elo,
        wins: oppProfile.wins,
        losses: oppProfile.losses
      });
    }
  }
  // Active turn highlight
  updatePlayerBannerActiveTurn(myP, oppP);
  // Auto-shrink long names
  fitBannerNames();
}

function fitBannerNames(){
  document.querySelectorAll('#s-game .pb-name').forEach(function(el){
    el.classList.remove('pb-name-fit-long');
    el.classList.remove('pb-name-wrap');
    el.style.fontSize = '';
    el.style.letterSpacing = '';
    el.style.maxWidth = '';
    el.style.transform = '';
    el.style.transformOrigin = '';
    el.style.webkitLineClamp = '';
    var text = (el.textContent || '').trim();
    if(!text) return;
    var computed = window.getComputedStyle ? getComputedStyle(el) : null;
    var maxSize = computed ? (parseFloat(computed.fontSize) || 13.6) : 13.6;
    var minSize = 6.75;
    var size = maxSize;
    el.style.fontSize = size + 'px';
    var parent = el.parentElement;
    if(!parent) return;
    var maxW = parent.clientWidth - 2;
    var banner = el.closest ? el.closest('.player-banner') : null;
    var pic = banner && banner.querySelector ? banner.querySelector('.pb-pic') : null;
    if(banner && pic && banner.getBoundingClientRect && pic.getBoundingClientRect){
      var br = banner.getBoundingClientRect();
      var pr = pic.getBoundingClientRect();
      var bs = window.getComputedStyle ? getComputedStyle(banner) : null;
      var gap = bs ? (parseFloat(bs.columnGap || bs.gap) || 12) : 12;
      var padR = bs ? (parseFloat(bs.paddingRight) || 0) : 0;
      maxW = Math.max(44, br.width - pr.width - gap - padR - 6);
    }
    if(maxW <= 0) return;
    var naturalWidth = el.scrollWidth;
    if(naturalWidth <= maxW + 1) {
      el.style.fontSize = '';
      el.style.maxWidth = '';
      return;
    }
    el.classList.add('pb-name-fit-long');
    el.classList.add('pb-name-wrap');
    el.style.maxWidth = maxW + 'px';
    el.style.letterSpacing = '0';
    var lineHeight = computed ? (parseFloat(computed.lineHeight) || size * 1.08) : size * 1.08;
    var maxH = Math.ceil(lineHeight * 2.22);
    while(el.scrollHeight > maxH && size > minSize){
      size -= 0.25;
      el.style.fontSize = size + 'px';
      lineHeight = computed ? (parseFloat(getComputedStyle(el).lineHeight) || size * 1.08) : size * 1.08;
      maxH = Math.ceil(lineHeight * 2.22);
    }
  });
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
//  CARD DETAIL MODAL
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
function activateSelvaIslandsPirateFromHand(card) {
  if(!card || card.id !== '74') return;
  toast('Selva Islands Pirate triggers when it is drawn or added to your hand.');
}

const ALLOW_MANUAL_SUPPORTER_DISCARD = true;

function getContinuousFateReductionCountForDetail(owner) {
  if(typeof G === 'undefined' || !G || !G._continuousDamageSources) return 0;
  let count = 0;
  G._continuousDamageSources.forEach(function(key){
    if(typeof key === 'string' && key.startsWith(owner + ':')) count++;
  });
  return count;
}

function formatJoieDrawEffectsActivated(count) {
  const n = Math.max(0, Math.floor(Number(count) || 0));
  const names = [
    'Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
    'Seventeen', 'Eighteen', 'Nineteen', 'Twenty'
  ];
  const label = names[n] || String(n);
  return label + ' Draw Effect' + (n === 1 ? '' : 's') + ' Activated';
}

function buildCardDetailTrackerHTML(card, viewerP, hideCard) {
  if(hideCard || !card || typeof G === 'undefined' || !G) return '';
  const inMatch = !!document.getElementById('s-game')?.classList.contains('active');
  if(!inMatch) return '';
  // Keep the live copying instance for counters, ownership, and board queries.
  const trackerId = String(card._whisperCopiedEffectId
    || (typeof getFrenchFusiliersCopiedPassiveId === 'function' && getFrenchFusiliersCopiedPassiveId(card))
    || (String(card.id || '') === 'bh05' && (card._bh05CopiedPassiveId || card._bh05CopiedCardId))
    || card.id || '');
  const owner = (card.owner === 0 || card.owner === 1) ? card.owner : viewerP;
  if(owner !== 0 && owner !== 1) return '';
  let label = '';
  let value = '';
  let sub = '';

  const declaredAffiliation = card.counters?.lastDeclaredAffiliation || card.counters?.declaredAffiliation || card.counters?.moraleAffiliation || card._declaredAff || card._moraleAffiliation || card._riveraDeclaredAff;
  if(trackerId === '138'){
    const held=card.counters?.parakeetsHeld ?? (card.iid == null ? 0 :
      activeHandHoldersOnSide(1-owner).reduce((n,p)=>n+(p.hand||[]).filter(b=>b?.id==='parakeettoken' && b.parakeetSourceIid===card.iid).length,0));
    label='Parakeet Morale Damage';
    value=String(card.counters?.parakeetDamage || 0);
    sub="Parakeets in opponent's hand · "+held;
  } else if(trackerId === '130'){
    const names={reality:'Reality',third_great_war:'Third Great War',expanded_worlds:'Expanded Worlds',eventide:'Eventide'};
    const first=card.counters?.elementalAffiliationA;
    const second=card.counters?.elementalAffiliationB;
    label='Elemental Mastery';
    value=first && second ? names[first]+' / '+names[second] : first ? names[first]+' / Pending' : 'Not declared';
    sub=card.whisperLandscapeToken===true || card.counters?.whisperLandscapeToken===true
      ? 'Both affiliations grant +1 Fate to cards you control on the field'
      : 'Both affiliations grant +1 Fate to cards you control in this zone';
  } else if(trackerId === '34'){
    label = 'Morale Damage Inflicted';
    value = String(Math.max(0, Math.floor(Number(card.counters?.moraleDamageInflicted ?? card._moraleDamageInflicted) || 0)));
    const affiliation = card.counters?.moraleAffiliation || card._moraleAffiliation || declaredAffiliation;
    const names = {reality:'Reality',third_great_war:'Third Great War',expanded_worlds:'Expanded Worlds',eventide:'Eventide'};
    sub = 'Total This Match · Declared: ' + (names[affiliation] || 'Not declared');
  } else if(['51','66','77','90'].includes(trackerId) || declaredAffiliation){
    label='Declared Affiliation';
    const affiliationNames={reality:'Reality',third_great_war:'Third Great War',expanded_worlds:'Expanded Worlds',eventide:'Eventide'};
    value=affiliationNames[declaredAffiliation] || 'Not declared yet';
    sub=declaredAffiliation ? 'Most recent declaration by this card' : 'Choose an affiliation when this effect resolves';
  } else if(trackerId==='128'){
    const extra=isLandscapeActive('igb18')&&!card.counters?.wodnyExtraUseSpent?1:0;
    const remaining=Math.max(0,2+extra-Number(card.counters?.effectUses||0));
    label='Pampered Kitty';value=remaining+' Uses Remaining';sub='Prevents opponent negation for this turn';
  } else if(trackerId==='107'){
    const remaining=Math.max(0,2-Number(card.counters?.effectUses ?? card._anneEffectUses ?? 0));
    const gained=Math.max(0,Number(card.counters?.anneFateGained ?? card._anneFateGained)||0);
    label='Strategy of a Revolution';
    value=remaining+' Use'+(remaining===1?'':'s')+' Remaining';
    sub='+'+gained+' Fate gained from successful uses';
  } else if(trackerId==='104'){
    const gained=Math.max(0,Number(card.counters?.riveraFateTransferred ?? card._riveraFateTransferred)||0);
    label='A Brighter Future';
    value='+'+gained+' Fate Gained';
    sub='Copied during the opponent’s turn';
  } else if(trackerId==='136'){
    const pos=getBoardCardPosition(card);
    if(!pos) return '';
    const {empty,amount,active}=window.FuaGarden.aura({...pos,card:G.board[pos.z][pos.r][pos.c]});
    label="The School's Flower Bed";
    value='Aura: +'+amount+' Fate';
    sub=active ? empty+' empty square'+(empty===1?'':'s')+' × '+(3+getWhisperAuraPotencyBoost({...pos,card}))+' Fate' : 'Aura suppressed';
  } else if(trackerId==='106'){
    const turns=Math.max(0,Number(card.counters?.joseFieldTurns ?? card._joseFieldTurns)||0);
    const untilNext=3-(turns%3);
    label='The Long Game';
    const tier=Math.floor(turns/3);
    const sourcePos=typeof getBoardCardPosition==='function'?getBoardCardPosition(card):null;
    const boost=tier>0 && sourcePos && typeof getWhisperAuraPotencyBoost==='function'
      ? Math.max(0,Number(getWhisperAuraPotencyBoost({card:card,z:sourcePos.z,r:sourcePos.r,c:sourcePos.c}))||0) : 0;
    value='Aura: +'+(tier+boost)+' Fate';
    sub='Next Tier in '+untilNext+' Turn'+(untilNext===1?'':'s');
  } else if(trackerId==='120'){
    label='The Story Never Ends';
    const remaining=Math.max(0,2-Number(card.counters?.effectUses||0));
    value=remaining+' use'+(remaining===1?'':'s')+' remaining';
    sub='Activate from this card window to place a counter on a card with a counter ability.';
  } else if(trackerId==='121'){
    const discarded=Math.max(0,Number(card.counters?.infernoCardsDiscarded)||0);
    label='Blazing Inferno';
    value=discarded+' card'+(discarded===1?'':'s')+' discarded';
    sub=discarded && card.counters?.infernoLastDiscardedCard
      ? 'Last: '+String(card.counters.infernoLastDiscardedCard)
      : 'No cards discarded by this effect yet';
  } else if(trackerId==='115'){
    label='Loyalty to Tradition';
    let eligible=card.loyalistEligible;
    if(typeof eligible !== 'boolean' && !G._phase7CurrentMultiplayer){
      const original=G.players[owner].originalDeckIds || (owner===0 ? G.p1Deck : G.p2Deck);
      if(Array.isArray(original)){
        const counts=new Map();
        for(const entry of original){
          const definition=typeof entry==='object' ? entry : CARDS.find(candidate=>candidate.id===String(entry));
          const affiliation=definition?.affiliation || definition?.aff;
          if(affiliation) counts.set(affiliation,(counts.get(affiliation)||0)+1);
        }
        eligible=[...counts.values()].some(count=>count>=30);
      }
    }
    value=typeof eligible==='boolean' ? (eligible?'Deck eligible':'Deck not eligible') : 'Eligibility unavailable';
    sub='30 or more cards in the original deck must share an affiliation';
  } else if(trackerId==='84'){
    label='Flower Picking';
    if(G._onlineRoomCode || G._phase7CurrentMultiplayer){
      const statuses = {
        ELIGIBLE:['Eligible','Flower Picking can search a card when activated.'],
        RESOLVING:['Resolving','Flower Picking is waiting for its current choice to finish.'],
        RESOLVED:['Activated','Flower Picking has already activated for this placement.'],
        EFFECT_SUPPRESSED:['Suppressed','Flower Picking cannot activate while its effect is suppressed.'],
        NO_LEGAL_TARGETS:['Deck empty','There are no cards left to search.'],
        ORIGINAL_DECK_CONTAINS_DRAW_EFFECT:['Not eligible','The original deck contains a Draw effect.']
      };
      const status = statuses[card.flowerPickingStatus] || ['Eligibility unavailable','Waiting for the server to confirm Flower Picking can activate.'];
      value=status[0]; sub=status[1];
    }else{
      value=typeof isFlowerPickingEligible==='function' && isFlowerPickingEligible(owner)?'Deck eligible':'Deck not eligible';
      sub='Original deck must contain no Draw effects';
    }
  } else if(['35','65'].includes(trackerId)) {
    const inflicted = Math.max(0, Math.floor(Number(card._moraleDamageInflicted ?? card.counters?.moraleDamageInflicted) || 0));
    label = 'Morale Damage Inflicted';
    value = String(inflicted);
    sub = 'Total This Match';

  } else if(trackerId === '88') {
    let charCount = 0;
    if(typeof forEachBoardCard === 'function') {
      forEachBoardCard(function(cell){
        if(cell && cell.owner === owner && !isFaceDownCard(cell) && (typeof isCardCharacterForRules === 'function' ? isCardCharacterForRules(cell, owner) : cell.type !== 'Supporter')) charCount++;
      });
    }
    label = 'Characters Controlled';
    value = String(charCount);
    sub = '+2 Fate Each';
  } else if(trackerId === '89') {
    const counts = Array.isArray(G._supporterEffectsActivatedP) ? G._supporterEffectsActivatedP : [0,0];
    const used = Math.max(0, Number(counts[owner]) || 0);
    label = 'Supporter Effects';
    value = used + ' / 10';
    sub = used < 10 ? 'Bonus Active' : 'Bonus Inactive';
  } else if(trackerId === '41') {
    const manual = Math.max(0, Number(Array.isArray(G.damageDoneP) ? G.damageDoneP[owner] : 0) || 0);
    const continuous = getContinuousFateReductionCountForDetail(owner);
    const total = manual + continuous;
    label = 'Fate Reductions';
    value = String(total);
    sub = continuous ? manual + ' Direct + ' + continuous + ' Continuous' : 'Opponent Fate Reduced';
  } else if(trackerId === '85') {
    const opponentSets = typeof getSupportersSetCountForPlayer === 'function'
      ? getSupportersSetCountForPlayer(1 - owner)
      : Math.max(0, Number(Array.isArray(G.supportersSetP) ? G.supportersSetP[1 - owner] : 0) || 0);
    label = 'Opponent Supporters Placed';
    value = String(opponentSets);
    sub = '+2 Fate Each';
  } else if(trackerId === '21') {
    const count=(G.players[owner].discard || []).length;
    label='Cards in Discard';
    value=String(count);
    sub='+'+(count*2)+' Fate';
  } else if(trackerId === '36') {
    label = 'Deterrance Counters';
    value = String(Math.max(0, Number(card.counters?.deterranceCounters) || 0));
    sub = 'Spend one to reduce opposing Zone Fate by 4.';
  } else if(trackerId === '86') {
    label = 'Boleslaw Last Activated';
    const copiedId = card.counters?.boleslawLastActivatedWhenSetId;
    const copiedCard = typeof CARDS !== 'undefined' && CARDS.find(item => String(item.id) === String(copiedId));
    value = copiedCard ? String(copiedCard.ability || copiedCard.name) : '—';
    sub = copiedCard ? String(copiedCard.name || '') : '';
  } else if(trackerId === '103') {
    label = 'Morale Damage Inflicted';
    value = String(Math.max(0, Number(card.counters?.santiagoMoraleInflicted) || 0));
    sub = Math.max(0, Number(card.counters?.santiagoSupporterCounters) || 0) + ' counters available';
  } else if(trackerId === '40') {
    const maxUses = 2 + (isLandscapeActive('igb18') ? 1 : 0);
    const uses = Math.max(0, Number(card.usesLeft == null ? maxUses : card.usesLeft) || 0);
    label = 'Hard Times Uses';
    value = Math.max(0, maxUses - uses) + ' / ' + maxUses;
    sub = uses + ' Empowerment' + (uses === 1 ? '' : 's') + ' Remaining';
  } else if(trackerId === '56') {
    const maxUses = 3 + (isLandscapeActive('igb18') ? 1 : 0);
    const uses = Math.max(0, Math.min(maxUses, Number(card.usesLeft == null ? maxUses : card.usesLeft) || 0));
    label = 'Berknomaly Uses';
    value = (maxUses - uses) + ' / ' + maxUses;
    sub = uses + ' Negation' + (uses === 1 ? '' : 's') + ' Remaining';
  } else if(trackerId === '67') {
    const uses = Math.max(0, Number(card.usesLeft == null ? (card._seculesUsed ? 0 : 1) : card.usesLeft) || 0);
    label = 'Negation Uses';
    value = (1 - uses) + ' / 1';
    sub = uses ? 'Ready to Negate' : 'Effect Expended';
  } else if(trackerId === '100') {
    const triggers = Math.max(0, Number(card._wintertideTriggerCount) || 0);
    label = 'Snow on the Carpathians:';
    value = triggers + ' Trigger' + (triggers === 1 ? '' : 's');
    sub = '+' + (triggers * 2) + ' Fate gained this match';
  } else if(trackerId === '99') {
    const fx = Array.isArray(G._blameGameEffects) ? G._blameGameEffects[owner] : null;
    const turns = fx && fx.active ? Math.max(0, Number(fx.turnsLeft) || 0) : 0;
    label = 'The Blame Game';
    value = turns ? turns + ' Turn' + (turns === 1 ? '' : 's') : 'Inactive';
    sub = turns ? 'Supporters count as Characters' : 'Activate to classify Supporters as Characters';
  } else if(trackerId === '81') {
    const counts = Array.isArray(G._wojciechLastTurnPlacementCounts) ? G._wojciechLastTurnPlacementCounts : [0, 0];
    const opponentPlacements = Math.max(0, Math.floor(Number(counts[1 - owner]) || 0));
    label = 'Opponent Sets / Consolidations';
    value = String(opponentPlacements);
    sub = 'Previous turn - ' + opponentPlacements + ' Pierogi Token' + (opponentPlacements === 1 ? '' : 's');
  } else if(trackerId === 'bh02') {
    const triggers = Math.max(0, Math.floor(Number(card._joieProcCount) || 0));
    label = 'Thousand Reel Stare Triggers';
    value = String(triggers);
    sub = formatJoieDrawEffectsActivated(triggers);
  } else if(trackerId === 'bh08') {
    const triggers = Math.max(0, Math.floor(Number(card._bh08ProcCount) || 0));
    const sourcePos = typeof getBoardCardPosition === 'function' ? getBoardCardPosition(card) : null;
    const potencyBoost = sourcePos && typeof getWhisperAuraPotencyBoost === 'function'
      ? Math.max(0, Number(getWhisperAuraPotencyBoost({card:card, z:sourcePos.z, r:sourcePos.r, c:sourcePos.c})) || 0)
      : 0;
    label = 'Effects Negated / Suppressed';
    value = String(triggers);
    sub = '+' + (2 + potencyBoost) + ' Fate Granted Per Trigger';
  } else if(trackerId === '142') {
    const iid = card.counters?.parasiteTarget ?? card._parasiteTarget;
    label = 'Societal Parasite Target';
    value = 'No target';
    if(iid != null) forEachBoardCard((target,z,r,c)=>{
      if(!target || target.iid !== iid) return;
      const hidden = target.hidden || isHiddenEffectForViewer(target)
        || (target.owner !== viewerP && isFaceDownCard(target));
      value = hidden ? 'Hidden card' : (target.name || CARDS.find(def=>def.id===target.id)?.name || 'Linked card');
      sub = 'Zone ' + (z+1) + ' · Row ' + (r+1) + ' · Column ' + (c+1);
    });
  } else if(trackerId === 'bh22') {
    const recovered = Math.max(0, Math.floor(Number(card._moraleRecoveredFromSquare ?? card.counters?.moraleRecoveredFromSquare) || 0));
    label = 'Morale Recovered';
    value = String(recovered);
    sub = 'From A Moonlit Shore This Match';
  } else if(trackerId === '71') {
    const active = Array.isArray(G._fortCalvinActive)
      ? G._fortCalvinActive.find(function(w){ return w && String(w.sourceIid || '') === String(card.iid || ''); })
      : null;
    const remaining = Math.max(0, Number(active ? active.remaining : card._fortCalvinRemaining) || 0);
    const sentName = String((active && active.sentCharacterName) || card._fortCalvinSentCharacterName || '');
    const lastName = String((active && active.lastRevealedName) || card._fortCalvinLastRevealedName || '');
    const limitReached = !!((active && active.characterSent) || card._fortCalvinCharacterLimitReached || sentName);
    label = 'Card Revealed';
    value = sentName || lastName || 'None';
    sub = sentName
      ? 'Sent to Bottom: ' + sentName
      : (lastName ? 'Last Revealed: ' + lastName : 'Waiting for Opponent\'s Draw Phase');
  }

  if(!label) return '';
  const trackerClass = trackerId === '81'
    ? ' cd-wojciech-turn-tracker'
    : (trackerId === '71' ? ' cd-fort-calvin-tracker' : (trackerId === '106' ? ' cd-jose-tracker' : (trackerId === '130' ? ' cd-nytress-tracker' : '')));
  const trackerOwner = trackerId === '81' ? ' data-wojciech-owner="' + owner + '"' : '';
  return '<div class="cd-live-tracker' + trackerClass + '"' + trackerOwner + '>' +
    '<span class="cd-live-tracker-kicker">Match Tracker</span>' +
    '<span class="cd-live-tracker-label">' + escapeHtml(label) + '</span>' +
    '<span class="cd-live-tracker-value">' + escapeHtml(value) + '</span>' +
    (sub ? '<span class="cd-live-tracker-sub">' + escapeHtml(sub) + '</span>' : '') +
  '</div>';
}

function refreshWojciechInformationBanners() {
  if(typeof document === 'undefined' || typeof G === 'undefined' || !G) return;
  const counts = Array.isArray(G._wojciechLastTurnPlacementCounts) ? G._wojciechLastTurnPlacementCounts : [0, 0];
  document.querySelectorAll('.cd-wojciech-turn-tracker[data-wojciech-owner]').forEach(function(banner){
    const owner = Number(banner.getAttribute('data-wojciech-owner'));
    if(owner !== 0 && owner !== 1) return;
    const opponentPlacements = Math.max(0, Math.floor(Number(counts[1 - owner]) || 0));
    const valueEl = banner.querySelector('.cd-live-tracker-value');
    const subEl = banner.querySelector('.cd-live-tracker-sub');
    if(valueEl) valueEl.textContent = String(opponentPlacements);
    if(subEl) subEl.textContent = 'Previous turn - ' + opponentPlacements + ' Pierogi Token' + (opponentPlacements === 1 ? '' : 's');
  });
}

function buildFrenchFusiliersCopyBannerHTML(copiedPassiveName, copiedPassiveEffect, visual) {
  if(!copiedPassiveName) return '';
  return '<div class="cd-live-tracker french-fusiliers-copy-banner">' +
    '<span class="cd-live-tracker-kicker">Copied Effect</span>' +
    '<span class="cd-live-tracker-label">' + escapeHtml(copiedPassiveName) + '</span>' +
    '<span class="cd-live-tracker-value">Active</span>' +
    (copiedPassiveEffect ? '<span class="cd-live-tracker-sub">' + escapeHtml(copiedPassiveEffect) + '</span>' : '') +
  '</div>';
}

function buildTaylorCopyBannerHTML(card, visual) {
  // The main text already contains Taylor's resolved copied ability.
  if(visual && !visual.isHidden && String(visual.effect || "").trim()) return "";
  if(!(card && String(card.id || '') === 'bh05' && card._bh05CopiedCardId)) return '';
  const copiedName = String(card._bh05CopiedCardName || 'Copied Card');
  const copiedAbility = String(card._bh05CopiedAbility || 'Copied Effect');
  const copiedEffect = String(card._bh05CopiedPrintedEffect || '');
  return '<div class="cd-live-tracker taylor-copy-banner">' +
    '<span class="cd-live-tracker-kicker">Copied Effect</span>' +
    '<span class="cd-live-tracker-label">' + escapeHtml(copiedName) + '</span>' +
    '<span class="cd-live-tracker-value">' + escapeHtml(copiedAbility) + '</span>' +
    (copiedEffect ? '<span class="cd-live-tracker-sub">' + escapeHtml(copiedEffect) + '</span>' : '') +
  '</div>';
}

function buildWhisperTokenCopyBannerHTML(card) {
  if(!(card && typeof isWhisperOfTheHeartToken === 'function' && isWhisperOfTheHeartToken(card))) return '';
  const sourceName = String(card._whisperCopiedSourceName || 'Coordinator');
  const ability = String(card._whisperCopiedAbility || 'Copied Effect');
  return '<div class="cd-live-tracker french-fusiliers-copy-banner whisper-token-copy-banner">' +
    '<span class="cd-live-tracker-kicker">Copied Effect</span>' +
    '<span class="cd-live-tracker-label">' + escapeHtml(sourceName + ' - ' + ability) + '</span>' +
    '<span class="cd-live-tracker-value">Field-wide</span>' +
  '</div>';
}

function playEffectActivationButtonSound() {
  if(typeof window !== 'undefined' && typeof window.playEffectActivationClickSfx === 'function') {
    return window.playEffectActivationClickSfx();
  }
  if(typeof playSfx === 'function') playSfx('effectActivate');
  return true;
}

function fateFastShowMovementTargets(options, classNames) {
  const list = Array.isArray(options) ? options : [];
  const classes = Array.isArray(classNames) && classNames.length ? classNames : ['placeable','move-target'];
  const board = document.getElementById('board');
  if(board && list.length) {
    for(let i = 0; i < list.length; i++){
      const opt = list[i] || {};
      const el = board.querySelector('.cell[data-z="'+Number(opt.z)+'"][data-r="'+Number(opt.r)+'"][data-c="'+Number(opt.c)+'"]');
      if(el) el.classList.add.apply(el.classList, classes);
    }
  }
  if(window.FateMatchRendererAdapter && typeof window.FateMatchRendererAdapter.scheduleRender === 'function'){
    window.FateMatchRendererAdapter.scheduleRender('movement-targets-fast');
    window.FateMatchRendererAdapter.scheduleRender('hover');
  }
  return list.length;
}

function canUseBusserMoveButton(card, actionPlayer) {
  if(!card || !Number.isInteger(actionPlayer)) return false;
  const moves = typeof getBusserTurnsLeft === 'function' ? getBusserTurnsLeft(card) : Number(card._busserTurnsLeft || card._busserMoves || 0) || 0;
  if(moves <= 0 || card._busserMovedThisTurn || card.cantBeMoved || isTargetImmuneToEffectOwner(card, card._busserOwner == null ? card.owner : Number(card._busserOwner))) return false;
  if(card._busserSourceIid && typeof window.isStoredEffectSourceSuppressed === 'function' && window.isStoredEffectSourceSuppressed(card._busserSourceIid)) return false;
  const busserOwner = card._busserOwner == null ? card.owner : Number(card._busserOwner);
  return Number(busserOwner) === Number(actionPlayer) || Number(card.owner) === Number(actionPlayer);
}

function isBerkeleyHomelessEffectCard(card) {
  if(!card || !(card.berkeleyHomeless || String(card.id || '') === '62')) return false;
  return true;
}

function canDiscardBerkeleyHomelessEffect(card, z, r, c, player) {
  player = Number(player);
  if(!isBerkeleyHomelessEffectCard(card)) return false;
  if(!Number.isInteger(player) || Number(card.owner) === player) return false;
  if(!G || Number(G.currentPlayer) !== player || G.phase !== 'main') return false;
  if(G._isSpectator || G._onlineRole === 'spectator') return false;
  const rowOwner = typeof getBoardRowOwner === 'function'
    ? getBoardRowOwner(z, r)
    : (r === 0 ? 1 : (r === 2 ? 0 : -1));
  return Number(rowOwner) === player;
}

function discardBerkeleyHomelessWithHandCost(card, z, r, c, options = {}) {
  if(G && (G._igb20ResolvingDiscard || G._landscapeFateThresholdResolvingDiscard)) return false;
  const actionPlayer = G._onlineRoomCode && typeof window.fateResolveOnlineLocalPlayerIndex === 'function'
    ? Number(window.fateResolveOnlineLocalPlayerIndex('berkeley discard action'))
    : G.currentPlayer;
  if(!isBerkeleyHomelessEffectCard(card) || card.owner === actionPlayer) return false;
  if(!canDiscardBerkeleyHomelessEffect(card, z, r, c, actionPlayer)){
    toast('Berkeley Homeless can only be removed from your side of the field.');
    return true;
  }
  if(typeof isCardEffectSuppressed === 'function' && isCardEffectSuppressed(card)){
    G.board[z][r][c] = null;
    fatePushDiscard(card.owner, card);
    renderBoardActionForPlayer(actionPlayer, {hand:true, piles:true});
    return true;
  }
  const hand = discardableEffectHandCards(actionPlayer);
  if(hand.length < 2){
    toast('Cannot discard Berkeley Homeless - you need 2 cards in hand to expend');
    return true;
  }
  pickCardsVisual(hand, {
    title: 'Discard 2 hand cards to remove Berkeley Homeless',
    subtitle: 'You must expend 2 cards from your hand to discard this card',
    maxCount: 2,
    minCount: 2,
    confirmLabel: 'Expend & Discard'
  }, (chosen)=>{
    if(chosen.length < 2) return;
    const chosenIds = new Set(chosen.map(ch=>ch.iid));
    G.players[actionPlayer].hand = G.players[actionPlayer].hand.filter(h=>!chosenIds.has(h.iid));
    chosen.forEach(ch=>fatePushDiscard(actionPlayer, ch, {sound:false}));
    if(options.revealDiscard === true) {
      card.faceDown = false;
      showSantiagoDiscardBanner(card);
      window.FateV2CardMotionFx?.flyBoardCard(card, z, r, c, 'discard');
    }
    G.board[z][r][c] = null;
    fatePushDiscard(card.owner, card);
    toast('2 cards expended to remove Berkeley Homeless');
    renderBoardActionForPlayer(actionPlayer, {hand:true, piles:true});
  });
  return true;
}

// Shared by the main modal, nested picker inspections and deck/campaign dialogs.
function refinedCardInfoHTML(card, visual, {
  cardArt, voiceButton = '', hidden = false, badges = '', details = '', inDeckCount
}) {
  const concealed = hidden || visual.isHidden;
  const builder = inDeckCount != null;
  const portrait = !concealed && (window.FateActivationBanner?.portraitFor?.(card)
    || card.cinematicPortrait || visual.img);
  const fate = builder
    ? (typeof getPrintedFateLabel === 'function' ? getPrintedFateLabel(card) : (card.xFate ? 'X' : card.fate))
    : visual.fate;
  const cost = visual.cost > 0 ? ' (' + (visual.xCost ? 'X' : visual.cost) + ')' : '';
  const pressure = !builder && !concealed ? window.getCardPressurePillHTML?.(card) || '' : '';
  const esc = value => escapeHtml(String(value ?? ''));
  return `
    <div class="classic-card">
      <div class="classic-title">
        ${portrait ? `<img alt="" src="${esc(portrait)}" onerror="this.remove()">` : ''}
        <span>${esc(visual.name)}</span>${concealed ? '' : voiceButton}
      </div>
      <div class="cd-wrap classic-content">
        <div class="classic-rail"><div class="cd-img classic-art">${cardArt}</div></div>
        <div class="classic-info">
          <div class="classic-ability">
            ${!concealed && badges ? '<span class="cd-status-badges">' + badges + '</span>' : ''}
            <span>${esc(visual.ability)}</span>
          </div>
          <div class="classic-stats" data-card-affiliation="${esc(visual.aff)}">
            <span>${esc(visual.type)}${esc(cost)}</span>
            <span class="gold">${esc(fate)} Fate</span>
            ${pressure}
            <span class="affiliation">${esc(AFF_LABEL[visual.aff] || visual.aff)}</span>
            <span>${esc(getCardRarityLabel(visual.rarity))}</span>
            ${builder ? '<span class="gold">In deck: ' + esc(inDeckCount) + '</span>' : ''}
          </div>
          ${details}
          <div class="classic-effect">${esc(visual.effect)}</div>
          ${!concealed && card.flavor ? '<div class="classic-flavor">' + esc(card.flavor) + '</div>' : ''}
        </div>
      </div>
    </div>`;
}

function openCardDetail(card, fromHand=false, fromBoard=false) {
  // The hand viewer and info icons can open a card without a hand hint.
  // Only the local seat's instance can receive online placement actions.
  if(!fromBoard && card?.iid && typeof G !== 'undefined' && G?._fourPlayerOnline && G._phase7CurrentMultiplayer){
    const four=G._fourPlayerOnline;
    const ownSeat=four.seats.find(seat=>seat.seatId===four.seatId);
    fromHand=!!ownSeat?.hand?.some(held=>held.iid===card.iid) && !G._isSpectator;
  }
  if(card && fromHand && window.isPoopHand?.(G.currentPlayer) && G.players[G.currentPlayer].hand.some(c=>c.iid===card.iid)){
    card={iid:card.iid,id:'gorillatoken',owner:card.owner,img:'tok13.png',name:'Gorilla Poop',ability:'Disgusting!',effect:'This card replaces the visuals of all cards in your hand.'};
  }
  if(fromBoard && typeof G !== 'undefined' && G && G._consolidating) return;
  if(!card){
    if(G.selectedHandCard!==null) card=G.players[G.currentPlayer].hand[G.selectedHandCard];
    if(!card) return;
  }
  // A mandatory hand-limit choice owns the shared modal. Card detail writes
  // directly into that modal rather than going through showModal(), so opening
  // Ali (or any other card) could erase the discard picker while the rules
  // continued blocking every action. Restore the picker instead of allowing
  // card information to replace it.
  if(typeof G !== 'undefined' && G){
    const perspective = typeof getPerspectivePlayerIndex === 'function'
      ? getPerspectivePlayerIndex()
      : Number(G.currentPlayer);
    const authorityHandLimit = G._phase7PendingHandLimit || null;
    if(G._phase7CurrentMultiplayer === true
      && authorityHandLimit
      && Number(authorityHandLimit.playerIndex) === Number(perspective)){
      if(typeof window.fatePhase7EnsureHandLimitPickerVisible === 'function'){
        window.fatePhase7EnsureHandLimitPickerVisible();
      }
      if(typeof toast === 'function') toast('Discard down to the hand limit before opening card information.');
      return;
    }
    const perspectiveHand = G.players?.[perspective]?.hand;
    const localLimit = Number.isInteger(Number(perspective)) && typeof getActiveHandLimit === 'function'
      ? getActiveHandLimit(perspective)
      : 12;
    if(Array.isArray(perspectiveHand)
      && perspectiveHand.length > localLimit){
      if(typeof enforceHandLimit === 'function') enforceHandLimit(perspective);
      if(typeof toast === 'function') toast('Discard down to the hand limit before opening card information.');
      return;
    }
  }
  if(typeof G !== 'undefined' && G && G._cardDetailModalLockUntil && !window.__fateBypassCardDetailDelay) {
    const waitMs = Math.max(0, Number(G._cardDetailModalLockUntil) - Date.now());
    if(waitMs > 16) {
      clearTimeout(G._cardDetailModalDelayTimer);
      G._cardDetailModalDelayTimer = setTimeout(function(){
        window.__fateBypassCardDetailDelay = true;
        try { openCardDetail(card, fromHand, fromBoard); }
        finally { window.__fateBypassCardDetailDelay = false; }
      }, Math.min(waitMs, 1900));
      return;
    }
  }
  if(typeof resetModalChrome === 'function') resetModalChrome();
  const viewerP = getPerspectivePlayerIndex();
  const hideCard = !!((fromBoard||getBoardCardPosition(card)) && ((isFaceDownCard(card)&&card.owner!==viewerP)||(Number(card.owner)!==Number(viewerP)&&window.FateSaboteurClouds?.veilKey(G,viewerP))));
  const aff=AFF_COLOR[card.aff]||'#2a2a3a';
  const body=document.getElementById('modal-body');
  if(!body) return;
  const boardPos = getBoardCardPosition(card);
  const visual = getCardVisualData(card, viewerP, {boardPos});
  const modalEl = document.getElementById('modal');
  const modalBox = document.querySelector('#modal .modal');
  modalEl?.classList.add('card-detail-overlay');
  modalBox?.classList.add('card-detail-modal');
  preloadCardDetailImage(card);
  const useCanvasArt = !!(visual.img && typeof window.renderCanvasImage === 'function' && window.HTMLCanvasElement);
  const cardArt = visual.img
    ? (useCanvasArt ? '<canvas class="cd-img-canvas" aria-hidden="true"></canvas>' : `<img src="${visual.img}" alt="${escapeHtml(visual.name)}" width="280" height="392" decoding="async" loading="eager" fetchpriority="high">`)
    : `<span class="cd-fallback">${getAffIcon(visual.aff)}</span>`;
  const isAdaptiveTacticsToken = typeof isAchillesAdaptiveToken === 'function' && isAchillesAdaptiveToken(card);
  const voiceButton = (!hideCard && visual.type !== 'Supporter' && !isAdaptiveTacticsToken)
    ? `<button type="button" class="card-voice-btn" aria-label="Play next card voice" onclick="event.stopPropagation(); if(typeof playCardInformationAudio==='function') playCardInformationAudio('${escapeHtml(card.id)}',this);">♪</button>`
    : '';
  const trackerHtml = hideCard ? '<div class="cd-live-tracker">?</div>' : buildCardDetailTrackerHTML(card, viewerP, false);
  const lowMoraleExpiryBanner = !hideCard ? buildLowMoraleSupporterWarningHTML(card) : '';
  const moscowTenureBanner = !hideCard ? buildMoscowSupporterTenureHTML(card) : '';
  const copiedPassiveName = (!hideCard && String(card.id || '') === '37') ? (card._copiedPassiveName || card.copiedPassiveName || '') : '';
  const copiedPassiveEffect = (!hideCard && String(card.id || '') === '37') ? (card._copiedPassiveEffect || card.copiedPassiveEffect || '') : '';
  const copiedPassiveBanner = buildFrenchFusiliersCopyBannerHTML(copiedPassiveName, copiedPassiveEffect, visual) + (!hideCard ? buildWhisperTokenCopyBannerHTML(card) + buildTaylorCopyBannerHTML(card, visual) : '');
  const pierogiHandTurns = (!hideCard && fromHand && typeof isWojciechPierogiCounter === 'function' && isWojciechPierogiCounter(card))
    ? Math.max(0, Number(card._pierogiHandTurnsRemaining ?? 6))
    : null;
  const pierogiHandBanner = pierogiHandTurns === null ? '' : `
    <div class="cd-pierogi-lifetime">
      <span class="cd-pierogi-lifetime-label">Hand lifetime</span>
      <strong>${pierogiHandTurns} turn${pierogiHandTurns === 1 ? '' : 's'} remaining</strong>
      <span>It stays immune to all effects and cannot be discarded by your opponent.</span>
    </div>`;
  body.innerHTML = refinedCardInfoHTML(card, visual, {
    cardArt, voiceButton, hidden: hideCard,
    badges: moscowTenureBanner + lowMoraleExpiryBanner,
    details: trackerHtml + copiedPassiveBanner + pierogiHandBanner
  });
  if(useCanvasArt) {
    const canvas = body.querySelector('.cd-img-canvas');
    if(canvas) requestAnimationFrame(()=>window.renderCanvasImage(canvas, visual.img, {mode:'contain', parent:canvas.parentElement, background:'#080910'}));
  }
  document.getElementById('modal-title').textContent=visual.name;
  const acts=document.getElementById('modal-acts');
  acts.innerHTML='';
  const close=document.createElement('button');
  close.className='btn sm';close.textContent='Close';close.onclick=closeModal;
  if(!hideCard && typeof window.hasCardLorePage === 'function' && window.hasCardLorePage(card) && typeof window.openCardLoreFromInfo === 'function'){
    const lore=document.createElement('button');
    lore.className='btn sm';
    lore.textContent='Lore';
    lore.onclick=(ev)=>{
      if(ev){
        ev.preventDefault();
        ev.stopPropagation();
      }
      window.openCardLoreFromInfo(card);
    };
    acts.appendChild(lore);
  }
  acts.appendChild(close);
  if(!hideCard)window.appendArmyOrdersButton?.(card,fromHand,acts);
  if(typeof G !== 'undefined' && G && G._phase7CurrentMultiplayer === true
    && typeof window.fatePhase7PopulateCardActions === 'function'
    && window.fatePhase7PopulateCardActions(card, !!fromHand, !!fromBoard, acts)){
    window.appendLiveHeadmasterMark?.(card,acts);
    document.getElementById('modal').classList.add('on');
    return;
  }
  if(hideCard){
    document.getElementById('modal').classList.add('on');
    return;
  }
  const resolveOnlineActionPlayer = (reason)=>{
    if(!G._onlineRoomCode) return getPerspectivePlayerIndex();
    if(typeof window.fateResolveOnlineLocalPlayerIndex === 'function'){
      const resolved = Number(window.fateResolveOnlineLocalPlayerIndex(reason || 'card detail'));
      if(Number.isInteger(resolved)) return resolved;
    }
    if(Number.isInteger(G._onlinePlayerIndex)) return G._onlinePlayerIndex;
    if(Number.isInteger(G.localPlayerIndex)) return G.localPlayerIndex;
    if(Number.isInteger(G.viewerPlayerIndex)) return G.viewerPlayerIndex;
    return null;
  };
  // Display the disguise, but build placement and activation actions from the actual slot.
  if(card.id==='gorillatoken')card=G.players[G.currentPlayer].hand.find(c=>c.iid===card.iid)||card;
  const handActionPlayer = G._onlineRoomCode
    ? resolveOnlineActionPlayer('card detail hand actions')
    : getPerspectivePlayerIndex();
  const handActionIndex = G.players?.[handActionPlayer]?.hand?.findIndex(c=>c && card && c.iid===card.iid) ?? -1;
  const canUseHandCard = Number.isInteger(handActionPlayer) && handActionIndex > -1 && G.currentPlayer===handActionPlayer && G.phase==='main' && !G._isSpectator && G._onlineRole !== 'spectator';
  const canUseSantaAnnaLandscape = Number.isInteger(handActionPlayer)
    && handActionIndex > -1
    && G.currentPlayer === handActionPlayer
    && G.phase === 'main'
    && !fromBoard
    && !((typeof cardActsAsPassive === 'function' ? cardActsAsPassive(card, '70') : card.id==='70') && card.guerilla_transferred)
    && !G._isSpectator
    && G._onlineRole !== 'spectator'
    && typeof isLandscapeActive === 'function'
    && isLandscapeActive('igb16');
  if((fromHand||G.selectedHandCard!==null) && canUseSantaAnnaLandscape){
    const santa=document.createElement('button');
    santa.className='btn sm pri';
    santa.textContent='Prosperity';
    santa.onclick=()=>{playEffectActivationButtonSound(); activateSantaAnnaProsperityFromHand(card);};
    acts.appendChild(santa);
  }
  if((fromHand||G.selectedHandCard!==null) && !fromBoard && canUseHandCard){
    if((typeof cardActsAsPassive === 'function' ? cardActsAsPassive(card, '70') : card.id==='70') && card.guerilla_transferred){
      toast(card.name + ' cannot be set - it is debuffing this hand.');
      document.getElementById('modal').classList.add('on');
      return;
    }
    const isAchillesToken = typeof isAchillesAdaptiveToken === 'function' && isAchillesAdaptiveToken(card);
    const isDirectSetCard = isFishCounter(card) || isAchillesToken
      // Blame Game Supporters still use normal Supporter placement despite counting as Characters for effects.
      || card.type==='Supporter'
      || (typeof isWojciechPierogiCounter === 'function' && isWojciechPierogiCounter(card))
      || (typeof isWhisperOfTheHeartToken === 'function' && isWhisperOfTheHeartToken(card));
    if(isDirectSetCard){
      // Selva Islands Pirate (74) triggers on hand arrival; no manual action button.
      if(false && card.id==='74' && !(typeof isSupporterEffectSuppressed === 'function' && isSupporterEffectSuppressed(card))){
        const selva=document.createElement('button');
        selva.className='btn sm pri';selva.textContent='Activate Effect';
        selva.onclick=()=>{
          if(G._onlineRoomCode && typeof activateSelvaIslandsPirateFromHand === 'function'){
            activateSelvaIslandsPirateFromHand(card);
            return;
          }
          closeModal();
          const cp=G.currentPlayer;
          const idx=G.players[cp].hand.findIndex(c=>c.iid===card.iid);
          if(idx>-1){
            G.players[cp].hand.splice(idx,1);
            fatePushDiscard(cp, card);
            G.maxSupportsPerTurn = 3; // override for this turn
            G.selectedHandCard=null;
            toast('Selva Islands Pirate discarded — you can set 3 supporters this turn!');
            log(cp===0?'p1':'p2','Selva Islands Pirate: 3 supporters allowed this turn');
            playSfx('effect');
            renderGame({hand:true, topbar:true});
          }
        };
        acts.appendChild(selva);
      }
      const place=document.createElement('button');
      // Keep both input methods: modal Place on Board for precise selection,
      // plus hold/drag placement for faster play. Multiplayer-safe because
      // both routes use the same selected-hand-card placement state.
      place.className='btn sm pri'; place.dataset.placeFromHand='1'; place.textContent='Place on Board';
      place.onclick=()=>placeSelected();
      acts.appendChild(place);
    } else {
      const con=document.createElement('button');
      con.className='btn sm pri';
      if(card._bh03TransferPending === true){
        con.textContent='Transfer Pending';
        con.disabled=true;
        con.title='Ali cannot be consolidated until his transfer finishes.';
      } else {
        con.textContent='Consolidate';
        con.onclick=()=>initiateConsolidate();
      }
      acts.appendChild(con);
    }
  }
  const boardDetail = (()=>{
    const sameCard = (a,b)=>!!(a && b && (a === b || (a.iid && b.iid && a.iid === b.iid)));
    if(G.selectedBoardCard && sameCard(G.selectedBoardCard.card, card)) return G.selectedBoardCard;
    const pos = boardPos || (typeof getBoardCardPosition === 'function' ? getBoardCardPosition(card) : null);
    if(!pos) return null;
    const live = G.board && G.board[pos.z] && G.board[pos.z][pos.r] ? G.board[pos.z][pos.r][pos.c] : null;
    if(live && !sameCard(live, card)) return null;
    return {card:live || card, z:pos.z, r:pos.r, c:pos.c};
  })();
  if(boardDetail){
    const {card:bc,z,r,c}=boardDetail;
    if(window.canMarkFourPlayerCard?.(bc)){
      const mark=document.createElement('button');
      mark.className='btn sm pri';
      const refreshMark=()=>{mark.textContent=bc._fourPlayerProtected?'Unmark':'Mark';mark.setAttribute('aria-pressed',String(!!bc._fourPlayerProtected));mark.title='Marked cards cannot be used or targeted by other allies. Unmark to allow it again.';};
      refreshMark();
      mark.onclick=()=>{
        if(G.board?.[z]?.[r]?.[c]!==bc || !window.canMarkFourPlayerCard?.(bc))return;
        if(G._fourPlayerOnline){
          mark.disabled=true;
          window.fatePhase7MarkAlliedCard(bc,!bc._fourPlayerProtected).then(()=>{closeModal();}).finally(()=>{mark.disabled=false;});
          if(typeof playSfx==='function')playSfx('modalConfirm');
          return;
        }
        bc._fourPlayerProtected=!bc._fourPlayerProtected;
        if(typeof playSfx==='function')playSfx('modalConfirm');
        refreshMark();
      };
      const markWrap=document.createElement('span');markWrap.className='fourplayer-mark-help';
      const help=document.createElement('span');help.className='fourplayer-mark-tooltip';help.id='fourplayer-mark-tooltip';help.setAttribute('role','tooltip');
      help.textContent='Mark this card to protect it from teammates and allied AI. They will not use it for consolidation, move it, discard it, or activate its effects. Click Unmark to let them use it again.';
      mark.setAttribute('aria-describedby',help.id);markWrap.append(mark,help);acts.appendChild(markWrap);
    }
    const boardActionPlayer = G._onlineRoomCode
      ? resolveOnlineActionPlayer('card detail board actions')
      : getPerspectivePlayerIndex();
    const canUseBoardCard = Number.isInteger(boardActionPlayer)
      && bc.owner===boardActionPlayer
      && G.currentPlayer===boardActionPlayer
      && G.phase==='main'
      && !G._isSpectator
      && G._onlineRole !== 'spectator';
    const canDiscardBerkeleyHomeless = canDiscardBerkeleyHomelessEffect(bc, z, r, c, boardActionPlayer);
    if(canUseBoardCard && typeof hasDeferredLocalPicker === 'function' && hasDeferredLocalPicker(bc)){
      const resume=document.createElement('button');
      resume.className='btn sm pri'; resume.textContent='Activate Effect';
      resume.onclick=()=>resumeDeferredLocalPicker(bc);
      acts.appendChild(resume);
    }
    if(canDiscardBerkeleyHomeless){
      const berkeleyDisc=document.createElement('button');
      berkeleyDisc.className='btn sm danger';
      berkeleyDisc.textContent=isCardEffectSuppressed(bc) ? 'Discard' : 'Discard (expend 2 hand cards)';
      berkeleyDisc.onclick=()=>{
        confirmCardDiscard(bc, ()=>discardBerkeleyHomelessWithHandCost(bc, z, r, c),
          ()=>openCardDetail(bc, false, true));
      };
      acts.appendChild(berkeleyDisc);
    }
    if(isFaceDownCard(bc) && canUseBoardCard){
      const flip=document.createElement('button');
      flip.className='btn sm pri';
      flip.textContent='Flip / Activate Face Down';
      flip.onclick=()=>{
        closeModal();
        playEffectActivationButtonSound();
        showFaceDownEffectChoice(bc, ()=>flipFaceDownBoardCard(bc,z,r,c),
          (hasAuthoritativeWhenSetEffect(bc) && !bc._whenSetActivatedHidden && !bc.whenSetActivated && !bc.effectUsedInitial) || shouldShowManualCharacterEffectButton(bc) || (cardActsAsPassive(bc,'93') && !bc.effectUsedThisTurn)
            ? ()=>activateFaceDownBoardEffect(bc,z,r,c)
            : null);
      };
      acts.appendChild(flip);
    }
    if(canUseBoardCard && !(typeof hasDeferredLocalPicker === 'function' && hasDeferredLocalPicker(bc)) && !isFaceDownCard(bc) && typeof shouldShowManualCharacterEffectButton === 'function' && shouldShowManualCharacterEffectButton(bc)){
      // Coordinators: passive, no manual activation needed
      if(false){
        // No button needed — coordinators are automatic
      } else if(bc.type==='Initiator' && bc.effectUsedInitial && !bc.counterResourceKey && !['38','40'].includes(typeof getCardRuntimeEffectId === 'function' ? getCardRuntimeEffectId(bc) : String(bc.id || ''))){
        // Initiator already fired — no button
      } else if((bc.type==='Improvisor' && !['36','40','86','102','103','104','105','121','128','134','bh16','bh01'].includes(String(bc.id || ''))) || bc.id==='89'){
        // Improvisors are conditional/reactive and should not show a manual activation button.
      } else {
        const act=document.createElement('button');
        act.className='btn sm pri';
        const actionId=getCardRuntimeEffectId(bc);
        act.textContent=actionId === 'bh01'
          ? 'Move'
          : (String(bc.id || '') === '120' ? 'Daring Adventures'
          : (actionId === '36' ? 'Expend 1 counter'
          : (['134','86','103'].includes(actionId) ? 'Expend 2 counters'
          : (String(bc.id || '') === '121' ? 'Expend 1 counter'
          : (String(bc.id || '') === '38' ? 'Fat Fuck' : (String(bc.id || '') === 'bh16' ? 'Storm of Ten Thousand Blades' : (String(bc.id || '') === '20' ? 'Shield Wall' : 'Activate Effect')))))));
        act.onclick=()=>{playEffectActivationButtonSound(); closeModal(); triggerCharacterEffect(bc,z,r,c);};
        acts.appendChild(act);
      }
    }
    if(canUseBoardCard && getCardRuntimeEffectId(bc)==='bh01' && !isFaceDownCard(bc) && Math.max(0,Number(bc._braveHorizonsCounters??bc.counters?.braveHorizonsCounters)||0)>=2){
      const call=document.createElement('button');call.className='btn sm pri';call.textContent='Expend 2 counters';
      call.onclick=()=>{window.playBraveHorizonsCounterSfx?.(true);closeModal();window.activateAnickaVoyagerCallToArms?.(bc);};
      acts.appendChild(call);
    }
    // Show Discard button for your own board cards (except ALPINE Infantry).
    // Supporters can still be spent by consolidation and card effects, but are
    // no longer freely removable from their card info window.
    if(canUseBoardCard && bc.id!=='76'){
      const supporterActionsSuppressed = typeof isSupporterEffectSuppressed === 'function' && isSupporterEffectSuppressed(bc);
      if(!supporterActionsSuppressed && canUseBusserMoveButton(bc, boardActionPlayer)){
        const busBtn=document.createElement('button');
        busBtn.className='btn sm pri';busBtn.textContent='Bussing';
        busBtn.onclick=()=>{playEffectActivationButtonSound();closeModal();activateBusserMove(bc,z,r,c);};
        acts.appendChild(busBtn);
      }
      // Supporter active abilities — specific cards with board-activated effects
      const copiedExpeditionary = typeof cardActsAsPassive === 'function' && cardActsAsPassive(bc, '73');
      if(((typeof isCardSupporterForRules === 'function' ? isCardSupporterForRules(bc, boardActionPlayer) : bc.type==='Supporter') || copiedExpeditionary)){
        // ALPINE Expeditionary (73): move once per turn
        if(!supporterActionsSuppressed && (typeof cardActsAsPassive === 'function' ? cardActsAsPassive(bc, '73') : bc.id==='73') && bc._canMoveOncePerTurn && !bc._expMoved){
          const expBtn=document.createElement('button');
          expBtn.className='btn sm pri';expBtn.textContent='Activate Effect';
          expBtn.onclick=()=>{playEffectActivationButtonSound();closeModal();activateExpeditionaryMove(bc,z,r,c);};
          acts.appendChild(expBtn);
        }
      }
      if(!supporterActionsSuppressed && !isFaceDownCard(bc) && (typeof cardActsAsPassive === 'function' ? cardActsAsPassive(bc, '93') : bc.id==='93') && !bc.effectUsedThisTurn){
        const snowBtn=document.createElement('button');
        snowBtn.className='btn sm pri';snowBtn.textContent='Snowball Fight';
        snowBtn.onclick=()=>{playEffectActivationButtonSound();closeModal();activateWodnyPotokYouth(bc,z,r,c);};
        acts.appendChild(snowBtn);
      }
      if(String(bc.id || '') === '93' && !isFaceDownCard(bc)
        && !G._onlineRoomCode
        && G._phase7CurrentMultiplayer !== true
        && typeof availableMassSnowballSources === 'function'
        && availableMassSnowballSources(boardActionPlayer).length > 0){
        const massBtn=document.createElement('button');
        massBtn.className='btn sm pri';massBtn.textContent='Mass Snowball';
        massBtn.onclick=()=>{playEffectActivationButtonSound();closeModal();activateMassSnowball();};
        acts.appendChild(massBtn);
      }
      if(canUseBoardCard && typeof isLandscapeActive === 'function' && isLandscapeActive('igb7') && typeof canUsePanaceaLandscapeMoveCard === 'function' && canUsePanaceaLandscapeMoveCard(bc) && bc._landscapeEventideMovedTurn !== G.turn && !bc.cantBeMoved){
        const landMove=document.createElement('button');
        landMove.className='btn sm pri';
        landMove.textContent='Panacea Sailors';
        landMove.onclick=()=>{playEffectActivationButtonSound();closeModal();activateLandscapeEventideMove(bc,z,r,c);};
        acts.appendChild(landMove);
      }
      if(!(typeof isCardSupporterForRules === 'function' ? isCardSupporterForRules(bc, boardActionPlayer) : bc.type==='Supporter') || ALLOW_MANUAL_SUPPORTER_DISCARD){
        const disc=document.createElement('button');
        disc.className='btn sm danger';disc.textContent='Discard';
        disc.onclick=()=>{
          if(!canUseBoardCard || bc.owner !== boardActionPlayer || G.currentPlayer !== boardActionPlayer){
            toast('You can only discard your own card during your turn.');
            return;
          }
          closeModal();
          const discardAction = typeof window.discardBoardCard === 'function'
            ? window.discardBoardCard
            : discardBoardCard;
          const finishManualDiscard = function(){
            const stillOnBoard = G.board?.[z]?.[r]?.[c] === bc;
            if(stillOnBoard) return;
            log(bc.owner===0?'p1':'p2',`Discarded ${bc.name} from Zone ${z+1}`);
            G.selectedBoardCard=null;
            renderBoardActionForPlayer(bc.owner, {hand:false, piles:true});
          };
          const discardResult = discardAction(bc, z, r, c);
          if(discardResult && typeof discardResult.then === 'function') {
            discardResult.then(finishManualDiscard).catch(function(err){
              console.warn('Manual board discard did not complete', err);
            });
          } else {
            finishManualDiscard();
          }
        };
        const discardConfirmed = disc.onclick;
        disc.onclick=()=>confirmCardDiscard(bc, ()=>{
          if(G.board?.[z]?.[r]?.[c] !== bc || G.phase !== 'main') return;
          discardConfirmed();
        }, ()=>openCardDetail(bc, false, true));
        acts.appendChild(disc);
      }
    }
  }
  document.getElementById('modal').classList.add('on');
  if(typeof tutorialOnCardDetailOpened === 'function') {
    setTimeout(function(){ tutorialOnCardDetailOpened(card); }, 0);
  }
}

function openCardDetailFromDeckPreview(card, returnToPreview) {
  openCardDetail(card, false, false);
  const backToPreview = function(ev){
    if(ev && typeof ev.preventDefault === 'function') ev.preventDefault();
    if(ev && typeof ev.stopPropagation === 'function') ev.stopPropagation();
    if(typeof dismissCardInfoOverlay === 'function') dismissCardInfoOverlay();
    if(typeof returnToPreview === 'function') returnToPreview();
    const modalEl = document.getElementById('modal');
    if(modalEl) modalEl.classList.add('on');
  };
  const acts = document.getElementById('modal-acts');
  const closeBtn = acts && Array.from(acts.querySelectorAll('button')).find(btn => /^close$/i.test(((window.FateI18n ? window.FateI18n.sourceText(btn) : btn?.textContent) || '').trim()));
  if(closeBtn) {
    closeBtn.textContent = 'Back';
    closeBtn.onclick = backToPreview;
  }
}
window.openCardDetailFromDeckPreview = openCardDetailFromDeckPreview;

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
//  HELPER MODALS
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
function confirmCardDiscard(card, onConfirm, onCancel) {
  let settled = false;
  showModal('Discard card?', '<div class="card-discard-confirm-copy"><span class="card-discard-confirm-kicker">Confirm discard</span><h3>'
    + escapePlacementAnimHtml(card?.name || 'This card')
    + '</h3><p>This card will leave the board and go to the discard pile.</p></div>', [
    {label:'Keep Card', action:function(){ if(settled) return; settled=true; closeModal(); if(onCancel) onCancel(); }},
    {label:'Discard', danger:true, action:function(){ if(settled) return; settled=true; closeModal(); onConfirm(); }}
  ], {immediate:true});
  document.querySelector('#modal .modal')?.classList.add('card-discard-confirm-modal');
  document.querySelector('#modal-acts button')?.focus();
}
window.confirmCardDiscard = confirmCardDiscard;

function resetModalChrome() {
  const modalEl = document.getElementById('modal');
  if(modalEl) {
    modalEl.classList.remove('match-overview-modal', 'online-match-overview-modal', 'no-edge-corners-modal', 'card-detail-overlay', 'preset-order-modal', 'public-decks-performance-layer');
    delete modalEl.dataset.chooseDeckOpen;
    delete modalEl.dataset.pileInspectorKey;
  }
  if(document.body) document.body.classList.remove('choose-deck-open', 'public-decks-performance-active');
  const modalBox = document.querySelector('#modal .modal');
  if(modalBox){
    modalBox.classList.remove('profile-view-modal-v2', 'profile-edit-modal-v2');
    modalBox.querySelectorAll('.preset-order-top-close').forEach(function(el){ el.remove(); });
    // The modal node is shared by every window. Restore its one permanent class
    // instead of maintaining an incomplete list of temporary picker classes.
    modalBox.className = 'modal';
    delete modalBox.dataset.chooseDeckModal;
    modalBox.removeAttribute('style');
  }
  if(modalEl) delete modalEl.dataset.escapeLocked;
  const titleEl = document.getElementById('modal-title');
  if(titleEl) titleEl.removeAttribute('style');
  const actsEl = document.getElementById('modal-acts');
  if(actsEl) actsEl.removeAttribute('style');
  const bodyEl = document.getElementById('modal-body');
  if(bodyEl){
    bodyEl.removeAttribute('style');
  }
}

function shouldUseCardEffectModal(title, bodyHtml, actions) {
  const titleStr = typeof title === 'string' ? title : String(title || '');
  const bodyStr = String(bodyHtml || '');
  const cardEffectTitles = new Set([
    'Variable Cost',
    'Over-Reinforcement',
    'Chaparral Hoplite',
    'Artillery Distance',
    'Rearrange Top 5'
  ]);
  const inGame = !!document.getElementById('s-game')?.classList.contains('active');
  if(!inGame) return false;
  if(!cardEffectTitles.has(titleStr)) return false;
  if(/reaction-panel|cd-wrap|visual-grid|zone-picker-wrap|deck-pick-grid|profile-wrap|match-overview|pd-preview/i.test(bodyStr)) return false;
  if(/leave|surrender|disconnect|error|match overview/i.test(titleStr)) return false;
  return (actions || []).length > 0 && (actions || []).length <= 6;
}

function showJorgeTypeDeclarationPicker(actions, options = {}) {
  const choices=(actions||[]).filter(action=>['Initiator','Improvisor','Coordinator','Dauntless'].includes(action.label)).map(action=>({
    ...action, action:function(event){
      closeModal({cardChoiceResolved:true});
      return action.action?.(event);
    }
  }));
  showModal('A Caribbea for All',
    '<div class="jorge-declaration"><div class="jorge-declaration-hero">'+
    '<img src="pfp/card-105-portrait.png" alt="Jorge Alvarez (Revolutionary)">'+
    '<div><span class="jorge-declaration-kicker">Jorge Alvarez · Revolutionary</span>'+
    '<h3>Rally for Caribbea.</h3><p>Declare a character card type.</p></div></div>'+
    '<div class="jorge-declaration-rule"><span>On your opponent’s next turn</span>'+
    '<p>If they consolidate your declared type, trigger a <strong>Call to Arms</strong> for yourself.</p></div>'+
    '<div class="jorge-declaration-prompt">Choose your declared type</div></div>', choices, {immediate:true,onOpen:function(){
      const modal=document.getElementById('modal');
      modal._mandatoryCardChoice=true;
      if(options.promptId) modal.querySelector('.jorge-declaration').dataset.phase7PromptId=String(options.promptId);
    }});
}

function showAnneActionDeclarationPicker(actions, options = {}) {
  const choices=(actions||[]).map(action=>({...action,
    label:action.label === 'Draw' ? 'Draw Cards' : action.label === 'Search' ? 'Search Cards' : action.label,
    action:function(event){
    closeModal({cardChoiceResolved:true});return action.action?.(event);
  }}));
  showModal('Strategy of a Revolution',
    '<div class="jorge-declaration anne-declaration"><div class="jorge-declaration-hero">'+
    '<img src="pfp/card-107-portrait.svg?v=20261010" alt="Anne Stone (Revolutionary)">'+
    '<div><span class="jorge-declaration-kicker">Anne Stone · Revolutionary</span>'+
    '<h3>Plan the path to liberation.</h3><p>Declare your opponent’s next effect.</p></div></div>'+
    '<div class="jorge-declaration-rule"><span>On your opponent’s next turn</span>'+
    '<p><strong>The first matching effect grants Anne +8 Fate.</strong></p>'+
    '<p>Only effects count. Normal draws and other normal game actions do not.</p></div>'+
    '</div>',choices,
    {immediate:true,onOpen:function(){
      const modal=document.getElementById('modal');modal._mandatoryCardChoice=true;
      if(options.promptId) modal.querySelector('.anne-declaration').dataset.phase7PromptId=String(options.promptId);
    }});
}

function renderCardEffectModalBody(title, bodyHtml) {
  return '<div class="card-effect-window-shell">'+
    '<div class="card-effect-window-kicker">Card Effect</div>'+
    '<div class="card-effect-window-rule">'+bodyHtml+'</div>'+
  '</div>';
}

function isHandLimitDiscardModalOpen() {
  const modal = document.getElementById('modal');
  return !!(modal && modal.classList.contains('on') && modal.querySelector('.hand-limit-discard'));
}

function isAuthoritativeLocalHandLimitPending() {
  if((typeof G!=='undefined'&&G?._warReplayMode)||document.body?.classList?.contains('war-replay-active'))return false;
  if(typeof G === 'undefined' || !G || G._phase7CurrentMultiplayer !== true) return false;
  const pending = G._phase7PendingHandLimit || null;
  const localPlayer = Number.isInteger(Number(G._onlinePlayerIndex))
    ? Number(G._onlinePlayerIndex)
    : Number(G.localPlayerIndex);
  return !!(pending && Number(pending.playerIndex) === localPlayer);
}
function authoritativeHandLimitCloseIsAllowed() {
  return Number((typeof G !== 'undefined' && G && G._authoritativeHandLimitModalCloseAllowedUntil) || 0) > Date.now();
}
function allowAuthoritativeHandLimitModalClose(durationMs) {
  if(typeof G === 'undefined' || !G) return false;
  const duration = Math.max(250, Number(durationMs) || 2200);
  G._authoritativeHandLimitModalCloseAllowedUntil = Date.now() + duration;
  clearTimeout(G._authoritativeHandLimitModalCloseTimer);
  G._authoritativeHandLimitModalCloseTimer = setTimeout(function(){
    if(typeof G === 'undefined' || !G) return;
    delete G._authoritativeHandLimitModalCloseAllowedUntil;
    G._authoritativeHandLimitModalCloseTimer = null;
    if(isAuthoritativeLocalHandLimitPending()
      && typeof window.fatePhase7EnsureHandLimitPickerVisible === 'function'){
      window.fatePhase7EnsureHandLimitPickerVisible();
    }
  }, duration + 40);
  return true;
}
window.isAuthoritativeLocalHandLimitPending = isAuthoritativeLocalHandLimitPending;
window.allowAuthoritativeHandLimitModalClose = allowAuthoritativeHandLimitModalClose;

// Some startup and screen cleanup code predates authoritative mandatory
// choices and removes the shared modal class directly. Restore ownership in
// the same microtask, before the browser can paint a flash or lose clicks.
if(typeof MutationObserver !== 'undefined'){
  const installAuthoritativeHandLimitModalGuard = function(){
    const modal = document.getElementById('modal');
    if(!modal || modal.dataset.authoritativeHandLimitGuard === '1') return;
    modal.dataset.authoritativeHandLimitGuard = '1';
    new MutationObserver(function(){
      if(!modal.classList.contains('on')
        && modal.querySelector('.phase7-hand-limit-discard')
        && isAuthoritativeLocalHandLimitPending()
        && !authoritativeHandLimitCloseIsAllowed()){
        modal.classList.add('on');
        if(document.body) document.body.classList.add('hand-limit-discard-active');
      }
    }).observe(modal, {attributes:true, attributeFilter:['class']});
  };
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', installAuthoritativeHandLimitModalGuard, {once:true});
  else installAuthoritativeHandLimitModalGuard();
}

function queueModalBehindHandLimit(title, bodyHtml, actions, opts) {
  if(typeof G === 'undefined' || !G) return false;
  if(!Array.isArray(G._afterHandLimitModalQueue)) G._afterHandLimitModalQueue = [];
  const titleKey = String(title || '');
  const bodyKey = String(bodyHtml || '');
  const duplicate = G._afterHandLimitModalQueue.some(function(entry){
    return entry && entry.titleKey === titleKey && entry.bodyKey === bodyKey;
  });
  if(!duplicate) {
    G._afterHandLimitModalQueue.push({title, bodyHtml, actions, opts, titleKey, bodyKey});
    if(G._afterHandLimitModalQueue.length > 8) G._afterHandLimitModalQueue.splice(0, G._afterHandLimitModalQueue.length - 8);
  }
  return true;
}

function showNextModalAfterHandLimit() {
  if(typeof G === 'undefined' || !G || G._handLimitDiscard || isHandLimitDiscardModalOpen()) return false;
  const queue = Array.isArray(G._afterHandLimitModalQueue) ? G._afterHandLimitModalQueue : [];
  const next = queue.shift();
  if(!queue.length) delete G._afterHandLimitModalQueue;
  if(!next) return false;
  setTimeout(function(){
    if(typeof G !== 'undefined' && G && !G._handLimitDiscard && !isHandLimitDiscardModalOpen()) {
      showModal(next.title, next.bodyHtml, next.actions, Object.assign({}, next.opts || {}, {_handLimitQueued:true}));
    } else {
      queueModalBehindHandLimit(next.title, next.bodyHtml, next.actions, next.opts);
    }
  }, 0);
  return true;
}

function showModal(title, bodyHtml, actions, opts) {
  const titleStr = typeof title === 'string' ? title : String(title||'');
  const incomingHandLimit = /hand-limit-discard/.test(String(bodyHtml || ''));
  // Both single-player and the server-authoritative multiplayer renderer use
  // the shipping hand-limit modal.  The authoritative renderer owns the
  // pending choice on the server rather than through G._handLimitDiscard, so
  // the visible modal itself is the source of truth for modal ordering.
  if(!incomingHandLimit && isHandLimitDiscardModalOpen()) {
    queueModalBehindHandLimit(title, bodyHtml, actions, opts);
    return false;
  }
  const effectModal = shouldUseCardEffectModal(titleStr, bodyHtml, actions);
  if(effectModal && deferPickerUntilAnimationFinishes(()=>showModal(title, bodyHtml, actions, opts))) return;
  // Online matches use a different heading, but this is the same concede
  // decision and must share the shipping single-player confirmation chrome.
  const endGameModal = /^(?:End Game\?|Leave Online Match\?)$/i.test(titleStr);
  const skipDecorate = !!(opts && opts.skipDecorate);
  if(!(opts && opts.immediate)){
    const setEffectWait = effectModal && typeof G !== 'undefined' && G
      ? Math.max(0, (Number(G._setEffectModalLockUntil) || 0) - Date.now())
      : 0;
    const wait = Math.max((typeof getInteractionAnimationDelayMs === 'function' ? getInteractionAnimationDelayMs() : getPlacementUiDelayMs()), setEffectWait);
    if(wait > 0){
      setTimeout(()=>showModal(title, bodyHtml, actions, opts), wait);
      return;
    }
  }
  resetModalChrome();
  const titleEl = document.getElementById('modal-title');
  if(titleStr.includes('<')) titleEl.innerHTML = titleStr;
  else titleEl.textContent = titleStr;
  const modalBox = document.querySelector('#modal .modal');
  if(modalBox && effectModal) modalBox.classList.add('card-effect-modal');
  if(modalBox && endGameModal) modalBox.classList.add('end-game-confirm-modal');
  document.getElementById('modal-body').innerHTML=effectModal ? renderCardEffectModalBody(titleStr, bodyHtml) : (endGameModal ? '<div class="end-game-confirm"><span class="end-game-confirm-mark" aria-hidden="true">!</span><div><strong>Forfeit this match?</strong><p>'+bodyHtml+'</p></div></div>' : bodyHtml);
  const acts=document.getElementById('modal-acts');
  acts.innerHTML='';
  window.__fateCurrentModalActions = actions || [];
  (actions||[]).forEach(a=>{
    if(a && a.hidden) return;
    const btn=document.createElement('button');
    btn.className='btn sm'+(a.danger?' danger':'')+(a.pri?' pri':'');
    btn.textContent=a.label;
    btn.disabled=!!a.disabled;
    btn.onclick=function(e){
      if(a.disabled)return false;
      if(btn.dataset.submitting === '1') return false;
      if(typeof playSfx === 'function' && !a.silent){
        const label = String(a.label || '').toLowerCase();
        const cancelLike = a.danger || /cancel|close|back|skip|decline|no|leave/.test(label);
        if(a.sfx) playSfx(a.sfx);
        else if(effectModal && !cancelLike) playEffectActivationButtonSound();
        else playSfx(cancelLike ? 'modalCancel' : 'modalConfirm');
      }
      if(typeof a.action === 'function') {
        const result = a.action(e);
        const finishDeferred = function(){
          if(typeof maybeCompleteDeferredTurnEnd === 'function') maybeCompleteDeferredTurnEnd('modal-action');
        };
        if(result && typeof result.then === 'function') {
          btn.dataset.submitting = '1';
          btn.disabled = true;
          btn.classList.add('is-submitting');
          result.then(function(){ setTimeout(finishDeferred, 0); }, function(){ btn.dataset.submitting = ''; btn.disabled = false; btn.classList.remove('is-submitting'); setTimeout(finishDeferred, 0); });
        } else {
          setTimeout(finishDeferred, 0);
        }
        return result;
      }
    };
    acts.appendChild(btn);
  });
  document.getElementById('modal').classList.add('on');
  if(incomingHandLimit && document.body) document.body.classList.add('hand-limit-discard-active');
  if(opts && typeof opts.onOpen === 'function') {
    try { opts.onOpen(); }
    catch(error) { console.error('Modal onOpen callback failed', error); }
  }
  const inGameModal = !!document.getElementById('s-game')?.classList.contains('active');
  if(!skipDecorate && !inGameModal && typeof FateSVG !== 'undefined' && FateSVG && typeof FateSVG.decorate === 'function'){
    const modalNode = document.getElementById('modal');
    const decorateModal = function(){ requestAnimationFrame(function(){ FateSVG.decorate(modalNode); }); };
    if(typeof requestIdleCallback === 'function') requestIdleCallback(decorateModal, {timeout:260});
    else setTimeout(decorateModal, 140);
  }
  if(!(opts && opts.silentOpen)) playSfx('menuOpen');
}

function closeModal(opts) {
  const modal = document.getElementById('modal');
  if(modal?._mandatoryCardChoice && !(opts && opts.cardChoiceResolved)) return false;
  if(modal) delete modal._mandatoryCardChoice;
  const closingHandLimit = isHandLimitDiscardModalOpen();
  if(closingHandLimit
    && isAuthoritativeLocalHandLimitPending()
    && !authoritativeHandLimitCloseIsAllowed()
    && !(opts && opts.authoritativeHandLimitResolved)) return false;
  if(closingHandLimit && !(opts && opts.forceHandLimitClose)) return false;
  if(modal?.querySelector('.move-target-picker-modal') && window._boleslawMoveTicket
    && !window._boleslawMoveConfirming){
    window._boleslawMoveTicket(false);
    window._boleslawMoveTicket=null;
  }
  modal.classList.remove('on');
  if(closingHandLimit && document.body) document.body.classList.remove('hand-limit-discard-active');
  resetModalChrome();
  if(typeof dismissCardInfoOverlay === 'function') dismissCardInfoOverlay();
  if(!(opts && opts.silent) && typeof playSfx === 'function') playSfx('menuClose');
  if(typeof maybeCompleteDeferredTurnEnd === 'function') setTimeout(function(){ maybeCompleteDeferredTurnEnd('modal-close'); }, 0);
  if(closingHandLimit && !(opts && opts.deferQueuedModals)) showNextModalAfterHandLimit();
  return true;
}

function openInteractiveCardDetailFromPicker(card, entry) {
  if(!card || typeof openCardDetail !== 'function' || typeof G === 'undefined' || !G) return false;
  const sameLiveCard = function(live, candidate) {
    if(!live || !candidate) return false;
    if(live === candidate) return true;
    return !!(live.iid && candidate.iid && live.iid === candidate.iid);
  };
  const openBoard = function(live, z, r, c) {
    G.selectedHandCard = null;
    G.selectedBoardCard = {card:live, z:z, r:r, c:c};
    openCardDetail(live, false, true);
    return true;
  };
  if(entry && Number.isInteger(entry.z) && Number.isInteger(entry.r) && Number.isInteger(entry.c)) {
    const live = G.board && G.board[entry.z] && G.board[entry.z][entry.r] ? G.board[entry.z][entry.r][entry.c] : null;
    if(sameLiveCard(live, card)) return openBoard(live, entry.z, entry.r, entry.c);
  }
  if(G.board && typeof forEachBoardCard === 'function') {
    let found = null;
    forEachBoardCard(function(live, z, r, c) {
      if(!found && sameLiveCard(live, card)) found = {live:live, z:z, r:r, c:c};
    });
    if(found) return openBoard(found.live, found.z, found.r, found.c);
  }
  const players = Array.isArray(G.players) ? G.players : [];
  const onlinePlayer = (G._onlineRoomCode && typeof window.fateResolveOnlineLocalPlayerIndex === 'function')
    ? window.fateResolveOnlineLocalPlayerIndex('picker card detail hand actions')
    : null;
  const preferred = [];
  if(Number.isInteger(onlinePlayer)) preferred.push(onlinePlayer);
  const perspective = typeof getPerspectivePlayerIndex === 'function' ? getPerspectivePlayerIndex() : G.localPlayerIndex;
  if(Number.isInteger(perspective) && preferred.indexOf(perspective) < 0) preferred.push(perspective);
  if(Number.isInteger(G.currentPlayer) && preferred.indexOf(G.currentPlayer) < 0) preferred.push(G.currentPlayer);
  for(let p = 0; p < players.length; p++) if(preferred.indexOf(p) < 0) preferred.push(p);
  for(const p of preferred) {
    const hand = players[p] && Array.isArray(players[p].hand) ? players[p].hand : null;
    if(!hand) continue;
    const idx = hand.findIndex(function(live){ return sameLiveCard(live, card); });
    if(idx >= 0) {
      G.selectedBoardCard = null;
      G.selectedHandCard = idx;
      openCardDetail(hand[idx], true, false);
      return true;
    }
  }
  return false;
}

function inspectPickerCardDetail(card, entry) {
  if(openInteractiveCardDetailFromPicker(card, entry)) return;
  if(card && typeof showCardInfoOverlay === 'function') showCardInfoOverlay(card);
}

function hydratePickerCardPresentation(card) {
  if(!card || typeof card !== 'object') return card;
  let definition = null;
  try{
    const definitions = (typeof CARDS !== 'undefined' && Array.isArray(CARDS)) ? CARDS : (Array.isArray(window.CARDS) ? window.CARDS : []);
    definition = definitions.find(function(candidate){ return String(candidate?.id || '') === String(card.id || ''); }) || null;
  }catch(e){}
  if(!definition) return card;
  ['img','runtimeImg','rarity','type','name','ability','effect','flavor','cost','xCost','xFate','set'].forEach(function(key){
    if((card[key] == null || card[key] === '') && definition[key] != null) card[key] = definition[key];
  });
  if(!String(card.aff || '').trim()) card.aff = String(definition.aff || definition.affiliation || '');
  if(card.fate == null && definition.fate != null) card.fate = definition.fate;
  if(card.currentFate == null && definition.fate != null) card.currentFate = definition.fate;
  return card;
}

function resolveEffectPromptSourceCard(source) {
  if(source && typeof source === 'object') return source;
  const sourceId = String(source || '');
  if(!sourceId) return null;
  let live = null;
  if(typeof forEachBoardCard === 'function') {
    forEachBoardCard(function(card){
      if(!live && card && (String(card.iid || '') === sourceId || String(card.id || '') === sourceId)) live = card;
    });
  }
  if(live) return live;
  return (typeof CARDS !== 'undefined' && Array.isArray(CARDS))
    ? (CARDS.find(function(card){ return card && String(card.id || '') === sourceId; }) || null)
    : null;
}

function getMultiplayerCardSelectionTitle(source) {
  const card = resolveEffectPromptSourceCard(source);
  return card && card.name ? ('Resolve ' + card.name) : 'Resolve Effect';
}

function getMultiplayerBoardPromptTitle(source) {
  const card = resolveEffectPromptSourceCard(source);
  if(card && String(card.id || '') === '54') return String(card.ability || 'Elusive Movements');
  return card && card.name ? ('Resolve ' + card.name + ' Effect') : 'Resolve Effect';
}

if(typeof window !== 'undefined') {
  window.getMultiplayerCardSelectionTitle = getMultiplayerCardSelectionTitle;
  window.getMultiplayerBoardPromptTitle = getMultiplayerBoardPromptTitle;
}

function pickAnyBoardCard(owner, callback) {
  const entries=[];
  forEachBoardCard((card,z,r,c)=>entries.push({card,z,r,c}));
  if(!entries.length){toast('No cards on the field');return;}
  // For any-board selection, fall back to the grid picker
  pickCardsVisual(entries.map(e=>e.card), {
    title: 'Select Target',
    subtitle: 'Any card on the field',
    maxCount: 1,
    confirmLabel: 'Confirm',
    positionEntries: entries
  }, (chosen)=>{
    if(!chosen.length) return;
    const picked = entries.find(e=>e.card===chosen[0]);
    if(picked && callback) window.resolveSinglePick(callback,picked.card,picked.z,picked.r,picked.c);
  });
}

// Choice UI must wait for the complete presentation, even for immediate prompts.
function getChoicePresentationDelayMs(){
  const game = typeof G !== 'undefined' ? G : null;
  if(!game) return 0;
  const now = Date.now();
  return Math.max(0,
    (Number(game._coordinatorSignatureUntil) || 0)-now,
    (Number(game._effectActivationPresentationLockUntil) || 0)-now,
    typeof getInteractionAnimationDelayMs === 'function' ? getInteractionAnimationDelayMs() : 0,
    typeof effectActivationPredecessorRemaining === 'function' ? effectActivationPredecessorRemaining() : 0,
    typeof effectActivationConsolidationGapRemaining === 'function' ? effectActivationConsolidationGapRemaining() : 0,
    window.FateActivationBanner?.isActive?.() ? 80 : 0,
    typeof document!=='undefined' && document.querySelector('.support-company-cinematic') ? 80 : 0,
    typeof _effectActivationCinematicQueue !== 'undefined' && (_effectActivationCinematicShowing || _effectActivationCinematicQueue.length) ? 80 : 0);
}

// A quiet interval closes the handoff gap between consolidation, its banner,
// and an effect queued by the resulting state update.
let supportCompanyQuietGame=null;
let supportCompanyQuietSince=0;
function getSupportCompanyPresentationDelayMs(){
  const game=typeof G!=='undefined'?G:null;
  const now=Date.now();
  if(game!==supportCompanyQuietGame){supportCompanyQuietGame=game;supportCompanyQuietSince=now;}
  const remaining=getChoicePresentationDelayMs();
  if(remaining>0){supportCompanyQuietSince=now;return Math.max(remaining,80);}
  return Math.max(0,120-(now-supportCompanyQuietSince));
}
function waitForSupportCompanyPresentation(isCurrent=()=>true){
  const deadline=Date.now()+5000;
  const epoch=window.FATE_MATCH_EPOCH;
  return new Promise(resolve=>{
    function check(){
      if(epoch!==window.FATE_MATCH_EPOCH||!isCurrent()){resolve(false);return;}
      const remaining=getSupportCompanyPresentationDelayMs();
      if(remaining<=0 || Date.now()>=deadline){resolve(true);return;}
      setTimeout(check,Math.min(80,Math.max(16,remaining)));
    }
    check();
  });
}
window.getSupportCompanyPresentationDelayMs=getSupportCompanyPresentationDelayMs;
window.waitForSupportCompanyPresentation=waitForSupportCompanyPresentation;

function deferPickerUntilAnimationFinishes(open){
  const game = typeof G !== 'undefined' ? G : null;
  if(!game) return false;
  const wait = getChoicePresentationDelayMs();
  if(wait <= 0) return false;
  const expiryEpoch = Number(game._pickerExpiryEpoch) || 0;
  const pickerTurn = game.turn;
  game._deferredCardPickers = (Number(game._deferredCardPickers) || 0)+1;
  setTimeout(function(){
    game._deferredCardPickers = Math.max(0,game._deferredCardPickers-1);
    if(typeof G !== 'undefined' && G === game && G.turn === pickerTurn && (Number(G._pickerExpiryEpoch) || 0) === expiryEpoch) open();
  },Math.max(16,wait));
  return true;
}

function pickCardInZone(z, prompt, callback, filter=null, onCancel=null, sourceCard=null) {
  const viewerP = G.currentPlayer;
  const entries=[];
  G.board[z].forEach((row,r)=>row.forEach((cell,c)=>{
    if(cell&&(!filter||filter(cell,z,r,c))) entries.push({card:cell,z,r,c});
  }));
  if(entries.length===0){toast('No valid targets in this zone');return false;}
  return showZonePicker(z, prompt, entries, 1, viewerP, (chosen)=>{
    if(!chosen.length) return;
    const picked = chosen[0];
    window.resolveSinglePick(callback,picked.card,picked.z,picked.r,picked.c);
  }, filter, onCancel, sourceCard);
}

function pickMultipleInZone(z, max, prompt, callback, filter=null, onCancel=null, sourceCard=null, minCount=1) {
  const viewerP = G.currentPlayer;
  const entries=[];
  G.board[z].forEach((row,r)=>row.forEach((cell,c)=>{
    if(cell&&(!filter||filter(cell,z,r,c))) entries.push({card:cell,z,r,c});
  }));
  if(!entries.length){toast('No valid targets in this zone');return false;}
  return showZonePicker(z, prompt, entries, max, viewerP, callback, filter, onCancel, sourceCard, minCount);
}

function getBoardTargetPickerRowLabel(rowIndex, viewerP) {
  if(rowIndex === 1) return 'Contested';
  if(rowIndex === 0) return viewerP === 1 ? 'Your Side' : 'Opponent Side';
  if(rowIndex === 2) return viewerP === 0 ? 'Your Side' : 'Opponent Side';
  return rowIndex < 1 ? 'Opponent Side' : 'Your Side';
}

function showBoardTargetPicker(opts, onConfirm) {
  opts=opts||{};
  if(G?._fourPlayer){
    opts={...opts,fourPlayerSeat:window.getFourPlayerPromptSeat?.(opts)};
    const candidates=(opts.entries||[]).filter(entry=>entry&&(entry.card||opts.allowSquareTargets));
    const routed=window.routeFourPlayerPicker?.(candidates,opts,onConfirm);
    if(routed?.handled)return routed.result;
  }
  if(opts && !opts._boleslawCopyPickerTracked && typeof window.trackBoleslawCopyPicker==='function'){
    const tracked=window.trackBoleslawCopyPicker(onConfirm,opts.onCancel);
    if(tracked){
      opts={...opts,onCancel:tracked.cancel,_boleslawCopyPickerTracked:true};
      onConfirm=tracked.confirm;
    }
  }
  if(!opts.sourceCard && typeof localPickerSource === 'function') opts={...opts,sourceCard:localPickerSource()};
  if(deferPickerUntilAnimationFinishes(()=>showBoardTargetPicker(opts, onConfirm))) return;
  const interactionWait = opts?.immediate === true
    ? 0
    : (typeof getInteractionAnimationDelayMs === 'function' ? getInteractionAnimationDelayMs() : 0);
  if(interactionWait > 0){
    setTimeout(function(){ showBoardTargetPicker(opts, onConfirm); }, interactionWait);
    return;
  }
  const viewerP = typeof opts.viewerPlayerIndex === 'number' ? opts.viewerPlayerIndex : getPerspectivePlayerIndex();
  const allowSquareTargets = !!(opts && opts.allowSquareTargets);
  const entries = (opts.entries || []).filter(function(entry){ return entry && (entry.card || allowSquareTargets); });
  if(!entries.length){ toast(opts.emptyMessage || 'No valid targets'); opts.onCancel?.(); return; }
  const maxCount = Math.max(1, Math.min(opts.maxCount || 1, entries.length));
  const minCount = Math.max(0, Math.min(opts.minCount === undefined ? 1 : Number(opts.minCount) || 0, maxCount));
  const zones = (opts.visibleZones && opts.visibleZones.length
    ? opts.visibleZones
    : (opts.zones && opts.zones.length ? opts.zones : [entries[0].z])).filter(function(z, idx, arr){
    return typeof z === 'number' && arr.indexOf(z) === idx;
  }).sort(function(a,b){ return a-b; });
  const byPos = new Map();
  entries.forEach(function(entry){ byPos.set(entry.z + ':' + entry.r + ':' + entry.c, entry); });
  let selected = [];
  let selectionCommitted = false;
  const confirmCharacterBanner = window.FateActivationBanner?.pickerConfirmation(opts.sourceCard);

  function commitSelection(){
    if(selectionCommitted || selected.length < minCount) return false;
    selectionCommitted = true;
    const chosen = selected.slice();
    closeModal();
    if(typeof onConfirm === 'function') onConfirm(chosen);
    confirmCharacterBanner?.();
    return true;
  }

  function openPickerCardInfo(ev, card, entry) {
    if(ev) {
      ev.preventDefault();
      ev.stopPropagation();
    }
    inspectPickerCardDetail(card, entry);
  }

  function updateSelection(body) {
    body.querySelectorAll('.board-target-cell.is-selected').forEach(function(el){ el.classList.remove('is-selected'); });
    selected.forEach(function(entry){
      const el = body.querySelector('[data-picker-pos="' + entry.z + ':' + entry.r + ':' + entry.c + '"]');
      if(el) el.classList.add('is-selected');
    });
    const count = body.querySelector('.board-target-count');
    if(count) count.textContent = selected.length + '/' + maxCount + ' selected';
  }

  const body = document.createElement('div');
  const usesZoneTabs = zones.length > 1;
  body.className = 'board-target-picker show-opponent-overlay' + (usesZoneTabs ? ' has-zone-tabs' : '');
  if(opts.showZoneTitles) body.classList.add('show-zone-titles');
  if(opts.pickerClass) String(opts.pickerClass).split(/\s+/).filter(Boolean).forEach(function(className){ body.classList.add(className); });
  const pickerSourceName = String(opts?.sourceCard?.name || '');
  const pickerSourceId = String(opts?.sourceCard?.id || '');
  const pickerClassText = String(opts?.pickerClass || '');
  const allowPickerScroll = !!G._fourPlayer || opts?.allowPickerScroll === true
    || /mark|anicka/i.test(pickerSourceName + ' ' + pickerClassText)
    || pickerSourceId === '02' || pickerSourceId === '66' || pickerSourceId === 'bh01';
  body.classList.toggle('allows-board-scroll', allowPickerScroll);

  const promptEl = document.createElement('div');
  promptEl.className = 'board-target-prompt';
  promptEl.textContent = opts.prompt || '';
  body.appendChild(promptEl);

  const countEl = document.createElement('div');
  countEl.className = 'board-target-count';
  countEl.textContent = '0/' + maxCount + ' selected';
  body.appendChild(countEl);

  const zonesEl = document.createElement('div');
  zonesEl.className = 'board-target-zones';
  if(usesZoneTabs) {
    const zoneTabs = document.createElement('div');
    zoneTabs.className = 'board-target-zone-tabs';
    zones.forEach(function(z, zoneIndex){
      const tab = document.createElement('button');
      tab.type = 'button';
      tab.className = 'board-target-zone-tab' + (zoneIndex === 0 ? ' is-active' : '');
      tab.dataset.zone = String(z);
      tab.textContent = 'Zone ' + (z + 1);
      tab.onclick = function(){
        body.querySelectorAll('.board-target-zone-tab').forEach(function(node){
          node.classList.toggle('is-active', node === tab);
        });
        zonesEl.querySelectorAll('.board-target-zone').forEach(function(panel){
          panel.classList.toggle('is-active-zone', panel.dataset.zone === String(z));
        });
      };
      zoneTabs.appendChild(tab);
    });
    body.appendChild(zoneTabs);
  }
  body.appendChild(zonesEl);

  zones.forEach(function(z){
    const panel = document.createElement('section');
    panel.className = 'board-target-zone' + (usesZoneTabs && z === zones[0] ? ' is-active-zone' : '');
    panel.dataset.zone = String(z);
    const zoneTitle = document.createElement('div');
    zoneTitle.className = 'board-target-zone-title';
    zoneTitle.textContent = 'Zone ' + (z + 1);
    panel.appendChild(zoneTitle);
    let scrollIdleTimer = 0;
    panel.addEventListener('scroll', function(){
      panel.classList.add('is-scrolling');
      clearTimeout(scrollIdleTimer);
      scrollIdleTimer = setTimeout(function(){ panel.classList.remove('is-scrolling'); }, 100);
    }, {passive:true});
    const zoneEntries = entries.filter(function(entry){ return Number(entry.z) === Number(z); });
    const highestEntryRow = zoneEntries.reduce(function(highest, entry){
      return Math.max(highest, Number(entry.r));
    }, -1);
    const totalRows = Math.max(G.board[z] ? G.board[z].length : 3, highestEntryRow + 1, 3);
    const hasExtraRows = totalRows > 3;
    let hasExtraCells = false;
    if(hasExtraRows) panel.classList.add('has-extra-rows');
    const baseDisplayRows = viewerP === 1 ? [2, 1, 0] : [0, 1, 2];
    const displayRows = baseDisplayRows.filter(function(row){ return row < totalRows; });
    for(let row = 3; row < totalRows; row++) displayRows.push(row);
    if(G._fourPlayer || G._fourPlayerOnline){
      const physicalRows=displayRows.reduce((n,r)=>n+Math.ceil(Math.max(G.board[z]?.[r]?.length||0,...zoneEntries.filter(e=>Number(e.r)===r).map(e=>Number(e.c)+1),r===1?3:5)/(r===1?3:5)),0);
      panel.style.setProperty('--four-picker-rows',String(physicalRows));
    }
    displayRows.forEach(function(r) {
      const rowEl = document.createElement('div');
      rowEl.className = 'board-target-row';

      const rowLabel = document.createElement('div');
      rowLabel.className = 'board-target-row-label';
      rowLabel.textContent = getBoardTargetPickerRowLabel(r, viewerP);
      rowEl.appendChild(rowLabel);

      const cells = document.createElement('div');
      cells.className = 'board-target-cells';
      const entryRowCap = zoneEntries.reduce(function(cap, entry){
        return Number(entry.r) === Number(r) ? Math.max(cap, Number(entry.c) + 1) : cap;
      }, 3);
      const rowCap = Math.max(
        typeof getBoardRowCapacity === 'function' ? getBoardRowCapacity(z, r) : 3,
        entryRowCap,
        r >= 3 ? 4 : 0
      );
      if(rowCap > 3) {
        hasExtraCells = true;
        rowEl.classList.add('has-extra-cells');
      }
      cells.style.setProperty('--picker-row-cap', String((G._fourPlayer || G._fourPlayerOnline) ? (r===1?3:5) : rowCap));
      if((G._fourPlayer || G._fourPlayerOnline) && r===1) rowEl.classList.add('four-contested');
      cells.style.gridTemplateColumns = 'repeat(' + rowCap + ', var(--board-target-cell-w, 118px))';

      for(let c = 0; c < rowCap; c++) {
        const posKey = z + ':' + r + ':' + c;
        const cell = G.board[z] && G.board[z][r] ? G.board[z][r][c] : null;
        const entry = byPos.get(posKey) || null;
        const cellEl = document.createElement(entry ? 'button' : 'div');
        cellEl.className = 'board-target-cell';
        cellEl.dataset.pickerPos = posKey;
        if(entry) {
          cellEl.classList.add('is-targetable');
          cellEl.setAttribute('type', 'button');
          if(entry.squareOnly || allowSquareTargets) cellEl.classList.add('is-square-target');
        }

        if(!cell) {
          cellEl.classList.add('is-empty');
          cellEl.innerHTML = entry
            ? '<div class="board-target-card board-target-square-mark" aria-hidden="true"></div>'
            : '<span>Empty</span>';
        } else {
          const visual = getCardVisualData(cell, viewerP, {forceBoardHidden:true, boardPos:{z:z, r:r, c:c}});
          const img = visual && (visual.runtimeImg || visual.img);
          cellEl.classList.add(entry ? 'is-targetable' : 'is-muted');
          if(cell.owner === viewerP) cellEl.classList.add('is-own-card');
          else cellEl.classList.add('is-opponent-card');
          cellEl.dataset.owner = String(cell.owner);
          cellEl.setAttribute('type', 'button');
          cellEl.innerHTML =
            '<div class="board-target-card">' +
              (img ? '<img src="' + img + '" alt="' + (visual.name || 'Card') + '" decoding="async" loading="lazy" fetchpriority="low">' : '<span class="board-target-aff">' + getAffIcon(visual.aff) + '</span>') +
              '<div class="board-target-fate' + (visual.isHidden ? ' is-hidden-fate' : '') + '">' + visual.displayFate + '</div>' +
            '</div>';
          if(entry) cellEl.oncontextmenu = function(ev){ openPickerCardInfo(ev, cell, entry); };
          else {
            cellEl.oncontextmenu = function(ev){ openPickerCardInfo(ev, cell, {card:cell, z:z, r:r, c:c}); };
          }
        }
        if(entry) {
          cellEl.onclick = function(ev){
            ev.preventDefault();
            ev.stopPropagation();
            const exists = selected.some(function(item){ return item.z === entry.z && item.r === entry.r && item.c === entry.c; });
            if(exists) {
              selected = selected.filter(function(item){ return !(item.z === entry.z && item.r === entry.r && item.c === entry.c); });
            } else if(maxCount === 1) {
              selected = [entry];
            } else if(selected.length < maxCount) {
              selected.push(entry);
            } else {
              toast('Max ' + maxCount + ' selected');
              return;
            }
            updateSelection(body);
          };
        }
        if(cell && !entry){
          cellEl.setAttribute('role', 'button');
          cellEl.tabIndex = 0;
          cellEl.onclick = function(ev){
            ev.preventDefault();
            ev.stopPropagation();
            toast('That move is not eligible. Choose another target.');
          };
          cellEl.onkeydown = function(ev){
            if(ev.key === 'Enter' || ev.key === ' ') cellEl.onclick(ev);
          };
        }
        cells.appendChild(cellEl);
      }
      rowEl.appendChild(cells);
      panel.appendChild(rowEl);
    });
    if(hasExtraCells) panel.classList.add('has-extra-cells');
    if(allowPickerScroll && (hasExtraRows || hasExtraCells)) panel.classList.add('allows-board-scroll');
    if(!hasExtraRows && !hasExtraCells) panel.classList.add('no-extra-board-space');
    zonesEl.appendChild(panel);
  });

  // Geometry prompts such as Mark Kemper target the not-yet-committed fourth
  // row.  A targetable square in that row is a hard UI contract.
  if(typeof G !== 'undefined' && G && G._phase7CurrentMultiplayer === true){
    entries.filter(function(entry){ return allowSquareTargets && Number(entry.r) >= 3; }).forEach(function(entry){
      const selector = '[data-picker-pos="' + entry.z + ':' + entry.r + ':' + entry.c + '"]';
      if(!body.querySelector(selector)){
        window.fatePhase7PresentationAudit?.warnings?.push({
          at:Date.now(), code:'MISSING_EXTRA_SQUARE_TARGET', position:[entry.z, entry.r, entry.c]
        });
      }
    });
  }

  showModal(opts.title || 'Select Target', '', [
    {label:'Cancel', action:function(){
      if(closeModal() === false) return;
      if(typeof deferLocalEffectPicker === 'function' && deferLocalEffectPicker(opts.sourceCard, ()=>{
        const liveEntries = entries.filter(entry=>(entry.squareOnly || G.board?.[entry.z]?.[entry.r]?.[entry.c] === entry.card)
          && (!opts.eligibilityFilter || opts.eligibilityFilter(entry.card,entry.z,entry.r,entry.c)));
        if(!liveEntries.length){ toast('No valid targets are available right now.'); return false; }
        showBoardTargetPicker({...opts,entries:liveEntries},onConfirm);
      })) return;
      if(typeof opts.onCancel === 'function') opts.onCancel();
    }},
    {label:opts.confirmLabel || 'Confirm', pri:true, action:function(){
      if(selected.length < minCount){ toast(opts.emptySelectionMessage || (allowSquareTargets ? 'Select a square first' : 'Select a card first')); return; }
      commitSelection();
    }}
  ], {immediate:true});
  const bodySlot = document.getElementById('modal-body');
  if(bodySlot) {
    bodySlot.innerHTML = '';
    bodySlot.appendChild(body);
  }
  const modalBox = document.querySelector('#modal .modal');
  if(modalBox) {
    modalBox.classList.add('board-target-picker-modal');
    modalBox.classList.remove('is-multi-zone-picker');
    modalBox.classList.remove('picker-zone-count-1','picker-zone-count-2','picker-zone-count-3');
    modalBox.classList.add('picker-zone-count-1');
  }
  updateSelection(body);
}

// Zone-shaped picker: shows the real zone with ownership rows and cell slots.
function showZonePicker(z, prompt, entries, maxCount, viewerP, onConfirm, filter, onCancel, sourceCard, minCount=1) {
  if(onConfirm && !onConfirm._boleslawCopyPickerTracked && typeof window.trackBoleslawCopyPicker==='function'){
    const tracked=window.trackBoleslawCopyPicker(onConfirm,onCancel);
    if(tracked){
      onConfirm=tracked.confirm;
      onConfirm._boleslawCopyPickerTracked=true;
      onCancel=tracked.cancel;
    }
  }
  if(deferPickerUntilAnimationFinishes(()=>showZonePicker(z, prompt, entries, maxCount, viewerP, onConfirm, filter, onCancel, sourceCard, minCount))) return;
  const wait = String(sourceCard?.id || '') === '12' ? 0 : (typeof getInteractionAnimationDelayMs === 'function' ? getInteractionAnimationDelayMs() : getPlacementUiDelayMs());
  if(wait > 0){
    setTimeout(()=>showZonePicker(z, prompt, entries, maxCount, viewerP, onConfirm, filter, onCancel, sourceCard, minCount), wait);
    return;
  }
  const pickerEntries = (entries || []).filter(function(entry){ return entry && entry.card; });
  if(!pickerEntries.length){ toast('No valid targets in this zone'); onCancel?.(); return; }
  // The production single-zone picker is the compact board-target component.
  // Keep the old .zone-picker-wrap implementation below as dead fallback
  // history; it is the oversized 3x3 modal and must not be mounted.
  showBoardTargetPicker({
    title:getMultiplayerBoardPromptTitle(sourceCard),
    immediate:String(sourceCard?.id || '') === '12',
    prompt:prompt,
    minCount:Math.max(0, Number(minCount) || 0),
    maxCount:Math.max(1, Math.min(maxCount || 1, pickerEntries.length)),
    confirmLabel:'Confirm',
    viewerPlayerIndex:viewerP,
    zones:[z],
    entries:pickerEntries,
    showZoneTitles:true,
    emptyMessage:'No valid targets in this zone',
    onCancel:onCancel,
    eligibilityFilter:filter,
    sourceCard:sourceCard
  }, function(chosen){
    onConfirm(chosen);
  });
  return;
  const body = document.createElement('div');
  body.innerHTML = `
    <p style="font-size:.85rem;color:var(--dim);font-style:italic;margin-bottom:.3rem;">${prompt}</p>
    <p style="font-size:.72rem;color:var(--dim);margin-bottom:.5rem;">
      <span style="color:var(--p1)">Blue = your cards</span>
      <span style="color:var(--p2);margin-left:1rem;">Red = opponent</span>
      <span style="color:#777;margin-left:1rem;">Grey = not targetable</span>
    </p>
    <div id="zp-count" style="font-family:'Cinzel',serif;color:var(--gold);font-size:.85rem;margin-bottom:.5rem;">0/${maxCount} selected</div>
    <div class="zone-picker-wrap"></div>`;
  const wrap = body.querySelector('.zone-picker-wrap');

  // Build a 3x3 grid of cells with ownership colour classes
  const rowLabels = ['Opponent','Contested','Yours'];
  // Orientation: if viewerP is P1 (0), row 0 = opp safe, row 2 = mine (as normal)
  // if viewerP is P2 (1), flip so row 0 = mine, row 2 = opp -- but keep rendering consistent
  let chosen = [];
  for(let r=0;r<3;r++){
    const rowEl = document.createElement('div');
    rowEl.className = 'zp-row';
    const rowLbl = document.createElement('div');
    rowLbl.className = 'zp-row-lbl';
    // Adjust labels based on viewer perspective
    const isViewerP1 = viewerP===0;
    const displayRow = isViewerP1 ? r : 2-r;
    rowLbl.textContent = '';
    rowEl.appendChild(rowLbl);
    const cells = document.createElement('div');
    cells.className = 'zp-cells';
    // Actual row in data: we iterate displayRow
    const dataRow = displayRow;
    const rowCapacity = G.board[z] && G.board[z][dataRow] ? G.board[z][dataRow].length : 3;
    for(let c=0;c<rowCapacity;c++){
      const cell = G.board[z]?.[dataRow]?.[c] || null;
      const cellEl = document.createElement('div');
      cellEl.className = 'zp-cell';
      if(!cell){
        cellEl.classList.add('zp-empty');
        cellEl.innerHTML = '<span style="color:#333;font-family:Cinzel,serif;font-size:.6rem;">empty</span>';
      } else {
        const ownClass = cell.owner===viewerP ? 'zp-mine' : 'zp-enemy';
        cellEl.classList.add(ownClass);
        const entry = entries.find(e=>e.card===cell);
        const isTargetable = !!entry && (!filter || filter(cell,z,dataRow,c));
        if(!isTargetable){
          cellEl.classList.add('zp-notarget');
        } else {
          cellEl.classList.add('zp-targetable');
        }
        const visual = getCardVisualData(cell, viewerP, {boardPos:{z, r:dataRow, c}});
        cellEl.innerHTML = `
          <div class="zp-card-art">${visual.img?`<img src="${visual.img}" alt="${visual.name}">`:`<span style="font-size:2rem;opacity:.4;">${getAffIcon(visual.aff)}</span>`}</div>
          <div class="zp-card-fate">${visual.displayFate}</div>`;
        if(isTargetable && entry){
          cellEl.onclick = ()=>{
            if(cellEl.classList.contains('sel')){
              cellEl.classList.remove('sel');
              chosen = chosen.filter(x=>x!==entry);
            } else {
              if(maxCount===1){
                // Single-select: replace
                wrap.querySelectorAll('.zp-cell.sel').forEach(x=>x.classList.remove('sel'));
                chosen=[entry];
              } else if(chosen.length<maxCount){
                chosen.push(entry);
              } else {
                toast(`Max ${maxCount} selected`);return;
              }
              cellEl.classList.add('sel');
            }
            const cntEl = document.getElementById('zp-count');
            if(cntEl) cntEl.textContent = `${chosen.length}/${maxCount} selected`;
          };
        }
      }
      cells.appendChild(cellEl);
    }
    rowEl.appendChild(cells);
    wrap.appendChild(rowEl);
  }

  if(typeof resetModalChrome === 'function') resetModalChrome();
  document.getElementById('modal-body').innerHTML='';
  document.getElementById('modal-body').appendChild(body);
  document.getElementById('modal-title').textContent = 'Zone '+(z+1)+' - Select Target';
  document.getElementById('modal-acts').innerHTML='';
  const ok = document.createElement('button');
  ok.className='btn sm pri';ok.textContent='Confirm';
  ok.onclick = ()=>{closeModal();onConfirm(chosen);};
  const cancel = document.createElement('button');
  cancel.className='btn sm';cancel.textContent='Cancel';cancel.onclick=()=>{closeModal();if(typeof onCancel==='function')onCancel();};
  document.getElementById('modal-acts').appendChild(cancel);
  document.getElementById('modal-acts').appendChild(ok);
  document.getElementById('modal').classList.add('on');
  // Trim the modal tightly around the zone picker content
  const modalBox = document.querySelector('#modal .modal');
  if(modalBox) Object.assign(modalBox.style, {maxWidth:'520px', width:'auto', padding:'1.2rem 1.4rem'});
}

function pickCardsFromHand(player, maxCount, prompt, callback) {
  const hand = G.players[player].hand;
  if(!hand.length){toast('Hand is empty');callback([]);return;}
  const effectiveMax = Math.min(maxCount, hand.length);
  pickCardsVisual(hand, {
    title: prompt,
    subtitle: maxCount>=999 ? `From your hand (any number)` : `From your hand — up to ${effectiveMax}`,
    maxCount: maxCount>=999 ? hand.length : effectiveMax,
    confirmLabel: 'Confirm'
  }, callback);
}

// A delayed local choice belongs to the field instance that requested it.
// Consolidating that instance must not let its old timer replace the new card's choice.
function bindLocalCardPickerLifetime(opts){
  opts = opts || {};
  if(opts._localPickerIsCurrent) return opts;
  const game = typeof G !== 'undefined' ? G : null;
  if(!game || game._onlineRoomCode || game._phase7CurrentMultiplayer || opts.authoritativeDirectAction) return opts;
  const source = opts.sourceCard;
  if(!source?.iid || typeof findBoardPositionForCard !== 'function' || !findBoardPositionForCard(source)) return opts;
  const turn = game.turn;
  return {...opts, _localPickerIsCurrent:()=>G === game && G.turn === turn && !!findBoardPositionForCard(source)};
}

// Image-based card picker with pagination
function pickCardsVisual(cards, opts, onConfirm) {
  opts=opts||{};
  if(G?._fourPlayer){
    opts={...opts,fourPlayerSeat:window.getFourPlayerPromptSeat?.(opts)};
    const routed=window.routeFourPlayerPicker?.(cards,opts,onConfirm);
    if(routed?.handled)return routed.result;
  }
  if(opts && !opts._boleslawCopyPickerTracked && typeof window.trackBoleslawCopyPicker==='function'){
    const tracked=window.trackBoleslawCopyPicker(onConfirm,opts.onCancel);
    if(tracked){
      opts={...opts,onCancel:tracked.cancel,_boleslawCopyPickerTracked:true};
      onConfirm=tracked.confirm;
    }
  }
  if(opts?.title === 'Call to Arms' && cards.length <= 3 && window.pickRoyalSeal) return window.pickRoyalSeal(cards,opts,onConfirm);
  if(!opts?.sourceCard && typeof localPickerSource === 'function') opts={...opts,sourceCard:localPickerSource()};
  opts = bindLocalCardPickerLifetime(opts);
  if(opts._localPickerIsCurrent && !opts._localPickerIsCurrent()){opts.onCancel?.();return;}
  if(deferPickerUntilAnimationFinishes(()=>pickCardsVisual(cards, opts, onConfirm))) return;
  opts = opts || {};
  if(!opts._characterBannerConfirm) {
    const source = opts.sourceCard || (typeof CARDS !== 'undefined' && CARDS.find(card=>String(card.id)===String(opts.searchSourceCardId || '')));
    opts = Object.assign({}, opts, {_characterBannerConfirm:window.FateActivationBanner?.pickerConfirmation(source)});
  }
  if(opts.searchSourceCardId && opts.matchMultiplayerPromptTitle !== false) {
    opts = Object.assign({}, opts, {
      title:getMultiplayerCardSelectionTitle(opts.searchSourceCardId)
    });
  }
  const allowAfterEffectCinematic = typeof G !== 'undefined' && G && G._allowImmediateEffectPickerUntil && Date.now() < G._allowImmediateEffectPickerUntil;
  const wait = (opts.immediate || allowAfterEffectCinematic) ? 0 : (typeof getInteractionAnimationDelayMs === 'function' ? getInteractionAnimationDelayMs() : getPlacementUiDelayMs());
  if(wait > 0){
    const pickerMatch = G;
    const pickerTurn = G.turn;
    const expiryEpoch = Number(G._pickerExpiryEpoch) || 0;
    pickerMatch._deferredCardPickers = (Number(pickerMatch._deferredCardPickers) || 0) + 1;
    setTimeout(()=>{
      pickerMatch._deferredCardPickers = Math.max(0, pickerMatch._deferredCardPickers - 1);
      if(G === pickerMatch && G.turn === pickerTurn && (Number(G._pickerExpiryEpoch) || 0) === expiryEpoch) pickCardsVisual(cards, opts, onConfirm);
    }, wait);
    return;
  }
  if(!cards.length){toast('No matching cards found');if(onConfirm) onConfirm([]); return;}
  // Compact authoritative card references are hydrated in place so picker
  // callbacks retain object identity while thumbnails, details, and modifier
  // information icons all receive the complete card definition.
  cards.forEach(hydratePickerCardPresentation);
  if(typeof tutorialFilterCardPickerOptions === 'function') {
    const tutorialCards = tutorialFilterCardPickerOptions(cards, opts || {});
    if(Array.isArray(tutorialCards) && tutorialCards.length) cards = tutorialCards;
  }
  const maxCount = opts.maxCount || 1;
  const minCount = opts.minCount || 0;
  const viewerP = typeof opts.viewerPlayerIndex === 'number' ? opts.viewerPlayerIndex : getPerspectivePlayerIndex();
  const CARDS_PER_PAGE = 8;
  let selected=[];
  let page = 0;
  const totalPages = Math.ceil(cards.length / CARDS_PER_PAGE);
  const positionEntries = Array.isArray(opts.positionEntries) ? opts.positionEntries : null;

  function getPickerCardOwner(index) {
    const entry = positionEntries && positionEntries[index];
    const card = cards[index];
    if(entry && entry.owner !== undefined && Number.isInteger(Number(entry.owner))) return Number(entry.owner);
    if(card && card.owner !== undefined && Number.isInteger(Number(card.owner))) return Number(card.owner);
    return null;
  }

  function pickerCardIsOpponent(index) {
    const owner = getPickerCardOwner(index);
    const viewer = typeof viewerP === 'number' ? viewerP : getPerspectivePlayerIndex();
    return owner === 1 - viewer;
  }

  function getPickerRowLabel(entry) {
    if(!entry || typeof entry.r !== 'number') return '';
    if(entry.r === 1) return 'Contested';
    const viewer = typeof viewerP === 'number' ? viewerP : getPerspectivePlayerIndex();
    const owner = Number.isInteger(Number(entry.owner)) ? Number(entry.owner) : null;
    if(owner === viewer) return 'Your side';
    if(owner === 1 - viewer) return 'Opponent side';
    if(entry.r === 0) return viewer === 1 ? 'Your side' : 'Opponent side';
    if(entry.r === 2) return viewer === 0 ? 'Your side' : 'Opponent side';
    return 'Extra row';
  }

  function getPickerPositionLabel(index) {
    const entry = positionEntries && positionEntries[index];
    if(!entry || typeof entry.z !== 'number') return '';
    const rowLabel = getPickerRowLabel(entry);
    return 'Zone ' + (entry.z + 1) + (rowLabel ? ' - ' + rowLabel : '');
  }

  let zoneContextHtml = '';
  if(positionEntries && positionEntries.length) {
    const zones = [...new Set(positionEntries.map(e=>typeof e.z === 'number' ? e.z : null).filter(z=>z !== null))];
    zoneContextHtml = '<div class="visual-picker-zone-context">' + (zones.length === 1 ? 'ZONE ' + (zones[0] + 1) : 'MULTI-ZONE TARGETS') + '</div>';
  }

  const body=document.createElement('div');
  body.className = 'visual-picker-body visual-picker-v2 visual-picker-search-flow' + (positionEntries && positionEntries.length ? ' is-zone-position-picker' : '');
  const sub = opts.subtitle || (maxCount>1?`Select up to ${maxCount}`:'Select one');
  body.innerHTML=`
    <p style="font-size:.78rem;margin-bottom:.3rem;color:var(--dim);font-style:italic;text-align:center;">${sub}</p>
    ${zoneContextHtml}
    <div id="visual-count" style="font-family:'Cinzel',serif;color:var(--gold);font-size:.75rem;margin-bottom:.3rem;text-align:center;">0/${maxCount} selected</div>
    <div class="visual-page-canvas-shell">
      <canvas id="visual-page-canvas" class="visual-page-canvas" width="840" height="592" style="width:100%;max-width:840px;display:block;margin:0 auto;border-radius:8px;background:rgba(3,5,10,.45);"></canvas>
      <div class="visual-picker-info-layer" aria-hidden="false"></div>
    </div>
    ${totalPages>1?`<div id="visual-pagination" style="display:flex;align-items:center;justify-content:center;gap:.8rem;margin-top:.5rem;padding:.3rem 0;">
      <button class="btn sm" id="vp-prev" style="font-size:.72rem;padding:.3rem .7rem;min-width:60px;">◀ Prev</button>
      <span id="vp-page" style="font-family:'Cinzel',serif;font-size:.72rem;color:var(--dim);letter-spacing:.06em;">1 / ${totalPages}</span>
      <button class="btn sm" id="vp-next" style="font-size:.72rem;padding:.3rem .7rem;min-width:60px;">Next ▶</button>
    </div>`:''}`;

  const pickerCanvas = body.querySelector('#visual-page-canvas');
  const pickerInfoLayer = body.querySelector('.visual-picker-info-layer');
  const pickerCtx = pickerCanvas && pickerCanvas.getContext ? pickerCanvas.getContext('2d', { alpha:true }) : null;
  const pickerImageCache = new Map();
  let pickerHitboxes = [];
  let pickerDrawToken = 0;
  let pickerMotionTimer = 0;

  function syncPickerCanonicalSelection() {
    if(!pickerCanvas) return;
    pickerCanvas.dataset.pickerCardIids = JSON.stringify(cards.map(function(card){ return String(card?.iid || ''); }));
    pickerCanvas.dataset.selectedIids = JSON.stringify(selected.map(function(index){ return String(cards[index]?.iid || ''); }).filter(Boolean));
  }

  function triggerPickerMotion(className, duration) {
    if(!body || !className) return;
    body.classList.remove(className);
    void body.offsetWidth;
    body.classList.add(className);
    if(pickerMotionTimer) clearTimeout(pickerMotionTimer);
    pickerMotionTimer = setTimeout(function(){ body.classList.remove(className); }, duration || 520);
  }

  function loadPickerImage(src) {
    if(!src || pickerImageCache.has(src)) return;
    const img = new Image();
    img.decoding = 'async';
    img.onload = function(){ pickerImageCache.set(src, img); drawCanvasPage(); };
    img.onerror = function(){ pickerImageCache.set(src, null); };
    pickerImageCache.set(src, img);
    img.src = src;
  }

  function drawRoundedRectPath(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w/2, h/2);
    ctx.beginPath();
    ctx.moveTo(x+rr, y);
    ctx.lineTo(x+w-rr, y);
    ctx.quadraticCurveTo(x+w, y, x+w, y+rr);
    ctx.lineTo(x+w, y+h-rr);
    ctx.quadraticCurveTo(x+w, y+h, x+w-rr, y+h);
    ctx.lineTo(x+rr, y+h);
    ctx.quadraticCurveTo(x, y+h, x, y+h-rr);
    ctx.lineTo(x, y+rr);
    ctx.quadraticCurveTo(x, y, x+rr, y);
    ctx.closePath();
  }

  function drawImageCover(ctx, img, x, y, w, h) {
    const srcRatio = img.width / Math.max(1, img.height);
    const dstRatio = w / Math.max(1, h);
    let sx = 0, sy = 0, sw = img.width, sh = img.height;
    if(srcRatio > dstRatio) {
      sw = img.height * dstRatio;
      sx = (img.width - sw) / 2;
    } else {
      sh = img.width / dstRatio;
      sy = Math.max(0, (img.height - sh) * 0.25);
      if(sy + sh > img.height) sy = img.height - sh;
    }
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }

  function drawImageContain(ctx, img, x, y, w, h) {
    const srcRatio = img.width / Math.max(1, img.height);
    const dstRatio = w / Math.max(1, h);
    let dw = w;
    let dh = h;
    if(srcRatio > dstRatio) dh = w / srcRatio;
    else dw = h * srcRatio;
    const dx = x + (w - dw) / 2;
    const dy = y + (h - dh) / 2;
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  function getCanvasPointer(ev) {
    const rect = pickerCanvas.getBoundingClientRect();
    return {
      x: (ev.clientX - rect.left) * (pickerCanvas.width / Math.max(1, rect.width)) / Math.max(1, Math.min(3, window.devicePixelRatio || 1)),
      y: (ev.clientY - rect.top) * (pickerCanvas.height / Math.max(1, rect.height)) / Math.max(1, Math.min(3, window.devicePixelRatio || 1))
    };
  }

  function hitCanvasCard(ev) {
    const p = getCanvasPointer(ev);
    for(let i=pickerHitboxes.length-1; i>=0; i--) {
      const h = pickerHitboxes[i];
      if(p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h) return h;
    }
    return null;
  }

  function drawCanvasPage() {
    if(!pickerCanvas || !pickerCtx) return;
    pickerDrawToken++;
    const token = pickerDrawToken;
    const dpr = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
    const cssW = 840, cols = 4, rows = 2, gap = 16, pad = 16;
    const cardW = Math.floor((cssW - pad*2 - gap*(cols-1)) / cols);
    const cardH = Math.floor(cardW * 1.4);
    const cssH = pad*2 + rows*cardH + gap*(rows-1);
    const pxW = Math.round(cssW * dpr);
    const pxH = Math.round(cssH * dpr);
    if(pickerCanvas.width !== pxW || pickerCanvas.height !== pxH) {
      pickerCanvas.width = pxW;
      pickerCanvas.height = pxH;
    }
    pickerCanvas.style.height = cssH + 'px';
    pickerCtx.setTransform(dpr,0,0,dpr,0,0);
    pickerCtx.imageSmoothingEnabled = true;
    pickerCtx.imageSmoothingQuality = 'high';
    pickerCtx.clearRect(0, 0, cssW, cssH);
    pickerCtx.fillStyle = 'rgba(3,5,10,.38)';
    pickerCtx.fillRect(0, 0, cssW, cssH);
    pickerHitboxes = [];
    const start = page * CARDS_PER_PAGE;
    const end = Math.min(start + CARDS_PER_PAGE, cards.length);
    for(let i=start; i<end; i++) {
      const c = cards[i];
      const visual = getCardVisualData(c, viewerP);
      const local = i - start;
      const x = pad + (local % cols) * (cardW + gap);
      const y = pad + Math.floor(local / cols) * (cardH + gap);
      pickerHitboxes.push({ x, y, w:cardW, h:cardH, index:i, card:c, visual, entry: positionEntries && positionEntries[i] });
      pickerCtx.save();
      drawRoundedRectPath(pickerCtx, x, y, cardW, cardH, 8);
      pickerCtx.clip();
      pickerCtx.fillStyle = '#080910';
      pickerCtx.fillRect(x, y, cardW, cardH);
      if(visual.img) {
        const cached = pickerImageCache.get(visual.img);
        if(cached && cached.complete && cached.naturalWidth !== 0) drawImageContain(pickerCtx, cached, x, y, cardW, cardH);
        else {
          loadPickerImage(visual.img);
          pickerCtx.fillStyle = 'rgba(214,180,89,.08)';
          pickerCtx.fillRect(x, y, cardW, cardH);
        }
      } else {
        pickerCtx.fillStyle = 'rgba(214,180,89,.10)';
        pickerCtx.fillRect(x, y, cardW, cardH);
        pickerCtx.fillStyle = 'rgba(236,224,190,.55)';
        pickerCtx.font = '32px serif';
        pickerCtx.textAlign = 'center';
        pickerCtx.textBaseline = 'middle';
        pickerCtx.fillText(getAffIcon(visual.aff), x + cardW/2, y + cardH/2);
      }
      if((opts.showOpponentOverlay === true || (positionEntries && positionEntries.length)) && pickerCardIsOpponent(i)) {
        pickerCtx.fillStyle = 'rgba(190,12,30,.34)';
        pickerCtx.fillRect(x, y, cardW, cardH);
        const grad = pickerCtx.createLinearGradient(x, y, x, y + cardH);
        grad.addColorStop(0, 'rgba(255,76,92,.28)');
        grad.addColorStop(1, 'rgba(110,0,18,.42)');
        pickerCtx.fillStyle = grad;
        pickerCtx.fillRect(x, y, cardW, cardH);
      }
      pickerCtx.restore();
      pickerCtx.lineWidth = selected.includes(i) ? 4 : 1.5;
      pickerCtx.strokeStyle = selected.includes(i) ? 'rgba(238,205,105,.98)' : 'rgba(238,205,105,.35)';
      drawRoundedRectPath(pickerCtx, x+1, y+1, cardW-2, cardH-2, 8);
      pickerCtx.stroke();
      const positionLabel = getPickerPositionLabel(i);
      if(positionLabel) {
        pickerCtx.save();
        pickerCtx.fillStyle = 'rgba(4,6,12,.82)';
        pickerCtx.fillRect(x + 6, y + 6, cardW - 12, 20);
        pickerCtx.strokeStyle = 'rgba(238,205,105,.45)';
        pickerCtx.lineWidth = 1;
        pickerCtx.strokeRect(x + 6.5, y + 6.5, cardW - 13, 19);
        pickerCtx.fillStyle = 'rgba(255,239,180,.94)';
        pickerCtx.font = '11px Cinzel, serif';
        pickerCtx.textAlign = 'center';
        pickerCtx.textBaseline = 'middle';
        pickerCtx.fillText(positionLabel.toUpperCase(), x + cardW/2, y + 16, cardW - 18);
        pickerCtx.restore();
      }
      if(selected.includes(i)) {
        pickerCtx.fillStyle = 'rgba(238,205,105,.16)';
        drawRoundedRectPath(pickerCtx, x+2, y+2, cardW-4, cardH-4, 7);
        pickerCtx.fill();
      }
    }
    if(pickerInfoLayer) {
      pickerInfoLayer.innerHTML = '';
      pickerHitboxes.forEach(function(hit){
        const markerHtml = buildHandEffectMarkerHTML(hit.card, 'picker-effect-marker canvas-picker-effect-marker');
        if(!markerHtml) return;
        const holder = document.createElement('div');
        holder.innerHTML = markerHtml;
        const marker = holder.firstElementChild;
        if(!marker) return;
        const markerSize = 21;
        const markerX = hit.x + hit.w - markerSize - 7;
        const markerY = hit.y + (getPickerPositionLabel(hit.index) ? 31 : 7);
        marker.style.setProperty('--picker-info-left', (markerX / cssW * 100) + '%');
        marker.style.setProperty('--picker-info-top', (markerY / cssH * 100) + '%');
        marker.dataset.pickerCardLeftRatio = String(hit.x / cssW);
        marker.dataset.pickerCardTopRatio = String(hit.y / cssH);
        marker.dataset.pickerCardWidthRatio = String(hit.w / cssW);
        marker.dataset.pickerCardHeightRatio = String(hit.h / cssH);
        pickerInfoLayer.appendChild(marker);
      });
    }
  }

  function renderPage() {
    if(pickerCtx) {
      drawCanvasPage();
      const pageLabel = body.querySelector('#vp-page');
      if(pageLabel) pageLabel.textContent = `${page+1} / ${totalPages}`;
      const prevBtn = body.querySelector('#vp-prev');
      const nextBtn = body.querySelector('#vp-next');
      if(prevBtn) prevBtn.disabled = page === 0;
      if(nextBtn) nextBtn.disabled = page >= totalPages - 1;
      return;
    }
    const grid = body.querySelector('#visual-page-grid');
    if(!grid) return;
    grid.innerHTML = '';
    const start = page * CARDS_PER_PAGE;
    const end = Math.min(start + CARDS_PER_PAGE, cards.length);
    for(let i=start; i<end; i++) {
      const c = cards[i];
      const visual = getCardVisualData(c, viewerP);
      const el = document.createElement('div');
      el.className = 'mc visual-mc' + (selected.includes(i)?' sel':'') + ((positionEntries && positionEntries.length && pickerCardIsOpponent(i)) ? ' is-opponent-card' : '');
      el.innerHTML=`
        ${getPickerPositionLabel(i) ? `<div class="visual-card-zone-tag">${getPickerPositionLabel(i)}</div>` : ''}
        <div class="mc-art">${visual.img?`<img src="${visual.img}" alt="${visual.name}" loading="eager" decoding="async" fetchpriority="high">`:`<span class="mc-ico">${getAffIcon(visual.aff)}</span>`}</div>
        ${buildHandEffectMarkerHTML(c, 'picker-effect-marker dom-picker-effect-marker')}
        `;
      el.title = visual.ability+' — '+visual.effect;
      el.onmouseenter=(ev)=>showHoverPreview(visual,ev);
      el.onmousemove=(ev)=>positionHoverPreview(ev);
      el.onmouseleave=()=>removeHoverPreview();
      (function(_c, _entry){ el.oncontextmenu = function(ev){ ev.preventDefault(); ev.stopPropagation(); removeHoverPreview(); inspectPickerCardDetail(_c, _entry); }; })(c, positionEntries && positionEntries[i]);
      (function(_i, _el){
        _el.onclick=()=>{
          if(typeof opts.canSelect === 'function' && !opts.canSelect()) return;
          if(_el.classList.contains('sel')){
            _el.classList.remove('sel');
            selected=selected.filter(x=>x!==_i);
          } else if(selected.length<maxCount){
            _el.classList.add('sel');
            selected.push(_i);
          } else if(maxCount===1){
            grid.querySelectorAll('.visual-mc.sel').forEach(x=>x.classList.remove('sel'));
            selected=[_i];
            _el.classList.add('sel');
          }
          document.getElementById('visual-count').textContent=`${selected.length}/${maxCount} selected`;
          if(minCount > 0){
            const okBtn = document.getElementById('modal-acts').querySelector('.btn.pri');
            if(okBtn){ okBtn.disabled = selected.length < minCount; okBtn.style.opacity = selected.length < minCount ? '.4' : '1'; }
          }
          triggerPickerMotion('is-selection-pulse', 360);
        };
      })(i, el);
      grid.appendChild(el);
    }
    const pageLabel = body.querySelector('#vp-page');
    if(pageLabel) pageLabel.textContent = `${page+1} / ${totalPages}`;
    const prevBtn = body.querySelector('#vp-prev');
    const nextBtn = body.querySelector('#vp-next');
    if(prevBtn) prevBtn.disabled = page === 0;
    if(nextBtn) nextBtn.disabled = page >= totalPages - 1;
  }

  if(typeof resetModalChrome === 'function') resetModalChrome();
  document.getElementById('modal-body').innerHTML='';
  document.getElementById('modal-body').appendChild(body);
  if(pickerCanvas) {
    pickerCanvas.onclick = function(ev) {
      if(typeof opts.canSelect === 'function' && !opts.canSelect()) return;
      const hit = hitCanvasCard(ev);
      if(!hit) return;
      const idx = hit.index;
      if(selected.includes(idx)) selected = selected.filter(x=>x!==idx);
      else if(selected.length < maxCount) selected.push(idx);
      else if(maxCount === 1) selected = [idx];
      const countEl = document.getElementById('visual-count');
      if(countEl) countEl.textContent = `${selected.length}/${maxCount} selected`;
      if(minCount > 0){
        const okBtn = document.getElementById('modal-acts').querySelector('.btn.pri');
        if(okBtn){ okBtn.disabled = selected.length < minCount; okBtn.style.opacity = selected.length < minCount ? '.4' : '1'; }
      }
      syncPickerCanonicalSelection();
      triggerPickerMotion('is-selection-pulse', 360);
      drawCanvasPage();
    };
    pickerCanvas.onmousemove = function(ev) {
      const hit = hitCanvasCard(ev);
      pickerCanvas.style.cursor = hit ? 'pointer' : 'default';
      if(hit) {
        showHoverPreview(hit.visual, ev);
        positionHoverPreview(ev);
      } else {
        removeHoverPreview();
      }
    };
    pickerCanvas.onmouseleave = function(){ removeHoverPreview(); pickerCanvas.style.cursor = 'default'; };
    pickerCanvas.oncontextmenu = function(ev) {
      const hit = hitCanvasCard(ev);
      if(!hit) return;
      ev.preventDefault();
      ev.stopPropagation();
      removeHoverPreview();
      inspectPickerCardDetail(hit.card, hit.entry);
    };
  }
  syncPickerCanonicalSelection();
  renderPage();
  triggerPickerMotion('is-search-entering', 780);

  // Wire pagination
  const prevBtn = body.querySelector('#vp-prev');
  const nextBtn = body.querySelector('#vp-next');
  if(prevBtn) prevBtn.onclick = ()=>{ if(page>0){page--;renderPage();triggerPickerMotion('is-page-turning', 460);} };
  if(nextBtn) nextBtn.onclick = ()=>{ if(page<totalPages-1){page++;renderPage();triggerPickerMotion('is-page-turning', 460);} };

  document.getElementById('modal-title').textContent=opts.title||'Select a Card';
  document.getElementById('modal-acts').innerHTML='';
  const modalRoot = document.getElementById('modal');
  const ok=document.createElement('button');
  ok.className='btn sm pri';ok.textContent=opts.confirmLabel||'Confirm';
  if(minCount > 0){ ok.disabled = true; ok.style.opacity = '.4'; }
  ok.onclick=()=>{
    if(typeof opts.canSelect === 'function' && !opts.canSelect()) return;
    if(minCount > 0 && selected.length < minCount){ toast('You must select at least '+minCount+' card(s)'); return; }
    closeModal({cardChoiceResolved:true});onConfirm(selected.map(i=>cards[i]));
    opts._characterBannerConfirm?.();
  };
  const cl=document.createElement('button');
  cl.className='btn sm';cl.textContent='Cancel';
  cl.onclick=()=>{
    if(closeModal() === false) return;
    const origins = cards.map(card=>({card, pile:G.players.flatMap((player,owner)=>
      ['hand','deck','discard'].map(name=>({owner,name,cards:player[name]}))).find(pile=>pile.cards?.includes(card)),
      board:typeof findBoardPositionForCard === 'function' ? findBoardPositionForCard(card) : null}));
    if(typeof deferLocalEffectPicker === 'function' && deferLocalEffectPicker(opts.sourceCard, ()=>{
      const available=origins.filter(({card,pile,board})=>!card.iid || (pile && G.players[pile.owner]?.[pile.name]?.includes(card))
        || (board && G.board?.[board.z]?.[board.r]?.[board.c] === card)).map(entry=>entry.card);
      if(!available.length){ toast('No valid cards are available right now.'); return false; }
      pickCardsVisual(available,opts,onConfirm);
    })) return;
    if(opts.onCancel) opts.onCancel();
  };
  if(opts.allowCancel === true || (minCount <= 0 && opts.allowCancel !== false)) document.getElementById('modal-acts').appendChild(cl);
  document.getElementById('modal-acts').appendChild(ok);
  modalRoot._mandatoryCardChoice = opts.allowCancel === false;
  modalRoot.classList.add('on');
  const modalBox = document.querySelector('#modal .modal');
  if(modalBox) {
    modalBox.classList.add('visual-card-picker-modal');
    modalBox.style.maxWidth = '880px';
  }
}

function queueSearchToHandMotion(player, card, source, handIndex, sequenceIndex, sequenceCount) {
  if(G && G.aiEnabled && Number(player) === Number(G.aiPlayer)) return false;
  if(!card || !document.getElementById('s-game')?.classList.contains('active')) return false;
  const motion = window.FateV2CardMotionFx;
  if(!motion || typeof motion.searchCardToHand !== 'function') return false;
  const idx = handIndex == null && G && G.players && G.players[player] ? G.players[player].hand.length : handIndex;
  const seq = Math.max(0, Number(sequenceIndex) || 0);
  const count = Math.max(1, Number(sequenceCount) || 1);
  const started = !!motion.searchCardToHand(card, player, source || 'deck', {
    handIndex:idx,
    drawIndex:seq,
    drawCount:count,
    startOffset:seq * 170
  });
  if(started && typeof queuedSearchHandMotions !== 'undefined') queuedSearchHandMotions.add(card);
  return started;
}

function searchDeckForType(player, type, prompt, maxCount=1, searchOptions={}) {
  const matches=G.players[player].deck.filter(c=>type === 'Supporter' && typeof isCardSupporterForRules === 'function' ? isCardSupporterForRules(c, player) : c.type===type);
  const openSearch = function(){ pickCardsVisual(matches, {title:prompt, subtitle:`From your deck — up to ${maxCount} ${type}(s)`, maxCount, confirmLabel:'Add to Hand', immediate:true, opponentSearch:true, searchingPlayer:player, searchSourceCardId:String(searchOptions.sourceCardId || '')},
    (chosen)=>{
      const baseHandIndex = G.players[player].hand.length;
      chosen.forEach((c, idx)=>{
        queueSearchToHandMotion(player, c, 'deck', baseHandIndex + idx, idx, chosen.length);
        if(typeof addCardToHand==='function') addCardToHand(player, c, {arrivalKind:'search'});
        else G.players[player].hand.push(c);
        G.players[player].deck = G.players[player].deck.filter(x=>x.iid!==c.iid);
      });
      // Searching removes only the selected instances; preserve the remaining draw order.
      if(typeof tutorialAfterDeckSearch === 'function') tutorialAfterDeckSearch(player, chosen);
      if(chosen.length && typeof playSfx === 'function') playSfx('searchFound');
      renderBoardActionForPlayer(player, {hand:true, piles:true});
      if(chosen.length) toast(`Added ${chosen.length} card(s) to hand`);
      if(!chosen.length && typeof resolveGreatOakAfterSearchSelection === 'function') {
        return resolveGreatOakAfterSearchSelection(player,searchOptions);
      }
      if(chosen.length && typeof resolveBoleslawAfterSearchSelection === 'function') {
        return resolveBoleslawAfterSearchSelection(player, chosen, searchOptions);
      }
    }); };
  return openSearch();
}

function searchDeckForCard(player, filter, prompt, callback, searchOptions={}) {
  const matches=G.players[player].deck.filter(filter);
  const openSearch = function(){ pickCardsVisual(matches, {title:prompt, subtitle:'Search your deck', maxCount:1, confirmLabel:'Choose', immediate:true, opponentSearch:true, searchingPlayer:player, searchSourceCardId:String(searchOptions.sourceCardId || '')},
    (chosen)=>{
      if(!chosen.length) return typeof resolveGreatOakAfterSearchSelection === 'function'
        ? resolveGreatOakAfterSearchSelection(player,searchOptions) : undefined;
      const c=chosen[0];
      c._fateHandArrivalKind = 'search';
      queueSearchToHandMotion(player, c, 'deck', G.players[player].hand.length, 0, 1);
      G.players[player].deck = G.players[player].deck.filter(x=>x.iid!==c.iid);
      // Preserve the remaining draw order, including The Hidden Archive.
      if(typeof playSfx === 'function') playSfx('searchFound');
      const callbackResult = callback ? callback(c, 'deck') : undefined;
      renderBoardActionForPlayer(player, {hand:true, piles:true});
      if(typeof resolveBoleslawAfterSearchSelection === 'function') {
        return Promise.resolve(callbackResult).then(function(){
          return resolveBoleslawAfterSearchSelection(player, [c], searchOptions);
        });
      }
      return callbackResult;
    }); };
  return openSearch();
}

function searchAnySource(player, filter, prompt, callback, searchOptions={}) {
  const recoverableDiscard = typeof getRecoverableDiscardCards === 'function' ? getRecoverableDiscardCards(player, filter) : G.players[player].discard.filter(filter);
  const matches=[...G.players[player].deck.filter(filter),...recoverableDiscard];
  const openSearch = function(){ pickCardsVisual(matches, {title:prompt, subtitle:'Search deck and discard', maxCount:1, confirmLabel:'Choose', immediate:true, opponentSearch:true, searchingPlayer:player, searchSourceCardId:String(searchOptions.sourceCardId || '')},
    (chosen)=>{
      if(!chosen.length) return;
      const c=chosen[0];
      c._fateHandArrivalKind = 'search';
      const source = G.players[player].deck.some(x=>x && x.iid===c.iid) ? 'deck' : 'discard';
      queueSearchToHandMotion(player, c, source, G.players[player].hand.length, 0, 1);
      G.players[player].deck = G.players[player].deck.filter(x=>x.iid!==c.iid);
      G.players[player].discard = G.players[player].discard.filter(x=>x.iid!==c.iid);
      if(typeof playSfx === 'function') playSfx('searchFound');
      const callbackResult = callback ? callback(c, source) : undefined;
      if(typeof resolveBoleslawAfterSearchSelection === 'function') {
        return Promise.resolve(callbackResult).then(function(){
          return resolveBoleslawAfterSearchSelection(player, [c], searchOptions);
        });
      }
      return callbackResult;
    }); };
  return openSearch();
}

function pickFromDiscard(player, type, prompt, callback, searchOptions={}) {
  const filter = c=>!type||c.type===type;
  const matches=typeof getRecoverableDiscardCards === 'function' ? getRecoverableDiscardCards(player, filter) : G.players[player].discard.filter(filter);
  if(!matches.length && typeof isDiscardRecoveryBlockedByLandscape === 'function' && isDiscardRecoveryBlockedByLandscape()){
    toast('Zion Canyon prevents recovering discarded cards.');
  }
  pickCardsVisual(matches, {title:prompt, subtitle:searchOptions.subtitle || 'Pick from discard pile', minCount:searchOptions.minCount == null ? 1 : searchOptions.minCount, maxCount:1, confirmLabel:'Choose', immediate:true, opponentSearch:true, searchingPlayer:player, searchSourceCardId:String(searchOptions.sourceCardId || '')},
    (chosen)=>{
      if(!chosen.length) return;
      queueSearchToHandMotion(player, chosen[0], 'discard', G.players[player].hand.length, 0, 1);
      const callbackResult = callback ? callback(chosen[0], 'discard') : undefined;
      if(typeof resolveBoleslawAfterSearchSelection === 'function') {
        return Promise.resolve(callbackResult).then(function(){
          return resolveBoleslawAfterSearchSelection(player, chosen, searchOptions);
        });
      }
      return callbackResult;
    });
}

function drawAffiliated(player, aff, count) {
  const recoverableDiscard = typeof getRecoverableDiscardCards === 'function' ? getRecoverableDiscardCards(player, c=>c.aff===aff) : G.players[player].discard.filter(c=>c.aff===aff);
  const from=[...G.players[player].deck.filter(c=>c.aff===aff),...recoverableDiscard];
  if(!from.length){toast('No '+AFF_LABEL[aff]+' cards available');return;}
  let added=0;
  const baseHandIndex = G.players[player].hand.length;
  for(const c of from){
    if(added>=count) break;
    const source = G.players[player].deck.some(x=>x && x.iid===c.iid) ? 'deck' : 'discard';
    queueSearchToHandMotion(player, c, source, baseHandIndex + added, added, count);
    if(typeof addCardToHand==='function') addCardToHand(player, c);
    else G.players[player].hand.push(c);
    G.players[player].deck=G.players[player].deck.filter(x=>x.iid!==c.iid);
    G.players[player].discard=G.players[player].discard.filter(x=>x.iid!==c.iid);
    added++;
  }
  toast(`Added ${added} card(s) to hand`);renderHand();
}

function drawSupportersFromDeckOrDiscard(player, count, cb) {
  const supporterFilter = c=>typeof isCardSupporterForRules === 'function' ? isCardSupporterForRules(c, player) : c.type==='Supporter';
  const recoverableDiscard = typeof getRecoverableDiscardCards === 'function' ? getRecoverableDiscardCards(player, supporterFilter) : G.players[player].discard.filter(supporterFilter);
  const matches=[...G.players[player].deck.filter(supporterFilter),...recoverableDiscard];
  if(!matches.length){toast('No supporters available');if(cb)cb();return;}
  let added=0;
  const baseHandIndex = G.players[player].hand.length;
  for(const c of matches){
    if(added>=count) break;
    const source = G.players[player].deck.some(x=>x && x.iid===c.iid) ? 'deck' : 'discard';
    queueSearchToHandMotion(player, c, source, baseHandIndex + added, added, count);
    if(typeof addCardToHand==='function') addCardToHand(player, c);
    else G.players[player].hand.push(c);
    G.players[player].deck=G.players[player].deck.filter(x=>x.iid!==c.iid);
    G.players[player].discard=G.players[player].discard.filter(x=>x.iid!==c.iid);
    added++;
  }
  toast(`Added ${added} supporter(s) to hand`);renderHand();if(cb)cb();
}

function addAffFromDeckDiscard(player, aff, searchOptions={}) {
  const affiliationEligible = c=>!!(c && c.aff===aff);
  const recoverableDiscardEligible = c=>affiliationEligible(c) && String(c.rarity || '').toLowerCase() !== 'star';
  const fromDeck=G.players[player].deck.filter(affiliationEligible);
  const fromDiscard=typeof getRecoverableDiscardCards === 'function' ? getRecoverableDiscardCards(player, recoverableDiscardEligible) : G.players[player].discard.filter(recoverableDiscardEligible);
  const label = AFF_LABEL[aff] || aff;
  let added = 0;
  const searchedCardsAddedToHand = [];
  const baseHandIndex = G.players[player].hand.length;
  const addChosen = (card, source) => {
    if(!card) return;
    queueSearchToHandMotion(player, card, source || 'deck', baseHandIndex + added, added, 2);
    if(typeof addCardToHand==='function') addCardToHand(player, card, {arrivalKind:'search'});
    else G.players[player].hand.push(card);
    if(source === 'deck') G.players[player].deck=G.players[player].deck.filter(x=>x.iid!==card.iid);
    else G.players[player].discard=G.players[player].discard.filter(x=>x.iid!==card.iid);
    searchedCardsAddedToHand.push(card);
    added++;
  };
  const finish = () => {
    // An affiliation search does not shuffle the remaining deck.
    if(added && typeof playSfx === 'function') playSfx('searchFound');
    toast(`Added ${added} ${label} card(s) to hand`);
    renderBoardActionForPlayer(player, {hand:true, piles:true});
    if(searchedCardsAddedToHand.length && typeof resolveBoleslawAfterSearchSelection === 'function') {
      return resolveBoleslawAfterSearchSelection(player, searchedCardsAddedToHand, searchOptions);
    }
  };
  const chooseDiscard = () => {
    if(!fromDiscard.length) return finish();
    return pickCardsVisual(fromDiscard, {
      title:'Cosmic GF - Discard Search',
      subtitle:`Choose one non-Star ${label} card from your discard pile`,
      maxCount:1,
      confirmLabel:'Add to Hand',
      immediate:true,
      opponentSearch:true,
      searchingPlayer:player,
      searchSourceCardId:String(searchOptions.sourceCardId || '')
    }, (picked)=>{
      if(picked.length) addChosen(picked[0], 'discard');
      return finish();
    });
  };
  if(fromDeck.length){
    const openDeckSearch = function(){
      pickCardsVisual(fromDeck, {
        title:'Cosmic GF - Deck Search',
        subtitle:`Choose one ${label} card from your deck`,
        maxCount:1,
        confirmLabel:'Add to Hand',
        immediate:true,
        opponentSearch:true,
        searchingPlayer:player,
        searchSourceCardId:String(searchOptions.sourceCardId || '')
      }, (picked)=>{
        if(picked.length) addChosen(picked[0], 'deck');
        return chooseDiscard();
      });
    };
    openDeckSearch();
  } else if(fromDiscard.length){
    chooseDiscard();
  } else {
    toast(`No ${label} cards available`);
  }
}

function showTop5Rearrange(player) {
  const top5=G.players[player].deck.slice(0,5);
  let order=[...top5];
  let html=`<p style="font-size:.82rem;margin-bottom:.5rem">Drag to rearrange (simplified — click to move to top):</p>
    <div style="display:flex;flex-direction:column;gap:.25rem;" id="top5list">`;
  top5.forEach((c,i)=>html+=`<div class="tgt-item" style="cursor:pointer" onclick="moveTop5(${i})">${i+1}. ${c.name}</div>`);
  html+='</div>';
  window._top5=top5;window._top5Player=player;
  showModal('Rearrange Top 5',html,[
    {label:'Done (keep order)',action:()=>{
      G.players[player].deck=[...window._top5,...G.players[player].deck.slice(5)];
      closeModal();toast('Top 5 arranged.');
    }},{label:'Cancel',action:closeModal}]);
}
window.moveTop5=function(i){
  const c=window._top5.splice(i,1)[0];
  window._top5.unshift(c);
  const list=document.getElementById('top5list');
  if(list) list.innerHTML=window._top5.map((c,j)=>`<div class="tgt-item" style="cursor:pointer" onclick="moveTop5(${j})">${j+1}. ${c.name}</div>`).join('');
};

function showAffiliationPicker(callback) {
  // Use the icon-based picker everywhere an affiliation is declared.
  // This keeps Rivera, Duncan, Mark Menz, and any older text-picker callers consistent.
  return showAffiliationPickerVisual(callback);
}

// Visual affiliation picker with 4 icon squares (used by Duncan Heyward)
function showAffiliationPickerVisual(callback, sourceCard, confirmCharacterBanner, options) {
  options=options||{};
  // Mark's declaration is part of the resolving effect. Queued presentations
  // may depend on that choice, so wait for visible animation locks, not the queue.
  const markDeclaration = String(sourceCard?.id || '') === '66';
  if(!markDeclaration && deferPickerUntilAnimationFinishes(()=>showAffiliationPickerVisual(callback, sourceCard, confirmCharacterBanner, options))) return;
  confirmCharacterBanner = confirmCharacterBanner || window.FateActivationBanner?.pickerConfirmation(sourceCard);
  const wait = (typeof getInteractionAnimationDelayMs === 'function' ? getInteractionAnimationDelayMs() : (typeof getPlacementUiDelayMs === 'function' ? getPlacementUiDelayMs() : 0));
  if(wait > 0){ setTimeout(()=>showAffiliationPickerVisual(callback, sourceCard, confirmCharacterBanner, options), wait); return; }
  if(typeof resetModalChrome === 'function') resetModalChrome();
  const affs = [
    {key:'reality', label:'Reality', note:'Anchors and anomalies', accent:'#e2c657', glow:'226,198,87'},
    {key:'third_great_war', label:'Third Great War', note:'Front lines and banners', accent:'#e25a4f', glow:'226,90,79'},
    {key:'expanded_worlds', label:'Expanded Worlds', note:'Maps beyond the map', accent:'#49bf69', glow:'73,191,105'},
    {key:'eventide', label:'Eventide', note:'Twilight courts and oaths', accent:'#58c4f0', glow:'88,196,240'}
  ];
  const body = document.getElementById('modal-body');
  const selectedAffiliations=new Set((options.selectedAffiliations||[]).map(String));
  const allowedAffiliations=options.allowedAffiliations ? new Set(options.allowedAffiliations.map(String)) : null;
  const nytress=String(sourceCard?.id||'')==='130';
  document.getElementById('modal-title').textContent = nytress ? (selectedAffiliations.size?'Elemental Mastery · Second Affiliation':'Elemental Mastery · First Affiliation') : 'Declare Affiliation';
  const modalBox = document.querySelector('#modal .modal');
  if(modalBox) {
    modalBox.classList.add('affiliation-picker-modal');
    modalBox.classList.toggle('nytress-affiliation-picker',nytress);
    modalBox.style.maxWidth = '458px';
  }
  if(body) body.style.overflow = 'visible';
  body.innerHTML = `
    <div class="aff-pick-shell">
      <div class="aff-pick-herald">
        <span class="aff-pick-herald-line"></span>
        <span class="aff-pick-herald-copy">${nytress ? (selectedAffiliations.size?'First choice highlighted · choose another':'Choose your first affiliation') : 'Choose the banner this effect will name'}</span>
        <span class="aff-pick-herald-line"></span>
      </div>
      <div class="aff-pick-grid">
      ${affs.map(a=>`
        <button class="aff-pick-square${selectedAffiliations.has(a.key)?' aff-pick-selected':''}" data-aff="${a.key}" type="button" style="--aff-accent:${a.accent};--aff-glow:${a.glow};" aria-label="Declare ${a.label}${selectedAffiliations.has(a.key)?', already selected':''}" ${selectedAffiliations.has(a.key)||allowedAffiliations&&!allowedAffiliations.has(a.key)?'disabled':''}>
          <span class="aff-pick-icon-frame">
            ${typeof getAffIcon==='function' ? getAffIcon(a.key) : ''}
          </span>
          <span class="aff-pick-label">${a.label}</span>
          <span class="aff-pick-note">${a.note}</span>
          ${selectedAffiliations.has(a.key)?'<span class="aff-pick-choice-tag">FIRST CHOICE ✓</span>':''}
        </button>
      `).join('')}
      </div>
    </div>`;
  // Presentation must not consult or alter the deferred effect session.
  try { window.applyDeclarationPickerDesign?.('aff', sourceCard); }
  catch(error) { console.warn('Affiliation picker presentation failed', error); }
  let pendingAffiliation='';
  const acts=document.getElementById('modal-acts');
  if(nytress && acts){
    acts.innerHTML='<button type="button" class="btn aff-pick-confirm" disabled>Confirm affiliation</button>';
  }
  const commitAffiliation=(aff)=>{
      closeModal();
      if(typeof playSfx==='function') playSfx('effect');
      if(sourceCard){
        sourceCard.counters=sourceCard.counters||{};
        sourceCard.counters.lastDeclaredAffiliation=aff;
      }
      callback(aff);
      confirmCharacterBanner?.();
  };
  body.querySelectorAll('.aff-pick-square').forEach(sq=>{
    sq.onclick=()=>{
      if(sq.disabled)return;
      if(typeof playSfx==='function')playSfx('uiClick');
      if(nytress){
        body.querySelectorAll('.aff-pick-square:not(:disabled)').forEach(choice=>choice.classList.remove('aff-pick-pending'));
        sq.classList.add('aff-pick-pending');
        pendingAffiliation=sq.dataset.aff;
        const confirm=acts?.querySelector('.aff-pick-confirm');
        if(confirm){confirm.disabled=false;confirm.textContent='Confirm '+sq.querySelector('.aff-pick-label').textContent;}
      } else commitAffiliation(sq.dataset.aff);
    };
  });
  if(nytress){acts?.querySelector('.aff-pick-confirm')?.addEventListener('click',()=>{if(pendingAffiliation)commitAffiliation(pendingAffiliation);});}
  else if(acts)acts.innerHTML='';
  document.getElementById('modal').classList.add('on');
}


function showZonePickerVisual(options, callback) {
  if(!options?.sourceCard && typeof localPickerSource === 'function') options={...options,sourceCard:localPickerSource()};
  if(deferPickerUntilAnimationFinishes(()=>showZonePickerVisual(options, callback))) return;
  options = options || {};
  // This shared modal is also used by card, affiliation, and online prompt
  // pickers. Always restore the single-player zone-picker shell first so an
  // authoritative prompt cannot inherit the previous modal's classes/styles.
  if(typeof resetModalChrome === 'function') resetModalChrome();
  const modalBox = document.querySelector('#modal .modal');
  if(modalBox) modalBox.classList.add('zone-selection-picker-modal');
  // Zone-targeting windows always retain the complete three-zone battlefield.
  // A full zone can be ineligible without disappearing from spatial context.
  const zoneCount = Math.max(3, Array.isArray(G.board) ? G.board.length : 3);
  const title = options.title || 'Choose a Zone';
  const subtitle = options.subtitle || 'Select the zone for this effect.';
  const zoneNames = options.zoneNames || ['Left Zone','Center Zone','Right Zone','Zone 4','Zone 5'];
  const body = document.getElementById('modal-body');
  document.getElementById('modal-title').textContent = title;
  body.innerHTML = `
    <p class="zone-picker-subtitle">${escapePlacementAnimHtml(subtitle)}</p>
    <div class="zone-picker-grid" style="--zone-count:${zoneCount};">
      ${Array.from({length:zoneCount}, function(_, z){
        const hasCards = G.board[z] && G.board[z].some(row=>row.some(Boolean));
        return `
          <button class="zone-picker-tile ${hasCards?'has-cards':''}" data-zone="${z}" type="button">
            <span class="zone-picker-num">Zone ${z+1}</span>
            <span class="zone-picker-name">${escapePlacementAnimHtml(zoneNames[z] || ('Zone '+(z+1)))}</span>
            <span class="zone-picker-count">${countCardsInZone(z)} card${countCardsInZone(z)===1?'':'s'}</span>
          </button>`;
      }).join('')}
    </div>`;
  if(String(options.sourceCard?.id || '') === '50' || options.title === 'Artillery Distance') {
    window.applyDeclarationPickerDesign?.('berkeley', options.sourceCard);
  }
  body.querySelectorAll('.zone-picker-tile').forEach(tile=>{
    tile.onclick = function(){
      const zone = Number(tile.dataset.zone);
      closeModal();
      if(typeof playSfx==='function') playSfx('effect');
      callback(zone);
    };
  });
  const acts = document.getElementById('modal-acts');
  if(acts) {
    if(options.allowCancel === false) acts.innerHTML = '';
    else {
      acts.innerHTML = '<button class="btn sm" type="button">Cancel</button>';
      const cancel = acts.querySelector('button');
      if(cancel) cancel.onclick = function(){
        if(closeModal() === false) return;
        if(typeof deferLocalEffectPicker === 'function' && deferLocalEffectPicker(options.sourceCard,
          ()=>showZonePickerVisual(options,callback))) return;
        if(typeof options.onCancel === 'function') options.onCancel();
      };
    }
  }
  document.getElementById('modal').classList.add('on');
}

function countCardsInZone(z) {
  let count = 0;
  if(!G.board || !G.board[z]) return 0;
  G.board[z].forEach(row=>row.forEach(cell=>{ if(cell) count++; }));
  return count;
}

const MARK_MENZ_AFFILIATION_OVERLAYS = Object.freeze({
  reality:{kind:'mark_menz_reality', label:'Reality'},
  third_great_war:{kind:'mark_menz_third_great_war', label:'Third Great War'},
  expanded_worlds:{kind:'mark_menz_expanded_worlds', label:'Expanded Worlds'},
  eventide:{kind:'mark_menz_eventide', label:'Eventide'}
});

// Mark Menz uses the same full-card, bare-glyph effect-overlay language as the
// rest of the shipping game. There are four deliberately separate kinds so the
// chosen affiliation is unmistakable by both crest and colour. The picker is
// closed by its click handler before this is called; presentation therefore
// starts only after the declaration window is gone.
function showMarkMenzAffiliationOverlay(cardInstance, newAff, options) {
  const descriptor = MARK_MENZ_AFFILIATION_OVERLAYS[String(newAff || '')];
  if(!cardInstance || !descriptor || typeof flashCardEffect !== 'function') return false;
  const sourceKey = String(cardInstance._lastAffEffectSource || 'mark-menz');
  const turnKey = typeof G !== 'undefined' ? String(G.turn || 0) : '0';
  return flashCardEffect(cardInstance, descriptor.kind, {
    label:descriptor.label,
    // Every changed card gets the crest, but a single declaration should only
    // play one sound even when it updates several cards in the zone.
    soundKey:String(options && options.soundKey || ('mark-menz:' + sourceKey + ':' + String(newAff || '') + ':' + turnKey)),
    onlineRemote:!!(options && options.onlineRemote)
  });
}
if(typeof window !== 'undefined') window.showMarkMenzAffiliationOverlay = showMarkMenzAffiliationOverlay;

// Show affiliation change overlay: circular icon faintly flashing over a card
function showAffChangeOverlay(cardInstance, newAff) {
  if(cardInstance){
    cardInstance._affChanged = newAff;
    cardInstance._affChangedBy = cardInstance._affChangedBy || 'affiliation_effect';
  }
  // Mark Menz previously fell through to boardNotice(), producing a generic
  // card/text pop in the canvas scene. Its declaration now has four exact
  // affiliation overlays and no card-pop presentation.
  if(cardInstance && cardInstance._affChangedBy === 'mark_menz') {
    return showMarkMenzAffiliationOverlay(cardInstance, newAff);
  }
  if(rendererV2OwnsBoardScene()){
    let pos = null;
    if(typeof forEachBoardCard === 'function') forEachBoardCard((c, z, r, col)=>{
      if(!pos && c && cardInstance && c.iid === cardInstance.iid) pos = {z, r, c:col};
    });
    if(pos && window.FateV2CardMotionFx && typeof window.FateV2CardMotionFx.boardNotice === 'function'){
      const label = (typeof AFF_LABEL !== 'undefined' && AFF_LABEL[newAff]) ? AFF_LABEL[newAff] : String(newAff || 'AFF');
      const color = (typeof AFF_COLOR !== 'undefined' && AFF_COLOR[newAff]) ? AFF_COLOR[newAff] : '#ffe89a';
      window.FateV2CardMotionFx.boardNotice(cardInstance, pos.z, pos.r, pos.c, label, {color});
    }
    return;
  }
  // Find the card's cell element on the board
  let cellEl = null;
  forEachBoardCard((c, z, r, col)=>{
    if(c.iid===cardInstance.iid) {
      cellEl = document.querySelector(`#board .cell[data-z="${z}"][data-r="${r}"][data-c="${col}"]`);
    }
  });
  if(!cellEl) return;

  // Remove any existing overlays
  cellEl.querySelectorAll('.aff-change-overlay').forEach(e=>e.remove());

  const color = AFF_COLOR[newAff]||'#ccc';
  const svgMarkup = typeof getAffIcon==='function' ? getAffIcon(newAff) : '';

  // Flash overlay: use the stable inline SVG icon, not PNG assets that can flicker/half-render.
  const overlay = document.createElement('div');
  overlay.className = 'aff-change-overlay aff-' + String(newAff).replace(/[^a-z0-9_-]/gi,'');
  if(svgMarkup){
    const colored = svgMarkup.replace('<svg ', '<svg width="24" height="24" style="color:'+color+'" ');
    overlay.innerHTML = '<span class="aff-badge-fallback" style="display:flex;width:100%;height:100%;align-items:center;justify-content:center;color:'+color+';">' + colored + '</span>';
  } else return;
  overlay.style.cssText = 'position:absolute;top:34px;right:5px;width:30px;height:30px;border-radius:999px;overflow:hidden;display:flex;align-items:center;justify-content:center;opacity:0;z-index:54;pointer-events:none;animation:affChangeFlashCorner 1.65s ease forwards;filter:drop-shadow(0 0 10px '+color+');background:linear-gradient(180deg,rgba(12,14,22,.96),rgba(2,3,7,.92));border:1.5px solid rgba(255,232,154,.78);';
  cellEl.style.position = 'relative';
  cellEl.appendChild(overlay);

  setTimeout(()=>{ if(overlay.parentNode) overlay.remove(); }, 2600);
}

// Inject CSS for affiliation change flash animation
(function(){
  const style = document.createElement('style');
  style.textContent = `
    @keyframes affChangeFlash {
      0% { opacity:0; transform:scale(0.5); }
      20% { opacity:0.7; transform:scale(1.12); }
      40% { opacity:0.3; transform:scale(1); }
      60% { opacity:0.65; transform:scale(1.06); }
      80% { opacity:0.25; transform:scale(1); }
      100% { opacity:0; transform:scale(0.9); }
    }
    @keyframes affChangeFlashCorner {
      0% { opacity:0; transform:scale(.55); }
      18% { opacity:.95; transform:scale(1.16); }
      48% { opacity:.62; transform:scale(1); }
      72% { opacity:.88; transform:scale(1.08); }
      100% { opacity:0; transform:scale(.94); }
    }
  `;
  document.head.appendChild(style);
})();

// Retired Ledger Keeper copy entry points deliberately do nothing, including stale UI callbacks.
async function activateLedgerCopiedSupporterEffect(){ return false; }
function pickBoardSupporterEffect(){ return false; }
window.ledgerCopy = function(){ return false; };

function showMoveTarget(card, fromZ, fromR, fromC, targetZ, options={}) {
  const open=[];
  const disallowRows = Array.isArray(options.disallowRows) ? new Set(options.disallowRows) : new Set();
  const disallowExtraSafeRows = options.disallowExtraSafeRows !== false;
  G.board[targetZ].forEach((row,r)=>row.forEach((cell,c)=>{
    if(!cell&&!isBlocked(targetZ,r,c) && !disallowRows.has(r) && !(disallowExtraSafeRows && r >= 3)) open.push({r,c});
  }));
  if(!open.length){toast('No open cells in Zone '+(targetZ+1));
    if(G?._boleslawCopyPickerSession){const finish=G._boleslawCopyPickerSession.begin();finish(false);}
    return;}
  window._boleslawMoveTicket=G?._boleslawCopyPickerSession?.begin() || null;
  const openKey = new Set(open.map(p=>`${p.r}:${p.c}`));
  const zoneRows = (G.board[targetZ]||[]).length || 3;
  const displayCols = Math.max(3, ...Array.from({length:zoneRows}, (_, r)=>
    Math.max(getBoardRowCapacity(targetZ, r), r >= 3 ? 4 : 0)));
  const gridCols = 'repeat(' + displayCols + ',var(--move-target-cell-w,112px))';
  const moveGridCards = [];
  const viewerP = getPerspectivePlayerIndex();
  const rowLabels = [];
  for(let r=0;r<zoneRows;r++) rowLabels.push(getBoardTargetPickerRowLabel(r, viewerP));
  const body = `
    <div class="move-target-picker">
      <p class="move-target-prompt">${options.prompt || `Move ${card.name} to an open square in Zone ${targetZ+1}:`}</p>
      <div class="move-target-zone" style="--move-target-rows:${zoneRows};">
        <div class="move-target-row-labels">
          ${rowLabels.map(label=>`<div>${label}</div>`).join('')}
        </div>
        <div class="move-target-zone-grid" style="grid-template-columns:${gridCols};">
      ${Array.from({length: zoneRows * displayCols}, (_, idx)=>{
        const r = Math.floor(idx / displayCols);
        const c = idx % displayCols;
        const row = G.board[targetZ] && G.board[targetZ][r];
        if(!row || c >= Math.max(row.length, r >= 3 ? 4 : 0)){
          return '<div class="move-target-cell is-missing"></div>';
        }
        const cell = row[c];
        if(cell){
          const visual = getCardVisualData(cell, getPerspectivePlayerIndex(), {boardPos:{z:targetZ,r,c}});
          const cardIdx = moveGridCards.push(cell) - 1;
          return `<button type="button" class="move-target-cell has-card" data-move-card-index="${cardIdx}" onclick="return false;" oncontextmenu="return showMoveGridCardInfo(event, ${cardIdx});">
            <span class="move-target-card">
              ${visual.img?`<img src="${visual.img}" alt="" decoding="async" loading="eager">`:`<span class="move-target-aff">${getAffIcon(visual.aff)}</span>`}
              <span class="move-target-fate${visual.isHidden ? ' is-hidden-fate' : ''}">${visual.displayFate}</span>
            </span>
          </button>`;
        }
        const key = `${r}:${c}`;
        if(!openKey.has(key)){
          return '<div class="move-target-cell is-closed"></div>';
        }
        const openIndex = open.findIndex(p=>p.r===r&&p.c===c);
        return `<button type="button" class="move-target-cell is-open" onclick="doMove(${openIndex})"><span>Open</span></button>`;
      }).join('')}
        </div>
      </div>
    </div>`;
  window._moveGridCards=moveGridCards;window._moveCard=card;window._moveFrom={z:fromZ,r:fromR,c:fromC};window._moveDests=open;window._moveTargetZ=targetZ;window._moveSourceCard=options.sourceCard||null;
  showModal(options.title || 'Move Card',body,[{label:'Cancel',action:closeModal}]);
  const modalBox = document.querySelector('#modal .modal');
  if(modalBox) modalBox.classList.add('move-target-picker-modal');
}
window.showMoveGridCardInfo = function(ev, idx){
  if(ev){ ev.preventDefault(); ev.stopPropagation(); }
  const card = window._moveGridCards && window._moveGridCards[idx];
  if(card && typeof showCardInfoOverlay === 'function') showCardInfoOverlay(card);
  return false;
};
window.doMove=async function(i){
  if(window._juanMovePresentationPending)return;
  const dest=window._moveDests[i];const from=window._moveFrom;
  if(!dest||!from||!window._moveCard)return;
  if(window._moveCard && isTargetImmuneToEffectOwner(window._moveCard, window._moveSourceCard ? window._moveSourceCard.owner : G.currentPlayer)){toast('this card is immune');closeModal();return;}
  if(window._moveCard.cantBeMoved || isZoeFieldLeaveLockedAt(window._moveCard,from.z,from.r,from.c)){toast('This card cannot be moved');closeModal();return;}
  window._boleslawMoveConfirming=!!window._boleslawMoveTicket;
  if(String(window._moveSourceCard?.id||'')==='39' && window.FateJuanCarlosTargetFx){
    const moving=window._moveCard,source=window._moveSourceCard,targetZ=window._moveTargetZ;
    const state=G,turn=G.turn;
    window._juanMovePresentationPending=true;
    closeModal();
    try{await window.FateJuanCarlosTargetFx.play(source,moving,{z:targetZ,r:dest.r,c:dest.c});}
    catch(e){/* Presentation failure must not strand a confirmed move. */}
    finally{window._juanMovePresentationPending=false;}
    if(G!==state||G.turn!==turn||G.board[from.z]?.[from.r]?.[from.c]!==moving||G.board[targetZ]?.[dest.r]?.[dest.c]||!canDisplaceOpponentCard(moving,source.controller ?? source.owner,from.z,from.r,from.c)){
      window._boleslawMoveTicket?.(false);window._boleslawMoveTicket=null;window._boleslawMoveConfirming=false;return;
    }
    window._moveCard=moving;window._moveSourceCard=source;window._moveTargetZ=targetZ;
  }
  G.board[from.z][from.r][from.c]=null;
  G.board[window._moveTargetZ][dest.r][dest.c]=window._moveCard;
  wolfCreekVoyagerReward(window._moveCard);
  if(typeof window.markMovementEffectFlash === 'function') window.markMovementEffectFlash(window._moveCard, 'movement:target-picker:' + String(window._moveCard.iid || window._moveCard.id) + ':' + String(G.turn || 0));
  if(typeof triggerRozsiPassive === 'function') triggerRozsiPassive(window._moveCard, window._moveTargetZ);
  if(window._moveSourceCard && typeof markInitialEffectResolved === 'function') markInitialEffectResolved(window._moveSourceCard);
  closeModal();toast('Card moved');renderBoardActionForPlayer(window._moveCard && typeof window._moveCard.owner === 'number' ? window._moveCard.owner : G.currentPlayer, {hand:false});
  window._boleslawMoveTicket?.(true);window._boleslawMoveTicket=null;window._boleslawMoveConfirming=false;
};

function highlightForBlock(z, sourceCard) {
  // AI resolution owns its square choice; never enter the human input mode.
  const controller = sourceCard && typeof sourceCard.owner === 'number' ? sourceCard.owner : G.currentPlayer;
  if(G.aiEnabled && controller === G.aiPlayer) return;
  const anyZone = Number(z) === -1;
  toast(anyZone ? 'Click any valid empty square to lock it permanently' : 'Click any square in this zone to stop your opponent consolidating on or from it');
  G.placing=true;
  G.blockingCell=true;
  G._blockingEffectSourceIid = sourceCard && sourceCard.iid;
  G._blockingEffectZone = z;
  window._blockZone=z;
  if(typeof clearPlaceHighlights === 'function') clearPlaceHighlights();
  const owner = sourceCard && typeof sourceCard.owner === 'number' ? sourceCard.owner : G.currentPlayer;
  const zStart = anyZone ? 0 : Number(z);
  const zEnd = anyZone ? 2 : Number(z);
  for(let zz=zStart;zz<=zEnd;zz++) {
    const totalRows = G.board[zz]?G.board[zz].length:3;
    for(let r=0;r<totalRows;r++) {
      const rowCap = typeof getBoardRowCapacity === 'function' ? getBoardRowCapacity(zz, r) : 3;
      for(let c=0;c<rowCap;c++){
        const open = !!(G.board[zz] && G.board[zz][r] && G.board[zz][r][c] === null);
        const anyBlock = G.blockedCells.some(b=>b.z===zz&&b.r===r&&b.c===c);
        const allowed = anyZone
          ? (open && !anyBlock && !(typeof isOwnSafeRowSquare === 'function' && isOwnSafeRowSquare(zz, r, c, owner)))
          : (!anyBlock && (typeof isZoeBlockTargetAllowed === 'function' ? isZoeBlockTargetAllowed(zz, r, c, owner) : true));
        if(allowed){
          const el=document.querySelector(`#board .cell[data-z="${zz}"][data-r="${r}"][data-c="${c}"]`);
          if(el){
            el.classList.add('placeable','block-target-choice', anyZone ? 'carolyn-block-choice' : 'zoe-block-choice');
          }
        }
      }
    }
  }
  if(window.FateMatchRendererAdapter && typeof window.FateMatchRendererAdapter.scheduleRender === 'function') {
    window.FateMatchRendererAdapter.scheduleRender('block-square-selection-state');
    window.FateMatchRendererAdapter.scheduleRender('block-square-selection-hover');
  }
}

function highlightJaimeHealingSquare(sourceCard) {
  const owner = sourceCard && typeof sourceCard.owner === 'number' ? sourceCard.owner : G.currentPlayer;
  const safeRow = owner === 0 ? 2 : 0;
  toast('Jaime: choose a square in your safe row');
  G.placing=true;
  G.blockingCell=true;
  G._blockingEffectType='jaime';
  G._blockingEffectSourceIid=sourceCard && sourceCard.iid;
  G._blockingEffectZone=-2;
  window._blockZone=-2;
  if(typeof clearPlaceHighlights === 'function') clearPlaceHighlights();
  for(let z=0;z<3;z++){
    const r=safeRow;
    const row=G.board?.[z]?.[r]||[];
    for(let c=0;c<row.length;c++){
      if((G.blockedCells||[]).some(function(block){return block&&block.z===z&&block.r===r&&block.c===c;}))continue;
      const el=document.querySelector('#board .cell[data-z="'+z+'"][data-r="'+r+'"][data-c="'+c+'"]');
      if(el)el.classList.add('placeable','block-target-choice','jaime-heal-choice');
    }
  }
  if(window.FateMatchRendererAdapter&&typeof window.FateMatchRendererAdapter.scheduleRender==='function')window.FateMatchRendererAdapter.scheduleRender('jaime-square-selection');
}

function highlightAllOpenCells() {
  clearPlaceHighlights();
  for(let z=0;z<3;z++){
    const totalRows = G.board[z]?G.board[z].length:3;
    for(let r=0;r<totalRows;r++) for(let c=0;c<(G.board[z][r] ? G.board[z][r].length : 3);c++){
      if(G.board[z][r]&&G.board[z][r][c]===null && !isBlocked(z,r,c)){
        const el=document.querySelector(`#board .cell[data-z="${z}"][data-r="${r}"][data-c="${c}"]`);
        if(el) el.classList.add('placeable');
      }
    }
  }
}

function highlightAnickaVoyagerMoveCells(options) {
  clearPlaceHighlights();
  if(typeof rendererV2OwnsBoardScene === 'function' && rendererV2OwnsBoardScene()) {
    if(window.FateMatchRendererAdapter && typeof window.FateMatchRendererAdapter.scheduleRender === 'function') {
      window.FateMatchRendererAdapter.scheduleRender('brave-horizons-targets');
    }
    return;
  }
  (Array.isArray(options) ? options : []).forEach(function(option){
    const el = document.querySelector(`#board .cell[data-z="${option.z}"][data-r="${option.r}"][data-c="${option.c}"]`);
    if(el) el.classList.add('placeable', 'brave-horizons-target');
  });
}

function renderHandPreview(player) {
  const hand=G.players[player].hand;
  if(!hand.length) return '<em>Empty hand</em>';
  return `<div style="font-size:.82rem">${hand.map(c=>`<div style="padding:.15rem 0;border-bottom:1px solid rgba(255,255,255,.06)">${c.name} (${c.type}, Fate:${typeof getPrintedFateLabel === 'function' ? getPrintedFateLabel(c) : (c.xFate ? 'X' : c.fate)})</div>`).join('')}</div>`;
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
//  HELPERS
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
function forEachBoardCard(cb) {
  G.board.forEach((zone,z)=>zone.forEach((row,r)=>{
    if(!row) return;
    row.forEach((cell,c)=>{if(cell) cb(cell,z,r,c);});
  }));
}

function getAdjacentCards(z,r,c) {
  if(G._fourPlayer)return window.FateFourPlayerState.neighbors(G.board,z,r,c).filter(e=>e.card);
  // Orthogonal adjacency only (up/down/left/right) — this is the default "adjacent"
  const adj=[];
  const maxRow = G.board[z]?G.board[z].length:3;
  [[-1,0],[1,0],[0,-1],[0,1]].forEach(([dr,dc])=>{
    const nr=r+dr,nc=c+dc;
    const rowCapacity = getBoardRowCapacity(z, nr);
    if(nr>=0&&nr<maxRow&&nc>=0&&nc<rowCapacity&&G.board[z][nr]&&G.board[z][nr][nc]) adj.push({card:G.board[z][nr][nc],r:nr,c:nc,z});
  });
  return adj;
}

function getAdjacentAndDiagonalCards(z,r,c) {
  if(G._fourPlayer)return window.FateFourPlayerState.neighbors(G.board,z,r,c,true).filter(e=>e.card);
  // All 8 surrounding cells — for cards that specify "adjacent or diagonal"
  const adj=[];
  const maxRow = G.board[z]?G.board[z].length:3;
  [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]].forEach(([dr,dc])=>{
    const nr=r+dr,nc=c+dc;
    const rowCapacity = getBoardRowCapacity(z, nr);
    if(nr>=0&&nr<maxRow&&nc>=0&&nc<rowCapacity&&G.board[z][nr]&&G.board[z][nr][nc]) adj.push({card:G.board[z][nr][nc],r:nr,c:nc,z});
  });
  return adj;
}

function getAffIcon(aff) {
  return ({
    third_great_war: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="32" cy="32" r="22" stroke-width="3" opacity=".22"/>
        <path d="M32 13l4 8-4 4-4-4 4-8z" stroke-width="2.8"/>
        <path d="M32 25v21" stroke-width="4"/>
        <path d="M24 31h16" stroke-width="3.2"/>
        <path d="M28 46h8" stroke-width="3.2"/>
        <path d="M18 22l6 6M46 22l-6 6M18 42l6-6M46 42l-6-6" stroke-width="2.8" opacity=".85"/>
      </g>
    </svg>`,
    reality: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="32" cy="32" r="12" stroke-width="3.2"/>
        <path d="M32 8v10M32 46v10M8 32h10M46 32h10M15 15l7 7M42 42l7 7M49 15l-7 7M22 42l-7 7" stroke-width="3"/>
      </g>
    </svg>`,
    expanded_worlds: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" transform="translate(0,-1.5)">
        <path d="M32 8L56 52H8Z" stroke-width="3.6"/>
        <path d="M32 50L19.5 33H44.5Z" stroke-width="3"/>
        <circle cx="32" cy="39.5" r="4" stroke-width="2.2"/>
      </g>
    </svg>`,
    eventide: `<svg viewBox="0 0 64 64" aria-hidden="true">
      <g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">
        <path d="M32 8l5 19 19 5-19 5-5 19-5-19-19-5 19-5z" stroke-width="3.2"/>
        <circle cx="32" cy="32" r="7" stroke-width="2.6"/>
      </g>
    </svg>`
  })[aff] || `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="14" fill="none" stroke="currentColor" stroke-width="3.2"/></svg>`;
}

function renderCardHTML(card, count) {
  const aff=AFF_COLOR[card.aff]||'#2a2a3a';
  const fateLabel = typeof getPrintedFateLabel === 'function' ? getPrintedFateLabel(card) : (card.xFate ? 'X' : card.fate);
  return `
    <div class="mc-bg" style="background:linear-gradient(160deg,${aff}dd,${aff}44)"></div>
    <div class="mc-top">
      <div class="mc-name">${card.name}</div>
      <div class="mc-fate">${fateLabel}</div>
    </div>
    <div class="mc-art">${card.img?`<img src="${card.img}" alt="" decoding="async" loading="eager" fetchpriority="auto" onerror="this.style.display='none'">`:''}</div>
    <div class="mc-bot">
      <div class="mc-type">${card.type}${card.cost>0?` (${card.xCost?'X':card.cost})`:''}</div>
      <div class="mc-eff">${card.effect}</div>
    </div>
    ${count>0?`<div class="mc-limit">x${count}</div>`:''}`;
}

function log(type, msg) {
  const maxLogEntries = 180;
  G.gameLog.push({type,msg,turn:G.turn});
  if(G.gameLog.length > maxLogEntries) G.gameLog.splice(0, G.gameLog.length - maxLogEntries);
  const panel=document.getElementById('log-panel');
  if(!panel) return;
  const turn = G.turn;
  setTimeout(function(){
    if(!panel.isConnected) return;
    const el=document.createElement('div');
    el.className='le '+type;
    el.textContent=`T${turn}: ${msg}`;
    panel.appendChild(el);
    while(panel.children.length > maxLogEntries) panel.removeChild(panel.firstElementChild);
    panel.scrollTop=panel.scrollHeight;
  }, 0);
}

function fatePlayNextToast() {
  if(window.__fateToastActive) return;
  const queue = window.__fateToastQueue || [];
  const next = queue.shift();
  if(!next) return;
  const el=document.getElementById('toast');
  if(!el) {
    window.__fateToastQueue = queue;
    return;
  }
  window.__fateToastActive = true;
  window.__fateToastQueue = queue;
  el.textContent=next.text;
  el.classList.toggle('toast-effect-alert', next.isEffectAlert);
  el.classList.add('on');
  clearTimeout(window._toast);
  window._toast=setTimeout(()=>{
    el.classList.remove('on');
    el.classList.remove('toast-effect-alert');
    window._toast=setTimeout(()=>{
      window.__fateToastActive = false;
      fatePlayNextToast();
    }, 180);
  }, next.holdMs);
}

function fateMaybePlayToastSfx(text, isEffectAlert) {
  const msg = String(text || '');
  const lower = msg.toLowerCase();
  if(isEffectAlert) {
    const cue = /\bsuppress/.test(lower) ? 'effectSuppressed' : 'effectNegated';
    if(typeof window.playFateSfxOnce === 'function') window.playFateSfxOnce(cue, 'toast-effect-alert', 260);
    else if(typeof playSfx === 'function') playSfx(cue);
    return;
  }
  const gameActive = typeof document !== 'undefined' && !!document.getElementById('s-game')?.classList.contains('active');
  if(!gameActive) return;
  const invalidLike = /\b(cannot|can't|can only|not enough|no valid|no open|must |choose .*highlighted|select .*first|cell is|already moved|already used|limit reached|drop on|invalid)\b/i.test(msg);
  if(!invalidLike) return;
  if(typeof window.playFateSfxOnce === 'function') window.playFateSfxOnce('invalidAction', 'toast-invalid-action', 190);
  else if(typeof playSfx === 'function') playSfx('invalidAction');
}

function toast(msg, durationMs) {
  if(G._aiAbort) return;
  const text = String(msg || '');
  const isEffectAlert = /\b(negated|negate|suppressed|suppress)\b/i.test(text);
  fateMaybePlayToastSfx(text, isEffectAlert);
  const effectAlertMs = 2000;
  const holdMs = Math.max(isEffectAlert ? effectAlertMs : 900, Number(durationMs) || (isEffectAlert ? effectAlertMs : 4500));
  try {
    const perf = window.__fatePerf = window.__fatePerf || {};
    perf.lastToast = {at:Math.round(performance.now ? performance.now() : Date.now()), text, isEffectAlert};
  } catch(e) {}
  const queue = window.__fateToastQueue = window.__fateToastQueue || [];
  queue.push({text, isEffectAlert, holdMs});
  while(queue.length > 12) queue.shift();
  fatePlayNextToast();
}

function showCipherDiscardBanner(handCards, actorPlayer, viewerPlayer){
  if(!handCards?.length)return;
  const own=Number(actorPlayer)===Number(viewerPlayer??0);
  showCardNotificationBanner('Flaming Lightning Storm',(own?'Opponent hand: ':'Your hand: ')+handCards.join(', '));
}
function showCardNotificationBanner(heading,message){
  if(typeof document==='undefined')return;
  let banner=document.getElementById('cipher-discard-banner');
  if(!banner){banner=document.createElement('div');banner.id='cipher-discard-banner';document.body.appendChild(banner);}
  banner.replaceChildren();
  const title=document.createElement('strong');title.textContent=heading;banner.appendChild(title);
  const hand=document.createElement('span');hand.textContent=message;banner.appendChild(hand);
  banner.classList.remove('on');void banner.offsetWidth;banner.classList.add('on');
  clearTimeout(banner._hideTimer);
  banner._hideTimer=setTimeout(()=>banner.classList.remove('on'),5200);
}
window.showCipherDiscardBanner=showCipherDiscardBanner;
window.showCardNotificationBanner=showCardNotificationBanner;

function showSupporterHardCapBanner(player) {
  if(typeof document === 'undefined') return false;
  let banner = document.getElementById('supporter-hard-cap-banner');
  if(!banner){
    banner = document.createElement('div');
    banner.id = 'supporter-hard-cap-banner';
    banner.setAttribute('role', 'status');
    banner.setAttribute('aria-live', 'polite');
    document.body.appendChild(banner);
  }
  const resolvedPlayer = Number.isInteger(Number(player)) ? Number(player) : Number(G?.currentPlayer || 0);
  const playerName = String(G?.players?.[resolvedPlayer]?.name || ('Player ' + (resolvedPlayer + 1)));
  banner.innerHTML = G._fourPlayer && resolvedPlayer===0
    ? '<strong>SUPPORTER SET USED — 1/1</strong><span>'+escapeHtml(playerName)+' has used their Supporter set for this allied turn.</span>'
    : '<strong>SUPPORTER CAP REACHED</strong><span>'+escapeHtml(playerName)+' has set 5/5 Supporters this turn.</span>';
  banner.classList.remove('on');
  void banner.offsetWidth;
  banner.classList.add('on');
  clearTimeout(window.__fateSupporterHardCapBannerTimer);
  window.__fateSupporterHardCapBannerTimer = setTimeout(function(){ banner.classList.remove('on'); }, 4800);
  return true;
}
if(typeof window !== 'undefined') window.showSupporterHardCapBanner = showSupporterHardCapBanner;

function toggleLog() {
  document.getElementById('log-panel').classList.toggle('on');
}


function normalizeActionBarLayout() {
  const bar = document.getElementById('actbar');
  if(!bar) return;
  const sig = Array.from(bar.children).map(function(child){
    return [child.id || '', child.tagName || '', child.className || '', (child.textContent || '').trim()].join(':');
  }).join('|');
  if(sig === _lastActionBarLayoutSignature) return;
  _lastActionBarLayoutSignature = sig;
  // Remove the legacy View Selected button wherever older cached HTML left it.
  Array.from(bar.querySelectorAll('button')).forEach(btn=>{
    const attr = (btn.getAttribute('onclick') || '').replace(/\s+/g,'');
    const label = (btn.textContent || '').trim().toLowerCase();
    if(attr === 'openCardDetail(null)' || label === 'view selected') btn.remove();
  });
  let actions = bar.querySelector('.act-actions');
  if(!actions){
    actions = document.createElement('div');
    actions.className = 'act-actions';
    actions.id = 'act-actions';
    bar.appendChild(actions);
  }
  Array.from(bar.children).forEach(child=>{
    if(child.id === 'act-hint' || child === actions) return;
    if(child.tagName === 'BUTTON' || child.classList.contains('btn')) actions.appendChild(child);
  });
  _lastActionBarLayoutSignature = Array.from(bar.children).map(function(child){
    return [child.id || '', child.tagName || '', child.className || '', (child.textContent || '').trim()].join(':');
  }).join('|');
}

function setHint(msg) {
  if(typeof cleanupActionBar === 'function') cleanupActionBar();
  const el = document.getElementById('act-hint');
  if(!el) return;
  el.textContent = msg;
  el.title = msg || '';
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
//  DISCARD HELPER (handles French Fusiliers return)
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
function showSantiagoDiscardBanner(card) {
  if(card && card.name) toast('Santiago discarded ' + card.name + '.', 4500);
}

function showBoleslawActivatedEffectBanner(effectCard) {
  if(typeof document === 'undefined' || !effectCard) return function(){};
  document.getElementById('boleslaw-activated-effect-banner')?.remove();
  const banner = document.createElement('div');
  banner.id = 'boleslaw-activated-effect-banner';
  banner.setAttribute('role', 'status');
  const heading = document.createElement('strong');
  heading.textContent = 'BOLESLAW ACTIVATED ' + String(effectCard.ability || 'When Set');
  const detail = document.createElement('span');
  detail.textContent = 'From ' + String(effectCard.name || 'Unknown card');
  banner.append(heading, detail);
  document.body.appendChild(banner);
  return function dismissBoleslawActivatedEffectBanner(){ banner.remove(); };
}

const blazingInfernoImage = typeof Image === 'function' ? new Image() : null;
if(blazingInfernoImage) blazingInfernoImage.src = 'assets/blazing-inferno-frame-small.png';

function showBlazingInfernoDiscard(cardName, sourceIid, victimIndex) {
  window.playBlazingInfernoSfx?.();
  if(cardName){
    const banner = document.createElement('div');
    banner.className = 'blazing-inferno-banner';
    banner.setAttribute('role', 'status');
    const perspective = typeof getPerspectivePlayerIndex === 'function' ? getPerspectivePlayerIndex() : -1;
    const pile = perspective === Number(victimIndex) ? 'your deck' : 'the opponent’s deck';
    banner.textContent = 'BLAZING INFERNO · ' + String(cardName) + ' discarded from ' + pile;
    document.body.appendChild(banner);
    setTimeout(()=>banner.remove(), 3900);
  }
  const source = G?.board?.flat(2).find(card=>card && String(card.iid) === String(sourceIid));
  if(!source) return;
  for(let z=0;z<G.board.length;z++) for(let r=0;r<G.board[z].length;r++) for(let c=0;c<G.board[z][r].length;c++){
    if(G.board[z][r][c] !== source) continue;
    const rect = window.FateMatchRendererAdapter?.getSquareViewportRect?.(z,r,c)
      || (document.querySelector(`#board .cell[data-z="${z}"][data-r="${r}"][data-c="${c}"] .bc`)
        || document.querySelector(`#board .cell[data-z="${z}"][data-r="${r}"][data-c="${c}"]`))?.getBoundingClientRect();
    if(!rect) return;
    const fire = document.createElement('div');
    fire.className = 'blazing-inferno-fire';
    const pad = Math.max(12, rect.width * .26);
    const width = rect.width + pad * 2, height = rect.height + pad * 2;
    fire.style.cssText = `left:${rect.left-pad}px;top:${rect.top-pad}px;width:${width}px;height:${height}px`;
    const border = document.createElement('div');
    border.className = 'blazing-inferno-card-glow';
    border.style.cssText = `left:${pad}px;top:${pad}px;width:${rect.width}px;height:${rect.height}px`;
    fire.appendChild(border);
    const image = document.createElement('img');
    image.className = 'blazing-inferno-layer';
    image.src = 'assets/blazing-inferno-frame-small.png';
    image.alt = '';
    fire.appendChild(image);
    const flicker = document.createElement('img');
    flicker.className = 'blazing-inferno-layer blazing-inferno-flicker';
    flicker.src = image.src;
    flicker.alt = '';
    fire.appendChild(flicker);
    for(let i=0;i<10;i++){
      const ember=document.createElement('i');
      ember.style.setProperty('--x', ((i*37)%95)+'%');
      ember.style.setProperty('--y', (25+(i*29)%70)+'%');
      ember.style.setProperty('--delay', (i*.073)+'s');
      fire.appendChild(ember);
    }
    document.body.appendChild(fire);
    setTimeout(()=>fire.remove(),2300);
    return;
  }
}
window.showBlazingInfernoDiscard = showBlazingInfernoDiscard;

function discardBoardCard(card, z, r, c, options = {}) {
  if(window.isFourPlayerAIProtected?.(card)) return;
  if(G._aiAbort) return;
  if(!card) return;
  if(typeof isZoeFieldLeaveLockedAt==='function'&&isZoeFieldLeaveLockedAt(card,z,r,c)){toast(card.name+' cannot leave Zoe\'s locked square');return;}
  if(typeof isWojciechPierogiCounter === 'function' && isWojciechPierogiCounter(card)){toast(card.name+' cannot be discarded');return;}
  // ALPINE Infantry cannot be discarded
  if(card.id==='76'){toast(card.name+' cannot be discarded');return;}
  if(!options.berkeleyCostPaid && discardBerkeleyHomelessWithHandCost(card, z, r, c, options)) return;
  const revealDiscard = options.revealDiscard === true;
  if(revealDiscard) {
    card.faceDown = false;
    showSantiagoDiscardBanner(card);
  }
  // Try to play discard animation on the DOM element before removing
  const suppressDiscardVfx = !!card._suppressDiscardVfx;
  if(!suppressDiscardVfx && window.FateV2CardMotionFx && typeof window.FateV2CardMotionFx.flyBoardCard === 'function'){
    window.FateV2CardMotionFx.flyBoardCard(card, z, r, c, 'discard');
  }
  const rendererV2OwnsBoard = rendererV2OwnsBoardScene();
  if(!suppressDiscardVfx && !rendererV2OwnsBoard){
    const cellEl = document.querySelector(`#board .cell[data-z="${z}"][data-r="${r}"][data-c="${c}"] .bc`);
    if(cellEl){
      if(revealDiscard) {
        const art = cellEl.querySelector('.bc-art img');
        if(art) art.src = card.img || card.id + '.png';
      }
      // Fly toward the opponent's discard pile (roughly offscreen for now)
      const isMine = isPerspectivePlayer(card.owner);
      cellEl.style.setProperty('--dx', (isMine?'-200px':'200px'));
      cellEl.style.setProperty('--dy', '250px');
      cellEl.classList.add('discarding');
    }
  }
  G.board[z][r][c] = null;
  if(typeof resolveVigilantesMarkedCardDeparture === 'function') resolveVigilantesMarkedCardDeparture(card, {force:true, reason:'discardBoardCard'});
  if(suppressDiscardVfx) delete card._suppressDiscardVfx;
  playDiscardSfx();
  // Berkeley CS Major (50): zone lock (set/consolidate block) persists for its duration,
  // but effect activation suppression stops when Berkeley leaves the field.
  if(card.id==='50' && typeof G._artilleryLockTurnsLeft==='number' && G._artilleryLockTurnsLeft>0){
    G._artilleryEffectBlockLifted = true;
    toast('Berkeley CS Major left the field — effect suppression lifted, but zone lock remains.');
  }
  // Lydia (56): when removed from the field, unsuppress all cards she suppressed
  if(card.id==='56'){
    let unsuppressCount = 0;
    if(typeof forEachBoardCard === 'function') forEachBoardCard(function(bc){
      if(bc && bc._lydiaSuppressed){
        bc._lydiaSuppressed = false;
        unsuppressCount++;
      }
    });
    if(unsuppressCount > 0){
      toast('Lydia left the field — '+unsuppressCount+' Supporter aura(s) restored');
    }
  }
  // Mr. Secules (67): one-use reaction state lives on the card instance.
  fatePushDiscard(Number.isInteger(Number(card.owner)) ? Number(card.owner) : G.currentPlayer, card, {sound:false, animate:false});
  if(typeof window.refreshLegacyMoralePressure === 'function') {
    window.refreshLegacyMoralePressure({announce:true});
  }
}

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
//  HOVER PREVIEW (for picker/search cards)
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
let _hoverPreviewEl = null;
let _hoverPreviewSize = null;
let _hoverPreviewRaf = null;
let _hoverPreviewPoint = null;
let _hoverPreviewAnchorRect = null;
function showHoverPreview(card, e) {
  removeHoverPreview();
  try {
    const game = document.getElementById('s-game');
    const v2Owns = typeof rendererV2OwnsBoardScene === 'function' && rendererV2OwnsBoardScene();
    if(game && game.classList && game.classList.contains('active') && v2Owns) return;
  } catch(_e) {}
  const el = document.createElement('div');
  el.className = 'card-hover-preview';
  el.innerHTML = `
    <div class="chp-art">${card.img?`<img src="${card.img}" alt="${card.name}">`:`<span style="font-size:2.5rem;opacity:.3">${getAffIcon(card.aff)}</span>`}</div>
    <div class="chp-info">
      <div class="chp-name">${card.name}</div>
      <div class="chp-ability">${card.ability}</div>
      <div class="chp-pills" data-card-affiliation="${escapeHtml(card.aff || 'neutral')}">
        <span class="chp-pill">${card.type}${card.cost>0?` (${card.xCost?'X':card.cost})`:''}</span>
        <span class="chp-pill" style="border-color:var(--fate);color:var(--fate);">⭐ ${typeof getPrintedFateLabel === 'function' ? getPrintedFateLabel(card) : (card.xFate ? 'X' : card.fate)}</span>
        <span class="chp-pill affiliation">${AFF_LABEL[card.aff]||card.aff}</span>
        <span class="chp-pill rarity">${getCardRarityLabel(card.rarity)}</span>
      </div>
      <div class="chp-eff">${card.effect}</div>
    </div>`;
  document.body.appendChild(el);
  _hoverPreviewEl = el;
  _hoverPreviewSize = null;
  positionHoverPreview(e);
}
function positionHoverPreview(e) {
  if(!_hoverPreviewEl) return;
  _hoverPreviewPoint = { x:e.clientX, y:e.clientY };
  const anchorEl = e && e.target && e.target.closest ? e.target.closest('.bc,.opp-card-back,.deck-slot,.discard-slot,.preset-browse-tile') : null;
  const currentEl = e && e.currentTarget && e.currentTarget.getBoundingClientRect ? e.currentTarget : null;
  const rectEl = anchorEl || currentEl;
  _hoverPreviewAnchorRect = rectEl && rectEl.getBoundingClientRect ? rectEl.getBoundingClientRect() : null;
  if(_hoverPreviewRaf) return;
  _hoverPreviewRaf = requestAnimationFrame(()=>{
    _hoverPreviewRaf = null;
    if(!_hoverPreviewEl || !_hoverPreviewPoint) return;
    if(!_hoverPreviewSize){
      const rect = _hoverPreviewEl.getBoundingClientRect();
      _hoverPreviewSize = { w:rect.width || 280, h:rect.height || 360 };
    }
    const p = _hoverPreviewPoint;
    const w = _hoverPreviewSize.w, h = _hoverPreviewSize.h;
    const anchor = _hoverPreviewAnchorRect;
    let x = anchor ? anchor.left - w - 34 : p.x - w - 96, y = p.y - 20;
    if(x < 10) x = p.x + 16;
    if(x + w > window.innerWidth - 10) x = window.innerWidth - w - 10;
    if(y + h > window.innerHeight - 10) y = window.innerHeight - h - 10;
    if(y < 10) y = 10;
    _hoverPreviewEl.style.transform = `translate3d(${Math.round(x)}px,${Math.round(y)}px,0)`;
  });
}
function removeHoverPreview() {
  if(_hoverPreviewRaf) { cancelAnimationFrame(_hoverPreviewRaf); _hoverPreviewRaf = null; }
  if(_hoverPreviewEl) { _hoverPreviewEl.remove(); _hoverPreviewEl = null; }
  _hoverPreviewSize = null;
  _hoverPreviewPoint = null;
  _hoverPreviewAnchorRect = null;
}

// ── CARD INFO OVERLAY (shows card detail on top of an open modal) ──
function showCardInfoOverlay(card) {
  if(!card) return;
  card = hydratePickerCardPresentation(card);
  if(typeof openInteractiveCardDetailFromPicker === 'function' && openInteractiveCardDetailFromPicker(card, null)) return;
  dismissCardInfoOverlay();
  var visual = getCardVisualData(card, typeof getPerspectivePlayerIndex === 'function' ? getPerspectivePlayerIndex() : 0);
  var useCanvasArt = !!(visual.img && typeof window.renderCanvasImage === 'function' && window.HTMLCanvasElement);
  var cardArt = visual.img
    ? (useCanvasArt ? '<canvas class="cd-img-canvas" aria-hidden="true"></canvas>' : '<img src="'+visual.img+'" alt="'+escapeHtml(visual.name)+'" decoding="async" loading="eager" fetchpriority="high">')
    : '<span class="cd-fallback">'+getAffIcon(visual.aff)+'</span>';
  var voiceButton = (!visual.isHidden && visual.type !== 'Supporter')
    ? '<button type="button" class="card-voice-btn" aria-label="Play next card voice" onclick="event.stopPropagation(); if(typeof playCardInformationAudio===\'function\') playCardInformationAudio(\''+escapeHtml(card.id)+'\',this);">&#9835;</button>'
    : '';
  var loreButton = (!visual.isHidden && typeof window.hasCardLorePage === 'function' && window.hasCardLorePage(card))
    ? '<button type="button" class="btn sm cio-lore">Lore</button>'
    : '';
  var copiedPassiveName = (String(card.id || '') === '37') ? (card._copiedPassiveName || card.copiedPassiveName || '') : '';
  var copiedPassiveEffect = (String(card.id || '') === '37') ? (card._copiedPassiveEffect || card.copiedPassiveEffect || '') : '';
  var copiedPassiveBanner = visual.isHidden ? '' : buildFrenchFusiliersCopyBannerHTML(copiedPassiveName, copiedPassiveEffect, visual) + buildWhisperTokenCopyBannerHTML(card) + buildTaylorCopyBannerHTML(card, visual);
  var trackerHtml = visual.isHidden ? '<div class="cd-live-tracker">?</div>' : buildCardDetailTrackerHTML(card, typeof getPerspectivePlayerIndex === 'function' ? getPerspectivePlayerIndex() : 0, false);
  var lowMoraleExpiryBanner = visual.isHidden ? '' : buildLowMoraleSupporterWarningHTML(card);
  var moscowTenureBanner = visual.isHidden ? '' : buildMoscowSupporterTenureHTML(card);
  var overlay = document.createElement('div');
  overlay.className = 'card-info-overlay';
  overlay.innerHTML =
    '<div class="card-info-overlay-backdrop"></div>'+
    '<div class="cio-modal">'+
      refinedCardInfoHTML(card, visual, {
        cardArt, voiceButton, badges: moscowTenureBanner + lowMoraleExpiryBanner,
        details: trackerHtml + copiedPassiveBanner
      }) +
      '<div class="cio-acts">'+loreButton+'<button type="button" class="btn sm cio-close">Close</button></div>'+
    '</div>';
  overlay.querySelector('.card-info-overlay-backdrop').onclick = dismissCardInfoOverlay;
  overlay.querySelectorAll('.cio-close').forEach(function(btn){ btn.onclick = dismissCardInfoOverlay; });
  overlay.querySelectorAll('.cio-lore').forEach(function(btn){
    btn.onclick = function(ev){
      ev.preventDefault();
      ev.stopPropagation();
      if(typeof window.openCardLoreFromInfo === 'function') window.openCardLoreFromInfo(card);
    };
  });
  overlay.querySelector('.cio-modal').onclick = function(ev){ ev.stopPropagation(); };
  document.body.appendChild(overlay);
  if(useCanvasArt) {
    var canvas = overlay.querySelector('.cd-img-canvas');
    if(canvas) requestAnimationFrame(function(){ window.renderCanvasImage(canvas, visual.img, {mode:'contain', parent:canvas.parentElement, background:'#080910'}); });
  }
  requestAnimationFrame(function(){ overlay.classList.add('on'); });
}
function dismissCardInfoOverlay() {
  var el = document.querySelector('.card-info-overlay');
  if(el) el.remove();
}
window.dismissCardInfoOverlay = dismissCardInfoOverlay;

// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
//  EFFECT ACTIVATION FLASH
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
function showFinalZoneReveal(zResults, opts) {
  opts = opts || {};
  const zones = Array.isArray(zResults) ? zResults : [];
  const revealStepMs = 900;
  const renderV2Reveal = typeof rendererV2OwnsBoardScene === 'function' && rendererV2OwnsBoardScene();
  if(G && Array.isArray(G._finalZoneRevealTimers)){
    G._finalZoneRevealTimers.forEach(function(timer){ clearTimeout(timer); });
  }
  if(G) {
    G._finalZoneRevealTimers = [];
    G._finalZoneCanvasFlash = null;
  }
  if(!renderV2Reveal) {
    document.querySelectorAll('#board .zone.final-zone-board-flash').forEach(function(el){
      el.classList.remove('final-zone-board-flash','final-zone-board-p1','final-zone-board-p2','final-zone-board-tie');
      el.style.removeProperty('--final-zone-delay');
      el.removeAttribute('data-final-zone-label');
      el.removeAttribute('data-final-zone-score');
    });
  }
  zones.forEach(function(zr, i){
    const z = Number(zr.z);
    const ctrl = Number.isInteger(zr.ctrl) ? zr.ctrl : -1;
    const zoneEl = renderV2Reveal ? null : document.querySelector('#board .zone[data-zone="'+z+'"]');
    const label = ctrl === 0 ? (G.players?.[0]?.name || 'Player 1') : ctrl === 1 ? (G.players?.[1]?.name || 'Player 2') : 'Tied';
    if(zoneEl) {
      zoneEl.style.setProperty('--final-zone-delay', '0ms');
      zoneEl.dataset.finalZoneLabel = ctrl >= 0 ? (label + ' controls') : 'Zone tied';
      zoneEl.dataset.finalZoneScore = String(zr.s0 || 0) + ' - ' + String(zr.s1 || 0);
    }
    const addTimer = setTimeout(function(){
      if(zoneEl) {
        zoneEl.classList.remove('final-zone-board-flash','final-zone-board-p1','final-zone-board-p2','final-zone-board-tie');
        void zoneEl.offsetWidth;
        zoneEl.classList.add('final-zone-board-flash', ctrl === 0 ? 'final-zone-board-p1' : ctrl === 1 ? 'final-zone-board-p2' : 'final-zone-board-tie');
      }
      if(G) {
        G._finalZoneCanvasFlash = {
          z:z,
          ctrl:ctrl,
          s0:zr.s0 || 0,
          s1:zr.s1 || 0,
          start:(typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now()),
          duration:1260
        };
      }
      if(window.FateMatchRendererAdapter && typeof window.FateMatchRendererAdapter.scheduleRender === 'function') {
        window.FateMatchRendererAdapter.scheduleRender('final-zone-flash');
      }
      if(typeof playSfx === 'function') playSfx('hover');
    }, i * revealStepMs);
    const removeTimer = setTimeout(function(){
      if(zoneEl) zoneEl.classList.remove('final-zone-board-flash','final-zone-board-p1','final-zone-board-p2','final-zone-board-tie');
      if(G && G._finalZoneCanvasFlash && Number(G._finalZoneCanvasFlash.z) === z) G._finalZoneCanvasFlash = null;
      if(window.FateMatchRendererAdapter && typeof window.FateMatchRendererAdapter.scheduleRender === 'function') {
        window.FateMatchRendererAdapter.scheduleRender('final-zone-flash');
      }
    }, i * revealStepMs + 1260);
    if(G && Array.isArray(G._finalZoneRevealTimers)) G._finalZoneRevealTimers.push(addTimer, removeTimer);
  });
  const doneTimer = setTimeout(function(){
    if(!renderV2Reveal) {
      document.querySelectorAll('#board .zone.final-zone-board-flash').forEach(function(el){
        el.classList.remove('final-zone-board-flash','final-zone-board-p1','final-zone-board-p2','final-zone-board-tie');
        el.style.removeProperty('--final-zone-delay');
        el.removeAttribute('data-final-zone-label');
        el.removeAttribute('data-final-zone-score');
      });
    }
    if(G) {
      G._finalZoneRevealTimers = [];
      G._finalZoneCanvasFlash = null;
    }
    if(typeof opts.onComplete === 'function') opts.onComplete();
  }, Math.max(2200, zones.length * revealStepMs + 900));
  if(G && Array.isArray(G._finalZoneRevealTimers)) G._finalZoneRevealTimers.push(doneTimer);
}

function showBlockedAnimation(msg) {
  if(G._aiAbort) return;
  playSfx('zoneBlock');
  const text = String(msg || 'BLOCKED').replace(/^\s*!\s*/, '').replace(/\s*!+\s*$/, '');
  try {
    const perf = window.__fatePerf = window.__fatePerf || {};
    perf.lastBlockedAnimation = {at:Math.round(performance.now ? performance.now() : Date.now()), text};
  } catch(e) {}
  if(rendererV2OwnsBoardScene()){
    if(typeof toast === 'function') toast(text + '!', 2000);
    return;
  }
  const flash = document.createElement('div');
  flash.className = 'effect-blocked-flash';
  flash.innerHTML = `<div class="ebf-inner">${escapeHtml(text)}!</div>`;
  document.body.appendChild(flash);
  setTimeout(()=>flash.remove(), 1550);
}

function showEffectNegatedBanner(msg) {
  if(G._aiAbort) return;
  const text = String(msg || 'EFFECT NEGATED').replace(/^\s*!\s*/, '').replace(/\s*!+\s*$/, '') || 'EFFECT NEGATED';
  try {
    const existing = document.querySelector('.effect-blocked-flash.effect-negated-banner');
    if(existing) return;
  } catch(e) {}
  try {
    const perf = window.__fatePerf = window.__fatePerf || {};
    perf.lastEffectNegatedBanner = {at:Math.round(performance.now ? performance.now() : Date.now()), text};
  } catch(e) {}
  const flash = document.createElement('div');
  flash.className = 'effect-blocked-flash effect-negated-banner';
  flash.innerHTML = `<div class="ebf-inner">${escapeHtml(text)}!</div>`;
  document.body.appendChild(flash);
  setTimeout(()=>flash.remove(), 1550);
}


function showEffectFlash(card) {
  return;
}

// Consolidation visual — golden energy swirl on the target cell
function showConsolidateVisual(z,r,c) {
  if(G._aiAbort) return;
  if(rendererV2OwnsBoardScene()){
    return;
  }
  const cellEl = document.querySelector(`#board .cell[data-z="${z}"][data-r="${r}"][data-c="${c}"]`);
  if(!cellEl) return;
  const fx = document.createElement('div');
  fx.style.cssText='position:absolute;inset:-4px;z-index:20;pointer-events:none;border-radius:6px;'+
    'background:radial-gradient(circle,rgba(201,168,76,.45),rgba(201,168,76,0) 70%);'+
    'animation:consolidate-burst .9s ease-out forwards;';
  cellEl.appendChild(fx);
  setTimeout(()=>fx.remove(),950);
}


function showMariaDiscardBadge(targetCard, count, z, r, c) {
  if(typeof document === 'undefined') return;
  const safeCount = Math.max(0, Number(count) || 0);
  const cardName = targetCard && targetCard.name ? targetCard.name : 'card';
  if(rendererV2OwnsBoardScene()){
    if(window.FateV2CardMotionFx && typeof window.FateV2CardMotionFx.boardNotice === 'function'){
      window.FateV2CardMotionFx.boardNotice(targetCard, z, r, c, 'x' + safeCount + ' discarded', {color:'#ffe89a'});
    }
    if(typeof playDiscardSfx === 'function') playDiscardSfx();
    return;
  }
  let host = null;
  const cellEl = (z != null && r != null && c != null)
    ? document.querySelector('#board .cell[data-z="'+z+'"][data-r="'+r+'"][data-c="'+c+'"]')
    : null;
  const badge = document.createElement('div');
  badge.className = 'maria-discard-badge';
  badge.innerHTML = '<div class="mdb-count">×'+safeCount+'</div><div class="mdb-label">'+escapeHtml(cardName)+' discarded</div>';
  if(cellEl){
    const rect = cellEl.getBoundingClientRect();
    badge.style.left = (rect.left + rect.width / 2) + 'px';
    badge.style.top = Math.max(72, rect.top - 10) + 'px';
    badge.classList.add('anchored');
  } else {
    badge.style.left = '50%';
    badge.style.top = '26%';
  }
  document.body.appendChild(badge);
  if(typeof playDiscardSfx === 'function') playDiscardSfx();
  setTimeout(function(){ badge.classList.add('out'); }, 1650);
  setTimeout(function(){ if(badge.parentNode) badge.remove(); }, 2150);
}


const CINEMATIC_VOICELINES = Object.freeze({
  '134': 'May fortune decide your fate',
  '137': 'Your time is at an end!',
  '138': 'Though we are small in stature, our bravery is beyond doubt!',
  '131': 'Unlimited Pooooower!',
  '132': 'The fucking bass is fucking raw',
  '128': 'I have no mouth but I must scream',
  '127': 'Systems. Online. Weapons. Opertional. Victory. Imminent',
  '126': 'Fire and Lightning, Cipher Storm!',
  '121': 'Let the raging flames consume you!',
  '122': 'Spirits and specters, rise from your graves and serve your master once more...',
  '123': 'Do you think that one day, I will meet a human who not fear the sight of me?',
  '124': 'So ughh is anyone going to explain how a horse managed to be born from an egg shell?',
  '125': 'What\'s the difference between a "criminal" and a true criminal? A true criminal knows to always pay his taxes.',
  '136': "Let's head over to the schoolyard and become flower masters!",
  '130': 'Sundering Flame, Tidal Surge!',
  '110': 'At the wharf, the fish we catch come and go. But rumors...they linger.',
  '108': 'Papa! Papa! Look in the clouds! I can see a firey dragon, an apple and a big boat!',
  "101": "Sometimes, happiness is as simple as a fresh bowl of diced pineapples",
  "103": "Unravel their delusions with the point of our bayonets",
  "102": "Rarely is justice dealt by an unforced hand",
  "104": "Remember who you fight for!",
  "107": "The path forward is winding and treacherous - but it is the only one that leads to liberation.",
  "109": "Only those who are willing to put their cards down...are the ones who stand to gain anything.",
  "106": "These peasants call for revolution...without understanding that they must pay for it with their lives.",
  "105": "Together, brothers and sisters, we advance toward Havano!",
  "1": "Duty to one's country first",
  "2": "To the ends of the world",
  "3": "This reminds me of that one time we played the card game",
  "03": "This reminds me of that one time we played the card game",
  "4": "You\u2019re very concerning",
  "6": "In Caribbea, the sun never sets",
  "7": "Hey look over there, your divisions are encircled",
  "8": "I got fired from my job over Chinese lesbians",
  "10": "Eternity draws ever closer to nothingness",
  "11": "Agree to these terms, or you might find an exploding pineapple on your doorstep one day",
  "12": "A robbery in the night...we must rescue the birds",
  "13": "The commonwealth will unite against this threat",
  "14": "you look exactly like the last 97 men I decapitated!",
  "15": "The sword of King Stephen I will fall upon you!",
  "17": "I may have accidentally given sentience to this chocolate chip cookie from Croads…",
  "19": "Czechoslovakia, a lovers quarrel in a nation",
  "21": "All that is solid melts into air, all that is holy is profaned",
  "22": "Yeah, science is pretty dang cool",
  "23": "Riiiight",
  "27": "I wonder what happened in the old age...",
  "29": "Liberty, equality, and the pursuit of happiness",
  "30": "Cowards sink",
  "34": "I have a legacy, a country, to protect",
  "35": "The armies of Greece welcome you with open arms!",
  "36": "France will not fall this day",
  "38": "Hahahahahahahaaaaaa",
  "39": "Show no mercy to the tyrants!",
  "41": "I'm lagging, I'm lagging bro!",
  "43": "Anyone wanna fill me in on who this Hitler guy was",
  "45": "There is no more frontier, nowhere I can run",
  "46": "Which is more evil, the banker, or the money?",
  "48": "Before me, reality bows, and darkness flees",
  "51": "Everything I do is to protect the one I love",
  "55": "Ahaha...every swing of my blade leaves a chasm in the cosmic fabric",
  "56": "Your godlike powers, versus my rusty sword and undeeeniable face card",
  "57": "We have things in these mountains you'd never dream of",
  "40": "I know it sucks watching me dismemeber, decapitate, and disembowel your mother like that, but for Christ's sake, she was a zombie!",
  "61": "There's no point trying to run. I'll just put a bullet through your skull.",
  "66": "Look at Curry man, so inspirational",
  "67": "You just said nothing",
  "77": "My heart no longer sings...I've walked a thousand lives of men",
  "81": "Eat some pierogi, and you'll never feel sad again.",
  "82": "Meet my friend, the snowman.",
  "83": "We stand alone against the imperialism of the European Union",
  "84": "What a pretty flower!",
  "85": "The night, the dark...its so cold",
  "86": "You really underestimate my willingness to overestimate!",
  "87": "Ready to be serenaded?",
  "88": "The next time Zsofia even thinks about touching my waffles, im stabbing her!",
  "89": "Daaaad! Rozsi is annoying me again!",
  "90": "Fishing - it is what all men secretly desire!",
  "99": "He's the one that started it first!\nWell Zsofia shouldn't have been putting her feet on my sword!",
  "100": "Step aside! The Winter queen, Felicyta Janowicz, has arrived",
  "bh01": "Infinity beckons, but I already see all ends",
  "bh02": "Fake AF bro",
  "bh03": "Everyone will die one day. Well, except for me.",
  "bh04": "The seas are mine to command.",
  "bh05": "They say I play hard to get...but that just means I do my job well",
  "bh06": "We must stay light on our feet, so that we are ready for anything",
  "bh07": "By enforcing a Lyapunov function candidate with a negative semi-definite derivative, we guarantee asymptotic stability across the entire domain of attraction.",
  "bh08": "Do you think I can blackmail the principal by leaving my bra inside his office?",
  "bh09": "Its a cruel world,",
  "bh10": "No, I'm not driving you to the gay strip club again",
  "bh11": "Let's reframe the issue in terms of state level mechanisms",
  "bh12": "Why worry of worldly affairs? Stop and smell the roses.",
  "bh13": "If you ever have to stop and pause, and think to yourself, am i being too greedy? then that means you aren't greedy enough!!!",
  "bh14": "We must take a stand, as representatives of the international community!",
  "bh15": "Soldiers, The only red i want to see in Beijing, is the blood of a dead commie!",
  "bh16": "Singing steel, dancing moonlight, Striking blade of the falling star",
  "bh17": "I fight...not for glory, coin, or women, but for the Siggy's I lost...",
  "bh18": "I...I never loved cynthia",
  "bh19": "Eating your own shit is High T, it has zinc and magnesium .",
  "bh20": "All of Costa Rica shall submit to the glory of Avian-kind!",
  "bh21": "The Taklamakan is vast and unforgiving - just like my ex-wife",
  "bh22": "Do you see it? Serenity, painted in soaring streaks across the sky.",
  "bh25": "I will burn this planet down before I spend another minute among these foids"
  ,"whisper17": "Tomorrow, I’ll be the same old me."
});

function getCinematicVoiceline(card) {
  if(!card) return '';
  const rawId = card.id != null ? String(card.id).trim() : '';
  const imgId = card.img ? String(card.img).split('/').pop().replace(/\.[^.]+$/, '') : '';
  const candidates = [rawId, rawId.replace(/^0+/, ''), imgId, imgId.replace(/^0+/, '')]
    .map(function(v){ return String(v || '').trim(); })
    .filter(Boolean);
  for(const id of candidates){
    if(CINEMATIC_VOICELINES[id]) return CINEMATIC_VOICELINES[id];
    const digits = id.match(/\d+/);
    if(digits){
      const numericId = String(parseInt(digits[0], 10));
      if(CINEMATIC_VOICELINES[numericId]) return CINEMATIC_VOICELINES[numericId];
    }
  }
  // Every visible card cinematic should have readable dialogue. New cards can
  // ship safely before receiving a bespoke line by falling back to flavor text,
  // then to the ability name as a final non-empty subtitle.
  const flavor = String(card.flavor || '').trim().replace(/^['\"“]+|['\"”]+$/g, '').trim();
  return flavor || String(card.ability || card.name || '').trim();
}

function showCinematicSubtitle(cardOrLine, durationMs, rarity, fadeLeadMs, activation=false) {
  if(typeof cardOrLine !== 'string' && cardOrLine && (cardOrLine.faceDown || cardOrLine._suppressCinematicSubtitle || (typeof isAchillesAdaptiveToken === 'function' && isAchillesAdaptiveToken(cardOrLine)) || (typeof isFaceDownCard === 'function' && isFaceDownCard(cardOrLine)))) return null;
  const sourceLine = typeof cardOrLine === 'string' ? cardOrLine : getCinematicVoiceline(cardOrLine);
  if(window.FatePrivacyPolicy?.cinematicSubtitleDisabled?.(sourceLine)) return null;
  const subtitleLanguage = window.FateI18n?.getLanguage() || 'en';
  const japaneseSubtitle = subtitleLanguage !== 'en';
  const subtitleCatalog = subtitleLanguage === 'zh-CN' ? window.FateChineseSubtitles : window.FateJapaneseSubtitles;
  const line = japaneseSubtitle ? String(sourceLine || '').split(/\r?\n/).map(part => subtitleCatalog?.[part.trim()] || window.FateI18n.t(part)).join('\n') : sourceLine;
  const cinematicCardId = typeof cardOrLine === 'string' ? '' : String(cardOrLine && cardOrLine.id || '');
  if(!line) return null;
  // A picker may already own the modal layer while its activation cinematic is
  // playing. Suppress stray subtitles over ordinary modals, but never suppress
  // the subtitle belonging to an active cinematic.
  if(!activation && document.body && document.body.classList.contains('modal-open') && !document.body.classList.contains('cinematic-lock')) return null;
  document.querySelectorAll('.cinematic-subtitle-live').forEach(function(el){ el.remove(); });
  const el = document.createElement('div');
  el.className = 'cinematic-subtitle-live rarity-' + String(rarity || (cardOrLine && cardOrLine.rarity) || 'circle').toLowerCase();
  if(cinematicCardId) el.classList.add('cinematic-card-' + cinematicCardId.toLowerCase().replace(/[^a-z0-9_-]/g, ''));
  el.setAttribute('aria-live', 'polite');
  const hasManualLineBreak = /\r?\n/.test(line);
  el.textContent = japaneseSubtitle ? '「' + line + '」' : '“' + line + '”';
  el.lang = subtitleLanguage;
  el.setAttribute('translate', 'no');
  if(hasManualLineBreak) el.classList.add('multi-line', 'dialogue-linebreak');
  // Inline visibility is intentional: older patches hide cinematic text elements.
  el.style.cssText = 'display:block!important;visibility:visible!important;position:fixed!important;left:50%!important;bottom:27vh!important;transform:translateX(-50%)!important;z-index:2147483000!important;width:min(84vw,960px)!important;max-width:960px!important;text-align:center!important;pointer-events:none!important;opacity:1!important;font-size:clamp(1.2rem,2.15vw,1.75rem)!important;white-space:pre-line!important;';
  document.body.appendChild(el);
  try {
    const style = window.getComputedStyle ? window.getComputedStyle(el) : null;
    const lineHeight = style ? (parseFloat(style.lineHeight) || (parseFloat(style.fontSize) * 1.18)) : 0;
    const h = el.getBoundingClientRect ? el.getBoundingClientRect().height : 0;
    if(lineHeight > 0 && h > lineHeight * 1.45) {
      el.classList.add('multi-line');
      el.style.setProperty('bottom', 'calc(24vh - 25px)', 'important');
    }
  } catch(e) {}
  if(cinematicCardId === 'bh07') {
    el.style.setProperty('bottom', el.classList.contains('multi-line') ? 'calc(24vh - 30px)' : 'calc(27vh - 5px)', 'important');
  }
  const ttl = Math.max(800, Number(durationMs) || 2100);
  const fadeLead = Math.max(120, Number(fadeLeadMs) || 470);
  setTimeout(function(){ el.classList.add('fade-out'); }, Math.max(300, ttl - fadeLead));
  setTimeout(function(){ if(el.parentNode) el.remove(); }, ttl + 100);
  return el;
}

function _hexToRgb(hex) {
  hex = hex.replace('#','');
  if(hex.length===3) hex = hex[0]+hex[0]+hex[1]+hex[1]+hex[2]+hex[2];
  var n = parseInt(hex,16);
  return ((n>>16)&255)+','+((n>>8)&255)+','+(n&255);
}

function getConsolidationCinematicTiming(perfLite) {
  var timing;
  if(perfLite) {
    timing = {
      subtitleDelay:80,
      overlayFadeAt:2520,
      overlayRemoveAt:2920,
      safetyAt:3360,
      lockMs:3000,
      fadeMs:400
    };
  } else {
    timing = {
      subtitleDelay:140,
      overlayFadeAt:2740,
      overlayRemoveAt:3180,
      safetyAt:3620,
      lockMs:3260,
      fadeMs:440
    };
  }
  var replaySpeed = typeof G !== 'undefined' && G && G._warReplayMode
    ? Math.max(1, Number(window.FATE_WAR_REPLAY_SPEED) || 1)
    : 1;
  if(replaySpeed <= 1) return timing;
  Object.keys(timing).forEach(function(key){ timing[key] = Math.max(key === 'subtitleDelay' ? 20 : 90, Math.round(timing[key] / replaySpeed)); });
  return timing;
}

function isConsolidationCinematicPerfLite() {
  var enhancedFx = typeof isEnhancedVisualFxEnabled === 'function' && isEnhancedVisualFxEnabled();
  return !!document.documentElement.classList.contains('fate-performance-plus-mode') && !enhancedFx;
}

// Temporary presentation experiment. Keep the placement signature independent of the card showcase.
window.FATE_SKIP_CONSOLIDATION_CINEMATICS = true;
let placementSignatureTimer;
function drainPlacementSignatures(){
  clearTimeout(placementSignatureTimer);
  if(!window.FATE_SKIP_CONSOLIDATION_CINEMATICS || !_consolidationCinematicQueue.length)return;
  placementSignatureTimer=setTimeout(()=>{
    if(!_effectActivationCinematicShowing && !document.querySelector('.cc-overlay-v2') &&
       !(typeof G!=='undefined' && G?._coordinatorSignatureUntil>Date.now())){
      const next=_consolidationCinematicQueue.shift();
      showConsolidationCinematic(next.card,next.opts);
    }
    drainPlacementSignatures();
  },60);
}
function playPlacementSignature(card,opts){
    // Coordinators never enter the generic activation cinematic, including
    // those with WHEN_SET rules (Rozsi, Makenna, Duncan and Louis).
    if(['04','17'].includes(String(card.id))){
      window.FateSignatureActivationFx?.playCoordinator(card,{sfx:opts.playSfx !== false});
    } else if(card.type === 'Improvisor' && String(card.id)!=='105') {
      // Use the same full activation cinematic frame as other character effects.
      // Its signature artwork still mounts inside that frame when available.
      playEffectActivationCinematic(card, opts.z, opts.r, opts.c, {source:'improvisor-placement',sfx:opts.playSfx!==false,broadcast:false});
    } else if(String(card.id)!=='105' && (card.type === 'Coordinator' || (card.type === 'Dauntless' && typeof hasAuthoritativeWhenSetEffect === 'function' && !hasAuthoritativeWhenSetEffect(card)))) {
      const signaturePlayed = card.type === 'Coordinator'
        ? window.FateSignatureActivationFx?.playCoordinator(card,{sfx:opts.playSfx !== false})
        : window.FateSignatureActivationFx?.playPlacement(card,{sfx:opts.playSfx !== false});
      if(!signaturePlayed) window.FateActivationBanner?.play(card, {sfx:opts.playSfx !== false});
    }
}
function isSupporterActivation(card){
  const type=card?.type || (typeof CARDS!=='undefined' && CARDS.find(def=>String(def.id)===String(card?.id))?.type);
  return String(type).toLowerCase()==='supporter';
}
function playActivationDialogue(card,options={}){
  if(!window.FATE_SKIP_CONSOLIDATION_CINEMATICS || !card || card.faceDown || card._suppressCinematicSubtitle ||
     window.isHiddenEffectForViewer?.(card) || document.hidden) return;
  if(options.playVoice!==false && typeof playCardSound==='function')playCardSound(card.id);
  if(isSupporterActivation(card))return;
  const el=showCinematicSubtitle(card,options.duration||(window.FateCutTiming?.ms||2000),card.rarity,220,true);
  if(el){
    el.classList.add('activation-dialogue');
    if(!document.querySelector('.fate-activation-center-vignette')){
      const shade=document.createElement('div');
      shade.className='activation-dialogue-shade';
      shade.setAttribute('aria-hidden','true');
      el.before(shade);
      setTimeout(()=>shade.remove(),(options.duration||window.FateCutTiming?.ms||2000)+120);
    }
    const styles={
      bottom:'max(32px, 7vh, env(safe-area-inset-bottom))',width:'fit-content',
      'max-width':'min(90vw, 1240px)','box-sizing':'border-box',
      'font-size':'clamp(24px, 2.65vw, 36px)','line-height':'1.22',
      'font-weight':'600',color:'#fff',background:'transparent',
      padding:'0',border:'none','text-wrap':'balance',
      'text-shadow':'0 1px 2px #000, 0 2px 5px #000, 0 0 10px #000, 0 0 18px #000e, 0 0 28px #000c','box-shadow':'none'
    };
    for(const [name,value] of Object.entries(styles)) el.style.setProperty(name,value,'important');
  }
}
window.playActivationDialogue=playActivationDialogue;
function getConsolidationCinematicTotalMs(options) {
  if(window.FATE_SKIP_CONSOLIDATION_CINEMATICS)return 0;
  var opts = options || {};
  var perfLite = Object.prototype.hasOwnProperty.call(opts, 'perfLite') ? !!opts.perfLite : isConsolidationCinematicPerfLite();
  return getConsolidationCinematicTiming(perfLite).lockMs;
}

if(typeof window !== 'undefined') {
  window.getConsolidationCinematicTotalMs = getConsolidationCinematicTotalMs;
}

let _consolidationCinematicQueue = [];
let _consolidationCinematicShowing = false;
var _scheduledCharacterSetCinematicCount = 0;
let _lastConsolidationCinematicEndedAt = 0;
const POST_CONSOLIDATION_FATE_FEEDBACK_DELAY_MS = 0;
const _characterSetCinematicKeys = new Set();
const _consolidationCinematicPendingKeys = new Set();
const _recentConsolidationCinematicAtByKey = new Map();

function getConsolidationCinematicDedupKey(card, opts) {
  const options = opts || {};
  const identity = String(card && (card.iid || [
    card.id || '',
    card.owner ?? '',
    options.z ?? '',
    options.r ?? '',
    options.c ?? ''
  ].join(':')) || '');
  return identity ? 'consolidation:' + identity : '';
}

function beginPostConsolidationFateFeedbackHold() {
  if(typeof G === 'undefined' || !G) return 0;
  const until = Date.now() + POST_CONSOLIDATION_FATE_FEEDBACK_DELAY_MS;
  G._postConsolidationFateFeedbackUntil = Math.max(
    Number(G._postConsolidationFateFeedbackUntil) || 0,
    until
  );
  return G._postConsolidationFateFeedbackUntil;
}

if(typeof window !== 'undefined') {
  window.POST_CONSOLIDATION_FATE_FEEDBACK_DELAY_MS = POST_CONSOLIDATION_FATE_FEEDBACK_DELAY_MS;
}

if(typeof window !== 'undefined' && !window.__fateLegacyConsolidationQueueCleanupInstalled) {
  const previousConsolidationQueueCleanup = window.clearConsolidationCinematicQueues;
  window.clearConsolidationCinematicQueues = function(){
    if(typeof previousConsolidationQueueCleanup === 'function') previousConsolidationQueueCleanup();
    clearTimeout(placementSignatureTimer);
    clearTimeout(_effectActivationCinematicDrainTimer);
    _effectActivationCinematicDrainTimer=0;
    _effectActivationCinematicShowing=false;
    _lastEffectActivationCinematicAt=_lastConsolidationCinematicEndedAt=0;
    _lastEffectActivationCinematicKey='';
    _recentEffectActivationCinematicKeys.clear();
    for(const entry of _effectActivationCinematicQueue.splice(0))entry.resolve(false);
    document.querySelectorAll('.cc-overlay-v2,.support-company-cinematic').forEach(el=>el.remove());
    document.body.classList.remove('cinematic-lock');
    _consolidationCinematicQueue.length = 0;
    _consolidationCinematicShowing = false;
    _scheduledCharacterSetCinematicCount = 0;
    _characterSetCinematicKeys.clear();
    _consolidationCinematicPendingKeys.clear();
    _recentConsolidationCinematicAtByKey.clear();
    if(typeof G !== 'undefined' && G) G._postConsolidationFateFeedbackUntil = 0;
  };
  window.__fateLegacyConsolidationQueueCleanupInstalled = true;
}
function showConsolidationCinematic(card, opts) {
  const presentationEpoch=window.FATE_MATCH_EPOCH;
  if(card&&Number(card.owner)!==Number(getPerspectivePlayerIndex())&&window.FateSaboteurClouds?.veilKey(G,getPerspectivePlayerIndex()))return false;
  if(typeof G !== 'undefined' && G && G._aiAbort && !document.getElementById('s-game')?.classList.contains('active')) return false;
  if(!card) return false;
  if(String(card.rarity || '').toLowerCase() === 'circle') return false;
  if(typeof shouldSuppressConsolidationCinematic === 'function' && shouldSuppressConsolidationCinematic(card)) return false;
  opts = opts || {};
  // Set/consolidation presentation may be delayed or queued behind another
  // animation. If the card left the field meanwhile, its old presentation is
  // stale and must not play during the removal that exposed the queue.
  if(opts.allowDetachedCard !== true
    && typeof G !== 'undefined' && G && Array.isArray(G.board)
    && typeof getBoardCardPosition === 'function' && !getBoardCardPosition(card)) return false;
  if(rendererV2OwnsBoardScene() && opts.allowRenderV2Cinematic !== true){
    try {
      if(window.FateActionPresentation && typeof window.FateActionPresentation.noteRendererEvent === 'function') {
        window.FateActionPresentation.noteRendererEvent('legacy-dom-motion-blocked', {
          source:'showConsolidationCinematic',
          iid:card && card.iid,
          card:card && card.name
        });
      }
    } catch(e) {}
    return false;
  }
  var cinematicDedupKey = String(opts._cinematicDedupKey || getConsolidationCinematicDedupKey(card, opts));
  var cinematicAlreadyAdmitted = opts._cinematicDedupAccepted === true;
  if(!cinematicAlreadyAdmitted && cinematicDedupKey) {
    var recentCinematicAt = Number(_recentConsolidationCinematicAtByKey.get(cinematicDedupKey)) || 0;
    if(_consolidationCinematicPendingKeys.has(cinematicDedupKey) || Date.now() - recentCinematicAt < 3600) {
      return true;
    }
    _consolidationCinematicPendingKeys.add(cinematicDedupKey);
  }
  var activeOverlay = document.querySelector('.cc-overlay-v2');
  if(activeOverlay || _consolidationCinematicShowing || (window.FATE_SKIP_CONSOLIDATION_CINEMATICS && typeof G!=='undefined' && G?._coordinatorSignatureUntil>Date.now())){
    _consolidationCinematicQueue.push({
      card: card,
      opts: Object.assign({}, opts, {
        _cinematicDedupAccepted:true,
        _cinematicDedupKey:cinematicDedupKey
      })
    });
    drainPlacementSignatures();
    return true;
  }
  if(window.FATE_SKIP_CONSOLIDATION_CINEMATICS){
    if(cinematicDedupKey){
      _consolidationCinematicPendingKeys.delete(cinematicDedupKey);
      _recentConsolidationCinematicAtByKey.set(cinematicDedupKey,Date.now());
    }
    playPlacementSignature(card,opts);
    scheduleEffectActivationCinematicDrain();
    return true;
  }
  _consolidationCinematicShowing = true;
  // Clear any earlier effect banner before the consolidation becomes visible.
  window.FateActivationBanner?.dismiss();
  var catalogCard = (typeof CARDS !== 'undefined' && Array.isArray(CARDS))
    ? CARDS.find(function(item){ return item && String(item.id || '') === String(card.id || ''); })
    : null;
  var rarity = String(card.rarity || (catalogCard && catalogCard.rarity) || 'circle').toLowerCase();
  var colorMap = { star:'#efca85', square:'#aa9bbd', triangle:'#9cb5a5', circle:'#f7f3e8' };
  var color = colorMap[rarity] || colorMap.circle;
  var cinematicImage = card.img || (catalogCard && catalogCard.img) || (card.id ? String(card.id) + '.png' : '');
  var imgSrc = cinematicImage ? (typeof getRuntimeCardImageSrc === 'function' ? getRuntimeCardImageSrc(cinematicImage, 'board') : cinematicImage) : '';
  var subtitle = card._suppressCinematicSubtitle ? '' : getCinematicVoiceline(card);

  // Sigil shape: each rarity gets a unique outline —
  //   circle: circle outline (border-radius 50%)
  //   star:   5-pointed star outline via SVG
  //   square: rounded-square outline (border-radius 30px)
  //   triangle: triangle outline via SVG
  var useStarSvg = (rarity==='star');
  var useTriangleSvg = (rarity==='triangle');
  var sigilRadius = (rarity==='circle') ? '50%' : '30px';
  var enhancedFx = typeof isEnhancedVisualFxEnabled === 'function' && isEnhancedVisualFxEnabled();
  var perfLite = isConsolidationCinematicPerfLite();
  var timing = getConsolidationCinematicTiming(perfLite);
  // Keep every cinematic at the established optimized-card footprint. When a
  // thumbnail is missing and the full 750x1050 PNG is used as a fallback, the
  // source image must not expand to the former 320x448 max-size path.
  var cardShowcaseWidth = 'min(24vw,260px)';
  var cardShowcaseHeight = 'min(43vh,364px)';
  var overlay = document.createElement('div');
  overlay.className = 'cc-overlay-v2' + (perfLite ? ' perf-lite' : '') + (enhancedFx ? ' fx-cinematic-v3 rarity-' + rarity : '');
  var rgbStr = _hexToRgb(color);
  overlay.setAttribute('style',
    'position:fixed;inset:0;z-index:13000;pointer-events:none;display:flex !important;' +
    'align-items:center;justify-content:center;opacity:0;visibility:visible !important;' +
    'transition:opacity '+(perfLite ? '.08s' : '.12s')+' ease-out;contain:layout style paint;' +
    'background:'+(perfLite ? 'rgba(0,0,0,.62)' : 'radial-gradient(circle at 50% 50%,rgba('+rgbStr+',.09),rgba(0,0,0,.7) 54%,rgba(0,0,0,.88))')+';'
  );

  var sigil = document.createElement('div');
  sigil.className = 'cc-sigil-v2 rarity-' + rarity;
  if(useStarSvg){
    // 5-pointed star outline centered
    sigil.innerHTML = '<svg viewBox="0 0 200 190" style="width:100%;height:100%;overflow:visible;filter:drop-shadow(0 0 10px rgba(255,230,70,.42));" xmlns="http://www.w3.org/2000/svg"><polygon points="100,5 123,68 190,68 135,110 155,175 100,138 45,175 65,110 10,68 77,68" fill="none" stroke="'+color+'" stroke-width="3" stroke-linejoin="round"/></svg>';
    sigil.setAttribute('style',
      'position:absolute;left:50%;top:50%;width:min(74vmin,720px);height:min(71vmin,690px);' +
      'transform:translate(-50%,-50%) scale(.3) rotate(-18deg);opacity:0;' +
      'transition:transform 1.55s cubic-bezier(.16,.86,.2,1),opacity 1.35s ease-out;pointer-events:none;will-change:transform,opacity;'
    );
  } else if(useTriangleSvg){
    // Triangle outline — square viewBox with centroid at exact center for proper alignment
    sigil.innerHTML = '<svg viewBox="0 0 200 200" style="width:100%;height:100%;overflow:visible;" xmlns="http://www.w3.org/2000/svg"><polygon points="100,0 187,150 13,150" fill="none" stroke="'+color+'" stroke-width="2" stroke-linejoin="round"/></svg>';
    sigil.setAttribute('style',
      'position:absolute;left:50%;top:50%;width:min(82vmin,780px);height:min(82vmin,780px);' +
      'transform:translate(-50%,-50%) scale(.3) rotate(-15deg);opacity:0;' +
      'transition:transform 1.55s cubic-bezier(.16,.86,.2,1),opacity 1.35s ease-out;pointer-events:none;will-change:transform,opacity;'
    );
  } else {
    var sigilSize = (rarity==='square') ? 'min(58vmin,540px)' : 'min(79vmin,760px)';
    sigil.setAttribute('style',
      'position:absolute;left:50%;top:50%;width:'+sigilSize+';height:'+sigilSize+';' +
      'transform:translate(-50%,-50%) scale(.3) rotate(-20deg);opacity:0;' +
      'border:'+(rarity==='square'?'6px':'3px')+' solid '+color+';border-radius:'+sigilRadius+';' +
      'transition:transform 1.55s cubic-bezier(.16,.86,.2,1),opacity 1.35s ease-out;pointer-events:none;will-change:transform,opacity;'
    );
  }
  overlay.appendChild(sigil);
  if(perfLite) sigil.style.display = 'none';

  var cardWrap = document.createElement('div');
  cardWrap.className = 'cc-card-wrap-v2' + (enhancedFx ? ' fx-cine-card-wrap' : '');
  cardWrap.classList.add('cc-card-id-' + String(card.id || '').replace(/[^a-z0-9_-]/gi, ''));
  cardWrap.setAttribute('style',
    'position:relative;z-index:2;width:'+cardShowcaseWidth+';height:'+cardShowcaseHeight+';' +
    'display:flex;align-items:center;justify-content:center;' +
    'transform:'+(perfLite ? 'translateY(18px) scale(.94)' : 'translateY(70px) scale(.45)')+';opacity:0;' +
    'transition:transform '+(perfLite ? '.28s ease-out' : '.72s cubic-bezier(.16,.88,.2,1)')+',opacity '+(perfLite ? '.14s' : '.28s')+' ease-out;will-change:transform,opacity;'
  );
  if(imgSrc){
    var imgEl = document.createElement('img');
    imgEl.src = imgSrc;
    imgEl.alt = card.name || (catalogCard && catalogCard.name) || 'Consolidated card';
    imgEl.setAttribute('style','max-width:100%!important;max-height:100%!important;object-fit:contain!important;display:block!important;visibility:visible!important;opacity:1!important;border-radius:10px;');
    imgEl.onerror = function(){
      if(cinematicImage && imgEl.src.indexOf(cinematicImage) === -1){
        imgEl.onerror = function(){ imgEl.style.display='none'; };
        imgEl.src = cinematicImage;
      } else { imgEl.style.display='none'; }
    };
    cardWrap.appendChild(imgEl);
  } else {
    var fb = document.createElement('div');
    fb.setAttribute('style','font-size:6rem;color:'+color+';');
    fb.textContent = typeof getAffIcon === 'function' ? getAffIcon(card.aff) : '*';
    cardWrap.appendChild(fb);
  }
  overlay.appendChild(cardWrap);
  var rarityFx = window.FateRarityConsolidationFx?.mount(overlay, card, {
    rarity:rarity, image:cardWrap.querySelector('img'), duration:timing.overlayRemoveAt, playSfx:opts.playSfx !== false && String(card.id || '') !== 'whisper17',
    tributeCount:Array.isArray(opts.tributes) ? opts.tributes.length : (opts.tributeCount ?? card._cinematicTributeCount ?? 0)
  });
  if(rarityFx){ sigil.style.display='none'; cardWrap.style.setProperty('display','none','important'); }
  document.body.appendChild(overlay);
  document.body.classList.add('cinematic-lock');

  // Mount the line as part of the overlay in the same task that mounts the
  // card. A delayed body-level subtitle could be removed by visibility/focus
  // recovery between these two steps, leaving the still-live card cinematic
  // with no dialogue. Use the line already admitted above so projection-only
  // card flags cannot change the decision during an asynchronous callback.
  if(subtitle && typeof showCinematicSubtitle === 'function') {
    var subtitleTtl = Math.max(800, timing.overlayRemoveAt + 120);
    var fadeLead = Math.max(120, subtitleTtl - timing.overlayFadeAt);
    var subEl = showCinematicSubtitle(subtitle, subtitleTtl, rarity, fadeLead);
    if(subEl && overlay.isConnected){
      subEl.classList.add('inside-consolidation-cinematic');
      if(card && card.id) subEl.classList.add('cinematic-card-' + String(card.id).toLowerCase().replace(/[^a-z0-9_-]/g, ''));
      if(String(card.id)==='136') subEl.style.setProperty('z-index','3','important');
      subEl.dataset.cinematicOwner = cinematicDedupKey || String(card && (card.iid || card.id) || 'consolidation');
      overlay.appendChild(subEl);
      subEl.style.setProperty('position', 'absolute', 'important');
      subEl.style.setProperty('left', '50%', 'important');
      var consolidationSubtitleBottom = perfLite ? '24vh' : '27vh';
      if(subEl.classList.contains('multi-line')) consolidationSubtitleBottom = 'calc(' + consolidationSubtitleBottom + ' - 25px)';
      if(String(card && card.id || '') === 'bh07') {
        consolidationSubtitleBottom = subEl.classList.contains('multi-line') ? 'calc(24vh - 30px)' : 'calc(27vh - 5px)';
      }
      if(rarityFx) {
        const stageHeight = Math.min(innerWidth * 760 / 1000, innerHeight);
        consolidationSubtitleBottom = Math.max(20, innerHeight / 2 - stageHeight * .33) + 'px';
      }
      subEl.style.setProperty('bottom', 'calc(' + consolidationSubtitleBottom + ' + 25px)', 'important');
      subEl.style.setProperty('font-size', 'clamp(1.44rem,2.58vw,2.1rem)', 'important');
      subEl.style.setProperty('transform', 'translateX(-50%)', 'important');
      subEl.style.setProperty('z-index', '6', 'important');
      // Measure at the final font size so longer dialogue grows down from
      // the two-line position instead of crowding the card art above it.
      var subtitleStyle = window.getComputedStyle(subEl);
      var subtitleLineHeight = parseFloat(subtitleStyle.lineHeight) || parseFloat(subtitleStyle.fontSize) * 1.18;
      var subtitleLines = Math.round(subEl.offsetHeight / subtitleLineHeight);
      if(subtitleLines > 2) {
        var subtitleDrop = (subtitleLines - 2) * subtitleLineHeight;
        subEl.style.setProperty('bottom', 'max(20px, calc(' + consolidationSubtitleBottom + ' + 25px - ' + subtitleDrop + 'px))', 'important');
      }
      if(String(card.id)==="136") subEl.style.setProperty("bottom","5%","important");
    }
  }

  // Trigger the entrance transitions — use both rAF and setTimeout for maximum reliability.
  // The rAF throttle bug (now removed) previously starved these callbacks and prevented
  // the cinematic from ever becoming visible. The setTimeout fallback ensures it always fires.
  var _entranceTriggered = false;
  function triggerEntrance(){
    if(_entranceTriggered) return;
    _entranceTriggered = true;
    overlay.style.setProperty('display', 'flex', 'important');
    overlay.style.setProperty('visibility', 'visible', 'important');
    overlay.style.setProperty('opacity', '1', 'important');
    if(rarityFx){ rarityFx.start(); return; }
    if(!perfLite){
      sigil.style.transform = 'translate(-50%,-50%) scale(' + (rarity === 'square' ? '1' : '1.15') + ') rotate(25deg)';
      sigil.style.opacity = rarity === 'star' ? '.48' : '.28';
    }
    cardWrap.style.setProperty('display', 'flex', 'important');
    cardWrap.style.setProperty('visibility', 'visible', 'important');
    cardWrap.style.setProperty('transform', 'translateY(0) scale(1)', 'important');
    cardWrap.style.setProperty('opacity', '1', 'important');
  }
  requestAnimationFrame(function(){ requestAnimationFrame(triggerEntrance); });
  setTimeout(triggerEntrance, 40); // Fallback: guaranteed to fire even if rAF is starved

  if(typeof G !== 'undefined' && G) G._cinematicUiLockUntil = Math.max(G._cinematicUiLockUntil || 0, Date.now() + timing.lockMs);

  if(opts.playVoice !== false && typeof playCardSound === 'function') playCardSound(card.id);
  if(!rarityFx && opts.playSfx !== false && String(card && card.id || '') !== 'whisper17' && typeof playSfx === 'function') {
    playSfx(typeof getCharacterSetSfxType === 'function' ? getCharacterSetSfxType(card) : 'characterSet');
  }

  // Fade-out: smooth transition so card + subtitle dissolve together
  setTimeout(function(){
    overlay.style.setProperty('transition', 'opacity '+(timing.fadeMs / 1000).toFixed(2)+'s ease-in-out', 'important');
    overlay.style.setProperty('opacity', '0', 'important');
  }, timing.overlayFadeAt);
  setTimeout(function(){
    if(rarityFx) rarityFx.dispose();
    overlay.remove();
    if(!document.querySelector('.cc-overlay-v2')) document.body.classList.remove('cinematic-lock');
    if(presentationEpoch!==window.FATE_MATCH_EPOCH)return;
    _consolidationCinematicShowing = false;
    _lastConsolidationCinematicEndedAt = Date.now();
    playPlacementSignature(card,opts);
    if(cinematicDedupKey) {
      _consolidationCinematicPendingKeys.delete(cinematicDedupKey);
      _recentConsolidationCinematicAtByKey.set(cinematicDedupKey, _lastConsolidationCinematicEndedAt);
    }
    beginPostConsolidationFateFeedbackHold();
    if(typeof scheduleBattleOfPellaThresholdCheck === 'function') scheduleBattleOfPellaThresholdCheck(60);
    scheduleEffectActivationCinematicDrain();
    var next = _consolidationCinematicQueue.shift();
    if(next) setTimeout(function(){ showConsolidationCinematic(next.card, next.opts); }, 45);
  }, timing.overlayRemoveAt);

  // Safety: force-cleanup if stuck
  setTimeout(function(){
    // A completed overlay can hand the queue to the next cinematic before this
    // timer fires; never let the old timer tear down the new overlay.
    if(_consolidationCinematicShowing && overlay.isConnected){
      _consolidationCinematicShowing = false;
      document.querySelectorAll('.cc-overlay-v2').forEach(function(el){ el.remove(); });
      document.body.classList.remove('cinematic-lock');
      _lastConsolidationCinematicEndedAt = Date.now();
      if(cinematicDedupKey) {
        _consolidationCinematicPendingKeys.delete(cinematicDedupKey);
        _recentConsolidationCinematicAtByKey.set(cinematicDedupKey, _lastConsolidationCinematicEndedAt);
      }
      beginPostConsolidationFateFeedbackHold();
      if(typeof scheduleBattleOfPellaThresholdCheck === 'function') scheduleBattleOfPellaThresholdCheck(60);
      scheduleEffectActivationCinematicDrain();
      var next = _consolidationCinematicQueue.shift();
      if(next) showConsolidationCinematic(next.card, next.opts);
    }
  }, timing.safetyAt);
  return true;
}
if(typeof window !== 'undefined') window.showConsolidationCinematic = showConsolidationCinematic;

function requestCharacterSetCinematic(card, opts) {
  if(!card || card.faceDown) return false;
  if(!opts?.reveal && (String(card.type || '') === 'Supporter' || String(card.rarity || '').toLowerCase() === 'circle')) return false;
  if(typeof shouldSuppressConsolidationCinematic === 'function' && shouldSuppressConsolidationCinematic(card)) return false;
  const options = opts || {};
  const identity = String(card.iid || [card.id || '', card.owner ?? '', options.z ?? '', options.r ?? '', options.c ?? ''].join(':'));
  const key = options.reveal ? 'character-reveal:' + identity + ':' + String(options.revealKey || '') : 'character-set:' + identity;
  if(_characterSetCinematicKeys.has(key)) return false;
  _characterSetCinematicKeys.add(key);
  const delayMs = Math.max(0, Number(options.delayMs) || 90);
  try {
    if(typeof G !== 'undefined' && G) {
      G._cinematicUiLockUntil = Math.max(G._cinematicUiLockUntil || 0, Date.now() + delayMs + getConsolidationCinematicTotalMs());
    }
  } catch(e) {}
  const requestEpoch=window.FATE_MATCH_EPOCH;
  _scheduledCharacterSetCinematicCount += 1;
  setTimeout(function(){
    if(requestEpoch!==window.FATE_MATCH_EPOCH)return;
    _scheduledCharacterSetCinematicCount = Math.max(0, _scheduledCharacterSetCinematicCount - 1);
    const shown = showConsolidationCinematic(card, {
      playVoice:options.playVoice !== false,
      playSfx:options.playSfx !== false,
      allowRenderV2Cinematic:true,
      z:options.z,
      r:options.r,
      c:options.c
    });
    if(shown === false) {
      _characterSetCinematicKeys.delete(key);
      scheduleEffectActivationCinematicDrain();
    }
  }, delayMs);
  return true;
}
if(typeof window !== 'undefined') window.requestCharacterSetCinematic = requestCharacterSetCinematic;

// Effect activation glow — subtle on-field pulse for manually/reactively activated characters.
function showEffectActivationGlow(z, r, c, card) {
  if(typeof document === 'undefined') return;
  if(rendererV2OwnsBoardScene()){
    if(window.FateMatchRendererAdapter && typeof window.FateMatchRendererAdapter.flashBoardCardActivation === 'function') {
      window.FateMatchRendererAdapter.flashBoardCardActivation(card, z, r, c, {duration:520});
    }
    if(window.FateV2CardMotionFx && typeof window.FateV2CardMotionFx.boardNotice === 'function'){
      window.FateV2CardMotionFx.boardNotice(card, z, r, c, 'ACTIVATE', {type:'SUPPORTER_ACTIVATE', color:'#ffd75a'});
    }
    return;
  }
  const cellEl = document.querySelector('#board .cell[data-z="'+z+'"][data-r="'+r+'"][data-c="'+c+'"]');
  if(!cellEl) return;
  const cardEl = cellEl.querySelector('.bc');
  if(!cardEl) return;
  const rarity = String((card && card.rarity) || '').toLowerCase() || 'circle';
  const aff = String((card && card.aff) || '').replace(/[^a-z0-9_-]/gi,'');
  cardEl.classList.remove('effect-activate-onfield','effect-activate-star','effect-activate-square','effect-activate-triangle','effect-activate-circle');
  void cardEl.offsetWidth;
  cardEl.classList.add('effect-activate-onfield','effect-activate-' + rarity);
  const pulse = document.createElement('div');
  pulse.className = 'effect-activation-aura rarity-' + rarity + (aff ? ' aff-' + aff : '');
  pulse.innerHTML = '<span class="eaa-ring"></span><span class="eaa-spark eaa-s1"></span><span class="eaa-spark eaa-s2"></span><span class="eaa-spark eaa-s3"></span>';
  cardEl.appendChild(pulse);
  const cleanup = function(){
    cardEl.classList.remove('effect-activate-onfield','effect-activate-star','effect-activate-square','effect-activate-triangle','effect-activate-circle');
    if(pulse.parentNode) pulse.remove();
  };
  setTimeout(cleanup, 780);
}

let _effectActivationCinematicShowing = false;
let _effectActivationCinematicQueue = [];
let _lastEffectActivationCinematicKey = '';
let _lastEffectActivationCinematicAt = 0;
let _effectActivationCinematicDrainTimer = 0;
const _recentEffectActivationCinematicKeys = new Map();
// The actual predecessor barrier is event-driven. This is only breathing room
// after the consolidation cinematic has fully ended, so it can stay brief
// without allowing activation to overlap placement or consolidation.
const EFFECT_ACTIVATION_AFTER_CONSOLIDATION_GAP_MS = 420;
const EFFECT_ACTIVATION_PRESENTATION_SETTLE_MS = 160;
const EFFECT_ACTIVATION_DUPLICATE_WINDOW_MS = 7000;
// One reversible control for the shared single-player/multiplayer cinematic.
// Set this back to 0 to restore the original duration and animation speeds.
const EFFECT_ACTIVATION_CINEMATIC_SPEEDUP_MS = 300;
const EFFECT_ACTIVATION_CINEMATIC_BASE_DURATION_MS = 2300;
const EFFECT_ACTIVATION_CINEMATIC_PERF_BASE_DURATION_MS = 1800;
const EFFECT_ACTIVATION_CINEMATIC_MIN_DURATION_MS = 1400;
const EFFECT_ACTIVATION_CINEMATIC_MAX_DURATION_MS = 2800;

function effectActivationCinematicDedupeKey(card, options) {
  const opts = options || {};
  if(opts.activationId) return 'activation:' + String(opts.activationId);
  const turn = typeof G !== 'undefined' && G ? Number(G.turn) || 0 : 0;
  const state = [
    card && card.usesLeft,
    card && card.effectUsedThisTurn === true ? 1 : 0,
    card && card.effectUsedInitial === true ? 1 : 0,
    card && card.whenSetActivated === true ? 1 : 0
  ].join(':');
  return [
    'card',
    turn,
    card && card.owner,
    card && (card.iid || card.id || card.name || 'card'),
    state
  ].join(':');
}

function pruneRecentEffectActivationCinematics(now) {
  _recentEffectActivationCinematicKeys.forEach(function(expiresAt, key){
    if(Number(expiresAt) <= now) _recentEffectActivationCinematicKeys.delete(key);
  });
}

function reserveEffectActivationCinematic(key, now) {
  const at = Number(now) || Date.now();
  pruneRecentEffectActivationCinematics(at);
  if((Number(_recentEffectActivationCinematicKeys.get(key)) || 0) > at) return false;
  _recentEffectActivationCinematicKeys.set(key, at + EFFECT_ACTIVATION_DUPLICATE_WINDOW_MS);
  return true;
}

function holdEffectActivationPresentationUntil(until) {
  if(typeof G === 'undefined' || !G) return 0;
  G._effectActivationPresentationLockUntil = Math.max(
    Number(G._effectActivationPresentationLockUntil) || 0,
    Number(until) || 0
  );
  return G._effectActivationPresentationLockUntil;
}

function finishEffectActivationPresentationHold() {
  if(typeof G === 'undefined' || !G) return;
  if(_effectActivationCinematicShowing || _effectActivationCinematicQueue.length) return;
  G._effectActivationPresentationLockUntil = Date.now() + EFFECT_ACTIVATION_PRESENTATION_SETTLE_MS;
}

function consolidationCinematicIsActive() {
  return _consolidationCinematicShowing || !!document.querySelector('.cc-overlay-v2:not(.effect-activation-cinematic)');
}

function effectActivationConsolidationGapRemaining() {
  if(!_lastConsolidationCinematicEndedAt) return 0;
  return Math.max(0, EFFECT_ACTIVATION_AFTER_CONSOLIDATION_GAP_MS - (Date.now() - _lastConsolidationCinematicEndedAt));
}

function effectActivationPredecessorRemaining() {
  const now = Date.now();
  let remaining = 0;
  if(typeof G !== 'undefined' && G) {
    remaining = Math.max(
      remaining,
      Math.max(0, (Number(G._placementUiLockUntil) || 0) - now),
      Math.max(0, (Number(G._cinematicUiLockUntil) || 0) - now)
    );
  }
  const presenter = typeof window !== 'undefined' ? window.FateActionPresentation : null;
  const placementActive = !!(presenter && typeof presenter.isActive === 'function' && presenter.isActive());
  const setPresentationPending = _scheduledCharacterSetCinematicCount > 0
    || _consolidationCinematicQueue.length > 0
    || consolidationCinematicIsActive();
  if(placementActive || setPresentationPending) remaining = Math.max(remaining, 80);
  return remaining;
}
if(typeof window !== 'undefined') window.fateEffectActivationPredecessorRemaining = effectActivationPredecessorRemaining;

function scheduleEffectActivationCinematicDrain() {
  if(_effectActivationCinematicShowing || !_effectActivationCinematicQueue.length) return;
  if(_effectActivationCinematicDrainTimer) clearTimeout(_effectActivationCinematicDrainTimer);
  const delay = Math.max(
    effectActivationPredecessorRemaining(),
    effectActivationConsolidationGapRemaining()
  );
  _effectActivationCinematicDrainTimer = setTimeout(function(){
    _effectActivationCinematicDrainTimer = 0;
    if(_effectActivationCinematicShowing) return;
    if(effectActivationPredecessorRemaining() > 0 || effectActivationConsolidationGapRemaining() > 0) {
      scheduleEffectActivationCinematicDrain();
      return;
    }
    const next = _effectActivationCinematicQueue.shift();
    if(next) {
      const queuedOptions = Object.assign({}, next.opts, {
        _reservedEffectActivationCinematic:true,
        _effectActivationDedupeKey:next.key
      });
      Promise.resolve(showEffectActivationCinematic(next.card, queuedOptions)).then(next.resolve);
    }
  }, Math.max(0, delay));
}

function queueEffectActivationCinematic(card, options, key) {
  const alreadyQueued = _effectActivationCinematicQueue.some(function(item){ return item.key === key; });
  if(alreadyQueued) return Promise.resolve(false);
  return new Promise(function(resolve){
    _effectActivationCinematicQueue.push({card:card, opts:Object.assign({}, options), key:key, resolve:resolve});
    holdEffectActivationPresentationUntil(Date.now() + 3400 * (_effectActivationCinematicQueue.length + 1));
    scheduleEffectActivationCinematicDrain();
  });
}

function skipAutomaticSupporterCinematic(card) {
  if(!card) return false;
  const type = card.type || CARDS.find(def=>def.id===String(card.id))?.type;
  return type === 'Supporter' && !window.fateEffectRequiresManualActivationId(card);
}

function showEffectActivationCinematic(card, opts) {
  if(skipAutomaticSupporterCinematic(card)) return Promise.resolve(false);
  if(card&&Number(card.owner)!==Number(getPerspectivePlayerIndex())&&window.FateSaboteurClouds?.veilKey(G,getPerspectivePlayerIndex()))return false;
  // Reveal only the presentation copy to its controller. The live card stays
  // face down, and queued cinematics retain the same opponent visibility guard.
  const visibilitySource = card?._hiddenActivationSource || card;
  if(typeof window.isHiddenEffectForViewer === 'function' && window.isHiddenEffectForViewer(visibilitySource)) return Promise.resolve(false);
  if(visibilitySource?.faceDown && typeof window.isHiddenEffectForViewer === 'function') {
    card = Object.assign({}, card, {faceDown:false, _suppressCinematicSubtitle:false, _hiddenActivationSource:visibilitySource});
  }
  // These signatures belong to the end of consolidation, before the picker.
  if(['04','17'].includes(String(card?.id))) return Promise.resolve(false);
  // Juan's presentation needs a confirmed opponent target and destination.
  if(String(card?.id||'')==='61' && window.FateMariaCenterFx)return Promise.resolve(false);
  if(String(card?.id||'')==='39' && window.FateJuanCarlosTargetFx)return Promise.resolve(false);
  if(typeof window.isHiddenEffectForViewer === 'function' && window.isHiddenEffectForViewer(card)) return Promise.resolve(false);
  const options = opts || {};
  if(card?.type === 'Coordinator') return Promise.resolve(false);
  if(typeof document === 'undefined' || !card) return Promise.resolve(false);
  const key = String(options._effectActivationDedupeKey || effectActivationCinematicDedupeKey(card, options));
  const now = Date.now();
  if(options._reservedEffectActivationCinematic !== true && !reserveEffectActivationCinematic(key, now)) {
    return Promise.resolve(false);
  }
  if(_effectActivationCinematicShowing || document.querySelector('.effect-activation-cinematic') ||
    effectActivationPredecessorRemaining() > 0 || effectActivationConsolidationGapRemaining() > 0) {
    return queueEffectActivationCinematic(card, options, key);
  }
  _lastEffectActivationCinematicKey = key;
  _lastEffectActivationCinematicAt = now;
  const activationEpoch=window.FATE_MATCH_EPOCH;
  _effectActivationCinematicShowing = true;
  let activationOverlay,signatureActivation=null;
  function releaseActivation(){
    activationOverlay?.remove();
    if(activationEpoch!==window.FATE_MATCH_EPOCH)return;
    if(!document.querySelector('.cc-overlay-v2')) document.body.classList.remove('cinematic-lock');
    _effectActivationCinematicShowing=false;
    scheduleEffectActivationCinematicDrain();
    finishEffectActivationPresentationHold();
  }
  function disposeSignature(allowAudioTail){
    try{signatureActivation?.dispose({allowAudioTail});}
    catch(error){console.error('Signature cleanup failed',error);}
  }
  return new Promise(function(resolve){
    const perfLite = document.documentElement.classList.contains('fate-animations-off')
      || document.documentElement.classList.contains('fate-super-performance-mode')
      || document.body.classList.contains('fate-super-performance-mode');
    const baseDuration = perfLite
      ? EFFECT_ACTIVATION_CINEMATIC_PERF_BASE_DURATION_MS
      : EFFECT_ACTIVATION_CINEMATIC_BASE_DURATION_MS;
    const extendedCut = !isSupporterActivation(card) && window.FateCutTiming?.ms===3000;
    const defaultDuration = extendedCut ? 3000 : baseDuration - EFFECT_ACTIVATION_CINEMATIC_SPEEDUP_MS;
    const replayMinimum = typeof G !== 'undefined' && G && G._warReplayMode ? 350 : EFFECT_ACTIVATION_CINEMATIC_MIN_DURATION_MS;
    const signatureDuration = isSupporterActivation(card) ? 0 : Number(window.FateSignatureActivationFx?.durationFor?.(card)) || 0;
    const duration = Math.max(
      replayMinimum,
      Math.min(extendedCut ? 3000 : EFFECT_ACTIVATION_CINEMATIC_MAX_DURATION_MS, Number(options.duration) || signatureDuration || (defaultDuration / (typeof G !== 'undefined' && G?._warReplayMode ? Math.max(1,Number(window.FATE_WAR_REPLAY_SPEED)||1) : 1)))
    );
    // Scale every visual beat with the total duration. The frame transitions
    // are also capped to the post-image-load entrance budget so they finish
    // before the outro instead of being clipped by the shorter cinematic.
    const animationScale = duration / baseDuration;
    const scaledTiming = function(normalMs, perfMs, minimumMs){
      return Math.max(Number(minimumMs) || 0, Math.round((perfLite ? perfMs : normalMs) * animationScale));
    };
    const seconds = function(ms){ return (ms / 1000).toFixed(3).replace(/0+$/, '').replace(/\.$/, '') + 's'; };
    const overlayFadeMs = scaledTiming(220, 160, 90);
    const sigilTransformMs = scaledTiming(720, 420, 180);
    const sigilOpacityMs = scaledTiming(240, 240, 100);
    const cardTransformMs = scaledTiming(360, 220, 120);
    const cardOpacityMs = scaledTiming(160, 160, 90);
    const labelOpacityMs = scaledTiming(200, 200, 100);
    const imageRetryMs = scaledTiming(160, 160, 90);
    const imageReadyFallbackMs = scaledTiming(360, 220, 140);
    const outroFadeMs = scaledTiming(340, 260, 180);
    const frameTransitionBudgetMs = duration < baseDuration
      ? Math.max(360, duration - imageReadyFallbackMs - outroFadeMs)
      : Number.POSITIVE_INFINITY;
    const frameTransformMs = Math.min(
      scaledTiming(2140, 1680, 650),
      frameTransitionBudgetMs
    );
    const frameOpacityMs = Math.min(
      scaledTiming(1820, 1440, 520),
      frameTransitionBudgetMs
    );
    holdEffectActivationPresentationUntil(Date.now() + duration + overlayFadeMs + EFFECT_ACTIVATION_PRESENTATION_SETTLE_MS);
    const rarity = String((card && card.rarity) || 'circle').toLowerCase();
    const color = '#ffd966';
    const imgSrc = card.img ? (typeof getRuntimeCardImageSrc === 'function' ? getRuntimeCardImageSrc(card.img, 'board') : card.img) : '';
    const activationCardSize = {w:'min(24vw,260px)', h:'min(43vh,364px)', frameScale:'1.18'};
    const overlay = activationOverlay = document.createElement('div');
    overlay.className = 'cc-overlay-v2 effect-activation-cinematic rarity-' + rarity + (perfLite ? ' perf-lite' : '');
    overlay.setAttribute('style',
      'position:fixed;inset:0;z-index:999998;display:flex;align-items:center;justify-content:center;' +
      'background:rgba(0,0,0,.48);opacity:0;pointer-events:none;overflow:hidden;' +
      'transition:opacity ' + seconds(overlayFadeMs) + ' ease-out;'
    );
    const sigil = document.createElement('div');
    sigil.setAttribute('style',
      'position:absolute;left:50%;top:50%;width:min(48vmin,520px);height:min(48vmin,520px);' +
      'transform:translate(-50%,-50%) scale(.72);opacity:0;border:2px solid rgba(255,217,102,.58);' +
      'box-shadow:0 0 28px rgba(255,217,102,.28),inset 0 0 22px rgba(255,217,102,.12);' +
      'transition:transform ' + seconds(sigilTransformMs) + ' cubic-bezier(.13,.92,.16,1),opacity ' + seconds(sigilOpacityMs) + ' ease-out;'
    );
    overlay.appendChild(sigil);
    const cardWrap = document.createElement('div');
    cardWrap.setAttribute('style',
      'position:relative;z-index:2;width:'+activationCardSize.w+';height:'+activationCardSize.h+';display:flex;align-items:center;justify-content:center;' +
      'transform:translateY(0) scale(.72);opacity:0;transition:transform ' + seconds(cardTransformMs) + ' cubic-bezier(.14,.95,.18,1.03),opacity ' + seconds(cardOpacityMs) + ' ease-out;' +
      'filter:drop-shadow(0 0 18px rgba(255,217,102,.55));'
    );
    let imageReady = Promise.resolve(false);
    if(imgSrc) {
      const img = document.createElement('img');
      img.alt = card.name || 'Activating card';
      img.setAttribute('style','max-width:100%;max-height:100%;object-fit:contain;display:block;border-radius:10px;outline:2px solid rgba(255,217,102,.82);outline-offset:4px;');
      imageReady = new Promise(function(done){
        let settled = false;
        function finish(result){
          if(settled) return;
          settled = true;
          done(result);
        }
        img.onload = function(){ finish(true); };
        img.onerror = function(){
          if(card.img && img.src.indexOf(card.img) === -1) {
            img.src = card.img;
            setTimeout(function(){ finish(false); }, imageRetryMs);
          } else {
            img.style.display = 'none';
            finish(false);
          }
        };
        setTimeout(function(){ finish(false); }, imageReadyFallbackMs);
        setTimeout(function(){
          if(img.complete && img.naturalWidth > 0) finish(true);
        }, 0);
      });
      img.src = imgSrc;
      cardWrap.appendChild(img);
    } else {
      const fallback = document.createElement('div');
      fallback.setAttribute('style','font-size:5rem;color:'+color+';text-shadow:0 0 18px rgba(255,217,102,.7);');
      fallback.textContent = typeof getAffIcon === 'function' ? getAffIcon(card.aff) : '*';
      cardWrap.appendChild(fallback);
    }
    const cardSquare = document.createElement('div');
    cardSquare.setAttribute('style',
      'position:absolute;left:50%;top:50%;width:'+activationCardSize.w+';height:'+activationCardSize.h+';' +
      'transform:translate(-50%,-50%) scale(.88);opacity:0;border:2px solid rgba(255,217,102,.96);border-radius:6px;' +
      'box-shadow:0 0 18px rgba(255,217,102,.72),inset 0 0 16px rgba(255,217,102,.18);' +
      'transition:transform ' + seconds(frameTransformMs) + ' cubic-bezier(.18,.82,.18,1),opacity ' + seconds(frameOpacityMs) + ' ease-out;'
    );
    cardWrap.appendChild(cardSquare);
    const label = document.createElement('div');
    label.setAttribute('style',
      'position:absolute;left:50%;bottom:-86px;transform:translateX(-50%);z-index:3;color:#ffeaa0;text-align:center;' +
      'font-family:var(--serif,serif);letter-spacing:.12em;text-transform:uppercase;text-shadow:0 0 14px rgba(255,217,102,.65);' +
      'font-size:clamp(17px,2.1vw,28px);line-height:1;white-space:nowrap;opacity:0;transition:opacity ' + seconds(labelOpacityMs) + ' ease-out;'
    );
    label.textContent = 'Activate Effect';
    cardWrap.appendChild(label);
    overlay.appendChild(cardWrap);

    try {
      signatureActivation = window.FateSignatureActivationFx?.mount(overlay, card, {
        duration,
        perfLite,
        sfx:options.sfx !== false,
        remote:!!options.remote
      }) || null;
    } catch(e) { /* Retain the normal activation presentation if unavailable. */ }
    if(signatureActivation) imageReady = Promise.resolve(true);
    // The character banner replaces the generic card + Activate Effect pop.
    // Keep each character's custom effect animation alongside it.
    if(!signatureActivation && card.type !== 'Supporter' && window.FateActivationBanner) {
      overlay.replaceChildren();
      overlay.style.background = 'transparent';
      imageReady = Promise.resolve(true);
    }
    document.body.appendChild(overlay);
    // The selected Caribbea companions own their motion-matched soundtracks.
    const companionOwnsSound = !!signatureActivation && ['104','105','106'].includes(String(card.id));
    window.FateActivationBanner?.play(card, {sfx:companionOwnsSound ? false : options.sfx, hasCenterAnimation:!!signatureActivation,dialogueHandled:true,duration});
    if(signatureActivation) { overlay.style.opacity = '1'; signatureActivation.start(); }
    document.body.classList.add('cinematic-lock');
    playActivationDialogue(card,{duration,playVoice:options.playVoice});

    let done = false;
    function finish(result) {
      if(done) return;
      done = true;
      disposeSignature(result===true && !document.hidden);
      overlay.style.opacity = '0';
      setTimeout(function(){
        releaseActivation();
        resolve(activationEpoch===window.FATE_MATCH_EPOCH && result);
      }, overlayFadeMs);
    }

    imageReady.then(function(){
      requestAnimationFrame(function(){
        requestAnimationFrame(function(){
        overlay.style.opacity = '1';
        sigil.style.opacity = perfLite ? '.18' : '.34';
        sigil.style.transform = 'translate(-50%,-50%) scale(1.28)';
        cardWrap.style.opacity = '1';
        cardWrap.style.transform = 'translateY(0) scale(1)';
        cardSquare.style.opacity = '1';
        cardSquare.style.transform = 'translate(-50%,-50%) scale('+activationCardSize.frameScale+')';
        label.style.opacity = perfLite ? '.78' : '1';
        });
      });
    });
    if(!window.FATE_SKIP_CONSOLIDATION_CINEMATICS && typeof playCardSound === 'function' && options.playVoice === true) playCardSound(card.id);
    if(options.sfx !== false) {
      if(typeof window !== 'undefined' && typeof window.playEffectActivationClickSfx === 'function') {
        window.playEffectActivationClickSfx({remote:!!options.remote, minGapMs:260});
      } else if(typeof playSfx === 'function') {
        playSfx('effectActivate');
      }
    }
    setTimeout(function(){
      cardWrap.style.transform = 'translateY(0) scale(1)';
      sigil.style.opacity = '0';
      cardSquare.style.opacity = '0';
      label.style.opacity = '0';
    }, Math.max(320, duration - outroFadeMs));
    setTimeout(function(){ finish(true); }, duration);
    setTimeout(function(){ finish(false); }, duration + 900);
  }).catch(error=>{
    console.error('Activation cinematic failed',card.id,error);
    disposeSignature(false);
    releaseActivation();
    return false;
  });
}

function effectActivationCinematicDisabled() {
  if(typeof window !== 'undefined' && window.FATE_DISABLE_EFFECT_ACTIVATION_CINEMATIC === true) return true;
  try {
    return localStorage.getItem('fateDisableEffectActivationCinematic') === '1';
  } catch(e) {
    return false;
  }
}

function playEffectActivationCinematic(card, z, r, c, opts) {
  if(skipAutomaticSupporterCinematic(card)) return Promise.resolve(false);
  if(typeof window.isHiddenEffectForViewer === 'function' && window.isHiddenEffectForViewer(card)) return Promise.resolve(false);
  const options = opts || {};
  if(card?.type === 'Coordinator') return Promise.resolve(false);
  if(effectActivationCinematicDisabled()) return Promise.resolve(false);
  if(['04','17'].includes(String(card?.id))){
    return new Promise(resolve=>{
      const deadline=Date.now()+12000;
      const wait=()=>{
        if(Date.now()<deadline && (_consolidationCinematicShowing || Number(G._coordinatorSignatureUntil)>Date.now())){setTimeout(wait,40);return;}
        resolve(false);
      };wait();
    });
  }
  // These target-specific presentations run after the player confirms a target.
  if(!G._onlineRoomCode && window.FateCharacterBoardEffects?.handles(card)) return Promise.resolve(false);
  // These target-specific presentations run after the player confirms a target.
  if(window.FateCharacterBoardEffects?.handles(card)) return Promise.resolve(false);
  if(!card?.faceDown && !options.remote && options.broadcast !== false && String(options.source || '') !== 'improvisor-reaction' && typeof window !== 'undefined' && typeof window.__fateSendEffectActivationCinematic === 'function') {
    try { window.__fateSendEffectActivationCinematic(card, z, r, c, options); } catch(e) {}
  }
  if(typeof showEffectActivationCinematic === 'function') {
    return showEffectActivationCinematic(card, options);
  }
  const delay = Math.max(0, Math.min(180, Number(options.duration) || 120));
  return new Promise(function(resolve){ setTimeout(function(){ resolve(false); }, delay); });
}

showEffectActivationGlow = function() {
  return false;
};

if(typeof window !== 'undefined') {
  window.showEffectActivationCinematic = showEffectActivationCinematic;
  window.playEffectActivationCinematic = playEffectActivationCinematic;
  window.showEffectActivationGlow = showEffectActivationGlow;
}


// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•


// ═══════════════════════════════════════════════════════════════
//  ACTIVE EFFECTS PANEL — shows persistent effects on screen
// ═══════════════════════════════════════════════════════════════
function updateActiveEffectsPanel() {
  // Effects now rendered in topbar via renderTopbarEffects()
}

// ═══════════════════════════════════════════════════════════════
//  LAST TURN BANNER — large brief announcement

// ═══════════════════════════════════════════════════════════════
//  BLOCK VISUAL — Carolyn lock / Zoe no-consolidation overlay
// ═══════════════════════════════════════════════════════════════


// ===================================================================
//  REVEALED HAND WINDOW — shows all revealed cards in opponent hand
// ===================================================================
async function showRevealedHandWindow(playerIdx, targetSeatId=null) {
  const game=G;
  let player=G.players[playerIdx];
  if(G._fourPlayerState){
    if(targetSeatId===null){
      const viewer=getPerspectivePlayerIndex();
      const actor=viewer===1?3:(window.getFourPlayerActingSeat?.()??0);
      targetSeatId=await window.FateFourPlayerState.chooseOpponent(G._fourPlayerState,actor,'view-hand');
      if(G!==game)return;
    }
    player=G._fourPlayerState.seats[targetSeatId];
    if(!player || player.side!==playerIdx)return;
  }
  const hand=player.hand;
  const revealed = G._revealedCards || {};
  const revealedCards = hand.filter(c => revealed[c.iid]);

  if(revealedCards.length === 0) {
    toast('No revealed cards in ' + player.name + "'s hand");
    return;
  }

  showCanvasCardGalleryModal(player.name + "'s Revealed Cards", revealedCards, {
    viewerPlayerIndex: getPerspectivePlayerIndex(),
    imageRole: 'detail',
    hideCountText: true
  });
}

function normalizeBlockedCells() {
  if(!G || !Array.isArray(G.blockedCells)) { if(G) G.blockedCells = []; return []; }
  const seen = new Map();
  G.blockedCells.forEach(function(b){
    if(!b) return;
    const z = Number(b.z), r = Number(b.r), c = Number(b.c);
    if(!Number.isFinite(z) || !Number.isFinite(r) || !Number.isFinite(c)) return;
    const type = b.type === 'carolyn' ? 'carolyn' : (b.type === 'jaime' ? 'jaime' : 'zoe');
    const key = z + ':' + r + ':' + c;
    const prev = seen.get(key);
    // Carolyn is stronger; keep her if duplicate blocks ever exist.
    if(!prev || type === 'carolyn') seen.set(key, Object.assign({}, b, {z,r,c,type}));
  });
  G.blockedCells = Array.from(seen.values());
  return G.blockedCells;
}

function showBlockVisual(z, r, c, blockType) {
  if(rendererV2OwnsBoardScene()){
    if(typeof window.FateMatchRendererAdapter.scheduleRender === 'function') window.FateMatchRendererAdapter.scheduleRender('block-visual');
    return;
  }
  const cellEl = document.querySelector('#board .cell[data-z="'+z+'"][data-r="'+r+'"][data-c="'+c+'"]');
  if(!cellEl) return;

  // Remove every old block overlay on this cell. A single querySelector only
  // removed the first one, which could leave Zoe markers stacking after renders.
  cellEl.querySelectorAll('.block-overlay').forEach(function(el){ el.remove(); });

  const overlay = document.createElement('div');
  overlay.className = 'block-overlay block-' + blockType;
  overlay.dataset.blockKey = z + ':' + r + ':' + c;

  if(blockType === 'carolyn') {
    overlay.innerHTML = '<div class="block-icon carolyn-lock-icon" aria-label="Carolyn lock"></div>';
    overlay.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:80;border-radius:4px;';
  } else if(blockType === 'jaime') {
    overlay.innerHTML = '<div class="block-icon jaime-heal-icon" aria-label="Jaime healing square">'+getStatusEffectIcon('heal_outline')+'</div>';
    overlay.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:81;border-radius:7px;';
  } else {
    overlay.innerHTML = '<div class="block-icon">−</div><div class="block-label">NO CONSOLIDATE</div>';
    overlay.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:82;border-radius:7px;';
  }

  cellEl.style.position = 'relative';
  cellEl.appendChild(overlay);
}

// Re-render block overlays after each renderGame
function refreshBlockOverlays() {
  const blocks = normalizeBlockedCells();
  if(rendererV2OwnsBoardScene()){
    removeRenderV2LegacyLiveVisuals();
    const signature = blocks.map(function(b){
      return [b.z, b.r, b.c, b.type || 'movement'].join(':');
    }).sort().join('|');
    if(signature === _lastBlockOverlaySignature) return;
    _lastBlockOverlaySignature = signature;
    if(typeof window.FateMatchRendererAdapter.scheduleRender === 'function') window.FateMatchRendererAdapter.scheduleRender('block-overlays');
    return;
  }
  const signature = blocks.map(function(b){
    return [b.z, b.r, b.c, b.type || 'movement'].join(':');
  }).sort().join('|');
  const board = document.getElementById('board') || document;
  const existingCount = board.querySelectorAll('.block-overlay').length;
  if(signature && signature === _lastBlockOverlaySignature && existingCount === blocks.length) return;
  if(!signature && !_lastBlockOverlaySignature && existingCount === 0) return;

  // Clear old board overlays first so persistent effects never stack.
  board.querySelectorAll('.block-overlay').forEach(function(el){ el.remove(); });
  _lastBlockOverlaySignature = signature;
  blocks.forEach(function(b){ showBlockVisual(b.z, b.r, b.c, b.type); });
}

// ═══════════════════════════════════════════════════════════════
function showLastTurnBanner(playerName, isFinalTurn) {
  const existing = document.getElementById('last-turn-banner');
  if(existing) existing.remove();

  const banner = document.createElement('div');
  banner.id = 'last-turn-banner';
  const text = isFinalTurn ? 'FINAL TURN' : (playerName + '\'s LAST TURN');
  banner.style.cssText = 'position:fixed;top:0;left:0;right:0;bottom:0;display:flex;align-items:center;justify-content:center;z-index:9000;pointer-events:none;animation:lastTurnIn .6s ease;';
  banner.innerHTML = '<div style="font-family:Cinzel,serif;font-size:2.4rem;font-weight:900;color:#f6fbff;text-shadow:0 0 26px rgba(105,190,255,.75),0 0 62px rgba(255,80,80,.35),0 4px 12px rgba(0,0,0,.85);letter-spacing:.15em;text-transform:uppercase;animation:lastTurnPulse 1.5s ease;">' + text + '</div>';

  document.body.appendChild(banner);

  if(typeof playSfx === 'function') playSfx('lastTurn');

  setTimeout(() => {
    if(banner.parentNode) {
      banner.style.animation = 'lastTurnOut .5s ease forwards';
      setTimeout(() => { if(banner.parentNode) banner.remove(); }, 500);
    }
  }, 2000);
}

function sealCheckpointForTurn(turn, maxTurns, zoneControlRework) {
  const currentTurn = Math.max(1, Number(turn) || 1);
  const finalTurn = Math.max(1, Number(maxTurns) || 24);
  if(!zoneControlRework){
    if(currentTurn === 6) return {turn:6, seals:3, final:false};
    if(currentTurn === 12) return {turn:12, seals:5, final:false};
    if(currentTurn === finalTurn) return {turn:finalTurn, seals:8, final:true};
    return null;
  }
  if(currentTurn === 6) return {turn:6, seals:1, final:false};
  if(currentTurn === 12) return {turn:12, seals:3, final:false};
  if(currentTurn === 18) return {turn:18, seals:2, final:false};
  if(currentTurn === finalTurn) return {turn:finalTurn, seals:6, final:true};
  return null;
}

function maybeShowSealCheckpointTurnBanner() {
  // Seals are not part of the current reversible ruleset.
  return false;
  /* retained checkpoint implementation for rollback/reference
  if(!G || !G._moralePressure) return false;
  const moraleEnabled = window.FATE_MORALE_PRESSURE_RULES_ENABLED !== false
    && G._freePlayGameSettings?.healthPressureSeals !== false;
  const zoneRulesEnabled = window.FATE_ZONE_CONTROL_REWORK_ENABLED !== false
    && G._freePlayGameSettings?.zoneControlRework !== false;
  if(!moraleEnabled && !zoneRulesEnabled) return false;
  const currentTurn = Math.max(1, Number(G.turn) || 1);
  const finalTurn = Math.max(1, Number(G.maxTurns) || 24);
  const checkpoint = sealCheckpointForTurn(currentTurn, finalTurn, zoneRulesEnabled)
    || sealCheckpointForTurn(currentTurn + 1, finalTurn, zoneRulesEnabled);
  if(!checkpoint || checkpoint.turn - currentTurn > 1) return false;
  const playerIndex = Number(G.currentPlayer) === 1 ? 1 : 0;
  const key = [checkpoint.turn, currentTurn, playerIndex, finalTurn].join(':');
  if(G._checkpointTurnBannerKey === key) return true;
  G._checkpointTurnBannerKey = key;

  const existing = document.getElementById('last-turn-banner');
  if(existing) existing.remove();
  const playerName = String(G.players?.[playerIndex]?.name || (playerIndex === 0 ? 'Player 1' : 'Player 2'));
  const resolvesNow = currentTurn === checkpoint.turn;
  const banner = document.createElement('div');
  banner.id = 'last-turn-banner';
  banner.style.cssText = 'position:fixed;inset:0;display:flex;align-items:center;justify-content:center;z-index:9000;pointer-events:none;animation:lastTurnIn .6s ease;';
  banner.innerHTML = '<div style="text-align:center;font-family:Cinzel,serif;color:#f6fbff;text-shadow:0 0 26px rgba(105,190,255,.75),0 0 62px rgba(255,80,80,.35),0 4px 12px rgba(0,0,0,.85);text-transform:uppercase;animation:lastTurnPulse 1.5s ease;">' +
    '<div style="font-size:2.25rem;font-weight:900;letter-spacing:.14em;">' + (checkpoint.final ? 'Final Seal Checkpoint' : 'Seal Checkpoint Approaching') + '</div>' +
    '<div style="margin-top:.55rem;font-size:1rem;font-weight:800;letter-spacing:.11em;color:#9edcff;">' + playerName + '\'s last turn before the Turn ' + checkpoint.turn + ' check</div>' +
    '<div style="margin-top:.35rem;font-size:.82rem;letter-spacing:.08em;color:#e8d075;">Zone control awards ' + checkpoint.seals + ' Seal' + (checkpoint.seals === 1 ? '' : 's') + (resolvesNow ? ' after this turn' : '') + '</div>' +
  '</div>';
  document.body.appendChild(banner);
  if(typeof playSfx === 'function') playSfx('lastTurn');
  setTimeout(function(){
    if(!banner.parentNode) return;
    banner.style.animation = 'lastTurnOut .5s ease forwards';
    setTimeout(function(){ if(banner.parentNode) banner.remove(); }, 500);
  }, 2400);
  return true;
  */
}

// Pick a card from ANY zone (for effects like Juan Carlos)
function pickCardFromAnyZone(prompt, callback, filter) {
  if(callback && !callback._boleslawCopyPickerTracked && typeof window.trackBoleslawCopyPicker==='function'){
    const tracked=window.trackBoleslawCopyPicker(callback);
    if(tracked){
      callback=tracked.confirm;
      callback._boleslawCopyPickerTracked=true;
      callback._boleslawCopyPickerCancel=tracked.cancel;
    }
  }
  const wait = (typeof getInteractionAnimationDelayMs === 'function' ? getInteractionAnimationDelayMs() : (typeof getPlacementUiDelayMs === 'function' ? getPlacementUiDelayMs() : 0));
  if(wait > 0){
    setTimeout(function(){ pickCardFromAnyZone(prompt, callback, filter); }, wait);
    return;
  }
  const cp = G.currentPlayer;
  const viewerP = getPerspectivePlayerIndex();
  const entries = [];
  for(let z=0; z<3; z++) {
    const totalRows = G.board[z] ? G.board[z].length : 3;
    for(let r=0; r<totalRows; r++) {
      const rowCap = typeof getBoardRowCapacity === 'function' ? getBoardRowCapacity(z, r) : 3;
      for(let c=0; c<rowCap; c++) {
        const cell = G.board[z] && G.board[z][r] ? G.board[z][r][c] : null;
        if(cell && (!filter || filter(cell,z,r,c))) entries.push({card:cell, z:z, r:r, c:c});
      }
    }
  }
  if(!entries.length){ toast('No valid targets'); callback._boleslawCopyPickerCancel?.(); return; }
  showBoardTargetPicker({
    title: 'Select Target',
    prompt: prompt,
    maxCount: 1,
    confirmLabel: 'Confirm',
    viewerPlayerIndex: viewerP,
    zones: [0, 1, 2],
    entries: entries,
    showOpponentOverlay: !filter,
    emptyMessage:'No valid targets',
    onCancel:callback._boleslawCopyPickerCancel
  }, function(chosenEntries){
    if(!chosenEntries.length) return;
    const picked = chosenEntries[0];
    if(picked) window.resolveSinglePick(callback,picked.card,picked.z,picked.r,picked.c);
  });
  return;
  const body = document.createElement('div');
  body.className = 'maria-any-zone-picker any-zone-picker-board';
  body.innerHTML = '<p style="font-size:.82rem;color:var(--dim);font-style:italic;margin-bottom:.5rem;">'+prompt+'</p>' +
    '<p style="font-size:.68rem;color:var(--dim);margin-bottom:.6rem;">' +
      '<span style="color:var(--p1)">● Your cards</span>' +
      '<span style="color:var(--p2);margin-left:1rem;">● Opponent</span>' +
      '<span style="color:#444;margin-left:1rem;">● Not targetable</span>' +
    '</p>';
  
  const wrap = document.createElement('div');
  wrap.style.cssText = 'display:flex;flex-direction:row;gap:.8rem;align-items:flex-start;justify-content:center;flex-wrap:wrap;';
  
  let chosen = null;
  let chosenEl = null;
  
  for(let z=0;z<3;z++){
    const zoneWrap = document.createElement('div');
    zoneWrap.style.cssText = 'display:flex;flex-direction:column;gap:.35rem;align-items:center;flex:1 1 220px;max-width:260px;';
    const zLabel = document.createElement('div');
    zLabel.style.cssText = 'font-family:Cinzel,serif;font-size:.7rem;color:var(--gold);letter-spacing:.1em;text-transform:uppercase;';
    zLabel.textContent = 'Zone '+(z+1);
    zoneWrap.appendChild(zLabel);
    
    // Build the full visible zone, including extra safe rows from effects.
    const zoneGrid = document.createElement('div');
    zoneGrid.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:5px;width:100%;max-width:360px;';
    const totalRows = G.board[z] ? G.board[z].length : 3;
    
    for(let r=0;r<totalRows;r++){
      const rowCap = typeof getBoardRowCapacity === 'function' ? getBoardRowCapacity(z, r) : 3;
      for(let c=0;c<rowCap;c++){
        var cell = G.board[z]&&G.board[z][r]?G.board[z][r][c]:null;
        var cellEl = document.createElement('div');
        cellEl.style.cssText = 'width:100%;aspect-ratio:3/4;background:rgba(0,0,0,.5);border:1.5px solid rgba(255,255,255,.1);border-radius:4px;overflow:hidden;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:border-color .15s,box-shadow .15s,transform .12s;position:relative;contain:layout style paint;';
        
        if(!cell){
          cellEl.innerHTML = '<span style="font-size:.5rem;color:#333;font-family:Cinzel,serif;">empty</span>';
          cellEl.style.cursor = 'default';
          cellEl.style.background = 'rgba(0,0,0,.3)';
        } else {
          var ok = !filter || filter(cell,z,r,c);
          var visual = getCardVisualData(cell, viewerP, {boardPos:{z,r,c}});
          cellEl.innerHTML = '<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:#0a0a0f;">' +
            (visual.img?'<img src="'+visual.img+'" style="width:100%;height:100%;object-fit:cover;object-position:center 25%;" loading="lazy" decoding="async">':'<span style="font-size:1.4rem;opacity:.4;">'+getAffIcon(visual.aff)+'</span>') +
            '</div>' +
            '<div style="position:absolute;top:2px;right:2px;z-index:2;background:rgba(0,0,0,.85);border:1px solid var(--fate);color:var(--fate);font-family:Cinzel,serif;font-size:.6rem;font-weight:700;padding:.05rem .22rem;border-radius:2px;min-width:14px;text-align:center;">'+visual.displayFate+'</div>';
          if(!ok){
            cellEl.style.opacity = '.3';
            cellEl.style.cursor = 'not-allowed';
          } else {
            cellEl.style.borderColor = cell.owner===cp?'rgba(58,143,217,.6)':'rgba(217,74,74,.6)';
            cellEl.style.boxShadow = cell.owner===cp?'0 0 6px rgba(58,143,217,.2)':'0 0 6px rgba(217,74,74,.2)';
            (function(_cell,_z,_r,_c,_el){
              _el.onmouseenter = function(){ if(_el!==chosenEl) _el.style.transform='translateY(-2px)'; };
              _el.onmouseleave = function(){ if(_el!==chosenEl) _el.style.transform=''; };
              _el.onclick = function(){
                if(chosenEl){ chosenEl.style.boxShadow = chosenEl.dataset.origShadow||''; chosenEl.style.transform=''; }
                chosen = {card:_cell,z:_z,r:_r,c:_c};
                _el.dataset.origShadow = _el.style.boxShadow;
                chosenEl = _el;
                _el.style.boxShadow = '0 0 0 2px var(--gold),0 0 14px rgba(201,168,76,.4)';
                _el.style.transform = 'translateY(-2px)';
              };
            })(cell,z,r,c,cellEl);
          }
        }
        zoneGrid.appendChild(cellEl);
      }
    }
    zoneWrap.appendChild(zoneGrid);
    wrap.appendChild(zoneWrap);
  }
  body.appendChild(wrap);
  
  showModal('Select Target','',
    [{label:'Cancel',action:closeModal},
     {label:'Confirm',pri:true,action:function(){
       if(!chosen){toast('Select a card first');return;}
       closeModal();
       callback(chosen.card,chosen.z,chosen.r,chosen.c);
     }}]);
  document.getElementById('modal-body').innerHTML='';
  document.getElementById('modal-body').appendChild(body);
  // Trim modal width for a tighter fit
  const modalBox = document.querySelector('#modal .modal');
  if(modalBox) Object.assign(modalBox.style, {maxWidth:'920px', padding:'1.2rem 1.4rem'});
}

// Shared by the single-player board and authoritative multiplayer card actions.
function showFaceDownEffectChoice(card, onFlip, onActivate, options = {}) {
  const e = value=>String(value || '').replace(/[&<>"']/g, ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const placement=options.placement===true;
  const title=options.title || (placement?'Choose your entrance':'Reveal or remain unseen');
  const portraitId = ({'101':126,'102':127,'103':128})[String(card?.id)] || card?.pfpId
    || (/^bh0?(\d+)$/i.test(String(card?.id)) ? 100 + Number(String(card.id).match(/\d+/)[0]) : Number(card?.id));
  const dedicatedPortrait = String(card?.id) === '107' ? 'pfp/card-107-portrait.svg?v=20261010' : ['104','105','106'].includes(String(card?.id)) ? 'pfp/card-'+card.id+'-portrait.png?v=20261009' : '';
  const art=e(window.FateActivationBanner?.portraitFor?.(card) || dedicatedPortrait || card?.cinematicPortrait || (portraitId ? (typeof PFP_PATH === 'function' ? PFP_PATH(portraitId, 'square') : 'pfp/pfp'+portraitId+'.png') : card?.runtimeImg || card?.img || 'back.png'));
  showModal(title,
    '<section class="hidden-effect-choice tactical-choice'+(placement?' placement-choice':'')+'"><aside class="tactical-art"><img src="'+art+'" alt=""><div class="tactical-art-shade"></div>'+(placement?'':'<span class="tactical-edition">HIDDEN IN PLAIN SIGHT</span>')+'<div class="tactical-identity"><small>'+e(card?.ability || 'Tactical decision')+'</small><h3>'+e(card?.name || 'Your card')+'</h3></div></aside>'+
    '<div class="tactical-content"><div class="hidden-effect-eyebrow">YOUR NEXT MOVE</div><h3>'+title+'</h3><p>'+e(options.description || 'Control what your opponent sees.')+'</p><div class="hidden-effect-options">'+
    '<button type="button" class="hidden-effect-option" data-hidden-choice="flip"><span class="tactical-number">01</span><div><small>MAKE YOUR PRESENCE KNOWN</small><strong>'+e(options.firstLabel || (placement?'Place Face Up':'Flip Face Up'))+'</strong><span>'+e(options.firstDescription || (placement?'Enter the field openly.':'Reveal your card with its full cinematic. Unused When Set effects resolve.'))+'</span></div><b aria-hidden="true">↗</b></button>'+
    (onActivate?'<button type="button" class="hidden-effect-option hidden-effect-option-secret" data-hidden-choice="activate"><span class="tactical-number">02</span><div><small>KEEP THE ADVANTAGE</small><strong>'+e(options.secondLabel || (placement?'Place Face Down':'Activate Face Down'))+'</strong><span>'+e(options.secondDescription || (placement?'Conceal your identity. Choose Fate and auras next.':'Resolve the effect in secret. Your opponent sees only a hidden reaction window.'))+'</span></div><b aria-hidden="true">◇</b></button>':'')+
    '</div><div class="hidden-effect-note"><span>◇</span> '+e(options.note || (placement?'Next, choose whether this card contributes Fate and zone auras.':'A concealed effect can still be negated. Revealing never repeats a used When Set effect.'))+'</div></div></section>',
    [{label:'Back',action:()=>closeModal()}],{immediate:true,skipDecorate:true,onOpen:function(){
      document.querySelector('#modal [data-hidden-choice="flip"]')?.addEventListener('click',()=>{closeModal();onFlip();});
      document.querySelector('#modal [data-hidden-choice="activate"]')?.addEventListener('click',()=>{closeModal();onActivate();});
    }});
}
window.showFaceDownEffectChoice=showFaceDownEffectChoice;
window.showFaceDownPlacementChoice=function(card,onFaceUp,onFaceDown){
  function chooseContributions(onPlace){
    showFaceDownEffectChoice(card,()=>chooseAuras(true),()=>chooseAuras(false),{
      placement:true,title:'Contribute Fate?',description:'Choose whether this card adds its Fate to your zone.',
      firstLabel:'Contribute Fate',secondLabel:'Do Not Contribute Fate',
      firstDescription:'Count this card\'s full effective Fate, even face down.',
      secondDescription:'This card contributes zero Fate, including received bonuses.',
      note:'Choose how this face-down card contributes Fate.'
    });
    function chooseAuras(contributesFate){
      if(card?.type !== 'Coordinator') return onPlace({contributesFate});
      showFaceDownEffectChoice(card,()=>onPlace({contributesFate,contributesAuras:true}),()=>onPlace({contributesFate,contributesAuras:false}),{
        placement:true,title:'Contribute Zone Auras?',description:'Choose whether this card provides its continuous zone auras.',
        firstLabel:'Contribute Zone Auras',secondLabel:'Do Not Contribute Zone Auras',
        firstDescription:'Apply this card\'s continuous zone bonuses and penalties.',
        secondDescription:'Keep this card\'s continuous zone auras inactive.',
        note:'Fate and aura choices are independent for this face-down card.'
      });
    }
  }
  return showFaceDownEffectChoice(card,()=>onFaceUp({contributesFate:true,contributesAuras:true}),()=>chooseContributions(onFaceDown),{placement:true});
};
