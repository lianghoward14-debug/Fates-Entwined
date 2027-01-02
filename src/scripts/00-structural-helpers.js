//  STRUCTURAL HELPERS
//  Shared utilities used to keep state resets, card instances, and UI cleanup
//  consistent across the game. This reduces "patches on patches" drift.

function createEmptyBoard(zoneCount = 3, rowCount = 3, colCount = 3) {
  return Array.from({ length: zoneCount }, () =>
    Array.from({ length: rowCount }, (_, rowIndex) => {
      const expanded = typeof window === 'undefined' || (window.FATE_ZONE_CONTROL_REWORK_ENABLED !== false
        && window.FATE_EXPANDED_CONTESTED_ROW_ENABLED !== false);
      const uniformFour = expanded && (typeof window === 'undefined'
        || window.FATE_ZONE_444_LAYOUT_ENABLED !== false);
      return Array(((typeof window !== 'undefined' && window.FATE_FOUR_PLAYER_MODE === true)) ? (rowIndex === 1 ? 6 : 5) : uniformFour ? 4 : (expanded && rowIndex === 1 ? 6 : colCount)).fill(null);
    })
  );
}

function createEmptyExtraCells(zoneCount = 3, rowCount = 3) {
  return Array.from({ length: zoneCount }, () =>
    Array.from({ length: rowCount }, () => ({ p1: 0, p2: 0 }))
  );
}

function getPerspectivePlayerIndex() {
  if (typeof G === 'undefined' || !G) return 0;
  // Allied AI temporarily changes aiPlayer; the human camera stays on the team.
  if (G._fourPlayer) return G._fourPlayerLocalSeat===3?1:0;
  if (typeof G.viewerPlayerIndex === 'number') return G.viewerPlayerIndex;
  if (typeof G.localPlayerIndex === 'number') return G.localPlayerIndex;
  if (typeof G._onlinePlayerIndex === 'number') return G._onlinePlayerIndex;
  if (G.aiEnabled) return 1 - G.aiPlayer;
  return typeof G.currentPlayer === 'number' ? G.currentPlayer : 0;
}

function getPerspectiveOpponentIndex() {
  return 1 - getPerspectivePlayerIndex();
}

function isPerspectivePlayer(player) {
  return getPerspectivePlayerIndex() === player;
}

function shouldShowPlayerEffectFeedback(player) {
  if (typeof G === 'undefined' || !G) return true;
  if (!G._onlineApplyingRemoteAction) return true;
  if (!Number.isInteger(G._onlinePlayerIndex) || !Number.isInteger(G._onlineRemoteActionPlayer)) return true;
  if (Number(G._onlineRemoteActionPlayer) !== Number(player)) return true;
  return Number(player) === Number(G._onlinePlayerIndex);
}

function getBoardRowCapacity(z, r) {
  if (typeof G === 'undefined' || !G || !G.board || !G.board[z] || !G.board[z][r]) {
    return 3;
  }
  let extraCols = 0;
  if (G.extraCells && G.extraCells[z] && G.extraCells[z][r]) {
    if (r === 2) extraCols = Number(G.extraCells[z][r].p1) || 0;
    else if (r === 0) extraCols = Number(G.extraCells[z][r].p2) || 0;
  }
  return Math.max(G.board[z][r].length, 3 + extraCols);
}

function getSafeRowForPlayer(player) {
  return player === 0 ? 2 : 0;
}

function getBoardRowOwner(z, r) {
  if (r === 0) return 1;
  if (r === 1) return -1;
  if (r === 2) return 0;
  if (r >= 3) return getExtraSafeRowOwner(z, r);
  return null;
}

function isZoeBlockTargetAllowed(z, r, c, owner) {
  if (!Number.isInteger(Number(z)) || !Number.isInteger(Number(r)) || !Number.isInteger(Number(c))) return false;
  if (typeof G === 'undefined' || !G || !Array.isArray(G.board) || !Array.isArray(G.board[z]) || !Array.isArray(G.board[z][r])) return false;
  return c >= 0 && c < getBoardRowCapacity(z, r);
}

function ensureMarkSafeSquareState() {
  if (typeof G === 'undefined' || !G) return [];
  if (!Array.isArray(G.markSafeSquares)) G.markSafeSquares = [];
  return G.markSafeSquares;
}

function ensureExtraRowOwnerState(z = null) {
  if (typeof G === 'undefined' || !G) return [];
  if (!Array.isArray(G.extraRows)) G.extraRows = [0, 0, 0];
  if (!Array.isArray(G.extraRowOwners)) G.extraRowOwners = [[], [], []];
  for (let zi = 0; zi < 3; zi++) {
    if (!Array.isArray(G.extraRowOwners[zi])) G.extraRowOwners[zi] = [];
    const legacyOwner = G.extraRowFullOwners && typeof G.extraRowFullOwners[zi] === 'number'
      ? G.extraRowFullOwners[zi]
      : null;
    const hasCanonicalFullOwner = G.extraRowOwners[zi].some(owner => typeof owner === 'number');
    const firstExtraRowHasMarkSquare = Array.isArray(G.markSafeSquares)
      && G.markSafeSquares.some(s => s && s.z === zi && s.r === 3);
    if (legacyOwner !== null && !hasCanonicalFullOwner && !firstExtraRowHasMarkSquare && typeof G.extraRowOwners[zi][0] !== 'number') {
      G.extraRowOwners[zi][0] = legacyOwner;
    }
    const count = Number(G.extraRows[zi]) || 0;
    while (G.extraRowOwners[zi].length < count) G.extraRowOwners[zi].push(null);
  }
  return z === null ? G.extraRowOwners : G.extraRowOwners[z];
}

function getNextExtraRowIndex(z) {
  ensureExtraRowOwnerState(z);
  return 3 + (Number(G.extraRows[z]) || 0);
}

function isFullExtraSafeRow(z, r = null) {
  if (typeof G === 'undefined' || !G) return false;
  const owners = ensureExtraRowOwnerState(z);
  if (typeof r === 'number' && r >= 3) return typeof owners[r - 3] === 'number';
  if (owners.some(owner => typeof owner === 'number')) return true;
  if (!G.board || !G.board[z]) return false;
  for (let rr = 0; rr < G.board[z].length; rr++) {
    const row = G.board[z][rr] || [];
    for (let cc = 0; cc < row.length; cc++) {
      const card = row[cc];
      if (card && card.id === '02') return true;
    }
  }
  return false;
}

function getExtraSafeRowOwner(z, r = null) {
  if (typeof G === 'undefined' || !G) return 0;
  const owners = ensureExtraRowOwnerState(z);
  if (typeof r === 'number' && r >= 3 && typeof owners[r - 3] === 'number') {
    return owners[r - 3];
  }
  if (typeof r === 'number' && r >= 3) {
    const mark = G.markSafeSquares && G.markSafeSquares.find(s => s && s.z === z && s.r === r);
    return mark && typeof mark.owner === 'number' ? mark.owner : 0;
  }
  for (let i = owners.length - 1; i >= 0; i--) {
    if (typeof owners[i] === 'number') return owners[i];
  }
  if (G.markSafeSquares) {
    const mark = G.markSafeSquares.find(s => s && s.z === z && (typeof r !== 'number' || s.r === r));
    if (mark && typeof mark.owner === 'number') return mark.owner;
  }
  if (G.board && G.board[z]) {
    for (let rr = 0; rr < G.board[z].length; rr++) {
      const row = G.board[z][rr] || [];
      for (let cc = 0; cc < row.length; cc++) {
        const card = row[cc];
        if (card && card.id === '02') return card.owner;
      }
    }
  }
  return 0;
}

function isMarkSafeSquare(z, r, c, player = null) {
  const squares = ensureMarkSafeSquareState();
  return squares.some(s => s && s.z === z && s.r === r && s.c === c && (player === null || s.owner === player));
}

function getMarkSafeSquareRowsForPlayer(z, player) {
  const squares = ensureMarkSafeSquareState();
  const rows = [];
  squares.forEach(s => {
    if (!s || s.z !== z || s.owner !== player || !Number.isInteger(s.r)) return;
    if (!rows.includes(s.r)) rows.push(s.r);
  });
  return rows.sort((a, b) => a - b);
}

function getMarkSafeSquareChoiceRow(z, player) {
  if (typeof G === 'undefined' || !G || !G.board || !G.board[z]) return -1;
  ensureExtraRowOwnerState(z);
  const rows = getMarkSafeSquareRowsForPlayer(z, player);
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    if (isFullExtraSafeRow(z, row)) continue;
    let open = 0;
    for (let c = 0; c < 4; c++) {
      const occupied = !!(G.board[z] && G.board[z][row] && G.board[z][row][c]);
      if (!occupied && !isMarkSafeSquare(z, row, c)) open++;
    }
    if (open > 0) return row;
  }
  return getNextExtraRowIndex(z);
}

function addBottomSafeSquareForPlayer(z, player, c = 1) {
  if (typeof G === 'undefined' || !G || !G.board || !G.board[z]) return null;
  const col = Math.max(0, Math.min(3, Number(c) || 0));
  ensureExtraRowOwnerState(z);
  const row = getMarkSafeSquareChoiceRow(z, player);
  if (row < 3) return null;
  const neededExtraRows = row - 2;
  while ((Number(G.extraRows[z]) || 0) < neededExtraRows) {
    G.extraRows[z] = (Number(G.extraRows[z]) || 0) + 1;
    if (!Array.isArray(G.extraRowOwners[z])) G.extraRowOwners[z] = [];
    G.extraRowOwners[z][G.extraRows[z] - 1] = null;
  }
  const columnCount = 4;
  if (!G.board[z][row]) G.board[z][row] = Array(columnCount).fill(null);
  while (G.board[z][row].length < columnCount) G.board[z][row].push(null);
  const squares = ensureMarkSafeSquareState();
  if (G.board[z][row][col]) return null;
  if (squares.some(s => s.z === z && s.r === row && s.c === col)) return null;
  squares.push({ z, r: row, c: col, owner: player, source: 'mark' });
  if (typeof window !== 'undefined') {
    window.FATE_RUNTIME_FORCE_DOM_BOARD = true;
    window.FATE_FORCE_DOM_BOARD_UNTIL = (typeof performance !== 'undefined' && performance.now) ? performance.now() + 3000 : Date.now() + 3000;
    document.documentElement.classList.remove('fate-canvas-board-mode');
    const canvas = document.getElementById('fate-board-canvas');
    if (canvas) canvas.style.display = 'none';
    if (typeof window.invalidateFateRenderCaches === 'function') window.invalidateFateRenderCaches();
  }
  return { z, r: row, c: col };
}

function isPlayableSafeSquare(z, r, c, player) {
  if (r < 3) return true;
  if (isFullExtraSafeRow(z, r)) return getExtraSafeRowOwner(z, r) === player;
  return isMarkSafeSquare(z, r, c, player);
}

