//  GAME START
// ═══════════════════════════════════════════════════════
function resolveAIDeckRef(refId) {
  if(!refId) return null;
  // Search STARTER_DECKS and AI_ONLY_RANDOM_DECKS for the deck with matching id
  const pools = [];
  if(typeof STARTER_DECKS !== 'undefined' && Array.isArray(STARTER_DECKS)) pools.push(...STARTER_DECKS);
  if(typeof AI_ONLY_RANDOM_DECKS !== 'undefined' && Array.isArray(AI_ONLY_RANDOM_DECKS)) pools.push(...AI_ONLY_RANDOM_DECKS.filter(d => typeof isAIDeckEnabled !== 'function' || isAIDeckEnabled(d)));
  const found = pools.find(d => d && d.id === refId);
  if(found && Array.isArray(found.ids) && found.ids.length >= 40) return found.ids.slice(0, 40);
  return null;
}

let _aiDeckResolving = false;
function useHostDeckInFreePlay(){
  return typeof CURRENT_MODE !== 'undefined' && CURRENT_MODE === 'free'
    && typeof G !== 'undefined' && !G._onlineRoomCode && !G._fourPlayer && G.p1Deck?.length === 40
    && window.fateGetFreePlayGameSettings?.().sameDeck === true;
}
const recentDeckKey = 'fate.recentComputerDecks.v1';
let recentComputerDecks = [];
try {
  const saved = JSON.parse(localStorage.getItem(recentDeckKey));
  if(Array.isArray(saved)) recentComputerDecks = saved.filter(id=>typeof id==='string').slice(-5);
} catch {} // Storage can be unavailable in private browsing.

function randomizeAIOpponentDeck(ai, startingMatch=false) {
  if(useHostDeckInFreePlay()) return {...ai,deckRef:null,deck:[...G.p1Deck],_sameDeck:true,_deckStrategy:''};
  if(typeof G!=='undefined' && G._freePlayRandomized && typeof CURRENT_MODE!=='undefined' && CURRENT_MODE==='free'){
    const deck=buildFreePlayRandomDeck();if(!deck)throw new Error('A randomized deck is unavailable right now.');
    return {...ai,deckRef:null,deck,_randomizedDeck:true,_sameDeck:false,_deckStrategy:''};
  }
  const pool = typeof getAIDeckPoolForOpponent === 'function' ? getAIDeckPoolForOpponent(ai) : [];
  if(!pool.length) return ai;
  // Relax the oldest exclusion first if a mode has a smaller pool.
  const recent = recentComputerDecks.slice();
  let choices = pool.filter(deck=>!recent.includes(deck.id));
  while(!choices.length && recent.length){
    recent.shift();
    choices = pool.filter(deck=>!recent.includes(deck.id));
  }
  const previous = recent.slice().reverse().map(id=>pool.find(d=>d.id===id)).filter(Boolean);
  // Alexander appears under several different deck IDs.
  const hasAlexander = deck=>deck.ids.some(id=>String(id)==='35');
  if(previous.some(hasAlexander)){
    const alternatives = choices.filter(deck=>!hasAlexander(deck));
    if(alternatives.length) choices = alternatives;
  }
  // Prefer distinct lists, counting duplicate copies only once per match.
  for(const prior of previous){
    const distinct = choices.filter(deck=>{
      const remaining = prior.ids.slice();
      for(const id of deck.ids){
        const index = remaining.indexOf(id);
        if(index!==-1) remaining.splice(index,1);
      }
      return remaining.length > 8;
    });
    if(distinct.length) choices = distinct;
  }
  const picked = choices[Math.floor(Math.random() * choices.length)];
  // Opponent selection also calls this before the player confirms a deck.
  if(startingMatch){
    recentComputerDecks = [...recentComputerDecks, picked.id].slice(-5);
    try { localStorage.setItem(recentDeckKey, JSON.stringify(recentComputerDecks)); } catch {}
  }
  return {...ai, _randomizedDeck:false,_sameDeck:false,deckRef:picked.id, deck:[...picked.ids], _deckStrategy:picked.baseStrategy || picked.id};
}
function getPlayableAIDeck(aiSource, difficultyOverride=null) {
  if(aiSource?._sameDeck && useHostDeckInFreePlay()) return [...G.p1Deck];
  if(typeof G!=='undefined' && G._freePlayRandomized && typeof CURRENT_MODE!=='undefined' && CURRENT_MODE==='free' && aiSource?._randomizedDeck && aiSource.deck?.length===40)return [...aiSource.deck];
  // Enforce the active pool even for persisted profiles with retired raw decks.
  if(typeof getAIDeckPoolForOpponent === 'function'){
    const allowed = getAIDeckPoolForOpponent(aiSource);
    if(allowed.length){
      const signature = ids=>ids.slice(0,40).map(String).sort().join('|');
      const ref = allowed.find(deck=>deck.id===aiSource?.deckRef);
      const raw = Array.isArray(aiSource?.deck) ? signature(aiSource.deck) : '';
      const match = ref || allowed.find(deck=>signature(deck.ids)===raw);
      const identity = String(aiSource?.aiId || aiSource?.id || aiSource?.name || difficultyOverride || 'default');
      const index = [...identity].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,0)%allowed.length;
      return [...(match || allowed[index]).ids];
    }
  }
  const difficulty = difficultyOverride || (typeof G !== 'undefined' && G ? G.aiDifficulty : null) || 'medium';
  // Resolve deckRef first — always use the latest version of a named deck
  if(aiSource && aiSource.deckRef) {
    const resolved = resolveAIDeckRef(aiSource.deckRef);
    if(resolved && resolved.length >= 40) return resolved;
  }
  const rawDeck = aiSource && Array.isArray(aiSource.deck) ? aiSource.deck : [];
  const validIds = rawDeck.filter(id=>CARDS.some(c=>c.id===id));
  if(validIds.length >= 40) return validIds.slice(0,40);
  // Fallback to AI_DECKS — guard against recursion since AI_DECKS getters call this function
  if(!_aiDeckResolving) {
    _aiDeckResolving = true;
    try {
      let fallback = [];
      if(typeof AI_DECKS !== 'undefined' && AI_DECKS){
        const fb = AI_DECKS[difficulty];
        if(Array.isArray(fb)) fallback = fb.filter(id=>CARDS.some(c=>c.id===id));
      }
      const merged = [...validIds];
      for(const id of fallback){
        if(merged.length >= 40) break;
        merged.push(id);
      }
      return merged.slice(0,40);
    } finally { _aiDeckResolving = false; }
  }
  return validIds.slice(0,40);
}

const AI_RANK_FATE_MULTIPLIERS = {
  'Footman': 1,
  'Captain-Officer': 1.1,
  'Lieutenant at Arms': 1.2,
  'Sergeant of the Guard': 1.3,
  'Commander-General': 1.4,
  'Captain General': 1.4,
  'Captain-General': 1.4,
  'First Marshall': 1.5,
  'First Marshal': 1.5,
  'High Marshall': 1.5,
  'High Marshal': 1.5
};

function getAIFateMultiplier(ai) {
  if(!ai) return 1;
  if(ai._useDefaultFateMultiplier){
    const defaultRank = ai._defaultRank || ai.defaultRank || (typeof getRank === 'function' ? getRank(Number(ai._defaultElo || ai.defaultElo || ai.elo || 600)).name : '');
    return AI_RANK_FATE_MULTIPLIERS[defaultRank] || 1;
  }
  const state = getCurrentAIRankState(ai);
  const rank = state.rankName || ai.rank || '';
  return AI_RANK_FATE_MULTIPLIERS[rank] || 1;
}

function getAIIdentityKeys(ai) {
  const keys = new Set();
  if(!ai) return keys;
  ['aiId','uid','id','name','username'].forEach(k=>{
    const value = ai[k];
    if(value !== undefined && value !== null && String(value).trim()) keys.add(String(value).trim().toLowerCase());
  });
  return keys;
}

function isSameAIRecord(ai, entry) {
  if(!ai || !entry) return false;
  const aiKeys = getAIIdentityKeys(ai);
  if(!aiKeys.size) return false;
  return ['aiId','uid','id','name','username'].some(k=>{
    const value = entry[k];
    return value !== undefined && value !== null && aiKeys.has(String(value).trim().toLowerCase());
  });
}

function findCurrentAILeaderboardRecord(ai) {
  if(!ai) return null;
  const candidates = [];
  try { if(typeof LEADERBOARD !== 'undefined' && Array.isArray(LEADERBOARD)) candidates.push(...LEADERBOARD); } catch(e) {}
  try {
    const online = window.FATE_ONLINE_LEADERBOARD;
    if(Array.isArray(online)) candidates.push(...online);
    else if(online && typeof online === 'object') candidates.push(...Object.values(online));
  } catch(e) {}
  try {
    const shared = window.FATE_SHARED_AI_ROSTER;
    if(Array.isArray(shared)) candidates.push(...shared);
  } catch(e) {}
  return candidates.find(entry=>isSameAIRecord(ai, entry)) || null;
}

function getCurrentAIRankState(ai) {
  if(!ai) return {elo:600, rankName:'Footman', rank:null, entry:null};
  const entry = findCurrentAILeaderboardRecord(ai);
  const selectedMatch = typeof G !== 'undefined' && G && G._selectedAI && isSameAIRecord(ai, G._selectedAI);
  const liveElo = Number(entry && entry.elo);
  const selectedElo = selectedMatch ? Number(G._aiOpponentElo) : NaN;
  const aiElo = Number(ai.elo);
  const elo = Math.max(100, Math.round(Number.isFinite(liveElo) && liveElo > 0 ? liveElo : (Number.isFinite(selectedElo) && selectedElo > 0 ? selectedElo : (Number.isFinite(aiElo) && aiElo > 0 ? aiElo : 600))));
  let rank = null;
  try { rank = typeof getRank === 'function' ? getRank(elo) : null; } catch(e) {}
  const rankName = (rank && rank.name) || ai.rank || 'Footman';
  return {elo, rankName, rank, entry};
}

function resolveCurrentAIOpponentState(ai) {
  if(!ai) return ai;
  const state = getCurrentAIRankState(ai);
  const merged = Object.assign({}, ai);
  if(state.entry) {
    ['wins','losses','challengerWins','challengerLosses','matchesPlayed','seededWinRate','seededMatches','generationVersion','recordSchemaVersion','profileImg','photoURL','isMonthly','monthKey','aiId','uid'].forEach(k=>{
      if(state.entry[k] !== undefined && state.entry[k] !== null) merged[k] = state.entry[k];
    });
  }
  merged.elo = state.elo;
  merged.rank = state.rankName;
  return merged;
}

function getPlayerZoneFateMultiplier(player) {
  if(typeof G!=='undefined' && G?._campaignFatePercent)return player===1?G._campaignFatePercent/100:1;
  if(typeof G!=='undefined' && G?._fourPlayer) return player===1?1.25:1;
  if(typeof G === 'undefined' || !G || !G.aiEnabled || player !== G.aiPlayer) return 1;
  return Number(G._aiFateMultiplier || getAIFateMultiplier(G._selectedAI) || 1);
}

function formatFateMultiplier(mult) {
  const n = Number(mult) || 1;
  return Number.isInteger(n) ? n + 'x' : n.toFixed(2).replace(/0+$/,'').replace(/\.$/,'') + 'x';
}

function clearCompletedOnlineSessionBeforeLocalGame() {
  // A Warfront seat is only an event assignment. Entering any local game must
  // cancel the asynchronous authoritative queue as well as clear its visible
  // request; otherwise a late match can mount over the single-player screen.
  const beta = window.fateAuthorityV3Beta;
  const capture = window.FATE_WAR_REPLAY_CAPTURE;
  try { capture?.unsubscribe?.(); } catch(e) {}
  window.FATE_WAR_REPLAY_CAPTURE = null;
  window.FATE_PENDING_WAR_MATCH = null;
  window.FATE_ONLINE_PENDING_ROOM_DECK = null;
  try {
    const leaving = beta?.leaveMatchmaking?.();
    if(leaving && typeof leaving.catch === 'function') leaving.catch(function(){});
  } catch(e) {}
  try { beta?.unmountGameScreen?.(); } catch(e) {}
  try { beta?.disconnect?.({forget:true}); } catch(e) {}
  if(typeof G === 'undefined' || !G) return;
  const hasOnlineResidue = !!(
    G._onlineRoomCode
    || G._onlineActionLogMode
    || G._phase7CurrentMultiplayer
    || window.FatePhase7CurrentMultiplayerUi?.active?.()
  );
  if(hasOnlineResidue){
    try { window.fateCleanupTerminalOnlineRoomState?.('start-local-game'); } catch(e) {}
  }
  G._onlineRoomCode = null;
  G._onlineRole = null;
  G._onlinePlayerIndex = null;
  G._onlineRoomMode = null;
  G.localPlayerIndex = null;
  G.viewerPlayerIndex = null;
  G._onlineActionLogMode = false;
  G._onlineApplyingRemoteAction = false;
  G._phase7CurrentMultiplayer = false;
  // Online and Warfront matches attach seat snapshots here. They must never
  // survive into a local match, or the human banner can inherit an AI/opponent
  // name and portrait from the previous session.
  G.playerProfiles = null;
}

function resetSpectatorStateBeforeGame() {
  try { window.fateLeaveSpectating?.({silent:true}); } catch(e) {}
  try { window.fateAuthorityV3Beta?.stopSpectating?.({showWarfront:false}); } catch(e) {}
  if(typeof G !== 'undefined' && G){
    G._isSpectator = false;
    G._warReplayMode = false;
    if(G._onlineRole === 'spectator') G._onlineRole = null;
    G.localPlayerIndex = null;
    G.viewerPlayerIndex = null;
  }
  document.getElementById('s-game')?.classList.remove('spectator-mode','warfront-team-spectator');
  document.getElementById('warfront-spectator-panel')?.remove();
}
window.resetSpectatorStateBeforeGame = resetSpectatorStateBeforeGame;

function startGame(vsAI=false, options={}) {
  if(!options.spectatorBootstrap) resetSpectatorStateBeforeGame();
  clearCompletedOnlineSessionBeforeLocalGame();
  const authoritativeV3SinglePlayerRequested = new URLSearchParams(window.location.search || '')
    .get('fateV3SinglePlayer') === '1';
  if(authoritativeV3SinglePlayerRequested&&!options.expedition){
    const authority = window.FateAuthorityV3SinglePlayer;
    if(!authority?.enabled || typeof authority.startFromLegacyUi !== 'function'){
      if(typeof toast === 'function') toast('Authoritative v3 single-player is still loading. Try again.');
      return false;
    }
    try{
      if(vsAI && G._selectedAI){
        G._selectedAI = randomizeAIOpponentDeck(resolveCurrentAIOpponentState(G._selectedAI), true);
        G.p2Deck = [...G._selectedAI.deck];
      }
      return authority.startFromLegacyUi({vsAI:vsAI === true});
    }catch(error){
      console.error('[Fate Phase 5 Single Player] start failed', error);
      if(typeof toast === 'function') toast(error?.message || 'Authoritative v3 single-player could not start');
      return false;
    }
  }
  const keepHowardDevMode = !!window.__fateHowardDevLaunchPending;
  G._devRewardsDisabled=keepHowardDevMode;
  window.__fateHowardDevLaunchPending = false;
  if(!keepHowardDevMode) clearHowardDevMode();
  if(typeof window.invalidateFateRenderCaches === 'function') window.invalidateFateRenderCaches();
  if(typeof playSfx==='function') playSfx('startGame');
  const tutorialRunning = options.tutorialPractice === true || (typeof _tutorialActive !== 'undefined' && _tutorialActive && typeof CURRENT_MODE !== 'undefined' && CURRENT_MODE === 'tutorial');
  if(!tutorialRunning) {
    G._tutorialTurnLimit = null;
    G.maxTurns = window.FATE_ZONE_CONTROL_REWORK_ENABLED === false ? 20 : 24;
    G._checkpointTurnBannerKey = null;
    if(typeof CURRENT_MODE !== 'undefined' && CURRENT_MODE === 'tutorial') CURRENT_MODE = 'free';
  }
  if(!tutorialRunning && !keepHowardDevMode && typeof CURRENT_MODE !== 'undefined' && CURRENT_MODE === 'free' && !G._onlineRoomCode
    && typeof window.fatePrepareLocalFreePlayGameSettings === 'function') {
    window.fatePrepareLocalFreePlayGameSettings();
  } else if(!tutorialRunning && !keepHowardDevMode && !G._onlineRoomCode && typeof CURRENT_MODE !== 'undefined' && CURRENT_MODE !== 'free') {
    G._turnTimerSeconds = 180;
    G._freePlayGameSettings = null;
    G._onlineGameSong = null;
  }
  const passOverlay = document.getElementById('pt-overlay');
  if(passOverlay) passOverlay.classList.remove('on');
  // New match: prevent menu music from bleeding in and force a fresh in-game bg/song pick.
  if(typeof stopAllMusic==='function') stopAllMusic();
  if(typeof _lastGameSong !== 'undefined') _lastGameSong = G._onlineGameSong || null;
  // Use custom decks or build defaults
  if(!G.p1Deck.length) buildDefaultDecks();
  G.players[0].name = USER_PROFILE.username || 'Player 1';
  if(!vsAI) G.players[1].name = 'Player 2';
  G.aiEnabled = vsAI;
  G._supportCompanyUses = [0, 0];
  delete G._supportCompanyPool;
  G.aiPlayer = 1; // AI is always player 2
  if(vsAI){
    const ordinaryMatch = !options.expedition && !tutorialRunning && !options.tutorialPractice && !keepHowardDevMode && !G._fourPlayer;
    if(G._selectedAI) G._selectedAI = randomizeAIOpponentDeck(resolveCurrentAIOpponentState(G._selectedAI), ordinaryMatch);
    if(!G.aiDifficulty) G.aiDifficulty = 'medium';
    const names = {easy:'AI - Rookie', medium:'AI - Apprentice', hard:'AI - Veteran', extreme:'AI - Master'};
    const selectedDeck = G._selectedAI ? getPlayableAIDeck(G._selectedAI, G.aiDifficulty) : [];
    if(G._selectedAI && selectedDeck.length===40){
      G.players[1].name = G._selectedAI.name;
      G.p2Deck = [...selectedDeck];
      G._aiOpponentElo = G._selectedAI.elo || G._aiOpponentElo;
    } else {
      G.players[1].name = names[G.aiDifficulty] || 'AI';
      // Always use the hand-crafted deck for the AI — ensures good synergy
      const aiDeck = (ordinaryMatch && randomizeAIOpponentDeck({}, true).deck) || (typeof AI_DECKS !== 'undefined' ? AI_DECKS[G.aiDifficulty] : null);
      if(aiDeck && aiDeck.length === 40){
        G.p2Deck = [...aiDeck];
      }
    }
  }
  if(!tutorialRunning && !keepHowardDevMode && useHostDeckInFreePlay()) G.p2Deck = [...G.p1Deck];
  if(options.expedition){
    const e=G._expedition;
    G._selectedAI={name:e.stage.bossCharacterName,profileImg:e.stage.bossPhotoURL,style:e.stage.style,deck:e.boss,elo:600};
    G.p2Deck=e.boss.slice();G.players[1].name=e.stage.bossCharacterName||e.stage.bossName;
    G._devRewardsDisabled=true;G._freePlayGameSettings=null;
    G._onlineGameSong=e.stage.landscapeId.replace('igb','board');
  }
  initGameState();
  G._aiFateMultiplier = options.expedition ? ((G._expedition.stage.fatePercent ?? (G._expedition.milestone?135:100))/100) : vsAI ? getAIFateMultiplier(G._selectedAI) : 1;
  if(options.tutorialPractice === true && typeof options.prepareOpening === 'function') options.prepareOpening();
  // The replacement authoritative screen is incomplete and remains an explicit
  // test route. Ordinary AI matches continue through the shipping renderer.
  G._rulesAiMatch = false;
  G._canonicalAiResult = null;
  if(typeof applyGameBackground === 'function'){
    _lastGameSong = applyGameBackground(G._onlineGameSong || null);
  }
  const beginCoinFlip=()=>{
    if(typeof initInGameChat === 'function') initInGameChat();
    showScreen('s-coin');
    doCoinFlip();
  };
  // The expedition has already shown its own matchup.
  if(options.expedition)beginCoinFlip();
  else showPreGameMatchup(vsAI,beginCoinFlip);
}

