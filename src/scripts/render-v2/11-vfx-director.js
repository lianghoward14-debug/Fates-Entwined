(function(){
  'use strict';

  if(typeof window === 'undefined') return;
  if(window.FateVfxDirector) return;

  const VERSION = 10;
  const VFX_BUDGET = {
    maxActiveParticles:0,
    maxActiveParticlesLow:0,
    maxShockwaves:0,
    maxBeams:0,
    maxCardMotions:10,
    maxNumberPops:12,
    maxVfxMs:3,
    maxVfxMsLow:1.5
  };
  const MOTION_LANGUAGE = {
    version:'tcg-motion-language-v2',
    pathStyles:['direct','snap','drop','withdraw','overshoot','showcase','vault','strike','slam','float','s-curve'],
    transformControls:['startScale','scale','endScale','textureScale','bank','rotate','wobble','skewX','skewY','launchSquash','landSquash'],
    maxTextureScale:2.25,
    compositorOnly:true,
    particles:false,
    domMotion:false
  };
  const MOTION_ONLY_BLOCKED_KINDS = new Set([
    'particleBurst',
    'cardTrail',
    'shockwaveRing',
    'beam',
    'screenShake',
    'screenFlash',
    'boardDim',
    'spotlight',
    'cardGlow',
    'pilePulse',
    'handFanPulse'
  ]);
  const BOARD_PLACEMENT_RECIPES = new Set(['PLAY_CARD', 'DECK_TO_BOARD', 'SET_CONFIRM', 'SET_DRAG_LAND']);
  const BRIDGE_CARD_ACTION_RECIPES = new Set([
    'PLAY_CARD',
    'DRAW_CARD',
    'DISCARD_CARD',
    'DESTROY_CARD',
    'MOVE_CARD',
    'SWAP_CARDS',
    'RETURN_TO_HAND',
    'HAND_DISCARD',
    'DECK_TO_BOARD',
    'DECK_TO_HAND',
    'DISCARD_TO_HAND',
    'SEARCH_TO_HAND',
    'CARD_REVEAL',
    'CARD_SUPPRESS',
    'CARD_NEGATE',
    'CONSOLIDATE'
  ]);
  const ANIMATIONS_OFF_ALLOWED_RECIPES = new Set([]);
  const ACTION_PRESENTATION_ALLOWED_RECIPES = new Set(Array.from(BRIDGE_CARD_ACTION_RECIPES).concat([
    'CARD_FLIP',
    'SUPPORTER_ACTIVATE',
    'LANDSCAPE_TRIGGER',
    'ZONE_SHIFT',
    'ZONE_SCORE',
    'ZONE_WIN_FLIP',
    'INVALID_ACTION'
  ]));

  let activeRecipes = [];
  let activePrimitives = [];
  let recentRecipes = [];
  let nextId = 1;
  let lowEffectsMode = false;
  let lastTickAt = 0;
  let lastVfxMs = 0;
  let maxVfxMs = 0;
  let droppedEffects = 0;
  let skippedLowPriorityEffects = 0;
  let draws = 0;
  const vfxMsSamples = [];
  const spawnedParticlePrimitiveIds = new Set();
  let dragPreview = null;
  let vfxWakeTimer = 0;
  let vfxWakeAt = 0;
  const numberSpriteCache = new Map();
  let motionCardBackImage = null;
  let motionCardBackImageRequested = false;
  const eventBridgeStats = {
    acceptedGameEvents:0,
    suppressedGameEvents:0,
    localIntents:0,
    promptsCreated:0,
    promptsResolved:0,
    stateDiffs:0,
    byType:{},
    recent:[]
  };

  function nowMs(){
    return (window.performance && performance.now) ? performance.now() : Date.now();
  }

  function clamp(value, min, max){
    return Math.max(min, Math.min(max, value));
  }

  function numberSprite(text, color, fontSize, lineWidth){
    const safeText = String(text || '');
    const safeColor = color || '#ffe37a';
    const safeFont = Math.max(1, Math.round(Number(fontSize) || 18));
    const safeLine = Math.max(0, Number(lineWidth) || 0);
    const dpr = Math.max(1, Math.min(2, Number(window.devicePixelRatio) || 1));
    const key = [safeText, safeColor, safeFont, Math.round(safeLine * 10), Math.round(dpr * 100)].join('|');
    const hit = numberSpriteCache.get(key);
    if(hit) return hit;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext && canvas.getContext('2d', {alpha:true});
    if(!ctx) return null;
    const font = '900 ' + safeFont + 'px system-ui, "Segoe UI", sans-serif';
    ctx.font = font;
    const measured = ctx.measureText(safeText);
    const cssW = Math.max(1, Math.ceil(measured.width + safeFont * .9 + safeLine * 4));
    const cssH = Math.max(1, Math.ceil(safeFont * 1.35 + safeLine * 4));
    canvas.width = Math.max(1, Math.ceil(cssW * dpr));
    canvas.height = Math.max(1, Math.ceil(cssH * dpr));
    canvas.style.width = cssW + 'px';
    canvas.style.height = cssH + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);
    ctx.font = font;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = safeLine;
    ctx.strokeStyle = 'rgba(0,0,0,.64)';
    ctx.fillStyle = safeColor;
    const x = cssW / 2;
    const y = cssH / 2;
    if(safeLine > 0) ctx.strokeText(safeText, x, y);
    ctx.fillText(safeText, x, y);
    const rec = {canvas, w:cssW, h:cssH};
    numberSpriteCache.set(key, rec);
    if(numberSpriteCache.size > 128) {
      const first = numberSpriteCache.keys().next().value;
      if(first) numberSpriteCache.delete(first);
    }
    return rec;
  }

  function numberPopIsFateDelta(p, finalText){
    return !!p && (
      p.theme === 'fate-delta' ||
      p.theme === 'fate-loss' ||
      p.theme === 'fate-gain' ||
      /^[-+]/.test(String(finalText || p.text || ''))
    );
  }

  function numberPopSpec(p){
    const r = rect(p && p.rect);
    if(!r) return null;
    const finalText = String(p.text || '');
    const isFateDelta = numberPopIsFateDelta(p, finalText);
    const isLoss = p.theme === 'fate-loss' || /^-/.test(finalText);
    const color = p.color || (isFateDelta ? (isLoss ? '#ff6f7d' : '#55e68a') : '#ffe37a');
    const fontScale = Math.max(.5, Math.min(2.2, Number(p.fontScale) || 1));
    const fontSize = Math.max(19, Math.round(r.w * (isFateDelta ? .185 : .17) * fontScale));
    return {
      rect:r,
      text:finalText,
      isFateDelta,
      isLoss,
      color,
      fontSize,
      lineWidth:isFateDelta ? 1.35 : 3
    };
  }

  function primeNumberPopSprite(p){
    const spec = numberPopSpec(p);
    if(!spec || !spec.isFateDelta) return;
    p._numberPopSpec = spec;
    p._numberPopSprite = numberSprite(spec.text, spec.color, spec.fontSize, spec.lineWidth);
  }

  function ease(name, t){
    const x = clamp(Number(t) || 0, 0, 1);
    if(name === 'linear') return x;
    if(name === 'in-cubic') return x * x * x;
    if(name === 'in-quart') return x * x * x * x;
    if(name === 'out-quint') return 1 - Math.pow(1 - x, 5);
    if(name === 'out-expo-soft') return x >= 1 ? 1 : 1 - Math.pow(2, -8 * x);
    if(name === 'snap-settle') return x < .72
      ? 1 - Math.pow(1 - (x / .72), 4)
      : 1 - Math.pow(1 - ((x - .72) / .28), 2) * .045;
    if(name === 'in-out-cubic') return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    if(name === 'out-back-soft'){
      const c1 = 1.28;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
    }
    return 1 - Math.pow(1 - x, 3);
  }

  function reducedMotionEnabled(){
    try {
      if(document.documentElement.classList.contains('fate-animations-off') ||
        document.documentElement.classList.contains('fate-reduced-motion')) return true;
    } catch(e) {}
    try {
      if(localStorage.getItem('fateReducedMotion') === '1') return true;
    } catch(e) {}
    try {
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch(e) {
      return false;
    }
  }

  function animationsOff(){
    try {
      return document.documentElement.classList.contains('fate-animations-off') ||
        (document.body && document.body.classList && document.body.classList.contains('fate-animations-off'));
    } catch(e) {
      return false;
    }
  }

  function lowEffectsEnabled(){
    if(lowEffectsMode) return true;
    try {
      if(animationsOff()) return true;
    } catch(e) {}
    try {
      if(localStorage.getItem('fateLowEffects') === '1') return true;
    } catch(e) {}
    return document.documentElement.classList.contains('fate-low-effects');
  }

  function actionPresenter(){
    return window.FateActionPresentation || null;
  }

  function actionRecipeAllowedWhileAnimationsOff(recipeType, options){
    if(BOARD_PLACEMENT_RECIPES.has(recipeType)) return false;
    if(BRIDGE_CARD_ACTION_RECIPES.has(recipeType)) return false;
    if(ANIMATIONS_OFF_ALLOWED_RECIPES.has(recipeType)) return true;
    return false;
  }

  function actionAnimationActive(){
    const presenter = actionPresenter();
    try {
      return !!(presenter && typeof presenter.isActionAnimating === 'function' && presenter.isActionAnimating());
    } catch(e) {
      return false;
    }
  }

  function noteActionEvent(kind, details){
    const presenter = actionPresenter();
    try {
      if(presenter && typeof presenter.noteRendererEvent === 'function') {
        presenter.noteRendererEvent(kind, Object.assign({source:'FateVfxDirector'}, details || {}));
      }
    } catch(e) {}
  }

  function rect(input){
    if(!input) return null;
    const x = Number(input.x != null ? input.x : input.left);
    const y = Number(input.y != null ? input.y : input.top);
    const w = Number(input.w != null ? input.w : input.width);
    const h = Number(input.h != null ? input.h : input.height);
    if(!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) return null;
    return {x, y, w, h};
  }

  function roundedPath(ctx, x, y, w, h, radius){
    const r = Math.max(0, Math.min(Number(radius) || 0, Math.min(w, h) / 2));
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

  function center(r){
    const rr = rect(r) || {x:0, y:0, w:0, h:0};
    return {x:rr.x + rr.w / 2, y:rr.y + rr.h / 2};
  }

  function lerp(a, b, t){
    return (Number(a) || 0) + ((Number(b) || 0) - (Number(a) || 0)) * t;
  }

  function finiteNumber(value, fallback){
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
  }

  function motionPathDefaults(path){
    switch(String(path || 'arc').toLowerCase()){
      case 'direct': return {arc:0, lift:.04, sideArc:0};
      case 'snap': return {arc:.08, lift:.08, sideArc:0};
      case 'drop': return {arc:-.18, lift:.10, sideArc:.08};
      case 'withdraw': return {arc:.12, lift:.18, sideArc:-.18};
      case 'overshoot': return {arc:.22, lift:.22, sideArc:.22};
      case 'showcase': return {arc:.30, lift:.36, sideArc:.34};
      case 'vault': return {arc:.36, lift:.42, sideArc:.26};
      case 'strike': return {arc:.10, lift:.09, sideArc:.18};
      case 'slam': return {arc:-.08, lift:.06, sideArc:.10};
      case 'float': return {arc:.18, lift:.30, sideArc:.22};
      case 's-curve': return {arc:.24, lift:.24, sideArc:.42};
      default: return {arc:.18, lift:.18, sideArc:.18};
    }
  }

  function lerpRect(a, b, t){
    const from = rect(a) || rect(b);
    const to = rect(b) || from;
    if(!from || !to) return null;
    return {
      x:lerp(from.x, to.x, t),
      y:lerp(from.y, to.y, t),
      w:lerp(from.w, to.w, t),
      h:lerp(from.h, to.h, t)
    };
  }

  function rectFromCenter(cx, cy, w, h){
    return {x:cx - w / 2, y:cy - h / 2, w, h};
  }

  function primeMotionCardBackImage(){
    if(motionCardBackImageRequested || typeof Image !== 'function') return motionCardBackImage;
    motionCardBackImageRequested = true;
    motionCardBackImage = new Image();
    motionCardBackImage.decoding = 'async';
    motionCardBackImage.onload = function(){ scheduleRender('vfx-card-back-ready'); };
    motionCardBackImage.onerror = function(){ motionCardBackImage = null; };
    motionCardBackImage.src = 'back.png';
    return motionCardBackImage;
  }

  // This file loads at application startup, well before the first turn handoff.
  // Prime the real production card back now so a remote draw never flashes the
  // procedural fallback while the image begins loading.
  primeMotionCardBackImage();

  function keepTransformedRectInFrame(r, scaleX, scaleY, rotation, metrics, margin, bottomMargin){
    if(!r || !metrics) return r;
    const m = Math.max(0, Number(margin) || 0);
    const bm = Math.max(m, Number(bottomMargin) || m);
    const cssW = Math.max(1, Number(metrics.cssW) || 1);
    const cssH = Math.max(1, Number(metrics.cssH) || 1);
    const sx = Math.max(.01, Math.abs(Number(scaleX) || 1));
    const sy = Math.max(.01, Math.abs(Number(scaleY) || 1));
    const rot = Number(rotation) || 0;
    const c = Math.abs(Math.cos(rot));
    const s = Math.abs(Math.sin(rot));
    const drawnW = Math.max(1, (Number(r.w) || 0) * sx * c + (Number(r.h) || 0) * sy * s);
    const drawnH = Math.max(1, (Number(r.w) || 0) * sx * s + (Number(r.h) || 0) * sy * c);
    let cx = (Number(r.x) || 0) + (Number(r.w) || 0) / 2;
    let cy = (Number(r.y) || 0) + (Number(r.h) || 0) / 2;
    if(drawnW < cssW - m * 2) cx = clamp(cx, m + drawnW / 2, cssW - m - drawnW / 2);
    if(drawnH < cssH - m - bm) cy = clamp(cy, m + drawnH / 2, cssH - bm - drawnH / 2);
    return {x:cx - r.w / 2, y:cy - r.h / 2, w:r.w, h:r.h};
  }

  function pointBetween(a, b, t){
    return {
      x:lerp(Number(a && a.x) || 0, Number(b && b.x) || 0, t),
      y:lerp(Number(a && a.y) || 0, Number(b && b.y) || 0, t)
    };
  }

  function cardMoveRect(p, raw, eased){
    const from = rect(p.fromRect) || rect(p.rect) || rect(p.toRect);
    const to = rect(p.toRect) || rect(p.rect) || from;
    if(!from || !to) return null;
    const fromC = center(from);
    const toC = center(to);
    const path = String(p.path || 'arc').toLowerCase();
    const overshoot = clamp(Number(p.overshoot) || 0, 0, .32);
    let travel = eased;
    let cx;
    let cy;
    if(overshoot > 0 && raw > .76){
      const overX = toC.x + (toC.x - fromC.x) * overshoot;
      const overY = toC.y + (toC.y - fromC.y) * overshoot;
      const settleT = clamp((raw - .76) / .24, 0, 1);
      const a = pointBetween(fromC, {x:overX, y:overY}, clamp(eased / .96, 0, 1));
      cx = lerp(a.x, toC.x, ease('out-back-soft', settleT));
      cy = lerp(a.y, toC.y, ease('out-back-soft', settleT));
    } else {
      const c = pointBetween(fromC, toC, travel);
      cx = c.x;
      cy = c.y;
    }
    const w = lerp(from.w, to.w, travel);
    const h = lerp(from.h, to.h, travel);
    const dist = Math.hypot(toC.x - fromC.x, toC.y - fromC.y);
    const arcBase = Math.max(18, Math.min(180, dist * .18));
    const defaults = motionPathDefaults(path);
    const arc = Number.isFinite(Number(p.arc)) ? Number(p.arc) : defaults.arc;
    const lift = Number.isFinite(Number(p.lift)) ? Number(p.lift) : defaults.lift;
    const liftY = Math.sin(Math.PI * raw) * lift * Math.max(16, h * .30);
    const arcY = Math.sin(Math.PI * raw) * arc * arcBase;
    const sideArc = Number.isFinite(Number(p.sideArc)) ? Number(p.sideArc) : defaults.sideArc;
    if(sideArc && dist > 1){
      const sideWave = Math.sin(Math.PI * raw) * sideArc * Math.min(170, dist * .26);
      cx += (-(toC.y - fromC.y) / dist) * sideWave;
      cy += ((toC.x - fromC.x) / dist) * sideWave;
    }
    if(path === 's-curve' && dist > 1){
      const secondWave = Math.sin(Math.PI * raw * 2) * Math.min(64, dist * .10);
      cx += (-(toC.y - fromC.y) / dist) * secondWave;
      cy += ((toC.x - fromC.x) / dist) * secondWave;
    }
    if(path === 'float') cy -= Math.sin(Math.PI * raw * 2) * Math.max(4, h * .035);
    if(path === 'slam') cy += Math.pow(raw, 2.4) * Math.max(0, Number(p.slamDrop) || h * .08);
    if(path === 'drop') cy += Math.abs(arcY) * .72;
    else cy -= liftY + arcY;
    return rectFromCenter(cx, cy, w, h);
  }

  function scheduleRender(reason){
    const adapter = window.FateMatchRendererAdapter;
    if(adapter && typeof adapter.scheduleVfxFrame === 'function') {
      adapter.scheduleVfxFrame(reason || 'vfx-animation');
      return;
    }
    if(adapter && typeof adapter.scheduleRender === 'function') adapter.scheduleRender(reason || 'vfx-animation');
  }

  function clearVfxWakeTimer(){
    if(!vfxWakeTimer) return;
    clearTimeout(vfxWakeTimer);
    vfxWakeTimer = 0;
    vfxWakeAt = 0;
  }

  function armVfxWakeTimer(delayMs, reason){
    const delay = Math.max(16, Math.min(2400, Number(delayMs) || 16));
    const target = nowMs() + delay;
    if(vfxWakeTimer && vfxWakeAt && vfxWakeAt <= target + 4) return;
    clearVfxWakeTimer();
    vfxWakeAt = target;
    vfxWakeTimer = setTimeout(function(){
      vfxWakeTimer = 0;
      vfxWakeAt = 0;
      scheduleRender(reason || 'vfx-static-hold-wake');
    }, delay);
  }

  function normalizePrimitive(effectId, recipeType, primitive, now){
    const p = Object.assign({}, primitive || {});
    p.id = p.id || ('vfxp:' + effectId + ':' + (nextId++));
    p.effectId = effectId;
    p.recipeType = recipeType;
    p.start = now + (Number(p.startOffset) || 0);
    p.duration = Math.max(1, Number(p.duration) || 360);
    p.easing = p.easing || 'out-cubic';
    p.layer = p.layer || 'effects';
    p.progress = 0;
    p.eased = 0;
    p.done = false;
    if(p.kind === 'cardMove' || p.kind === 'cardImpact' || p.kind === 'cardLift') primeMotionTexture(p);
    if(p.kind === 'numberPop') primeNumberPopSprite(p);
    return p;
  }

  function keepWithinBudgets(primitives){
    const counts = {cardMove:0, shockwaveRing:0, beam:0, numberPop:0};
    const kept = [];
    primitives.forEach(function(p){
      const kind = p && p.kind;
      if(MOTION_ONLY_BLOCKED_KINDS.has(kind)){
        droppedEffects++;
        return;
      }
      if(counts[kind] != null){
        counts[kind]++;
        const limit = kind === 'cardMove' ? VFX_BUDGET.maxCardMotions
          : kind === 'shockwaveRing' ? VFX_BUDGET.maxShockwaves
          : kind === 'beam' ? VFX_BUDGET.maxBeams
          : VFX_BUDGET.maxNumberPops;
        if(counts[kind] > limit){
          droppedEffects++;
          return;
        }
      }
      if(lowEffectsEnabled() && p.priority === 'low'){
        skippedLowPriorityEffects++;
        return;
      }
      kept.push(p);
    });
    return kept;
  }

  function play(type, payload, options){
    const recipeType = String(type || '').toUpperCase();
    // Normal card setting is intentionally instantaneous. Enforce retirement
    // at the director boundary too, so stale queues and older call sites cannot
    // resurrect the horizontal hand/deck-to-square animation.
    if(BOARD_PLACEMENT_RECIPES.has(recipeType)) return null;
    if(animationsOff() && !actionRecipeAllowedWhileAnimationsOff(recipeType, options || {})) return null;
    const recipes = window.FateVfxRecipes;
    if(!recipes || typeof recipes.expand !== 'function' || !recipes.has(recipeType)) return null;
    if(recipeType === 'FATE_GAIN' || recipeType === 'FATE_LOSS'){
      const p = payload || {};
      const rawDelta = Number(p.fateDelta != null ? p.fateDelta : p.delta);
      const amount = Math.max(1, Math.abs(Number(p.amount) || rawDelta || 1));
      const delta = Number.isFinite(rawDelta) && rawDelta !== 0
        ? rawDelta
        : recipeType === 'FATE_LOSS' ? -amount : amount;
      const adapter = window.FateMatchRendererAdapter;
      if(adapter && typeof adapter.presentFateDelta === 'function') {
        adapter.presentFateDelta(Object.assign({}, p, {delta}));
      }
    }
    const now = nowMs();
    const id = 'vfx:' + recipeType + ':' + (nextId++);
    let primitives = recipes.expand(recipeType, payload || {}) || [];
    if(reducedMotionEnabled()){
      primitives = primitives.filter(function(p){
        return ['screenShake', 'screenFlash'].indexOf(p.kind) < 0;
      }).map(function(p){
        const next = Object.assign({}, p);
        if(next.kind === 'cardMove' && !next.stationaryHold) {
          next.arc = 0;
          next.lift = Math.min(.16, Number(next.lift) || .16);
          next.duration = Math.min(Number(next.duration) || 320, 320);
        }
        return next;
      });
    }
    const normalized = keepWithinBudgets(primitives.map(function(p){ return normalizePrimitive(id, recipeType, p, now); }));
    normalized.forEach(function(p){
      if(p.kind === 'soundCue' && window.FateVfxAudioSync && typeof window.FateVfxAudioSync.playCue === 'function'){
        window.FateVfxAudioSync.playCue({
          cue:p.cue,
          at:p.start,
          volume:p.volume,
          pitch:p.pitch,
          priority:p.priority
        });
      }
    });
    const visualPrimitives = normalized.filter(function(p){ return p.kind !== 'soundCue'; });
    if(visualPrimitives.length){
      activeRecipes.push({id, type:recipeType, startedAt:now, payload:payload || {}, primitiveCount:visualPrimitives.length});
      activePrimitives = activePrimitives.concat(visualPrimitives);
      visualPrimitives.forEach(function(p){
        if(p.fracture && p.iid != null) {
          window.FateMatchRendererAdapter?.prepareDiscardSource?.(p.iid, p.duration);
        }
      });
    }
    recentRecipes.unshift({
      id,
      type:recipeType,
      at:Math.round(now),
      primitiveCount:normalized.length,
      payloadSummary:summarizePayload(payload)
    });
    recentRecipes = recentRecipes.slice(0, 18);
    if(visualPrimitives.length) scheduleRender('vfx-' + recipeType.toLowerCase());
    return id;
  }

  function queue(type, payload, options){
    const opts = options || {};
    const delay = Math.max(0, Number(opts.delay) || 0);
    if(!delay) return play(type, payload, options);
    const id = 'vfxq:' + String(type || '').toUpperCase() + ':' + (nextId++);
    setTimeout(function(){ play(type, payload, options); }, delay);
    return id;
  }

  function cancel(id){
    const key = String(id || '');
    const before = activePrimitives.length;
    activePrimitives = activePrimitives.filter(function(p){ return p.effectId !== key && p.id !== key; });
    activeRecipes = activeRecipes.filter(function(r){ return r.id !== key; });
    return before - activePrimitives.length;
  }

  function cancelForCard(iid){
    const key = String(iid == null ? '' : iid);
    if(!key) return 0;
    const before = activePrimitives.length;
    activePrimitives = activePrimitives.filter(function(p){ return String(p.iid == null ? '' : p.iid) !== key; });
    return before - activePrimitives.length;
  }

  function clear(){
    activeRecipes = [];
    activePrimitives = [];
    spawnedParticlePrimitiveIds.clear();
    dragPreview = null;
    clearVfxWakeTimer();
    if(window.FateVfxParticlePool && typeof window.FateVfxParticlePool.clear === 'function') window.FateVfxParticlePool.clear();
  }

  function summarizePayload(payload){
    const p = payload || {};
    return {
      iid:p.iid || p.targetIid || p.resultCardIid || '',
      card:p.card && p.card.name || p.targetCard && p.targetCard.name || p.resultCard && p.resultCard.name || '',
      tributes:Array.isArray(p.tributes) ? p.tributes.length : 0,
      amount:p.amount || 0
    };
  }

  function tick(now){
    const t = Number(now) || nowMs();
    const dt = lastTickAt ? t - lastTickAt : 16;
    lastTickAt = t;
    const active = [];
    activePrimitives.forEach(function(p){
      const raw = clamp((t - p.start) / p.duration, 0, 1);
      p.progress = raw;
      p.eased = ease(p.easing, raw);
      p.done = raw >= 1;
      if(t >= p.start && p.kind === 'particleBurst' && !spawnedParticlePrimitiveIds.has(p.id)){
        spawnedParticlePrimitiveIds.add(p.id);
        spawnParticleBurst(p);
      }
      if(!p.done || t < p.start) active.push(p);
      else if((p.kind === 'cardMove' || p.kind === 'cardDissolve' || p.kind === 'cardLift' || p.kind === 'cardFlip') && !p._finalDrawn) {
        p._finalDrawn = true;
        p.progress = 1;
        p.eased = ease(p.easing, 1);
        active.push(p);
      }
    });
    activePrimitives = active;
    activeRecipes = activeRecipes.filter(function(recipe){
      return activePrimitives.some(function(p){ return p.effectId === recipe.id; });
    });
    if(window.FateVfxParticlePool && typeof window.FateVfxParticlePool.tick === 'function') window.FateVfxParticlePool.tick(dt);
    return {
      activeRecipes:activeRecipes.length,
      activePrimitives:activePrimitives.length,
      activeParticles:window.FateVfxParticlePool && window.FateVfxParticlePool.active ? window.FateVfxParticlePool.active.length : 0
    };
  }

  function spawnParticleBurst(p){
    return 0;
  }

  function activeAtDraw(p){
    return p && p.progress >= 0 && p.progress <= 1 && nowMs() >= p.start;
  }

  function numberPopHoldEnd(p){
    const finalText = String(p && p.text || '');
    const isFateDelta = numberPopIsFateDelta(p, finalText);
    const countPortion = isFateDelta ? 0 : clamp(Number(p && p.countPortion) || .30, .08, .76);
    return clamp(Number(p && p.holdEnd) || (isFateDelta ? .72 : .68), countPortion + .04, .94);
  }

  function nextVfxFrameDelay(now){
    const particles = window.FateVfxParticlePool && window.FateVfxParticlePool.active ? window.FateVfxParticlePool.active.length : 0;
    if(particles > 0 || dragPreview) return 0;
    if(!activePrimitives.length) return Infinity;
    let nextDelay = Infinity;
    for(let i = 0; i < activePrimitives.length; i++){
      const p = activePrimitives[i];
      if(!p) continue;
      const start = Number(p.start) || 0;
      const duration = Math.max(1, Number(p.duration) || 1);
      if(now < start){
        nextDelay = Math.min(nextDelay, start - now);
        continue;
      }
      if(p.layer === 'audio' || p.layer === 'control' || p.kind === 'particleBurst'){
        nextDelay = Math.min(nextDelay, Math.max(16, start + duration - now));
        continue;
      }
      return 0;
    }
    return nextDelay;
  }

  function activeScreenShakeOffset(){
    let x = 0;
    let y = 0;
    activePrimitives.forEach(function(p){
      if(!p || p.kind !== 'screenShake' || !activeAtDraw(p) || reducedMotionEnabled()) return;
      const amp = (Number(p.amplitude) || 4) * (1 - p.progress);
      const pulse = Math.sin(p.progress * Math.PI * 18);
      x += pulse * amp;
      y += Math.cos(p.progress * Math.PI * 14) * amp * .55;
    });
    return {x, y};
  }

  function drawCardBack(ctx, r){
    if(!ctx || !r) return;
    primeMotionCardBackImage();
    ctx.save();
    if(motionCardBackImage && motionCardBackImage.complete && motionCardBackImage.naturalWidth > 0){
      rounded(ctx, r.x, r.y, r.w, r.h, Math.max(7, r.w * .055));
      ctx.clip();
      ctx.drawImage(motionCardBackImage, r.x, r.y, r.w, r.h);
      ctx.restore();
      return;
    }
    const grd = ctx.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
    grd.addColorStop(0, '#1b1f2d');
    grd.addColorStop(.5, '#10131d');
    grd.addColorStop(1, '#312416');
    ctx.fillStyle = grd;
    rounded(ctx, r.x, r.y, r.w, r.h, Math.max(7, r.w * .055));
    ctx.fill();
    ctx.strokeStyle = 'rgba(247,210,116,.82)';
    ctx.lineWidth = Math.max(1.2, r.w * .018);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,232,154,.88)';
    ctx.font = '900 ' + Math.max(18, Math.round(r.w * .24)) + 'px Cinzel, Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('FE', r.x + r.w / 2, r.y + r.h / 2);
    ctx.restore();
  }

  function rounded(ctx, x, y, w, h, radius){
    const r = Math.min(radius || 8, w / 2, h / 2);
    ctx.beginPath();
    if(ctx.roundRect) ctx.roundRect(x, y, w, h, r);
    else {
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
    }
  }

  function drawCard(ctx, card, r, options){
    const opts = options || {};
    if(!ctx || !r) return;
    if(opts.faceDown || !card){
      drawCardBack(ctx, r);
      return;
    }
    const visual = (card && card.visual) || card;
    const textureSize = rect(opts.textureSize) || r;
    const cache = window.FateCardTextureCache;
    const textureOptions = {
      visual,
      dpr:Number(opts.textureDpr) || Math.min(1.5, Math.max(1, window.devicePixelRatio || 1)),
      preferFullArt:true,
      fitMode:opts.fitMode || 'cover',
      source:'vfx-card',
      onChange:function(){ scheduleRender('vfx-texture-ready'); }
    };
    let texture = null;
    if(cache && typeof cache.getBaseCardTexture === 'function'){
      if((opts.readyOnly || actionAnimationActive()) && typeof cache.peekBaseCardTexture === 'function'){
        texture = cache.peekBaseCardTexture(card, {w:textureSize.w, h:textureSize.h}, textureOptions);
        if(!(texture && texture.loaded && texture.canvas && !texture.failed) && typeof cache.findReadyBaseCardTexture === 'function'){
          const fallbackTexture = cache.findReadyBaseCardTexture(card, {w:textureSize.w, h:textureSize.h}, textureOptions);
          if(fallbackTexture && fallbackTexture.loaded && fallbackTexture.canvas && !fallbackTexture.failed) {
            texture = fallbackTexture;
            if(actionAnimationActive()) {
              noteActionEvent('texture-reuse-rescaled', {
                stage:'draw-card',
                iid:card && card.iid,
                cardName:card && card.name,
                requestedSize:{w:Math.round(textureSize.w || 0), h:Math.round(textureSize.h || 0)},
                reusedSize:{w:Math.round(fallbackTexture.width || 0), h:Math.round(fallbackTexture.height || 0)}
              });
            }
          }
        }
        if(actionAnimationActive() && !(texture && texture.loaded && texture.canvas && !texture.failed)){
          noteActionEvent('texture-miss', {
            stage:'draw-card',
            iid:card && card.iid,
            cardName:card && card.name,
            textureSize:{w:Math.round(textureSize.w || 0), h:Math.round(textureSize.h || 0)}
          });
        }
      } else {
        texture = cache.getBaseCardTexture(card, {w:textureSize.w, h:textureSize.h}, textureOptions);
      }
    }
    if(texture && texture.loaded && texture.canvas){
      try {
        ctx.save();
        rounded(ctx, r.x, r.y, r.w, r.h, Math.max(7, r.w * .055));
        ctx.clip();
        ctx.drawImage(texture.canvas, r.x, r.y, r.w, r.h);
        ctx.restore();
        return;
      } catch(e) {
        try { ctx.restore(); } catch(_e) {}
      }
    }
    ctx.save();
    const grd = ctx.createLinearGradient(r.x, r.y, r.x + r.w, r.y + r.h);
    grd.addColorStop(0, '#20293d');
    grd.addColorStop(1, '#10131d');
    ctx.fillStyle = grd;
    rounded(ctx, r.x, r.y, r.w, r.h, Math.max(7, r.w * .055));
    ctx.fill();
    ctx.strokeStyle = 'rgba(247,210,116,.7)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,244,204,.86)';
    ctx.font = '800 ' + Math.max(11, Math.round(r.w * .11)) + 'px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(visual && visual.name || 'Card').slice(0, 18), r.x + r.w / 2, r.y + r.h / 2);
    ctx.restore();
  }

  function stableMotionTextureSize(p, fallback){
    const from = rect(p && p.fromRect);
    const to = rect(p && p.toRect);
    const base = rect(p && (p.textureRect || p.rect)) || to || from || fallback;
    if(!base) return fallback;
    const textureScale = clamp(Math.max(
      1,
      Math.abs(finiteNumber(p && p.textureScale, 1)),
      Math.abs(finiteNumber(p && p.startScale, 1)),
      Math.abs(finiteNumber(p && p.scale, 1)),
      Math.abs(finiteNumber(p && p.endScale, 1))
    ), 1, MOTION_LANGUAGE.maxTextureScale);
    const w = Math.max(
      1,
      Math.round(Math.max(Number(base.w) || 0, from ? from.w : 0, to ? to.w : 0) * textureScale)
    );
    const h = Math.max(
      1,
      Math.round(Math.max(Number(base.h) || 0, from ? from.h : 0, to ? to.h : 0) * textureScale)
    );
    return {x:0, y:0, w, h};
  }

  function primeMotionTexture(p){
    if(!p || !p.card || p.faceDown) return;
    if(!window.FateCardTextureCache || typeof window.FateCardTextureCache.getBaseCardTexture !== 'function') return;
    const size = stableMotionTextureSize(p, rect(p.toRect || p.rect || p.fromRect));
    if(!size) return;
    p.textureSize = size;
    try {
      window.FateCardTextureCache.getBaseCardTexture(p.card, {w:size.w, h:size.h}, {
        visual:(p.card && p.card.visual) || p.card,
        dpr:Math.min(1.5, Math.max(1, window.devicePixelRatio || 1)),
        preferFullArt:true,
        fitMode:p.fitMode || (p.keepInFrame ? 'contain' : 'cover'),
        source:'vfx-card-prime',
        onChange:function(){ scheduleRender('vfx-texture-ready'); }
      });
    } catch(e) {}
  }

  function preflightMotionTextures(type, payload, options){
    const cache = window.FateCardTextureCache;
    const recipes = window.FateVfxRecipes;
    const recipeType = String(type || '').toUpperCase();
    const out = {
      ready:true,
      recipeType,
      total:0,
      readyCount:0,
      pending:0,
      failed:0,
      missing:[]
    };
    if(!cache || typeof cache.getBaseCardTexture !== 'function') {
      out.ready = false;
      out.reason = 'texture-cache-unavailable';
      return out;
    }
    if(!recipes || typeof recipes.expand !== 'function' || !recipes.has(recipeType)) return out;
    const opts = options || {};
    const primitives = recipes.expand(recipeType, payload || {}) || [];
    primitives.forEach(function(p){
      if(!p || !p.card || p.faceDown) return;
      if(['cardMove','cardImpact','cardLift','cardFlip','cardSummon'].indexOf(p.kind) < 0) return;
      const size = stableMotionTextureSize(p, rect(p.toRect || p.rect || p.fromRect));
      if(!size) return;
      out.total++;
      p.textureSize = size;
      let rec = null;
      try {
        rec = cache.getBaseCardTexture(p.card, {w:size.w, h:size.h}, {
          visual:(p.card && p.card.visual) || p.card,
          dpr:Number(opts.dpr) || Math.min(1.5, Math.max(1, window.devicePixelRatio || 1)),
          preferFullArt:true,
          fitMode:p.fitMode || (p.keepInFrame ? 'contain' : 'cover'),
          source:opts.source || 'vfx-card-preflight',
          onChange:function(){ scheduleRender('vfx-texture-ready'); }
        });
      } catch(e) {
        rec = null;
      }
      let readyRec = rec && rec.loaded && rec.canvas && !rec.failed ? rec : null;
      if(!readyRec && typeof cache.findReadyBaseCardTexture === 'function'){
        try {
          readyRec = cache.findReadyBaseCardTexture(p.card, {w:size.w, h:size.h}, {
            visual:(p.card && p.card.visual) || p.card,
            dpr:Number(opts.dpr) || Math.min(1.5, Math.max(1, window.devicePixelRatio || 1)),
            preferFullArt:true,
            fitMode:p.fitMode || (p.keepInFrame ? 'contain' : 'cover')
          });
        } catch(e) { readyRec = null; }
      }
      if(readyRec) out.readyCount++;
      else {
        out.ready = false;
        if(rec && rec.pending) out.pending++;
        else if(rec && rec.failed) out.failed++;
        out.missing.push({
          iid:p.card && p.card.iid,
          cardName:p.card && p.card.name,
          pending:!!(rec && rec.pending),
          failed:!!(rec && rec.failed),
          size:{w:Math.round(size.w || 0), h:Math.round(size.h || 0)}
        });
      }
    });
    return out;
  }

  function drawGlowRect(ctx, r, color, alpha){
    if(!ctx || !r) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.shadowColor = color || 'rgba(255,220,120,1)';
    ctx.shadowBlur = lowEffectsEnabled() ? 0 : Math.max(14, r.w * .18);
    ctx.strokeStyle = color || 'rgba(255,220,120,.8)';
    ctx.lineWidth = Math.max(2, r.w * .025);
    rounded(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, Math.max(8, r.w * .06));
    ctx.stroke();
    ctx.restore();
  }

  function drawCardMotionShadow(ctx, r, raw, liftAmount){
    if(!ctx || !r) return;
    const lift = clamp(Number(liftAmount) || 0, 0, 1);
    const alpha = Math.max(.10, .28 - lift * .12) * (1 - Math.max(0, Math.abs(raw - .5) - .42) * 2);
    const shadowW = r.w * (1.04 + lift * .22);
    const shadowH = Math.max(6, r.h * (.075 + lift * .025));
    const x = r.x + r.w / 2;
    const y = r.y + r.h - shadowH * .22 + lift * r.h * .10;
    ctx.save();
    ctx.globalAlpha = clamp(alpha, 0, .34);
    ctx.fillStyle = 'rgba(0,0,0,.34)';
    ctx.beginPath();
    ctx.ellipse(x, y, shadowW / 2, shadowH / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawPrimitive(ctx, p, metrics){
    if(!ctx || !p || !activeAtDraw(p)) return;
    const t = p.eased;
    if(p.kind === 'boardDim'){
      const alpha = (Number(p.alpha) || .24) * Math.sin(Math.PI * p.progress);
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,' + clamp(alpha, 0, .65) + ')';
      ctx.fillRect(0, 0, metrics.cssW, metrics.cssH);
      ctx.restore();
      return;
    }
    if(p.kind === 'screenFlash'){
      if(lowEffectsEnabled() && p.priority !== 'high') return;
      const alpha = (Number(p.alpha) || .14) * (1 - p.progress);
      ctx.save();
      ctx.fillStyle = p.color || 'rgba(255,255,255,1)';
      ctx.globalAlpha = clamp(alpha, 0, .4);
      ctx.fillRect(0, 0, metrics.cssW, metrics.cssH);
      ctx.restore();
      return;
    }
    if(p.kind === 'spotlight'){
      const r = rect(p.rect);
      if(!r) return;
      const c = center(r);
      const radius = Math.max(r.w, r.h) + (Number(p.feather) || 50);
      const alpha = .26 * Math.sin(Math.PI * p.progress);
      ctx.save();
      const grd = ctx.createRadialGradient(c.x, c.y, Math.max(10, Math.min(r.w, r.h) * .35), c.x, c.y, radius);
      grd.addColorStop(0, 'rgba(255,232,160,' + alpha + ')');
      grd.addColorStop(.52, 'rgba(255,232,160,' + alpha * .22 + ')');
      grd.addColorStop(1, 'rgba(255,232,160,0)');
      ctx.fillStyle = grd;
      ctx.fillRect(c.x - radius, c.y - radius, radius * 2, radius * 2);
      ctx.restore();
      return;
    }
    if(p.kind === 'cardGlow' || p.kind === 'pilePulse' || p.kind === 'handFanPulse'){
      const r = rect(p.rect);
      drawGlowRect(ctx, r, p.color, Math.sin(Math.PI * p.progress));
      return;
    }
    if(p.kind === 'cardTrail'){
      const from = rect(p.fromRect);
      const to = rect(p.toRect);
      if(!from || !to) return;
      const steps = Math.max(2, Math.min(8, Number(p.steps) || 5));
      ctx.save();
      for(let i = 0; i < steps; i++){
        const f = (i + 1) / (steps + 1);
        const rr = lerpRect(from, to, Math.max(0, t - f * .08));
        if(!rr) continue;
        ctx.globalAlpha = (1 - f) * .22 * Math.sin(Math.PI * p.progress);
        drawGlowRect(ctx, rr, p.color || 'rgba(255,225,120,.78)', 1);
      }
      ctx.restore();
      return;
    }
    if(p.kind === 'shockwaveRing'){
      const rs = Number(p.radiusStart) || 8;
      const re = Number(p.radiusEnd) || 80;
      const radius = lerp(rs, re, t);
      const alpha = 1 - p.progress;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = p.color || 'rgba(255,225,120,.9)';
      ctx.lineWidth = (Number(p.lineWidth) || 3) * (1 - p.progress * .45);
      if(p.glow && !lowEffectsEnabled()){
        ctx.shadowColor = p.color || 'rgba(255,225,120,1)';
        ctx.shadowBlur = 18;
      }
      ctx.beginPath();
      ctx.arc(Number(p.x) || 0, Number(p.y) || 0, radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return;
    }
    if(p.kind === 'beam'){
      const from = p.from || center(p.fromRect);
      const to = p.to || center(p.toRect);
      const pulse = .55 + Math.sin(p.progress * Math.PI) * .45;
      ctx.save();
      ctx.globalAlpha = (1 - Math.abs(p.progress - .5) * 1.2);
      ctx.strokeStyle = p.color || 'rgba(120,210,255,.9)';
      ctx.lineWidth = (Number(p.width) || 5) * pulse;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(lerp(from.x, to.x, t), lerp(from.y, to.y, t));
      ctx.stroke();
      ctx.restore();
      return;
    }
    if(p.kind === 'statusIconPop'){
      const r = rect(p.rect);
      if(!r) return;
      const text = String(p.text || '');
      const fade = Math.sin(Math.PI * p.progress);
      const hold = p.progress > .16 && p.progress < .78 ? 1 : fade;
      const fontSize = Math.max(12, Math.min(18, Math.round(r.w * .05)));
      const boxW = Math.max(250, Math.min(470, text.length * fontSize * .62 + 62));
      const boxH = Math.max(48, fontSize + 30);
      const x = r.x + r.w / 2 - boxW / 2;
      const y = r.y + r.h * .20 - boxH / 2 - (Number(p.rise) || 18) * p.progress;
      ctx.save();
      ctx.globalAlpha = clamp(hold, 0, 1);
      roundedPath(ctx, x, y, boxW, boxH, 7);
      const bg = ctx.createLinearGradient(x, y, x, y + boxH);
      bg.addColorStop(0, 'rgba(20,18,28,.98)');
      bg.addColorStop(.46, 'rgba(8,9,16,.98)');
      bg.addColorStop(1, 'rgba(2,3,8,.96)');
      ctx.shadowColor = p.color || 'rgba(255,158,165,.62)';
      ctx.shadowBlur = 18;
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.lineWidth = 1.55;
      ctx.strokeStyle = p.color || 'rgba(255,158,165,.86)';
      ctx.stroke();
      ctx.save();
      ctx.globalAlpha = .72;
      ctx.strokeStyle = 'rgba(255,238,176,.42)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + 16, y + 9);
      ctx.lineTo(x + 58, y + 9);
      ctx.moveTo(x + boxW - 58, y + boxH - 9);
      ctx.lineTo(x + boxW - 16, y + boxH - 9);
      ctx.stroke();
      ctx.restore();
      ctx.fillStyle = p.color || '#ff9ea5';
      ctx.font = '800 ' + fontSize + 'px Cinzel, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0,0,0,.88)';
      ctx.shadowBlur = 5;
      ctx.fillText(text, x + boxW / 2, y + boxH / 2 + 1, boxW - 28);
      ctx.restore();
      return;
    }
    if(p.kind === 'numberPop'){
      const spec = p._numberPopSpec || numberPopSpec(p);
      if(!spec) return;
      const r = spec.rect;
      const finalText = spec.text;
      const isFateDelta = spec.isFateDelta;
      const isLoss = spec.isLoss;
      const sign = p.sign != null ? String(p.sign) : (isLoss ? '-' : (/^\+/.test(finalText) ? '+' : ''));
      const targetValue = Math.max(0, Math.abs(Number(p.endValue != null ? p.endValue : finalText.replace(/[^\d.-]/g, '')) || 0));
      const countPortion = isFateDelta ? 0 : clamp(Number(p.countPortion) || .30, .08, .76);
      const holdEnd = clamp(Number(p.holdEnd) || (isFateDelta ? .72 : .68), countPortion + .04, .94);
      let shownText = finalText;
      let finalEmphasis = 0;
      if(isFateDelta && targetValue > 0 && countPortion > 0){
        const countT = clamp(p.progress / countPortion, 0, 1);
        const shown = Math.max(1, Math.min(targetValue, Math.floor(1 + Math.max(0, targetValue - 1) * countT)));
        finalEmphasis = countT >= 1
          ? Math.max(0, 1 - clamp((p.progress - countPortion) / Math.max(.001, Number(p.emphasisPortion) || .16), 0, 1))
          : 0;
        shownText = sign + shown;
      }
      const enter = clamp(p.progress / .12, 0, 1);
      const exit = p.progress > holdEnd ? clamp((p.progress - holdEnd) / Math.max(.001, 1 - holdEnd), 0, 1) : 0;
      const alpha = isFateDelta ? clamp(enter * (1 - exit), 0, 1) : Math.sin(Math.PI * p.progress);
      const lift = Number(p.rise) || (isFateDelta ? Math.max(18, r.h * .16) : 38);
      const x = isFateDelta ? (r.x + r.w * .86) : (r.x + r.w / 2);
      const yBase = isFateDelta ? (r.y + Math.max(12, r.h * .06)) : (r.y + r.h * .22);
      const y = isFateDelta
        ? yBase - lift * clamp(p.progress * .92, 0, 1)
        : yBase - lift * Math.max(0, exit - .08) / .92;
      const scale = isFateDelta
        ? 1
        : (1 + Math.sin(Math.PI * p.progress) * .12);
      const color = spec.color;
      const fontSize = spec.fontSize;
      const padX = Math.max(7, fontSize * .30);
      const boxW = Math.max(fontSize * 1.62, shownText.length * fontSize * .54 + padX * 2);
      const boxH = Math.max(fontSize * 1.02, fontSize + 6);
      const lineWidth = spec.lineWidth;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      if(isFateDelta){
        const sprite = shownText === finalText
          ? (p._numberPopSprite || (p._numberPopSprite = numberSprite(shownText, color, fontSize, lineWidth)))
          : numberSprite(shownText, color, fontSize, lineWidth);
        if(sprite && sprite.canvas) {
          ctx.drawImage(sprite.canvas, -sprite.w / 2, -sprite.h / 2, sprite.w, sprite.h);
        }
      } else {
        ctx.fillStyle = color;
        ctx.strokeStyle = 'rgba(0,0,0,.64)';
        ctx.lineWidth = lineWidth;
        ctx.shadowBlur = 0;
        ctx.font = '900 ' + fontSize + 'px system-ui, "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.strokeText(shownText, 0, 0);
        ctx.fillText(shownText, 0, 0);
      }
      ctx.restore();
      return;
    }
    if(p.kind === 'cardMove' && (p.fracture || p.consolidationStyle)){
      const r=rect(p.fracture?p.fromRect:p.toRect);if(!r)return;
      // Capture once: all fragments and movement frames reuse this texture.
      if(!p._approvedTexture){
        const texture=document.createElement('canvas'),dpr=Math.min(1.5,window.devicePixelRatio||1);
        texture.width=Math.ceil(r.w*dpr);texture.height=Math.ceil(r.h*dpr);const capture=texture.getContext('2d');
        if(!capture)return;capture.scale(dpr,dpr);drawCard(capture,p.card,{x:0,y:0,w:r.w,h:r.h},{faceDown:p.faceDown,textureSize:p.textureSize||stableMotionTextureSize(p,r)});p._approvedTexture=texture;
      }
      window.FateApprovedCardMotion.draw(ctx,p,p._approvedTexture);
      return;
    }
    if(p.kind === 'cardMove' || p.kind === 'cardDissolve' || p.kind === 'cardLift'){
      const raw = clamp(Number(p.progress) || 0, 0, 1);
      const holdPortion = p.kind === 'cardMove' ? clamp((Number(p.holdMs) || 0) / Math.max(1, Number(p.duration) || 1), 0, .38) : 0;
      const moveRaw = holdPortion ? clamp(raw / Math.max(.001, 1 - holdPortion), 0, 1) : raw;
      const moveEase = holdPortion ? ease(p.easing || 'out-cubic', moveRaw) : t;
      let rr = p.kind === 'cardMove' ? cardMoveRect(p, moveRaw, moveEase) : lerpRect(p.fromRect, p.toRect, t);
      if(!rr) rr = rect(p.rect);
      if(!rr) return;
      const liftFactor = p.kind === 'cardLift' ? (Number(p.lift) || .18) : (Number(p.lift) || .35);
      if(p.kind !== 'cardMove'){
        const lift = Math.sin(Math.PI * raw) * liftFactor * Math.max(20, rr.h * .34);
        const arc = Math.sin(Math.PI * raw) * (Number(p.arc) || 0) * Math.max(20, rr.h * .22);
        rr.y -= lift + arc;
      }
      const settleStart = clamp(1 - ((Number(p.settleMs) || 0) / Math.max(1, Number(p.duration) || 1)), .52, 1);
      const settleT = raw > settleStart ? clamp((raw - settleStart) / Math.max(.001, 1 - settleStart), 0, 1) : 0;
      const fromForMotion = rect(p.fromRect) || rect(p.rect) || rr;
      const toForMotion = rect(p.toRect) || rect(p.rect) || rr;
      const fromC = center(fromForMotion);
      const toC = center(toForMotion);
      const dx = toC.x - fromC.x;
      const dy = toC.y - fromC.y;
      const bankSign = Math.abs(dx) >= Math.abs(dy) ? (dx >= 0 ? 1 : -1) : (dy >= 0 ? -1 : 1);
      let rotation = lerp(
        (Number(p.startRotate) || 0),
        (Number(p.endRotate) || 0),
        t
      ) * Math.PI / 180 + (Number(p.rotate) || 0) * Math.PI / 180 * Math.sin(Math.PI * raw) * (1 - settleT * .7);
      if(p.bank) rotation += bankSign * Number(p.bank) * Math.PI / 180 * Math.sin(Math.PI * moveRaw) * (1 - settleT * .45);
      if(p.wobble && settleT > 0) rotation += Number(p.wobble) * Math.PI / 180 * Math.sin(settleT * Math.PI * 5) * (1 - settleT);
      const startScale = finiteNumber(p.startScale, 1);
      const peakScale = finiteNumber(p.scale, 1);
      const endScale = finiteNumber(p.endScale, 1);
      let scale = lerp(startScale, peakScale, Math.sin(Math.PI * raw));
      if(raw > .72) scale = lerp(scale, endScale, clamp((raw - .72) / .28, 0, 1));
      if(p.settleMs) scale += Math.sin(Math.PI * settleT) * .018;
      let scaleX = scale;
      let scaleY = scale;
      // A travelling flip shares the movement clock, so it finishes before
      // the reveal hold. Hidden opponent cards stay hidden on both sides.
      let motionFaceDown = p.faceDown;
      if(p.kind === 'cardMove' && Number.isFinite(p.flipStart) && Number.isFinite(p.flipEnd)){
        const turn = lerp(p.flipStart, p.flipEnd, ease('in-out-cubic', moveRaw)) * Math.PI / 180;
        const facing = Math.cos(turn);
        scaleX *= Math.max(.035, Math.abs(facing));
        motionFaceDown = !!p.faceDown || facing < 0;
      }
      const skewPulse = Math.sin(Math.PI * raw) * (1 - settleT * .65);
      const skewX = Math.tan((Number(p.skewX) || 0) * Math.PI / 180) * skewPulse;
      const skewY = Math.tan((Number(p.skewY) || 0) * Math.PI / 180) * skewPulse;
      if(p.launchSquash && raw < .22){
        const q = Math.sin(Math.PI * clamp(raw / .22, 0, 1)) * Number(p.launchSquash);
        scaleX += q;
        scaleY -= q * .45;
      }
      if(p.landSquash && settleT > 0){
        const q = Math.sin(Math.PI * settleT) * Number(p.landSquash);
        scaleX += q;
        scaleY -= q * .55;
      }
      if(p.keepInFrame){
        rr = keepTransformedRectInFrame(
          rr,
          scaleX,
          scaleY,
          rotation,
          metrics,
          Number.isFinite(Number(p.safeMargin)) ? Number(p.safeMargin) : 10,
          Number.isFinite(Number(p.safeBottomMargin)) ? Number(p.safeBottomMargin) : 28
        );
      }
      ctx.save();
      let alpha = 1;
      if(p.fadeIn) alpha *= clamp(raw / .18, 0, 1);
      if(p.fadeOutLate) alpha *= raw < .58 ? 1 : Math.max(0, 1 - ((raw - .58) / .42));
      else if(p.kind === 'cardDissolve' || p.fadeOut) alpha *= Math.max(0, 1 - raw);
      ctx.globalAlpha = alpha;
      if(p.kind === 'cardMove' && !p.noShadow) drawCardMotionShadow(ctx, rr, raw, Math.sin(Math.PI * raw));
      ctx.translate(rr.x + rr.w / 2, rr.y + rr.h / 2);
      ctx.rotate(rotation);
      if(skewX || skewY) ctx.transform(1, skewY, skewX, 1, 0, 0);
      ctx.scale(scaleX, scaleY);
      drawCard(ctx, p.card, {x:-rr.w / 2, y:-rr.h / 2, w:rr.w, h:rr.h}, {faceDown:motionFaceDown, textureSize:p.textureSize || stableMotionTextureSize(p, rr), fitMode:p.fitMode || (p.keepInFrame ? 'contain' : 'cover')});
      ctx.restore();
      return;
    }
    if(p.kind === 'cardFlip' || p.kind === 'cardSummon'){
      const r = rect(p.rect || p.toRect || p.fromRect);
      if(!r) return;
      const raw = clamp(Number(p.progress) || 0, 0, 1);
      const orbit = p.kind === 'cardFlip' && p.orbitReveal;
      const frames = [[0,0,0,0,1],[.25,-20,-12,25,1.08],[.55,90,8,30,1.18],[.8,195,5,8,1],[1,180,0,0,1]];
      const frameIndex = Math.min(3, Math.max(0, frames.findIndex((f,i)=>i<4 && raw>=f[0] && raw<=frames[i+1][0])));
      const a = frames[frameIndex], b = frames[frameIndex+1];
      const t = ease('in-out-cubic', clamp((raw-a[0])/(b[0]-a[0]),0,1));
      const sample = col => a[col]+(b[col]-a[col])*t;
      const turn = orbit ? sample(1)/180 : p.kind === 'cardFlip' ? ease(p.easing || 'in-out-cubic', raw) : raw;
      const pulse = Math.sin(Math.PI * raw);
      const sx = p.kind === 'cardFlip' ? Math.max(.035, Math.abs(Math.cos(Math.PI * turn))) : (.82 + pulse * .24);
      const scalePulse = p.kind === 'cardFlip' ? (Number(p.scalePulse) || .028) : 0;
      const lift = orbit ? sample(3)*r.h/180 : p.kind === 'cardFlip' ? pulse * (Number(p.lift) || .032) * Math.max(16, r.h * .34) : 0;
      const rotation = (orbit ? sample(2) : p.kind === 'cardFlip' ? Math.sin(Math.PI * 2 * raw) * (Number(p.rotate) || 0) : 0)*Math.PI/180;
      const flipEndsFaceDown = !!(p.faceDownEnd || p.endFaceDown);
      const revealAt = Math.max(.5, Math.min(.86, Number(p.revealAt) || .68));
      if(orbit){
        ctx.save();
        ctx.globalAlpha = Math.sin(Math.PI*raw)*.7;
        ctx.strokeStyle = '#ddbb73';
        ctx.lineWidth = 2;
        ctx.shadowColor = '#ecc971'; ctx.shadowBlur = 18;
        ctx.beginPath();
        ctx.arc(r.x+r.w/2,r.y+r.h/2, r.w*(.3+raw*.8),0,Math.PI*2);
        ctx.stroke(); ctx.restore();
      }
      ctx.save();
      ctx.globalAlpha = p.kind === 'cardSummon' ? Math.sin(Math.PI * Math.min(1, raw + .18)) : 1;
      if(p.kind === 'cardFlip') drawCardMotionShadow(ctx, {x:r.x, y:r.y - lift, w:r.w, h:r.h}, raw, pulse * .42);
      ctx.translate(r.x + r.w / 2, r.y + r.h / 2 - lift);
      ctx.rotate(rotation);
      ctx.scale(sx * (orbit ? sample(4) : 1 + scalePulse * pulse), orbit ? sample(4) : (.985 + pulse * .025) * (1 + scalePulse * .36 * pulse));
      drawCard(ctx, p.card, {x:-r.w / 2, y:-r.h / 2, w:r.w, h:r.h}, {
        faceDown:p.kind === 'cardFlip' && (flipEndsFaceDown ? turn >= (1 - revealAt) : p.startFaceDown !== false && turn < (orbit ? .5 : revealAt)),
        textureSize:p.textureSize || stableMotionTextureSize(p, r)
      });
      ctx.restore();
      if(!p.noGlow) drawGlowRect(ctx, r, p.color || 'rgba(255,232,150,.82)', pulse * .8);
      return;
    }
    if(p.kind === 'cardImpact'){
      const r = rect(p.rect || p.targetRect || p.toRect);
      if(!r) return;
      const amp = Number(p.amplitude) || .055;
      const hit = Math.sin(Math.PI * p.progress);
      const settle = Math.sin(Math.PI * Math.min(1, p.progress * 1.45));
      const sx = 1 + amp * hit;
      const sy = 1 - amp * .55 * settle;
      ctx.save();
      ctx.translate(r.x + r.w / 2, r.y + r.h / 2);
      ctx.scale(sx, sy);
      if(p.card || p.faceDown) {
        drawCard(ctx, p.card || null, {x:-r.w / 2, y:-r.h / 2, w:r.w, h:r.h}, {faceDown:p.faceDown, textureSize:p.textureSize || stableMotionTextureSize(p, r)});
      } else {
        const rr = {x:-r.w / 2, y:-r.h / 2, w:r.w, h:r.h};
        roundedPath(ctx, rr.x + 2, rr.y + 2, Math.max(1, rr.w - 4), Math.max(1, rr.h - 4), Math.max(6, rr.w * .045));
        ctx.globalAlpha = Math.max(.18, .44 * (1 - p.progress));
        ctx.strokeStyle = p.color || 'rgba(255,232,150,.62)';
        ctx.lineWidth = Math.max(1.5, Math.min(3.5, rr.w * .018));
        ctx.stroke();
      }
      ctx.restore();
      return;
    }
    if(p.kind === 'cardShake'){
      const r = rect(p.rect);
      if(!r) return;
      const amp = (Number(p.amplitude) || 5) * (1 - p.progress);
      drawGlowRect(ctx, {x:r.x + Math.sin(p.progress * Math.PI * 12) * amp, y:r.y, w:r.w, h:r.h}, 'rgba(255,95,95,.8)', Math.sin(Math.PI * p.progress));
    }
  }

  function drawDragPreview(ctx){
    if(!ctx || !dragPreview) return false;
    const r = rect(dragPreview.rect);
    if(!r) return false;
    const scale = Number(dragPreview.scale) || 1;
    const w = r.w * scale;
    const h = r.h * scale;
    const cardRect = {x:-w / 2, y:-h / 2, w, h};
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.translate(r.x + r.w / 2, r.y + r.h / 2);
    const settledBoardCard = dragPreview.phase7OptimisticDragSet === true || dragPreview.settledBoardCard === true;
    ctx.rotate((settledBoardCard ? 0 : (dragPreview.invalid ? -2 : 1.2)) * Math.PI / 180);
    if(!settledBoardCard) drawCardMotionShadow(ctx, cardRect, .32, .18);
    drawCard(ctx, dragPreview.card, cardRect, {
      textureDpr:1.5,
      textureSize:{x:0, y:0, w:132, h:184},
      readyOnly:false
    });
    ctx.restore();
    return true;
  }

  function draw(options){
    const opts = options || {};
    const started = nowMs();
    if(animationsOff()){
      activePrimitives = activePrimitives.filter(function(p){
        return p && ANIMATIONS_OFF_ALLOWED_RECIPES.has(p.recipeType);
      });
      activeRecipes = activeRecipes.filter(function(r){
        return r && ANIMATIONS_OFF_ALLOWED_RECIPES.has(r.type);
      });
    }
    const metrics = {
      cssW:Number(opts.cssW) || 1,
      cssH:Number(opts.cssH) || 1,
      dpr:Number(opts.dpr) || 1
    };
    const frame = tick(started);
    const effectsCtx = opts.effectsCtx || null;
    const particleCtx = opts.particleCtx || null;
    const topEffectsCtx = opts.topEffectsCtx || null;
    const aboveBoard = p => !!(topEffectsCtx && (p.fracture || p.consolidationStyle || ['PLAY_CARD','DECK_TO_BOARD','SET_CONFIRM','SET_DRAG_LAND'].includes(p.recipeType)));
    const shake = activeScreenShakeOffset();
    let drewTop = false;
    if(effectsCtx){
      effectsCtx.save();
      effectsCtx.translate(shake.x, shake.y);
      activePrimitives.forEach(function(p){
        if(p.layer === 'audio' || p.layer === 'control' || p.layer === 'top' || aboveBoard(p) || p.kind === 'particleBurst' || p.kind === 'screenShake') return;
        drawPrimitive(effectsCtx, p, metrics);
      });
      drawDragPreview(effectsCtx);
      effectsCtx.restore();
    }
    if(topEffectsCtx){
      topEffectsCtx.save();
      topEffectsCtx.translate(shake.x, shake.y);
      activePrimitives.forEach(function(p){
        if(p.layer !== 'top' && !aboveBoard(p)) return;
        drewTop = true;
        topEffectsCtx.save();
        if(aboveBoard(p) && opts.boardViewport){
          const v=opts.boardViewport;
          topEffectsCtx.translate(v.x,v.y);topEffectsCtx.scale(v.sx,v.sy);
        }
        drawPrimitive(topEffectsCtx, p, metrics);
        topEffectsCtx.restore();
      });
      topEffectsCtx.restore();
    }
    if(particleCtx && window.FateVfxParticlePool && typeof window.FateVfxParticlePool.draw === 'function'){
      window.FateVfxParticlePool.draw(particleCtx);
    }
    draws++;
    lastVfxMs = nowMs() - started;
    maxVfxMs = Math.max(maxVfxMs, lastVfxMs);
    vfxMsSamples.push(lastVfxMs);
    while(vfxMsSamples.length > 36) vfxMsSamples.shift();
    if(hasActiveEffects()){
      const nextDelay = nextVfxFrameDelay(started);
      if(nextDelay <= 0){
        clearVfxWakeTimer();
        scheduleRender('vfx-animation');
      } else if(Number.isFinite(nextDelay)){
        armVfxWakeTimer(nextDelay, 'vfx-static-hold-wake');
      }
    } else {
      clearVfxWakeTimer();
    }
    // The match adapter collects its own report after drawing all layers.
    return opts.skipReport ? {drewTop, drewParticles:frame.activeParticles > 0} : report();
  }

  function hasActiveEffects(){
    const particles = window.FateVfxParticlePool && window.FateVfxParticlePool.active ? window.FateVfxParticlePool.active.length : 0;
    return activePrimitives.length > 0 || particles > 0 || !!dragPreview;
  }

  function setLowEffectsMode(enabled){
    lowEffectsMode = !!enabled;
    try {
      if(enabled) localStorage.setItem('fateLowEffects', '1');
      else localStorage.removeItem('fateLowEffects');
    } catch(e) {}
    if(document && document.documentElement) document.documentElement.classList.toggle('fate-low-effects', !!enabled);
    scheduleRender('vfx-low-effects-mode');
    return report();
  }

  function setReducedMotionMode(enabled){
    try {
      if(enabled) localStorage.setItem('fateReducedMotion', '1');
      else localStorage.removeItem('fateReducedMotion');
    } catch(e) {}
    if(document && document.documentElement) document.documentElement.classList.toggle('fate-reduced-motion', !!enabled);
    scheduleRender('vfx-reduced-motion-mode');
    return report();
  }

  function avgVfxMs(){
    if(!vfxMsSamples.length) return 0;
    return vfxMsSamples.reduce(function(total, ms){ return total + ms; }, 0) / vfxMsSamples.length;
  }

  function countKind(kind){
    return activePrimitives.filter(function(p){ return p.kind === kind; }).length;
  }

  function domGhostCount(){
    try {
      return document.querySelectorAll('.fate-v2-motion-card, #fate-v2-drag-ghost, .fate-v2-canvas-drag-ghost').length;
    } catch(e) {
      return 0;
    }
  }

  function report(){
    const ghostCount = domGhostCount();
    const pool = window.FateVfxParticlePool && typeof window.FateVfxParticlePool.report === 'function'
      ? window.FateVfxParticlePool.report()
      : {active:0, lastParticleMs:0, particlesAllocated:0, particlesReused:0, droppedEffects:0};
    const recipeNames = window.FateVfxRecipes && typeof window.FateVfxRecipes.names === 'function' ? window.FateVfxRecipes.names() : [];
    const recipeKinds = window.FateVfxRecipes && typeof window.FateVfxRecipes.describe === 'function' ? window.FateVfxRecipes.describe() : {};
    const texture = window.FateCardTextureCache && typeof window.FateCardTextureCache.report === 'function' ? window.FateCardTextureCache.report() : null;
    const primitives = window.FateVfxPrimitives && typeof window.FateVfxPrimitives.report === 'function'
      ? window.FateVfxPrimitives.report()
      : null;
    const audio = window.FateVfxAudioSync && typeof window.FateVfxAudioSync.report === 'function'
      ? window.FateVfxAudioSync.report()
      : null;
    return {
      available:true,
      version:VERSION,
      mode:{
        rendererV2:!!(window.FateMatchRendererAdapter && window.FateMatchRendererAdapter.ownsBoard && window.FateMatchRendererAdapter.ownsBoard()),
        lowEffects:lowEffectsEnabled(),
        reducedMotion:reducedMotionEnabled(),
        motionOnly:true,
        particles:false
      },
      capabilities:{
        lowEffectsToggle:true,
        reducedMotionToggle:true,
        dirtyLayerVfx:true,
        particleBudget:false,
        audioSync:!!window.FateVfxAudioSync,
        primitiveReport:!!primitives,
        motionLanguage:MOTION_LANGUAGE
      },
      ownership:{
        domGhostsAllowed:false,
        domGhostsActive:ghostCount,
        usesCanvasEffects:true,
        usesDomMotionFallback:false,
        mirrorsToAnimationTimeline:false
      },
      active:{
        recipes:activeRecipes.length,
        primitives:activePrimitives.length,
        particles:0,
        cardMoves:countKind('cardMove') + (dragPreview ? 1 : 0),
        beams:countKind('beam'),
        shockwaves:countKind('shockwaveRing'),
        numberPops:countKind('numberPop')
      },
      performance:{
        lastVfxMs:Math.round(lastVfxMs * 10) / 10,
        avgVfxMs:Math.round(avgVfxMs() * 10) / 10,
        maxVfxMs:Math.round(maxVfxMs * 10) / 10,
        lastParticleMs:0,
        particlesAllocated:pool.particlesAllocated || 0,
        particlesReused:pool.particlesReused || 0,
        droppedEffects:droppedEffects + (pool.droppedEffects || 0),
        skippedLowPriorityEffects,
        draws,
        budgetMs:lowEffectsEnabled() ? VFX_BUDGET.maxVfxMsLow : VFX_BUDGET.maxVfxMs,
        staticHoldWakePending:!!vfxWakeTimer,
        numberSpriteCache:numberSpriteCache.size
      },
      recipes:{
        registered:recipeNames,
        registeredCount:recipeNames.length,
        primitiveKinds:recipeKinds
      },
      primitives,
      audio,
      recent:{
        lastRecipe:recentRecipes[0] ? recentRecipes[0].type : '',
        lastRecipePayloadSummary:recentRecipes[0] ? recentRecipes[0].payloadSummary : null,
        recentRecipes:recentRecipes.slice(0, 10)
      },
      eventBridge:{
        acceptedGameEvents:eventBridgeStats.acceptedGameEvents,
        suppressedGameEvents:eventBridgeStats.suppressedGameEvents,
        localIntents:eventBridgeStats.localIntents,
        promptsCreated:eventBridgeStats.promptsCreated,
        promptsResolved:eventBridgeStats.promptsResolved,
        stateDiffs:eventBridgeStats.stateDiffs,
        byType:Object.assign({}, eventBridgeStats.byType),
        recent:eventBridgeStats.recent.slice(0, 10)
      },
      textureCache:texture ? {
        baseHits:texture.stats && texture.stats.baseHits,
        baseMisses:texture.stats && texture.stats.baseMisses,
        baseRequests:texture.stats && texture.stats.baseRequests,
        hitRate:texture.stats && texture.stats.baseRequests ? Math.round((texture.stats.baseHits / texture.stats.baseRequests) * 1000) / 10 : null
      } : null,
      pass:ghostCount === 0,
      blockers:ghostCount === 0 ? [] : ['dom-ghosts-active']
    };
  }

  function setDragPreview(payload){
    dragPreview = Object.assign({}, payload || {});
    scheduleRender('vfx-drag-preview');
    return true;
  }

  function updateDragPreview(payload){
    if(!dragPreview) dragPreview = {};
    Object.assign(dragPreview, payload || {});
    scheduleRender('vfx-drag-preview');
    return true;
  }

  function clearDragPreview(){
    dragPreview = null;
    scheduleRender('vfx-drag-preview-clear');
  }

  function getDragPreview(){
    if(!dragPreview) return null;
    return Object.assign({}, dragPreview, {
      rect:dragPreview.rect ? Object.assign({}, dragPreview.rect) : null
    });
  }

  function recordBridge(kind, type, payload){
    const eventType = String(type || '').toUpperCase();
    eventBridgeStats[kind] = (Number(eventBridgeStats[kind]) || 0) + 1;
    if(eventType) eventBridgeStats.byType[eventType] = (eventBridgeStats.byType[eventType] || 0) + 1;
    eventBridgeStats.recent.unshift({
      kind,
      type:eventType,
      at:Math.round(nowMs()),
      payloadSummary:summarizePayload(payload)
    });
    eventBridgeStats.recent = eventBridgeStats.recent.slice(0, 18);
  }

  function suppressAcceptedBridgeMotion(type, options){
    const recipeType = String(type || '').toUpperCase();
    // Board placement is intentionally instant. No caller flag may resurrect
    // the retired horizontal set path; the destination-local set flash remains.
    if(BOARD_PLACEMENT_RECIPES.has(recipeType)) return true;
    if(!BRIDGE_CARD_ACTION_RECIPES.has(recipeType)) return false;
    const opts = options || {};
    if(opts.forceBridgeVfx || opts.allowBridgeVfx) return false;
    if(recipeType === 'MOVE_CARD' || recipeType === 'SWAP_CARDS' || recipeType === 'RETURN_TO_HAND' ||
      recipeType === 'DISCARD_CARD' || recipeType === 'DESTROY_CARD' || recipeType === 'HAND_DISCARD' ||
      recipeType === 'SEARCH_TO_HAND' || recipeType === 'DECK_TO_HAND' || recipeType === 'DISCARD_TO_HAND') {
      return false;
    }
    return true;
  }

  window.FateVfxDirector = {
    version:VERSION,
    budgets:VFX_BUDGET,
    motionLanguage:MOTION_LANGUAGE,
    play,
    queue,
    cancel,
    cancelForCard,
    clear,
    tick,
    draw,
    preflightMotionTextures,
    hasActiveEffects,
    setLowEffectsMode,
    setReducedMotionMode,
    report,
    getRecentRecipes:function(){ return recentRecipes.slice(); },
    setDragPreview,
    updateDragPreview,
    getDragPreview,
    clearDragPreview,
    drawDragPreviewOverlay:function(ctx){ return drawDragPreview(ctx); }
  };
  window.fateVfxDirectorReport = report;

  function playThroughAction(type, payload, options){
    const presenter = actionPresenter();
    try {
      if(presenter && typeof presenter.beginMotionOnly === 'function' &&
        !(typeof presenter.isActive === 'function' && presenter.isActive())) {
        return presenter.beginMotionOnly(type, payload || {}, options || {});
      }
    } catch(e) {}
    return play(type, payload || {}, options || {});
  }

  window.FateVfxEventBridge = {
    onAcceptedGameEvent:function(event){
      if(!event) return null;
      if(suppressAcceptedBridgeMotion(event.type, event.options || {})) {
        recordBridge('suppressedGameEvents', event.type, event.payload || event);
        return null;
      }
      recordBridge('acceptedGameEvents', event.type, event.payload || event);
      return playThroughAction(event.type, event.payload || event, event.options || {});
    },
    onLocalIntent:function(intent){
      if(!intent) return null;
      if(suppressAcceptedBridgeMotion(intent.type, intent.options || {})) {
        recordBridge('suppressedLocalIntents', intent.type, intent.payload || intent);
        return null;
      }
      recordBridge('localIntents', intent.type, intent.payload || intent);
      return playThroughAction(intent.type, intent.payload || intent, intent.options || {});
    },
    onPromptCreated:function(prompt){
      if(!prompt) return null;
      recordBridge('promptsCreated', 'SUPPORTER_ACTIVATE', prompt);
      return playThroughAction('SUPPORTER_ACTIVATE', prompt);
    },
    onPromptResolved:function(prompt, choice){
      if(!prompt) return null;
      recordBridge('promptsResolved', 'SUPPORTER_ACTIVATE', Object.assign({}, prompt, {choice}));
      return playThroughAction('SUPPORTER_ACTIVATE', Object.assign({}, prompt, {choice}));
    },
    onStateDiff:function(diff){
      if(!diff) return null;
      if(diff.fateDelta > 0) {
        recordBridge('stateDiffs', 'FATE_GAIN', diff);
        return playThroughAction('FATE_GAIN', diff);
      }
      if(diff.fateDelta < 0) {
        const payload = Object.assign({}, diff, {amount:Math.abs(diff.fateDelta)});
        recordBridge('stateDiffs', 'FATE_LOSS', payload);
        return playThroughAction('FATE_LOSS', payload);
      }
      return null;
    },
    report:function(){
      return {
        available:true,
        acceptedGameEvents:eventBridgeStats.acceptedGameEvents,
        suppressedGameEvents:eventBridgeStats.suppressedGameEvents,
        localIntents:eventBridgeStats.localIntents,
        promptsCreated:eventBridgeStats.promptsCreated,
        promptsResolved:eventBridgeStats.promptsResolved,
        stateDiffs:eventBridgeStats.stateDiffs,
        byType:Object.assign({}, eventBridgeStats.byType),
        recent:eventBridgeStats.recent.slice(0, 10)
      };
    }
  };

  window.fateVfxReport = report;
  window.fateVfxSetLowEffectsMode = setLowEffectsMode;
  window.fateVfxSetReducedMotionMode = setReducedMotionMode;
  window.fateVfxEventBridgeReport = window.FateVfxEventBridge.report;
})();