function addSafeSquareForPlayer(z, player) {
  if (typeof G === 'undefined' || !G || !G.board || !G.board[z]) return null;
  if (!G.extraCells) G.extraCells = createEmptyExtraCells();
  const row = getSafeRowForPlayer(player);
  if (!G.extraCells[z]) G.extraCells[z] = Array.from({ length: 3 }, () => ({ p1: 0, p2: 0 }));
  if (!G.extraCells[z][row]) G.extraCells[z][row] = { p1: 0, p2: 0 };
  if (!G.board[z][row]) G.board[z][row] = Array(3).fill(null);
  const key = player === 0 ? 'p1' : 'p2';
  G.extraCells[z][row][key] = (Number(G.extraCells[z][row][key]) || 0) + 1;
  const uniformFour = typeof window === 'undefined' || (window.FATE_ZONE_CONTROL_REWORK_ENABLED !== false
    && window.FATE_EXPANDED_CONTESTED_ROW_ENABLED !== false
    && window.FATE_ZONE_444_LAYOUT_ENABLED !== false);
  const targetLen = (uniformFour ? 4 : 3) + G.extraCells[z][row][key];
  while (G.board[z][row].length < targetLen) G.board[z][row].push(null);
  return { z, r: row, c: targetLen - 1 };
}

function getFateRng() {
  if (typeof G !== 'undefined' && G && typeof G._onlineRng === 'function') return G._onlineRng;
  return Math.random;
}

function initLandscapeForSong(song) {
  if (typeof G === 'undefined' || !G) return null;
  if ((typeof _tutorialActive !== 'undefined' && _tutorialActive) || (typeof CURRENT_MODE !== 'undefined' && CURRENT_MODE === 'tutorial')) {
    G.landscapeId = null;
    G.landscape = null;
    G.landscapeBgNum = null;
    G._landscapeState = null;
    if (typeof renderLandscapePanel === 'function') renderLandscapePanel();
    return null;
  }
  const bgNum = Math.max(1, Math.min(24, parseInt(String(song || 'board1').replace('board', ''), 10) || 1));
  const id = 'igb' + bgNum;
  const landscape = (typeof LANDSCAPES !== 'undefined' && LANDSCAPES) ? LANDSCAPES[id] : null;
  G.landscapeId = id;
  G.landscape = landscape || null;
  G.landscapeBgNum = bgNum;
  if (!G._landscapeState || G._landscapeState.id !== id) {
    const rng = getFateRng();
    G._landscapeState = {
      id,
      targetZone: (landscape && landscape.needsTargetZone) ? Math.floor(rng() * 3) : null,
      targetZones: id === 'igb22' ? (function(){ const first=Math.floor(rng()*3); return [first, (first + 1 + Math.floor(rng()*2)) % 3].sort(); })() : null,
      consolidations: [0, 0],
      zoneFateBonuses: [[0, 0, 0], [0, 0, 0]],
      resolvedTurns: {},
      eventideMovedIids: {},
      drawPhaseCounts: [0, 0],
      supporterEffectsThisTurn: [0, 0],
      handTurnCounts: [0, 0],
      handLastResolvedGameTurns: [null, null],
      rotationStartedAt: id === 'igb17' ? Date.now() : null,
      igb20FateThresholdClaims: {},
      igb20PendingFateThreshold: null,
      igb20Winner: null,
      igb20ChoiceResolved: false,
      igb20Declined: false,
      igb20DiscardedIid: null,
      igb21CatalogUses: [0, 0],
      twilightRecoveryUses: G._landscapeState?.twilightRecoveryUses?.slice() || [0, 0]
    };
    if (id === 'igb19' && Array.isArray(G.players)) {
      G.players.forEach(function(player, playerIndex){
        if (!player || !Array.isArray(player.hand)) return;
        player.hand.forEach(function(card){ if(card._igb19HandOwner !== playerIndex || !Number.isFinite(card._igb19HandTurnsRemaining)) resetCaliforniqueHandTenure(card, playerIndex); });
      });
    }
  }
  if (typeof applyContinuousEffects === 'function') applyContinuousEffects();
  if (typeof renderLandscapePanel === 'function') renderLandscapePanel();
  return landscape;
}

function getCurrentLandscape() {
  if (typeof G === 'undefined' || !G) return null;
  const id = G.landscapeId || null;
  if (G.landscape && (!id || String(G.landscape.id || '') === String(id))) return G.landscape;
  return id && typeof LANDSCAPES !== 'undefined' ? LANDSCAPES[id] : null;
}

function isLandscapeActive(id) {
  const landscape = getCurrentLandscape();
  return !!(landscape && landscape.id === id);
}

function getLandscapeState() {
  if (typeof G === 'undefined' || !G) return null;
  const landscape = getCurrentLandscape();
  if (!G._landscapeState) G._landscapeState = { id:G.landscapeId || '', consolidations:[0,0], zoneFateBonuses:[[0,0,0],[0,0,0]], resolvedTurns:{}, eventideMovedIids:{}, drawPhaseCounts:[0,0], supporterEffectsThisTurn:[0,0] };
  if (!Array.isArray(G._landscapeState.consolidations)) G._landscapeState.consolidations = [0,0];
  if (!Array.isArray(G._landscapeState.zoneFateBonuses)) G._landscapeState.zoneFateBonuses = [[0,0,0],[0,0,0]];
  if (!G._landscapeState.resolvedTurns) G._landscapeState.resolvedTurns = {};
  if (!G._landscapeState.eventideMovedIids) G._landscapeState.eventideMovedIids = {};
  if (!Array.isArray(G._landscapeState.drawPhaseCounts)) G._landscapeState.drawPhaseCounts = [0,0];
  if (!Array.isArray(G._landscapeState.supporterEffectsThisTurn)) G._landscapeState.supporterEffectsThisTurn = [0,0];
  if (!Array.isArray(G._landscapeState.handTurnCounts)) G._landscapeState.handTurnCounts = [0,0];
  if (!Array.isArray(G._landscapeState.handLastResolvedGameTurns)) G._landscapeState.handLastResolvedGameTurns = [null,null];
  if (!G._landscapeState.igb20FateThresholdClaims || typeof G._landscapeState.igb20FateThresholdClaims !== 'object') G._landscapeState.igb20FateThresholdClaims = {};
  if (typeof G._landscapeState.igb20PendingFateThreshold === 'undefined') G._landscapeState.igb20PendingFateThreshold = null;
  if (typeof G._landscapeState.igb20ChoiceResolved !== 'boolean') G._landscapeState.igb20ChoiceResolved = false;
  if (typeof G._landscapeState.igb20Declined !== 'boolean') G._landscapeState.igb20Declined = false;
  if (!Array.isArray(G._landscapeState.igb21CatalogUses)) G._landscapeState.igb21CatalogUses = [0,0];
  if (landscape && landscape.id === 'igb22' && (!Array.isArray(G._landscapeState.targetZones) || G._landscapeState.targetZones.length !== 2)) {
    const rng = getFateRng();
    const first = Math.floor(rng() * 3);
    G._landscapeState.targetZones = [first, (first + 1 + Math.floor(rng() * 2)) % 3].sort();
  }
  if (landscape && landscape.id === 'igb17' && !Number.isFinite(Number(G._landscapeState.rotationStartedAt))) {
    G._landscapeState.rotationStartedAt = Date.now();
  }
  if (landscape && landscape.needsTargetZone && typeof G._landscapeState.targetZone !== 'number') {
    G._landscapeState.targetZone = Math.floor(getFateRng() * 3);
  }
  return G._landscapeState;
}

function getLandscapeZoneFateBonus(player, z) {
  const st = getLandscapeState();
  return Number(st && st.zoneFateBonuses && st.zoneFateBonuses[player] && st.zoneFateBonuses[player][z]) || 0;
}

function getLandscapeFateCapForZone(z) {
  return null;
}

function getLandscapeTotalFate(player) {
  if (typeof G === 'undefined' || !G || !Array.isArray(G.board)) return 0;
  // Pella races use scored Fate, including zone-wide reductions and bonuses.
  if (G.landscapeId === 'igb20' && typeof getZoneScore === 'function') {
    return G.board.reduce(function(total, zone, z){
      return total + (Array.isArray(zone) ? Math.max(0, Number(getZoneScore(z, player)) || 0) : 0);
    }, 0);
  }
  let total = 0;
  G.board.forEach(function(zone, z){
    if (!Array.isArray(zone)) return;
    zone.forEach(function(row){
      if (!Array.isArray(row)) return;
      row.forEach(function(card){
        if (!card || card.owner !== player) return;
        const hidden = typeof isFaceDownCard === 'function' && isFaceDownCard(card);
        if (hidden) return;
        const value = typeof getEffectiveFate === 'function'
          ? getEffectiveFate(card, z)
          : (card.currentFate ?? card.fate ?? 0);
        total += Math.max(0, Number(value) || 0);
      });
    });
  });
  return total;
}

function getFlowingCurrentsLeader() {
  if (!isLandscapeActive('igb5')) return null;
  const p0 = getLandscapeTotalFate(0);
  const p1 = getLandscapeTotalFate(1);
  if (p0 === p1) return null;
  return p0 > p1 ? 0 : 1;
}

function addLandscapeZoneFateBonus(player, z, amount, sfxKind = 'major') {
  const st = getLandscapeState();
  if (!st) return false;
  if (!Array.isArray(st.zoneFateBonuses[player])) st.zoneFateBonuses[player] = [0,0,0];
  st.zoneFateBonuses[player][z] = (Number(st.zoneFateBonuses[player][z]) || 0) + (Number(amount) || 0);
  if (typeof triggerLandscapeFlash === 'function') triggerLandscapeFlash('Landscape effect applied', sfxKind);
  if (typeof renderGame === 'function') renderGame({scores:true, landscape:true});
  return true;
}

function addFullExtraSafeRowForPlayer(z, player, source, opts = {}) {
  if (typeof G === 'undefined' || !G || !G.board || !G.board[z]) return false;
  ensureExtraRowOwnerState(z);
  const row = getNextExtraRowIndex(z);
  const hadExtraRowStructure = row > 3 || (Array.isArray(G.markSafeSquares) && G.markSafeSquares.some(s => s && s.z === z));
  G.extraRows[z] = (Number(G.extraRows[z]) || 0) + 1;
  const columns = Math.max(3, Number(opts.columns) || 3);
  if (!G.board[z][row]) G.board[z][row] = Array(columns).fill(null);
  while (G.board[z][row].length < columns) G.board[z][row].push(null);
  G.extraRowOwners[z][row - 3] = player;
  if (!Array.isArray(G.extraRowFullOwners)) G.extraRowFullOwners = [null, null, null];
  G.extraRowFullOwners[z] = hadExtraRowStructure ? null : player;
  if (opts.landscape !== false && typeof triggerLandscapeFlash === 'function') triggerLandscapeFlash(source || 'Landscape row created', opts.sfxKind || 'major');
  if (typeof refreshStatusEffectsNow === 'function') refreshStatusEffectsNow();
  return true;
}

function isDiscardRecoveryBlockedByLandscape() {
  return false;
}

function getRecoverableDiscardCards(player, filter) {
  if (isDiscardRecoveryBlockedByLandscape()) return [];
  const discard = G && G.players && G.players[player] ? (G.players[player].discard || []) : [];
  return typeof filter === 'function' ? discard.filter(filter) : discard.slice();
}