function startOnlineServerBootstrappedGame(options) {
  clearHowardDevMode();
  G._devRewardsDisabled = false;
  const opts = options || {};
  if(typeof cleanupLeavingGameScreenArtifacts === 'function') cleanupLeavingGameScreenArtifacts();
  if(typeof G !== 'undefined' && G && G._bootInitPromise) G._bootInitPromise = null;
  if(typeof window.invalidateFateRenderCaches === 'function') window.invalidateFateRenderCaches();
  if(typeof playSfx==='function') playSfx('startGame');
  G._tutorialTurnLimit = null;
  G.maxTurns = window.FATE_ZONE_CONTROL_REWORK_ENABLED === false ? 20 : 24;
  G._checkpointTurnBannerKey = null;
  if(typeof CURRENT_MODE !== 'undefined' && CURRENT_MODE === 'tutorial') CURRENT_MODE = 'free';
  const passOverlay = document.getElementById('pt-overlay');
  if(passOverlay) passOverlay.classList.remove('on');
  if(typeof stopAllMusic==='function') stopAllMusic();
  if(typeof _lastGameSong !== 'undefined') _lastGameSong = opts.song || G._onlineGameSong || null;
  if(!G.p1Deck.length) buildDefaultDecks();
  G.players[0].name = USER_PROFILE.username || 'Player 1';
  G.players[1].name = 'Player 2';
  G.aiEnabled = false;
  G.aiPlayer = 1;
  initGameState();
  G._rulesAiMatch = false;
  G._canonicalAiResult = null;
  if(typeof applyGameBackground === 'function'){
    _lastGameSong = applyGameBackground(opts.song || G._onlineGameSong || null);
  }
  try{
    if(!opts.spectator && typeof initInGameChat === 'function') initInGameChat();
    const entryVeilStarted = showMatchEntryLoadingVeil();
    recordMatchEntryStep('online-server-bootstrap-start');
    if(typeof opts.applyServerState === 'function') opts.applyServerState();
    const pendingOnlineTurnChoice = opts.forceCoinChoice === true
      || !!(G._onlineRoomCode && String(G.phase || '') !== 'main');
    if(!opts.spectator && !pendingOnlineTurnChoice) G.phase = 'main';
    G._turnInputLockUntil = 0;
    G._aiRunning = false;
    G._aiAbort = false;
    G._aiAborted = false;
    G._aiTurnToken = 0;
    if(!opts.spectator && pendingOnlineTurnChoice){
      const coinScreenAlreadyActive = !!document.getElementById('s-coin')?.classList.contains('active');
      showScreen('s-coin');
      recordMatchEntryStep('online-server-bootstrap-coin-choice');
      log('sys','Online match coin flip begins.');
      hideMatchEntryLoadingVeil(entryVeilStarted);
      if(!coinScreenAlreadyActive) setTimeout(()=>doCoinFlip(), 60);
      if(typeof opts.afterEnter === 'function') opts.afterEnter();
      return;
    }
    showGameScreenForInitialRender();
    recordMatchEntryStep('online-server-bootstrap-game-active');
    const currentName = G.players[G.currentPlayer]?.name || `Player ${Number(G.currentPlayer || 0) + 1}`;
    if(!opts.spectator) log('sys','Online match begins! '+currentName+' goes first.');
    scheduleInitialMatchRender({
      step:'online-server-bootstrap-render-called',
      entryVeilStarted,
      onError:opts.onError,
      onReady:function(){
        if(!opts.spectator) startTurnTimer();
        if(typeof opts.afterEnter === 'function') opts.afterEnter();
      }
    });
  } catch(err) {
    console.error('Online server bootstrap entry failed', err);
    if(typeof opts.onError === 'function') opts.onError(err);
  }
}
window.startOnlineServerBootstrappedGame = startOnlineServerBootstrappedGame;

function isHowardDevMode() {
  return !!(window.__fateHowardDevMode && typeof G !== 'undefined' && G
    && G._howardDevMode && !G._onlineRoomCode && !G._onlineGameId);
}
window.isHowardDevMode = isHowardDevMode;

function clearHowardDevMode() {
  window.clearHowardMistPreview?.();
  if(typeof G !== 'undefined' && G?._bh21Concealment?.howardDevOnly) G._bh21Concealment=null;
  window.__fateHowardDevMode = false;
  window.__fateHowardDevLaunchPending = false;
  window.__fateHowardDevLaunchToken = null;
  if(typeof G !== 'undefined' && G){
    if(G._howardDevMode) G._onlineGameSong = null;
    G._howardDevMode = false;
  }
}
window.clearHowardDevMode = clearHowardDevMode;

function pickHowardDevAI() {
  const source = typeof getRandomMatchAIOpponents === 'function' ? getRandomMatchAIOpponents() : (typeof AI_OPPONENTS !== 'undefined' ? AI_OPPONENTS : []);
  const pool = source.filter(function(ai){
    return ai && typeof getPlayableAIDeck === 'function' && getPlayableAIDeck(ai).length >= 40;
  });
  if(!pool.length) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}

function startHowardDevMode() {
  if(typeof G === 'undefined' || !G) return;
  if(typeof cleanupLeavingGameScreenArtifacts === 'function') cleanupLeavingGameScreenArtifacts();
  if(typeof CURRENT_MODE !== 'undefined') CURRENT_MODE = 'free';
  window.__fateHowardDevMode = true;
  G._howardDevMode = true;
  G._devRewardsDisabled = true;
  const launchToken = {};
  window.__fateHowardDevLaunchToken = launchToken;
  G._onlineRoomCode = null;
  G._onlineGameId = null;
  G._onlinePlayerIndex = null;
  G._selectedAI = pickHowardDevAI();
  if(G._selectedAI) {
    G.aiDifficulty = 'hard';
    G._aiOpponentElo = G._selectedAI.elo || getDailyTrueElo(G._selectedAI) || 1000;
  }
  const launchWithLandscape = function(song){
    if(window.__fateHowardDevLaunchToken !== launchToken) return;
    G._howardDevMode = true;
    window.__fateHowardDevMode = true;
    window.__fateHowardDevLaunchPending = true;
    G._onlineGameSong = song || null;
    startGame(true);
  };
  if(typeof showLandscapeChoiceModal === 'function') {
    showLandscapeChoiceModal(0, function(song){
      launchWithLandscape(song);
    }, {ignoreRestrictions:true});
  } else {
    launchWithLandscape(null);
  }
  if(typeof toast === 'function') toast('Howard developer mode ready.');
}
window.startHowardDevMode = startHowardDevMode;

if(typeof document !== 'undefined' && !window.__fateHowardDevCommandInstalled) {
  window.__fateHowardDevCommandInstalled = true;
  document.addEventListener('keydown', function(ev){
    if(ev.key !== 'Enter') return;
    const el = document.activeElement;
    if(!el) return;
    const isTextInput = el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable;
    if(!isTextInput) return;
    const raw = el.isContentEditable ? (el.textContent || '') : (el.value || '');
    if(raw.trim() !== '/howard123') return;
    ev.preventDefault();
    ev.stopImmediatePropagation();
    if(el.isContentEditable) el.textContent = '';
    else el.value = '';
    startHowardDevMode();
  }, true);
}

function getAIProfileImg(ai, shape='circle') {
  if(!ai) return null;
  const name = String(ai.name || ai.username || 'ai');
  if(G?._expedition?.stage?.bossCharacterName===name && G._expedition.stage.bossPhotoURL)return G._expedition.stage.bossPhotoURL;
  const pools = [];
  if(typeof AI_OPPONENTS !== 'undefined' && Array.isArray(AI_OPPONENTS)) pools.push(AI_OPPONENTS);
  if(typeof MONTHLY_AI_OPPONENTS !== 'undefined' && Array.isArray(MONTHLY_AI_OPPONENTS)) pools.push(MONTHLY_AI_OPPONENTS);
  const canonical = pools.flat().find(candidate=>candidate && candidate !== ai && String(candidate.name || candidate.username || '') === name) || null;
  const candidates = [
    canonical?.profileImg, canonical?.avatar, canonical?.pfp, canonical?.img,
    ai.profileImg, ai.avatar, ai.pfp, ai.img
  ];
  // AI records sometimes carry featured card art in `img` or stale leaderboard
  // `profileImg` fields. Only dedicated portrait assets are valid AI avatars.
  const raw = candidates.find(value=>/^(?:aiicons|pfp)[\\/]/i.test(String(value || ''))) || null;
  const resolved = typeof resolveProfileImgSrc === 'function' ? resolveProfileImgSrc(raw, shape) : raw;
  if(resolved) return resolved;
  const seed = Math.abs(typeof hashStr === 'function' ? hashStr(name) : 0);
  return 'aiicons/ai' + ((seed % 18) + 1) + '.png';
}

function matchPreloadLoaderHtml(onlineMatch, showPercent=false) {
  return `
    <div class="match-preload-panel" id="match-preload-panel">
      <div class="match-preload-copy">
        <div class="match-preload-status" id="match-preload-status">Loading assets.</div>
      </div>
      <div class="match-preload-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <span id="match-preload-fill"></span>
      </div>
      ${showPercent ? '<div class="twin-progress" translate="no"><b id="match-preload-meta">0</b>%</div>' : ''}
    </div>`;
}

function updateMatchPreloadUi(progress, status, meta) {
  const value = Math.max(0, Math.min(1, Number(progress) || 0));
  const fill = document.getElementById('match-preload-fill');
  const panel = document.getElementById('match-preload-panel');
  const statusEl = document.getElementById('match-preload-status');
  const metaEl = document.getElementById('match-preload-meta');
  if(fill) fill.style.width = Math.round(value * 100) + '%';
  if(panel) {
    const bar = panel.querySelector('.match-preload-bar');
    if(bar) bar.setAttribute('aria-valuenow', String(Math.round(value * 100)));
  }
  if(statusEl) statusEl.textContent = value >= 1 ? 'Finished.' : 'Loading assets.';
  if(metaEl) metaEl.textContent = String(Math.round(value * 100));
}

function runMatchPreloadGate(onlineMatch) {
  const gateStarted = performance.now ? performance.now() : Date.now();
  const waitForMinimumGate = function(){
    const now = performance.now ? performance.now() : Date.now();
    const remaining = Math.max(0, 5000 - (now - gateStarted));
    return new Promise(function(resolve){ setTimeout(resolve, remaining); });
  };
  let localReport = null;
  updateMatchPreloadUi(0.03);
  const localPortion = onlineMatch ? 0.74 : 1;
  const runWarmPass = function(pass, from, to){
    if(typeof window.fateWarmMatchAssets !== 'function') return Promise.resolve({missingWarmup:true, pass});
    return window.fateWarmMatchAssets({
      source:(onlineMatch ? 'online-matchup-loader' : 'matchup-loader') + '-pass-' + pass,
      maxCards:onlineMatch ? 96 : 80,
      forceImages:pass > 1,
      pass,
      onProgress:function(item){
        const progress = Math.max(0, Math.min(1, Number(item && item.progress) || 0));
        const value = from + (to - from) * progress;
        updateMatchPreloadUi(Math.max(0.03, Math.min(localPortion, value)));
      }
    });
  };
  const warm = runWarmPass(1, 0.03, localPortion * 0.58)
    .then(function(firstReport){
      return runWarmPass(2, localPortion * 0.58, localPortion).then(function(secondReport){
        return {
          at:secondReport && secondReport.at,
          ms:Math.round(((Number(firstReport && firstReport.ms) || 0) + (Number(secondReport && secondReport.ms) || 0)) * 10) / 10,
          cards:Number(secondReport && secondReport.cards || firstReport && firstReport.cards || 0) || 0,
          imageOk:(Number(firstReport && firstReport.imageOk) || 0) + (Number(secondReport && secondReport.imageOk) || 0),
          imageFailed:(Number(firstReport && firstReport.imageFailed) || 0) + (Number(secondReport && secondReport.imageFailed) || 0),
          textureRecords:Number(secondReport && secondReport.textureRecords || firstReport && firstReport.textureRecords || 0) || 0,
          textureWait:secondReport && secondReport.textureWait || firstReport && firstReport.textureWait || null,
          textureCache:secondReport && secondReport.textureCache || firstReport && firstReport.textureCache || null,
          firstPass:firstReport || null,
          secondPass:secondReport || null,
          source:onlineMatch ? 'online-matchup-loader-double-pass' : 'matchup-loader-double-pass',
          doublePass:true
        };
      });
    });
  return Promise.resolve(warm)
    .then(function(report){
      localReport = report || {};
      if(!onlineMatch || typeof window.fatePublishOnlineMatchPreload !== 'function') return null;
      updateMatchPreloadUi(0.78);
      return window.fatePublishOnlineMatchPreload(localReport);
    })
    .then(function(){
      if(!onlineMatch || typeof window.fateWaitForOnlineMatchPreload !== 'function') return null;
      updateMatchPreloadUi(0.82);
      return window.fateWaitForOnlineMatchPreload({
        localReport,
        timeoutMs:15000,
        onProgress:function(item){
          const ready = Number(item && item.readyCount || 0);
          const total = Math.max(2, Number(item && item.total || 2));
          const value = 0.82 + Math.min(0.16, (ready / total) * 0.16);
          updateMatchPreloadUi(value);
        }
      });
    })
    .then(function(){
      updateMatchPreloadUi(1);
      if(window.FateMatchRendererAdapter && typeof window.FateMatchRendererAdapter.prewarmMatchEntryLayers === 'function') {
        try {
          window.FateMatchRendererAdapter.prewarmMatchEntryLayers({
            source:onlineMatch ? 'online-matchup-loader' : 'matchup-loader'
          });
        } catch(e) {}
      }
      return waitForMinimumGate();
    })
    .catch(function(err){
      const perf = window.__fatePerf = window.__fatePerf || {};
      perf.matchPreloadGateError = String(err && err.message || err);
      updateMatchPreloadUi(1);
      return waitForMinimumGate();
    });
}

function recordMatchEntryStep(step, extra) {
  try {
    const perf = window.__fatePerf = window.__fatePerf || {};
    const item = Object.assign({
      at:Math.round(performance.now ? performance.now() : Date.now()),
      step:String(step || 'step')
    }, extra || {});
    if(!Array.isArray(perf.matchEntrySteps)) perf.matchEntrySteps = [];
    perf.matchEntrySteps.push(item);
    if(perf.matchEntrySteps.length > 40) perf.matchEntrySteps.shift();
  } catch(e) {}
}

function showMatchEntryLoadingVeil() {
  const started = performance.now ? performance.now() : Date.now();
  recordMatchEntryStep('entry-veil-show');
  let veil = document.getElementById('match-entry-loading-veil');
  if(!veil) {
    veil = document.createElement('div');
    veil.id = 'match-entry-loading-veil';
    veil.className = 'match-entry-loading-veil';
    veil.innerHTML = '<div class="match-entry-loading-panel"><div class="match-preload-status">Loading assets.</div><div class="match-preload-bar" aria-hidden="true"><span style="width:100%"></span></div></div>';
    document.body.appendChild(veil);
  }
  veil.classList.add('on');
  veil.setAttribute('aria-hidden', 'false');
  return started;
}

