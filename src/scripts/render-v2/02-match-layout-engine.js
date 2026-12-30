(function(){
  'use strict';

  if(typeof window === 'undefined') return;

  const LAYOUT_VERSION = 1;
  const OPPONENT_HAND_PANEL_CARD_LIMIT = 12;
  let lastLayout = null;
  let lastReport = null;
  let buildCount = 0;

  function nowMs(){
    return (window.performance && performance.now) ? performance.now() : Date.now();
  }

  function round(value){
    return Math.round((Number(value) || 0) * 10) / 10;
  }

  function rect(x, y, w, h){
    return {
      x:round(x),
      y:round(y),
      w:round(Math.max(0, w)),
      h:round(Math.max(0, h))
    };
  }

  function clamp(value, min, max){
    return Math.max(min, Math.min(max, value));
  }

  function rotatedBounds(r, radians){
    const sin = Math.abs(Math.sin(radians || 0));
    const cos = Math.abs(Math.cos(radians || 0));
    const w = r.w * cos + r.h * sin;
    const h = r.w * sin + r.h * cos;
    return rect(r.x + r.w / 2 - w / 2, r.y + r.h / 2 - h / 2, w, h);
  }

  const MATCH_ZONE_SIZE_SCALE = 0.965;
  const MATCH_ZONE_VERTICAL_ALIGN = 0.21;

  function getRemPx(){
    try {
      const size = parseFloat(getComputedStyle(document.documentElement).fontSize);
      if(Number.isFinite(size) && size > 0) return size;
    } catch(e) {}
    return 16;
  }

  function buildProductionBoardMetrics(vp, opts){
    const rem = Number.isFinite(opts.rem) ? opts.rem : (Number.isFinite(vp.rem) ? vp.rem : getRemPx());
    const windowW = Number.isFinite(opts.windowW) ? opts.windowW : (Number.isFinite(vp.windowW) ? vp.windowW : (window.innerWidth || vp.w || 1280));
    const zoneScale = Number.isFinite(opts.zoneScale) ? opts.zoneScale : MATCH_ZONE_SIZE_SCALE;
    const expandedContestedRow = opts.expandedContestedRow === true;
    const zoneLayout444 = opts.zoneLayout444 === true;
    const wideZoneLayout444 = zoneLayout444
      && typeof document !== 'undefined'
      && document.getElementById('s-game')?.classList.contains('wide-zone-layout-444');
    const commandUi = typeof document !== 'undefined'
      && (document.getElementById('s-game')?.classList.contains('match-ui-v3-live')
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
        || document.getElementById('s-game')?.classList.contains('match-ui-v19-live'));
    const refinedV20 = typeof document !== 'undefined' && document.getElementById('s-game')?.classList.contains('svg-board-v20-live');
    const boardPadX = Number.isFinite(opts.boardPadX) ? opts.boardPadX : (commandUi ? (refinedV20 ? 2 : 4) : (wideZoneLayout444 ? 0 : rem * (zoneLayout444 ? 0.10 : 0.28)));
    const boardGap = Number.isFinite(opts.boardGap) ? opts.boardGap : (commandUi ? 18 : (wideZoneLayout444 ? 12 : rem * (zoneLayout444 ? 0.12 : 0.34)));
    // Preserve the established distance between zones, but spend the unused
    // space inside each zone frame on the four card columns. Ten pixels keeps
    // a clean frame gutter while restoring the cards to almost the original
    // 3/3/3 footprint at the reference viewport.
    const zonePadX = Number.isFinite(opts.zonePadX) ? opts.zonePadX : (commandUi ? (refinedV20 ? 10 : 8) : (wideZoneLayout444 ? 0 : rem * (zoneLayout444 ? 0.18 : 0.52) * zoneScale));
    const cellGap = Number.isFinite(opts.cellGap) ? opts.cellGap : (commandUi ? 3 : (wideZoneLayout444 ? .5 : rem * (zoneLayout444 ? 0.09 : 0.18) * zoneScale));
    const rowGap = Number.isFinite(opts.rowGap) ? opts.rowGap : 0;
    const rowLabelW = Number.isFinite(opts.rowLabelW) ? opts.rowLabelW : 0;
    const rowLabelGap = Number.isFinite(opts.rowLabelGap) ? opts.rowLabelGap : 0;
    const zoneCount = Math.max(1, Number(opts.zoneCount) || 3);
    const teamBoard = window.FATE_FOUR_PLAYER_MODE === true;
    const baseColumns = teamBoard ? 5 : zoneLayout444 ? 4 : 3;
    // 4/4/4 has four columns in every row, not the six-column contested row
    // that required the original aggressive shrink. Keep the cards close to
    // classic 3/3/3 scale and spend the zone's previously empty margins.
    const expandedScale = wideZoneLayout444 ? 1 : (zoneLayout444 ? .97 : (expandedContestedRow ? .74 : 1));
    // The four-column board intentionally retains the classic 3x3 card footprint.
    // At the reference 1920px viewport this resolves to ~146x204px, only yielding
    // when the actual board viewport cannot physically contain twelve columns.
    const widescreen = refinedV20 && document.documentElement.classList.contains('fate-widescreen')
      && windowW / (vp.windowH || (window.FateMobileInput?.gameHeight() || window.innerHeight)) > 16 / 9;
    // Enlarge cards only when both dimensions allow it. Reserve the two header
    // tracks, bottom padding and row gutters before fitting three card rows.
    const wideCardLimit = widescreen
      ? Math.max(151, Math.min(240, Math.floor(((vp.h - 80) / 3 - rem * 0.34 * zoneScale) / 1.4)))
      : 151;
    const targetCw = widescreen ? clamp(windowW * 0.079 * zoneScale, 110, wideCardLimit) : zoneLayout444
      ? clamp(windowW * 0.079 * zoneScale, 110, 151)
      : clamp(windowW * 0.079 * zoneScale, 110, 151);
    const availableZoneW = Math.max(260, ((Number(vp.w) || windowW) - boardPadX * 2 - boardGap * Math.max(0, zoneCount - 1)) / zoneCount);
    const zoneSafetyGutter = commandUi ? 4 : (wideZoneLayout444 ? 0 : 12);
    const maxCwByZone = Math.max(70, (availableZoneW - zonePadX * 2 - rowLabelW - rowLabelGap - cellGap * (baseColumns - 1) - zoneSafetyGutter) / baseColumns);
    const baseCw = teamBoard ? Math.min(targetCw, (availableZoneW - zonePadX * 2 - rowLabelW - rowLabelGap - cellGap * 4 - zoneSafetyGutter) / 5) : clamp(Math.min(targetCw, maxCwByZone), 96, wideCardLimit);
    const cw = Number.isFinite(opts.cardW) ? opts.cardW : Math.max(teamBoard ? 1 : 70, Math.floor(baseCw * (teamBoard ? 1 : expandedScale)));
    const ch = Number.isFinite(opts.cardH) ? opts.cardH : Math.round(cw * 1.4);
    const rowH = Number.isFinite(opts.rowH) ? opts.rowH : (ch + rem * 0.34 * zoneScale);
    const zoneFitW = Number.isFinite(opts.zoneFitW)
      ? opts.zoneFitW
      : Math.min(availableZoneW, baseCw * baseColumns + cellGap * (baseColumns - 1) + rowLabelW + rowLabelGap + zonePadX * 2 + zoneSafetyGutter);
    return {
      productionCss:true,
      rem,
      windowW,
      cardW:cw,
      cardH:ch,
      rowH,
      cellGap,
      rowGap,
      rowLabelW,
      rowLabelGap,
      boardPadX,
      boardPadTop:Number.isFinite(opts.boardPadTop) ? opts.boardPadTop : (commandUi ? (refinedV20 ? 0 : 4) : rem * (zoneLayout444 ? 0.16 : 0.34)),
      boardPadBottom:Number.isFinite(opts.boardPadBottom) ? opts.boardPadBottom : (commandUi ? 4 : rem * (zoneLayout444 ? 0.08 : 0.18)),
      boardGap,
      zonePadX,
      zonePadTop:Number.isFinite(opts.zonePadTop) ? opts.zonePadTop : (commandUi ? (refinedV20 ? 31 : 46) : rem * (zoneLayout444 ? 1.02 : 1.66) * zoneScale),
      zonePadBottom:Number.isFinite(opts.zonePadBottom) ? opts.zonePadBottom : (commandUi ? (refinedV20 ? 14 : 6) : rem * (zoneLayout444 ? 0.48 : 1.02) * zoneScale),
      cardOffsetY:Number.isFinite(opts.cardOffsetY) ? opts.cardOffsetY : 0,
      headerTrackH:Number.isFinite(opts.headerTrackH) ? opts.headerTrackH : (commandUi ? (refinedV20 ? 31 : 40) : 36 * zoneScale),
      zoneVerticalAlign:Number.isFinite(opts.zoneVerticalAlign) ? opts.zoneVerticalAlign : (teamBoard ? 0.5 : (commandUi ? 0 : MATCH_ZONE_VERTICAL_ALIGN)),
      zoneFitW
    };
  }

  function getSnapshot(){
    if(typeof window.fateBuildRenderSnapshot === 'function') return window.fateBuildRenderSnapshot();
    if(window.FateRenderSnapshot && typeof window.FateRenderSnapshot.last === 'function') {
      const existing = window.FateRenderSnapshot.last();
      if(existing) return existing;
    }
    return null;
  }

  function getBoardViewport(){
    const dpr = Math.max(1, Number(window.devicePixelRatio || 1));
    const fallback = {x:0, y:0, w:window.innerWidth || 1280, h:(window.FateMobileInput?.gameHeight() || window.innerHeight) || 720, dpr, renderScale:1};
    const board = document.getElementById('codex-board-v19') || document.getElementById('citadel-board-v18') || document.getElementById('folio-board-v17') || document.getElementById('illuminated-board-v16') || document.getElementById('engraved-board-v15') || document.getElementById('cinematic-board-v14') || document.getElementById('observatory-board-v13') || document.getElementById('rose-board-v12') || document.getElementById('aureate-board-v11') || document.getElementById('loom-board-v10') || document.getElementById('atlas-board-v9') || document.getElementById('fresh-board-v8') || document.getElementById('board');
    if(!board || !board.getBoundingClientRect) return fallback;
    const r = board.getBoundingClientRect();
    return {
      x:r.left || 0,
      y:r.top || 0,
      w:Math.max(1, r.width || board.clientWidth || fallback.w),
      h:Math.max(1, r.height || board.clientHeight || fallback.h),
      dpr,
      renderScale:1,
      windowW:window.innerWidth || fallback.w,
      windowH:(window.FateMobileInput?.gameHeight() || window.innerHeight) || fallback.h,
      rem:getRemPx()
    };
  }

  function elementViewportRect(selector, fallback){
    try {
      const el = document.querySelector(selector);
      if(el && el.getBoundingClientRect) {
        const r = el.getBoundingClientRect();
        if(r.width > 1 && r.height > 1) {
          return rect(r.left, r.top, r.width, r.height);
        }
      }
    } catch(e) {}
    return fallback;
  }

  function buildPeripheralLayout(snap, vp, metrics){
    const winW = Math.max(1, Number(vp.windowW) || window.innerWidth || vp.w || 1280);
    const winH = Math.max(1, Number(vp.windowH) || (window.FateMobileInput?.gameHeight() || window.innerHeight) || vp.h || 720);
    const viewer = Number(snap.viewer) || 0;
    const opponent = viewer === 0 ? 1 : 0;
    const players = Array.isArray(snap.players) ? snap.players : [];
    const own = players[viewer] || {hand:[], handCount:0};
    const opp = players[opponent] || {hand:[], handCount:0};
    const handCards = Array.isArray(own.hand) ? own.hand : [];
    const wideZoneLayout444 = typeof document !== 'undefined'
      && document.getElementById('s-game')?.classList.contains('wide-zone-layout-444');
    // The wide board intentionally removes the opponent-hand rail. Keep the
    // authoritative hand count in the snapshot, but do not create canvas cards
    // or hit targets for a surface that no longer exists in this presentation.
    const oppCards = wideZoneLayout444
      ? []
      : (Array.isArray(opp.hand) ? opp.hand.slice(0, OPPONENT_HAND_PANEL_CARD_LIMIT) : []);
    const handCount = handCards.length;
    const denseHand = handCount >= 10;
    const handFanMaxAngle = clamp(
      8 + handCount * .8,
      12,
      16
    ) * Math.PI / 180;
    const touchLayout = window.FateMobileInput?.isTouchLayout();
    const handBottom = winH - (touchLayout ? 18 : clamp(winH * .006, 6, 12));
    const handCardScale = (window.FATE_FOUR_PLAYER_MODE === true ? 0.85 : 0.95) * (touchLayout ? .82 : 1);
    const minHandCardW = 94 * handCardScale;
    const maxCardWByHeight = Math.max(minHandCardW, (winH * (touchLayout ? .255 : .292) / 1.4) * handCardScale);
    const preferredCardW = clamp(winW * 0.076, 102, 152) * handCardScale;
    let cardW = Math.min(preferredCardW, maxCardWByHeight);
    // Leave space for both lower docks and the rotated outer card corners.
    const centerLaneW = touchLayout ? winW - 704 : winW >= 1040 ? winW - 620 : winW - 32;
    const maxHandW = Math.max(320, Math.min(centerLaneW, winW * .86));
    const minStepFactor = denseHand ? .26 : .34;
    const maxStepFactor = denseHand ? .48 : .62;
    const stepSpreadBoost = handCount <= 3 ? 1.55 : (handCount <= 5 ? 1.38 : (handCount <= 7 ? 1.24 : (handCount <= 9 ? 1.12 : 1.04)));
    const boostedMaxStepFactor = maxStepFactor * stepSpreadBoost;
    if(handCount > 1) {
      const minStep = cardW * minStepFactor;
      const fanNeedW = cardW + minStep * (handCount - 1) + Math.sin(handFanMaxAngle) * cardW * 1.4;
      if(fanNeedW > maxHandW) cardW *= maxHandW / fanNeedW;
    }
    cardW = clamp(cardW, touchLayout ? 1 : minHandCardW, preferredCardW);
    const cardH = Math.round(cardW * 1.4);
    const step = handCount > 1
      ? Math.max(touchLayout ? 0 : cardW * .18, Math.min(cardW * boostedMaxStepFactor, (maxHandW - cardW - (touchLayout ? Math.sin(handFanMaxAngle)*cardH : 0)) / Math.max(1, handCount - 1)))
      : 0;
    const totalHandW = handCount ? (cardW + step * Math.max(0, handCount - 1)) : 0;
    const handStartX = winW / 2 - totalHandW / 2;
    const handBaseY = handBottom - cardH;
    const handCurve = clamp(cardH * .065, 7, 14);
    const handRects = handCards.map(function(card, index){
      const spread = handCount > 1 ? (index / (handCount - 1) - .5) : 0;
      const angle = spread * handFanMaxAngle * 2;
      const fanLift = (1 - Math.min(1, Math.abs(spread) * 2)) * handCurve;
      const cardRect = rect(handStartX + index * step, handBaseY - fanLift, cardW, cardH);
      const visualBounds = rotatedBounds(cardRect, angle);
      const hitPad = Math.max(5, cardW * .045);
      return {
        index,
        iid:card && card.iid != null ? String(card.iid) : '',
        card,
        rect:cardRect,
        hitRect:rect(visualBounds.x - hitPad, visualBounds.y - hitPad, visualBounds.w + hitPad * 2, visualBounds.h + hitPad * 2),
        visualBounds,
        angle,
        fanOffset:spread
      };
    });
    const fanBounds = handRects.reduce(function(acc, item){
      const b = item.visualBounds || item.rect;
      if(!b) return acc;
      if(!acc) return rect(b.x, b.y, b.w, b.h);
      const x1 = Math.min(acc.x, b.x);
      const y1 = Math.min(acc.y, b.y);
      const x2 = Math.max(acc.x + acc.w, b.x + b.w);
      const y2 = Math.max(acc.y + acc.h, b.y + b.h);
      return rect(x1, y1, x2 - x1, y2 - y1);
    }, null) || rect(winW / 2, handBottom, 0, 0);
    const handRect = rect(fanBounds.x, fanBounds.y, fanBounds.w, fanBounds.h);
    const hand = {
      rect:handRect,
      // Reserve the fan even between draws so the board stays still.
      clearanceY:handBaseY - Math.max(handCurve, Math.ceil(cardH * .1)) - 12,
      style:'fan',
      cards:handRects
    };

    const oppCount = oppCards.length;
    const largeOppHand = oppCount <= 4;
    const mediumOppHand = oppCount >= 5 && oppCount <= 8;
    const packedOppHand = oppCount >= 9;
    const packedOppCardW = 44;
    const packedOppCardH = 62;
    const packedOppRowStep = 66;
    const oppCols = largeOppHand
      ? Math.min(4, Math.max(1, oppCount || 1))
      : 4;
    const oppRows = Math.max(1, Math.ceil(Math.max(1, oppCount) / oppCols));
    const oppColGap = largeOppHand ? 7 : 6;
    const oppRowGap = largeOppHand ? 7 : (mediumOppHand ? 6 : 4);
    const tierOppCardMinW = largeOppHand ? 58 : (mediumOppHand ? 50 : packedOppCardW);
    const tierOppCardMaxW = largeOppHand ? 70 : (mediumOppHand ? 58 : packedOppCardW);
    const tierOppCardScale = largeOppHand ? 0.041 : (mediumOppHand ? 0.033 : 0.031);
    const baseOppCardW = clamp(winW * tierOppCardScale, tierOppCardMinW, tierOppCardMaxW);
    const baseOppCardH = Math.round(baseOppCardW * 1.4);
    const oppFallbackW = Math.max(190, baseOppCardW * oppCols + oppColGap * Math.max(0, oppCols - 1) + 16);
    const oppFallbackH = baseOppCardH * oppRows + oppRowGap * Math.max(0, oppRows - 1) + 14;
    const oppFallback = rect(22, packedOppHand ? 138 : 146, oppFallbackW, oppFallbackH);
    let oppRect = elementViewportRect('#opp-hand', oppFallback);
    if(oppRows > 1) {
      // The canvas-owned hand leaves an almost empty DOM proxy. Never use that
      // proxy's few pixels as the row-layout height: it collapses 9+ cards into
      // one overlapping line. Four-column packed hands use a stable non-overlap
      // row step that keeps 9-12 cards inside the opponent panel.
      const requiredOppH = packedOppHand
        ? packedOppCardH + packedOppRowStep * Math.max(0, oppRows - 1)
        : oppFallbackH;
      if(oppRect.h < requiredOppH) {
        oppRect = rect(oppRect.x, oppRect.y, oppRect.w, requiredOppH);
      }
    }
    const fitOppCardW = oppCount
      ? Math.max(30, Math.floor((oppRect.w - 16 - oppColGap * Math.max(0, oppCols - 1)) / oppCols))
      : baseOppCardW;
    const oppCardW = packedOppHand
      ? Math.min(packedOppCardW, fitOppCardW)
      : Math.min(baseOppCardW, fitOppCardW);
    const oppCardH = Math.round(oppCardW * 1.4);
    const naturalOppRowStep = oppCardH + oppRowGap;
    const fitOppRowStep = oppRows > 1
      ? Math.max(1, (oppRect.h - oppCardH) / (oppRows - 1))
      : naturalOppRowStep;
    const oppRowStep = packedOppHand
      ? Math.min(packedOppRowStep, naturalOppRowStep, fitOppRowStep)
      : naturalOppRowStep;
    const totalOppH = oppCardH + oppRowStep * Math.max(0, oppRows - 1);
    const oppStartY = oppRect.y + Math.max(0, (oppRect.h - totalOppH) / 2);
    const opponentHand = {
      rect:oppRect,
      columns:oppCols,
      rows:oppRows,
      cards:oppCards.map(function(card, index){
        const row = Math.floor(index / oppCols);
        const col = index % oppCols;
        const rowCount = row === oppRows - 1 ? (oppCount - row * oppCols) : oppCols;
        const totalRowW = oppCardW * rowCount + oppColGap * Math.max(0, rowCount - 1);
        const rowStartX = oppRect.x + Math.max(0, (oppRect.w - totalRowW) / 2);
        return {
          index,
          iid:card && card.iid != null ? String(card.iid) : '',
          card,
          playerIndex:opponent,
          faceDown:!(card && card.revealed),
          rect:rect(rowStartX + col * (oppCardW + oppColGap), oppStartY + row * oppRowStep, oppCardW, oppCardH)
        };
      })
    };

    function pile(playerIndex, pileName, selector){
      const player = players[playerIndex] || {};
      const isDeck = pileName === 'deck';
      const elRect = elementViewportRect(selector, null);
      if(!elRect) return null;
      return {
        playerIndex,
        pile:pileName,
        rect:elRect,
        hitRect:elRect,
        count:Number(isDeck ? player.deckCount : player.discardCount) || 0,
        topCard:isDeck ? null : (player.topDiscard || null)
      };
    }

    return {
      hand,
      opponentHand,
      piles:{
        items:[
          pile(viewer, 'deck', '#my-deck'),
          pile(viewer, 'discard', '#my-discard'),
          pile(opponent, 'deck', '#opp-deck'),
          pile(opponent, 'discard', '#opp-discard')
        ].filter(Boolean)
      }
    };
  }

  function rowDisplayOrder(rows, viewer, zoneLayout444){
    const base = rows.filter(function(row){ return row && row.r < 3; });
    const extras = rows.filter(function(row){ return row && row.r >= 3; });
    const ordered = viewer === 1
      ? [2, 1, 0].map(function(r){ return base.find(function(row){ return row.r === r; }); }).filter(Boolean)
      : [0, 1, 2].map(function(r){ return base.find(function(row){ return row.r === r; }); }).filter(Boolean);
    extras.forEach(function(row){
      if(row.owner === viewer) ordered.push(row);
      else ordered.unshift(row);
    });
    const expanded = [];
    ordered.forEach(function(row){
      if(window.FATE_FOUR_PLAYER_MODE === true && row?.r === 1 && row.cells?.length > 3){
        expanded.push({...row,cells:row.cells.slice(0,3),visualSubrow:0});
        expanded.push({...row,cells:row.cells.slice(3,6),visualSubrow:1});
      } else if(window.FATE_FOUR_PLAYER_MODE !== true && !zoneLayout444 && row && row.r === 1 && Array.isArray(row.cells) && row.cells.length > 3){
        expanded.push({...row, cells:row.cells.slice(0, 3), visualSubrow:0});
        expanded.push({...row, cells:row.cells.slice(3, 6), visualSubrow:1});
      } else expanded.push(row);
    });
    return expanded;
  }

  function buildLayout(snapshot, viewport, options){
    const started = nowMs();
    const snap = snapshot || getSnapshot();
    if(!snap || !Array.isArray(snap.board)) {
      lastLayout = null;
      lastReport = {
        available:false,
        reason:'snapshot-unavailable',
        builds:buildCount,
        lastMs:0
      };
      return null;
    }

    const vp = Object.assign({x:0, y:0, w:1280, h:720, dpr:1, renderScale:1}, viewport || {});
    const opts = options || {};
    const zoneCount = Math.max(1, snap.board.length);
    const useProductionCss = opts.productionCss !== false;
    const expandedContestedRow = snap.board.some(function(zone){
      return Array.isArray(zone?.rows) && zone.rows.some(function(row){
        return row?.r === 1 && Array.isArray(row.cells) && row.cells.length > 3;
      });
    });
    const zoneLayout444 = expandedContestedRow && snap.board.some(function(zone){
      return Array.isArray(zone?.rows) && [0,1,2].every(function(rowIndex){
        const row = zone.rows.find(function(item){ return item?.r === rowIndex; });
        return Array.isArray(row?.cells) && row.cells.length === 4;
      });
    });
    const cssMetrics = useProductionCss ? buildProductionBoardMetrics(vp, Object.assign({}, opts, {zoneCount, expandedContestedRow, zoneLayout444})) : null;
    const pad = cssMetrics ? cssMetrics.boardPadX : (Number.isFinite(opts.padding) ? opts.padding : clamp(vp.w * 0.008, 8, 18));
    const zoneGap = cssMetrics ? cssMetrics.boardGap : (Number.isFinite(opts.zoneGap) ? opts.zoneGap : clamp(vp.w * 0.007, 8, 16));
    const rowGap = cssMetrics ? cssMetrics.rowGap : (Number.isFinite(opts.rowGap) ? opts.rowGap : clamp(vp.h * 0.006, 4, 8));
    const cellGap = cssMetrics ? cssMetrics.cellGap : (Number.isFinite(opts.cellGap) ? opts.cellGap : clamp(vp.w * 0.003, 4, 7));
    const headerH = cssMetrics ? cssMetrics.headerTrackH : (Number.isFinite(opts.headerH) ? opts.headerH : clamp(vp.h * 0.055, 34, 48));
    const labelW = cssMetrics ? cssMetrics.rowLabelW : (Number.isFinite(opts.rowLabelW) ? opts.rowLabelW : clamp(vp.w * 0.045, 54, 76));
    const boardRect = rect(vp.x, vp.y, vp.w, vp.h);
    const innerX = vp.x + pad;
    const innerY = vp.y + (cssMetrics ? cssMetrics.boardPadTop : pad);
    const innerW = Math.max(1, vp.w - pad * 2);
    const peripheral = buildPeripheralLayout(snap, Object.assign({}, vp, {windowW:vp.windowW, windowH:vp.windowH}), cssMetrics || {});
    let innerH = Math.max(1, vp.h - (cssMetrics ? cssMetrics.boardPadTop + cssMetrics.boardPadBottom : pad * 2));
    // Mobile must fit every standard zone row inside the actual board height.
    // Desktop card sizing intentionally remains unchanged.
    if(cssMetrics && window.FateMobileInput?.isTouchLayout()){
      // Board coordinates and hand bounds share the same viewport origin.
      innerH = Math.max(1, Math.min(innerH, peripheral.hand.clearanceY - innerY));
      const count = expandedContestedRow && (!zoneLayout444 || window.FATE_FOUR_PLAYER_MODE === true) ? 4 : 3;
      const available = Math.max(1, innerH - cssMetrics.zonePadTop - headerH - cssMetrics.zonePadBottom - rowGap*(count-1));
      const regular = zoneLayout444 && window.FATE_FOUR_PLAYER_MODE !== true;
      const trim = 2 * cssMetrics.zonePadX + labelW + cssMetrics.rowLabelGap + 3 * cellGap;
      const widthLimit = (innerW - zoneGap * (zoneCount - 1)) / zoneCount;
      const maxCardW = Math.max(1, (widthLimit - trim - 8) / 4);
      const scale = Math.min(1, available/(cssMetrics.rowH*count),
        regular ? maxCardW/cssMetrics.cardW : 1);
      cssMetrics.rowH *= scale;
      cssMetrics.cardH *= scale;
      cssMetrics.cardW *= scale;
      cssMetrics.cardOffsetY *= scale;
      // Keep each frame centered around its four columns after height fitting.
      if(regular) cssMetrics.zoneFitW = Math.min(widthLimit, trim + 4 * cssMetrics.cardW + 16);
    }
    const fluidZoneW = Math.max(1, (innerW - zoneGap * (zoneCount - 1)) / zoneCount);
    const zoneW = cssMetrics ? Math.min(cssMetrics.zoneFitW, fluidZoneW) : fluidZoneW;
    const cardRects = [];
    const totalZoneW = zoneW * zoneCount + zoneGap * Math.max(0, zoneCount - 1);
    const firstZoneX = cssMetrics ? (innerX + Math.max(0, (innerW - totalZoneW) / 2)) : innerX;

    const zones = snap.board.map(function(zone, zoneIndex){
      const z = typeof zone.z === 'number' ? zone.z : zoneIndex;
      const rowsSource = Array.isArray(zone.rows) ? zone.rows : [];
      const rowsOrdered = rowDisplayOrder(rowsSource, snap.viewer, zoneLayout444);
      const rowCount = Math.max(1, rowsOrdered.length || 3);
      const visibleRowCount = Math.min(expandedContestedRow && (!zoneLayout444 || (window.FateMobileInput?.isTouchLayout() && window.FATE_FOUR_PLAYER_MODE === true)) ? 4 : 3, Math.max(1, rowCount));
      const rowH = cssMetrics
        ? cssMetrics.rowH
        : (rowsOrdered.length ? Math.max(1, (innerH - headerH - rowGap * rowsOrdered.length) / rowsOrdered.length) : innerH);
      const rowsAreaH = cssMetrics
        ? (rowH * visibleRowCount + rowGap * Math.max(0, visibleRowCount - 1))
        : Math.max(1, innerH - headerH - rowGap);
      const zoneH = cssMetrics
        ? (cssMetrics.zonePadTop + headerH + rowsAreaH + cssMetrics.zonePadBottom)
        : innerH;
      const zoneX = firstZoneX + zoneIndex * (zoneW + zoneGap);
      // Lift the four-player field slightly clear of the bottom hand and controls.
      // Apply this to layout geometry so rendered cards and hit targets stay aligned.
      const teamBoardLift = window.FATE_FOUR_PLAYER_MODE === true ? 12 : 0;
      const zoneY = (cssMetrics ? (innerY + Math.max(0, (innerH - zoneH) * cssMetrics.zoneVerticalAlign)) : innerY) - teamBoardLift;
      const rowsAreaY = zoneY + (cssMetrics ? cssMetrics.zonePadTop : 0) + headerH;

      const rows = rowsOrdered.map(function(row, rowIndex){
        const rowY = rowsAreaY + rowIndex * (rowH + rowGap);
        const cells = Array.isArray(row.cells) ? row.cells : [];
        const colCount = Math.max(1, cells.length || 3);
        const cellsW = cssMetrics
          ? (cssMetrics.cardW * colCount + cellGap * Math.max(0, colCount - 1))
          : Math.max(1, zoneW - labelW);
        const rawCellW = Math.max(1, (cellsW - cellGap * Math.max(0, colCount - 1)) / colCount);
        const cardH = cssMetrics ? cssMetrics.cardH : Math.max(1, rowH);
        const idealCardW = cardH * (5 / 7);
        const cellW = cssMetrics ? cssMetrics.cardW : Math.min(rawCellW, idealCardW);
        const usedCellsW = cellW * colCount + cellGap * Math.max(0, colCount - 1);
        const rowContentW = labelW + (cssMetrics ? cssMetrics.rowLabelGap : 0) + usedCellsW;
        const rowContentStartX = cssMetrics
          ? zoneX + cssMetrics.zonePadX + Math.max(0, (zoneW - cssMetrics.zonePadX * 2 - rowContentW) / 2)
          : zoneX;
        const cellsX = cssMetrics ? rowContentStartX + labelW + cssMetrics.rowLabelGap : zoneX + labelW;
        const startX = cellsX + Math.max(0, (cellsW - usedCellsW) / 2);
        const cards = cells.map(function(cell, cellIndex){
          const cellX = startX + cellIndex * (cellW + cellGap);
          const cardY = rowY + Math.max(0, (rowH - cardH) / 2) + (cssMetrics ? cssMetrics.cardOffsetY : 0);
          const addedCell = !!(cell && (cell.extra || cell.markSafe || row.r >= 3));
          const cardInset = addedCell ? Math.max(2, Math.min(5, cellW * .035)) : 0;
          const cardDrift = addedCell ? (((cellIndex % 2) ? 1 : -1) * Math.max(1.5, Math.min(4, cellW * .025))) : 0;
          const cellRect = rect(cellX, cardY, cellW, cardH);
          const cardRect = rect(
            cellX + cardInset + cardDrift,
            cardY + cardInset,
            Math.max(1, cellW - cardInset * 2),
            Math.max(1, cardH - cardInset * 2)
          );
          const entry = {
            z,
            r:row.r,
            c:typeof cell.c === 'number' ? cell.c : cellIndex,
            rect:cellRect,
            cardRect,
            hasCard:!!cell.card,
            blocked:cell.blocked || null,
            markSafe:!!cell.markSafe,
            markSafeChoice:!!cell.markSafeChoice,
            henrySuppressed:!!cell.henrySuppressed,
            extra:!!cell.extra,
            card:cell.card || null
          };
          if(entry.hasCard) cardRects.push(entry);
          return entry;
        });
        return {
          z,
          r:row.r,
          owner:row.owner,
          fullExtraRow:!!row.fullExtraRow,
          rect:rect(zoneX, rowY, zoneW, rowH),
          labelRect:rect(rowContentStartX, rowY, labelW, rowH),
          cellsRect:rect(cellsX, rowY, cellsW, rowH),
          cells:cards
        };
      });

      return {
        z,
        rect:rect(zoneX, zoneY, zoneW, zoneH),
        headerRect:rect(zoneX, zoneY, zoneW, headerH),
        rowsRect:rect(zoneX, rowsAreaY, zoneW, rowsAreaH),
        rowsContentRect:rect(zoneX, rowsAreaY, zoneW, rowH * rowCount + rowGap * Math.max(0, rowCount - 1)),
        hasExtraRows:rowCount > visibleRowCount,
        rows
      };
    });

    const layout = {
      version:LAYOUT_VERSION,
      snapshotSignature:snap.signature || '',
      createdAt:Date.now(),
      viewport:{
        x:round(vp.x),
        y:round(vp.y),
        w:round(vp.w),
        h:round(vp.h),
        dpr:round(vp.dpr || 1),
        renderScale:round(vp.renderScale || 1)
      },
      metrics:{
        productionCss:!!cssMetrics,
        cardW:cssMetrics ? round(cssMetrics.cardW) : undefined,
        cardH:cssMetrics ? round(cssMetrics.cardH) : undefined,
        padding:round(pad),
        zoneGap:round(zoneGap),
        rowGap:round(rowGap),
        cellGap:round(cellGap),
        headerH:round(headerH),
        rowLabelW:round(labelW),
        rowLabelGap:cssMetrics ? round(cssMetrics.rowLabelGap) : undefined,
        cardOffsetY:cssMetrics ? round(cssMetrics.cardOffsetY) : undefined,
        zoneVerticalAlign:cssMetrics ? round(cssMetrics.zoneVerticalAlign) : undefined,
        zoneFitW:cssMetrics ? round(cssMetrics.zoneFitW) : undefined
      },
      boardRect,
      zones,
      cardRects,
      hand:peripheral.hand,
      opponentHand:peripheral.opponentHand,
      piles:peripheral.piles
    };

    buildCount++;
    lastLayout = layout;
    lastReport = {
      available:true,
      version:LAYOUT_VERSION,
      builds:buildCount,
      snapshotSignature:layout.snapshotSignature,
      viewport:layout.viewport,
      zones:zones.length,
      rows:zones.reduce(function(total, zone){ return total + zone.rows.length; }, 0),
      cells:zones.reduce(function(total, zone){
        return total + zone.rows.reduce(function(rowTotal, row){ return rowTotal + row.cells.length; }, 0);
      }, 0),
      cards:cardRects.length,
      handCards:layout.hand && layout.hand.cards ? layout.hand.cards.length : 0,
      opponentHandCards:layout.opponentHand && layout.opponentHand.cards ? layout.opponentHand.cards.length : 0,
      piles:layout.piles && layout.piles.items ? layout.piles.items.length : 0,
      lastMs:round(nowMs() - started)
    };
    return layout;
  }

  function buildFromCurrent(options){
    const opts = options || {};
    const snapshot = opts.snapshot || (opts.useLastSnapshot && window.FateRenderSnapshot && typeof window.FateRenderSnapshot.last === 'function'
      ? window.FateRenderSnapshot.last()
      : getSnapshot());
    return buildLayout(snapshot, opts.viewport || getBoardViewport(), opts);
  }

  function getReport(){
    buildFromCurrent();
    return lastReport ? Object.assign({}, lastReport) : {available:false, reason:'not-built'};
  }

  window.FateMatchLayoutEngine = {
    version:LAYOUT_VERSION,
    build:buildLayout,
    buildFromCurrent,
    report:getReport,
    getBoardViewport,
    last:function(){ return lastLayout; }
  };
  window.fateBuildMatchLayout = buildFromCurrent;
  window.fateMatchLayoutReport = getReport;
})();