function applyLandscapePlacementBonuses(card, z, r, c) {
  if (!card) return 0;
  if(card.counterResourceKey && !card.counters?.wodnyCounterFirstSetChecked){
    card.counters ||= {};
    card.counters.wodnyCounterFirstSetChecked=true;
    if(isLandscapeActive('igb18')){
      card.counters[card.counterResourceKey]=Math.max(0,Number(card.counters[card.counterResourceKey])||0)+2;
      window.playLandscapeCue?.('igb18');
    }
  }
  if (!Array.isArray(card._landscapeBonusIds)) card._landscapeBonusIds = [];
  if (typeof isFullyEffectImmuneCard === 'function' ? isFullyEffectImmuneCard(card) : isCardEffectImmutable(card)) return 0;
  let bonus = 0;
  let playFeedback = false;
  if (isLandscapeActive('igb5') && card.owner === getFlowingCurrentsLeader() && !card._landscapeBonusIds.includes('igb5')) {
    card._landscapeBonusIds.push('igb5');
    bonus += 2;
  }
  if (bonus) {
    card._landscapeStaticFateBonus = (Number(card._landscapeStaticFateBonus) || 0) + bonus;
    const before = Math.max(0, Number(card.currentFate ?? card.fate ?? 0) || 0);
    card.currentFate = Math.max(0, before + bonus);
    if (playFeedback && typeof playFateChangeSound === 'function') playFateChangeSound(card, before, card.currentFate, card.owner);
    if (playFeedback && typeof triggerLandscapeFlash === 'function') triggerLandscapeFlash('Landscape Fate bonus', 'minor');
  }
  const cap = typeof getLandscapeFateCapForZone === 'function' ? getLandscapeFateCapForZone(z) : null;
  if (cap != null) {
    const before = Math.max(0, Number(card.currentFate ?? card.fate ?? 0) || 0);
    if (before > cap) {
      card.currentFate = cap;
      if (typeof playFateChangeSound === 'function') playFateChangeSound(card, before, cap, card.owner);
      if (typeof triggerLandscapeFlash === 'function') triggerLandscapeFlash('Landscape Fate cap', 'minor');
    }
  }
  return bonus;
}

function trackLandscapeConsolidation(player, card, z) {
  const st = getLandscapeState();
  if (!st) return 0;
  st.consolidations[player] = (Number(st.consolidations[player]) || 0) + 1;
  if (isLandscapeActive('igb4') && card) card._zionMoraleCostPending = player;
  let bonus = 0;
  if (isLandscapeActive('igb3') && st.targetZone === z && G.turn <= 12 && !(card && typeof isFullyEffectImmuneCard === 'function' && isFullyEffectImmuneCard(card))) {
    bonus = 4;
    if (card) {
      card._landscapeStaticFateBonus = (Number(card._landscapeStaticFateBonus) || 0) + bonus;
      const before = Math.max(0, Number(card.currentFate ?? card.fate ?? 0) || 0);
      card.currentFate = Math.max(0, before + bonus);
      if (typeof playFateChangeSound === 'function') playFateChangeSound(card, before, card.currentFate, player);
      if (!Array.isArray(card._landscapeBonusIds)) card._landscapeBonusIds = [];
      card._landscapeBonusIds.push('igb3');
    }
    if (typeof triggerLandscapeFlash === 'function') triggerLandscapeFlash('Anchorage landscape bonus', 'minor');
  }
  return bonus;
}

function resolveZionConsolidationMoraleCost(card) {
  if (!card || (card._zionMoraleCostPending !== 0 && card._zionMoraleCostPending !== 1)) return false;
  const player = card._zionMoraleCostPending;
  delete card._zionMoraleCostPending;
  const morale = G?._moralePressure?.morale;
  if (!Array.isArray(morale)) return false;
  const before = Math.max(0, Number(morale[player]) || 0);
  morale[player] = Math.max(0, before - 8);
  window.presentLegacyMoraleDelta?.({playerIndex:player,before,after:morale[player],sourceIid:card.iid,reason:'ZION_CANYON_CONSOLIDATION_COST'});
  if (typeof triggerLandscapeFlash === 'function') triggerLandscapeFlash('Zion Canyon: -8 Morale', 'minor');
  return true;
}

function refreshStatusEffectsNow() {
  if (typeof applyContinuousEffects === 'function') applyContinuousEffects();
  if (typeof renderTopbarEffects === 'function') renderTopbarEffects();
  if (typeof updateTopBar === 'function') updateTopBar();
}

function createCardInstance(cardDef, owner) {
  const card = { ...cardDef };
  if (typeof G !== 'undefined' && G && typeof card.iid !== 'number') {
    G.instanceCounter = (G.instanceCounter || 0) + 1;
    card.iid = G.instanceCounter;
  }
  if (typeof owner === 'number') card.owner = owner;
  else if (typeof card.owner !== 'number') card.owner = 0;
  if (card.currentFate === undefined) card.currentFate = card.fate;
  if (card.bonusFate === undefined) card.bonusFate = 0;
  if (card.usesLeft === undefined) {
    card.usesLeft = card.id === '40' ? 2 : (card.id === '67' ? 1 : null);
  }
  if (card.immuneFlag === undefined) card.immuneFlag = false;
  if (card.cantBeReduced === undefined) card.cantBeReduced = false;
  if (card.cantBeMoved === undefined) card.cantBeMoved = false;
  if (card.faceDown === undefined) card.faceDown = false;
  if(typeof G!=='undefined' && G?._fourPlayer){card._fourPlayerSeat=card.owner===1?3:(window.getFourPlayerActingSeat?.()??0);delete card._fourPlayerProtected;}
  applyPermanentEffectImmunity(card);
  return card;
}

function isFaceDownCard(card) {
  return !!(card && card.faceDown);
}

function isAlpineInfantryCard(card) {
  return !!(card && String(card.id || '') === '76');
}

function isSouthWindSpearmanCard(card) {
  if(window.FATE_PRESSURE_CARD_REWORKS_ENABLED === true) return false;
  return !!(card && (String(card.id || '') === '20' || (typeof cardActsAsPassive === 'function' && cardActsAsPassive(card, '20'))));
}

function isCardCurrentlyOnField(card) {
  if (!card || typeof G === 'undefined' || !G || !Array.isArray(G.board)) return false;
  const iid = card.iid;
  for (let z = 0; z < G.board.length; z++) {
    const zone = G.board[z];
    if (!Array.isArray(zone)) continue;
    for (let r = 0; r < zone.length; r++) {
      const row = zone[r];
      if (!Array.isArray(row)) continue;
      for (let c = 0; c < row.length; c++) {
        const fieldCard = row[c];
        if (fieldCard === card || (iid != null && fieldCard && fieldCard.iid === iid)) return true;
      }
    }
  }
  return false;
}

function isAnickaVoyagerCard(card) {
  return !!(card && String(card.id || '') === 'bh01');
}

function isAliIndomitableHandCard(card) {
  return !!(card && String(card.id || '') === 'bh03' && card._bh03OpponentHand === true);
}

function isAchillesAdaptiveToken(card) {
  return !!(card && (card.achillesToken === true || /^token[2-5]$/i.test(String(card.id || ''))));
}

function shouldSuppressConsolidationCinematic(card) {
  // Adaptive Tactics may declare how rules classify its placement, but it is
  // always a token presentation and must never enter a character cinematic.
  return isAchillesAdaptiveToken(card) || String(card && card.rarity || '').toLowerCase() === 'circle';
}

function isInnatelyFullyEffectImmuneCard(card) {
  return isAliIndomitableHandCard(card);
}

function isFishCounter(card) {
  return !!card && (card.fishCounter === true || card.counters?.fishCounter === true || String(card.id) === 'token-fish');
}

function isWojciechPierogiCounter(card) {
  return !!(card && (card.pierogiCounter === true || String(card.id || '') === 'token1'));
}

function isWhisperOfTheHeartToken(card) {
  return !!(card && (card.whisperLandscapeToken === true || String(card.id || '') === 'whisper17'));
}

function isCardEffectImmutable(card) {
  return isAlpineInfantryCard(card) || isWojciechPierogiCounter(card);
}

function canApparitionDiscard(source, card, z, r, c, player) {
  return !!(card && card.owner === player && card.iid !== source.iid
    && isCardCharacterForRules(card, player)
    && !isTargetImmuneToEffectOwner(card, player)
    && !(typeof isZoeFieldLeaveLockedAt === 'function' && isZoeFieldLeaveLockedAt(card,z,r,c)));
}

function isOpponentEffectOnlyImmuneCard(card) {
  if(!card) return false;
  if(typeof window !== 'undefined' && window.getCustardStatuses?.().some(s=>Number(s.playerIndex)===Number(card.controller ?? card.owner))) return true;
  if(String(card.id || '') === '124') return true;
  if(card._igb24OpponentEffectImmune === true || card._immuneByMakenna === true || card.opponentEffectImmune === true) return true;
  if(typeof G === 'undefined' || !G || !Array.isArray(G.board)) return false;
  let targetPosition = null;
  for(let z=0;z<G.board.length&&!targetPosition;z+=1){
    for(let r=0;r<(G.board[z]||[]).length&&!targetPosition;r+=1){
      for(let c=0;c<(G.board[z][r]||[]).length;c+=1){
        if(G.board[z][r][c] === card){ targetPosition={z:z,r:r,c:c}; break; }
      }
    }
  }
  if(!targetPosition) return false;
  const owner = card.controller === 0 || card.controller === 1 ? card.controller : card.owner;
  for(let r=Math.max(0,targetPosition.r-1);r<=Math.min((G.board[targetPosition.z]||[]).length-1,targetPosition.r+1);r+=1){
    for(let c=Math.max(0,targetPosition.c-1);c<=Math.min((G.board[targetPosition.z][r]||[]).length-1,targetPosition.c+1);c+=1){
      if(r===targetPosition.r&&c===targetPosition.c) continue;
      const source=G.board[targetPosition.z][r][c];
      if(!source || Number(source.owner)!==Number(owner)) continue;
      const actsAs101=typeof cardActsAsPassive==='function'?cardActsAsPassive(source,'101'):String(source.id||'')==='101';
      // Jorge no longer grants adjacent immunity.
    }
  }
  return false;
}

function isTargetImmuneToEffectOwner(card, effectOwner) {
  if (!card) return false;
  if(effectOwner===0 && window.isFourPlayerAIProtected?.(card)) return true;
  if (isFullyEffectImmuneCard(card)) return true;
  const controller = card.controller === 0 || card.controller === 1 ? card.controller : card.owner;
  return isOpponentEffectOnlyImmuneCard(card) && typeof effectOwner === 'number' && Number(controller) !== Number(effectOwner);
}

function isFullyEffectImmuneCard(card) {
  if (!card) return false;
  return isCardEffectImmutable(card) || isInnatelyFullyEffectImmuneCard(card) || (card.immuneFlag === true && !isOpponentEffectOnlyImmuneCard(card));
}

function applyPermanentEffectImmunity(card) {
  const immutable = isCardEffectImmutable(card);
  const innatelyImmune = isInnatelyFullyEffectImmuneCard(card);
  if (!immutable && !innatelyImmune) return false;
  card.immuneFlag = true;
  card.cantBeReduced = true;
  if (immutable) {
    card.noBonus = true;
    card.noConsolidate = true;
    card._effectImmutable = true;
  }
  delete card._wciBonus;
  delete card._handCostDelta;
  delete card._reinforcementBonus;
  delete card._markedForDeath;
  delete card._reinforcementOverride;
  return true;
}