function hideMatchEntryLoadingVeil(startedAt) {
  const veil = document.getElementById('match-entry-loading-veil');
  const started = Number(startedAt) || (performance.now ? performance.now() : Date.now());
  const close = function(){
    const node = document.getElementById('match-entry-loading-veil');
    if(!node) return;
    node.classList.remove('on');
    node.setAttribute('aria-hidden', 'true');
    recordMatchEntryStep('entry-veil-hide', {
      visibleMs:Math.round(((performance.now ? performance.now() : Date.now()) - started) * 10) / 10
    });
    setTimeout(function(){
      if(node && !node.classList.contains('on')) node.remove();
    }, 220);
  };
  const elapsed = (performance.now ? performance.now() : Date.now()) - started;
  const minVisible = 260;
  const delay = Math.max(0, minVisible - elapsed);
  requestAnimationFrame(function(){
    requestAnimationFrame(function(){
      setTimeout(close, delay);
    });
  });
}

function showGameScreenForInitialRender() {
  const v2OwnsScene = typeof rendererV2OwnsBoardScene === 'function' && rendererV2OwnsBoardScene();
  if(v2OwnsScene) window.__fateSkipNextRendererV2ScreenEnter = true;
  showScreen('s-game');
  return v2OwnsScene;
}

function scheduleInitialMatchRender(options) {
  const opts = options || {};
  const run = function(){
    const renderStarted = performance.now ? performance.now() : Date.now();
    try {
      if(typeof renderGameImmediate === 'function') {
        if(typeof rendererV2OwnsBoardScene === 'function' && rendererV2OwnsBoardScene()) {
          renderGameImmediate({hand:true, piles:true, oppHand:true, landscape:true, topbar:true});
        } else {
          renderGameImmediate();
        }
      } else if(typeof renderGame === 'function') {
        renderGame();
      }
      if(typeof renderGameImmediate !== 'function' && typeof updateTopBar === 'function') updateTopBar();
      recordMatchEntryStep(opts.step || 'initial-render-called', {
        ms:Math.round(((performance.now ? performance.now() : Date.now()) - renderStarted) * 10) / 10
      });
      recordMatchEntryStep('topbar-ready');
    } catch(err) {
      console.error('Initial match render failed', err);
      recordMatchEntryStep('initial-render-error', {error:String(err && err.message || err)});
      if(typeof opts.onError === 'function') opts.onError(err);
    } finally {
      hideMatchEntryLoadingVeil(opts.entryVeilStarted);
      if(typeof opts.onReady === 'function') opts.onReady();
    }
  };
  // Let the newly active screen complete layout and let Electron settle any
  // pending fullscreen/window resize before allocating the match canvases.
  if(typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(function(){ requestAnimationFrame(run); });
  } else {
    setTimeout(run, 32);
  }
}

function matchIntroProfile(index, onlineMatch, vsBot) {
  const diff = G.aiDifficulty || 'medium';
  if(onlineMatch) {
    const p = G.playerProfiles?.[index] || {};
    return {
      name:p.name || p.chosenUsername || p.displayName || p.username || p.baseCode || 'Player',
      elo:Number(p.elo || p.challengerElo) || 600,
      level:Number(p.level) || 1,
      img:window.FateOnline?.profilePhoto?.(p) || p.img || p.photoURL || p.profileImg,
      crop:p.crop || window.FateOnline?.profilePhotoCropStyle?.(p, 'center 22%')
    };
  }
  if(index === 0) return {
    name:USER_PROFILE.username || 'Player',
    elo:(CURRENT_MODE === 'challenger' ? USER_PROFILE.challengerElo : USER_PROFILE.elo) || 600,
    level:USER_PROFILE.level || 1,
    img:getProfileImgSrc(), crop:getProfileCropStyle()
  };
  const difficulty = {easy:'Rookie', medium:'Apprentice', hard:'Veteran', extreme:'Master'};
  const ratings = {easy:800, medium:1000, hard:1200, extreme:1400};
  return {
    name:vsBot ? G._selectedAI?.name || 'AI - ' + (difficulty[diff] || 'Apprentice') : 'Player 2',
    elo:vsBot ? G._aiOpponentElo || G._selectedAI?.elo || ratings[diff] || 1000 : 600,
    img:vsBot && G._selectedAI ? getAIProfileImg(G._selectedAI, 'circle') : null
  };
}

// Use the landscape already chosen for the coin flip. Never roll a
// second landscape here or consume the shared match RNG during presentation.
function renderMatchOverview(vsAI, onlineMatch) {
  const escape = value => escapeHtml(String(value ?? ''));
  const landscape = getCurrentLandscape();
  const art = getGameLandscapeBackgroundPath(G.landscapeBgNum || 1);
  // The translation catalogs store the complete title, including the region.
  const title = landscape?.name || '';
  const localized = window.FateI18n?.t(title) || title;
  const parts = localized.match(/^(.+?)[：:]\s*(.+)$/);
  const area = parts ? parts[1] : 'Landscape';
  const location = parts ? parts[2] : localized;
  const vsBot = vsAI && !onlineMatch;
  const bonus = vsBot ? Number(G._aiFateMultiplier || getAIFateMultiplier(G._selectedAI)) : 1;
  const viewer = onlineMatch && Number(G._onlinePlayerIndex) === 1 ? 1 : 0;

  const profile = index => matchIntroProfile(index, onlineMatch, vsBot);
  const player = (p, opponent) => {
    const {name:rank, color:rankColor, bg:rankFill} = getRank(p.elo);
    const role = opponent ? (vsBot ? 'AI Opponent' : 'Opponent') : 'You';
    const size = p.name.length > 22 ? ' twin-long' : p.name.length > 13 ? ' twin-medium' : '';
    return `<section class="twin-player${opponent?' twin-opponent':''}">
      <div class="twin-portrait"><div class="twin-face">
        <img alt="" src="${escape(p.img || 'blank.png')}" style="${escape(p.crop)}" onerror="this.onerror=null;this.src='blank.png'">
      </div></div>
      <div class="twin-details">
        <div class="twin-role">${role}</div>
        <div class="twin-name${size}" translate="no">${escape(p.name)}</div>
        <div class="twin-rank" style="background:${rankFill};border-color:${rankColor}40;color:${rankColor}"><img alt="" src="rankicons/${getRankIconIdByName(rank)}.png">${escape(rank)}</div>
        <div class="twin-elo">
          <span translate="no">ELO <b>${escape(p.elo)}</b></span>
          ${p.level ? `<span class="twin-level">Level <b>${escape(p.level)}</b></span>` : ''}
        </div>
        ${opponent && bonus>1 ? `<div class="twin-bonus" title="This opponent's zone totals are multiplied after normal card effects are counted.">${formatFateMultiplier(bonus).replace('x','×')} Fate in every zone</div>` : ''}
      </div>
    </section>`;
  };
  const sword = `<path d="M0 -67 6 -50 5 26H-5L-6 -50Z" fill="currentColor" stroke-width="1"/>
    <path d="M-18 29H18M0 30V53" stroke-width="6"/><circle cy="56" r="5" fill="currentColor"/>
    <path stroke="#423628" d="M0 -53V22"/>`;
  return `<div class="twin-match">
    <img class="twin-landscape" alt="" src="${escape(art)}">
    <header class="twin-heading">
      <div class="twin-brand">Fates Entwined</div>
      <div class="twin-mode">${CURRENT_MODE==='challenger'?'Challenger Mode':'Free Play'}</div>
    </header>
    <div class="twin-lineup">
      ${player(profile(viewer),false)}
      <div class="twin-vs" translate="no">
        <svg aria-hidden="true" viewBox="-60 -60 120 120">
          <g transform="rotate(45)">${sword}</g>
          <g transform="scale(-1 1) rotate(45)">${sword}</g>
        </svg>
        <span>VS</span>
      </div>
      ${player(profile(1-viewer),true)}
    </div>
    ${landscape ? `<section class="twin-setting">
      <div class="twin-area">${escape(area)}</div>
      <div class="twin-place">${escape(location)}</div>
      <svg class="twin-divider" aria-hidden="true" viewBox="0 0 460 46">
        <path d="M15 23H206L230 6L254 23H445M154 23L183 18H201L230 40L259 18H277L306 23" stroke-width="1.15"/>
        <path fill="currentColor" stroke="none" d="M230 13Q231 22 238 23Q231 24 230 33Q229 24 222 23Q229 22 230 13ZM15 18L19 23 15 28 11 23ZM445 18L449 23 445 28 441 23Z"/>
      </svg>
      <div class="twin-rule">${escape(landscape.description)}</div>
    </section>` : ''}
    ${matchPreloadLoaderHtml(onlineMatch, true)}
  </div>`;
}

function showPreGameMatchup(vsAI, onContinue) {
  if(G._fourPlayer && typeof window.showFourPlayerMatchup==='function')return window.showFourPlayerMatchup(onContinue);
  const onlineMatch = !!(G._onlineRoomCode && G.playerProfiles);
  const body = renderMatchOverview(vsAI, onlineMatch);
  if(onlineMatch) {
    G._onlineLocalModalBypass = true;
    window.__fateOnlineLocalModalBypass = true;
  }
  try {
    showModal('Match Overview', body, [], {immediate:true, skipDecorate:true});
  } finally {
    if(onlineMatch) {
      G._onlineLocalModalBypass = false;
      setTimeout(()=>{ window.__fateOnlineLocalModalBypass = false; }, 80);
    }
  }
  const modal = document.getElementById('modal');
  modal.classList.add('match-overview-modal');
  if(onlineMatch) modal.classList.add('online-match-overview-modal');
  runMatchPreloadGate(onlineMatch).then(function(){
    closeModal();
    onContinue();
  });
}

// ═══════════════════════════════════════════════════════
//  AI PRESET DECKS — hand-crafted strategic builds
// ═══════════════════════════════════════════════════════
// Each deck is exactly 40 cards and respects rarity limits (1 star, 3 copies of every non-star rarity).
// IDs reference the CARDS array. These favor synergy over raw card quantity.
// ═══════════════════════════════════════════════════════
//  AI OPPONENTS — Named characters per ELO rank tier
//  Each has a unique deck, playstyle notes, and personality
// ═══════════════════════════════════════════════════════
const AI_OPPONENTS = [
  // === FOOTMAN (0-799) — the only rank restricted to starter decks ===
  {name:'Anxiety Wreck Carolyn',elo:600,rank:'Footman',style:'cautious',img:'aiicons/ai18.png',
   desc:'Just learning the basics. Hesitant plays and missed opportunities.',
   deckPool:'starter', deckRef:'starter_maelstrom', deck:[]},
  {name:'Incelic Jimmy',elo:700,rank:'Footman',style:'reckless',img:'aiicons/ai16.png',
   desc:'All aggression, no strategy. Throws cards down and hopes for the best.',
   deckPool:'starter', deckRef:'starter_freeworld', deck:[]},
  {name:'Protector of Bird-Kind Makenna',elo:750,rank:'Footman',style:'distracted',img:'aiicons/ai17.png',
    desc:'Gets sidetracked easily. Strong openings that fizzle out mid-game.',
    deckPool:'starter', deckRef:'starter_assault', deck:[]},
  {name:'Housekeeper Wojciech',elo:650,rank:'Footman',style:'laid-back',img:'pfp/pfp81.png',
    desc:'Plays a patient Maelstrom game, building steadily and rarely forcing a risky line.',
    deckPool:'starter', deckRef:'starter_maelstrom', deck:[]},
  {name:'Monarch Louis LeJuene',elo:775,rank:'Footman',style:'aloof',img:'pfp/pfp112.png',
    desc:'Uses a direct Assault deck, favoring simple pressure and efficient consolidations.',
    deckPool:'starter', deckRef:'starter_assault', deck:[]},

  // === CAPTAIN-OFFICER (800-999) — advanced AI decks ===
  {name:'Explorer Anicka Konvicka',elo:850,rank:'Captain-Officer',style:'methodical',img:'aiicons/ai15.png',
   desc:'Calculates every move carefully. Slow but rarely makes mistakes.',
   deckPool:'advanced', deckRef:'ai_snowball_fight_club', deck:[]},
  {name:'High Envoy Chloe Kirk',elo:900,rank:'Captain-Officer',style:'adaptive',img:'aiicons/ai14.png',
   desc:'Always experimenting with new lines. Unpredictable but sometimes brilliant.',
   deckPool:'advanced', deckRef:'ai_selva_tidal_strike', deck:[]},
  {name:'El Matador Santiago Alvarez',elo:950,rank:'Captain-Officer',style:'disciplined',img:'aiicons/ai13.png',
    desc:'Follows the game plan no matter what. Rigid but effective fundamentals.',
    deckPool:'advanced', deckRef:'ai_high_t_draw_mill', deck:[]},
  {name:'Great Oak Teacher Mr. Secules',elo:825,rank:'Captain-Officer',style:'reasonable',img:'pfp/pfp67.png',
    desc:'Answers key effects with University counters, then turns disruption into a controlled board lead.',
    deckPool:'advanced', deckRef:'ai_university_counterbattery', deck:[]},
  {name:'Poli Sci Major Lydia',elo:925,rank:'Captain-Officer',style:'resourceful',img:'pfp/pfp56.png',
    desc:'Quarantines your hand, denies important effects, and wins by exhausting your best options.',
    deckPool:'advanced', deckRef:'ai_hand_quarantine', deck:[]},

  // === LIEUTENANT AT ARMS (1000-1199) — purpose-built AI decks ===
  {name:'Postmodernist Dylan',elo:1050,rank:'Lieutenant at Arms',style:'disruptive',img:'aiicons/ai12.png',
    desc:'Finds angles you did not consider. Turns your own board state against you.',
    deckPool:'advanced', deckRef:'ai_snowball_fight_club', deck:[]},
  {name:'Prime Minister Marie L\'amboure',elo:1100,rank:'Lieutenant at Arms',style:'diplomatic',img:'aiicons/ai11.png',
   desc:'Controls the tempo of the match. You play on her schedule or not at all.',
   deckPool:'advanced', deckRef:'ai_selva_tidal_strike', deck:[]},
  {name:'Cheez Its Overlord Cathy',elo:1150,rank:'Lieutenant at Arms',style:'resourceful',img:'aiicons/ai10.png',
     desc:'Squeezes maximum value out of every card. Never wastes a placement.',
      deckPool:'advanced', deckRef:'ai_high_t_draw_mill', deck:[]},
  {name:'Swordsmaster Li Hua',elo:1175,rank:'Lieutenant at Arms',style:'disciplined',img:'pfp/pfp116.png',
    desc:'Builds an Eventide blockade, restricting movement and punishing opponents who overcommit.',
    deckPool:'advanced', deckRef:'ai_eventide_blockade', deck:[]},
  {name:'Twin Monarch Zsofia Szocs',elo:1125,rank:'Lieutenant at Arms',style:'commanding',img:'pfp/pfp15.png',
    desc:'Develops a balanced Hungarian formation, then converts careful setup into coordinated zone pressure.',
    deckPool:'advanced', deckRef:'ai_hungarian_war_dance', deck:[]},

  // === SERGEANT OF THE GUARD (1200-1399) — purpose-built AI decks ===
  {name:'Queen Felicyta Janowicz',elo:1250,rank:'Sergeant of the Guard',style:'commanding',img:'aiicons/ai9.png',
   desc:'Coordinates multi-zone pressure that forces impossible decisions.',
   deckPool:'advanced', deckRef:'ai_wintertide_family_reunion', deck:[]},
  {name:'Diplomat Anne Stone',elo:1300,rank:'Sergeant of the Guard',style:'calculating',img:'aiicons/ai8.png',
   desc:'Reads your hand through your plays. Always two steps ahead.',
    deckPool:'advanced', deckRef:'ai_university_counterbattery', deck:[]},
  {name:'Fighter Alondra Hopkins',elo:1350,rank:'Sergeant of the Guard',style:'relentless',img:'aiicons/ai7.png',
    desc:'Overwhelming force concentrated at the perfect moment.',
     deckPool:'advanced', deckRef:'ai_hellenic_heartbreaker', deck:[]},
  {name:'General Hseih Ling',elo:1275,rank:'Sergeant of the Guard',style:'bombastic',img:'pfp/pfp115.png',
    desc:'Cycles cards aggressively, pressures your hand, and keeps attacking before you can stabilize.',
    deckPool:'advanced', deckRef:'ai_high_t_draw_mill', deck:[]},
  {name:'Bookworm Kazumi',elo:1375,rank:'Sergeant of the Guard',style:'empathetic',img:'pfp/pfp27.png',
    desc:'Locks down your hand with precise disruption, patiently removing the answers you need most.',
    deckPool:'advanced', deckRef:'ai_hand_quarantine', deck:[]},

  // === COMMANDER-GENERAL (1400-1599) — advanced AI decks ===
  {name:'Financial Consultant Phil',elo:1450,rank:'Commander-General',style:'efficient',img:'aiicons/ai6.png',
   desc:'Invests exactly where the return is highest. Ruthless efficiency.',
    deckPool:'advanced', deckRef:'ai_last_mohicans_ledger', deck:[]},
  {name:'Codebreaker Agent K',elo:1450,rank:'Commander-General',style:'elusive',img:'aiicons/ai5.png',
   desc:'You never know where the next threat is coming from.',
    deckPool:'advanced', deckRef:'ai_university_counterbattery', deck:[]},
  {name:'Divine Entity Cosmic GF',elo:1550,rank:'Commander-General',style:'visionary',img:'aiicons/ai4.png',
    desc:'Sees the entire board as one interconnected puzzle. Plays three turns ahead.',
     deckPool:'advanced', deckRef:'ai_great_oak_salvo', deck:[]},
  {name:'Master of Disguises Taylor',elo:1425,rank:'Commander-General',style:'adaptive',img:'pfp/pfp105.png',
    desc:'Snowballs small advantages through flexible placements and pivots quickly when a zone becomes contested.',
    deckPool:'advanced', deckRef:'ai_snowball_fight_club', deck:[]},
  {name:'ALPINE Scientist Isaac Perez',elo:1525,rank:'Commander-General',style:'methodical',img:'pfp/pfp22.png',
    desc:'Feeds an ALPINE engine that compounds Fate over time, protecting its setup until it becomes overwhelming.',
    deckPool:'advanced', deckRef:'ai_alpine_furnace', deck:[]},

  // === HIGH MARSHALL (1600+) — advanced AI decks ===
  {name:'Mastermind Duncan Heyward',elo:1650,rank:'High Marshall',style:'inevitable',handKnowledge:'perfect',img:'aiicons/ai3.png',
    desc:'Tracks every card in your hand and builds patiently toward an unbeatable endgame.',
     deckPool:'advanced', deckRef:'ai_crown_of_five', deck:[]},
  {name:'Field Marshall Achille Laurent',elo:1750,rank:'High Marshall',style:'omniscient',handKnowledge:'perfect',img:'aiicons/ai2.png',
   desc:'Reads your hand and strategy, then dismantles both before you can adjust.',
    deckPool:'advanced', deckRef:'ai_adjacency_doctrine', deck:[]},
  {name:'Commander Maja Kaminska',elo:1850,rank:'High Marshall',style:'overwhelming',handKnowledge:'perfect',img:'aiicons/ai1.png',
    desc:'Perfect knowledge of your hand backs overwhelming force and flawless execution.',
     deckPool:'advanced', deckRef:'ai_great_oak_salvo', deck:[]},
  {name:'Neo Comintern Leader Henry Dong',elo:1675,rank:'High Marshall',style:'commanding',handKnowledge:'perfect',img:'pfp/pfp21.png',
    desc:'Manipulates Reinforcement efficiently, coordinating every zone with full knowledge of your hand.',
    deckPool:'advanced', deckRef:'ai_reinforcement_exchange', deck:[]},
  {name:'King Alexander the Magnificient',elo:1725,rank:'High Marshall',style:'relentless',handKnowledge:'perfect',img:'pfp/pfp35.png',
    desc:'Concentrates Hellenic pressure at decisive moments and relentlessly attacks the weakest zone.',
    deckPool:'advanced', deckRef:'ai_hellenic_heartbreaker', deck:[]}
];