function canViewerSeeFaceDownCard(card, viewerP = getPerspectivePlayerIndex()) {
  if (!card) return false;
  return !isFaceDownCard(card) || card.owner === viewerP;
}

function getLiveCardFate(card) {
  if (!card) return 0;
  if (typeof card.currentFate === 'number') return card.currentFate;
  return typeof card.fate === 'number' ? card.fate : 0;
}

function markEffectFateVisualDelta(card, beforeValue, afterValue, source = 'effect') {
  if (!card) return false;
  const before = Math.max(0, Number(beforeValue) || 0);
  const after = Math.max(0, Number(afterValue) || 0);
  if (before === after) return false;
  card._effectFateVisualSeq = (Number(card._effectFateVisualSeq) || 0) + 1;
  card._effectFateVisualDelta = {
    seq: card._effectFateVisualSeq,
    before,
    after,
    delta: after - before,
    source: String(source || 'effect'),
    at: Date.now()
  };
  return true;
}

function shouldShowEffectFateVisualDelta(card, beforeValue, afterValue) {
  if (!card || !card._effectFateVisualDelta) return false;
  const marker = card._effectFateVisualDelta;
  const before = Math.max(0, Number(beforeValue) || 0);
  const after = Math.max(0, Number(afterValue) || 0);
  if (before === after) return false;
  if (Number(marker.before) !== before || Number(marker.after) !== after) return false;
  if (Number(marker.delta) !== after - before) return false;
  return Date.now() - (Number(marker.at) || 0) <= 3500;
}

function getFateFeedbackPresentationBlockUntil() {
  const now = Date.now();
  let until = 0;
  if (typeof G !== 'undefined' && G) {
    until = Math.max(
      Number(G._actionPresentationLockUntil) || 0,
      Number(G._cinematicUiLockUntil) || 0,
      Number(G._effectActivationPresentationLockUntil) || 0,
      Number(G._postConsolidationFateFeedbackUntil) || 0,
      Number(G._coordinatorSignatureUntil) || 0
    );
  }
  let presentationActive = false;
  try {
    const presenter = typeof window !== 'undefined' ? window.FateActionPresentation : null;
    presentationActive = !!(presenter && typeof presenter.isActive === 'function' && presenter.isActive());
  } catch(e) {}
  let cinematicActive = false;
  try {
    cinematicActive = !!(document.body && document.body.classList.contains('cinematic-lock'))
      || !!document.querySelector('.cc-overlay-v2');
  } catch(e) {}
  const landscapeImmediate = typeof G !== 'undefined' && G
    ? Number(G._landscapeFeedbackImmediateUntil) || 0
    : 0;
  if (landscapeImmediate > now && !cinematicActive) return 0;
  if (presentationActive || cinematicActive) until = Math.max(until, now + 120);
  return until > now ? until : 0;
}

if (typeof window !== 'undefined') {
  window.getFateFeedbackPresentationBlockUntil = getFateFeedbackPresentationBlockUntil;
}

function getPrintedFateLabel(card) {
  if (!card) return '';
  return card.xFate ? 'X' : card.fate;
}

function cardNameMatchesAny(card, names) {
  if (!card || !card.name || !Array.isArray(names)) return false;
  const normalized = String(card.name).toLowerCase();
  return names.some(name => normalized.includes(String(name).toLowerCase()));
}

function controlsNamedCard(owner, names, opts = {}) {
  if (typeof owner !== 'number' || typeof forEachBoardCard !== 'function') return false;
  let found = false;
  forEachBoardCard(function(card) {
    if(found || !card || card.owner !== owner) return;
    if(opts.excludeIid != null && card.iid === opts.excludeIid) return;
    if(cardNameMatchesAny(card, names)) found = true;
  });
  return found;
}

function getPlayerForHandCard(card) {
  if (!card || typeof G === 'undefined' || !G || !Array.isArray(G.players)) return typeof card?.owner === 'number' ? card.owner : 0;
  for (let p = 0; p < G.players.length; p++) {
    if (G.players[p] && Array.isArray(G.players[p].hand) && G.players[p].hand.some(c => c && c.iid === card.iid)) return p;
  }
  return typeof card.owner === 'number' ? card.owner : 0;
}

function playerHasMoreCharactersThanSupportersInHand(owner) {
  if (typeof G === 'undefined' || !G || !G.players || !G.players[owner]) return false;
  let characters = 0, supporters = 0;
  G.players[owner].hand.forEach(function(card) {
    if(!card) return;
    if(typeof isCardSupporterForRules === 'function' ? isCardSupporterForRules(card, owner) : card.type === 'Supporter') supporters++;
    if(typeof isCardCharacterForRules === 'function' ? isCardCharacterForRules(card, owner) : card.type !== 'Supporter') characters++;
  });
  return characters > supporters;
}

function cardUsesCharacterConsolidationTributes(card) {
  return !!(card && (card.id === '99' || card.id === '100'));
}

function isBlameGameActive(owner) {
  const fx = G && Array.isArray(G._blameGameEffects) ? G._blameGameEffects[owner] : null;
  return !!(fx && fx.active && (Number(fx.turnsLeft) || 0) > 0);
}

function getCardStructuralType(card) {
  if(!card) return '';
  return String(card._bh14OriginalType || card.counters?.bh14OriginalType || card.type || '');
}

const SUPPORTER_HARD_TURN_CAP = 5;

function isStructurallySupporterCard(card) {
  return !!card && getCardStructuralType(card) === 'Supporter'
    && !(typeof isWojciechPierogiCounter === 'function' && isWojciechPierogiCounter(card));
}

function getSupporterHardCapCount(player) {
  const resolvedPlayer = Number.isInteger(Number(player)) ? Number(player) : Number(G?.currentPlayer || 0);
  if(!Array.isArray(G.supportersSetForCapThisTurn)) G.supportersSetForCapThisTurn = [0, 0];
  return Math.max(0, Number(G.supportersSetForCapThisTurn[resolvedPlayer]) || 0);
}

function isSupporterHardCapReached(player) {
  return getSupporterHardCapCount(player) >= SUPPORTER_HARD_TURN_CAP;
}

function recordSupporterHardCapSet(card, player) {
  if(!isStructurallySupporterCard(card)) return false;
  const resolvedPlayer = Number.isInteger(Number(player)) ? Number(player) : Number(card.owner);
  if(!Array.isArray(G.supportersSetForCapThisTurn)) G.supportersSetForCapThisTurn = [0, 0];
  G.supportersSetForCapThisTurn[resolvedPlayer] = Math.min(
    SUPPORTER_HARD_TURN_CAP,
    getSupporterHardCapCount(resolvedPlayer) + 1
  );
  if(G.supportersSetForCapThisTurn[resolvedPlayer] === SUPPORTER_HARD_TURN_CAP
    && typeof showSupporterHardCapBanner === 'function'){
    showSupporterHardCapBanner(resolvedPlayer);
  }
  return true;
}

function getCardEffectType(card) {
  if(!card) return '';
  return String(card._bh14DeclaredType || card.counters?.bh14DeclaredType || getCardStructuralType(card));
}

function cardHasEffectType(card, type) {
  const normalize = value=>String(value || '').replace(/^Improviser$/i, 'Improvisor').toLowerCase();
  return normalize(getCardEffectType(card)) === normalize(type);
}

// Effect-facing classification includes Blame Game without changing the
// printed structural type used for placement and reinforcement costs.
function cardHasCurrentEffectType(card, type) {
  if(!card) return false;
  if(getCardStructuralType(card) === 'Supporter' && isBlameGameActive(card.owner)) return type === 'Character';
  return cardHasEffectType(card, type);
}

function isCardSupporterForRules(card, owner) {
  if(!card || isWojciechPierogiCounter(card) || getCardStructuralType(card) !== 'Supporter') return false;
  const resolvedOwner = typeof owner === 'number' ? owner : card.owner;
  return !isBlameGameActive(resolvedOwner);
}

function isCardCharacterForRules(card, owner) {
  if(isFishCounter(card)) return false;
  if(!card || isWojciechPierogiCounter(card)) return false;
  if(getCardStructuralType(card) !== 'Supporter') return true;
  const resolvedOwner = typeof owner === 'number' ? owner : card.owner;
  return isBlameGameActive(resolvedOwner);
}

const CALIFORNIQUE_HAND_TURN_LIMIT = 3;

function isCaliforniqueCharacterCard(card) {
  if (!card || isWojciechPierogiCounter(card)) return false;
  const type = String(card.type || '');
  return !!type && type !== 'Supporter' && type !== 'Counter';
}

function resetCaliforniqueHandTenure(card, handOwner) {
  if (!card) return false;
  delete card._igb19HandTurnsRemaining;
  delete card._igb19HandOwner;
  delete card._igb19LastCountedHandTurn;
  if (!(typeof isLandscapeActive === 'function' && isLandscapeActive('igb19'))) return false;
  if (!isCaliforniqueCharacterCard(card) || (typeof isFullyEffectImmuneCard === 'function' && isFullyEffectImmuneCard(card))) return false;
  const owner = handOwner === 0 || handOwner === 1 ? handOwner : getPlayerForHandCard(card);
  card._igb19HandTurnsRemaining = CALIFORNIQUE_HAND_TURN_LIMIT;
  card._igb19HandOwner = owner;
  const state = typeof getLandscapeState === 'function' ? getLandscapeState() : null;
  card._igb19LastCountedHandTurn = Math.max(0, Number(state && state.handTurnCounts && state.handTurnCounts[owner]) || 0);
  return true;
}

function getCaliforniqueHandTurnsRemaining(card) {
  if (!card || !(typeof isLandscapeActive === 'function' && isLandscapeActive('igb19'))) return null;
  if (!isCaliforniqueCharacterCard(card) || (typeof isFullyEffectImmuneCard === 'function' && isFullyEffectImmuneCard(card)) || typeof G === 'undefined' || !G || !Array.isArray(G.players)) return null;
  const owner = getPlayerForHandCard(card);
  const hand = G.players[owner] && G.players[owner].hand;
  if (!Array.isArray(hand) || !hand.some(function(entry){
    return entry === card || String(entry && entry.iid || '') === String(card.iid || '');
  })) return null;
  if (Number(card._igb19HandOwner) !== Number(owner)) return CALIFORNIQUE_HAND_TURN_LIMIT;
  const stored = Number(card._igb19HandTurnsRemaining);
  return Number.isFinite(stored) ? Math.max(1, Math.min(CALIFORNIQUE_HAND_TURN_LIMIT, Math.floor(stored))) : CALIFORNIQUE_HAND_TURN_LIMIT;
}

const FELICYTA_TIMED_LANDSCAPE_TURNS = Object.freeze({igb2:14, igb8:10});

function getTimedLandscapeResolutionTurn(id) {
  return Number(FELICYTA_TIMED_LANDSCAPE_TURNS[String(id || '')]) || 0;
}