// Keep the five fixed choices per division in practice. Ranked play uses
// seven, six, six, five, two and four presets plus the seasonal roster.
// Only reseed the two adjusted rivals on existing ladders.
const adjustedRivalRatings = new Map([
  ['Codebreaker Agent K', 1145],
  ['ALPINE Scientist Isaac Perez', 1325]
]);
function aiLadderVersion(ai){
  return adjustedRivalRatings.has(ai.name || ai.username) ? 3 : 2;
}
const rankedSeeds = [600,624,649,675,701,725,751,
  819,850,883,914,946,973,1020,1058,1092,1136,1170,
  1220,1260,1310,1360,1410,1450,1490,1530,1630,1670,1730,1820];
[...AI_OPPONENTS].sort((a,b)=>a.elo-b.elo).forEach((ai,i)=>{
  ai.defaultElo = ai.elo;
  ai.defaultRank = ai.rank;
  ai.elo = ai.trueElo = adjustedRivalRatings.get(ai.name) ?? rankedSeeds[i] ?? ai.elo;
  ai.rank = getRank(ai.elo).name;
});

const AI_ELO_STATE_KEY = 'fate_ai_elo_state';
// Seasonal names rotate between skill bands, so never pin them to a rating.
const AI_BALANCE_OVERRIDES = {};

function getAIBalanceOverrideName(aiOrName) {
  const rawName = typeof aiOrName === 'string' ? aiOrName : (aiOrName && (aiOrName.name || aiOrName.username));
  return String(rawName || '').replace(/^\d{4}-Q\d+:/, '');
}

function getAIBalanceOverride(aiOrName) {
  const name = getAIBalanceOverrideName(aiOrName);
  return AI_BALANCE_OVERRIDES[name] || null;
}

function applyAIBalanceOverride(ai) {
  if(!ai || !(ai.name || ai.username)) return ai;
  const override = getAIBalanceOverride(ai);
  if(!override) return ai;
  if(Number.isFinite(Number(override.elo))) ai.elo = Math.max(100, Math.round(Number(override.elo)));
  if(Number.isFinite(Number(override.trueElo))) ai.trueElo = Math.max(100, Math.round(Number(override.trueElo)));
  try { if(typeof getRank === 'function') ai.rank = getRank(ai.elo).name; } catch(e) {}
  if(ai.defaultElo !== undefined) ai.defaultElo = ai.elo;
  if(ai._defaultElo !== undefined) ai._defaultElo = ai.elo;
  if(ai.defaultRank !== undefined) ai.defaultRank = ai.rank || ai.defaultRank;
  if(ai._defaultRank !== undefined) ai._defaultRank = ai.rank || ai._defaultRank;
  return ai;
}

function getAIBalanceOverrideNumber(override, key) {
  if(!override) return null;
  const value = Number(override[key]);
  return Number.isFinite(value) ? Math.round(value) : null;
}

function loadAIEloState() {
  try { return JSON.parse(localStorage.getItem(AI_ELO_STATE_KEY) || '{}'); }
  catch(e){ return {}; }
}

function saveAIEloState(state) {
  try { localStorage.setItem(AI_ELO_STATE_KEY, JSON.stringify(state || {})); } catch(e){}
  if(window.FateCloudSave) window.FateCloudSave.saveAIEloState();
}

function getAIRecordKey(aiOrName) {
  if(typeof aiOrName === 'string') return aiOrName;
  if(aiOrName && aiOrName.isMonthly && aiOrName.monthKey) return aiOrName.monthKey + ':' + aiOrName.name;
  return (aiOrName && aiOrName.name) || '';
}

function applyStoredAIEloState(ai) {
  if(!ai || !ai.name) return ai;
  const state = loadAIEloState();
  const saved = state[getAIRecordKey(ai)];
  const rec = saved?.ladderVersion === aiLadderVersion(ai) ? saved : null;
  if(ai.isMonthly && rec && Number(rec.generationVersion) !== Number(MONTHLY_AI_GENERATION_VERSION)) {
    applyAIBalanceOverride(ai, rec);
    return ai;
  }
  if(rec && Number.isFinite(Number(rec.elo))) {
    const storedElo = Math.max(100, Math.round(Number(rec.elo)));
    const seededElo = Math.max(100, Math.round(Number(ai.elo) || 600));
    ai.elo = ai.isMonthly && storedElo === 600 && seededElo > 600 ? seededElo : storedElo;
  }
  if(rec && Number.isFinite(Number(rec.trueElo))) ai.trueElo = Math.max(100, Math.round(Number(rec.trueElo)));
  if(!rec) {
    applyAIBalanceOverride(ai);
  } else {
    const override = getAIBalanceOverride(ai);
    if(override && Number.isFinite(Number(override.trueElo))) ai.trueElo = Math.max(100, Math.round(Number(override.trueElo)));
    try { if(typeof getRank === 'function') ai.rank = getRank(ai.elo).name; } catch(e) {}
  }
  return ai;
}

function applyStoredAIEloStateToList(list) {
  if(!Array.isArray(list)) return list;
  list.forEach(applyStoredAIEloState);
  return list;
}

AI_OPPONENTS.forEach(applyAIBalanceOverride);

function saveCurrentMonthlyAI() {
  if(typeof MONTHLY_AI_OPPONENTS === 'undefined' || !Array.isArray(MONTHLY_AI_OPPONENTS) || !MONTHLY_AI_OPPONENTS.length) return;
  const monthKey = typeof getMonthKey === 'function' ? getMonthKey() : null;
  if(!monthKey) return;
  try { localStorage.setItem('fate_monthly_ai_' + monthKey, JSON.stringify(MONTHLY_AI_OPPONENTS)); } catch(e){}
}

function persistAIEloState(ai) {
  if(!ai || !ai.name) return;
  const override = getAIBalanceOverride(ai);
  if(override && Number.isFinite(Number(override.trueElo))) ai.trueElo = Math.max(100, Math.round(Number(override.trueElo)));
  try { if(typeof getRank === 'function') ai.rank = getRank(ai.elo).name; } catch(e) {}
  const state = loadAIEloState();
  state[getAIRecordKey(ai)] = {
    ladderVersion: aiLadderVersion(ai),
    elo: Math.max(100, Math.round(Number(ai.elo) || 600)),
    trueElo: Math.max(100, Math.round(Number(ai.trueElo) || Number(ai.elo) || 600)),
    generationVersion: ai.isMonthly ? MONTHLY_AI_GENERATION_VERSION : undefined,
    updatedAt: Date.now()
  };
  saveAIEloState(state);
  saveCurrentMonthlyAI();
}

function syncAIEloEverywhere(aiName, newElo, didWin) {
  if(!aiName) return null;
  const override = getAIBalanceOverride(aiName);
  // Balance overrides seed an AI's initial displayed rating; completed matches
  // must be allowed to move that rating and persist the result.
  const resolvedElo = Math.max(100, Math.round(Number(newElo) || 600));
  let source = null;
  const updateList = list=>{
    if(!Array.isArray(list)) return;
    const ai = list.find(a=>a && a.name === aiName);
    if(ai){
      ai.elo = resolvedElo;
      try { if(typeof getRank === 'function') ai.rank = getRank(resolvedElo).name; } catch(e) {}
      if(override && Number.isFinite(Number(override.trueElo))) ai.trueElo = Math.max(100, Math.round(Number(override.trueElo)));
      else if(!ai.trueElo) ai.trueElo = resolvedElo + 200;
      source = source || ai;
    }
  };
  updateList(AI_OPPONENTS);
  if(typeof MONTHLY_AI_OPPONENTS !== 'undefined') updateList(MONTHLY_AI_OPPONENTS);
  if(typeof SIMULATED_ONLINE_PLAYERS !== 'undefined' && Array.isArray(SIMULATED_ONLINE_PLAYERS)){
    const online = SIMULATED_ONLINE_PLAYERS.find(p=>p && p.username === aiName);
    if(online) online.elo = resolvedElo;
  }
  if(typeof G !== 'undefined' && G && G._selectedAI && G._selectedAI.name === aiName){
    G._selectedAI.elo = resolvedElo;
    G._aiOpponentElo = resolvedElo;
  }
  if(!source) source = {name:aiName, elo:resolvedElo, img:null};
  if(typeof updateAILeaderboardEntry === 'function' && typeof didWin === 'boolean'){
    updateAILeaderboardEntry(source, didWin);
  } else if(typeof LEADERBOARD !== 'undefined'){
    let entry = LEADERBOARD.find(e=>e.username === aiName);
    if(!entry){
      entry = {username:aiName, wins:0, losses:0, profileImg:(typeof getAIProfileImg === 'function' ? getAIProfileImg(source, 'circle') : (source.img || 'blank.png')), isAI:true, isMonthly:!!source.isMonthly, monthKey:source.monthKey || (source.isMonthly ? getMonthKey() : '')};
      LEADERBOARD.push(entry);
    }
    entry.elo = resolvedElo;
    entry.isMonthly = !!source.isMonthly;
    entry.monthKey = source.monthKey || (source.isMonthly ? getMonthKey() : entry.monthKey || '');
    if(entry.isAI && (!entry.profileImg || entry.profileImg === 'blank.png')){
      entry.profileImg = typeof getAIProfileImg === 'function' ? getAIProfileImg(source, 'circle') : (source.img || 'blank.png');
    }
  }
  persistAIEloState(source);
  if(typeof saveLeaderboard === 'function') saveLeaderboard();
  if(typeof saveSocial === 'function') saveSocial();
  return source;
}

applyStoredAIEloStateToList(AI_OPPONENTS);

// Map old difficulty keys to AI opponent selection — resolve dynamically so deckRef works
const AI_DECKS = {
  get easy(){ return getPlayableAIDeck(AI_OPPONENTS[0]) || []; },
  get medium(){ return getPlayableAIDeck(AI_OPPONENTS.find(ai=>ai.name === 'High Envoy Chloe Kirk')) || []; },
  get hard(){ return getPlayableAIDeck(AI_OPPONENTS.find(ai=>ai.name === 'Queen Felicyta Janowicz')) || []; },
  get extreme(){ return getPlayableAIDeck(AI_OPPONENTS.reduce((best,ai)=>!best || Number(ai.elo)>Number(best.elo) ? ai : best,null)) || []; }
};

// --- TRUE ELO & AI SIMULATION ENGINE ---
// True ELO: invisible metric that determines actual AI play quality.
// Daily variation is limited to 50 points either way.
// Title screen "Free Play" AI uses fixed true ELO = displayed ELO (no boost).

function getDailyTrueElo(ai) {
  const override = getAIBalanceOverride(ai);
  if(override && Number.isFinite(Number(override.trueElo))) return Math.max(100, Math.round(Number(override.trueElo)));
  // Generate a daily seed from the AI name + today's date
  const today = new Date().toISOString().slice(0,10);
  const seed = hashStr(ai.name + today);
  const variation = ((seed % 101) - 50);
  return (ai.trueElo || ai.elo) + variation;
}

function hashStr(s) {
  let h = 0;
  for(let i = 0; i < s.length; i++) {
    h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

// Predict match outcome between two entities with true ELO.
// No artificial upset floor: AI-vs-AI results should follow ELO odds directly.
function predictMatchOutcome(trueElo1, trueElo2, upsetFloor=0) {
  const expected1 = 1 / (1 + Math.pow(10, (trueElo2 - trueElo1) / 400));
  // Scale up the upset chance based on ELO closeness
  // Equal ELO ? 50%, max gap ? upsetFloor
  const winChance1 = Math.max(upsetFloor, Math.min(1 - upsetFloor, expected1));
  return Math.random() < winChance1;
}

// Local fallback AI simulation. Online/shared AI simulation is preferred when
// the online layer is authenticated, but offline/local sessions still need AI
// results to advance instead of appearing frozen.
const LOCAL_AI_SIMULATION_CADENCE_MS = 60 * 60 * 1000;
function runAISimulation(options={}) {
  const forceLocal = !!(options && options.forceLocal);
  if(!forceLocal && window.FATE_ONLINE?.user) return 0;
  const simKey = 'fate_ai_sim_cadence';
  let simData;
  try { simData = JSON.parse(localStorage.getItem(simKey) || '{}'); } catch(e){ simData = {}; }
  const now = Date.now();
  const cadence = LOCAL_AI_SIMULATION_CADENCE_MS;
  if(Number(simData.lastRunAt || 0) && now - Number(simData.lastRunAt || 0) < cadence) return 0;

  const aiSource = typeof getRandomMatchAIOpponents === 'function' ? getRandomMatchAIOpponents() : AI_OPPONENTS;
  const pool = Array.isArray(aiSource) ? aiSource.filter(ai=>ai && ai.name) : [];
  if(pool.length < 2) return 0;
  const matchesToRun = Math.max(1, Math.min(5, Math.floor(pool.length / 2)));
  const results = [];

  for(let m = 0; m < matchesToRun; m++) {
    // Pick two random different AI opponents
    const i1 = Math.floor(Math.random() * pool.length);
    let i2 = Math.floor(Math.random() * pool.length);
    while(i2 === i1 && pool.length > 1) i2 = Math.floor(Math.random() * pool.length);

    const ai1 = pool[i1];
    const ai2 = pool[i2];
    const trueElo1 = getDailyTrueElo(ai1);
    const trueElo2 = getDailyTrueElo(ai2);

    const ai1Wins = predictMatchOutcome(trueElo1, trueElo2);

    // Calculate ELO changes
    const K = 24;
    const exp1 = 1 / (1 + Math.pow(10, (ai2.elo - ai1.elo) / 400));
    const exp2 = 1 - exp1;
    const rawChange1 = K * ((ai1Wins ? 1 : 0) - exp1);
    const rawChange2 = K * ((ai1Wins ? 0 : 1) - exp2);
    const change1 = typeof applyMinimumEloDelta === 'function' ? applyMinimumEloDelta(rawChange1, ai1Wins) : Math.round(rawChange1);
    const change2 = typeof applyMinimumEloDelta === 'function' ? applyMinimumEloDelta(rawChange2, !ai1Wins) : Math.round(rawChange2);

    ai1.elo = Math.max(100, ai1.elo + change1);
    ai2.elo = Math.max(100, ai2.elo + change2);

    // Update leaderboard
    if(typeof syncAIEloEverywhere === 'function'){
      syncAIEloEverywhere(ai1.name, ai1.elo, ai1Wins);
      syncAIEloEverywhere(ai2.name, ai2.elo, !ai1Wins);
    } else {
      updateAILeaderboardEntry(ai1, ai1Wins);
      updateAILeaderboardEntry(ai2, !ai1Wins);
    }

    results.push({
      a: ai1.name, b: ai2.name,
      winner: ai1Wins ? ai1.name : ai2.name,
      eloA: ai1.elo, eloB: ai2.elo,
      changeA: change1, changeB: change2
    });
    // Log to match history
    if(typeof logMatch === 'function') logMatch(ai1.name, ai2.name, ai1Wins?ai1.name:ai2.name, change1, change2, ai1.elo, ai2.elo, true);
  }

  simData.lastRunAt = now;
  simData.matchesRun = (Number(simData.matchesRun || 0) || 0) + matchesToRun;
  simData.results = results;
  try { localStorage.setItem(simKey, JSON.stringify(simData)); } catch(e){}

  // Save updated ELOs
  if(typeof saveLeaderboard === 'function') saveLeaderboard();
  return matchesToRun;
}

function updateAILeaderboardEntry(ai, didWin) {
  if(typeof LEADERBOARD === 'undefined') return;
  const override = getAIBalanceOverride(ai);
  if(override && Number.isFinite(Number(override.trueElo))) ai.trueElo = Math.max(100, Math.round(Number(override.trueElo)));
  let entry = LEADERBOARD.find(e => e.username === ai.name);
  if(!entry) {
    entry = {username: ai.name, elo: ai.elo, wins: 0, losses: 0, profileImg: (typeof getAIProfileImg === 'function' ? getAIProfileImg(ai, 'circle') : (ai.img || 'blank.png')), isAI: true, isMonthly: !!ai.isMonthly, monthKey:ai.monthKey || (ai.isMonthly ? getMonthKey() : '')};
    LEADERBOARD.push(entry);
  }
  entry.elo = ai.elo;
  entry.isMonthly = !!ai.isMonthly;
  entry.monthKey = ai.monthKey || (ai.isMonthly ? getMonthKey() : entry.monthKey || '');
  if(entry.isAI && (!entry.profileImg || entry.profileImg === 'blank.png')){
    entry.profileImg = typeof getAIProfileImg === 'function' ? getAIProfileImg(ai, 'circle') : (ai.img || 'blank.png');
  }
  if(didWin) entry.wins = (entry.wins || 0) + 1;
  else entry.losses = (entry.losses || 0) + 1;
}

// Get AI difficulty settings with true ELO boost
// For challenger/free play random AI, use the daily true ELO to scale AI competence
function getAICompetenceFromTrueElo(trueElo) {
  // Map true ELO to mistake/skip chances (scaled +200 for general competence boost)
  // Higher true ELO = fewer mistakes, better consolidation timing
  if(trueElo >= 2000) return {mistakeChance:0, skipEffectChance:0, consolidateThreshold:4};
  if(trueElo >= 1700) return {mistakeChance:0.02, skipEffectChance:0.01, consolidateThreshold:5};
  if(trueElo >= 1400) return {mistakeChance:0.05, skipEffectChance:0.02, consolidateThreshold:5};
  if(trueElo >= 1200) return {mistakeChance:0.08, skipEffectChance:0.03, consolidateThreshold:6};
  if(trueElo >= 1000) return {mistakeChance:0.14, skipEffectChance:0.06, consolidateThreshold:7};
  if(trueElo >= 800)  return {mistakeChance:0.22, skipEffectChance:0.1, consolidateThreshold:8};
  return {mistakeChance:0.3, skipEffectChance:0.15, consolidateThreshold:9};
}

// --- THREE-MONTH AI PLAYERS ---
const MONTHLY_AI_CYCLE_MONTHS = 3;
const MONTHLY_AI_NAMES_POOL = [
  'Shadow','Ember','Frost','Storm','Blaze','Void','Rune','Drift','Thorn','Pulse',
  'Nexus','Vex','Prism','Gale','Cipher','Wraith','Flint','Onyx','Sable','Zenith',
  'Crimson','Azure','Jade','Cobalt','Ivory','Obsidian','Scarlet','Violet','Indigo','Amber'
];
const MONTHLY_AI_SURNAMES = [
  'Walker','Knight','Hawk','Fox','Wolf','Raven','Crane','Drake','Viper','Lynx',
  'Phoenix','Falcon','Panther','Tiger','Eagle','Serpent','Bear','Lion','Crow','Stag'
];
const RANDOM_AI_PERSONALITIES = [
  { style:'aggro', label:'Aggro', desc:'presses every early lead and values fast contested-row pressure' },
  { style:'control', label:'Control', desc:'slows the board down and looks for denial lines' },
  { style:'defensive', label:'Defensive', desc:'protects safe rows and avoids risky exchanges' },
  { style:'balanced', label:'Balanced', desc:'keeps zones even and rarely overcommits' },
  { style:'tempo', label:'Tempo', desc:'prefers immediate board swings and clean turn-by-turn pressure' },
  { style:'disruption', label:'Disruption', desc:'hunts opposing resources and awkward board states' },
  { style:'blitz', label:'Blitz', desc:'front-loads power before opponents stabilize' },
  { style:'lockdown', label:'Lockdown', desc:'turns one zone into a problem and keeps it that way' },
  { style:'zone_specialist', label:'Zone Specialist', desc:'reads zone math obsessively and commits where the margin matters' },
  { style:'hoarder', label:'Hoarder', desc:'keeps extra cards in hand until the payoff is clear' },
  { style:'gambler', label:'Gambler', desc:'takes swingy lines and trusts big reversals' },
  { style:'bully', label:'Bully', desc:'attacks weak zones and piles pressure where opponents are thin' },
  { style:'turtle', label:'Turtle', desc:'plays slowly, safely, and asks the opponent to overextend' },
  { style:'combo', label:'Combo', desc:'prioritizes engines, searches, and repeatable effects' },
  { style:'swarm', label:'Swarm', desc:'fills space quickly before refining the board' },
  { style:'sniper', label:'Sniper', desc:'targets one key lane or card instead of spreading attention' },
  { style:'collector', label:'Collector', desc:'values complete setups and repeated copies of important cards' },
  { style:'sacrificial', label:'Sacrificial', desc:'spends small cards freely to build a decisive threat' },
  { style:'opportunist', label:'Opportunist', desc:'changes plans fast when an exposed zone appears' },
  { style:'chaotic', label:'Chaotic', desc:'adds volatility and unexpected priorities to otherwise normal lines' }
];
const MONTHLY_AI_STYLES = RANDOM_AI_PERSONALITIES.map(p => p.style);
let MONTHLY_AI_OPPONENTS = [];
const MONTHLY_AI_GENERATION_VERSION = 6;
const MONTHLY_AI_SKILL_BANDS = [
  {visible:645, trueBase:645, record:.27, matches:[14,24]},
  {visible:730, trueBase:730, record:.32, matches:[16,28]},
  {visible:865, trueBase:865, record:.39, matches:[18,32]},
  {visible:935, trueBase:935, record:.43, matches:[20,36]},
  {visible:1045, trueBase:1045, record:.49, matches:[22,38]},
  {visible:1140, trueBase:1140, record:.54, matches:[24,42]},
  {visible:1265, trueBase:1265, record:.58, matches:[26,46]},
  {visible:1330, trueBase:1330, record:.63, matches:[28,50]},
  {visible:1475, trueBase:1475, record:.69, matches:[32,56]},
  {visible:1710, trueBase:1710, record:.78, matches:[36,64]}
];

function getMonthKey() {
  const d = new Date();
  const cycle = Math.floor(d.getMonth() / MONTHLY_AI_CYCLE_MONTHS) + 1;
  return `${d.getFullYear()}-Q${cycle}`;
}

function cleanupRetiredMonthlyAI(monthKey=getMonthKey()) {
  const currentStorageKey = 'fate_monthly_ai_' + monthKey;
  try {
    for(let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if(k && k.startsWith('fate_monthly_ai_') && k !== currentStorageKey) {
        localStorage.removeItem(k);
      }
    }
  } catch(e){}
  if(typeof LEADERBOARD !== 'undefined' && Array.isArray(LEADERBOARD)) {
    const before = LEADERBOARD.length;
    LEADERBOARD = LEADERBOARD.filter(entry => !(entry && entry.isMonthly && entry.monthKey !== monthKey));
    if(LEADERBOARD.length !== before && typeof saveLeaderboard === 'function') saveLeaderboard();
  }
}

function monthlyBandForSlot(monthKey, index) {
  const bands = MONTHLY_AI_SKILL_BANDS.slice();
  const rngSeed = hashStr(monthKey + ':monthly-band-order');
  for(let i = bands.length - 1; i > 0; i--) {
    const j = hashStr(monthKey + ':monthly-band-swap:' + rngSeed + ':' + i) % (i + 1);
    [bands[i], bands[j]] = [bands[j], bands[i]];
  }
  return bands[Math.max(0, Math.min(bands.length - 1, index))] || MONTHLY_AI_SKILL_BANDS[index % MONTHLY_AI_SKILL_BANDS.length];
}

function monthlySeededRecord(monthKey, index, trueElo, band) {
  const matchRange = band && band.matches || [18, 42];
  const minMatches = Number(matchRange[0]) || 18;
  const maxMatches = Math.max(minMatches, Number(matchRange[1]) || 42);
  const total = minMatches + (hashStr(monthKey + ':record-total:' + index) % (maxMatches - minMatches + 1));
  const skill = Math.max(0, Math.min(1, ((Number(trueElo) || 600) - 540) / 1500));
  const baseline = Number(band && band.record) || (.25 + skill * .56);
  const wobble = ((hashStr(monthKey + ':record-wobble:' + index) % 101) - 50) / 1000;
  const winRate = Math.max(.16, Math.min(.88, baseline + wobble));
  return {
    wins:0,
    losses:0,
    matchesPlayed:0,
    seededMatches:total,
    seededWinRate:Math.round(winRate * 1000) / 1000
  };
}

function generateMonthlyAI() {
  const monthKey = getMonthKey();
  const storageKey = 'fate_monthly_ai_' + monthKey;
  cleanupRetiredMonthlyAI(monthKey);
  const rankNameForElo = elo => {
    try { return typeof getRank === 'function' ? getRank(elo).name : 'Footman'; }
    catch(e){ return 'Footman'; }
  };
  const monthlyVisibleElo = (trueElo, index) => {
    const band = monthlyBandForSlot(monthKey, index);
    const spread = (hashStr(monthKey + 'visible-elo' + index) % 61) - 30;
    return Math.max(600, Math.min(1880, Math.round((Number(band && band.visible) || Number(trueElo) || 600) + spread)));
  };
  
  let stored;
  try { stored = JSON.parse(localStorage.getItem(storageKey)); } catch(e){}
  // Migrate retired lists without resetting the opponent's name, rating or record.
  const pool=getAIDeckPoolForOpponent();
  const monthlyDeck=i=>pool[hashStr(monthKey+'deck'+i)%pool.length].ids;
  // Only use cache if exactly 10 entries with correct monthKey and playable decks.
  const storedUsable = stored && Array.isArray(stored) && stored.length === 10 && stored.every(a =>
    a && a.monthKey === monthKey && a.generationVersion === MONTHLY_AI_GENERATION_VERSION && Array.isArray(a.deck) && a.deck.length >= 40
  );
  if(storedUsable) {
    const refreshed = stored.map((ai, i) => {
      const p = RANDOM_AI_PERSONALITIES[hashStr(monthKey + 'personality' + i) % RANDOM_AI_PERSONALITIES.length];
      const band = monthlyBandForSlot(monthKey, i);
      const override = getAIBalanceOverride(ai);
      const overrideTrueElo = getAIBalanceOverrideNumber(override, 'trueElo');
      const overrideElo = getAIBalanceOverrideNumber(override, 'elo');
      const effectiveTrueElo = overrideTrueElo != null ? overrideTrueElo : ai.trueElo;
      const seededElo = overrideElo != null ? overrideElo : monthlyVisibleElo(effectiveTrueElo, i);
      const currentElo = Math.round(Number(ai.elo) || 600);
      const hasMatchRecord = Number(ai.wins || 0) > 0 || Number(ai.losses || 0) > 0;
      const elo = !hasMatchRecord && currentElo === 600 ? seededElo : currentElo;
      const record = hasMatchRecord ? {wins:Number(ai.wins || 0) || 0, losses:Number(ai.losses || 0) || 0, seededWinRate:ai.seededWinRate} : monthlySeededRecord(monthKey, i, effectiveTrueElo, band);
      return applyAIBalanceOverride({...ai, deck:monthlyDeck(i), ...record, elo, rank:rankNameForElo(elo), style:p.style, personalityLabel:p.label, personalityDesc:p.desc, generationVersion:MONTHLY_AI_GENERATION_VERSION});
    });
    try { localStorage.setItem(storageKey, JSON.stringify(refreshed)); } catch(e){}
    return refreshed;
  }

  // Generate 10 unique AI players for this three-month cycle.
  const seed = hashStr(monthKey + 'monthly');
  const players = [];
  const usedNames = new Set();
  for(let i = 0; i < 10; i++) {
    let name;
    let attempts = 0;
    do {
      const nameSeed = hashStr(monthKey + 'name' + i + attempts);
      const surSeed = hashStr(monthKey + 'sur' + i + attempts);
      const first = MONTHLY_AI_NAMES_POOL[nameSeed % MONTHLY_AI_NAMES_POOL.length];
      const last = MONTHLY_AI_SURNAMES[surSeed % MONTHLY_AI_SURNAMES.length];
      name = `${first} ${last}`;
      attempts++;
    } while(usedNames.has(name) && attempts < 100);
    usedNames.add(name);

    const band = monthlyBandForSlot(monthKey, i);
    const trueSpread = (hashStr(monthKey + 'true' + i) % 121) - 60;
    const trueElo = Math.max(450, Math.min(2050, Math.round((Number(band.trueBase) || 900) + trueSpread)));
    const override = getAIBalanceOverride(name);
    const overrideTrueElo = getAIBalanceOverrideNumber(override, 'trueElo');
    const overrideElo = getAIBalanceOverrideNumber(override, 'elo');
    const effectiveTrueElo = overrideTrueElo != null ? overrideTrueElo : trueElo;
    const visibleElo = overrideElo != null ? overrideElo : monthlyVisibleElo(effectiveTrueElo, i);
    const seededRecord = monthlySeededRecord(monthKey, i, effectiveTrueElo, band);
    const personality = RANDOM_AI_PERSONALITIES[hashStr(monthKey + 'personality' + i) % RANDOM_AI_PERSONALITIES.length];
    const style = personality.style;

    const deck = monthlyDeck(i);

    players.push(applyAIBalanceOverride({
      name,
      elo: visibleElo,
      trueElo: effectiveTrueElo,
      style,
      personalityLabel: personality.label,
      personalityDesc: personality.desc,
      rank: rankNameForElo(visibleElo),
      wins: seededRecord.wins,
      losses: seededRecord.losses,
      matchesPlayed: seededRecord.matchesPlayed || 0,
      seededMatches: seededRecord.seededMatches || 0,
      seededWinRate: seededRecord.seededWinRate,
      deck: deck.length >= 40 ? deck.slice(0, 40) : [],
      isMonthly: true,
      monthKey,
      generationVersion: MONTHLY_AI_GENERATION_VERSION,
      img: 'aiicons/ai' + ((i % 18) + 1) + '.png'
    }));
  }

  try { localStorage.setItem(storageKey, JSON.stringify(players)); } catch(e){}
  return players;
}

function integrateMonthlyAI() {
  const monthly = generateMonthlyAI();
  const monthKey = getMonthKey();
  MONTHLY_AI_OPPONENTS = monthly.map(ai => ({...ai}));
  if(typeof applyStoredAIEloStateToList === 'function') applyStoredAIEloStateToList(MONTHLY_AI_OPPONENTS);
  cleanupRetiredMonthlyAI(monthKey);
}

function getMonthlyAIOpponents() {
  const monthKey = getMonthKey();
  if(!Array.isArray(MONTHLY_AI_OPPONENTS) || MONTHLY_AI_OPPONENTS.length !== 10 || MONTHLY_AI_OPPONENTS.some(ai => ai.monthKey !== monthKey)) {
    try { integrateMonthlyAI(); }
    catch(e) {
      console.warn('Monthly AI generation failed; falling back to built-in AI opponents.', e);
      MONTHLY_AI_OPPONENTS = [];
    }
  }
  return MONTHLY_AI_OPPONENTS;
}

function getRandomMatchAIOpponents() {
  let monthly = [];
  try { monthly = getMonthlyAIOpponents(); }
  catch(e) {
    console.warn('Random AI roster failed to include monthly opponents.', e);
  }
  const byName = new Map();
  [...AI_OPPONENTS, ...monthly].forEach(ai => {
    if(ai && ai.name && !byName.has(ai.name)) byName.set(ai.name, ai);
  });
  return [...byName.values()];
}

// Run simulation on load
if(typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    try { integrateMonthlyAI(); }
    catch(e) {
      console.warn('Monthly AI startup generation failed; continuing with built-in AI opponents.', e);
      MONTHLY_AI_OPPONENTS = [];
    }
    if(!window.__fateLocalAISimulationLoopStarted){
      window.__fateLocalAISimulationLoopStarted = true;
      setTimeout(() => { try { runAISimulation(); } catch(e) { console.warn('Local AI simulation failed', e); } }, 2200);
      setInterval(() => { try { runAISimulation(); } catch(e) { console.warn('Local AI simulation failed', e); } }, LOCAL_AI_SIMULATION_CADENCE_MS);
    }
  });
}

function buildDefaultDecks() {
  // Default decks if none set — fallback builds a balanced mix
  function buildDeck(affPref) {
    const deck = [];
    const activeCards = CARDS.filter(c=>!c.deckToken).filter(c=>typeof isRetiredCardForBuilder === 'function'
      ? !isRetiredCardForBuilder(c)
      : !c.retired);
    const sup = activeCards.filter(c=>c.type==='Supporter');
    const chr = activeCards.filter(c=>c.type!=='Supporter');
    for(const c of sup){
      const lim=c.rarity==='star'?1:3;
      for(let i=0;i<lim && deck.length<28;i++) deck.push(c.id);
    }
    for(const c of chr){
      const lim=c.rarity==='star'?1:3;
      for(let i=0;i<lim && deck.length<40;i++) deck.push(c.id);
      if(deck.length>=40) break;
    }
    return deck.slice(0,40);
  }
  G.p1Deck = buildDeck('third_great_war');
  G.p2Deck = buildDeck('eventide');
}