function getFelicitaLandscapeChangeBlockReason(targetId) {
  if(typeof G === 'undefined' || !G) return '';
  const turn = Math.max(1, Number(G.turn) || 1);
  const current = typeof getCurrentLandscape === 'function' ? getCurrentLandscape() : null;
  const currentId = String((current && current.id) || G.landscapeId || '');
  const nextId = String(targetId || '');
  if(nextId && nextId === currentId) return 'Choose a different landscape.';
  const state = typeof getLandscapeState === 'function' ? getLandscapeState() : G._landscapeState;
  const resolvedTurns = state && state.resolvedTurns ? state.resolvedTurns : {};
  if(currentId === 'igb24' && turn >= 16 && (!nextId || nextId !== currentId)) {
    return 'The Moscow Protest cannot be changed away from once Turn 16 begins.';
  }
  if(nextId === 'igb24' && turn >= 16 && turn <= 20) {
    return 'The Tipping Point cannot be entered on turns 16–20.';
  }
  const currentResolutionTurn = getTimedLandscapeResolutionTurn(currentId);
  if(currentResolutionTurn && !resolvedTurns[currentId] && turn >= currentResolutionTurn - 4 && (!nextId || nextId !== currentId)) {
    const currentName = currentId === 'igb2' ? 'ALPINE Headquarters' : 'Qingdao';
    return currentName + ' resolves on turn ' + currentResolutionTurn + ' and cannot be changed away from during its final four turns.';
  }
  const nextResolutionTurn = getTimedLandscapeResolutionTurn(nextId);
  if(nextResolutionTurn && nextId !== currentId && turn >= nextResolutionTurn - 4) {
    const nextName = nextId === 'igb2' ? 'ALPINE Headquarters' : 'Qingdao';
    return nextName + ' resolves on turn ' + nextResolutionTurn + ' and cannot be entered during its final four turns.';
  }
  return '';
}

function showFelicitaLandscapeChangeBlockedBanner(reason) {
  const text = String(reason || 'This timed landscape cannot be changed right now.');
  if(typeof toast === 'function') toast('Landscape Change Blocked: ' + text);
  if(typeof triggerLandscapeFlash === 'function') triggerLandscapeFlash('Landscape change blocked', 'major');
  if(typeof showBlockedAnimation === 'function') showBlockedAnimation('LANDSCAPE CHANGE BLOCKED');
  else if(typeof playSfx === 'function') playSfx('blocked');
}

function ensureAdministrativeBloatEffects() {
  if(typeof G === 'undefined' || !G) return [];
  if(!Array.isArray(G._administrativeBloatEffects)) G._administrativeBloatEffects = [];
  G._administrativeBloatEffects = G._administrativeBloatEffects.filter(function(effect){
    return effect && (effect.target === 0 || effect.target === 1) && (Number(effect.remaining) || 0) > 0;
  });
  return G._administrativeBloatEffects;
}

function getAdministrativeBloatCostPenalty(owner) {
  return ensureAdministrativeBloatEffects().reduce(function(total, effect){
    if(Number(effect.target) !== Number(owner)) return total;
    return total + Math.max(0, Number(effect.amount) || 1);
  }, 0);
}

function activateAdministrativeBloat(sourceOwner, sourceCard) {
  const owner = Number(sourceOwner);
  if(owner !== 0 && owner !== 1) return false;
  ensureAdministrativeBloatEffects().push({
    target:1 - owner,
    sourceOwner:owner,
    sourceIid:sourceCard && sourceCard.iid != null ? sourceCard.iid : null,
    remaining:2,
    amount:1
  });
  return true;
}

function consumeAdministrativeBloatForPlayer(owner) {
  let consumed = 0;
  ensureAdministrativeBloatEffects().forEach(function(effect){
    if(Number(effect.target) !== Number(owner)) return;
    effect.remaining = Math.max(0, (Number(effect.remaining) || 0) - 1);
    consumed++;
  });
  ensureAdministrativeBloatEffects();
  return consumed;
}

function isSnowOnCarpathiansLandscapeActive() {
  const landscape = typeof getCurrentLandscape === 'function' ? getCurrentLandscape() : null;
  const name = String((landscape && (landscape.name || landscape.shortName)) || '').toLowerCase();
  return name.includes('snow on the carpathians') || name.includes('carpathian');
}

function getPlacedCardFate(card, options = {}) {
  if (!card) return 0;
  applyPermanentEffectImmunity(card);
  const printedFate = typeof card.fate === 'number' ? card.fate : 0;
  const tributeCount = typeof options.tributeCount === 'number' ? options.tributeCount : 0;
  const bonusFate = typeof options.bonusFate === 'number' ? options.bonusFate : 0;
  const carriedDelta = getLiveCardFate(card) - printedFate;
  const basePlacedFate = printedFate;
  let placedFate = basePlacedFate + carriedDelta;
  if (!isCardEffectImmutable(card)) {
    placedFate += bonusFate;
    if (card._wciBonus) placedFate += 2;
  }
  return placedFate;
}

function getDisplayedCardCost(card) {
  if (!card) return 0;
  applyPermanentEffectImmunity(card);
  const owner = getPlayerForHandCard(card);
  const hasConditionalFreeCost = card.id === '99' && controlsNamedCard(owner, ['Rozsi', 'Zsofia']);
  const bloatPenalty = isCardCharacterForRules(card, owner) ? getAdministrativeBloatCostPenalty(owner) : 0;
  // Resolve printed cost from the current catalog rather than trusting a card
  // instance serialized before a balance/art update. Runtime discounts still use
  // _handCostDelta below, while configured Achilles tokens remain instance-based.
  const canonical = typeof CARDS !== 'undefined' && Array.isArray(CARDS) && !card.achillesToken
    ? CARDS.find(function(def){ return def && String(def.id || '') === String(card.id || ''); })
    : null;
  const canonicalCost = canonical && typeof canonical.cost === 'number'
    ? canonical.cost
    : (typeof card.cost === 'number' ? card.cost : 0);
  const printedCost = hasConditionalFreeCost ? 0 : canonicalCost;
  if (isCardEffectImmutable(card)) return Math.max(0, printedCost + bloatPenalty);
  return Math.max(0, printedCost - (Number(card._villagerCostReduction) || 0) + (Number(card._handCostDelta) || 0) + bloatPenalty);
}

function recordHandCardEffectModifier(card, effect) {
  if (!card || !effect) return false;
  const key = String(effect.key || effect.name || 'effect');
  if (!Array.isArray(card._handEffectModifiers)) card._handEffectModifiers = [];
  let row = card._handEffectModifiers.find(function(item){ return item && item.key === key; });
  if (!row) {
    row = {
      key,
      name: String(effect.name || 'Effect'),
      text: String(effect.text || ''),
      fateDelta: 0,
      costDelta: 0
    };
    card._handEffectModifiers.push(row);
  }
  if (effect.name) row.name = String(effect.name);
  if (effect.text) row.text = String(effect.text);
  if (Number(effect.fateDelta)) row.fateDelta = (Number(row.fateDelta) || 0) + Number(effect.fateDelta);
  if (Number(effect.costDelta)) row.costDelta = (Number(row.costDelta) || 0) + Number(effect.costDelta);
  row.at = Date.now();
  return true;
}

function getHandCardEffectModifiers(card) {
  if (!card) return [];
  const rows = [];
  const seen = new Set();
  function addRow(row) {
    if (!row) return;
    const key = String(row.key || row.name || rows.length);
    if(key === 'chauffeur-free-set' && card.counters?.chauffeurFreeSet !== true) return;
    if (seen.has(key)) return;
    seen.add(key);
    const fateDelta = Number(row.fateDelta) || 0;
    const costDelta = Number(row.costDelta) || 0;
    let text = String(row.text || '');
    const parts = [];
    if (fateDelta) parts.push((fateDelta > 0 ? '+' : '') + fateDelta + ' Fate');
    if (costDelta) parts.push((costDelta > 0 ? '+' : '') + costDelta + ' Reinforcement cost');
    if (!text) text = parts.join(', ') || 'Card modified.';
    rows.push({ key, name:String(row.name || 'Effect'), text, fateDelta, costDelta });
  }
  if(card.counters?.greatOakFreeSet === true){
    addRow({key:'great-oak-free-set',name:'Great Oak Highschool',
      text:'Searched by Great Oak. This Supporter can be set for free once; its set still counts toward the hard Supporter cap.'});
  }
  if(card.counters?.chauffeurFreeSet === true && card.counters?.greatOakFreeSet !== true){
    addRow({key:'chauffeur-free-set',name:'Chauffeur — Free Set',
      text:'Created by Francisek. This card’s next set does not count toward the normal 2-Supporter-per-turn limit. It still counts toward the global 5-Supporter cap. This benefit is used up when this card is set.'});
  }
  const californiqueTurns = getCaliforniqueHandTurnsRemaining(card);
  if (californiqueTurns !== null) {
    addRow({
      key:'igb19-hand-expiry',
      name:'Californique',
      text:californiqueTurns + ' turn' + (californiqueTurns === 1 ? '' : 's') + ' left in hand before this Character is discarded.'
    });
  }
  if (isCardEffectImmutable(card)) return rows;
  if(card._villagerSearchApplied || card.counters?.villagerSearchApplied){
    const reduction=Number(card._villagerCostReduction ?? card.counters?.villagerCostReduction) || 0;
    addRow({key:'wodny-potok-villager',name:'A Snowy Village',
      text:'Wodny Potok Villager: searched into hand; cost reduced by 2 (minimum 0).',costDelta:-reduction});
  }
  const invested = Number(card.counters?.investmentFate);
  if(invested > 0) {
    // Older matches only recorded the total. Split it only when the gains are known.
    const count = Number(card.counters.investmentCount) || 1;
    const gains = Array.from({length:count}, (_,i)=>Number(card.counters['investmentGain'+(i+1)]) || 0);
    const missing = gains.filter(n=>!n).length;
    const balance = invested - gains.reduce((sum,n)=>sum+n,0);
    const known = missing === 1 || balance === missing*9 || balance === missing*18;
    gains.forEach(function(gain,i){
      const amount = gain || (known ? balance/missing : 0);
      addRow({key:'hugh-roberts-smart-investments:' + (i+1), name:'Smart Investments',
        text:amount ? '+' + amount + ' permanent Fate' : 'Smart Investments applied.',
        fateDelta:amount});
    });
  }
  const lightningGain = Number(card.counters?.sandomanFate);
  if(lightningGain > 0) addRow({
    key:'lightning-charge', name:'Lightning Charge',
    text:'+' + lightningGain + ' permanent Fate from Sandoman.', fateDelta:lightningGain
  });
  if (Array.isArray(card._handEffectModifiers)) card._handEffectModifiers.forEach(addRow);
  // Renderer snapshots and authoritative picker projections expose the same
  // rows without the legacy underscore. Accept both shapes so every picker
  // can show the information marker for a modified card.
  if (Array.isArray(card.handEffectModifiers)) card.handEffectModifiers.forEach(addRow);
  if (card._wciBonus || Number(card._handCostDelta)) {
    addRow({
      key:'west-caribbea-infantry',
      name:'West Caribbea Infantry',
      text:'The Company\'s Finest: -1 Reinforcement cost, +2 Fate when set.',
      fateDelta:card._wciBonus ? 2 : 0,
      costDelta:Number(card._handCostDelta) || 0
    });
  }
  const printed = Number(card.fate);
  const current = Number(card.currentFate);
  const permanentDebuffAmount = Math.max(0, Number(card._permanentFateDebuffAmount) || 0);
  const permanentFateCeiling = Number(card._permanentFateCeiling);
  const hasPermanentFateDebuff = card._permanentFateDebuffed === true || permanentDebuffAmount > 0 || Number.isFinite(permanentFateCeiling);
  if (hasPermanentFateDebuff) {
    const ceilingText = Number.isFinite(permanentFateCeiling)
      ? ' Its effective Fate cannot exceed ' + Math.max(0, permanentFateCeiling) + ' while this debuff remains.'
      : '';
    addRow({
      key:'permanent-fate-debuff',
      name:'Permanent Fate Debuff',
      text:'Previously permanently reduced by ' + permanentDebuffAmount + ' Fate.' + ceilingText + ' This persists through Coordinator auras, discard, recovery, and being set again.',
      fateDelta:-permanentDebuffAmount
    });
  } else if (Number.isFinite(printed) && Number.isFinite(current) && current < printed) {
    const reduction = printed - current;
    addRow({
      key:'fate-reduction',
      name:'Fate Reduced',
      text:'Current Fate is ' + reduction + ' below its printed value.',
      fateDelta:-reduction
    });
  } else if (Number.isFinite(printed) && Number.isFinite(current) && current > printed && !rows.some(function(row){ return Number(row.fateDelta) !== 0; })) {
    addRow({
      key:'fate-modified',
      name:'Fate Modified',
      text:'+' + (current - printed) + ' Fate from an active effect.',
      fateDelta:current - printed
    });
  }
  // Snapshots may already include a generic reduction alongside Precise Shot.
  const maria = rows.some(row=>row.key.startsWith('maria-song') || row.name==='Maria Song');
  return rows.filter(row=>!(maria && row.key==='fate-reduction')
    && !(invested>0 && row.key==='hugh-roberts-smart-investments'));
}