function initGameState() {
  if(typeof window.invalidateFateRenderCaches === 'function') window.invalidateFateRenderCaches();
  resetMatchTransientState();
  G._landscapeReturnId = null; G._temporaryLandscape = null; G._landscapeHistory = {};

  // Build decks as instances (each card gets a unique iid)
  function makeDeck(ids, owner) {
    return shuffle(ids.filter(id=>!(typeof isRetiredCardForBuilder === 'function' && isRetiredCardForBuilder(id))).map(id=>{
      const cd = CARDS.find(c=>c.id===id);
      if(!cd) return null;
      return createCardInstance(cd, owner);
    }).filter(Boolean));
  }
  G.players[0].deck = makeDeck(G.p1Deck, 0);
  G.players[1].deck = makeDeck(G.p2Deck, 1);
  G.players.forEach(player=>{ player.originalDeckIds = player.deck.map(card=>card.id); });
  G.players[0].hand = [];
  G.players[1].hand = [];
  G.players[0].discard = [];
  G.players[1].discard = [];

  // Avalanche Escape (98): remove copies before the normal six-card draw,
  // then add them as additional opening cards.
  const avalancheEscapeCards = [0, 1].map(function(player){
    const extras = G.players[player].deck.filter(function(card){ return card && ['98','84'].includes(String(card.id)); });
    G.players[player].deck = G.players[player].deck.filter(function(card){ return !card || !['98','84'].includes(String(card.id)); });
    return extras;
  });

  // Draw starting hands (6 each)
  G._villagerSearchQueue = [];
  G._villagerSearchRunning = false;
  G._villagerSearchReady = false;
  G._villagerSearchPromise = null;
  G._pendingSelvaSupportBoost = [0, 0];
  G._selvaSupportBoosts = [null, null];
  for(let player=0;player<2;player++){
    G.players[player].flowerPickingEligible=!(player===0?G.p1Deck:G.p2Deck).some(c=>['27','32','42','80','86','108'].includes(String(c?.id || c)));
    for(let i=0;i<(player===0?(G._expedition?.assets.handPlus||0):0)+(player===0&&G._expedition?.buffs.includes("hand")?9:6);i++)drawCard(player,1,{skipOptionalImprovisors:true,openingHand:true});
  }
  avalancheEscapeCards.forEach(function(cards, player){
    cards.forEach(function(card){ addCardToHand(player, card, {openingHand:true, announce:false}); });
  });
}

function shuffle(arr) {
  // Online Free Play bootstrap: when an online room has provided a seeded RNG,
  // use it so both browsers build identical shuffled decks/hands. Do not write
  // from render loops and do not sync full G snapshots.
  const rng = (typeof G !== 'undefined' && G && typeof G._onlineRng === 'function') ? G._onlineRng : Math.random;
  for(let i=arr.length-1;i>0;i--){
    const j=Math.floor(rng()*(i+1));
    [arr[i],arr[j]]=[arr[j],arr[i]];
  }
  return arr;
}

function resolveFortCalvinDrawInterception(player, card, options) {
  if(!card || !options || !options.drawPhase || !Array.isArray(G._fortCalvinActive) || !G._fortCalvinActive.length){
    return {revealed:false, redirected:false};
  }
  G._fortCalvinActive = G._fortCalvinActive.filter(function(watcher){
    return !(watcher && watcher.sourceIid && typeof window.isStoredEffectSourceSuppressed === 'function' && window.isStoredEffectSourceSuppressed(watcher.sourceIid));
  });
  const watcher = G._fortCalvinActive.find(function(entry){
    return entry && Number(entry.remaining) > 0 && Number(entry.owner) !== Number(player) && (!G._fourPlayer || entry.targetSeatId===(player===1?3:window.getFourPlayerActingSeat()));
  });
  if(!watcher) return {revealed:false, redirected:false};

  watcher.remaining--;
  watcher.lastRevealedName = card.name || 'Unknown card';
  watcher.lastRevealedId = card.id || null;
  watcher.lastRevealedIid = card.iid || null;
  const revealedCharacter = typeof isCardCharacterForRules === 'function'
    ? isCardCharacterForRules(card, player)
    : card.type !== 'Supporter';
  watcher.lastRevealedWasCharacter = !!revealedCharacter;
  let redirected = false;
  if(revealedCharacter && !watcher.characterSent){
    watcher.characterSent = true;
    watcher.sentCharacterName = card.name || 'Unknown Character';
    watcher.sentCharacterId = card.id || null;
    watcher.sentCharacterIid = card.iid || null;
    delete card._igb19HandTurnsRemaining;
    delete card._igb19HandOwner;
    delete card._igb19LastCountedHandTurn;
    G.players[player].deck.push(card);
    redirected = true;
  }
  if(!G._revealedCards) G._revealedCards = {};
  G._revealedCards[card.iid] = true;
  toast('Fort Calvin revealed: ' + card.name + '!');
  log(player===0?'p1':'p2', 'Fort Calvin Watcher revealed: ' + card.name);
  if(redirected){
    toast(card.name + ' sent to bottom of deck by Fort Calvin Watcher!');
    log(player===0?'p1':'p2', card.name + ' redirected to deck bottom');
  }else if(revealedCharacter){
    log(player===0?'p1':'p2', card.name + ' was revealed; Fort Calvin Watcher already redirected a Character');
  }
  if(watcher.sourceIid && typeof forEachBoardCard === 'function'){
    forEachBoardCard(function(source){
      if(!source || String(source.iid || '') !== String(watcher.sourceIid)) return;
      source._fortCalvinLastRevealedName = watcher.lastRevealedName || null;
      source._fortCalvinLastRevealedWasCharacter = !!watcher.lastRevealedWasCharacter;
      source._fortCalvinSentCharacterName = watcher.sentCharacterName || null;
      source._fortCalvinCharacterLimitReached = !!watcher.characterSent;
      source._fortCalvinRemaining = Math.max(0, Number(watcher.remaining) || 0);
    });
  }
  G._fortCalvinActive = G._fortCalvinActive.filter(function(entry){ return entry && Number(entry.remaining) > 0; });
  return {revealed:true, redirected};
}

async function drawCard(player, count=1, options = {}) {
  const myP = getPerspectivePlayerIndex();
  const sequentialHandReveal = !options.suppressPresentation && !!options.sequentialHandReveal
    && Number(player) === Number(myP)
    && !!document.getElementById('s-game')?.classList.contains('active');
  const revealDrawnCard = async function(card){
    if(!card || !card._drawPresentationPending) return;
    const presenter = window.FateActionPresentation;
    if(presenter && typeof presenter.waitForIdle === 'function') {
      await presenter.waitForIdle({minQuietMs:70, timeoutMs:3600});
    } else {
      await new Promise(function(resolve){ setTimeout(resolve, 720); });
    }
    delete card._drawPresentationPending;
    if(typeof renderGameImmediate === 'function') renderGameImmediate({hand:true, oppHand:true, piles:true, topbar:true});
    else if(typeof renderGame === 'function') renderGame({hand:true, oppHand:true, piles:true, topbar:true});
    await new Promise(function(resolve){ requestAnimationFrame(function(){ resolve(); }); });
  };
  let outsideDrawLandscapeCard = null;
  const effectPresentationGapMs = options.afterSetOrCinematic ? 1000 : 0;
  const presentationWaitStartedAt = Date.now();
  if(count > 0 && !options.skipPresentationWait && document.getElementById('s-game')?.classList.contains('active')) {
    const presenter = window.FateActionPresentation;
    if(presenter && typeof presenter.waitForIdle === 'function') {
      await presenter.waitForIdle({
        minQuietMs:effectPresentationGapMs || 90,
        timeoutMs:effectPresentationGapMs ? 8600 : 7600
      });
    }
  }
  if(effectPresentationGapMs > 0) {
    const remainingGapMs = effectPresentationGapMs - (Date.now() - presentationWaitStartedAt);
    if(remainingGapMs > 0) {
      await new Promise(function(resolve){ setTimeout(resolve, remainingGapMs); });
    }
  }
  if(count > 0 && options.activatedDrawEffect && !options.deferJoiePassive && typeof triggerJoieDrawEffectPassive === 'function') {
    triggerJoieDrawEffectPassive(player, {
      sourceCard:options.effectSource || null,
      sourceId:String(options.effectSourceId || options.effectSource?.id || '')
    });
  }
  if(!options.drawPhase && !options.suppressDrawSfx && count > 0) playSfx('draw');
  for(let i=0;i<count;i++){
    if(G.players[player].deck.length===0){
      log('sys','P'+(player+1)+' deck is empty!');
      return;
    }
    const card = G.players[player].deck.shift();
    const fortCalvinResult = resolveFortCalvinDrawInterception(player, card, options);
    if(!fortCalvinResult.redirected && String(card && card.id || '') === 'bh03') {
      card.owner = player;
      if(sequentialHandReveal) card._drawPresentationPending = true;
      card._bh03TransferPending = true;
      card.noConsolidate = true;
      addCardToHand(player, card, {
        openingHand:!!options.openingHand,
        arrivalKind:'ali-pending-transfer',
        announce:false,
        skipHandLimit:true,
        deferAliTransfer:false
      });
      if(!options.suppressPresentation && document.getElementById('s-game')?.classList.contains('active')) {
        let v2DrawQueued = false;
        if(player === myP && window.FateV2CardMotionFx && typeof window.FateV2CardMotionFx.drawFromPile === 'function') {
          v2DrawQueued = window.FateV2CardMotionFx.drawFromPile(count > 1 ? 0 : i, player, {
            card,
            faceDown:false,
            drawIndex:i,
            drawCount:count,
            suppressMotionAudio:!!options.drawPhase || !!options.suppressDrawSfx
          });
        }
        if(!v2DrawQueued && player === myP) animateDrawCard(i);
        if(typeof renderGameImmediate === 'function') renderGameImmediate({hand:true, oppHand:true, piles:true, topbar:true});
        else if(typeof renderGame === 'function') renderGame({hand:true, oppHand:true, piles:true, topbar:true});
      }
      await revealDrawnCard(card);
      continue;
    }
    if(!fortCalvinResult.redirected && sequentialHandReveal) card._drawPresentationPending = true;
    // A multi-card draw must finish before hand-limit enforcement begins.
    // Enforcing here opened the picker on the first excess card, so a player
    // who ultimately needed to discard several cards was forced through a
    // sequence of one-card panels. drawCards() enforces once after the loop.
    if(!fortCalvinResult.redirected && !addCardToHand(player, card, {
      openingHand: !!options.openingHand,
      arrivalKind:'draw',
      skipHandLimit:true
    })) {
      delete card._drawPresentationPending;
      continue;
    }
    if(typeof window.recordLegacyMoralePressureDraw === 'function') {
      window.recordLegacyMoralePressureDraw(card, player, options);
    }
    // Christopher Erbs (40): per-player next drawn card gains 7 Fate.
    const erbsActiveForPlayer = Array.isArray(G.erbsActive) ? !!G.erbsActive[player] : !!G.erbsActive;
    if(erbsActiveForPlayer && card.id!=='70'){
      const erbsCanAffect = !(typeof isCardEffectImmutable === 'function' && isCardEffectImmutable(card));
      if(erbsCanAffect) {
        const beforeErbsFate = Math.max(0, Number(card.currentFate ?? card.fate) || 0);
        modifyFate(card, 7, 'permanent', player);
        if(typeof recordHandCardEffectModifier === 'function') {
          recordHandCardEffectModifier(card, {
            key:'christopher-erbs',
            name:'Card Empowered',
            text:'Hard Times, Strong Men: this card gained +7 Fate.',
            fateDelta:7
          });
        }
        if(typeof shouldShowPlayerEffectFeedback !== 'function' || shouldShowPlayerEffectFeedback(player)) toast(`${card.name} gained 7 Fate from Hard Times, Strong Men!`);
        log(player===0?'p1':'p2', `Erbs bonus: ${card.name} +7 Fate`);
      }
      if(Array.isArray(G.erbsActive)) G.erbsActive[player] = false;
      else G.erbsActive = false;
    }
    // Animate only local draws; opponent draws update hand state without a face-down flight.
    if(!options.suppressPresentation && document.getElementById('s-game')?.classList.contains('active')){
      let v2DrawQueued = false;
      if(player === myP && window.FateV2CardMotionFx && typeof window.FateV2CardMotionFx.drawFromPile === 'function'){
        v2DrawQueued = window.FateV2CardMotionFx.drawFromPile(count > 1 ? 0 : i, player, {
          card,
          faceDown:false,
          drawIndex:i,
          drawCount:count,
          suppressMotionAudio:!!options.drawPhase || !!options.suppressDrawSfx
        });
      }
      if(!v2DrawQueued && player===myP) animateDrawCard(i);
    }
    await revealDrawnCard(card);
    if(!fortCalvinResult.redirected && !options.drawPhase && !options.openingHand && !outsideDrawLandscapeCard){
      outsideDrawLandscapeCard = card;
    }
  }
  if(outsideDrawLandscapeCard && typeof queueLandscapeOutsideDrawBonus === 'function'){
    const effectSourceKey = String(options.effectActivationId || options.effectSource?.iid || options.effectSourceId || 'draw-effect');
    const landscapeEffectKey = [String(G?.turn || 0), String(player), effectSourceKey].join(':');
    queueLandscapeOutsideDrawBonus(player, outsideDrawLandscapeCard, landscapeEffectKey);
  }
  if(!options.openingHand && typeof enforceHandLimit === 'function'){
    const drawGame = G;
    const fourPlayerSeat = G._fourPlayer && player === 0 ? window.getFourPlayerActingSeat?.() : null;
    setTimeout(function(){
      if(typeof G !== 'undefined' && G === drawGame && G.players && G.players[player]) enforceHandLimit(player,{fourPlayerSeat});
    }, options.drawPhase ? 180 : 0);
  }
}

function transferAliIndomitableToOpponentHand(sourcePlayer, card, options = {}) {
  if(!card || String(card.id || '') !== 'bh03' || !G.players || !G.players[sourcePlayer]) return false;
  const timerKey = String(card.iid || '');
  if(timerKey && aliIndomitableTransferTimers.has(timerKey)) {
    clearTimeout(aliIndomitableTransferTimers.get(timerKey));
    aliIndomitableTransferTimers.delete(timerKey);
  }
  const sourceHand = G.players[sourcePlayer].hand;
  if(Array.isArray(sourceHand)) {
    const sourceIndex = sourceHand.findIndex(function(entry){
      return entry && String(entry.iid || '') === String(card.iid || '');
    });
    if(sourceIndex >= 0) sourceHand.splice(sourceIndex, 1);
  }
  const recipient = 1 - sourcePlayer;
  delete card._bh03TransferPending;
  delete card._bh03VisibleAt;
  delete card.noConsolidate;
  delete card._igb19HandTurnsRemaining;
  delete card._igb19HandOwner;
  delete card._igb19LastCountedHandTurn;
  card.owner = recipient;
  card._bh03OpponentHand = true;
  card._bh03TransferredFrom = sourcePlayer;
  card._bh03HandLimitRecipient = recipient;
  card.immuneFlag = true;
  card.cantBeReduced = true;
  const added = G._fourPlayer ? window.distributeFourPlayerHandCard(sourcePlayer,card,'ali-transfer') : addCardToHand(recipient, card, {
    openingHand:!!options.openingHand,
    arrivalKind:'ali-transfer',
    announce:false
  });
  if(document.getElementById('s-game')?.classList.contains('active')) {
    if(window.FateV2CardMotionFx && typeof window.FateV2CardMotionFx.transferHandCard === 'function') {
      window.FateV2CardMotionFx.transferHandCard(card, sourcePlayer, recipient, {
        duration:240,
        easing:'out-cubic',
        path:'withdraw',
        arc:.10,
        lift:.16,
        sideArc:.10,
        rotate:-3.5,
        bank:-2.5,
        textureScale:1.04,
        preserveSourceSize:true,
        faceDown:false,
        noShadow:false,
        suppressMotionAudio:true,
        priority:'high'
      });
    }
    if(typeof renderGameImmediate === 'function') renderGameImmediate({hand:true, oppHand:true, piles:true, topbar:true});
    else if(typeof renderGame === 'function') renderGame({hand:true, oppHand:true, piles:true, topbar:true});
  }
  if(typeof window.playFateSfxOnce === 'function') {
    window.playFateSfxOnce('aliTransfer', 'ali-transfer:' + String(card.iid || ''), 900);
  } else if(typeof playSfx === 'function') {
    playSfx('aliTransfer');
  }
  if(typeof showAliIndomitableTransferBanner === 'function') showAliIndomitableTransferBanner(sourcePlayer, recipient);
  else toast('Ali, The Indomitable was sent to the opponent\'s hand.');
  log(sourcePlayer===0?'p1':'p2', 'Ali, The Indomitable transferred to the opposing hand after being added to a hand');
  return added;
}

const aliIndomitableTransferTimers = new Map();

function showAliIndomitableTransferBanner(sourcePlayer, recipient) {
  let banner = document.getElementById('ali-indomitable-transfer-banner');
  clearTimeout(window.__aliIndomitableBannerTimer);
  clearTimeout(window.__aliIndomitableBannerRemoveTimer);
  if(!banner) {
    banner = document.createElement('div');
    banner.id = 'ali-indomitable-transfer-banner';
    banner.className = 'ali-indomitable-transfer-banner';
    document.body.appendChild(banner);
  }
  const viewer = typeof getPerspectivePlayerIndex === 'function' ? getPerspectivePlayerIndex() : G.currentPlayer;
  let destination = "OPPONENT'S HAND";
  if(Number(viewer) === Number(recipient)) destination = 'YOUR HAND';
  else if(Number(viewer) !== Number(sourcePlayer) && G.players && G.players[recipient]) destination = String(G.players[recipient].name || 'OPPONENT') + "'S HAND";
  const safeDestination = typeof escapeHtml === 'function' ? escapeHtml(destination) : destination;
  banner.innerHTML = '<span>HE, WHO IS UNYIELDING</span><strong>ALI SENT TO ' + safeDestination + '</strong>';
  banner.classList.remove('on');
  void banner.offsetWidth;
  banner.classList.add('on');
  window.__aliIndomitableBannerTimer = setTimeout(function(){
    banner.classList.remove('on');
    window.__aliIndomitableBannerRemoveTimer = setTimeout(function(){
      if(banner && banner.parentNode && !banner.classList.contains('on')) banner.remove();
    }, 260);
  }, 3200);
}
window.showAliIndomitableTransferBanner = showAliIndomitableTransferBanner;