function getSupportReinforcementValue(card) {
  if(isFishCounter(card)) return 1;
  if (!card) return 0;
  applyPermanentEffectImmunity(card);
  if (isCardEffectImmutable(card)) {
    if (card.id === '09') return 2;
    if (card.id === '37' && card._returnUsed) return 0.5;
    return 1;
  }
  let value = 1;
  if (card.id === '09' && !(typeof isSupporterEffectSuppressed === 'function' && isSupporterEffectSuppressed(card))) value = 2;
  if (card.id === '37' && card._returnUsed) value = 0.5;
  if (Number(card._reinforcementBonus)) value += Number(card._reinforcementBonus);
  if (typeof isFullyEffectImmuneCard === 'function' && isFullyEffectImmuneCard(card)) return value;
  if (isLandscapeActive('igb10') && isCardSupporterForRules(card, card.owner) && card.aff === 'third_great_war') value += 1;
  return value;
}

function activateUsMarinesSuppressionEffect(player, opponent, options) {
  options = options || {};
  if(!options.silent && typeof playSfx==='function') playSfx('marinesBurst');
  G.oppSuppressedNextTurn = true;
  G.suppressTarget = opponent;
  if (!options.silent && typeof toast === 'function') toast('Opponent Supporter effects suppressed now and through their next turn!');
  if (typeof updateTopBar === 'function') updateTopBar();
  if (typeof refreshStatusEffectsNow === 'function') refreshStatusEffectsNow();
  return true;
}

function consumePendingPlacementFlags(sourceCard, placedCard) {
  if (sourceCard && sourceCard._wciBonus) delete sourceCard._wciBonus;
  if (placedCard && placedCard._wciBonus) delete placedCard._wciBonus;
  if (sourceCard && sourceCard._handCostDelta) delete sourceCard._handCostDelta;
  if (placedCard && placedCard._handCostDelta) delete placedCard._handCostDelta;
  if (sourceCard && sourceCard._handEffectModifiers) delete sourceCard._handEffectModifiers;
  if (placedCard && placedCard._handEffectModifiers) delete placedCard._handEffectModifiers;
  if (sourceCard) {
    delete sourceCard._igb19HandTurnsRemaining;
    delete sourceCard._igb19HandOwner;
    delete sourceCard._igb19LastCountedHandTurn;
  }
  if (placedCard) {
    delete placedCard._igb19HandTurnsRemaining;
    delete placedCard._igb19HandOwner;
    delete placedCard._igb19LastCountedHandTurn;
  }
}

if (typeof window !== 'undefined') {
  window.isAlpineInfantryCard = isAlpineInfantryCard;
  window.isSouthWindSpearmanCard = isSouthWindSpearmanCard;
  window.isAnickaVoyagerCard = isAnickaVoyagerCard;
  window.isAchillesAdaptiveToken = isAchillesAdaptiveToken;
  window.shouldSuppressConsolidationCinematic = shouldSuppressConsolidationCinematic;
  window.isAliIndomitableHandCard = isAliIndomitableHandCard;
  window.isInnatelyFullyEffectImmuneCard = isInnatelyFullyEffectImmuneCard;
  window.isCardEffectImmutable = isCardEffectImmutable;
  window.isWojciechPierogiCounter = isWojciechPierogiCounter;
  window.isWhisperOfTheHeartToken = isWhisperOfTheHeartToken;
  window.isOpponentEffectOnlyImmuneCard = isOpponentEffectOnlyImmuneCard;
  window.isTargetImmuneToEffectOwner = isTargetImmuneToEffectOwner;
  window.isFullyEffectImmuneCard = isFullyEffectImmuneCard;
  window.applyPermanentEffectImmunity = applyPermanentEffectImmunity;
  window.recordHandCardEffectModifier = recordHandCardEffectModifier;
  window.getHandCardEffectModifiers = getHandCardEffectModifiers;
  window.isCaliforniqueCharacterCard = isCaliforniqueCharacterCard;
  window.resetCaliforniqueHandTenure = resetCaliforniqueHandTenure;
  window.getCaliforniqueHandTurnsRemaining = getCaliforniqueHandTurnsRemaining;
  window.isCardSupporterForRules = isCardSupporterForRules;
  window.getCardStructuralType = getCardStructuralType;
  window.getCardEffectType = getCardEffectType;
  window.cardHasEffectType = cardHasEffectType;
  window.isCardCharacterForRules = isCardCharacterForRules;
  window.getFelicitaLandscapeChangeBlockReason = getFelicitaLandscapeChangeBlockReason;
  window.showFelicitaLandscapeChangeBlockedBanner = showFelicitaLandscapeChangeBlockedBanner;
  window.getAdministrativeBloatCostPenalty = getAdministrativeBloatCostPenalty;
  window.activateAdministrativeBloat = activateAdministrativeBloat;
  window.consumeAdministrativeBloatForPlayer = consumeAdministrativeBloatForPlayer;
}

function purgeRetiredCardSetMotion() {
  if (typeof document === 'undefined') return;
  document.querySelectorAll('#placement-anim-layer, .placement-anim-ghost, .placement-anim-card').forEach(function(el){
    el.remove();
  });
  document.querySelectorAll('#s-game .bc.place-anim, #s-game .bc[class*="place-anim-"]').forEach(function(el){
    Array.from(el.classList).forEach(function(className){
      if (className === 'place-anim' || className.indexOf('place-anim-') === 0) el.classList.remove(className);
    });
    el.style.removeProperty('animation');
    el.style.removeProperty('transform');
    el.style.removeProperty('filter');
  });
}

// Old async callbacks can append a placement ghost after the setting code has
// already returned. Remove those nodes at insertion time as a final compatibility
// guard for long-lived matches and cached callers.
if (typeof MutationObserver !== 'undefined' && typeof document !== 'undefined') {
  const retiredSetMotionObserver = new MutationObserver(function(records){
    for (const record of records) {
      for (const node of record.addedNodes || []) {
        if (!(node instanceof Element)) continue;
        if (node.matches('#placement-anim-layer, .placement-anim-ghost, .placement-anim-card')) node.remove();
        else node.querySelectorAll?.('#placement-anim-layer, .placement-anim-ghost, .placement-anim-card').forEach(function(el){ el.remove(); });
      }
    }
  });
  retiredSetMotionObserver.observe(document.documentElement, {childList:true, subtree:true});
}

function triggerPlacementAnimation() {
  purgeRetiredCardSetMotion();
  return 0;
}

const FATE_ENHANCED_VISUAL_FX_KEY = 'fateEnhancedVisualFx';
let _lastDiscardSfxAt = 0;

function isEnhancedVisualFxEnabled() {
  try { return localStorage.getItem(FATE_ENHANCED_VISUAL_FX_KEY) !== '0'; } catch(e) { return true; }
}

function applyEnhancedVisualFxState() {
  const enabled = isEnhancedVisualFxEnabled();
  document.documentElement.classList.toggle('fate-enhanced-fx', enabled);
  document.documentElement.classList.toggle('fate-animations-on', enabled);
  document.documentElement.classList.toggle('fate-animations-off', !enabled);
  document.body?.classList?.toggle('fate-enhanced-fx', enabled);
  document.body?.classList?.toggle('fate-animations-on', enabled);
  document.body?.classList?.toggle('fate-animations-off', !enabled);
  syncEnhancedVisualFxControls();
  return enabled;
}

function syncEnhancedVisualFxControls() {
  const enabled = isEnhancedVisualFxEnabled();
  document.querySelectorAll('[data-enhanced-fx-toggle],#enhanced-fx-toggle-btn').forEach(function(btn){
    btn.textContent = enabled ? 'Animations On' : 'Animations Off';
    btn.classList.toggle('off', !enabled);
    btn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
    btn.dataset.fxState = enabled ? 'on' : 'off';
    btn.title = enabled ? 'Extra card animations and cinematic effects are enabled' : 'Extra card animations and cinematic effects are disabled';
  });
}

function setEnhancedVisualFxEnabled(enabled) {
  try { localStorage.setItem(FATE_ENHANCED_VISUAL_FX_KEY, enabled ? '1' : '0'); } catch(e) {}
  applyEnhancedVisualFxState();
}

function toggleEnhancedVisualFx() {
  setEnhancedVisualFxEnabled(!isEnhancedVisualFxEnabled());
  if(typeof playSfx === 'function') playSfx(isEnhancedVisualFxEnabled() ? 'menuOpen' : 'menuClose');
}

function playDiscardSfx(options) {
  const opts = typeof options === 'number' ? {count:options} : (options || {});
  const now = Date.now();
  // A multi-card effect can resolve several discard mutations at once. Treat
  // that as one audible gesture instead of stacking identical transients.
  const minGapMs = Math.max(180, Number(opts.minGapMs) || 240);
  if(now - _lastDiscardSfxAt < minGapMs) return false;
  _lastDiscardSfxAt = now;
  if(typeof playSfx === 'function') playSfx('discard');
  return true;
}

let _lastCarolynLockSfxAt = 0;
const _carolynLockSfxKeys = new Map();
function playCarolynLockSfx(key) {
  const nowMs = Date.now();
  const dedupeKey = String(key || 'carolyn-lock');
  const keyPlayedAt = Number(_carolynLockSfxKeys.get(dedupeKey) || 0);
  if(nowMs - keyPlayedAt < 4000) return false;
  if(nowMs - _lastCarolynLockSfxAt < 650) return false;
  _carolynLockSfxKeys.set(dedupeKey, nowMs);
  if(_carolynLockSfxKeys.size > 48){
    _carolynLockSfxKeys.forEach(function(playedAt, storedKey){
      if(nowMs - Number(playedAt || 0) > 10000) _carolynLockSfxKeys.delete(storedKey);
    });
  }
  _lastCarolynLockSfxAt = nowMs;
  return playCarolynLockTone();
}

function playCarolynLockTone() {
  if(typeof _masterVol === 'number' && _masterVol <= 0) return false;
  if(typeof _sfxVol === 'number' && _sfxVol <= 0) return false;
  try {
    // Carolyn gets a self-contained mechanical lock impact. This does not rely
    // on the generic blocked sample loading successfully.
    const ctx = typeof getAudioCtx === 'function'
      ? getAudioCtx()
      : new (window.AudioContext || window.webkitAudioContext)();
    if(ctx.state === 'suspended') ctx.resume();
    const destination = typeof getSfxBus === 'function' ? getSfxBus(ctx).input : ctx.destination;
    const out = ctx.createGain();
    const master = typeof _masterVol === 'number' ? _masterVol : 1;
    const effects = typeof _sfxVol === 'number' ? _sfxVol : 0.8;
    out.gain.value = Math.max(0, Math.min(1, master * effects * 0.78));
    out.connect(destination);
    const start = ctx.currentTime;
    [880, 440, 110].forEach(function(freq, index){
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = index === 2 ? 'triangle' : 'square';
      osc.frequency.setValueAtTime(freq, start + index * 0.055);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.72, start + 0.16 + index * 0.055);
      gain.gain.setValueAtTime(0.001, start + index * 0.055);
      gain.gain.linearRampToValueAtTime(index === 2 ? 0.11 : 0.16, start + 0.008 + index * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22 + index * 0.055);
      osc.connect(gain); gain.connect(out);
      osc.start(start + index * 0.055); osc.stop(start + 0.25 + index * 0.055);
    });
    return true;
  } catch(e) {
    return false;
  }
}

window.playCarolynLockTone = playCarolynLockTone;

function showWineCountryGuerillaSentBanner(options = {}) {
  // This is a public match event. Use one perspective-neutral sentence so the
  // two clients never display contradictory banners for the same transfer.
  const message = String(options.message || 'Wine Country Guerilla transferred to the other player\'s hand.');
  if(typeof toast === 'function') toast(message, options.durationMs || 3600);
  return message;
}

function showWineCountryGuerillaFateBanner(cardName, options = {}) {
  const safeName = String(cardName || 'A card');
  const message = safeName + ' lost 3 Fate from Wine Country Guerilla.';
  if(typeof toast === 'function') toast(message, options.durationMs || 3600);
  return message;
}

function fatePushDiscard(playerIndex, cardOrCards, options = {}) {
  if(typeof G === 'undefined' || !G || !G.players || !G.players[playerIndex]) return false;
  const cards = Array.isArray(cardOrCards) ? cardOrCards.filter(Boolean) : (cardOrCards ? [cardOrCards] : []);
  if(!cards.length) return false;
  if(!Array.isArray(G.players[playerIndex].discard)) G.players[playerIndex].discard = [];
  const discarded = [];
  cards.forEach(function(card){
    if(card) {
      delete card._umbrellaReady;
      delete card._parasiteTarget;
      if(card.iid)for(const source of (G.board||[]).flat(2)){
        if(source?._parasiteTarget===card.iid)delete source._parasiteTarget;
      }
      delete card._igb19HandTurnsRemaining;
      delete card._igb19HandOwner;
      delete card._igb19LastCountedHandTurn;
    }
    if(options.skipVigilantesDeparture !== true && typeof resolveVigilantesMarkedCardDeparture === 'function') {
      resolveVigilantesMarkedCardDeparture(card, {reason:'discard'});
    }
    const offerGuerilla = card && String(card.id || '') === '70'
      && card.guerilla_transferred !== true && options.wineCountryReturn !== true
      && !(typeof isSupporterEffectSuppressed === 'function' && isSupporterEffectSuppressed(card))
      && !(typeof cardActsAsPassive === 'function' && !cardActsAsPassive(card,'70'));
    if(card && card._stolenByRobo === true){
      const originalOwner = Number(card._roboOrigOwner);
      if((originalOwner === 0 || originalOwner === 1) && G.players[originalOwner] && Array.isArray(G.players[originalOwner].discard)){
        delete card._stolenByRobo;
        delete card._roboOrigOwner;
        card.owner = originalOwner;
        const originalSeat=G._fourPlayerState?.seats?.[card._fourPlayerSeat];
        (G._fourPlayer && originalSeat?.side===originalOwner ? originalSeat.discard : G.players[originalOwner].discard).push(card);
        discarded.push(card);
        if(typeof toast === 'function') toast(card.name + ' returned to its original owner\'s discard.');
        return;
      }
    }
    if(offerGuerilla){
      card.guerilla_transferred=true;
      card.guerilla_turnsLeft=5;
      card.guerilla_owner=playerIndex;
      if(G._fourPlayer) window.distributeFourPlayerHandCard(playerIndex,card,'wine-country');
      else G.players[1-playerIndex].hand.push(card);
      if(typeof resetCaliforniqueHandTenure==='function') resetCaliforniqueHandTenure(card,1-playerIndex);
      if(typeof showWineCountryGuerillaSentBanner==='function') showWineCountryGuerillaSentBanner();
      return;
    }
    const personalSeat=G._fourPlayerState?.seats?.[card._fourPlayerSeat];
    const discardOwner=G._fourPlayer&&personalSeat?.side===Number(playerIndex)?personalSeat:G.players[playerIndex];
    (discardOwner.discard||=[]).push(card);
    discarded.push(card);
  });
  try {
    if(window.FateMatchRendererAdapter && typeof window.FateMatchRendererAdapter.prewarmAssetImages === 'function') {
      const srcs = discarded.map(function(card){
        const visual = card && card.visual;
        return (card && card.img) || (visual && visual.img) || (card && card.runtimeImg) || (visual && visual.runtimeImg) || '';
      }).filter(Boolean);
      if(srcs.length) window.FateMatchRendererAdapter.prewarmAssetImages(srcs);
    }
  } catch(e) {}
  if(options.animate !== false && window.FateV2CardMotionFx?.discardCard){
    discarded.forEach(function(card){ window.FateV2CardMotionFx.discardCard(card, playerIndex, options.sourceLocation || (options.source ? {zone:options.source} : null)); });
  }
  if(options.sound !== false) playDiscardSfx({count:discarded.length});
  if(options.skipSantiagoCounter !== true && typeof window.recordSantiagoSupporterDiscard === 'function' && G?._phase7CurrentMultiplayer !== true){
    discarded.forEach(function(card){
      if(String(card?.type || '') === 'Supporter') window.recordSantiagoSupporterDiscard(playerIndex,card);
    });
  }
  return true;
}

window.isEnhancedVisualFxEnabled = isEnhancedVisualFxEnabled;
window.applyEnhancedVisualFxState = applyEnhancedVisualFxState;
window.syncEnhancedVisualFxControls = syncEnhancedVisualFxControls;
window.setEnhancedVisualFxEnabled = setEnhancedVisualFxEnabled;
window.toggleEnhancedVisualFx = toggleEnhancedVisualFx;
window.playDiscardSfx = playDiscardSfx;
window.playCarolynLockSfx = playCarolynLockSfx;
window.showWineCountryGuerillaSentBanner = showWineCountryGuerillaSentBanner;
window.showWineCountryGuerillaFateBanner = showWineCountryGuerillaFateBanner;
window.fatePushDiscard = fatePushDiscard;
if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', applyEnhancedVisualFxState);
else applyEnhancedVisualFxState();

function getPlacementUiDelayMs() {
  if (typeof G === 'undefined' || !G) return 0;
  return Math.max(0, (G._placementUiLockUntil || 0) - Date.now());
}

function getCinematicUiDelayMs() {
  if (typeof G === 'undefined' || !G) return 0;
  return Math.max(0, (G._cinematicUiLockUntil || 0) - Date.now());
}

function getSetEffectModalDelayMs() {
  if (typeof G === 'undefined' || !G) return 0;
  return Math.max(0, (G._setEffectModalLockUntil || 0) - Date.now());
}

function getInteractionAnimationDelayMs() {
  if(typeof window!=='undefined' && window.donJulioDiceBusy) return 100;
  const game = typeof G !== 'undefined' ? G : null;
  return Math.max(getPlacementUiDelayMs(), getCinematicUiDelayMs(), getSetEffectModalDelayMs(),
    (Number(game?._coordinatorSignatureUntil) || 0)-Date.now(),
    (Number(game?._effectActivationPresentationLockUntil) || 0)-Date.now());
}

function runAfterPlacementAnimation(callback, extraDelay = 0) {
  const wait = getInteractionAnimationDelayMs() + Math.max(0, extraDelay || 0);
  setTimeout(() => requestAnimationFrame(() => callback()), wait);
}

function resetInteractionState() {
  if (typeof G === 'undefined' || !G) return;
  G.selectedHandCard = null;
  G.selectedBoardCard = null;
  G.placing = false;
  G.placingCellFilter = null;
  G.blockingCell = false;
  G.consolidating = false;
  G._consolidating = null;
  G._wolfCreekMoving = null;
  G._expMoving = null;
  G._berkeleyMoving = null;
  G._bh01Moving = null;
  G._landscapeMoving = null;
  G._busserMoving = null;
  G._busserMovingCard = null;
  G._markSelecting = null;
  G._boardTargeting = null;
  if (typeof document !== 'undefined') {
    document.querySelectorAll('.cell.board-target-choice,.bc.board-target-choice-card,.cell.move-target').forEach(function(el){
      el.classList.remove('board-target-choice','board-target-choice-card','move-target');
    });
  }
}

function cleanupTransientGameTimers() {
  if (typeof G === 'undefined' || !G) return;
  if (G._handLimitDiscardTimer) {
    try { clearTimeout(G._handLimitDiscardTimer); } catch (e) {}
    G._handLimitDiscardTimer = null;
  }
  if (G._cardDetailModalDelayTimer) {
    try { clearTimeout(G._cardDetailModalDelayTimer); } catch (e) {}
    G._cardDetailModalDelayTimer = null;
  }
  if (Array.isArray(G._finalZoneRevealTimers)) {
    G._finalZoneRevealTimers.forEach(function(timer){
      try { clearTimeout(timer); } catch (e) {}
    });
    G._finalZoneRevealTimers = [];
  }
  if (typeof window !== 'undefined') {
    if (window.__fateFloatingZoneBannerRaf) {
      try { cancelAnimationFrame(window.__fateFloatingZoneBannerRaf); } catch (e) {}
      window.__fateFloatingZoneBannerRaf = 0;
    }
    if (window.FateMatchRendererAdapter && typeof window.FateMatchRendererAdapter.teardownScene === 'function') {
      try { window.FateMatchRendererAdapter.teardownScene('match-transient-cleanup'); } catch (e) {}
    }
    if (typeof window.clearConsolidationCinematicQueues === 'function') {
      try { window.clearConsolidationCinematicQueues(); } catch (e) {}
    }
    if (typeof window.clearDeferredCardEffectFlashes === 'function') {
      try { window.clearDeferredCardEffectFlashes(); } catch (e) {}
    }
  }
  G._handLimitDiscard = null;
  G._cardDetailModalLockUntil = 0;
  G._finalZoneCanvasFlash = null;
}