function showAliIndomitableTransferPendingBanner() {
  let banner = document.getElementById('ali-indomitable-transfer-banner');
  clearTimeout(window.__aliIndomitableBannerTimer);
  clearTimeout(window.__aliIndomitableBannerRemoveTimer);
  if(!banner) {
    banner = document.createElement('div');
    banner.id = 'ali-indomitable-transfer-banner';
    banner.className = 'ali-indomitable-transfer-banner';
    document.body.appendChild(banner);
  }
  banner.innerHTML = '<span>HE, WHO IS UNYIELDING</span><strong>ALI IS TRANSFERRING TO THE OPPONENT — WAIT ABOUT 5 SECONDS</strong>';
  banner.classList.remove('on');
  void banner.offsetWidth;
  banner.classList.add('on');
  window.__aliIndomitableBannerTimer = setTimeout(function(){
    banner.classList.remove('on');
    window.__aliIndomitableBannerRemoveTimer = setTimeout(function(){
      if(banner && banner.parentNode && !banner.classList.contains('on')) banner.remove();
    }, 260);
  }, 3200);
}
window.showAliIndomitableTransferPendingBanner = showAliIndomitableTransferPendingBanner;

function scheduleAliIndomitableHandTransfer(sourcePlayer, card, options = {}) {
  if(!card || String(card.id || '') !== 'bh03' || !G.players || !G.players[sourcePlayer]) return false;
  card.owner = sourcePlayer;
  card._bh03TransferPending = true;
  card._bh03HandLimitRecipient = 1 - sourcePlayer;
  if(card._bh03HandLimitPendingUntilTurnStart !== false) card._bh03HandLimitPendingUntilTurnStart = true;
  card.noConsolidate = true;
  const timerKey = String(card.iid || 'bh03-' + sourcePlayer + '-' + Date.now());
  if(aliIndomitableTransferTimers.has(timerKey)) clearTimeout(aliIndomitableTransferTimers.get(timerKey));
  const beginVisibleCountdown = function(){
    const sourceHand = G.players && G.players[sourcePlayer] && G.players[sourcePlayer].hand;
    if(!Array.isArray(sourceHand)) {
      aliIndomitableTransferTimers.delete(timerKey);
      return;
    }
    const liveCard = sourceHand.find(function(entry){
      return entry && String(entry.iid || '') === String(card.iid || '');
    });
    if(!liveCard) {
      aliIndomitableTransferTimers.delete(timerKey);
      return;
    }
    if(G._onlineRoomCode) {
      const localPlayer = Number.isInteger(Number(G._onlinePlayerIndex)) ? Number(G._onlinePlayerIndex) : null;
      if(localPlayer === null || G._onlineAliTransfersReady !== true) {
        const readinessTimer = setTimeout(beginVisibleCountdown, 120);
        aliIndomitableTransferTimers.set(timerKey, readinessTimer);
        return;
      }
      if(localPlayer !== Number(sourcePlayer)) {
        aliIndomitableTransferTimers.delete(timerKey);
        return;
      }
    }
    const gameActive = !!document.getElementById('s-game')?.classList.contains('active');
    if(!gameActive) {
      const waitTimer = setTimeout(beginVisibleCountdown, 100);
      aliIndomitableTransferTimers.set(timerKey, waitTimer);
      return;
    }
    if(typeof renderGameImmediate === 'function') renderGameImmediate({hand:true, oppHand:true, piles:true, topbar:true});
    else if(typeof renderGame === 'function') renderGame({hand:true, oppHand:true, piles:true, topbar:true});
    liveCard._bh03VisibleAt = Date.now();
    const transferTimer = setTimeout(function(){
      aliIndomitableTransferTimers.delete(timerKey);
      const currentHand = G.players && G.players[sourcePlayer] && G.players[sourcePlayer].hand;
      if(!Array.isArray(currentHand)) return;
      const currentCard = currentHand.find(function(entry){
        return entry && String(entry.iid || '') === String(liveCard.iid || '');
      });
      if(currentCard) transferAliIndomitableToOpponentHand(sourcePlayer, currentCard, options);
    }, 5000);
    aliIndomitableTransferTimers.set(timerKey, transferTimer);
  };
  const startTimer = setTimeout(beginVisibleCountdown, 0);
  aliIndomitableTransferTimers.set(timerKey, startTimer);
  return true;
}

function queueVillagerSearch(player,source){
  (G._villagerSearchQueue ||= []).push({player,source});
  return drainVillagerSearches();
}

function drainVillagerSearches(){
  // Opening hands are assembled before the coin flip and, for rules-AI
  // games, before authority takes ownership. Never open a legacy picker then.
  if(!G._villagerSearchReady || G._rulesAiMatch || G._onlineRoomCode)return Promise.resolve();
  if(G._villagerSearchRunning)return G._villagerSearchPromise;
  const match=G;
  let finish;
  G._villagerSearchPromise=new Promise(resolve=>{finish=resolve;});
  G._villagerSearchRunning=true;
  const drain=()=>{
    if(G!==match || !G._villagerSearchReady){finish();return;}
    const readyIndex=G._villagerSearchQueue.length ? 0 : -1;
    if(readyIndex<0){
      G._villagerSearchRunning=false;finish();
      if(G._villagerSearchQueue.length)setTimeout(()=>{if(G===match)drainVillagerSearches();},250);
      return;
    }
    // Yield to every already-active picker/reaction and its effect resolution.
    const busy=G.phase!=='main' || G.pendingInteraction || G._consolidating
      || G._reactionPending || G._effectActivationCinematicActive
      || G._onlineSetResolutionInFlight
      || G._deferredCardPickers || G._onlineResolvingPickerAction
      || G._whenSetEffectsResolving
      || G._landscapeFateThresholdResolvingDiscard
      || (typeof window !== 'undefined' && window.FateActionPresentation?.isActive?.())
      || document.querySelector?.('.fate-v2-motion-card,.draw-fly-card')
      || (typeof getInteractionAnimationDelayMs === 'function' && getInteractionAnimationDelayMs() > 0)
      || (G.board || []).some(zone=>zone.some(row=>row.some(card=>card && (
        card._effectActivationInFlight || card._pendingWhenSetActivationInFlight
        || card._onlineSetResolutionInFlight))))
      || document.getElementById('modal')?.classList.contains('on')
      || Date.now()<Number(G._turnInputLockUntil || 0);
    if(busy){setTimeout(drain,100);return;}
    const item=G._villagerSearchQueue.splice(readyIndex,1)[0];
    const matches=G.players[item.player].deck.filter(c=>c.id!=='91' && /landscape/i.test(String(c.effect || CARDS.find(d=>d.id===c.id)?.effect || '')));
    const commit=picked=>{
      const target=picked?.[0];
      if(target){
        G.players[item.player].deck=G.players[item.player].deck.filter(c=>c.iid!==target.iid);
        addCardToHand(item.player,target,{arrivalKind:'search'});
        if(!(typeof isCardEffectImmutable==='function' && isCardEffectImmutable(target))){
          const beforeCost=Math.max(0,Number(target.cost || 0));
          target.cost=Math.max(0,beforeCost-2);
          target._villagerCostReduction=(Number(target._villagerCostReduction)||0)+beforeCost-target.cost;
          target._villagerSearchApplied=true;
        }
        if(typeof renderHand==='function')renderHand();
      }
      Promise.resolve(target && typeof resolveBoleslawAfterSearchSelection==='function'?resolveBoleslawAfterSearchSelection(item.player,[target],{sourceCardId:'91'}):null).then(()=>setTimeout(drain,100));
    };
    if(!matches.length){
      if(typeof toast==='function') toast('A Snowy Village: no eligible landscape card to search.');
      setTimeout(drain,100);return;
    }
    if(G.aiEnabled && item.player===G.aiPlayer){commit([matches.find(c=>c.id==='82') || matches[0]]);return;}
    pickCardsVisual(matches,{title:'A Snowy Village',subtitle:'Search a landscape-effect card; reduce its cost by 2.',maxCount:1,immediate:true,viewerPlayerIndex:item.player,opponentSearch:true,searchingPlayer:item.player,searchSourceCardId:'91'},commit);
  };
  setTimeout(drain,100);
  return G._villagerSearchPromise;
}

// Track explicitly queued arrivals without storing presentation flags on cards.
const queuedSearchHandMotions = new WeakSet();

function addCardToHand(player, card, options = {}) {
  if(!card) return false;
  const announce = options.announce !== false;
  const targetPlayer = typeof options.forceHandOwner === 'number' ? options.forceHandOwner : player;
  const arrivalKind = String(options.arrivalKind || card._fateHandArrivalKind || '');
  const shouldRevealAliBeforeTransfer = String(card.id || '') === 'bh03' && arrivalKind !== 'ali-transfer';
  if(shouldRevealAliBeforeTransfer) {
    card.owner = targetPlayer;
    card._bh03TransferPending = true;
    card.noConsolidate = true;
  }
  if(typeof resetCaliforniqueHandTenure === 'function') resetCaliforniqueHandTenure(card, targetPlayer);
  if(options.animate !== false){
    if(!G._forceHandEnterIids) G._forceHandEnterIids = new Set();
    G._forceHandEnterIids.add(card.iid);
  }

  // Wine Country Guerilla (70) infiltrates after being discarded by any method.

  const isCharacterCard = typeof isCardCharacterForRules === 'function'
    ? isCardCharacterForRules(card, targetPlayer)
    : card.type !== 'Supporter' && String(card.type || '') !== 'Counter';
  const westCaribOwner = typeof G._westCaribNext === 'object' ? G._westCaribNext.owner : (G._westCaribNext ? player : null);
  if(G._westCaribNext && typeof G._westCaribNext === 'object' && G._westCaribNext.sourceIid && typeof window.isStoredEffectSourceSuppressed === 'function' && window.isStoredEffectSourceSuppressed(G._westCaribNext.sourceIid)) {
    G._westCaribNext = false;
  }
  if(G._westCaribNext && westCaribOwner === targetPlayer && card.id!=='70' && isCharacterCard){
    card._wciBonus = true;
    card._handCostDelta = (Number(card._handCostDelta) || 0) - 1;
    if(typeof recordHandCardEffectModifier === 'function') {
      recordHandCardEffectModifier(card, {
        key:'west-caribbea-infantry',
        name:'West Caribbea Infantry',
        text:'The Company\'s Finest: -1 Reinforcement cost, +2 Fate when set.',
        fateDelta:2,
        costDelta:-1
      });
    }
    G._westCaribNext = false;
    if(announce){
      toast(card.name+' gained West Caribbea Infantry\'s bonus!');
    }
    if(typeof refreshStatusEffectsNow === 'function') refreshStatusEffectsNow();
  }

  const searchSource = options.searchSource || (G.players[player]?.discard?.some(entry => entry === card || entry?.iid === card.iid) ? 'discard' : 'deck');
  const searchArrival = arrivalKind === 'search' || arrivalKind === 'discard_recovery'
    || (!arrivalKind && G.players[player]?.deck?.some(entry => entry === card || entry?.iid === card.iid));
  if(searchArrival && !options.openingHand && options.animate !== false && !queuedSearchHandMotions.has(card)
    && typeof queueSearchToHandMotion === 'function'){
    queueSearchToHandMotion(targetPlayer, card, searchSource, G.players[targetPlayer].hand.length, options.searchSequenceIndex, options.searchSequenceCount);
  }
  queuedSearchHandMotions.delete(card);
  G.players[targetPlayer].hand.push(card);
  if(shouldRevealAliBeforeTransfer && options.deferAliTransfer !== true) {
    scheduleAliIndomitableHandTransfer(targetPlayer, card, options);
  }
  const inferredArrivalKind = String(options.arrivalKind || card._fateHandArrivalKind || (
    G.players[player] && Array.isArray(G.players[player].deck) && G.players[player].deck.some(function(entry){ return entry && String(entry.iid || '') === String(card.iid || ''); })
      ? 'search'
      : ''
  ));
  delete card._fateHandArrivalKind;
  if(inferredArrivalKind === 'search'){
    window.FateAnnePlanning?.notify(inferredArrivalKind.toUpperCase(),targetPlayer);
  }
  if(String(card.id)==='107') delete card._anneDeclarations;
  if(String(card.id || '') === 'bh05' && card._bh05GeneratedCopy !== true && (inferredArrivalKind === 'draw' || inferredArrivalKind === 'search')) {
    const definition = typeof CARDS !== 'undefined' && Array.isArray(CARDS)
      ? CARDS.find(function(entry){ return entry && String(entry.id || '') === 'bh05'; })
      : null;
    if(definition) {
      const secondCopy = createCardInstance(definition, targetPlayer);
      secondCopy._bh05GeneratedCopy = true;
      secondCopy._bh05GeneratedFromIid = card.iid;
      G.players[targetPlayer].hand.push(secondCopy);
      const presentTaylorArrival = typeof isPerspectivePlayer !== 'function' || isPerspectivePlayer(targetPlayer);
      if(presentTaylorArrival && typeof window.playFateSfxOnce === 'function') {
        window.playFateSfxOnce('taylorSelfCopy', 'taylor-self-copy:' + String(card.iid || secondCopy.iid || ''), 700);
      } else if(presentTaylorArrival && typeof playSfx === 'function') {
        playSfx('taylorSelfCopy');
      }
      if(!G._forceHandEnterIids) G._forceHandEnterIids = new Set();
      G._forceHandEnterIids.add(secondCopy.iid);
      if(presentTaylorArrival) toast('The Art of Mimicry created a second Taylor in your hand.');
    }
  }
  if(!options.skipArrivalEffects && card.id === '91' && !G._onlineRoomCode) queueVillagerSearch(targetPlayer,card);
  if(!options.skipArrivalEffects && card.id === '74' && typeof triggerSelvaIslandsPirateHandArrival === 'function'){
    triggerSelvaIslandsPirateHandArrival(targetPlayer, card, { openingHand: !!options.openingHand });
  }
  if(!options.skipHandLimit && !shouldRevealAliBeforeTransfer && typeof enforceHandLimit === 'function') enforceHandLimit(targetPlayer);
  if(options.animate !== false){
    if(!G._forceHandEnterIids) G._forceHandEnterIids = new Set();
    G._forceHandEnterIids.add(card.iid);
  }
  if(typeof renderHand === 'function' && document.getElementById('s-game')?.classList.contains('active')){
    requestAnimationFrame(()=>{
      renderHand();
      if(typeof updateTopBar === 'function') updateTopBar();
    });
  }
  return true;
}

function triggerSelvaIslandsPirateHandArrival(player, card, options = {}) {
  if(!card || card.id !== '74' || !G || !G.players) return false;
  if(options.openingHand || player !== G.currentPlayer || G.phase !== 'main'){
    if(card._selvaOpeningQueued) return false;
    card._selvaOpeningQueued = true;
    if(!Array.isArray(G._pendingSelvaSupportBoost)) G._pendingSelvaSupportBoost = [0, 0];
    G._pendingSelvaSupportBoost[player] = (Number(G._pendingSelvaSupportBoost[player]) || 0) + 1;
    return true;
  }
  if(card._selvaArrivalTurn === G.turn) return false;
  if(typeof isSupporterEffectSuppressed === 'function' && isSupporterEffectSuppressed(card)) return false;
  card._selvaArrivalTurn = G.turn;
  G.extraSupportsThisTurn = (Number(G.extraSupportsThisTurn) || 0) + 1;
  noteSelvaSupportBoost(player, 1, card);
  toast('Selva Islands Pirate: +1 Supporter placement this turn.');
  log(player===0?'p1':'p2', 'Selva Islands Pirate granted +1 Supporter placement this turn');
  if(typeof playSfx === 'function') playSfx('effect');
  if(typeof updateTopBar === 'function') updateTopBar();
  return true;
}

function applyPendingSelvaSupportBoost(player) {
  if(!Array.isArray(G._pendingSelvaSupportBoost)) return false;
  const count = Number(G._pendingSelvaSupportBoost[player]) || 0;
  if(count <= 0) return false;
  G._pendingSelvaSupportBoost[player] = 0;
  G.extraSupportsThisTurn = (Number(G.extraSupportsThisTurn) || 0) + count;
  noteSelvaSupportBoost(player, count, null);
  toast('Selva Islands Pirate: +' + count + ' Supporter placement' + (count===1?'':'s') + ' this turn.');
  log(player===0?'p1':'p2', 'Opening Selva Islands Pirate granted +' + count + ' Supporter placement' + (count===1?'':'s') + ' this turn');
  if(typeof playSfx === 'function') playSfx('effect');
  if(typeof updateTopBar === 'function') updateTopBar();
  return true;
}

function noteSelvaSupportBoost(player, count, card) {
  if(!G || (player !== 0 && player !== 1)) return false;
  const added = Math.max(0, Number(count) || 0);
  if(added <= 0) return false;
  if(!Array.isArray(G._selvaSupportBoosts)) G._selvaSupportBoosts = [null, null];
  const prev = G._selvaSupportBoosts[player];
  const prevExtra = prev && prev.turn === G.turn ? Math.max(0, Number(prev.extraSupports) || 0) : 0;
  G._selvaSupportBoosts[player] = {
    owner: player,
    turn: G.turn,
    extraSupports: prevExtra + added,
    sourceIid: card && card.iid || null,
    sourceName: card && card.name || 'Selva Islands Pirate'
  };
  if(typeof refreshStatusEffectsNow === 'function') refreshStatusEffectsNow();
  else if(typeof renderTopbarEffects === 'function') renderTopbarEffects();
  return true;
}

if(typeof window !== 'undefined') window.noteSelvaSupportBoost = noteSelvaSupportBoost;

function rendererV2OwnsMatchScene() {
  return !!(window.FateMatchRendererAdapter
    && typeof window.FateMatchRendererAdapter.ownsBoard === 'function'
    && window.FateMatchRendererAdapter.ownsBoard());
}

function viewportRectToVfxBoardRect(rect) {
  if(!rect) return null;
  const canvas = document.getElementById('fate-match-v2-canvas');
  if(!canvas || typeof canvas.getBoundingClientRect !== 'function') return null;
  const canvasRect = canvas.getBoundingClientRect();
  const rectWidth = Number(rect.w != null ? rect.w : rect.width);
  const rectHeight = Number(rect.h != null ? rect.h : rect.height);
  if(!(rectWidth > 0) || !(rectHeight > 0)) return null;
  const scaleX = (canvas.clientWidth || canvasRect.width || 1) / Math.max(1, canvasRect.width || 1);
  const scaleY = (canvas.clientHeight || canvasRect.height || 1) / Math.max(1, canvasRect.height || 1);
  return {
    x:(Number(rect.x != null ? rect.x : rect.left) - canvasRect.left) * scaleX,
    y:(Number(rect.y != null ? rect.y : rect.top) - canvasRect.top) * scaleY,
    w:rectWidth * scaleX,
    h:rectHeight * scaleY
  };
}

function queueGuerillaTransferVfx(card) {
  const adapter = window.FateMatchRendererAdapter;
  const bridge = window.FateVfxEventBridge;
  if(!card || !adapter || !bridge) return false;
  if(typeof adapter.getHitMap !== 'function' || typeof bridge.onAcceptedGameEvent !== 'function') return false;
  const hitMap = adapter.getHitMap() || {};
  const source = (hitMap.handCards || []).find(h => String(h && h.iid) === String(card.iid));
  const firstOpponentCard = (hitMap.opponentHandCards || [])[0] || null;
  const fromRect = viewportRectToVfxBoardRect(source && source.rect);
  let toRect = viewportRectToVfxBoardRect(firstOpponentCard && firstOpponentCard.rect);
  if(!toRect && fromRect){
    toRect = {
      x:fromRect.x,
      y:Math.max(24, fromRect.y - Math.max(220, fromRect.h * 2.4)),
      w:fromRect.w,
      h:fromRect.h
    };
  }
  if(!fromRect || !toRect) return false;
  bridge.onAcceptedGameEvent({
    type:'DRAW_CARD',
    payload:{
      iid:card.iid,
      card,
      fromRect,
      toRect,
      faceDown:false,
      layer:'effects'
    }
  });
  return true;
}

function transferGuerillaToOpponent(player, card) {
  if(!card || !G || !G.players) return;
  const opp = 1 - player;
  const fromHand = G.players[player].hand;
  const idx = fromHand.findIndex(c=>c.iid===card.iid);
  if(idx < 0) return;
  card.guerilla_transferred = true;
  card.guerilla_turnsLeft = 5;
  card.guerilla_owner = player;
  card.guerilla_transferred = true;
  card.guerilla_turnsLeft = 5;
  card.guerilla_owner = player;
  const v2Scene = rendererV2OwnsMatchScene();
  const moving = fromHand.splice(idx, 1)[0];
  if(v2Scene) {
    queueGuerillaTransferVfx(moving);
  } else {
    const handEl = document.querySelector(`#hand-cards .hc[data-iid="${card.iid}"]`);
    if(handEl) {
      const rect = handEl.getBoundingClientRect();
      const fly = handEl.cloneNode(true);
      fly.classList.add('guerilla-transfer-fly');
      fly.style.left = rect.left + 'px';
      fly.style.top = rect.top + 'px';
      fly.style.width = rect.width + 'px';
      fly.style.height = rect.height + 'px';
      document.body.appendChild(fly);
      setTimeout(()=>fly.remove(), 920);
    }
  }
  if(G._fourPlayer) window.distributeFourPlayerHandCard(player,moving,'wine-country');
  else G.players[opp].hand.push(moving);
  if(typeof showWineCountryGuerillaSentBanner === 'function') showWineCountryGuerillaSentBanner();
  else toast('Wine Country Guerilla was sent to opponent\'s hand.');
  log(player===0?'p1':'p2', 'Wine Country Guerilla given to opponent');
  playSfx('debuff');
  if(typeof renderHand === 'function') renderHand();
  if(typeof updateTopBar === 'function') updateTopBar();
  if(typeof refreshStatusEffectsNow === 'function') refreshStatusEffectsNow();
}

function activateWineCountryGuerillaFromHand(card) {
  if(!card || card.id !== '70' || !G || !G.players) return;
  const cp = G.currentPlayer;
  const hand = G.players[cp] && G.players[cp].hand;
  if(!Array.isArray(hand)) return;
  const idx = hand.findIndex(c => c && c.iid === card.iid);
  if(idx < 0){ toast('Wine Country Guerilla is not in your hand.'); return; }
  if(card.guerilla_transferred){ toast('Wine Country Guerilla is already infiltrating a hand.'); return; }
  closeModal();
  toast('Wine Country Guerilla is infiltrating opponent\'s hand...');
  if(typeof renderHand === 'function') renderHand();
  setTimeout(()=>transferGuerillaToOpponent(cp, card), 260);
}

function animateDrawCard(delayIdx) {
  if(G._aiAbort) return;
  if(window.FateV2CardMotionFx && typeof window.FateV2CardMotionFx.drawFromPile === 'function' && window.FateV2CardMotionFx.drawFromPile(delayIdx)){
    return;
  }
  if(window.FateMatchRendererAdapter && typeof window.FateMatchRendererAdapter.ownsBoard === 'function' && window.FateMatchRendererAdapter.ownsBoard()){
    return;
  }
  const deckEl = document.getElementById('my-deck');
  const handEl = document.getElementById('hand-cards');
  if(!deckEl || !handEl) return;
  const enhancedFx = typeof isEnhancedVisualFxEnabled === 'function' && isEnhancedVisualFxEnabled();
  if(document.documentElement.classList.contains('fate-performance-mode') && !enhancedFx){
    const strip = document.querySelector('#s-game .hand-strip');
    if(strip){
      strip.classList.remove('draw-lite-pulse');
      void strip.offsetWidth;
      strip.classList.add('draw-lite-pulse');
      setTimeout(()=>strip.classList.remove('draw-lite-pulse'), 260);
    }
    return;
  }
  const deckRect = deckEl.getBoundingClientRect();
  const handRect = handEl.getBoundingClientRect();
  const cardWidth = Math.max(58, Math.min(84, deckRect.width || 72));
  const cardHeight = Math.round(cardWidth * 1.38);
  const flyCard = document.createElement('div');
  flyCard.className = 'draw-fly-card' + (enhancedFx ? ' fx-enhanced-draw' : '');
  if(enhancedFx){
    flyCard.innerHTML = '<span class="fx-draw-core"></span><span class="fx-draw-thread t1"></span><span class="fx-draw-thread t2"></span><span class="fx-draw-thread t3"></span>';
  }
  flyCard.style.left = deckRect.left+'px';
  flyCard.style.top = deckRect.top+'px';
  flyCard.style.width = cardWidth+'px';
  flyCard.style.height = cardHeight+'px';
  flyCard.style.animationDelay = (delayIdx*0.08)+'s';
  const targetX = handRect.left + Math.min(handRect.width - cardWidth, Math.max(0, 18 + delayIdx * (cardWidth * .24)));
  const handTargetY = handRect.top + Math.max(6, (handRect.height - cardHeight) * .5);
  const bottomSafeY = Math.max(12, (window.innerHeight || document.documentElement.clientHeight || 720) - cardHeight - 38);
  const targetY = Math.min(handTargetY - 10, bottomSafeY);
  const dx = targetX - deckRect.left;
  const dy = targetY - deckRect.top;
  flyCard.style.setProperty('--dx', dx+'px');
  flyCard.style.setProperty('--dy', dy+'px');
  document.body.appendChild(flyCard);
  setTimeout(()=>flyCard.remove(), 520 + delayIdx*55);
}

// ═══════════════════════════════════════════════════════
//  COIN FLIP
// ═══════════════════════════════════════════════════════
function renderCoinFace(heads) {
  const rays = Array.from({length:12}, (_,i) =>
    `<path transform="rotate(${i*30} 120 120)" d="M120 44L127 74 120 82 113 74Z"/>`).join('');
  const sun = rays + '<circle cx="120" cy="120" r="33" fill="none" stroke="#663913" stroke-width="5"/><path d="M120 93Q122 118 147 120Q122 122 120 147Q118 122 93 120Q118 118 120 93"/>';
  const star = (x,y,r) => `<path transform="translate(${x} ${y}) scale(${r/20})" d="M0-20 Q2-3 17 0 Q2 3 0 20 Q-2 3-17 0 Q-2-3 0-20Z"/>`;
  const moon = `<g fill="#522c11">
    <path d="M130 49 A72 72 0 1 0 190 137 C100 189 53 85 130 49Z"/>
    <path fill="none" stroke="url(#flip-gold)" stroke-width="2" d="M76 80 A63 63 0 0 0 154 174"/>
    ${star(141,102,32)}${star(109,113,7)}${star(171,78,9)}${star(164,126,7)}
    <circle cx="141" cy="102" r="4" fill="url(#flip-gold)"/>
    <circle cx="114" cy="84" r="3"/><circle cx="128" cy="136" r="2.5"/>
  </g>`;
  return `<svg class="flip-medal" viewBox="0 0 240 240" aria-hidden="true" fill="#663913">
    <defs><linearGradient id="flip-gold" x2=".6" y2="1"><stop stop-color="#ffeca7"/><stop offset=".3" stop-color="#db993b"/><stop offset=".56" stop-color="#fff0a9"/><stop offset="1" stop-color="#ab651f"/></linearGradient></defs>
    <circle cx="120" cy="120" r="117" fill="none" stroke="#b79660"/>
    <circle cx="120" cy="120" r="105" fill="url(#flip-gold)" stroke="#ffe6a4" stroke-width="4"/>
    <g fill="none" stroke="#663913"><circle cx="120" cy="120" r="98"/><circle cx="120" cy="120" r="92" stroke-dasharray="2 5" stroke-width="5"/><circle cx="120" cy="120" r="85"/></g>
    ${heads ? sun : moon}
  </svg>`;
}

function prepareOpeningFlip() {
  const screen = document.getElementById('s-coin');
  screen.querySelector('.jump-ball-subtitle')?.remove();
  const online = !!G._onlineRoomCode;
  const viewer = online && Number(G._onlinePlayerIndex) === 1 ? 1 : 0;
  screen.querySelectorAll('.flip-player').forEach((slot, side) => {
    const index = side ? 1-viewer : viewer;
    const profile = matchIntroProfile(index,online,!online && G.aiEnabled);
    const image = slot.querySelector('img');
    image.style.cssText = profile.crop || '';
    image.onerror = () => { image.onerror = null; image.src = 'blank.png'; };
    image.src = profile.img || 'blank.png';
    const name = slot.querySelector('strong');
    name.textContent = G.players[index]?.name || profile.name;
    name.title = name.textContent;
    slot.querySelector('span').textContent = index ? 'Tails' : 'Heads';
  });
  document.getElementById('coin-title').textContent = 'Flipping for first turn...';
}

function showOpeningResult(heads, winner, canChoose) {
  const result = document.getElementById('coin-result');
  const face = heads ? 'Heads' : 'Tails';
  const personal = G._onlineRoomCode || G.aiEnabled;
  document.getElementById('coin-title').textContent = canChoose && personal
    ? 'You won the flip' : winner + ' wins the flip!';
  result.textContent = canChoose ? face + '. Choose your turn order.' : face + '. Waiting for turn order…';
  window.renderJumpBallSubtitle?.(result);
}

function doCoinFlip() {
  prepareOpeningFlip();
  const coin = document.getElementById('coin');
  const result = document.getElementById('coin-result');
  const btns = document.getElementById('coin-btns');
  const winnerText = document.getElementById('coin-winner-text');
  // Multiplayer disables these shared DOM buttons while submitting the turn
  // choice. A completed online game must not leave the next local coin screen
  // with permanently disabled controls.
  btns.querySelectorAll('button').forEach(function(button){ button.disabled = false; });
  coin.className='coin coin-pending';
  coin.innerHTML=renderCoinFace(true);
  result.textContent='';
  btns.style.display='none';
  if(G && G._onlineRoomCode){
    const seed = String(G._onlineSeed || G._onlineRoomCode || 'online');
    const existingWinner = Number(G._coinWinner);
    let heads = Number.isInteger(existingWinner) && existingWinner >= 0 && existingWinner <= 1 ? existingWinner === 0 : null;
    if(heads === null){
      let h = 2166136261;
      for(let i=0;i<seed.length;i++){ h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
      heads = ((h >>> 0) % 2) === 0;
    }
    const startOnlineCoinAnimation = ()=>{
      coin.classList.add('spin');
      if(typeof playSfx === 'function') playSfx('coinFlip');
      setTimeout(()=>{
        coin.classList.remove('coin-pending');
        coin.innerHTML = renderCoinFace(heads);
        G._coinWinner = heads ? 0 : 1;
        const winner = G.players[G._coinWinner]?.name || `Player ${G._coinWinner + 1}`;

        const four=G._fourPlayerOnline;
        const canChoose=four?four.seatId===(G._coinWinner===1?3:four.alliedCaptainSeat??0):G._coinWinner===G._onlinePlayerIndex;
        showOpeningResult(heads, winner, canChoose);
        if(canChoose){
          winnerText.textContent = ''; 
          btns.style.display = 'block';
        }else{
          winnerText.textContent = ''; 
          btns.style.display = 'none';
        }
      },1700);
    };
    setTimeout(startOnlineCoinAnimation,100);
    return;
  }
  setTimeout(()=>{
    coin.classList.add('spin');
    playSfx('coinFlip');
    setTimeout(()=>{
      const panda=window.pandaCoinResult?.();
      const heads = panda?.winner!=null?panda.winner===0:(typeof G._onlineRng === 'function' ? G._onlineRng() : Math.random())<.5;
      coin.classList.remove('coin-pending');
      coin.innerHTML = renderCoinFace(heads);
      const winner = heads?G.players[0].name:G.players[1].name;

      // heads = player 1 won the flip
      G._coinWinner = heads ? 0 : 1;
      // If AI won the flip, choose based on personality preference
      const aiWon = G.aiEnabled && G._coinWinner===(G._fourPlayer?G.aiPlayer:1);
      showOpeningResult(heads, winner, !aiWon);
      if(aiWon){
        let aiGoesFirst = true;
        if(G._selectedAI) {
          // Personality-based preference
          const style = G._selectedAI.style || '';
          const prefersSecond = ['defensive','control','lockdown','inevitability','adaptive'].includes(style);
          const prefersMixed = ['balanced','tempo','hybrid_aggro','expanded_worlds'].includes(style);
          if(prefersSecond) aiGoesFirst = false;
          else if(prefersMixed) aiGoesFirst = (typeof G._onlineRng === 'function' ? G._onlineRng() : Math.random()) < 0.5;
          // else aggro/blitz/disruption styles prefer first (default true)
        }
        winnerText.textContent = ''; 
        btns.style.display='none';
        setTimeout(()=>chooseTurn(aiGoesFirst),3200);
      } else {
        winnerText.textContent = ''; 
        btns.style.display='block';
      }
    },1700);
  },100);
}

function chooseTurn(goFirst) {
  // coinWinner decides — if they choose first, they go first
  const entryVeilStarted = showMatchEntryLoadingVeil();
  recordMatchEntryStep('choose-turn-start');
  G.currentPlayer = goFirst ? G._coinWinner : (1-G._coinWinner);
  if(G._rulesAiMatch){
    Promise.resolve(window.FateAIReady).then(()=>{
      const authority=window.FateAuthorityV3SinglePlayer;
      if(!authority)throw new Error('The AI game engine could not load. Please reload the game.');
      stopTurnTimer();
      authority.startFromLegacyUi({vsAI:true,activePlayer:G.currentPlayer,onComplete:finishRulesAiMatch});
      hideMatchEntryLoadingVeil(entryVeilStarted);
    }).catch(error=>{
      hideMatchEntryLoadingVeil(entryVeilStarted);
      console.error('[Fate AI] match entry failed',error);
      toast(error.message);
    });
    return;
  }
  if(typeof window.initializeLegacyMoralePressure === 'function') {
    window.initializeLegacyMoralePressure(G.currentPlayer);
  }
  if(typeof window.fateAIStartLearningMatch === 'function') window.fateAIStartLearningMatch();
  showGameScreenForInitialRender();
  recordMatchEntryStep('screen-game-active');
  G.phase = 'main';
  G._turnInputLockUntil = 0;
  G._aiRunning = false;
  G._aiAbort = false;
  G._aiAborted = false;
  G._aiTurnToken = 0;
  if(typeof applyPendingSelvaSupportBoost === 'function') applyPendingSelvaSupportBoost(G.currentPlayer);
  // First player doesn't draw
  log('sys','Game begins! '+G.players[G.currentPlayer].name+' goes first.');
  scheduleInitialMatchRender({
    step:'initial-render-called',
    entryVeilStarted,
    onReady:async function(){
      G._villagerSearchReady = true;
      await drainVillagerSearches();
      // If AI goes first, trigger its turn after the first safe frame.
      if(G.aiEnabled && G.currentPlayer===G.aiPlayer){
        G._aiTurnTimeoutRequested = false;
        startTurnTimer();
        G._aiTurnToken = (G._aiTurnToken || 0) + 1;
        if(typeof scheduleAITurnWithRecovery==='function') scheduleAITurnWithRecovery(1000);
        else setTimeout(runAITurn, 1000);
      } else {
        startTurnTimer();
      }
    }
  });
}

// Preserve the existing result screen, rewards and Challenger bookkeeping,
// while accepting the winner and zone scores from the actual match authority.
function finishRulesAiMatch(view){
  if(!G._rulesAiMatch || G._canonicalAiResult)return;
  const state=view.state;
  G._canonicalAiResult={outcome:state.outcome,zones:view.finalZoneScores};
  G.board=state.board.map(zone=>zone.map(row=>row.map(card=>card ? {...card,fate:card.baseFate,aff:card.affiliation} : null)));
  G._moralePressure=state.moralePressure;
  G.turn=state.turn;G.turnNumber=state.turn;G.maxTurns=state.maxTurns;
  G.players.forEach((player,index)=>{
    player.hand=state.completedHands?.[index] || state.players[index].hand || [];
    player.discard=state.players[index].discard || [];
  });
  window.FateAuthorityV3SinglePlayer.stopMatch();
  checkWin();
}

// ═══════════════════════════════════════════════════════