function resetMatchTransientState() {
  // G and instance IDs are reused. Invalidate callbacks before resetting IDs.
  window.FATE_MATCH_EPOCH=(window.FATE_MATCH_EPOCH||0)+1;
  if(typeof window.Event==='function')window.dispatchEvent?.(new window.Event('fate-match-reset'));
  window.FateMatchHandDragBridge?.reset?.();
  window.FateActionPresentation?.reset?.();
  window.FateActivationBanner?.reset?.();
  window.resetBoardEffectResolution?.();
  window.FateIdleChatter?.reset();
  if (typeof G === 'undefined' || !G) return;
  cleanupTransientGameTimers();
  G.board = createEmptyBoard();
  // Projections and per-player effect counters belong only to the old match.
  G._phase7Statuses = [];
  G._phase7ZoneScores = null;
  G._phase7Geometry = null;
  G._saboteurConcealment = null;
  G.players?.forEach(player=>{delete player._merchantDrawPhases;});
  document.getElementById('merchant-draw-skipped-banner')?.remove();
  G.extraCells = createEmptyExtraCells();
  G.extraRows = [0, 0, 0];
  G.extraRowFullOwners = [null, null, null];
  G.extraRowOwners = [[], [], []];
  G.markSafeSquares = [];
  G.blockedCells = [];
  G.immuneCards = [];
  G.shieldWallZones = [];
  G.fateModifiers = {};
  G.currentPlayer = 0;
  G.turn = 1;
  G.turnNumber = 1;
  G.phase = 'draw';
  resetInteractionState();
  G.supportsPlacedThisTurn = 0;
  G.supportersSetForCapThisTurn = [0, 0];
  G.maxSupportsPerTurn = 2;
  G.extraSupportsThisTurn = 0;
  G.pendingEffect = null;
  G.gameLog = [];
  G.damageDoneP = [0, 0];
  G.supportersSetP = [0, 0];
  G.supporterReinforcementSetP = [0, 0];
  G._supporterEffectsActivatedP = [0, 0];
  G._snowyVillageUses = [0, 0];
  G._landscapeChangeLocks = [0, 0];
  G._balladEffects = [null, null];
  G._mailDeliveries = [];
  G._blameGameEffects = [null, null];
  G._administrativeBloatEffects = [];
  G._wojciechTurnPlacementCounts = [0, 0];
  G._wojciechLastTurnPlacementCounts = [0, 0];
  G._whisperLandscapeUses = [0, 0];
  G._serverRngCounter = 0;
  G.polishArmyUses = [0, 0];
  G.oppSuppressedNextTurn = false;
  G.suppressTarget = null;
  G.majaEffectThisTurn = false;
  G._majaSupportBoost = null;
  G.erbsActive = [false, false];
  G.instanceCounter = 0;
  G._aiAbort = false;
  G._aiAborted = false;
  G._aiRunning = false;
  G._turnInputLockUntil = 0;
  G._aiTurnToken = (Number(G._aiTurnToken)||0)+1;
  clearTimeout(G._aiKickoffTimer);
  clearInterval(G._aiRecoveryTimer);
  G._aiKickoffTimer=G._aiRecoveryTimer=null;
  G._whenSetEffectsResolving=G._deferredCardPickers=0;
  G._pickerExpiryEpoch=(G._pickerExpiryEpoch||0)+1;
  G._cinematicUiLockUntil=G._setEffectModalLockUntil=0;
  G._effectActivationPresentationLockUntil=G._coordinatorSignatureUntil=0;
  G._actionPresentationLockUntil=0;
  G._actionPresentationActive=null;
  G._effectActivationCinematicActive=false;
  G._supportCompanyOfferSeed=null;
  G._callToArmsOfferCounts=[0,0];
  G._supportCompanyUses=[0,0];
  delete G._lastAiDecision;
  G._custardStatuses = [];
  G._yachimataStatuses = [];
  G._southWindMoraleBlocks = [];
  G._southWindMoraleBlock = null;
  G._aiOpponentMemory = null;
  G._aiTurnPlan = null;
  G._aiOpponentHandModel = null;
  G._artilleryLockedZone = null;
  G._artilleryLockOwner = null;
  G._artilleryLockTurnsLeft = 0;
  G._cardFateMap = {};
  G._cardsAnimated = new Set();
  G._coinWinner = null;
  G._continuousDamageSources = new Set();
  G._forceHandEnterIids = new Set();
  G._fortCalvinActive = [];
  G._linaFreeIids = null;
  G._aiFateMultiplier = 1;
  G._placementUiLockUntil = 0;
  G._polishUsedThisTurn = false;
  G._prevZoneCtrl = null;
  G._prevZoneScores = null;
  G._timeStopSide = null;
  G._revealedCards = {};
  G._riveraBuffs = [];
  G._riveraActiveEffects = {};
  G._seenHandIids = new Set();
  G._skipFinalZoneReveal = false;
  G._endgameResolved = false;
  G._finalZoneRevealActive = false;
  G._finalZoneRevealTimers = [];
  G._skipImprovisorCheck = false;
  G._skipReactions = false;
  G._reactionPending = false;
  G._suppressEffectPrompt = false;
  G._tutorialTurnLimit = null;
  G._westCaribNext = false;
  G.landscape = null;
  G.landscapeId = null;
  G.landscapeBgNum = null;
  G._landscapeState = null;
  G._landscapeDrawQueue = [];
  G._makennaBirdCultActivated = false;
}

function hidePassTurnOverlay() {
  const overlay = document.getElementById('pt-overlay');
  if (overlay) overlay.classList.remove('on');
}

function removeMatchingNodes(selector) {
  document.querySelectorAll(selector).forEach((node) => node.remove());
}

function cleanupTutorialAndDialogueArtifacts(options = {}) {
  const opts = options || {};
  if (opts.dismissTutorial && typeof _tutorialActive !== 'undefined' && _tutorialActive) {
    if (typeof dismissTutorial === 'function') dismissTutorial();
  }
  if (opts.resetAIDialogue && typeof resetAIDialogue === 'function') {
    resetAIDialogue();
  }
  removeMatchingNodes('#tutorial-hint-bar, #tutorial-dialogue, .tutorial-highlight-overlay, .tutorial-arrow, #ai-dialogue-bubble');
}

function cleanupFloatingGameArtifacts() {
  cleanupTransientGameTimers();
  removeMatchingNodes('.sparkle-effect, .placement-sparkle, .zone-flash, .draw-fly-card, .effect-flash-overlay, .discarding, .consolidate-visual');
  removeMatchingNodes('.card-preview-float, .hover-preview, .card-hover-preview');
  removeMatchingNodes('.placement-anim-ghost, .card-set-overlay, .consolidation-cinematic-overlay, .cc-overlay-v2, .effect-blocked-flash, .maria-discard-badge');
  removeMatchingNodes('#rivera-status-banner, #berkeley-status-banner, #last-turn-banner, #turn-timer-warning');
  if(!(typeof G !== 'undefined' && G && G._finalZoneRevealActive)){
    document.querySelectorAll('#board .zone.final-zone-board-flash').forEach(function(el){
      el.classList.remove('final-zone-board-flash','final-zone-board-p1','final-zone-board-p2','final-zone-board-tie');
      el.style.removeProperty('--final-zone-delay');
      el.removeAttribute('data-final-zone-label');
      el.removeAttribute('data-final-zone-score');
    });
  }
  if (typeof removeHoverPreview === 'function') {
    try { removeHoverPreview(); } catch (e) {}
  }
}

function cleanupLeavingGameScreenArtifacts() {
  if(typeof window.clearSpecialLandscapePresentation === 'function') {
    try { window.clearSpecialLandscapePresentation(); } catch (e) {}
  }
  hidePassTurnOverlay();
  cleanupTutorialAndDialogueArtifacts({dismissTutorial:true, resetAIDialogue:true});
  cleanupFloatingGameArtifacts();
  document.documentElement.classList.remove('fate-tab-hidden','fate-frame-recovery');
  if(document.body) document.body.classList.remove('fate-tab-hidden','fate-frame-recovery');
  document.querySelectorAll('[style*="will-change"]').forEach(function(el){
    try{ el.style.removeProperty('will-change'); }catch(e){}
  });
  if(window.__fatePerf){
    window.__fatePerf.lastFpsEstimate = 0;
    window.__fatePerf.rafCallsPeak = 0;
    window.__fatePerf.promiseThenPeak = 0;
  }
  closeGameModal();
  if (typeof stopTurnTimer === 'function') stopTurnTimer();
  if (typeof stopAITurnVisualTimer === 'function') stopAITurnVisualTimer();
  if (typeof clearPlaceHighlights === 'function') clearPlaceHighlights();
  if (typeof removeOpponentFound === 'function') removeOpponentFound();
  if (typeof removeInGameChat === 'function') removeInGameChat();
  if (typeof cancelPendingTargetFlow === 'function') {
    try { cancelPendingTargetFlow(); } catch (e) {}
  }
  if (typeof G !== 'undefined' && G) {
    G._reactionPending = false;
    G._finalZoneRevealActive = false;
    G._placementUiLockUntil = 0;
    G._cinematicUiLockUntil = 0;
  }
  releaseRenderedGameDom();
}

function releaseRenderedGameDom() {
  ['board','hand-cards','opp-hand','tp-status-left','tp-status-right','active-effects-panel'].forEach(function(id){
    const el = document.getElementById(id);
    if (el) el.innerHTML = '';
  });
}

function closeGameModal() {
  const modal = document.getElementById('modal');
  if (modal) modal.classList.remove('on');
}

function isHiddenEffectForViewer(card) {
  if(!card) return false;
  const viewer = typeof getPerspectivePlayerIndex === 'function' ? getPerspectivePlayerIndex() : 0;
  return Number(card.controller ?? card.owner) !== Number(viewer) && (!!card.faceDown || !!window.FateSaboteurClouds?.veilKey(typeof G!=='undefined'?G:null,viewer));
}
window.isHiddenEffectForViewer = isHiddenEffectForViewer;

// Keep target flashes from identifying a hidden source during asynchronous resolution.
function beginHiddenEffectPresentation(card) {
  if(!isHiddenEffectForViewer(card) || typeof G === 'undefined' || !G) return function(){};
  const match=G;
  const token={card};
  match._hiddenEffectPresentationSources ||= [];
  match._hiddenEffectPresentationSources.push(token);
  return function(){
    const entries=match._hiddenEffectPresentationSources || [];
    const index=entries.indexOf(token);
    if(index>=0) entries.splice(index,1);
  };
}
window.beginHiddenEffectPresentation=beginHiddenEffectPresentation;

// Defer optional discard triggers until the current picker has finished.
