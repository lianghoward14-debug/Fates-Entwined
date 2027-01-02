//  BUILT-IN STARTER PRESET DECKS
// ═══════════════════════════════════════════════════════
const RETIRED_CHALLENGER_CARD_IDS = new Set();

function isRetiredChallengerCard(cardOrId) {
  const id = typeof cardOrId === 'string' ? cardOrId : cardOrId?.id;
  if(typeof TEMP_DISABLED_CARD_IDS !== 'undefined' && TEMP_DISABLED_CARD_IDS.has(String(id))) return true;
  return RETIRED_CHALLENGER_CARD_IDS.has(id) || !!cardOrId?.retired;
}

function jsString(value) {
  return JSON.stringify(String(value ?? '')).replace(/</g, '\\u003c').replace(/'/g, '\\u0027');
}

function getChallengerCardPool() {
  return CARDS.filter(c=>!c.deckToken && !isRetiredChallengerCard(c));
}

function seedBuiltInPresets() {
  let changed = false;
  const starterBuiltins = new Set((Array.isArray(STARTER_DECKS) ? STARTER_DECKS : []).map(deck=>`builtin_${deck.id}`));
  Object.keys(PRESET_DECKS).forEach(id=>{
    const preset = PRESET_DECKS[id];
    if(id.startsWith('builtin_') && !starterBuiltins.has(id) && (preset?.builtin === true || id.startsWith('builtin_ai_') || id.startsWith('builtin_starter_'))){
      delete PRESET_DECKS[id];
      changed = true;
    }
  });
  STARTER_DECKS.forEach((deck, idx)=>{
    const id = `builtin_${deck.id}`;
    const builtInPreset = {
      name: `Starter: ${deck.name}`,
      description: deck.description,
      theme: deck.theme,
      ids: [...deck.ids],
      faceCardId: deck.faceCardId,
      displayCardIds: [...deck.displayCardIds],
      builtin: true,
      sortOrder: idx
    };
    const prev = PRESET_DECKS[id];
    if(
      !prev ||
      JSON.stringify(prev.ids) !== JSON.stringify(builtInPreset.ids) ||
      JSON.stringify(prev.displayCardIds||[]) !== JSON.stringify(builtInPreset.displayCardIds||[]) ||
      prev.faceCardId !== builtInPreset.faceCardId ||
      prev.name !== builtInPreset.name ||
      prev.description !== builtInPreset.description ||
      prev.theme !== builtInPreset.theme
    ){
      PRESET_DECKS[id] = builtInPreset;
      changed = true;
    }
  });
  if(changed) savePresetsToStorage();
}

function syncStarterPresetMetadata() {
  if(!USER_PROFILE.challengerPresets) return;
  let changed = false;
  STARTER_DECKS.forEach(deck => {
    Object.values(USER_PROFILE.challengerPresets).forEach((preset)=>{
      if(!preset || !Array.isArray(preset.ids)) return;
      if(
        preset.name === deck.name &&
        JSON.stringify(preset.ids) === JSON.stringify(deck.ids) &&
        (
          preset.faceCardId !== deck.faceCardId ||
          JSON.stringify(preset.displayCardIds||[]) !== JSON.stringify(deck.displayCardIds||[]) ||
          preset.description !== deck.description ||
          preset.theme !== deck.theme ||
          preset.starter !== true ||
          preset.lockedStarter === true ||
          preset.starterId !== deck.id
        )
      ){
        preset.faceCardId = deck.faceCardId;
        preset.displayCardIds = [...deck.displayCardIds];
        preset.description = deck.description;
        preset.theme = deck.theme;
        preset.starter = true;
        delete preset.lockedStarter;
        preset.starterId = deck.id;
        changed = true;
      }
    });
  });
  if(changed) saveProfile();
}

// ═══════════════════════════════════════════════════════════════
//  CHALLENGER MODE
//
//  Self-contained progression system. All state lives on USER_PROFILE
//  as plain JSON so it can be synced to a backend later for multiplayer.
//
//  Pure functions (no DOM mutations) are kept separate from UI functions
//  so they can be called server-side once multiplayer lands.
// ═══════════════════════════════════════════════════════════════

const STARLIGHT_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" style="display:inline-block;vertical-align:-3px;filter:drop-shadow(0 0 4px rgba(255,215,0,.8));"><defs><linearGradient id="sl-grad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fff8c4"/><stop offset="50%" stop-color="#ffd700"/><stop offset="100%" stop-color="#c9a84c"/></linearGradient></defs><path d="M12 2 L14 9 L21 10 L15.5 14.5 L17 21 L12 17.5 L7 21 L8.5 14.5 L3 10 L10 9 Z" fill="url(#sl-grad)" stroke="#fff8c4" stroke-width=".3"/></svg>';

// ─── PACK GENERATION (pure, multiplayer-safe) ───
// Base boosters exclude expansion cards 80-120 and Brave Horizons.
function getPackCardPool() {
  return getChallengerCardPool().filter(card=>{
    if(String(card?.set || '').toLowerCase() === 'brave_horizons') return false;
    const numericId = Number(card && card.id);
    return !Number.isInteger(numericId) || numericId < 80 || numericId > 120;
  });
}

// Generate a booster pack. Returns array of card IDs (length = 8).
// Rules:
// - 8 cards per pack
// - Base composition: 3 supporters, 4 triangle, 1 square
// - 33% chance of additional square (replaces one supporter)
// - 4% chance of a star card (replaces one triangle)
// - When rendered on client, rarest cards appear last.
function generatePack() {
  const pool = getPackCardPool();
  const byRarity = {
    star:    pool.filter(c=>c.rarity==='star'),
    square:  pool.filter(c=>c.rarity==='square'),
    triangle:pool.filter(c=>c.rarity==='triangle'),
    circle:  pool.filter(c=>c.rarity==='circle'),
  };
  // Supporters are circle rarity in the main set (some are triangle but most are circle).
  // For pack balance, use all circle cards for the "supporter slot".
  const supporterPool = byRarity.circle.filter(c=>c.type==='Supporter');
  const fallbackSupporter = byRarity.circle; // fallback if supporter pool empty

  const pickRandom = (arr)=>arr.length?arr[Math.floor(Math.random()*arr.length)]:null;

  const pick = [];
  // Determine composition
  let numStar = Math.random()<0.04?1:0;
  let numSquare = (Math.random()<0.33?1:0) + 1; // 1 guaranteed, 33% extra
  // Start with base: 4 triangle, 3 supporter, 1 square
  let numTriangle = 4;
  let numSupporter = 3;
  // If extra square, replace a supporter
  if(numSquare>1) numSupporter--;
  // If star, replace a triangle
  if(numStar>0) numTriangle--;

  // Pick cards
  for(let i=0;i<numTriangle;i++){
    const c = pickRandom(byRarity.triangle);
    if(c) pick.push(c.id);
  }
  for(let i=0;i<numSquare;i++){
    const c = pickRandom(byRarity.square);
    if(c) pick.push(c.id);
  }
  for(let i=0;i<numStar;i++){
    const c = pickRandom(byRarity.star);
    if(c) pick.push(c.id);
  }
  for(let i=0;i<numSupporter;i++){
    const c = pickRandom(supporterPool.length?supporterPool:fallbackSupporter);
    if(c) pick.push(c.id);
  }
  // Pad to 8 with random circles if short (shouldn't happen, but safe)
  while(pick.length<8){
    const c = pickRandom(byRarity.circle);
    if(c) pick.push(c.id); else break;
  }
  // Sort rarest last: circle ? triangle ? square ? star
  const rarityRank = {circle:0, triangle:1, square:2, star:3};
  pick.sort((a,b)=>{
    const ca = CARDS.find(c=>c.id===a);
    const cb = CARDS.find(c=>c.id===b);
    return (rarityRank[ca.rarity]||0) - (rarityRank[cb.rarity]||0);
  });
  return pick;
}

// Booster 2 is the Expanded Worlds mini-set (cards 80-100).
// Every pack contains exactly three cards:
// - 75%: 1 Supporter + 2 Triangle Characters
// - 25%: 1 Supporter + 1 Triangle Character + 1 Square Character
function getBooster2CardPool() {
  return getChallengerCardPool().filter(c=>{
    const id = Number(c.id);
    return id >= 80 && id <= 100;
  });
}

function takeRandomBooster2Card(pool) {
  if(!pool.length) return null;
  return pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
}

function generateBooster2Pack() {
  const pool = getBooster2CardPool();
  const supporters = pool.filter(c=>c.type === 'Supporter');
  const triangles = pool.filter(c=>c.type !== 'Supporter' && c.rarity === 'triangle');
  const squares = pool.filter(c=>c.type !== 'Supporter' && c.rarity === 'square');
  const twoTrianglePack = Math.random() < 0.75;
  const cards = [
    takeRandomBooster2Card(supporters),
    takeRandomBooster2Card(triangles),
    twoTrianglePack ? takeRandomBooster2Card(triangles) : takeRandomBooster2Card(squares),
  ].filter(Boolean);
  return cards.map(c=>c.id);
}

// El Sol Nunca Se Pone contains cards 100-120 and follows the same rarity
// distribution as Snow on the Carpathians: one Supporter, then either two
// Triangle Characters (75%) or one Triangle and one Square Character (25%).
function getBooster4CardPool() {
  return getChallengerCardPool().filter(c=>{
    const id = Number(c.id);
    return id >= 100 && id <= 120;
  });
}

function generateBooster4Pack() {
  const pool = getBooster4CardPool();
  const supporters = pool.filter(c=>c.type === 'Supporter');
  const triangles = pool.filter(c=>c.type !== 'Supporter' && c.rarity === 'triangle');
  const squares = pool.filter(c=>c.type !== 'Supporter' && c.rarity === 'square');
  const twoTrianglePack = Math.random() < 0.75;
  const cards = [
    takeRandomBooster2Card(supporters),
    takeRandomBooster2Card(triangles),
    twoTrianglePack ? takeRandomBooster2Card(triangles) : takeRandomBooster2Card(squares),
  ].filter(Boolean);
  return cards.map(c=>c.id);
}

// Brave Horizons is exclusive to Booster 3. Each pack has two cards from the
// Triangle/Circle pool and a Square, unless the shared 4% Star roll replaces it.
function getBooster3CardPool() {
  return getChallengerCardPool().filter(c=>/^bh(?:0[1-9]|1[0-9]|2[0-5])$/i.test(String(c?.id || '')));
}

function takeRandomBooster3Card(pool) {
  if(!pool.length) return null;
  return pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
}

function generateBooster3Pack() {
  const pool = getBooster3CardPool();
  const common = pool.filter(c=>c.rarity === 'triangle' || c.rarity === 'circle');
  const squares = pool.filter(c=>c.rarity === 'square');
  const cards = [takeRandomBooster3Card(common), takeRandomBooster3Card(common)];
  if(Math.random() < 0.04){
    const starId = Math.random() < 0.25 ? 'bh01' : 'bh05';
    cards.push(pool.find(c=>String(c.id).toLowerCase() === starId));
  }else{
    cards.push(takeRandomBooster3Card(squares));
  }
  return cards.filter(Boolean).map(c=>c.id);
}

// Add owned cards to profile (called when opening a pack). Returns list of {cardId, isNew}.
// Only store openings pass through here. Never alter campaign draft pools.
function applyStoreTokenRolls(ids, random = Math.random) {
  return ids.map(id => {
    if (CARDS.find(card => card.id === id)?.rarity !== 'circle' || random() >= 0.10) return id;
    return TOKEN_GALLERY[Math.floor(random()*TOKEN_GALLERY.length)].id;
  });
}

function grantCardsToProfile(cardIds) {
  if(!USER_PROFILE.ownedCards) USER_PROFILE.ownedCards = {};
  const results = [];
  cardIds.forEach(cid=>{
    if(isRetiredChallengerCard(cid)) return;
    const had = USER_PROFILE.ownedCards[cid] || 0;
    USER_PROFILE.ownedCards[cid] = had + 1;
    results.push({cardId:cid, isNew: had===0});
  });
  saveProfile();
  return results;
}

// ─── STARLIGHT ECONOMY ───
// Pack cost and reward tuning.
const PACK_COST_STARLIGHT = 100;
const PROFILE_PACK_COST_STARLIGHT = 50;
const BOOSTER2_COST_STARLIGHT = 150;
const BOOSTER3_COST_STARLIGHT = 150;
const BOOSTER4_COST_STARLIGHT = 150;

// Starlight earned for winning a game. Human opponents give 3x vs AI of same ELO.
// Base ~20 + scaled by opponent ELO. At equal ELO 1000, AI gives ~33, human gives 100 (enough for pack).
function calculateStarlight(opponentElo, isAI) {
  const base = 20;
  const eloScaling = Math.max(0, Math.round((opponentElo - 600) / 15)); // ~27 at elo 1000
  let amount = base + eloScaling;
  if(isAI) amount = Math.max(1, Math.round(amount / 2));
  else amount *= 3;
  return Math.round(amount);
}

// Independent post-win drop rolls
function freePackChance(opponentElo) {
  return 0.10;
}

function favoredPackChance() {
  return 0;
}

function profilePackChance() {
  return 0.15;
}

function booster2PackChance() { return 0.10; }
function booster3PackChance() { return 0.10; }

function awardVictoryDrops(didWin) {
  if(typeof window.isFateDevRewardBlocked === 'function' && window.isFateDevRewardBlocked())return [];
  if(!didWin) return [];
  const drops = [];
  if(Math.random() < freePackChance()){
    USER_PROFILE.unopenedPacks = (USER_PROFILE.unopenedPacks||0) + 1;
    drops.push('Fates Entwined booster');
  }
  if(Math.random() < booster2PackChance()){
    USER_PROFILE.unopenedBooster2Packs = (USER_PROFILE.unopenedBooster2Packs||0) + 1;
    drops.push('Snow on the Carpathians Booster');
  }
  if(Math.random() < booster3PackChance()){
    USER_PROFILE.unopenedBooster3Packs = (USER_PROFILE.unopenedBooster3Packs||0) + 1;
    drops.push('Brave Horizons Booster');
  }
  if(Math.random() < profilePackChance()){
    USER_PROFILE.unopenedProfilePacks = (USER_PROFILE.unopenedProfilePacks||0) + 1;
    drops.push('Profile Picture Booster');
  }
  return drops;
}

function showDropBar(drops) {
  clearTimeout(window._fateDropBarTimer);
  var existing = document.getElementById('fate-drop-bar');
  if(existing) existing.remove();
  var bar = document.createElement('div');
  bar.id = 'fate-drop-bar';
  bar.className = 'fate-drop-bar';
  bar.innerHTML = '<span class="drop-bar-icon">&#127873;</span><span class="drop-bar-text">' + 
    drops.map(function(d){ return '<strong>' + d + '</strong>'; }).join(' &middot; ') + 
    ' dropped!</span>';
  document.body.appendChild(bar);
  requestAnimationFrame(function(){ bar.classList.add('on'); });
  window._fateDropBarTimer = setTimeout(function(){
    bar.classList.remove('on');
    bar.classList.add('out');
    setTimeout(function(){ if(bar.parentNode) bar.remove(); }, 450);
  }, 5200);
}
window.showDropBar = showDropBar;
window.clearDropBar = function(){
  clearTimeout(window._fateDropBarTimer);
  var el = document.getElementById('fate-drop-bar');
  if(el) el.remove();
};

// ─── MATCH RESULT RECORDING (mode-aware) ───
function normalizeResultOptions(opts){
  return opts && typeof opts === 'object' ? opts : {};
}
function zeroXpResult(){
  return { xpGained:0, levelsGained:0, newLevel:USER_PROFILE.level };
}

// Free Play: XP only, no ELO change and no permanent win/loss tracking.
function recordFreePlayResult(didWin, opponentElo=1000, opts={}) {
  if(typeof window.isFateDevRewardBlocked === 'function' && window.isFateDevRewardBlocked())return {eloChange:0,xpGained:0,levelsGained:0,newLevel:USER_PROFILE.level};
  opts = normalizeResultOptions(opts);
  const xpAmount = Math.floor(calculateXpReward(didWin, opponentElo) * 0.5); // Half XP in free play
  const xpResult = (opts.forfeit || opts.skipXp) ? zeroXpResult() : awardXp(xpAmount);
  const drops = (opts.forfeit || opts.skipDrops) ? [] : awardVictoryDrops(didWin);
  USER_PROFILE.matchesPlayed = (Number(USER_PROFILE.matchesPlayed) || 0) + 1;
  if(didWin) USER_PROFILE.freePlayWins = (Number(USER_PROFILE.freePlayWins) || 0) + 1;
  else USER_PROFILE.freePlayLosses = (Number(USER_PROFILE.freePlayLosses) || 0) + 1;
  if(opts.isHuman){
    if(didWin) USER_PROFILE.freePlayHumanWins = (Number(USER_PROFILE.freePlayHumanWins) || 0) + 1;
    else USER_PROFILE.freePlayHumanLosses = (Number(USER_PROFILE.freePlayHumanLosses) || 0) + 1;
  }
  saveProfile();
  if(drops.length) showDropBar(drops);
  return {eloChange:0, xpGained:xpResult.xpGained, levelsGained:xpResult.levelsGained, newLevel:xpResult.newLevel};
}

// Challenger: uses challengerElo, separate win/loss counters. AI and human matches
// use the same ELO/XP curve; Starlight rewards stay tuned separately.
function recordChallengerResult(didWin, opponentElo=1000, isAI=false, opts={}) {
  if(typeof window.isFateDevRewardBlocked === 'function' && window.isFateDevRewardBlocked())return {eloChange:0,xpGained:0,levelsGained:0,newLevel:USER_PROFILE.level};
  if(isAI && typeof isAI === 'object'){
    opts = isAI;
    isAI = !!opts.isAI;
  }
  opts = normalizeResultOptions(opts);
  const eloGainMultiplier = didWin ? Math.max(1, Math.min(3, Number(opts.eloGainMultiplier) || 1)) : 1;
  const xpMultiplier = Math.max(1, Math.min(3, Number(opts.xpMultiplier) || 1));
  const dropMultiplier = Math.max(1, Math.min(3, Math.round(Number(opts.dropMultiplier) || 1)));
  if(isAI && !(opts && opts.forfeit) && typeof window.clearPendingAiChallengeForfeit === 'function') window.clearPendingAiChallengeForfeit();
  if(!USER_PROFILE.challengerElo) USER_PROFILE.challengerElo = 600;
  const myElo = USER_PROFILE.challengerElo;
  const K = didWin ? 32 : 40; // losses sting more
  const expected = 1 / (1 + Math.pow(10, (opponentElo - myElo) / 400));
  const actual = didWin ? 1 : 0;
  let change = K * (actual - expected);
  change = typeof applyMinimumEloDelta === 'function' ? applyMinimumEloDelta(change, didWin) : Math.round(change);
  if(didWin) change = Math.max(1, Math.round(change * eloGainMultiplier));
  USER_PROFILE.challengerElo = Math.max(0, myElo + change);
  const recordPrefix=opts.source==='warfront'?'warfrontMatch':'challenger';
  const recordField=recordPrefix+(didWin?'Wins':'Losses');
  USER_PROFILE[recordField]=(Number(USER_PROFILE[recordField])||0)+1;
  USER_PROFILE.matchesPlayed=(Number(USER_PROFILE.matchesPlayed)||0)+1;
  if(opts.source==='warfront'){
    if(!isAI){const field='warfrontHuman'+(didWin?'Wins':'Losses');USER_PROFILE[field]=(Number(USER_PROFILE[field])||0)+1;}
  }else{
    const field='challenger'+(isAI?'AI':'Human')+(didWin?'Wins':'Losses');
    USER_PROFILE[field]=(Number(USER_PROFILE[field])||0)+1;
    if(!isAI){const field=didWin?'humanWins':'humanLosses';USER_PROFILE[field]=(Number(USER_PROFILE[field])||0)+1;}
  }
  // Check for new division reward
  if(typeof checkDivisionReward === 'function') checkDivisionReward(USER_PROFILE.challengerElo);
  // Log match to history
  const oppName = G._selectedAI ? G._selectedAI.name : 'Opponent';
  if(typeof logMatch === 'function') logMatch(USER_PROFILE.username, oppName, didWin?USER_PROFILE.username:oppName, change, -change, USER_PROFILE.challengerElo, opponentElo + (didWin?-Math.abs(change):Math.abs(change)), false);
  // XP still awarded unless this match ended by forfeit.
  const xpAmount = Math.round(calculateXpReward(didWin, opponentElo) * xpMultiplier);
  const xpResult = (opts.forfeit || opts.skipXp) ? zeroXpResult() : awardXp(xpAmount);
  const drops = [];
  if(!(opts.forfeit || opts.skipDrops)){
    for(let roll = 0; roll < dropMultiplier; roll += 1) drops.push(...awardVictoryDrops(didWin));
  }
  saveProfile();
  if(drops.length) showDropBar(drops);
  return {eloChange:change, xpGained:xpResult.xpGained, levelsGained:xpResult.levelsGained, newLevel:xpResult.newLevel, drops, eloGainMultiplier, xpMultiplier, dropMultiplier};
}

const FATE_PENDING_AI_CHALLENGE_FORFEIT_KEY = 'fate.pendingAiChallengeForfeit.v1';

function getPendingAiChallengeForfeit() {
  try {
    const raw = localStorage.getItem(FATE_PENDING_AI_CHALLENGE_FORFEIT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch(e) {
    return null;
  }
}

function markPendingAiChallengeForfeit(ai) {
  if(!ai || CURRENT_MODE !== 'challenger') return;
  try {
    const entry = {
      id:'ai-' + Date.now() + '-' + Math.random().toString(36).slice(2),
      createdAt:Date.now(),
      name:String(ai.name || 'AI Opponent'),
      elo:Number(ai.elo || ai.trueElo || 600) || 600,
      img:ai.img || ai.profileImg || 'blank.png',
      username:USER_PROFILE?.username || 'Player'
    };
    localStorage.setItem(FATE_PENDING_AI_CHALLENGE_FORFEIT_KEY, JSON.stringify(entry));
  } catch(e) {}
}

function clearPendingAiChallengeForfeit() {
  try { localStorage.removeItem(FATE_PENDING_AI_CHALLENGE_FORFEIT_KEY); } catch(e) {}
}

function processPendingAiChallengeForfeit() {
  const pending = getPendingAiChallengeForfeit();
  if(!pending || !pending.name) return;
  clearPendingAiChallengeForfeit();
  const prevMode = CURRENT_MODE;
  const prevSelected = G._selectedAI;
  const prevElo = G._aiOpponentElo;
  try {
    CURRENT_MODE = 'challenger';
    G._selectedAI = {name:pending.name, elo:Number(pending.elo || 600) || 600, img:pending.img || 'blank.png'};
    G._aiOpponentElo = Number(pending.elo || 600) || 600;
    recordChallengerResult(false, G._aiOpponentElo, true, {forfeit:true, skipXp:true, skipDrops:true});
    if(typeof toast === 'function') toast('AI challenge forfeited: ELO deducted');
  } catch(e) {
    console.warn('Failed to apply pending AI challenge forfeit', e);
  } finally {
    CURRENT_MODE = prevMode;
    G._selectedAI = prevSelected || null;
    G._aiOpponentElo = prevElo;
  }
}

window.markPendingAiChallengeForfeit = markPendingAiChallengeForfeit;
window.clearPendingAiChallengeForfeit = clearPendingAiChallengeForfeit;
window.processPendingAiChallengeForfeit = processPendingAiChallengeForfeit;
setTimeout(processPendingAiChallengeForfeit, 0);

// Hook into awardXp: grant starlight on level-up (enough for ~2 packs, scales up)
const _origAwardXp = awardXp;
awardXp = function(amount){
  if(typeof window.isFateDevRewardBlocked === 'function' && window.isFateDevRewardBlocked())return {eloChange:0,xpGained:0,levelsGained:0,newLevel:USER_PROFILE.level};
  const before = USER_PROFILE.level;
  const result = _origAwardXp(amount);
  if(typeof updateDailyChallengeProgress === 'function' && amount > 0){
    updateDailyChallengeProgress('xpEarned', amount, 'add');
  }
  if(result.levelsGained > 0){
    // Distribute starlight for each level gained. Scales: ~200 at low levels, more at higher.
    let totalStarlight = 0;
    for(let i=0;i<result.levelsGained;i++){
      const lvl = before + i + 1;
      const reward = PACK_COST_STARLIGHT * 2 + Math.floor(lvl*8); // 2 packs + bonus
      totalStarlight += reward;
    }
    USER_PROFILE.starlight = (USER_PROFILE.starlight||0) + totalStarlight;
    if(typeof updateDailyChallengeProgress === 'function') updateDailyChallengeProgress('starlightEarned', totalStarlight, 'add');
    saveProfile();
    toast(`Level ${result.newLevel}! +${totalStarlight} Starlight`);
  }
  return result;
};

// ─── STARTER DECKS (no Star cards) ───
// Each uses 40 cards. Multiplayer-safe: ids only, resolved via CARDS array at runtime.
const STARTER_DECKS = [
  {
    id: 'starter_maelstrom',
    name: 'Relentless Maelstrom',
    description: 'Build Alondra with Expeditionary reinforcements and Isaac, then protect her and recycle key supporters.',
    theme: 'Concentrated Fate',
    faceCardId: '14',
    displayCardIds: ['14','12','40','75','73','22','05'],
    ids: [
      '14','14','14','05','05','05','73','73','73','32','32','32',
      '58','58','58','60','60','60','12','12','40','40','75','75',
      '63','63','63','76','76','76','27','27','27','44','44','06',
      '06','22','22','22'
    ]
  },
  {
    id: 'starter_freeworld',
    name: 'The Free World',
    description: 'Build Third Great War pressure around Rozsi and Alexander, disrupt with US Marines, and amplify Morale calculations with Cook Islands Duelist.',
    theme: 'Affiliation',
    faceCardId: '29',
    displayCardIds: ['29','34','35','18','64','65','59'],
    ids: [
      '64','64','64','25','25','25','29','29','29','59','59','59',
      '13','13','13','63','63','63','28','28','28','42','42','42',
      '05','05','05','34','34','34','06','06','06','18','18','18',
      '65','65','35','35'
    ]
  },
  {
    id: 'starter_incel',
    name: 'Reign of the Furious Incel',
    description: 'Search Dylan, grow Jimmy through Oathbound reductions, and use Lina to deploy him efficiently.',
    theme: 'Fate Leech',
    faceCardId: '41',
    displayCardIds: ['41','10','68','08','70','31','58'],
    ids: [
      '41','41','41','10','10','10','06','06','13','13','13',
      '70','36','36','08','08','31','31','31','58','58','58',
      '75','75','75','60','60','60','68','68','68','32','32','32',
      '42','42','42','52','52','52'
    ]
  },
  {
    id: 'starter_assault',
    name: 'Mass Assault Doctrine',
    description: 'Deploy the Polish-Lithuanian Army from the deck each turn, use IB Student to refill your supporter hand, and build a formation around Anne Stone and supporter auras.',
    theme: 'Supporters',
    faceCardId: '11',
    displayCardIds: ['11','28','60','68','59','63','40','22'],
    ids: [
      '05','05','05','11','11','11','68','68','68','27','27','27',
      '32','32','32','60','60','60','16','16','16','28','28','28',
      '74','74','74','40','40','40','22','22','22','63','63','63',
      '59','59','59','06'
    ]
  }
];

const AI_ONLY_RANDOM_DECKS = [
  {"id":"ai_marble_siege","baseStrategy":"ai_marble_siege","name":"Marble Siege","description":"Recruit Anne before filling her zone with cheap supporters. Clear opposing supporters with MINAE.","pilot":"formation","theme":"AI Only","faceCardId":"11","displayCardIds":["13","06","68","18"],"enabled":true,"ids":["11","11","11","13","13","13","27","27","27","06","06","06","61","61","61","07","60","60","60","28","28","28","74","74","74","09","09","09","98","98","98","16","16","16","18","18","18","68","68","68"],"reinforcementCost":22},
  {"id":"ai_quiet_occupation","baseStrategy":"ai_quiet_occupation","name":"Quiet Occupation","description":"Concentrate enemy losses under Dylan, then lock the contested front.","pilot":"formation","theme":"AI Only","faceCardId":"10","displayCardIds":["39","06","31","50"],"enabled":true,"ids":["10","10","10","39","39","39","06","06","06","27","27","27","12","12","12","07","60","60","60","28","28","28","74","74","74","09","09","09","98","98","98","31","31","31","50","50","50","16","16","16"],"reinforcementCost":22},
  {"id":"ai_sun_dial","matchmaking":true,"baseStrategy":"ai_sun_dial","name":"Sun Dial","description":"Build a wide zone around Joie before chaining draw effects.","pilot":"formation","theme":"AI Only","faceCardId":"bh02","displayCardIds":["40","27","75","32"],"enabled":true,"ids":["07","bh02","bh02","bh02","40","40","40","27","27","27","32","32","32","68","68","68","73","73","73","06","06","06","09","09","09","24","24","24","59","59","59","75","75","75","141","141","141","58","58","58"],"reinforcementCost":19},
  {"id":"ai_double_exposure","baseStrategy":"ai_double_exposure","name":"Double Exposure","description":"Double permanent buffs on Alexander before doubling the calculation.","pilot":"formation","theme":"AI Only","faceCardId":"35","displayCardIds":["bh19","22","05","64"],"enabled":true,"ids":["bh19","bh19","bh19","22","22","22","35","35","06","06","06","27","27","27","07","67","60","60","60","28","28","28","74","74","74","09","09","09","98","98","98","05","05","05","73","73","73","64","64","64"],"reinforcementCost":23},
  {"id":"ai_ballast","baseStrategy":"ai_ballast","name":"Ballast","description":"Set Sebastian early, then feed Anne with free fish while Alexander supplies direct damage.","pilot":"formation","theme":"AI Only","faceCardId":"110","displayCardIds":["11","35","68","73"],"enabled":true,"ids":["110","110","110","11","11","11","35","35","27","27","27","06","06","06","07","22","60","60","60","28","28","28","74","74","74","09","09","09","98","98","98","68","68","68","05","05","05","73","73","73"],"reinforcementCost":26},
  {"id":"ai_silent_majority","matchmaking":true,"baseStrategy":"ai_silent_majority","name":"Silent Majority","description":"Cut off new tribute material with Loyalist Soldier, then cover the lock with Secules and Marines.","pilot":"formation","theme":"AI Only","faceCardId":"67","displayCardIds":["114","18","13","79"],"enabled":true,"ids":["56","114","114","114","67","67","67","13","13","13","12","12","12","79","79","79","18","18","18","60","60","60","09","09","09","58","58","58","16","16","16","71","71","71","50","50","50","141","97","97"],"reinforcementCost":11},
  {"id":"ai_glass_cannonade","baseStrategy":"ai_glass_cannonade","name":"Glass Cannonade","description":"Use Lina to deploy the Magician, then time direct damage for a doubled calculation.","pilot":"formation","theme":"AI Only","faceCardId":"121","displayCardIds":["08","06","47","64"],"enabled":true,"ids":["121","121","08","08","08","06","06","06","27","27","27","35","35","07","60","60","60","28","28","28","74","74","74","09","09","09","98","98","98","47","47","47","64","64","64","73","73","73","32","32"],"reinforcementCost":27},
  {"id":"ai_high_water_mark","matchmaking":true,"baseStrategy":"ai_high_water_mark","name":"High Water Mark","description":"Amplify repeated Fate gains with Hsei-Ling and arm Christopher before drawing.","pilot":"formation","theme":"AI Only","faceCardId":"bh15","displayCardIds":["22","05","40","32"],"enabled":true,"ids":["03","bh15","bh15","bh15","22","22","22","40","40","40","06","06","06","05","05","05","73","73","73","32","32","32","60","60","60","28","28","28","09","09","09","98","98","98","27","27","74","141","141","141"],"reinforcementCost":22},
  {"id":"ai_long_division","baseStrategy":"ai_long_division","name":"Long Division","description":"Place Agent-K between resilient Dauntless cards. Use Maria to cut enemy Fate.","pilot":"formation","theme":"AI Only","faceCardId":"bh07","displayCardIds":["124","61","68","73"],"enabled":true,"ids":["bh07","bh07","124","124","124","61","61","61","06","06","06","27","27","27","07","13","60","60","60","28","28","28","74","74","74","09","09","09","98","98","98","68","68","68","73","73","73","18","18","18"],"reinforcementCost":26},
  {"id":"ai_three_lanterns","matchmaking":true,"baseStrategy":"ai_three_lanterns","name":"Three Lanterns","description":"Bless an adjacent square with Louis and station Grenadiers there. Use the Honor Guard to reward matching neighbors.","pilot":"formation","theme":"AI Only","faceCardId":"bh12","displayCardIds":["44","25","55","66"],"enabled":true,"ids":["07","55","55","55","66","66","66","bh12","bh12","bh12","29","29","29","68","68","68","44","44","44","18","18","18","25","25","25","24","24","24","73","73","73","54","54","54","09","09","09","49","49","49"],"reinforcementCost":13},
  {"id":"ai_night_ferry","matchmaking":true,"baseStrategy":"ai_night_ferry","name":"Night Ferry","description":"Turn repeated fish-funded consolidations into Parakeets and tax replies.","pilot":"formation","theme":"AI Only","faceCardId":"138","displayCardIds":["110","06","13","97"],"enabled":true,"ids":["bh05","138","138","138","110","110","110","06","06","06","13","13","13","97","97","97","50","50","50","73","73","73","09","09","09","42","42","42","60","60","60","118","118","118","70","70","70","27","27","74"],"reinforcementCost":24},
  {"id":"ai_cut_supply","baseStrategy":"ai_cut_supply","name":"Cut Supply","description":"Reveal enemy characters before thinning the opposing hand and taxing replacements. Close with Alexander.","pilot":"formation","theme":"AI Only","faceCardId":"61","displayCardIds":["126","06","97","18"],"enabled":true,"ids":["126","126","126","61","61","61","06","06","06","27","27","27","35","35","35","07","60","60","60","28","28","28","74","74","74","09","09","09","98","98","98","97","97","97","05","05","05","18","18","18"],"reinforcementCost":25},
  {"id":"ai_ember_guard","baseStrategy":"ai_ember_guard","name":"Ember Guard","description":"Protect Alexander from removal and stack permanent Fate on his recurring damage.","pilot":"formation","theme":"AI Only","faceCardId":"35","displayCardIds":["12","22","73","05"],"enabled":true,"ids":["35","35","35","12","12","12","22","22","22","06","06","06","27","27","27","07","60","60","60","28","28","28","74","74","74","09","09","09","98","98","98","73","73","73","05","05","05","141","141","141"],"reinforcementCost":22},
  {"id":"ai_overtime","baseStrategy":"ai_overtime","name":"Overtime","description":"Deploy Phil early through Lina and extend the game while his engine is ahead.","pilot":"formation","theme":"AI Only","faceCardId":"46","displayCardIds":["08","22","bh25","73"],"enabled":true,"ids":["46","46","bh20","08","08","08","06","06","06","27","27","27","22","22","22","07","60","60","60","28","28","28","74","74","74","09","09","09","98","98","98","73","73","73","bh25","bh25","bh25","05","05","05"],"reinforcementCost":23},
  {"id":"ai_second_wind","baseStrategy":"ai_second_wind","name":"Second Wind","description":"Discard a high-Fate Pony and revive it for one reinforcement.","pilot":"formation","theme":"AI Only","faceCardId":"122","displayCardIds":["124","126","42","73"],"enabled":true,"ids":["124","124","124","08","08","08","122","122","122","126","126","126","27","27","27","07","60","60","60","28","28","28","74","74","74","09","09","09","98","98","98","32","32","32","42","42","42","73","73","73"],"reinforcementCost":22},
  {"id":"ai_signal_flags","baseStrategy":"ai_signal_flags","name":"Signal Flags","description":"Charge Meromero with repeatable Coordinator and Dauntless plays.","pilot":"formation","theme":"AI Only","faceCardId":"134","displayCardIds":["124","11","120","68"],"enabled":true,"ids":["134","134","134","124","124","124","11","11","11","13","13","13","06","06","06","07","60","60","60","28","28","28","74","74","74","09","09","09","98","98","98","120","120","120","68","68","68","18","18","18"],"reinforcementCost":25},
  {"id":"ai_open_season","matchmaking":true,"baseStrategy":"ai_open_season","name":"Open Season","description":"Force enemies into contested squares before Santiago clears them.","pilot":"formation","theme":"AI Only","faceCardId":"30","displayCardIds":["39","10","31","16"],"enabled":true,"ids":["02","30","30","30","39","39","39","10","10","10","06","06","06","16","16","16","31","31","31","76","76","76","73","73","73","28","28","28","65","65","65","60","60","60","44","44","44","98","98","98"],"reinforcementCost":27},
  {"id":"ai_sanctuary","baseStrategy":"ai_sanctuary","name":"Sanctuary","description":"Use an immune high-Fate anchor as a source of recurring morale.","pilot":"formation","theme":"AI Only","faceCardId":"bh22","displayCardIds":["124","22","73","05"],"enabled":true,"ids":["bh22","bh22","bh22","124","124","124","22","22","22","06","06","06","27","27","27","07","60","60","60","28","28","28","74","74","74","09","09","09","98","98","98","05","05","05","73","73","73","141","141","141"],"reinforcementCost":19},
  {"id":"ai_afterimage","baseStrategy":"ai_afterimage","name":"Afterimage","description":"Combine supporter scaling and enemy suppression in a shared Coordinator zone.","pilot":"formation","theme":"AI Only","faceCardId":"15","displayCardIds":["10","11","68","18"],"enabled":true,"ids":["10","10","10","11","11","11","15","15","15","13","13","13","27","27","27","07","60","60","60","28","28","28","74","74","74","09","09","09","98","98","98","68","68","68","18","18","18","32","32","32"],"reinforcementCost":25},
  {"id":"ai_first_battalion","matchmaking":true,"baseStrategy":"ai_first_battalion","name":"First Battalion","description":"Establish a Fate lead with Pony before Jakob boosts successive consolidations.","pilot":"formation","theme":"AI Only","faceCardId":"bh17","displayCardIds":["124","06","73","05"],"enabled":true,"ids":["07","bh17","bh17","bh17","124","124","124","12","12","12","06","06","06","05","05","05","73","73","73","18","18","18","60","60","60","bh24","bh24","bh24","09","09","09","49","49","49","24","24","24","47","47","47"],"reinforcementCost":22},
  {"id":"ai_bronze_tide","baseStrategy":"ai_bronze_tide","name":"Bronze Tide","description":"Build a Hoplite line and grow Alexander before doubling morale damage.","theme":"AI Only","faceCardId":"35","displayCardIds":["34","29","63","05"],"enabled":true,"ids":["35","35","35","34","34","34","29","29","29","27","27","27","63","63","63","05","05","05","64","64","64","09","09","09","28","28","28","60","60","60","74","74","74","98","06","06","73","73","73","03"],"reinforcementCost":25,"pilot":"reinforcement"},
  {"id":"ai_lantern_fleet","matchmaking":true,"baseStrategy":"ai_lantern_fleet","name":"Lantern Fleet","description":"Spend fish on Fisherman consolidations and replenish the hand with boosted allies and stolen cards.","pilot":"reinforcement","theme":"AI Only","faceCardId":"110","displayCardIds":["90","48","118","32"],"enabled":true,"ids":["bh01","110","110","110","48","48","48","bh10","bh10","bh10","90","90","90","118","118","118","32","32","32","97","97","97","18","18","18","24","24","24","09","09","09","60","60","60","135","135","135","91","91","91"],"reinforcementCost":17},
  {"id":"ai_ash_library","baseStrategy":"ai_ash_library","name":"Ash Library","description":"Put Seventh Magician down before dealing direct morale damage.","theme":"AI Only","faceCardId":"121","displayCardIds":["35","08","47","73"],"enabled":true,"ids":["121","121","06","35","35","35","08","08","08","27","27","27","120","18","18","47","47","47","64","64","06","09","09","09","28","28","28","60","60","60","74","74","74","32","73","73","98","98","98","07"],"reinforcementCost":29,"pilot":"reinforcement"},
  {"id":"ai_second_sunrise","matchmaking":true,"baseStrategy":"ai_second_sunrise","name":"Second Sunrise","description":"Stock the discard with Cipher and recover high Fate with Ellie.","pilot":"reinforcement","theme":"AI Only","faceCardId":"122","displayCardIds":["126","73","124","42"],"enabled":true,"ids":["123","122","122","122","126","126","126","124","124","124","08","08","08","42","42","42","69","69","69","32","32","32","73","73","73","06","06","06","74","74","74","09","09","09","80","80","80","60","60","60"],"reinforcementCost":24},
  {"id":"ai_painted_current","matchmaking":true,"baseStrategy":"ai_painted_current","name":"Painted Current","description":"Feed Nytress with Third Great War placements, then unify a second zone for Bobby Jones.","pilot":"reinforcement","theme":"AI Only","faceCardId":"130","displayCardIds":["29","44","66","55"],"enabled":true,"ids":["07","130","130","130","55","55","55","66","66","66","29","29","29","98","98","98","25","25","25","28","28","28","73","73","73","05","05","05","24","24","24","91","91","91","68","68","68","44","44","44"],"reinforcementCost":22},
  {"id":"ai_silent_calendar","matchmaking":true,"baseStrategy":"ai_silent_calendar","name":"Silent Calendar","description":"Deny draws while Cipher thins the opposing hand.","pilot":"reinforcement","theme":"AI Only","faceCardId":"137","displayCardIds":["126","97","13","71"],"enabled":true,"ids":["56","137","137","137","126","126","126","08","08","08","13","13","13","71","71","71","97","97","97","18","18","18","69","69","69","32","32","32","09","09","09","140","140","140","60","60","60","42","42","42"],"reinforcementCost":23},
  {"id":"ai_empty_cathedral","matchmaking":true,"baseStrategy":"ai_empty_cathedral","name":"Empty Cathedral","description":"Leave empty squares around Onana and move spare allies out of its zone.","pilot":"reinforcement","theme":"AI Only","faceCardId":"136","displayCardIds":["12","02","33","54"],"enabled":true,"ids":["02","136","136","136","12","12","12","08","08","08","33","33","33","50","50","50","18","18","18","73","73","73","32","32","32","09","09","09","24","24","24","60","60","60","20","20","20","54","54","54"],"reinforcementCost":24},
  {"id":"ai_last_bell","matchmaking":true,"baseStrategy":"ai_last_bell","name":"Last Bell","description":"Hold Titan for an expensive opposing turn and use Custard to protect the recovery.","pilot":"reinforcement","theme":"AI Only","faceCardId":"127","displayCardIds":["97","123","128","141"],"enabled":true,"ids":["123","127","127","127","06","06","06","27","27","27","128","128","128","18","18","18","97","97","97","141","141","141","50","50","50","09","09","09","95","95","95","60","60","60","74","74","74","73","73","73"],"reinforcementCost":24},
  {"id":"ai_paper_trail","matchmaking":true,"baseStrategy":"ai_paper_trail","name":"Paper Trail","description":"Use Lina to bypass the Detective's cost and draw into boosted cards.","pilot":"reinforcement","theme":"AI Only","faceCardId":"125","displayCardIds":["08","03","131","75"],"enabled":true,"ids":["03","141","141","125","08","08","08","131","131","131","27","27","27","98","98","98","32","32","32","75","75","75","24","24","24","09","09","09","28","28","28","118","118","118","60","60","60","26","26","26"],"reinforcementCost":22},
  {"id":"ai_storm_dice","matchmaking":true,"baseStrategy":"ai_storm_dice","name":"Storm Dice","description":"Charge Meromero with Coordinators and protect the dice engines.","pilot":"reinforcement","theme":"AI Only","faceCardId":"134","displayCardIds":["23","109","68","06"],"enabled":true,"ids":["07","134","134","134","109","109","109","23","23","23","06","06","06","120","120","120","68","68","68","18","18","18","79","79","79","32","32","32","60","60","60","58","58","58","09","09","09","135","135","135"],"reinforcementCost":25},
  {"id":"ai_clockwork_orchard","matchmaking":true,"baseStrategy":"ai_clockwork_orchard","name":"Clockwork Orchard","description":"Start Phil and Jose early and offset upkeep with healing.","pilot":"reinforcement","theme":"AI Only","faceCardId":"46","displayCardIds":["106","141","05","33"],"enabled":true,"ids":["56","46","46","46","106","106","106","06","06","06","27","27","27","33","33","33","141","141","141","bh25","bh25","bh25","05","05","05","68","68","68","60","60","60","74","74","74","20","20","20","09","09","09"],"reinforcementCost":26},
  {"id":"ai_copper_foundry","matchmaking":true,"baseStrategy":"ai_copper_foundry","name":"Copper Foundry","description":"Turn spare fish and spent Supporters into permanent Fate for Jake.","theme":"AI Only","faceCardId":"38","displayCardIds":["110","05","73","18"],"enabled":true,"ids":["07","110","110","110","38","38","38","08","08","08","13","13","13","05","05","05","97","97","97","18","18","18","73","73","73","60","60","60","58","58","58","117","117","117","09","09","09","32","32","32"],"reinforcementCost":25,"pilot":"reinforcement"},
  {"id":"ai_winter_signal","baseStrategy":"ai_winter_signal","name":"Winter Signal","description":"Surround Felicyta and stack Coordinator auras in a second zone.","pilot":"reinforcement","theme":"AI Only","faceCardId":"01","displayCardIds":["19","15","24","68"],"enabled":true,"ids":["01","01","01","19","19","19","15","15","15","29","29","29","24","24","24","44","98","98","68","68","68","60","60","60","09","09","09","28","28","28","74","74","74","05","27","27","18","18","18","07"],"reinforcementCost":27},
  {"id":"ai_harbor_patrol","matchmaking":true,"baseStrategy":"ai_harbor_patrol","name":"Harbor Patrol","description":"Clear the contested row with Santiago, reinforce the Hoplites with Anne and send Dylan to weaken a crowded second zone.","pilot":"reinforcement","theme":"AI Only","faceCardId":"30","displayCardIds":["50","63","36","11"],"enabled":true,"ids":["123","30","30","30","13","13","13","10","10","36","11","11","11","50","50","50","16","16","16","28","28","28","60","60","60","09","09","09","63","63","63","76","76","76","20","20","20","73","73","73"],"reinforcementCost":28},
  {"id":"ai_ink_and_steel","matchmaking":true,"baseStrategy":"ai_ink_and_steel","name":"Ink and Steel","description":"Order the next draw and arm Christopher, then use Kazumi to draw empowered cards.","theme":"AI Only","faceCardId":"40","displayCardIds":["75","27","131","32"],"enabled":true,"ids":["03","40","40","40","27","27","27","48","48","48","131","131","131","32","32","32","75","75","75","05","05","05","98","98","98","09","09","09","80","80","80","bh24","bh24","bh24","60","60","60","69","69","69"],"reinforcementCost":20,"pilot":"reinforcement"},
  {"id":"ai_island_relay","matchmaking":true,"baseStrategy":"ai_island_relay","name":"Island Relay","description":"Recover Expanded Worlds allies through Cosmic GF, charge Boleslaw, then strengthen the group with Sebastyen.","theme":"AI Only","faceCardId":"86","displayCardIds":["48","83","32","120"],"enabled":true,"ids":["bh01","86","86","86","48","48","48","83","83","83","90","90","90","120","120","120","69","69","69","32","32","32","60","60","60","09","09","09","49","49","49","98","98","98","18","18","18","91","91","91"],"reinforcementCost":20,"pilot":"reinforcement"},
  {"id":"ai_hollow_crown","baseStrategy":"ai_hollow_crown","name":"Hollow Crown","description":"Stack Third Great War damage triggers before the next morale calculation.","pilot":"reinforcement","theme":"AI Only","faceCardId":"34","displayCardIds":["35","15","64","47"],"enabled":true,"ids":["34","34","34","35","35","35","15","15","15","29","29","29","47","47","47","64","64","64","05","05","05","28","28","28","09","09","09","60","60","60","68","68","68","18","18","18","74","74","74","07"],"reinforcementCost":25},
  {"id":"ai_glass_rampart","baseStrategy":"ai_glass_rampart","name":"Glass Rampart","description":"Secure one zone with Pony and use Custard to shelter a second push.","theme":"AI Only","faceCardId":"124","displayCardIds":["128","23","141","73"],"enabled":true,"ids":["124","124","124","128","27","27","23","23","23","08","08","08","141","06","06","18","18","18","32","32","32","60","60","60","09","09","09","28","28","28","74","74","74","98","98","98","73","73","73","123"],"reinforcementCost":26,"pilot":"reinforcement"},
  {"id":"ai_border_toll","matchmaking":true,"baseStrategy":"ai_border_toll","name":"Border Toll","description":"Raise enemy costs and punish Supporter buildup around Don Julio.","theme":"AI Only","faceCardId":"109","displayCardIds":["97","50","36","16"],"enabled":true,"ids":["56","109","109","109","36","36","36","27","27","27","06","06","06","97","97","97","50","50","50","16","16","16","73","73","73","18","18","18","09","09","09","71","71","71","60","60","60","114","114","114"],"reinforcementCost":26,"pilot":"reinforcement"},
  {"id":"ai_highland_chorus","matchmaking":true,"baseStrategy":"ai_highland_chorus","name":"Highland Chorus","description":"Use Cathy and Kvetka as overlapping Character and Coordinator auras for Jeremiah.","pilot":"reinforcement","theme":"AI Only","faceCardId":"57","displayCardIds":["19","23","bh05","05"],"enabled":true,"ids":["bh05","19","19","19","57","57","57","23","23","23","29","29","29","68","68","68","24","24","24","98","98","98","20","20","20","09","09","09","32","32","32","05","05","05","74","74","74","28","28","28"],"reinforcementCost":25},
  {id:'ai_oppression_old_elite',baseStrategy:'ai_oppression_old_elite',name:'Oppression of the Old Elite',
    description:'Control draws with the Old Elite, anchor Marie and Don Julio, then use Covert Operations to conceal a decisive Don Julio consolidation.',
    theme:'AI Only - Eventide Control',faceCardId:'109',displayCardIds:['36','113','bh05','115'],
    sourcePublicDeckId:'nNbfvYwsoDfnvTHQhK4lwN5a2B22_1794144503230',enabled:true,
    ids:['36','36','36','bh05','109','109','09','09','113','113','113','79','79','79','27','27','27','06','06','06','60','60','60','111','111','111','115','115','115','74','74','74','119','119','119','75','75','28','75','117']},
  {id:'ai_ai_bubble_2026',baseStrategy:'ai_ai_bubble_2026',name:'The AI Bubble of 2026',
    description:'Activate Abed before Hugh Roberts so Smart Investments doubles, then draw or recover the permanently grown cards. Emerald Eyed Children supplies free recruitment.',
    theme:'AI Only - High-T Investments',faceCardId:'bh13',displayCardIds:['bh19','bh13','27','32'],
    sourcePublicDeckId:'nNbfvYwsoDfnvTHQhK4lwN5a2B22_1794142984357',enabled:true,
    ids:['bh19','bh19','bh19','bh13','bh13','bh13','27','27','27','32','32','32','28','28','28','69','69','69','60','60','60','13','13','120','120','120','74','74','74','79','79','79','94','94','94','80','80','80','06','06']},
{"id":"ai_infantry_havano","baseStrategy":"ai_infantry_havano","name":"Infantry of Havano","description":"Custom deck","theme":"AI Only","faceCardId":"114","displayCardIds":["07","37","66","34"],"sourcePublicDeckId":"nNbfvYwsoDfnvTHQhK4lwN5a2B22_1793418513874","ids":["114","114","114","37","37","37","79","79","79","60","60","60","07","13","13","13","27","27","27","32","32","32","16","16","16","28","28","28","68","68","68","34","34","34","66","66","66","74","74","74"],"enabled":true},
{"id":"ai_el_viaje","baseStrategy":"ai_el_viaje","name":"El Viaje Del Hombre Pina","description":"Caribbea must be saved, but only the Pineapple man can do it","theme":"AI Only","faceCardId":"101","displayCardIds":["bh22","33","119","120"],"sourcePublicDeckId":"nNbfvYwsoDfnvTHQhK4lwN5a2B22_1793371018171","ids":["101","101","bh22","bh22","84","84","84","33","33","33","60","60","60","12","12","58","58","58","bh20","bh20","bh20","28","28","28","98","98","120","120","120","119","119","119","79","79","79","72","72","72","118","118"],"enabled":true},

{"id":"ai_revolutionary_oaf","baseStrategy":"ai_revolutionary_oaf","name":"The Revolutionary and the Oaf","description":"Custom deck","theme":"AI Only","faceCardId":"21","displayCardIds":["21","03","42","74"],"sourcePublicDeckId":"nNbfvYwsoDfnvTHQhK4lwN5a2B22_1791694365696","ids":["21","21","03","42","42","42","74","74","74","bh24","bh24","bh24","38","38","08","08","08","29","29","09","09","09","13","13","13","32","32","32","80","80","80","28","28","28","60","60","60","98","98","98"],"enabled":true},
{"id":"ai_black_revolution","baseStrategy":"ai_black_revolution","name":"The Black Revolution","description":"Peace is complicity, change only comes with daring endeavors","theme":"AI Only","faceCardId":"102","displayCardIds":["16","30","102","104"],"sourcePublicDeckId":"nNbfvYwsoDfnvTHQhK4lwN5a2B22_1791693555279","ids":["28","28","28","16","16","16","30","30","30","102","102","102","60","60","60","104","104","104","105","105","105","27","27","27","58","58","58","98","98","98","97","97","97","bh05","50","50","50","76","76","76"],"enabled":true},
{"id":"ai_sunset_great_lakes","name":"Sunset over the Great Lakes","faceCardId":"45","sourcePublicDeckId":"nNbfvYwsoDfnvTHQhK4lwN5a2B22_1789191956232","ids":["30","30","30","45","45","45","16","16","16","63","63","63","76","76","76","40","40","40","bh22","bh22","bh22","09","09","09","bh05","60","60","60","28","28","28","32","32","32","58","58","58","33","33","33"],"baseStrategy":"ai_sunset_great_lakes","enabled":true,"theme":"AI Only","displayCardIds":["45"]},
{"id":"ai_sad_tale","name":"The Sad Tale of a Fat Man","faceCardId":"bh17","sourcePublicDeckId":"nNbfvYwsoDfnvTHQhK4lwN5a2B22_1789191913167","ids":["82","91","bh17","bh17","bh17","07","48","48","48","27","27","27","60","60","60","28","28","28","09","09","09","98","98","98","75","75","75","32","32","32","74","43","43","43","66","66","66","04","04","04"],"baseStrategy":"ai_sad_tale","enabled":true,"theme":"AI Only","displayCardIds":["bh17"]},
  {
    id:'ai_perez_stratagem', baseStrategy:'ai_perez_stratagem', name:'The Perez Stratagem',
    description:'Use Isaac Perez to permanently grow a low-cost supporter formation, then convert adjacency and draw bodies into efficient zone control.',
    theme:'AI Only - Perez Space Control', faceCardId:'22', displayCardIds:['22','44','95','82'], enabled:true,
    sourcePublicDeckId:'nNbfvYwsoDfnvTHQhK4lwN5a2B22_1789178639525',
    ids:['28','28','28','44','44','44','60','60','60','74','74','74','80','91','95','95','95','05','05','05','bh24','bh24','bh24','13','13','13','22','22','22','27','27','27','07','11','11','11','40','40','40','82']
  },
  {
    id:'ai_pierogi_barrage', baseStrategy:'ai_pierogi_barrage', name:'Pierogi Barrage',
    description:'Deny open space with Anicka, Berkeley Homeless, and Wojciech while building a populated Agent-K zone for Dauntless Achille tokens.',
    theme:'AI Only - Space Denial and Pierogi', faceCardId:'81', displayCardIds:['81','bh01','62','bh07'], enabled:true,
    sourcePublicDeckId:'nNbfvYwsoDfnvTHQhK4lwN5a2B22_1789178639201',
    ids:['16','16','16','18','18','18','28','28','28','60','60','60','62','62','62','68','68','68','97','97','97','98','98','90','90','06','06','81','81','81','bh06','bh06','bh06','30','30','30','bh01','bh07','bh07','bh07']
  },
  {
    id:'ai_real_estate', baseStrategy:'ai_real_estate', name:'Not so Free Real Estate',
    description:'Deny enemy space with Carolyn and Zoe, clear supporters with Alondra, and recycle spent search characters through Irvine.',
    theme:'AI Only - Space Denial', faceCardId:'17', displayCardIds:['17','04','14','49'], enabled:true,
    sourcePublicDeckId:'nNbfvYwsoDfnvTHQhK4lwN5a2B22_1789132171787',
    ids:['17','17','17','04','04','04','06','06','06','75','75','75','27','27','27','98','98','98','28','28','28','bh05','48','48','48','09','09','09','49','49','49','60','60','60','14','14','14','32','32','32']
  },
  {
    id:'ai_no_cards_sleeve', baseStrategy:'ai_no_cards_sleeve', name:"I've got no Cards up my Sleeve",
    description:'Steal and disrupt opposing resources, recycle Robo, and convert a wide supporter board into Rozsi Youth scaling.',
    theme:'AI Only - Hand Disruption', faceCardId:'72', displayCardIds:['72','88','99','71'], enabled:true,
    sourcePublicDeckId:'nNbfvYwsoDfnvTHQhK4lwN5a2B22_1789130712744',
    ids:['07','67','67','67','72','72','72','58','58','58','13','13','13','60','60','60','27','27','27','32','32','88','88','88','99','99','74','74','74','28','28','28','71','71','71','75','75','82','91','75']
  },
  {
    id:'ai_snowball_fight', baseStrategy:'ai_snowball_fight', name:'Snowball Fight!!!',
    description:'Build repeatable Youth reductions into Jimmy, protect engines with Havano, and search timely disruption.',
    theme:'AI Only - Reduction Engines', faceCardId:'93', displayCardIds:['93','41','37','84'], enabled:true,
    sourcePublicDeckId:'nNbfvYwsoDfnvTHQhK4lwN5a2B22_1789129285122',
    ids:['bh05','93','93','93','37','37','37','79','79','79','60','60','60','13','13','13','82','98','98','74','74','74','41','41','41','28','28','28','58','58','58','18','18','18','84','84','84','72','72','72']
  },
  {
    id:'ai_adjacency_agency', baseStrategy:'ai_adjacency_agency', name:'Adjacency with Agency',
    description:'Fund adjacent formations with Ralph, amplify them with University Felicyta, and recover Morale with Jaime.',
    theme:'AI Only - Adjacency Formation', faceCardId:'01', displayCardIds:['01','bh11','24','bh22'], enabled:true,
    sourcePublicDeckId:'nNbfvYwsoDfnvTHQhK4lwN5a2B22_1789126603472',
    ids:['bh11','01','01','01','bh12','bh12','bh12','24','24','24','44','44','44','28','28','28','60','60','60','79','79','79','98','98','98','68','68','68','29','29','29','27','27','09','09','09','91','82','bh22','bh22']
  },
  {
    id:'ai_classic_coordinators', baseStrategy:'ai_classic_coordinators', name:'Classic Coordinator Assault',
    description:'Start Zsofia before coordinator development, amplify auras, and use Irvine to fund the formation with spent search bodies.',
    theme:'AI Only - Coordinator Growth', faceCardId:'15', displayCardIds:['15','19','57','23'], enabled:true,
    sourcePublicDeckId:'nNbfvYwsoDfnvTHQhK4lwN5a2B22_1789043862463',
    ids:['23','23','57','57','15','15','15','68','68','68','19','19','28','28','28','60','60','60','09','09','09','27','27','27','29','29','29','32','32','75','75','75','49','49','49','24','24','24','98','98']
  },
  {
    id: 'ai_marine_jake', baseStrategy: 'ai_marine_jake',
    name: 'Fat Fucking Pig (Marine Variation)',
    description: 'Grow Jake by consuming spent supporters, recycle Marine disruption, protect Jake and finish with Howard.',
    theme: 'AI Only - Marine Recycling', faceCardId: '38',
    displayCardIds: ['03','08','18','58'],
    ids: ['38','38','38','08','08','08','03','27','27','27','32','32','32','58','58','58','18','18','18','60','60','60','13','13','13','79','79','79','12','12','28','28','28','97','97','97','71','71','74','74'],
    enabled: true, sourcePublicDeckId: 'nNbfvYwsoDfnvTHQhK4lwN5a2B22_1789043897082'
  },
  {
    id: 'ai_indie_album', baseStrategy: 'ai_indie_album',
    name: "An Indie Czech Girl's Album Debut",
    description: 'Fund Abed, Ukulele and Achille together, then consolidate Adaptive tokens without breaking the Ballad bonus.',
    theme: 'AI Only - Ukulele Burst', faceCardId: '87',
    displayCardIds: ['87','bh19','bh06','74'],
    ids: ['87','87','87','bh19','bh19','bh19','bh06','bh06','bh06','74','74','74','07','60','60','60','27','27','27','32','32','32','42','42','42','98','98','98','75','75','75','80','80','80','28','28','28','bh24','bh24','bh24'],
    enabled: true, sourcePublicDeckId: 'nNbfvYwsoDfnvTHQhK4lwN5a2B22_1789046089589'
  },
  {
    id: 'ai_test_of_time',
    baseStrategy: 'ai_test_of_time',
    name: 'The Test of Time',
    description: 'Establish Phil and Specter, extend the match when your growth engines benefit most, and protect their long-term Fate advantage.',
    theme: 'AI Only - Time and Growth',
    faceCardId: '46',
    displayCardIds: ['46','95','bh20','bh25'],
    ids: ['08','08','08','46','46','46','95','95','95','06','06','06','27','27','27','bh20','bh20','bh20','60','60','60','28','28','28','94','98','98','09','09','75','75','bh05','bh25','bh25','48','74','74','74','bh25','98'],
    enabled: true,
    sourcePublicDeckId: 'nNbfvYwsoDfnvTHQhK4lwN5a2B22_1788867853377'
  },
  {
    id: 'ai_zsofias_patience',
    baseStrategy: 'ai_zsofias_patience',
    name: "Zsofia's Patience",
    description: 'Fund one Abed and Howard together around Zsofia by turn ten, focus Fate gains on her, protect her with Havano, then recycle Cook Islands Duelist.',
    theme: 'AI Only - Zsofia Burst and Morale',
    faceCardId: '89',
    displayCardIds: ['89','bh19','03','64','79'],
    ids: ['84','84','84','98','98','09','09','09','bh19','bh19','89','03','64','64','64','28','28','28','60','60','60','58','58','58','79','79','79','72','72','72','05','05','05','73','73','73','74','74','74','bh19'],
    enabled: true,
    sourcePublicDeckId: 'nNbfvYwsoDfnvTHQhK4lwN5a2B22_1788955109564'
  },
  {
    id: 'ai_public_wintertide',
    baseStrategy: 'ai_public_wintertide',
    name: 'Wintertide',
    description: 'Search Felicyta Youth to establish Snow on the Carpathians, then use Taylor and youth families to build two winning zones while preserving space.',
    theme: 'AI Only - Snow and Youth Families',
    faceCardId: '100',
    displayCardIds: ['82','84','89','88'],
    ids: ['82','84','84','84','89','89','89','88','88','88','60','60','60','28','28','28','97','97','97','100','100','92','92','09','09','09','06','06','74','74','74','98','98','75','75','bh05','58','58','58','91'],
    enabled: true,
    sourcePublicDeckId: 'nNbfvYwsoDfnvTHQhK4lwN5a2B22_1789128126940'
  },
  {
    id: 'ai_endless_sea',
    baseStrategy: 'ai_endless_sea',
    name: 'The Endless Seas',
    description: 'Build a wide Eventide supporter field, use Pirate searches to extend development, and patiently save Li-Hua activations for a large payoff. Protect the swarm with Colombo Thug, Morale recovery and Havano.',
    theme: 'AI Only - Eventide Supporter Swarm',
    faceCardId: 'bh16',
    displayCardIds: ['74','31','bh04','30'],
    ids: ['bh16','bh16','bh16','74','74','74','06','06','06','27','27','27','75','75','75','79','79','79','31','31','31','30','30','30','28','28','28','bh04','bh04','bh04','53','53','53','52','52','52','02','33','33','33'],
    enabled: true,
    sourcePublicDeckId: 'nNbfvYwsoDfnvTHQhK4lwN5a2B22_1791360504856'
  },
  {
    "id": "ai_last_mohicans_ledger",
    "baseStrategy": "ai_last_mohicans_ledger",
    "name": "The Last Mohican's Ledger",
    "description": "Develop cheap search and draw, fund a single Chingachlook removal play, and use Jaime and recovery to sustain the Morale cost. Additional finishers are replacements, not a required three-card engine.",
    "theme": "AI Only - Morale Investment",
    "faceCardId": "45",
    "displayCardIds": [
      "45",
      "27",
      "06",
      "bh22",
      "09",
      "32",
      "74"
    ],
    "ids": [
      "60",
      "60",
      "60",
      "28",
      "28",
      "28",
      "79",
      "79",
      "79",
      "18",
      "18",
      "18",
      "07",
      "45",
      "45",
      "27",
      "27",
      "27",
      "06",
      "06",
      "bh22",
      "bh22",
      "09",
      "09",
      "09",
      "32",
      "32",
      "32",
      "74",
      "74",
      "74",
      "98",
      "98",
      "98",
      "33",
      "33",
      "33",
      "20",
      "20",
      "20"
    ],
    "reinforcementCost": 16,
    "enabled": false
  },
  {
    "id": "ai_hellenic_heartbreaker",
    "baseStrategy": "ai_hellenic_heartbreaker",
    "name": "Hellenic Heartbreaker",
    "description": "Build Alexander through affordable reinforcement and Isaac buffs. Howard is an optional finisher; Marines and Havano protect the pressure plan while South Wind buys a calculation.",
    "theme": "AI Only - Alexander Fate Engine",
    "faceCardId": "35",
    "displayCardIds": [
      "35",
      "22",
      "27",
      "09",
      "32",
      "74",
      "98"
    ],
    "ids": [
      "60",
      "60",
      "60",
      "28",
      "28",
      "28",
      "79",
      "79",
      "79",
      "18",
      "18",
      "18",
      "03",
      "35",
      "35",
      "35",
      "22",
      "22",
      "22",
      "27",
      "27",
      "27",
      "09",
      "09",
      "09",
      "32",
      "32",
      "32",
      "74",
      "74",
      "74",
      "98",
      "98",
      "98",
      "05",
      "05",
      "05",
      "20",
      "20",
      "20"
    ],
    "reinforcementCost": 17,
    "enabled": false
  },
  {
    "id": "ai_hungarian_war_dance",
    "baseStrategy": "ai_hungarian_war_dance",
    "name": "Hungarian War Dance",
    "description": "Search Rozsi, develop a supporter formation, and use Mark Menz to unify its affiliation. Win through repeated pressure and disruptive supporters without requiring Duncan alongside the engine.",
    "theme": "AI Only - Affiliation Pressure",
    "faceCardId": "34",
    "displayCardIds": [
      "34",
      "66",
      "29",
      "32",
      "74",
      "98",
      "25"
    ],
    "ids": [
      "60",
      "60",
      "60",
      "28",
      "28",
      "28",
      "79",
      "79",
      "79",
      "18",
      "18",
      "18",
      "07",
      "34",
      "34",
      "34",
      "66",
      "66",
      "66",
      "29",
      "29",
      "29",
      "32",
      "32",
      "32",
      "74",
      "74",
      "74",
      "98",
      "98",
      "98",
      "25",
      "25",
      "25",
      "44",
      "44",
      "44",
      "68",
      "68",
      "68"
    ],
    "reinforcementCost": 13,
    "enabled": false
  },
  {
    "id": "ai_great_oak_salvo",
    "baseStrategy": "ai_great_oak_salvo",
    "name": "Great Oak Salvo",
    "description": "Search and recur Great Oak Infantry for direct Morale damage while cheap draw sustains the hand. Alexander adds a separate clock; Jaime and South Wind support selective recursion rather than unlimited Morale spending.",
    "theme": "AI Only - Recursive Morale Damage",
    "faceCardId": "47",
    "displayCardIds": [
      "35",
      "27",
      "06",
      "bh22",
      "32",
      "74",
      "98"
    ],
    "ids": [
      "60",
      "60",
      "60",
      "28",
      "28",
      "28",
      "79",
      "79",
      "79",
      "18",
      "18",
      "18",
      "07",
      "35",
      "35",
      "27",
      "27",
      "27",
      "06",
      "06",
      "bh22",
      "bh22",
      "32",
      "32",
      "32",
      "74",
      "74",
      "74",
      "98",
      "98",
      "98",
      "47",
      "47",
      "47",
      "58",
      "58",
      "58",
      "20",
      "20",
      "20"
    ],
    "reinforcementCost": 16,
    "enabled": false
  },
  {
    "id": "ai_adjacency_doctrine",
    "enabled": false,
    "baseStrategy": "ai_adjacency_doctrine",
    "name": "Adjacency Doctrine",
    "description": "Develop a cheap supporter formation, then add Felicyta and University Felicyta when adjacency already offers value. Avoid the former multiple-Dauntless setup; interaction remains available throughout development.",
    "theme": "AI Only - Formation Geometry",
    "faceCardId": "01",
    "displayCardIds": [
      "01",
      "bh11",
      "27",
      "09",
      "32",
      "74",
      "98"
    ],
    "ids": [
      "60",
      "60",
      "60",
      "28",
      "28",
      "28",
      "79",
      "79",
      "79",
      "18",
      "18",
      "18",
      "07",
      "01",
      "01",
      "01",
      "bh11",
      "bh11",
      "bh11",
      "27",
      "27",
      "27",
      "09",
      "09",
      "09",
      "32",
      "32",
      "32",
      "74",
      "74",
      "74",
      "98",
      "98",
      "98",
      "25",
      "25",
      "25",
      "44",
      "44",
      "44"
    ],
    "reinforcementCost": 19
  },
  {
    "id": "ai_safe_row_sanctuary",
    "baseStrategy": "ai_safe_row_sanctuary",
    "name": "Safe-Row Sanctuary",
    "description": "Use Anicka to open discounted development, Louis to empower arrivals, and Jaime to turn one established safe-row threat into recovery. Search Cathy when the character formation supports her aura.",
    "theme": "AI Only - Safe-Row Fortress",
    "faceCardId": "bh22",
    "displayCardIds": [
      "bh12",
      "bh22",
      "23",
      "09",
      "32",
      "74",
      "98"
    ],
    "reinforcementCost": 18,
    "ids": [
      "60",
      "60",
      "60",
      "28",
      "28",
      "28",
      "79",
      "79",
      "79",
      "18",
      "18",
      "18",
      "02",
      "bh12",
      "bh12",
      "bh12",
      "bh22",
      "bh22",
      "bh22",
      "23",
      "23",
      "23",
      "09",
      "09",
      "09",
      "32",
      "32",
      "32",
      "74",
      "74",
      "74",
      "98",
      "98",
      "98",
      "59",
      "59",
      "59",
      "68",
      "68",
      "68"
    ],
    "enabled": false
  },
  {
    "id": "ai_reinforcement_exchange",
    "baseStrategy": "ai_reinforcement_exchange",
    "name": "Reinforcement Exchange",
    "description": "Develop real reinforcement before committing Alondra or Henry. Cheap initiators supply access and can later be recycled through Irvine; Ralph and United Nations support the expensive threats.",
    "theme": "AI Only - Reinforcement Economy",
    "faceCardId": "14",
    "displayCardIds": [
      "14",
      "21",
      "27",
      "06",
      "09",
      "24",
      "49"
    ],
    "reinforcementCost": 20,
    "ids": [
      "60",
      "60",
      "60",
      "28",
      "28",
      "28",
      "79",
      "79",
      "79",
      "18",
      "18",
      "18",
      "07",
      "14",
      "14",
      "21",
      "21",
      "27",
      "27",
      "27",
      "06",
      "06",
      "09",
      "09",
      "09",
      "24",
      "24",
      "24",
      "49",
      "49",
      "49",
      "32",
      "32",
      "32",
      "74",
      "74",
      "74",
      "98",
      "98",
      "98"
    ],
    "enabled": false
  },
  {
    "id": "ai_alpine_furnace",
    "baseStrategy": "ai_alpine_furnace",
    "name": "ALPINE Consolidation Engine",
    "description": "Build reinforcement and draw first, then activate the Ukulele sequence only when several consolidations are affordable. ALPINE Expeditionary and Isaac provide permanent gains without requiring multiple four-cost finishers.",
    "theme": "AI Only - Permanent Consolidation",
    "faceCardId": "73",
    "displayCardIds": [
      "22",
      "27",
      "87",
      "09",
      "32",
      "74",
      "98"
    ],
    "reinforcementCost": 14,
    "ids": [
      "60",
      "60",
      "60",
      "28",
      "28",
      "28",
      "79",
      "79",
      "79",
      "18",
      "18",
      "18",
      "03",
      "22",
      "22",
      "22",
      "27",
      "27",
      "27",
      "87",
      "87",
      "87",
      "09",
      "09",
      "09",
      "32",
      "32",
      "32",
      "74",
      "74",
      "74",
      "98",
      "98",
      "98",
      "73",
      "73",
      "73",
      "05",
      "05",
      "05"
    ],
    "enabled": false
  },
  {
    "id": "ai_alpine_iron_line",
    "baseStrategy": "ai_alpine_iron_line",
    "name": "ALPINE Iron Line",
    "description": "Use immutable ALPINE Infantry for immediate zone pressure and Berkeley denial to protect tempo. Other supporters fund cheap characters; ALPINE Infantry is never counted as reinforcement or a buff target.",
    "theme": "AI Only - Immutable Zone Tempo",
    "faceCardId": "76",
    "displayCardIds": [
      "27",
      "22",
      "bh22",
      "09",
      "32",
      "74",
      "98"
    ],
    "reinforcementCost": 13,
    "ids": [
      "60",
      "60",
      "60",
      "28",
      "28",
      "28",
      "79",
      "79",
      "79",
      "18",
      "18",
      "18",
      "07",
      "27",
      "27",
      "27",
      "22",
      "22",
      "22",
      "bh22",
      "bh22",
      "bh22",
      "09",
      "09",
      "09",
      "32",
      "32",
      "32",
      "74",
      "74",
      "74",
      "98",
      "98",
      "98",
      "76",
      "76",
      "76",
      "50",
      "50",
      "50"
    ],
    "enabled": false
  },
  {
    "id": "ai_eventide_blockade",
    "baseStrategy": "ai_eventide_blockade",
    "name": "Eventide Blockade",
    "description": "Establish Anne-led supporters, then use Alondra selectively to close contested lanes. Colombo and Berkeley attack opposing development; affordable access replaces the separate Chingachlook package.",
    "theme": "AI Only - Lane Denial",
    "faceCardId": "11",
    "displayCardIds": [
      "11",
      "14",
      "06",
      "27",
      "09",
      "32",
      "74"
    ],
    "reinforcementCost": 21,
    "ids": [
      "60",
      "60",
      "60",
      "28",
      "28",
      "28",
      "79",
      "79",
      "79",
      "18",
      "18",
      "18",
      "02",
      "11",
      "11",
      "11",
      "14",
      "14",
      "06",
      "06",
      "27",
      "27",
      "09",
      "09",
      "09",
      "32",
      "32",
      "32",
      "74",
      "74",
      "74",
      "98",
      "98",
      "98",
      "53",
      "53",
      "53",
      "50",
      "50",
      "50"
    ],
    "enabled": false
  },
  {
    "id": "ai_hand_quarantine",
    "baseStrategy": "ai_hand_quarantine",
    "name": "Hand Quarantine",
    "description": "Combine Ali hand pressure with theft, Guerilla filtering and cheap negation. Kazumi and Jorge sustain access; win through board development while disrupting the opponent rather than filling the deck with slow hand attacks.",
    "theme": "AI Only - Hand Denial",
    "faceCardId": "bh03",
    "displayCardIds": [
      "bh03",
      "27",
      "06",
      "67",
      "32",
      "74",
      "98"
    ],
    "ids": [
      "60",
      "60",
      "60",
      "28",
      "28",
      "28",
      "79",
      "79",
      "79",
      "18",
      "18",
      "18",
      "56",
      "bh03",
      "bh03",
      "27",
      "27",
      "27",
      "06",
      "06",
      "67",
      "67",
      "32",
      "32",
      "32",
      "74",
      "74",
      "74",
      "98",
      "98",
      "98",
      "70",
      "70",
      "70",
      "72",
      "72",
      "72",
      "42",
      "42",
      "42"
    ],
    "reinforcementCost": 15,
    "enabled": false
  },
  {
    "id": "ai_high_t_draw_mill",
    "baseStrategy": "ai_high_t_draw_mill",
    "name": "High-T Draw Mill",
    "description": "Use Lina to set Joie directly from deck or discard. Establish a populated zone before chaining draw effects; Panacea cashes in past triggers, while Hsei-Ling is optional rather than another prerequisite.",
    "theme": "AI Only - Draw and Permanent Fate",
    "faceCardId": "bh02",
    "displayCardIds": [
      "bh02",
      "08",
      "27",
      "bh15",
      "09",
      "32",
      "42"
    ],
    "ids": [
      "60",
      "60",
      "60",
      "28",
      "28",
      "28",
      "79",
      "79",
      "79",
      "18",
      "18",
      "18",
      "07",
      "bh02",
      "bh02",
      "08",
      "08",
      "08",
      "27",
      "27",
      "27",
      "bh15",
      "09",
      "09",
      "09",
      "32",
      "32",
      "32",
      "42",
      "42",
      "42",
      "74",
      "74",
      "74",
      "98",
      "98",
      "98",
      "bh23",
      "bh23",
      "bh23"
    ],
    "reinforcementCost": 20,
    "enabled": false
  },
  {
    "id": "ai_university_counterbattery",
    "baseStrategy": "ai_university_counterbattery",
    "name": "Mischievious Activities",
    "description": "Compress the deck with Skier, draw into Jorge and University Maja, then disrupt with Secules, Lydia, Marines and Havano. Build a surviving Maja formation and cash in its trigger history with Panacea.",
    "theme": "AI Only - Suppression Formation",
    "faceCardId": "bh08",
    "displayCardIds": [
      "bh08",
      "67",
      "79",
      "56",
      "18"
    ],
    "ids": [
      "bh08",
      "bh08",
      "60",
      "60",
      "60",
      "28",
      "28",
      "28",
      "74",
      "74",
      "74",
      "67",
      "67",
      "67",
      "79",
      "79",
      "79",
      "32",
      "18",
      "18",
      "18",
      "06",
      "06",
      "06",
      "27",
      "27",
      "27",
      "09",
      "09",
      "98",
      "98",
      "98",
      "56",
      "bh25",
      "32",
      "bh23",
      "bh23",
      "bh23",
      "bh25",
      "bh25"
    ],
    "reinforcementCost": 19,
    "enabled": true,
    "sourcePublicDeckId": "nNbfvYwsoDfnvTHQhK4lwN5a2B22_1788692464430"
  },
  {
    "id": "ai_selva_tidal_strike",
    "baseStrategy": "ai_selva_tidal_strike",
    "name": "Selva Tidal Strike",
    "description": "Use cheap access to find Selva Anicka for a board-breaking reduction when targets justify the cost. Li-Hua is a secondary Eventide payoff; supporter denial buys time without demanding a large character assembly.",
    "theme": "AI Only - Eventide Tempo",
    "faceCardId": "bh04",
    "displayCardIds": [
      "bh04",
      "06",
      "27",
      "bh16",
      "09",
      "32",
      "74"
    ],
    "ids": [
      "60",
      "60",
      "60",
      "28",
      "28",
      "28",
      "79",
      "79",
      "79",
      "18",
      "18",
      "18",
      "02",
      "bh04",
      "bh04",
      "06",
      "06",
      "06",
      "27",
      "27",
      "bh16",
      "bh16",
      "09",
      "09",
      "09",
      "32",
      "32",
      "32",
      "74",
      "74",
      "74",
      "98",
      "98",
      "98",
      "50",
      "50",
      "50",
      "53",
      "53",
      "53"
    ],
    "reinforcementCost": 22,
    "enabled": false
  },
  {
    "id": "ai_crown_of_five",
    "baseStrategy": "ai_crown_of_five",
    "name": "Crown of Five",
    "description": "Build a supporter-funded Coordinator court with Kvetka, Zsofia and Duncan. High Schooler finds the needed aura; the deck no longer requires five different expensive Coordinators to become functional.",
    "theme": "AI Only - Royal Reinforcement",
    "faceCardId": "77",
    "displayCardIds": [
      "19",
      "15",
      "77",
      "09",
      "24",
      "32",
      "74"
    ],
    "ids": [
      "60",
      "60",
      "60",
      "28",
      "28",
      "28",
      "79",
      "79",
      "79",
      "18",
      "18",
      "18",
      "07",
      "19",
      "19",
      "19",
      "15",
      "15",
      "15",
      "77",
      "77",
      "77",
      "09",
      "09",
      "09",
      "24",
      "24",
      "24",
      "32",
      "32",
      "32",
      "74",
      "74",
      "74",
      "98",
      "98",
      "98",
      "68",
      "68",
      "68"
    ],
    "reinforcementCost": 22,
    "enabled": false
  },
  {
    "id": "ai_snowball_fight_club",
    "baseStrategy": "ai_snowball_fight_club",
    "name": "Snowball Fight Club",
    "description": "Find Jimmy through Lina and Wodny Potok Youth through supporter search. Repeated Snowball activations and Fusilier copies grow Jimmy while weakening opposing formations; Taylor supplies flexible access or redundancy.",
    "theme": "AI Only - Repeated Fate Reduction",
    "faceCardId": "93",
    "displayCardIds": [
      "41",
      "08",
      "48",
      "27",
      "32",
      "74",
      "98"
    ],
    "ids": [
      "60",
      "60",
      "60",
      "28",
      "28",
      "28",
      "79",
      "79",
      "79",
      "18",
      "18",
      "18",
      "bh05",
      "41",
      "41",
      "08",
      "08",
      "08",
      "48",
      "48",
      "27",
      "27",
      "32",
      "32",
      "32",
      "74",
      "74",
      "74",
      "98",
      "98",
      "98",
      "93",
      "93",
      "93",
      "37",
      "37",
      "37",
      "31",
      "31",
      "31"
    ],
    "reinforcementCost": 17,
    "enabled": false
  },
  {
    "id": "ai_wintertide_family_reunion",
    "baseStrategy": "ai_wintertide_family_reunion",
    "name": "Wintertide Family Reunion",
    "description": "Develop an affordable board before changing to Snow. Youth Rozsi enables the Blame Game conversion; convert established supporters into character reinforcement for Wintertide, with Kvetka supplying a separate free Expanded Worlds character route.",
    "theme": "AI Only - Snow Character Conversion",
    "faceCardId": "100",
    "displayCardIds": [
      "99",
      "100",
      "88",
      "82",
      "09",
      "32",
      "74"
    ],
    "ids": [
      "60",
      "60",
      "60",
      "28",
      "28",
      "28",
      "79",
      "79",
      "79",
      "18",
      "18",
      "18",
      "02",
      "99",
      "99",
      "100",
      "100",
      "88",
      "88",
      "82",
      "84",
      "90",
      "09",
      "09",
      "09",
      "32",
      "32",
      "32",
      "74",
      "74",
      "74",
      "98",
      "98",
      "98",
      "95",
      "95",
      "95",
      "97",
      "97",
      "97"
    ],
    "reinforcementCost": 26,
    "enabled": false
  },
  {"id":"ai_iron_orchard","baseStrategy":"ai_iron_orchard","name":"Iron Orchard","description":"Hold a lane with Pony while Anne raises the Fate of the Supporters left behind.","pilot":"league","theme":"AI Only","faceCardId":"124","displayCardIds":["11","06","68","16"],"enabled":true,"ids":["07","124","124","124","11","11","18","27","27","27","06","06","06","61","61","61","28","28","28","98","98","98","09","09","09","74","74","74","68","68","68","16","16","16","73","73","73","32","32","32"],"reinforcementCost":23,"generation":1,"tactic":"marble_siege"},
  {"id":"ai_grey_tide","matchmaking":true,"baseStrategy":"ai_grey_tide","name":"Grey Tide","description":"Boost Alexander with Isaac and the 17th British, then double the next Morale hit.","pilot":"league","theme":"AI Only","faceCardId":"35","displayCardIds":["73","05","22","12"],"enabled":true,"ids":["07","35","35","35","22","22","22","12","12","12","06","06","06","05","05","05","47","47","47","64","64","64","73","73","73","09","09","09","20","20","20","98","98","98","58","58","58","60","60","60"],"reinforcementCost":19,"generation":1,"tactic":"double_exposure"},
  {"id":"ai_blind_crossing","baseStrategy":"ai_blind_crossing","name":"Blind Crossing","description":"Weaken a Character with Maria before Cipher strips cards from the opposing hand.","pilot":"league","theme":"AI Only","faceCardId":"126","displayCardIds":["137","27","16","32"],"enabled":true,"ids":["07","126","126","126","137","137","137","61","61","61","27","27","27","06","06","06","28","28","28","98","98","98","09","09","09","74","74","74","16","16","16","32","32","32","60","60","60","47","47","47"],"reinforcementCost":25,"generation":1,"tactic":"cut_supply"},
  {"id":"ai_northbound","baseStrategy":"ai_northbound","name":"Northbound","description":"Use Johnathan to refill Anne’s zone after consolidating Pony.","pilot":"league","theme":"AI Only","faceCardId":"11","displayCardIds":["13","06","68","59"],"enabled":true,"ids":["07","11","11","11","13","13","13","27","27","27","06","06","06","124","124","18","28","28","28","98","98","98","09","09","09","74","74","74","68","68","68","59","59","59","32","32","32","16","16","16"],"reinforcementCost":20,"generation":1,"tactic":"marble_siege"},
  {"id":"ai_walled_garden","baseStrategy":"ai_walled_garden","name":"Walled Garden","description":"Put Pony in the safe row and let Jaime turn its Fate into recurring recovery.","pilot":"league","theme":"AI Only","faceCardId":"124","displayCardIds":["bh22","06","33","68"],"enabled":true,"ids":["07","124","124","124","bh22","bh22","bh22","27","27","27","06","06","06","11","16","18","28","28","28","98","98","98","09","09","09","74","74","74","33","33","33","68","68","68","73","73","73","60","60","60"],"reinforcementCost":18,"generation":1,"tactic":"sanctuary"},
  {"id":"ai_banked_fire","baseStrategy":"ai_banked_fire","name":"Banked Fire","description":"Protect Alexander with Makenna and keep Great Oak ready for the last calculation.","pilot":"league","theme":"AI Only","faceCardId":"35","displayCardIds":["12","06","47","05"],"enabled":true,"ids":["07","35","35","35","12","12","12","22","22","22","06","06","06","27","27","27","28","28","28","98","98","98","09","09","09","74","74","74","47","47","47","05","05","05","60","60","60","33","33","33"],"reinforcementCost":22,"generation":1,"tactic":"ember_guard"},
  {"id":"ai_night_watch","baseStrategy":"ai_night_watch","name":"Night Watch","description":"Stack opposing cards under Post-Modernist Dylan and shut off their escape route.","pilot":"league","theme":"AI Only","faceCardId":"10","displayCardIds":["39","06","31","50"],"enabled":true,"ids":["07","10","10","10","39","39","18","27","27","27","06","06","06","61","61","61","28","28","28","98","98","98","09","09","09","74","74","74","31","31","31","50","50","50","16","16","16","32","32","32"],"reinforcementCost":23,"generation":1,"tactic":"quiet_occupation"},
  {"id":"ai_white_pines","baseStrategy":"ai_white_pines","name":"White Pines","description":"Have Cipher bury Pony so Sharia can bring it straight back.","pilot":"league","theme":"AI Only","faceCardId":"124","displayCardIds":["122","27","32","73"],"enabled":true,"ids":["07","124","124","124","122","47","18","126","126","126","27","27","27","06","06","06","28","28","28","98","98","98","09","09","09","74","74","74","32","32","32","73","73","73","60","60","60","16","16","16"],"reinforcementCost":17,"generation":1,"tactic":"second_wind"},
  {"id":"ai_harbour_lights","baseStrategy":"ai_harbour_lights","name":"Harbour Lights","description":"Build Anne’s front with Fish from Sebastián and attack Morale with Alexander.","pilot":"league","theme":"AI Only","faceCardId":"110","displayCardIds":["11","06","68","73"],"enabled":true,"ids":["07","110","110","110","11","11","11","27","27","27","06","06","06","35","35","18","28","28","28","98","98","98","09","09","09","74","74","74","68","68","68","73","73","73","32","32","32","47","47","47"],"reinforcementCost":25,"generation":1,"tactic":"ballast"},
  {"id":"ai_last_tram","baseStrategy":"ai_last_tram","name":"Last Tram","description":"Establish Joie before drawing with Kazumi. Use Christophe to strengthen the next draw.","pilot":"league","theme":"AI Only","faceCardId":"bh02","displayCardIds":["40","27","68","32"],"enabled":true,"ids":["07","bh02","bh02","bh02","40","40","18","124","124","124","27","27","27","06","06","06","28","28","28","98","98","98","09","09","09","74","74","74","68","68","68","32","32","32","73","73","73","60","60","16"],"reinforcementCost":23,"generation":1,"tactic":"sun_dial"},
  {"id":"ai_low_cloud","baseStrategy":"ai_low_cloud","name":"Low Cloud","description":"Cut the opponent’s hand with Cipher, deny a draw, then take a second lane with Pony.","pilot":"league","theme":"AI Only","faceCardId":"126","displayCardIds":["61","06","32","16"],"enabled":true,"ids":["07","126","126","126","61","61","61","137","33","18","06","06","06","124","124","124","28","28","28","98","98","98","09","09","09","74","74","74","32","32","32","16","16","16","47","47","47","60","60","60"],"reinforcementCost":22,"generation":1,"tactic":"cut_supply"},
  {"id":"ai_redoubt","baseStrategy":"ai_redoubt","name":"Redoubt","description":"Put Anne behind a broad line and send Dylan where the enemy is most crowded.","pilot":"league","theme":"AI Only","faceCardId":"11","displayCardIds":["10","27","68","16"],"enabled":true,"ids":["07","11","11","11","10","10","10","13","13","13","27","27","27","06","06","06","28","28","28","98","98","98","09","09","09","74","74","74","68","68","68","16","16","16","59","59","59","18","18","18"],"reinforcementCost":22,"generation":1,"tactic":"marble_siege"},
  {"id":"ai_salt_wind","baseStrategy":"ai_salt_wind","name":"Salt Wind","description":"Consolidate beside Mikanchan and Sebastián to put birds in their hand and Fish in yours.","pilot":"league","theme":"AI Only","faceCardId":"138","displayCardIds":["110","06","68","32"],"enabled":true,"ids":["07","138","138","138","110","110","18","27","27","27","06","06","06","124","124","124","28","28","28","98","98","98","09","09","09","74","74","74","68","68","68","32","32","32","73","73","73","16","16","16"],"reinforcementCost":26,"generation":1,"tactic":"night_ferry"},
  {"id":"ai_winter_wheat","matchmaking":true,"baseStrategy":"ai_winter_wheat","name":"Winter Wheat","description":"Avoid draw effects and preserve Zsofia’s bonus while Sebastyen builds a second front.","pilot":"league","theme":"AI Only","faceCardId":"89","displayCardIds":["84","83","90","91"],"enabled":true,"ids":["bh05","89","89","89","84","84","84","83","83","83","90","90","90","91","91","91","98","98","98","94","94","94","09","09","09","24","24","24","73","73","73","58","58","58","141","141","141","25","25","25"],"reinforcementCost":19,"generation":1,"tactic":"sanctuary"},
  {"id":"ai_beacon_hill","matchmaking":true,"baseStrategy":"ai_beacon_hill","name":"Beacon Hill","description":"Flank Agent-K with Dauntless allies. Use Maria to weaken an opposing hand before filling the second flank.","pilot":"league","theme":"AI Only","faceCardId":"bh07","displayCardIds":["61","55","73","16"],"enabled":true,"ids":["07","bh07","bh07","bh07","61","61","61","55","55","55","06","06","06","68","68","68","18","18","18","16","16","16","73","73","73","09","09","09","24","24","24","98","98","98","44","44","44","32","32","32"],"reinforcementCost":22,"generation":1,"tactic":"long_division"},
  {"id":"ai_glass_river","baseStrategy":"ai_glass_river","name":"Glass River","description":"Lead with Pony. Use Maria to weaken a rival Character and MINAE to thin its support.","pilot":"league","theme":"AI Only","faceCardId":"124","displayCardIds":["11","27","16","60"],"enabled":true,"ids":["07","124","124","124","11","11","18","61","61","61","27","27","27","06","06","06","28","28","28","98","98","98","09","09","09","74","74","74","16","16","16","60","60","60","68","68","68","47","47","47"],"reinforcementCost":23,"generation":1,"tactic":"marble_siege"},
  {"id":"ai_day_patrol","baseStrategy":"ai_day_patrol","name":"Day Patrol","description":"Buff Alexander with Isaac and leave Pony to contest a second zone alone.","pilot":"league","theme":"AI Only","faceCardId":"35","displayCardIds":["22","27","05","47"],"enabled":true,"ids":["07","35","35","35","22","22","22","124","16","18","27","27","27","06","06","06","28","28","28","98","98","98","09","09","09","74","74","74","05","05","05","47","47","47","73","73","73","32","32","32"],"reinforcementCost":21,"generation":1,"tactic":"double_exposure"},
  {"id":"ai_high_meadow","matchmaking":true,"baseStrategy":"ai_high_meadow","name":"High Meadow","description":"Let opposing Supporter plays build Specters, then turn that safe square into recurring healing with Jaime.","pilot":"league","theme":"AI Only","faceCardId":"bh22","displayCardIds":["85","12","bh01","33"],"enabled":true,"ids":["bh01","bh22","bh22","bh22","85","85","85","48","48","48","12","12","12","33","33","33","68","68","68","59","59","59","32","32","32","91","91","91","09","09","09","20","20","20","98","98","98","74","74","74"],"reinforcementCost":23,"generation":1,"tactic":"sanctuary"},
  {"id":"ai_night_shift","matchmaking":true,"baseStrategy":"ai_night_shift","name":"Night Shift","description":"Use repeated Morale hits to charge Seventh Magician and mill the opposing deck.","pilot":"league","theme":"AI Only","faceCardId":"121","displayCardIds":["47","65","34","66"],"enabled":true,"ids":["56","121","121","121","34","34","34","29","29","29","66","66","66","47","47","47","65","65","65","64","64","64","28","28","28","09","09","09","32","32","32","98","98","98","20","20","20","60","60","60"],"reinforcementCost":26,"generation":1,"tactic":"cut_supply"},
  {"id":"ai_turning_point","baseStrategy":"ai_turning_point","name":"Turning Point","description":"Search for Anne with Great Oak and use Johnathan to keep her formation supplied.","pilot":"league","theme":"AI Only","faceCardId":"11","displayCardIds":["124","06","68","73"],"enabled":true,"ids":["07","11","11","11","124","16","18","27","27","27","06","06","06","13","13","13","28","28","28","98","98","98","09","09","09","74","74","74","68","68","68","73","73","73","59","59","59","60","60","60"],"reinforcementCost":18,"generation":1,"tactic":"marble_siege"},
  {"id":"ai_breakwater","baseStrategy":"ai_breakwater","name":"Breakwater","description":"Send Dylan into a packed lane and use the Marines to suppress the opposing line.","pilot":"league","theme":"AI Only","faceCardId":"124","displayCardIds":["10","27","16","18"],"enabled":true,"ids":["07","124","124","124","10","47","32","61","61","61","27","27","27","06","06","06","28","28","28","98","98","98","09","09","09","74","74","74","16","16","16","18","18","18","73","73","73","60","60","60"],"reinforcementCost":21,"generation":2,"tactic":"quiet_occupation"},
  {"id":"ai_whiteout","baseStrategy":"ai_whiteout","name":"Whiteout","description":"Block fresh reinforcements with Loyalists while Cipher and Maria attack the hand.","pilot":"league","theme":"AI Only","faceCardId":"61","displayCardIds":["126","67","16","32"],"enabled":true,"ids":["bh01","61","61","61","126","126","126","124","124","124","67","67","67","06","06","06","28","28","28","98","98","98","09","09","09","74","74","74","16","16","16","32","32","32","114","114","114","60","60","60"],"reinforcementCost":23,"generation":2,"tactic":"cut_supply"},
  {"id":"ai_late_harvest","matchmaking":true,"baseStrategy":"ai_late_harvest","name":"Late Harvest","description":"Build up Anne with cheap Supporters and protect the push with Marine suppression.","pilot":"league","theme":"AI Only","faceCardId":"11","displayCardIds":["59","18","13","37"],"enabled":true,"ids":["07","11","11","11","13","13","13","bh10","bh10","bh10","27","27","27","59","59","59","68","68","68","18","18","18","60","60","60","24","24","24","09","09","09","25","25","25","16","16","16","37","37","37"],"reinforcementCost":16,"generation":2,"tactic":"marble_siege"},
  {"id":"ai_black_ice","matchmaking":true,"baseStrategy":"ai_black_ice","name":"Black Ice","description":"Use repeated Fate reductions to prepare Jimmy, then finish in a contested zone.","pilot":"league","theme":"AI Only","faceCardId":"41","displayCardIds":["10","31","93","13"],"enabled":true,"ids":["02","10","10","10","41","41","41","06","06","06","13","13","13","31","31","31","50","50","50","16","16","16","93","93","93","09","09","09","142","142","142","98","98","98","58","58","58","60","60","60"],"reinforcementCost":24,"generation":2,"tactic":"afterimage"},
  {"id":"ai_rolling_thunder","baseStrategy":"ai_rolling_thunder","name":"Rolling Thunder","description":"Grow Alexander through Isaac and ALPINE, then double the next damage calculation.","pilot":"league","theme":"AI Only","faceCardId":"35","displayCardIds":["22","06","05","73"],"enabled":true,"ids":["07","35","35","35","22","22","22","61","61","18","06","06","06","124","124","124","28","28","28","98","98","98","09","09","09","74","74","74","05","05","05","73","73","73","47","47","47","64","64","64"],"reinforcementCost":26,"generation":2,"tactic":"double_exposure"},
  {"id":"ai_lost_signal","baseStrategy":"ai_lost_signal","name":"Lost Signal","description":"Discard Pony with Cipher and recover it with Sharia while Loyalists slow the reply.","pilot":"league","theme":"AI Only","faceCardId":"126","displayCardIds":["122","61","32","60"],"enabled":true,"ids":["bh01","126","126","126","122","122","122","124","124","18","61","61","61","27","27","27","28","28","28","98","98","98","09","09","09","74","74","74","32","32","32","60","60","60","16","16","16","114","114","114"],"reinforcementCost":21,"generation":2,"tactic":"second_wind"},
  {"id":"ai_ember_coast","baseStrategy":"ai_ember_coast","name":"Ember Coast","description":"Use Makenna to shield Alexander while Pony forces a split defense.","pilot":"league","theme":"AI Only","faceCardId":"35","displayCardIds":["124","22","05","73"],"enabled":true,"ids":["07","35","35","35","124","16","18","12","12","12","22","22","22","06","06","06","28","28","28","98","98","98","09","09","09","74","74","74","05","05","05","73","73","73","64","64","64","60","60","60"],"reinforcementCost":21,"generation":2,"tactic":"ember_guard"},
  {"id":"ai_floodplain","baseStrategy":"ai_floodplain","name":"Floodplain","description":"Draw through Joie’s lane and let Anne multiply the value of the remaining Supporters.","pilot":"league","theme":"AI Only","faceCardId":"bh02","displayCardIds":["11","27","32","68"],"enabled":true,"ids":["07","bh02","bh02","bh02","11","11","11","124","124","124","27","27","27","06","06","06","28","28","28","98","98","98","09","09","09","74","74","74","32","32","32","68","68","68","80","80","80","16","16","16"],"reinforcementCost":25,"generation":2,"tactic":"sun_dial"},
  {"id":"ai_scarlet_letter","matchmaking":true,"baseStrategy":"ai_scarlet_letter","name":"Scarlet Letter","description":"Scout a full hand for duplicate Characters, then punish their replacements with Anne’s declarations.","pilot":"league","theme":"AI Only","faceCardId":"61","displayCardIds":["26","107","67","114"],"enabled":true,"ids":["56","61","61","61","107","107","107","67","67","67","27","27","27","26","26","26","114","114","114","18","18","18","79","79","79","16","16","16","71","71","71","98","98","98","09","09","09","117","117","117"],"reinforcementCost":17,"generation":2,"tactic":"quiet_occupation"},
  {"id":"ai_alpine_pass","baseStrategy":"ai_alpine_pass","name":"Alpine Pass","description":"Consolidate Pony through ALPINE and increase the value of nearby allies with Isaac.","pilot":"league","theme":"AI Only","faceCardId":"124","displayCardIds":["22","27","73","32"],"enabled":true,"ids":["07","124","124","124","22","22","22","61","16","18","27","27","27","06","06","06","28","28","28","98","98","98","09","09","09","74","74","74","73","73","73","32","32","32","60","60","60","31","31","31"],"reinforcementCost":18,"generation":2,"tactic":"sanctuary"},
  {"id":"ai_knights_errant","baseStrategy":"ai_knights_errant","name":"Knights Errant","description":"Use Dylan to soften the opposing front while Agent-K rewards adjacent Dauntless cards.","pilot":"league","theme":"AI Only","faceCardId":"bh07","displayCardIds":["124","27","68","73"],"enabled":true,"ids":["07","bh07","bh07","bh07","124","124","32","10","10","10","27","27","27","06","06","06","28","28","28","98","98","98","09","09","09","74","74","74","68","68","68","73","73","73","16","16","16","18","18","18"],"reinforcementCost":26,"generation":2,"tactic":"long_division"},
  {"id":"ai_radio_silence","baseStrategy":"ai_radio_silence","name":"Radio Silence","description":"Interrupt an important effect with Mr. Secules and delay consolidation with Loyalists.","pilot":"league","theme":"AI Only","faceCardId":"67","displayCardIds":["124","27","18","114"],"enabled":true,"ids":["bh01","67","67","67","124","124","16","61","61","61","27","27","27","06","06","06","28","28","28","98","98","98","09","09","09","74","74","74","18","18","18","114","114","114","32","32","32","60","60","60"],"reinforcementCost":21,"generation":2,"tactic":"silent_majority"},
  {"id":"ai_east_wind","baseStrategy":"ai_east_wind","name":"East Wind","description":"Find both Coordinators, then use Anne and Dylan to swing a contested zone.","pilot":"league","theme":"AI Only","faceCardId":"11","displayCardIds":["13","06","68","59"],"enabled":true,"ids":["56","11","11","11","13","13","13","10","60","32","06","06","06","67","67","67","28","28","28","98","98","98","09","09","09","74","74","74","68","68","68","59","59","59","16","16","16","18","18","18"],"reinforcementCost":19,"generation":2,"tactic":"afterimage"},
  {"id":"ai_cold_front","baseStrategy":"ai_cold_front","name":"Cold Front","description":"Freeze the draw after Cipher empties the opposing hand. Hold the lead with Pony.","pilot":"league","theme":"AI Only","faceCardId":"137","displayCardIds":["124","126","114","32"],"enabled":true,"ids":["07","137","137","137","124","124","16","61","61","61","126","126","126","06","06","06","28","28","28","98","98","98","09","09","09","74","74","74","114","114","114","32","32","32","18","18","18","60","60","60"],"reinforcementCost":26,"generation":2,"tactic":"cut_supply"},
  {"id":"ai_golden_mile","baseStrategy":"ai_golden_mile","name":"Golden Mile","description":"Turn a safe-row Pony into recovery with Jaime and use Maria to blunt the response.","pilot":"league","theme":"AI Only","faceCardId":"124","displayCardIds":["bh22","27","68","33"],"enabled":true,"ids":["07","124","124","124","bh22","bh22","bh22","61","61","18","27","27","27","06","06","06","28","28","28","98","98","98","09","09","09","74","74","74","68","68","68","33","33","33","73","73","73","16","16","16"],"reinforcementCost":20,"generation":2,"tactic":"sanctuary"},
  {"id":"ai_iron_curtain","baseStrategy":"ai_iron_curtain","name":"Iron Curtain","description":"Move a vulnerable enemy into position for a Fate penalty and lock down the zone.","pilot":"league","theme":"AI Only","faceCardId":"10","displayCardIds":["39","27","31","18"],"enabled":true,"ids":["07","10","10","10","39","32","16","124","124","124","27","27","27","06","06","06","28","28","28","98","98","98","09","09","09","74","74","74","31","31","31","18","18","18","50","50","50","60","60","60"],"reinforcementCost":21,"generation":2,"tactic":"quiet_occupation"},
  {"id":"ai_ring_road","matchmaking":true,"baseStrategy":"ai_ring_road","name":"Ring Road","description":"Set up Rivera before a run of allies and align their affiliation with Duncan’s declaration.","pilot":"league","theme":"AI Only","faceCardId":"77","displayCardIds":["51","66","90","25"],"enabled":true,"ids":["07","51","51","51","77","77","77","66","66","66","90","90","90","68","68","68","25","25","25","44","44","44","09","09","09","24","24","24","60","60","60","98","98","98","59","59","59","33","33","33"],"reinforcementCost":22,"generation":2,"tactic":"sun_dial"},
  {"id":"ai_hollow_reed","baseStrategy":"ai_hollow_reed","name":"Hollow Reed","description":"Find Marine suppression through Johnathan and contest the board with Anne and Pony.","pilot":"league","theme":"AI Only","faceCardId":"61","displayCardIds":["124","13","18","16"],"enabled":true,"ids":["07","61","61","61","124","124","32","11","11","11","13","13","13","06","06","06","28","28","28","98","98","98","09","09","09","74","74","74","18","18","18","16","16","16","68","68","68","114","114","114"],"reinforcementCost":23,"generation":2,"tactic":"marble_siege"},
  {"id":"ai_quiet_harbour","baseStrategy":"ai_quiet_harbour","name":"Quiet Harbour","description":"Recycle a discarded Pony with Sharia, then spread Isaac’s bonuses across the lane.","pilot":"league","theme":"AI Only","faceCardId":"124","displayCardIds":["122","27","73","32"],"enabled":true,"ids":["07","124","124","124","122","47","18","126","126","126","27","27","27","22","22","22","28","28","28","98","98","98","09","09","09","74","74","74","73","73","73","32","32","32","16","16","16","60","60","60"],"reinforcementCost":17,"generation":2,"tactic":"second_wind"},
  {"id":"ai_firebreak","baseStrategy":"ai_firebreak","name":"Firebreak","description":"Protect the timing of Alexander’s damage with Mr. Secules and finish with Great Oak.","pilot":"league","theme":"AI Only","faceCardId":"35","displayCardIds":["22","06","47","64"],"enabled":true,"ids":["bh01","35","35","35","22","22","22","124","124","124","06","06","06","67","67","67","28","28","28","98","98","98","09","09","09","74","74","74","47","47","47","64","64","64","16","16","16","73","73","73"],"reinforcementCost":26,"generation":2,"tactic":"double_exposure"},
  {"id":"ai_bell_tower","baseStrategy":"ai_bell_tower","name":"Bell Tower","description":"Search for Supporters with Kirby and let Dylan lower opposing Fate in a crowded zone.","pilot":"league","theme":"AI Only","faceCardId":"61","displayCardIds":["10","13","73","16"],"enabled":true,"ids":["07","61","61","61","10","10","32","11","11","11","13","13","13","06","06","06","28","28","28","98","98","98","09","09","09","74","74","60","73","73","73","16","16","16","68","68","68","114","114","114"],"reinforcementCost":23,"generation":3,"tactic":"marble_siege"},
  {"id":"ai_cinder_lane","baseStrategy":"ai_cinder_lane","name":"Cinder Lane","description":"Protect Pony's lane with Mr. Secules and suppress opposing Supporters with the Marines.","pilot":"league","theme":"AI Only","faceCardId":"67","displayCardIds":["124","27","73","114"],"enabled":true,"ids":["bh01","67","67","67","124","124","16","11","11","11","27","27","27","06","06","06","28","28","28","98","98","98","09","09","09","74","74","18","73","73","73","114","114","114","32","32","32","60","60","60"],"reinforcementCost":21,"generation":3,"tactic":"silent_majority"},
  {"id":"ai_iron_meridian","baseStrategy":"ai_iron_meridian","name":"Iron Meridian","description":"Use Cipher to strip options while Pony holds a contested zone.","pilot":"league","theme":"AI Only","faceCardId":"124","displayCardIds":["126","27","114","18"],"enabled":true,"ids":["07","124","124","124","126","47","32","61","61","61","27","27","27","06","06","06","28","28","28","98","98","98","09","09","09","74","74","16","114","114","114","18","18","18","73","73","73","60","60","60"],"reinforcementCost":20,"generation":3,"tactic":"quiet_occupation"},
  {"id":"ai_blue_ribbon","baseStrategy":"ai_blue_ribbon","name":"Blue Ribbon","description":"Disrupt the hand with Cipher and save Mr. Secules for the reply.","pilot":"league","theme":"AI Only","faceCardId":"126","displayCardIds":["67","61","50","60"],"enabled":true,"ids":["bh01","126","126","126","67","67","67","124","124","18","61","61","61","27","27","27","28","28","28","98","98","98","09","09","09","74","74","73","50","50","50","60","60","60","16","16","16","114","114","114"],"reinforcementCost":21,"generation":3,"tactic":"second_wind"},
  {"id":"ai_sparrow_line","baseStrategy":"ai_sparrow_line","name":"Sparrow Line","description":"Build up Alexander with Isaac while Mr. Secules guards the combo.","pilot":"league","theme":"AI Only","faceCardId":"35","displayCardIds":["22","06","60","73"],"enabled":true,"ids":["07","35","35","35","22","22","22","67","67","18","06","06","06","124","124","124","28","28","28","98","98","98","09","09","09","74","74","16","60","60","60","73","73","73","47","47","47","64","64","64"],"reinforcementCost":24,"generation":3,"tactic":"double_exposure"},
  {"id":"ai_kingfisher","baseStrategy":"ai_kingfisher","name":"Kingfisher","description":"Use Isaac to strengthen Pony and Anne in the same zone.","pilot":"league","theme":"AI Only","faceCardId":"61","displayCardIds":["124","22","18","73"],"enabled":true,"ids":["07","61","61","61","124","124","32","11","11","11","22","22","22","06","06","06","28","28","16","98","98","98","09","09","09","74","74","74","18","18","18","73","73","73","68","68","68","114","114","114"],"reinforcementCost":23,"generation":3,"tactic":"marble_siege"},
  {"id":"ai_first_light","baseStrategy":"ai_first_light","name":"First Light","description":"Scout with Maria, then protect Isaac's Fate boost with Mr. Secules.","pilot":"league","theme":"AI Only","faceCardId":"67","displayCardIds":["22","27","18","31"],"enabled":true,"ids":["bh01","67","67","67","22","22","16","61","61","61","27","27","27","06","06","06","28","28","73","98","98","98","09","09","09","74","74","74","18","18","18","31","31","31","32","32","32","60","60","60"],"reinforcementCost":19,"generation":3,"tactic":"silent_majority"},
  {"id":"ai_rose_window","matchmaking":true,"baseStrategy":"ai_rose_window","name":"Rose Window","description":"Close entry squares with Zoe and Carolyn and use Mark’s extra safe row to break the space tie.","pilot":"league","theme":"AI Only","faceCardId":"04","displayCardIds":["17","50","43","49"],"enabled":true,"ids":["bh05","04","04","04","17","17","17","43","43","43","48","48","48","50","50","50","25","25","25","49","49","49","09","09","09","24","24","24","98","98","98","95","95","95","60","60","60","76","76","76"],"reinforcementCost":22,"generation":3,"tactic":"quiet_occupation"},
  {"id":"ai_north_star","matchmaking":true,"baseStrategy":"ai_north_star","name":"North Star","description":"Mark targets with Vigilantes, recycle spent removal and use General Santiago to punish enemy discards.","pilot":"league","theme":"AI Only","faceCardId":"103","displayCardIds":["52","58","13","16"],"enabled":true,"ids":["bh01","103","103","103","13","13","13","67","67","67","27","27","27","63","63","63","16","16","16","73","73","73","52","52","52","58","58","58","76","76","76","09","09","09","60","60","60","120","120","120"],"reinforcementCost":17,"generation":3,"tactic":"second_wind"},
  {"id":"ai_rookery","baseStrategy":"ai_rookery","name":"Rookery","description":"Recover Alexander with Ellie for raw Fate or play him normally for his effect.","pilot":"league","theme":"AI Only","faceCardId":"35","displayCardIds":["122","06","05","59"],"enabled":true,"ids":["07","35","35","35","122","122","122","61","61","18","06","06","06","124","124","124","28","28","16","98","98","98","09","09","09","74","74","74","05","05","05","59","59","59","47","47","47","64","64","64"],"reinforcementCost":26,"generation":3,"tactic":"double_exposure"},
  {"id":"ai_long_winter","baseStrategy":"ai_long_winter","name":"Long Winter","description":"Pair Maria's hand disruption with Dylan's zone penalty and an immune Pony.","pilot":"league","theme":"AI Only","faceCardId":"61","displayCardIds":["124","13","18","16"],"enabled":true,"ids":["07","61","61","61","124","124","32","10","10","10","13","13","13","06","06","06","28","28","28","98","98","60","09","09","09","74","74","74","18","18","18","16","16","16","73","73","73","114","114","114"],"reinforcementCost":23,"generation":3,"tactic":"marble_siege"},
  {"id":"ai_broken_arrow","matchmaking":true,"baseStrategy":"ai_broken_arrow","name":"Broken Arrow","description":"Predict the next consolidation and effect, then hide the turn information with Oktai.","pilot":"league","theme":"AI Only","faceCardId":"105","displayCardIds":["107","73","67","114"],"enabled":true,"ids":["56","67","67","67","105","105","105","107","107","107","bh21","bh21","bh21","114","114","114","50","50","50","18","18","18","28","28","28","60","60","60","73","73","73","76","76","76","98","98","98","32","32","32"],"reinforcementCost":14,"generation":3,"tactic":"silent_majority"},
  {"id":"ai_afterglow","matchmaking":true,"baseStrategy":"ai_afterglow","name":"Afterglow","description":"Create a Fate surplus in one zone and have Mercenary Alondra carry its value into a second contest.","pilot":"league","theme":"AI Only","faceCardId":"bh09","displayCardIds":["23","03","73","12"],"enabled":true,"ids":["03","bh09","bh09","bh09","23","23","23","12","12","12","06","06","06","68","68","68","05","05","05","73","73","73","09","09","09","44","44","44","98","98","98","60","60","60","33","33","33","49","49","49"],"reinforcementCost":23,"generation":3,"tactic":"quiet_occupation"},
  {"id":"ai_high_noon","matchmaking":true,"baseStrategy":"ai_high_noon","name":"High Noon","description":"Replace a large opposing hand with Jimmy, then steal a Supporter and use Cipher to cut down the remaining hand.","pilot":"league","theme":"AI Only","faceCardId":"bh18","displayCardIds":["72","126","42","70"],"enabled":true,"ids":["bh01","126","126","126","bh18","bh18","bh18","06","06","06","27","27","27","28","28","28","72","72","72","70","70","70","42","42","42","33","33","33","18","18","18","73","73","73","76","76","76","60","60","60"],"reinforcementCost":20,"generation":3,"tactic":"second_wind"},
  {"id":"ai_firewatch","baseStrategy":"ai_firewatch","name":"Firewatch","description":"Protect Alexander with Mr. Secules and stack Fate bonuses from Isaac and the 17th.","pilot":"league","theme":"AI Only","faceCardId":"35","displayCardIds":["22","06","05","73"],"enabled":true,"ids":["07","35","35","35","22","22","22","61","61","18","06","06","06","67","67","67","28","28","28","98","98","114","09","09","09","74","74","74","05","05","05","73","73","73","16","16","16","64","64","64"],"reinforcementCost":23,"generation":3,"tactic":"double_exposure"},
  {"id":"ai_crescent_bay","matchmaking":true,"baseStrategy":"ai_crescent_bay","name":"Crescent Bay","description":"Seed the deck with Lightning Charge, reinvest cards with Hugh and arrange the next draw with the Ledger-keepers.","pilot":"league","theme":"AI Only","faceCardId":"131","displayCardIds":["bh13","75","73","05"],"enabled":true,"ids":["07","05","05","05","131","131","131","bh13","bh13","bh13","48","48","48","94","94","94","32","32","32","75","75","75","73","73","73","74","74","74","58","58","58","91","91","91","60","60","60","69","69","69"],"reinforcementCost":13,"generation":3,"tactic":"marble_siege"},
  {"id":"ai_mill_race","matchmaking":true,"baseStrategy":"ai_mill_race","name":"Mill Race","description":"Stock the discard with Cipher and trade away low-value cards before Henry converts the pile into Fate.","pilot":"league","theme":"AI Only","faceCardId":"21","displayCardIds":["126","42","08","69"],"enabled":true,"ids":["02","73","21","21","126","126","126","29","29","29","08","08","08","42","42","42","69","69","69","80","80","80","32","32","32","24","24","24","94","94","94","49","49","49","58","58","58","60","60","60"],"reinforcementCost":25,"generation":3,"tactic":"silent_majority"},
  {"id":"ai_summer_rain","baseStrategy":"ai_summer_rain","name":"Summer Rain","description":"Put Dylan opposite a wide board and let Pony anchor a second zone.","pilot":"league","theme":"AI Only","faceCardId":"124","displayCardIds":["10","27","16","18"],"enabled":true,"ids":["07","124","124","124","10","47","32","13","13","13","27","27","27","06","06","06","28","28","28","98","98","98","09","09","09","74","74","114","16","16","16","18","18","18","73","73","73","68","68","68"],"reinforcementCost":18,"generation":3,"tactic":"quiet_occupation"},
  {"id":"ai_dark_horse","baseStrategy":"ai_dark_horse","name":"Dark Horse","description":"Use Cipher to thin the enemy hand before the Sorcerer skips their draw.","pilot":"league","theme":"AI Only","faceCardId":"126","displayCardIds":["137","61","32","60"],"enabled":true,"ids":["bh01","126","126","126","137","137","137","124","124","18","61","61","61","27","27","27","28","28","28","98","98","98","09","09","09","74","74","73","32","32","32","60","60","60","16","16","16","47","47","47"],"reinforcementCost":27,"generation":3,"tactic":"second_wind"},
  {"id":"ai_keystone","baseStrategy":"ai_keystone","name":"Keystone","description":"Grow Alexander with Isaac or use Ellie to rebuild a losing zone.","pilot":"league","theme":"AI Only","faceCardId":"35","displayCardIds":["22","06","05","73"],"enabled":true,"ids":["07","35","35","35","22","22","22","122","122","18","06","06","06","124","124","124","28","28","28","98","98","98","09","09","09","74","74","16","05","05","05","73","73","73","47","47","47","50","50","50"],"reinforcementCost":24,"generation":3,"tactic":"double_exposure"},
  {"id":"ai_oppression_old_elite_revised","matchmaking":true,"baseStrategy":"ai_oppression_old_elite","name":"Oppression of the Old Elite (Revised)","description":"Keep thirty Eventide cards for Call to Arms. Conceal Don Julio with Saboteur and use Loyalist to recruit before taking a draw penalty.","theme":"AI Only - Eventide Control","faceCardId":"109","displayCardIds":["36","117","115","111"],"enabled":true,"ids":["36","36","36","bh05","109","109","09","09","113","113","113","79","79","79","27","27","27","06","06","06","60","60","60","111","111","111","115","115","115","74","74","74","119","119","119","117","75","28","75","117"],"reinforcementCost":22,"pilot":"public","originalDeckId":"ai_oppression_old_elite"},
  {"id":"ai_ai_bubble_2026_revised","matchmaking":true,"baseStrategy":"ai_ai_bubble_2026","name":"The AI Bubble of 2026 (Revised)","description":"Double permanent Fate gains before Hugh returns cards to the deck. Draw them back with Kazumi.","theme":"AI Only - High-T Investments","faceCardId":"bh13","displayCardIds":["bh19","27","120","94"],"enabled":true,"ids":["bh19","bh19","bh19","bh13","bh13","bh13","27","27","27","32","32","32","28","28","28","69","69","69","60","60","60","13","13","120","120","120","74","74","74","75","79","79","94","94","94","80","80","80","06","06"],"reinforcementCost":16,"pilot":"public","originalDeckId":"ai_ai_bubble_2026"},
  {"id":"ai_infantry_havano_revised","matchmaking":true,"baseStrategy":"ai_infantry_havano","name":"Infantry of Havano (Revised)","description":"Copy Loyalist Soldier to restrict reinforcements, then turn a unified affiliation into Morale pressure.","theme":"AI Only","faceCardId":"114","displayCardIds":["37","79","34","66"],"ids":["114","114","114","37","37","37","79","79","79","60","60","60","07","13","13","13","27","27","27","32","32","32","16","16","16","28","28","28","18","68","68","34","34","34","66","66","66","74","74","74"],"enabled":true,"reinforcementCost":16,"pilot":"public","originalDeckId":"ai_infantry_havano"},
  {"id":"ai_el_viaje_revised","matchmaking":true,"baseStrategy":"ai_el_viaje","name":"El Viaje Del Hombre Pina (Revised)","description":"Protect a safe-row anchor for Jaime and turn healing into pressure with El Hombre Piña.","theme":"AI Only","faceCardId":"101","displayCardIds":["33","bh22","84","12"],"ids":["101","101","bh22","bh22","84","84","84","33","33","33","60","60","60","12","12","58","58","58","bh20","bh20","bh20","28","28","28","98","98","120","120","120","141","119","119","79","79","79","72","72","72","118","118"],"enabled":true,"reinforcementCost":18,"pilot":"public","originalDeckId":"ai_el_viaje"},
  {"id":"ai_revolutionary_oaf_revised","matchmaking":true,"baseStrategy":"ai_revolutionary_oaf","name":"The Revolutionary and the Oaf (Revised)","description":"Fill the discard pile through Jake and draw effects, then double Henry's Fate.","theme":"AI Only","faceCardId":"21","displayCardIds":["42","03","38","29"],"ids":["21","21","03","42","42","42","73","74","74","bh24","bh24","bh24","38","38","08","08","08","29","29","09","09","09","13","13","13","32","32","32","80","80","80","28","28","28","60","60","60","98","98","98"],"enabled":true,"reinforcementCost":29,"pilot":"public","originalDeckId":"ai_revolutionary_oaf"},
  {"id":"ai_black_revolution_revised","matchmaking":true,"baseStrategy":"ai_black_revolution","name":"The Black Revolution (Revised)","description":"Mark contested squares with Anne and force difficult placements with her fellow revolutionaries.","theme":"AI Only","faceCardId":"102","displayCardIds":["105","104","30","50"],"ids":["28","28","28","16","16","16","30","30","30","102","102","102","60","60","60","104","104","104","105","105","105","27","27","27","58","58","58","98","98","98","97","97","97","bh05","50","50","50","117","76","76"],"enabled":true,"reinforcementCost":22,"pilot":"public","originalDeckId":"ai_black_revolution"},
  {"id":"ai_sunset_great_lakes_revised","matchmaking":true,"name":"Sunset over the Great Lakes (Revised)","faceCardId":"45","ids":["30","30","30","45","45","45","16","16","16","63","63","63","76","76","76","40","40","40","bh22","bh22","bh22","09","09","09","bh05","60","60","60","28","28","28","32","32","32","20","58","58","33","33","33"],"baseStrategy":"ai_sunset_great_lakes","enabled":true,"theme":"AI Only","displayCardIds":["63","76","40","32"],"reinforcementCost":25,"pilot":"public","originalDeckId":"ai_sunset_great_lakes","description":"Reserve a zone for Chingachlook and grow a Hoplite formation before the next Morale check."},
  {"id":"ai_sad_tale_revised","matchmaking":true,"name":"The Sad Tale of a Fat Man (Revised)","faceCardId":"bh17","ids":["82","91","bh17","bh17","bh17","07","48","48","48","27","27","27","60","60","60","28","28","28","09","09","09","98","98","98","75","75","75","32","32","32","74","43","43","43","66","66","66","73","04","04"],"baseStrategy":"ai_sad_tale","enabled":true,"theme":"AI Only","displayCardIds":["43","66","04","48"],"reinforcementCost":29,"pilot":"public","originalDeckId":"ai_sad_tale","description":"Use Mark to expand the safe row and reward cheap consolidations once Jakob has the lead."},
  {"id":"ai_perez_stratagem_revised","matchmaking":true,"baseStrategy":"ai_perez_stratagem","name":"The Perez Stratagem (Revised)","description":"Strengthen two allies with Isaac and use the 17th to build a second wave.","theme":"AI Only - Perez Space Control","faceCardId":"22","displayCardIds":["11","44","40","27"],"enabled":true,"ids":["28","28","28","44","44","44","60","60","60","74","74","74","32","91","95","95","95","05","05","05","bh24","bh24","bh24","13","13","13","22","22","22","27","27","27","07","11","11","11","40","40","40","82"],"reinforcementCost":25,"pilot":"public","originalDeckId":"ai_perez_stratagem"},
  {"id":"ai_pierogi_barrage_revised","matchmaking":true,"baseStrategy":"ai_pierogi_barrage","name":"Pierogi Barrage (Revised)","description":"Fill enemy spaces with Pierogi and Berkeley Homeless after a busy enemy turn.","theme":"AI Only - Space Denial and Pierogi","faceCardId":"81","displayCardIds":["62","bh06","90","30"],"enabled":true,"ids":["16","16","16","18","18","18","28","28","28","60","60","60","62","62","62","68","68","68","97","97","97","98","98","90","90","06","06","81","81","81","bh06","bh06","bh06","30","30","30","bh01","09","09","09"],"reinforcementCost":27,"pilot":"public","originalDeckId":"ai_pierogi_barrage"},
  {"id":"ai_real_estate_revised","matchmaking":true,"baseStrategy":"ai_real_estate","name":"Not so Free Real Estate (Revised)","description":"Close off opposing squares with Carolyn and use Irvine to turn spare Characters into reinforcements.","theme":"AI Only - Space Denial","faceCardId":"17","displayCardIds":["14","04","49","48"],"enabled":true,"ids":["17","17","17","04","04","04","06","06","06","75","75","75","27","27","27","98","98","98","28","28","28","bh05","48","48","48","09","09","09","49","49","49","60","60","60","73","14","14","32","32","32"],"reinforcementCost":33,"pilot":"public","originalDeckId":"ai_real_estate"},
  {"id":"ai_no_cards_sleeve_revised","matchmaking":true,"baseStrategy":"ai_no_cards_sleeve","name":"I've got no Cards up my Sleeve (Revised)","description":"Steal from the opposing hand and turn Supporters into Characters to build up the front line.","theme":"AI Only - Hand Disruption","faceCardId":"72","displayCardIds":["88","99","13","71"],"enabled":true,"ids":["07","67","67","67","72","72","72","58","58","58","13","13","13","60","60","60","27","27","27","32","32","88","88","88","99","99","74","74","74","28","28","28","71","71","71","70","75","82","91","75"],"reinforcementCost":26,"pilot":"public","originalDeckId":"ai_no_cards_sleeve"},
  {"id":"ai_snowball_fight_revised","matchmaking":true,"baseStrategy":"ai_snowball_fight","name":"Snowball Fight!!! (Revised)","description":"Copy the Youth's recurring Fate reduction to grow the payoff from repeated snowball hits.","theme":"AI Only - Reduction Engines","faceCardId":"93","displayCardIds":["37","41","13","58"],"enabled":true,"ids":["bh05","93","93","93","37","37","37","79","79","79","60","60","60","13","13","13","82","98","98","74","74","74","41","41","41","28","28","28","58","58","58","18","18","18","84","84","84","31","72","72"],"reinforcementCost":19,"pilot":"public","originalDeckId":"ai_snowball_fight"},
  {"id":"ai_adjacency_agency_revised","matchmaking":true,"baseStrategy":"ai_adjacency_agency","name":"Adjacency with Agency (Revised)","description":"Double adjacency bonuses around Felicyta and reinforce neighboring Supporters.","theme":"AI Only - Adjacency Formation","faceCardId":"01","displayCardIds":["bh11","44","bh12","bh22"],"enabled":true,"ids":["bh11","01","01","01","bh12","bh12","bh12","24","24","24","44","44","44","28","28","28","60","60","60","25","79","79","98","98","98","68","68","68","29","29","29","27","27","09","09","09","91","82","bh22","bh22"],"reinforcementCost":24,"pilot":"public","originalDeckId":"ai_adjacency_agency"},
  {"id":"ai_classic_coordinators_revised","matchmaking":true,"baseStrategy":"ai_classic_coordinators","name":"Classic Coordinator Assault (Revised)","description":"Stack Coordinators in one zone, then amplify their bonuses with Zsofia and her allies.","theme":"AI Only - Coordinator Growth","faceCardId":"15","displayCardIds":["19","57","23","24"],"enabled":true,"ids":["23","23","57","57","15","15","15","68","68","68","19","19","28","28","28","60","60","60","09","09","09","27","27","27","29","29","29","32","32","25","75","75","49","49","49","24","24","24","98","98"],"reinforcementCost":26,"pilot":"public","originalDeckId":"ai_classic_coordinators"},
  {"id":"ai_marine_jake_revised","matchmaking":true,"baseStrategy":"ai_marine_jake","name":"Fat Fucking Pig (Marine Variation) (Revised)","description":"Suppress enemy Supporters with the Marines and feed spare troops to Jake before doubling his Fate.","theme":"AI Only - Marine Recycling","faceCardId":"38","displayCardIds":["18","03","13","58"],"ids":["38","38","38","08","08","08","03","27","27","27","32","32","32","58","58","58","18","18","18","60","60","60","13","13","13","79","79","79","12","12","28","28","28","73","73","73","141","09","74","74"],"enabled":true,"reinforcementCost":25,"pilot":"public","originalDeckId":"ai_marine_jake"},
  {"id":"ai_indie_album_revised","matchmaking":true,"baseStrategy":"ai_indie_album","name":"An Indie Czech Girl's Album Debut (Revised)","description":"Open with Maja, protect Morale and draw into a single Ballad turn. Mark declares Expanded Worlds after Bobby.","theme":"AI Only - Ukulele Burst","faceCardId":"87","displayCardIds":["07","bh19","55","66"],"ids":["20","20","20","27","27","27","28","28","28","32","32","32","33","33","33","49","49","55","55","55","60","60","60","66","66","66","74","74","74","87","87","87","98","98","133","09","09","09","07","bh19"],"enabled":true,"reinforcementCost":18,"pilot":"public","originalDeckId":"ai_indie_album"},
  {"id":"ai_test_of_time_revised","matchmaking":true,"baseStrategy":"ai_test_of_time","name":"The Test of Time (Revised)","description":"Set Phil early and extend the game to collect extra draw phases and late Fate.","theme":"AI Only - Time and Growth","faceCardId":"46","displayCardIds":["95","bh20","bh25","48"],"ids":["08","08","08","46","46","46","95","95","95","06","06","06","27","27","27","bh20","bh20","bh20","60","60","60","28","28","28","94","98","98","09","09","75","75","bh05","bh25","bh25","48","20","74","74","bh25","98"],"enabled":true,"reinforcementCost":26,"pilot":"public","originalDeckId":"ai_test_of_time"},
  {"id":"ai_zsofias_patience_revised","matchmaking":true,"baseStrategy":"ai_zsofias_patience","name":"Zsofia's Patience (Revised)","description":"Search for Abed, Zsofia and Howard. Consolidate all three together, protect Zsofia and double Morale damage.","theme":"AI Only - Zsofia Burst and Morale","faceCardId":"89","displayCardIds":["bh19","03","64","79"],"ids":["84","84","84","98","98","09","09","09","bh19","bh19","89","03","64","64","64","28","28","28","60","60","60","58","58","58","79","79","79","12","72","72","05","05","05","73","73","73","74","74","74","bh19"],"enabled":true,"reinforcementCost":14,"pilot":"public","originalDeckId":"ai_zsofias_patience"},
  {"id":"ai_public_wintertide_revised","matchmaking":true,"baseStrategy":"ai_public_wintertide","name":"Wintertide (Revised)","description":"Bring snow to the Carpathians and consolidate spent Characters into Felicyta and Květka.","theme":"AI Only - Snow and Youth Families","faceCardId":"100","displayCardIds":["82","89","88","92"],"ids":["82","84","84","84","89","89","89","88","88","88","60","60","60","28","28","28","96","97","97","100","100","92","92","09","09","09","06","06","74","74","74","98","98","75","75","bh05","58","58","58","91"],"enabled":true,"reinforcementCost":28,"pilot":"public","originalDeckId":"ai_public_wintertide"},
  {"id":"ai_endless_sea_revised","matchmaking":true,"baseStrategy":"ai_endless_sea","name":"The Endless Seas (Revised)","description":"Deploy Eventide allies across the field and save Li-Hua's charges for contested zones.","theme":"AI Only - Eventide Supporter Swarm","faceCardId":"bh16","displayCardIds":["02","53","52","bh04"],"ids":["bh16","bh16","bh16","74","74","74","06","06","06","27","27","27","65","65","65","79","79","79","31","31","31","09","30","30","28","28","28","bh04","bh04","bh04","53","53","53","52","52","52","02","73","73","73"],"enabled":true,"reinforcementCost":33,"pilot":"public","originalDeckId":"ai_endless_sea"},
  {"id":"ai_university_counterbattery_revised","matchmaking":true,"baseStrategy":"ai_university_counterbattery","name":"Mischievious Activities (Revised)","description":"Build around University Maja and interrupt opposing effects with Mr. Secules and the Marines.","theme":"AI Only - Suppression Formation","faceCardId":"bh08","displayCardIds":["bh23","67","18","56"],"ids":["bh08","bh08","60","60","60","28","28","28","141","74","74","67","67","67","79","79","79","32","18","18","18","06","06","06","27","27","27","09","09","98","98","98","56","bh25","32","bh23","bh23","bh23","bh25","bh25"],"reinforcementCost":19,"enabled":true,"pilot":"public","originalDeckId":"ai_university_counterbattery"}
];
function isAIDeckEnabled(deck) {
  return !!deck && deck.enabled !== false;
}
function getAIDeckPoolForOpponent(opp) {
  // Historic lists remain resolvable by ID, but never enter matchmaking.
  return AI_ONLY_RANDOM_DECKS.filter(deck=>deck.matchmaking===true && isAIDeckEnabled(deck));
}

let _challengerAssetWarmupStarted = false;
const _challengerAssetWarmupImages = [];
function preloadChallengerAssets() {
  if(_challengerAssetWarmupStarted) return;
  _challengerAssetWarmupStarted = true;
  const srcs = new Set([
    'optimized/backgrounds/titlscreenbackgrounds_bg2.jpg',
    'optimized/backgrounds/titlscreenbackgrounds_bg3.jpg',
    'ingamebackgrouds/igb7.png',
    'ingamebackgrouds/igb3.png',
    'Illustration3.png',
    'icon.png',
    'booster1.png',
    'booster2.png',
    'blank.png',
    'ingamebackgrouds/igb1.png?v=bg20260705',
    'optimized/backgrounds/ingamebackgrouds_igb4.jpg',
    'optimized/backgrounds/ingamebackgrouds_igb9.jpg'
  ]);
  try {
    if(typeof getChallengerCardPool === 'function') {
      getChallengerCardPool().slice(0, 32).forEach(card => {
        if(card && card.img) {
          srcs.add(typeof getRuntimeCardImageSrc === 'function' ? getRuntimeCardImageSrc(card.img, 'thumb') : card.img);
        }
      });
    }
  } catch(e) {}

  const list = [...srcs].filter(Boolean).map(src => (
    typeof FATE_BACKGROUND_URL === 'function' && /backgrounds|titlscreenbackgrounds|ingamebackgrouds/.test(src)
      ? FATE_BACKGROUND_URL(src)
      : src
  ));
  const loadBatch = (start=0) => {
    const end = Math.min(start + 8, list.length);
    for(let i = start; i < end; i++) {
      const img = new Image();
      img.decoding = 'async';
      img.loading = 'eager';
      img.src = list[i];
      _challengerAssetWarmupImages.push(img);
      if(i < 14 && typeof img.decode === 'function') img.decode().catch(()=>{});
    }
    if(end < list.length) {
      const schedule = window.requestIdleCallback || ((fn)=>setTimeout(fn, 60));
      schedule(()=>loadBatch(end));
    }
  };
  loadBatch();
}

try {
  window.fateWarmChallengerMenuAssets = preloadChallengerAssets;
} catch(e) {}

// ─── TITLE SCREEN ENTRY POINTS ───
let _freePlayMenuOpeningAt = 0;
let _freePlayMenuHtmlCache = '';
let _freePlayWarmupPromise = null;
let _freePlaySettingsDraft = null;
let _freePlaySettingsNotice = null;
let _freePlaySettingsNoticeTimer = 0;

const FREE_PLAY_SETTINGS_STORAGE_KEY = 'fateFreePlayGameSettingsV1';
const FREE_PLAY_DEFAULT_GAME_SETTINGS = Object.freeze({
  sameDeck:false,
  landscapeMode:'random',
  landscapeId:'igb1',
  turnTimerMinutes:3
});

function normalizeFreePlayGameSettings(value) {
  const source = value && typeof value === 'object' ? value : {};
  const landscapeMode = source.landscapeMode === 'selected' ? 'selected' : 'random';
  const match = String(source.landscapeId || '').match(/^igb([1-9]|1\d|2[0-4])$/);
  const landscapeId = match ? 'igb' + Number(match[1]) : FREE_PLAY_DEFAULT_GAME_SETTINGS.landscapeId;
  const turnTimerMinutes = Math.max(1, Math.min(10, Math.round(Number(source.turnTimerMinutes) || FREE_PLAY_DEFAULT_GAME_SETTINGS.turnTimerMinutes)));
  return {
    sameDeck:source.sameDeck === true,
    landscapeMode,
    landscapeId,
    turnTimerMinutes,
    healthPressureSeals:window.FATE_MORALE_PRESSURE_RULES_ENABLED === true,
    pressureCardReworks:window.FATE_MORALE_PRESSURE_RULES_ENABLED === true
      && window.FATE_PRESSURE_CARD_REWORKS_ENABLED === true
  };
}

function readFreePlayGameSettings() {
  if(window.FATE_FREE_PLAY_GAME_SETTINGS) return normalizeFreePlayGameSettings(window.FATE_FREE_PLAY_GAME_SETTINGS);
  let stored = null;
  try { stored = JSON.parse(localStorage.getItem(FREE_PLAY_SETTINGS_STORAGE_KEY) || 'null'); } catch(e) {}
  window.FATE_FREE_PLAY_GAME_SETTINGS = normalizeFreePlayGameSettings(stored);
  return {...window.FATE_FREE_PLAY_GAME_SETTINGS};
}

function saveFreePlayGameSettings(settings) {
  const normalized = normalizeFreePlayGameSettings(settings);
  window.FATE_FREE_PLAY_GAME_SETTINGS = normalized;
  try { localStorage.setItem(FREE_PLAY_SETTINGS_STORAGE_KEY, JSON.stringify(normalized)); } catch(e) {}
  return {...normalized};
}

function freePlayLandscapeNumber(id) {
  return Math.max(1, Math.min(24, Number(String(id || '').replace('igb', '')) || 1));
}

function freePlayLandscapeForId(id) {
  const safeId = 'igb' + freePlayLandscapeNumber(id);
  return typeof LANDSCAPES !== 'undefined' && LANDSCAPES ? (LANDSCAPES[safeId] || null) : null;
}

function freePlayPrimaryLandscapeName(landscape) {
  const fullName = String(landscape && (landscape.name || landscape.shortName) || '').trim();
  const primaryName = fullName.split(':')[0].replace(/,\s*\d{4}\s*$/, '').trim();
  return primaryName || 'Unknown Landscape';
}

function freePlaySettingsLandscapeSummary(settings) {
  const normalized = normalizeFreePlayGameSettings(settings);
  if(normalized.landscapeMode === 'random') return 'Random landscape';
  const landscape = freePlayLandscapeForId(normalized.landscapeId);
  return landscape ? freePlayPrimaryLandscapeName(landscape) : 'Landscape ' + freePlayLandscapeNumber(normalized.landscapeId);
}

function freePlaySettingsTimerSummary(settings) {
  const normalized = normalizeFreePlayGameSettings(settings);
  if(normalized.landscapeMode === 'selected' && normalized.landscapeId === 'igb14') return 'Random: 20 seconds to 2 minutes (Lone Pine)';
  return normalized.turnTimerMinutes + ' minute' + (normalized.turnTimerMinutes === 1 ? '' : 's');
}

function freePlayRoomGameSettings() {
  return normalizeFreePlayGameSettings(readFreePlayGameSettings());
}

function prepareLocalFreePlayGameSettings() {
  if(typeof G === 'undefined' || !G) return null;
  const settings = freePlayRoomGameSettings();
  G._freePlayGameSettings = {...settings};
  G._turnTimerSeconds = settings.turnTimerMinutes * 60;
  G._onlineGameSong = settings.landscapeMode === 'selected'
    ? 'board' + freePlayLandscapeNumber(settings.landscapeId)
    : null;
  return settings;
}

function freePlaySettingsModalHtml(settings) {
  const normalized = normalizeFreePlayGameSettings(settings);
  const n = freePlayLandscapeNumber(normalized.landscapeId);
  const landscape = freePlayLandscapeForId(normalized.landscapeId) || {name:'Landscape ' + n, shortName:'Landscape ' + n, description:''};
  const bg = n === 17
    ? getFreePlayImageSrc('igb17/1.png')
    : (typeof getGameLandscapeBackgroundPath === 'function'
      ? getGameLandscapeBackgroundPath(n)
      : (typeof INGAME_BG_PATH === 'function' ? INGAME_BG_PATH(n) : 'ingamebackgrouds/igb' + n + '.png'));
  const selectedMode = normalized.landscapeMode === 'selected';
  const lonePineLocked = selectedMode && normalized.landscapeId === 'igb14';
  const noticeText = _freePlaySettingsNotice === 'selected'
    ? 'Choose Landscape enabled — use the arrows to set the room.'
    : (_freePlaySettingsNotice === 'random'
      ? 'Random Landscape enabled — the room will roll the setting.'
      : '');
  return `<div class="freeplay-settings-shell">
    <section class="freeplay-settings-heading">
      <div class="freeplay-mode-kicker">Match Rules</div>
      <h2>Create Your Game Settings</h2>
      <p>Same Deck gives both players the host’s chosen or randomized deck. Each player shuffles separately.</p>
    </section>
    <div class="freeplay-settings-selection-notice ${noticeText ? 'is-visible' : ''}" role="status" aria-live="polite">
      <span class="freeplay-settings-selection-notice-mark" aria-hidden="true"></span>
      <span>${escapeHtml(noticeText)}</span>
    </div>
    <div class="freeplay-settings-mode" role="group" aria-label="Landscape and deck settings">
      <button type="button" class="btn sm ${normalized.landscapeMode === 'random' ? 'pri' : ''}" data-freeplay-landscape-mode="random">Random Landscape</button>
      <button type="button" class="btn sm ${selectedMode ? 'pri' : ''}" data-freeplay-landscape-mode="selected">Choose Landscape</button>
      <button type="button" class="btn sm ${normalized.sameDeck ? 'pri' : ''}" data-freeplay-same-deck aria-pressed="${normalized.sameDeck}">Same Deck${normalized.sameDeck ? ' ✓' : ''}</button>
    </div>
    <div class="freeplay-landscape-carousel ${selectedMode ? '' : 'is-random'}">
      <button type="button" class="freeplay-landscape-arrow" data-freeplay-landscape-step="-1" aria-label="Previous landscape">&#10094;</button>
      <article class="freeplay-landscape-card">
        <div class="freeplay-landscape-art"><img src="${bg}" alt="${escapeHtml(landscape.name || '')}" draggable="false"></div>
    <div class="freeplay-landscape-count">${n} / 24</div>
        <h3>${escapeHtml(landscape.name || '')}</h3>
        <p>${escapeHtml(landscape.description || '')}</p>
        ${normalized.landscapeMode === 'random' ? '<div class="freeplay-random-banner">The displayed card is only a preview. The room will roll from all landscapes.</div>' : ''}
      </article>
      <button type="button" class="freeplay-landscape-arrow" data-freeplay-landscape-step="1" aria-label="Next landscape">&#10095;</button>
    </div>
    <section class="freeplay-timer-settings ${lonePineLocked ? 'is-locked' : ''}">
      <div class="freeplay-timer-heading"><span>Turn Timer</span><strong id="freeplay-timer-value">${lonePineLocked ? 'Random: 20 sec to 2 min' : normalized.turnTimerMinutes + ' minute' + (normalized.turnTimerMinutes === 1 ? '' : 's')}</strong></div>
      <input id="freeplay-turn-timer" type="range" min="1" max="10" step="1" value="${normalized.turnTimerMinutes}" ${lonePineLocked ? 'disabled' : ''} aria-label="Turn timer in minutes">
      <div class="freeplay-timer-scale"><span>1 min</span><span>10 min</span></div>
      <p>${lonePineLocked ? 'Envoy of Chaos picks a new timer between 20 seconds and 2 minutes at the start of every turn.' : (normalized.landscapeMode === 'random' ? 'If Random selects Envoy of Chaos, each turn gets a new random timer between 20 seconds and 2 minutes.' : 'This duration applies to both players.')}</p>
    </section>
    <aside class="freeplay-settings-precedence-note"><b>Room settings note:</b> The first player to enter a Free Play room sets the landscape and timer. Their settings take precedence for everyone who joins.</aside>
  </div>`;
}

function refreshFreePlaySettingsModal() {
  const body = document.getElementById('modal-body');
  if(!body || !_freePlaySettingsDraft) return;
  body.innerHTML = freePlaySettingsModalHtml(_freePlaySettingsDraft);
  bindFreePlaySettingsModal();
}

function bindFreePlaySettingsModal() {
  const same = document.querySelector('[data-freeplay-same-deck]');
  if(same) same.onclick = function(){
    _freePlaySettingsDraft.sameDeck = !_freePlaySettingsDraft.sameDeck;
    const enabled = _freePlaySettingsDraft.sameDeck;
    same.classList.toggle('pri',enabled);
    same.setAttribute('aria-pressed',String(enabled));
    same.textContent = enabled ? 'Same Deck ✓' : 'Same Deck';
    if(typeof playMenuSfx === 'function') playMenuSfx();
  };
  document.querySelectorAll('[data-freeplay-landscape-mode]').forEach(function(button){
    button.onclick = function(){
      const mode = button.dataset.freeplayLandscapeMode === 'selected' ? 'selected' : 'random';
      _freePlaySettingsDraft.landscapeMode = mode;
      _freePlaySettingsNotice = mode;
      clearTimeout(_freePlaySettingsNoticeTimer);
      if(typeof playMenuSfx === 'function') playMenuSfx();
      else if(typeof playSfx === 'function') playSfx('modalConfirm');
      refreshFreePlaySettingsModal();
      _freePlaySettingsNoticeTimer = setTimeout(function(){
        _freePlaySettingsNotice = null;
        const notice = document.querySelector('.freeplay-settings-selection-notice');
        if(notice) notice.classList.remove('is-visible');
      }, 1900);
    };
  });
  document.querySelectorAll('[data-freeplay-landscape-step]').forEach(function(button){
    button.onclick = function(){
      if(typeof playMenuSfx === 'function') playMenuSfx();
      else if(typeof playSfx === 'function') playSfx('button');
      const current = freePlayLandscapeNumber(_freePlaySettingsDraft.landscapeId);
      const step = Number(button.dataset.freeplayLandscapeStep) < 0 ? -1 : 1;
      const next = ((current - 1 + step + 24) % 24) + 1;
      _freePlaySettingsDraft.landscapeMode = 'selected';
      _freePlaySettingsDraft.landscapeId = 'igb' + next;
      refreshFreePlaySettingsModal();
    };
  });
  const timer = document.getElementById('freeplay-turn-timer');
  if(timer && !timer.disabled) timer.oninput = function(){
    _freePlaySettingsDraft.turnTimerMinutes = Math.max(1, Math.min(10, Number(timer.value) || 3));
    const label = document.getElementById('freeplay-timer-value');
    if(label) label.textContent = _freePlaySettingsDraft.turnTimerMinutes + ' minute' + (_freePlaySettingsDraft.turnTimerMinutes === 1 ? '' : 's');
  };
}

function saveFreePlaySettingsAndReturn() {
  saveFreePlayGameSettings(_freePlaySettingsDraft || FREE_PLAY_DEFAULT_GAME_SETTINGS);
  _freePlaySettingsDraft = null;
  _freePlaySettingsNotice = null;
  clearTimeout(_freePlaySettingsNoticeTimer);
  closeModal();
  setTimeout(function(){ openFreePlayMenu({force:true}); }, 100);
}

function openFreePlaySettings() {
  _freePlaySettingsDraft = readFreePlayGameSettings();
  _freePlaySettingsNotice = null;
  clearTimeout(_freePlaySettingsNoticeTimer);
  showModal('Free Play Settings', freePlaySettingsModalHtml(_freePlaySettingsDraft), [
    {label:'Back', action:function(){ _freePlaySettingsDraft = null; _freePlaySettingsNotice = null; clearTimeout(_freePlaySettingsNoticeTimer); closeModal(); setTimeout(function(){ openFreePlayMenu({force:true}); }, 100); }},
    {label:'Save Settings', pri:true, action:saveFreePlaySettingsAndReturn}
  ], {immediate:true, skipDecorate:true});
  const modalBox = document.querySelector('#modal .modal');
  if(modalBox) modalBox.classList.add('freeplay-settings-modal');
  bindFreePlaySettingsModal();
}

window.fateGetFreePlayGameSettings = freePlayRoomGameSettings;
window.fatePrepareLocalFreePlayGameSettings = prepareLocalFreePlayGameSettings;
window.openFreePlaySettings = openFreePlaySettings;

const FREE_PLAY_MENU_IMAGES = [
  {
    key:'chosen',
    src:'optimized/backgrounds/ingamebackgrouds_igb9.jpg',
    fallback:'ingamebackgrouds/igb9.png?v=bg20260510d'
  },
  {
    key:'random',
    src:'optimized/backgrounds/ingamebackgrouds_igb4.jpg',
    fallback:'ingamebackgrouds/igb4.png?v=bg20260510d'
  },
  {
    key:'human',
    src:'ingamebackgrouds/igb1.png?v=bg20260705',
    fallback:'ingamebackgrouds/igb1.png?v=bg20260705'
  }
];

function getFreePlayImageSrc(path) {
  return typeof FATE_BACKGROUND_URL === 'function' ? FATE_BACKGROUND_URL(path) : path;
}

function getFreePlayMenuImage(key) {
  return FREE_PLAY_MENU_IMAGES.find(img => img.key === key) || FREE_PLAY_MENU_IMAGES[0];
}

function renderFreePlayArt(key) {
  const img = getFreePlayMenuImage(key);
  return `<span class="freeplay-mode-art"><img src="${getFreePlayImageSrc(img.src)}" alt="" loading="eager" decoding="async" fetchpriority="high" draggable="false" onerror="this.onerror=null;this.src='${img.fallback}';"></span>`;
}

function buildFreePlayMenuHtml() {
  const settings=readFreePlayGameSettings();
  const entries=[
    {name:'Normal Mode',image:'ingamebackgrouds/igb1.png',kind:'normal',description:"The standard singleplayer and multiplayer game mode for Fates Entwined, consisting of a 1v1 against either an AI opponent or a Human opponent. Build your deck, choose a deck, and play a match without affecting your ELO.",single:"openFreePlayPath('ai',false)",multi:"openFreePlayPath('human',false)"},
    {name:'Headmaster’s Challenge',image:'pfp/pfp6.png',kind:'headmaster',description:"Jorge Alvarez's seat in Havano, although High and powerful, is still beset by the former proponents of the Old Elite. Take upon his role as Esteemed Headmaster of The Company, complete with all of the resources that The Company has to offer, and decisively repel those that would threaten the Freedom of Caribbea.",single:"openFreePlayPath('ai',true)",multi:"openFreePlayPath('human',true)"},
    {name:'Jeremiah’s Expedition',image:'pfp/pfp57.png',kind:'expedition',description:"From the scorching expanses of the Taklamakan to the frigid wastes of the Canadian tundra, Jeremiah's Expeditions are what builds ALPINE's web of contacts while simultaneously performing special operations that subtely change the fate of nations and of the world. Embark now on a new expedition, and may you travel to all the corners of the known world.",single:'closeModal();openCampaign()',multi:'closeModal();openCampaign()'}
  ];
  return '<div class="freeplay-mode-shell freeplay-mode-selection"><section class="freeplay-mode-hero"><div><div class="freeplay-mode-kicker">FREE PLAY</div><h2>Choose Your Mode</h2></div></section><button class="freeplay-settings-open" type="button" onclick="closeModal();setTimeout(()=>openFreePlaySettings(),100);"><span class="freeplay-settings-open-seal freeplay-settings-open-seal-left" aria-hidden="true"><i></i></span><span class="freeplay-settings-open-copy"><small>Room Configuration</small><b>Game Settings</b><em><span class="freeplay-settings-rule"><small>Landscape</small><strong>'+escapeHtml(freePlaySettingsLandscapeSummary(settings))+'</strong></span><span class="freeplay-settings-rule"><small>Turn Timer</small><strong>'+escapeHtml(freePlaySettingsTimerSummary(settings))+'</strong></span></em></span><span class="freeplay-settings-open-seal freeplay-settings-open-seal-right" aria-hidden="true"><i></i></span></button><div class="freeplay-settings-inline-note">Room settings note: the first player to enter a Free Play room sets the landscape, timer and Same Deck option for both players.</div><div class="freeplay-mode-grid">'+entries.map(e=>'<section class="freeplay-mode-card '+e.kind+'"><span class="freeplay-mode-art"><img src="'+e.image+'" alt="" draggable="false"></span><span class="freeplay-mode-copy"><span class="freeplay-mode-label">'+e.name+'</span><em>'+e.description+'</em></span><div class="freeplay-mode-actions">'+(e.kind==='expedition'?'<button type="button" style="grid-column:1/-1;width:100%" class="freeplay-mode-cta" onclick="'+e.single+'">Start</button>':'<button type="button" class="freeplay-mode-cta" onclick="'+e.single+'">Singleplayer</button><button type="button" class="freeplay-mode-cta" onclick="'+e.multi+'">Multiplayer</button>')+'</div></section>').join('')+'</div></div>';
}

function warmFreePlayMenuAssets() {
  if(_freePlayWarmupPromise) return _freePlayWarmupPromise;
  buildFreePlayMenuHtml();
  const sources = ['ingamebackgrouds/igb1.png','pfp/pfp6.png','pfp/pfp57.png'];
  _freePlayWarmupPromise = Promise.all(sources.map(src => new Promise(resolve => {
    const img = new Image();
    let done = false;
    const finish = () => {
      if(done) return;
      done = true;
      resolve(src);
    };
    const timer = setTimeout(finish, 1800);
    img.onload = () => { clearTimeout(timer); finish(); };
    img.onerror = () => { clearTimeout(timer); finish(); };
    try { img.decoding = 'async'; } catch(e) {}
    try { img.loading = 'eager'; } catch(e) {}
    img.src = src;
    if(typeof img.decode === 'function') img.decode().then(() => {
      clearTimeout(timer);
      finish();
    }).catch(() => {});
  })));
  return _freePlayWarmupPromise;
}

try {
  window.fateBuildFreePlayMenuHtml = buildFreePlayMenuHtml;
  window.fateWarmFreePlayMenuAssets = warmFreePlayMenuAssets;
} catch(e) {}

// Fit the complete menu as one composition; no internal scroll areas.
function fitFreePlayMenu(box) {
  window._freePlayFitCleanup?.();
  const root=document.getElementById('modal');
  let frame=0,closed=false;
  const fit=()=>{
    frame=0;
    if(closed)return;
    if(!root?.classList.contains('on')||!box.querySelector('.freeplay-mode-selection')){cleanup();return;}
    const viewport=window.visualViewport;
    const width=viewport?.width||window.innerWidth,height=viewport?.height||window.innerHeight;
    const scale=Math.min(1,Math.max(1,width-24)/box.offsetWidth,Math.max(1,height-24)/box.offsetHeight);
    box.style.setProperty('--freeplay-fit',String(scale));
  };
  const schedule=()=>{if(!closed&&!frame)frame=requestAnimationFrame(fit);};
  const sizeObserver=new ResizeObserver(schedule);
  const contentObserver=new MutationObserver(schedule);
  const cleanup=()=>{
    if(closed)return;closed=true;cancelAnimationFrame(frame);
    sizeObserver.disconnect();contentObserver.disconnect();
    window.removeEventListener('resize',schedule);
    window.visualViewport?.removeEventListener('resize',schedule);
    box.style.removeProperty('--freeplay-fit');
    if(window._freePlayFitCleanup===cleanup)window._freePlayFitCleanup=null;
  };
  window._freePlayFitCleanup=cleanup;
  sizeObserver.observe(box);
  contentObserver.observe(root,{attributes:true,attributeFilter:['class'],childList:true,subtree:true});
  window.addEventListener('resize',schedule);
  window.visualViewport?.addEventListener('resize',schedule);
  document.fonts?.ready.then(schedule);
  fit();
}

function openFreePlayMenu(options) {
  const opts = options || {};
  const now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
  if(!opts.force && now - _freePlayMenuOpeningAt < 220) return;
  _freePlayMenuOpeningAt = now;
  CURRENT_MODE = 'free';
  G._pickDeckAfterAi = false;
  G._freePlayDeckReady = false;
  G._selectedAI = null;
  closeAllOverlays();
  seedBuiltInPresets();
  syncStarterPresetMetadata();
  warmFreePlayMenuAssets();
  showModal(
    'Free Play',
    buildFreePlayMenuHtml(),
    [{label:'Cancel', action:closeModal}],
    {immediate:true, skipDecorate:true}
  );
  const modalBox = document.querySelector('#modal .modal');
  if(modalBox){modalBox.classList.add('freeplay-mode-modal');fitFreePlayMenu(modalBox);}
}


// --- OPPONENT FOUND OVERLAY (standalone, no modal) ---
function showOpponentFound(ai, aiWins, aiLosses, onContinue) {
  playSfx('starPlace');
  removeOpponentFound(); // clean up any existing
  const aiImg = typeof getAIProfileImg === 'function' ? getAIProfileImg(ai, 'circle') : (ai.img || ai.profileImg || null);
  const el = document.createElement('div');
  el.id = 'opponent-found-overlay';
  el.className = 'opp-found-overlay';
  el.innerHTML = `
    <div class="ai-found-card">
      <div class="ai-found-label">OPPONENT FOUND</div>
      <div class="ai-found-pic">
        ${aiImg?'<img src="'+aiImg+'">':'<span>AI</span>'}
      </div>
      <div class="ai-found-name">${escapeHtml(ai.name)}</div>
      <div style="margin:.2rem auto;">${renderRankBadge(ai.elo)}</div>
      <div class="ai-found-elo">${ai.elo} ELO</div>
      <div class="ai-found-stats">
        <div><span class="ai-found-w">${aiWins}</span><span class="ai-found-lbl">W</span></div>
        <div><span class="ai-found-l">${aiLosses}</span><span class="ai-found-lbl">L</span></div>
      </div>
      <button class="btn sm pri ai-found-btn" id="opp-found-btn">Continue</button>
    </div>`;
  document.body.appendChild(el);
  requestAnimationFrame(()=> el.classList.add('on'));
  document.getElementById('opp-found-btn').onclick = () => {
    removeOpponentFound();
    onContinue();
  };
}
function removeOpponentFound() {
  const el = document.getElementById('opponent-found-overlay');
  if(el) el.remove();
}
window.removeOpponentFound = removeOpponentFound;

// Supporters are tributed when consolidating characters. Budget enough baseline
// reinforcement for every character, without assuming conditional discounts or
// extra reinforcement effects will trigger; those effects improve the surplus.
function buildFreePlayRandomDeck(){
  return window.FateRandomizedDeck.buildRandomizedDeck(CARDS,window.fateSupportCompanyCategories);
}

window.startRandomDeckFreePlayHuman = function(){
  G._freePlayRandomized=true;
  CURRENT_MODE = 'free';
  G._aiRewardMultiplier = 1;
  const deck = buildFreePlayRandomDeck();
  if(!deck){ toast('A random deck is unavailable right now'); return; }
  G.p1Deck = [...deck];
  window.FATE_ONLINE_PENDING_ROOM_DECK = {
    selectedDeckKey:'freeplay_random', selectedDeckName:'Surprise Deck', deckIds:[...deck]
  };
  showMatchmakingScreen({onlineQueue:true, queueMode:'freeplay'});
};

window.startRandomDeckFreePlayAI = function(){
  G._freePlayRandomized=true;
  const aiList = typeof getRandomMatchAIOpponents === 'function' ? getRandomMatchAIOpponents() : AI_OPPONENTS;
  if(!Array.isArray(aiList) || !aiList.length){ toast('No AI opponents available'); return; }
  const deck = buildFreePlayRandomDeck();
  if(!deck){ toast('A random deck is unavailable right now'); return; }
  CURRENT_MODE = 'free';
  G._pickDeckAfterAi = false;
  G._aiRewardMultiplier = 1;
  G.p1Deck = [...deck];
  selectAIOpponent(aiList[Math.floor(Math.random()*aiList.length)], {skipFollowup:true});
  startGame(true);
};

window.startRandomAiFreePlay = function(){
  const aiList = typeof getRandomMatchAIOpponents === 'function' ? getRandomMatchAIOpponents() : AI_OPPONENTS;
  if(!Array.isArray(aiList) || aiList.length===0){
    toast('No AI opponents available');
    return;
  }
  CURRENT_MODE = 'free';
  G._pickDeckAfterAi = false;
  G._selectedAI = null;
  const ai = aiList[Math.floor(Math.random() * aiList.length)];
  const lbEntry = LEADERBOARD.find(e=>e.username===ai.name);
  const aiWins = lbEntry?.wins || 0;
  const aiLosses = lbEntry?.losses || 0;
  showOpponentFound(ai, aiWins, aiLosses, ()=> selectAIOpponent(ai));
};

window.startFreePlayMatchmaking = function(){
  CURRENT_MODE = 'free';
  G._aiRewardMultiplier = 1;
  const presets = getDeckPickPresetsForCurrentMode();
  const keys = Object.keys(presets);
  if(keys.length > 0){
    G._pickDeckAfterMatchmaking = true;
    renderChallengerDeckPickModal(0);
  } else if(G.p1Deck && G.p1Deck.length === 40){
    // Use title screen deck directly
    window.FATE_ONLINE_PENDING_ROOM_DECK = {
      selectedDeckKey:'custom',
      selectedDeckName:'Current Custom Deck',
      deckIds:[...G.p1Deck]
    };
    showMatchmakingScreen({onlineQueue:true, queueMode:'freeplay'});
  } else {
    toast('Build a deck first in the Deck Builder or Challenger mode');
  }
};

function starterAccountIsReady() {
  const uid = window.FateOnline?.auth?.currentUser?.uid || window._fateCloudUid;
  if(uid && (!window._fateCloudReady || window._fateCloudUid !== uid)){
    toast('Your account data has not finished syncing. Please wait, or sign in again if syncing failed.');
    return false;
  }
  return true;
}

function openChallengerMenu() {
  if(!starterAccountIsReady()) return;
  CURRENT_MODE = 'challenger';
  closeAllOverlays();
  seedBuiltInPresets();
  syncStarterPresetMetadata();
  preloadChallengerAssets();
  if(!USER_PROFILE.starterChosen){
    showStarterPick();
  } else {
    showScreen('s-challenger');
    switchChTab('play');
  }
}

// ─── STARTER PICK ───
function showStarterPick() {
  showScreen('s-starter-pick');
  const grid = document.getElementById('starter-deck-grid');
  grid.innerHTML = '';
  STARTER_DECKS.forEach(deck=>{
    const face = CARDS.find(c=>c.id===deck.faceCardId);
    const useCanvasPreview = false;
    const el = document.createElement('div');
    el.className = 'starter-deck-card';
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', `Preview ${deck.name}`);
    el.innerHTML = `
      <div class="starter-deck-art">${useCanvasPreview ? '<canvas class="canvas-deck-preview-hero" aria-hidden="true"></canvas>' : (face?.img ? `<img src="${face.img}" alt="" onerror="this.style.display='none'">` : '')}</div>
      <div class="starter-deck-body">
        <div class="starter-deck-title">${escapeHtml(deck.name)}</div>
        <div class="starter-deck-desc">${escapeHtml(deck.description)}</div>
        <button class="btn pri starter-deck-pick-btn">Choose This Deck</button>
      </div>`;
    el.addEventListener('click', ()=>previewStarterDeck(deck.id));
    el.addEventListener('keydown', e=>{
      if(e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      previewStarterDeck(deck.id);
    });
    el.querySelector('button').onclick = e=>{
      e.stopPropagation();
      pickStarterDeck(deck.id);
    };
    grid.appendChild(el);
    if(useCanvasPreview) scheduleCanvasDeckPreviewTile(el, {hero: face, minis: []});
  });
}

function getStarterDeckPreviewPreset(starterId) {
  const deck = STARTER_DECKS.find(d=>d.id===starterId);
  if(!deck) return null;
  return {
    name: deck.name,
    description: deck.description,
    theme: deck.theme,
    ids: [...deck.ids],
    faceCardId: deck.faceCardId,
    displayCardIds: deck.displayCardIds,
    starter: true,
    starterId: deck.id
  };
}

function previewStarterDeck(starterId) {
  const preset = getStarterDeckPreviewPreset(starterId);
  if(!preset) return;
  if(typeof playMenuSfx === 'function') playMenuSfx();
  viewChallengerDeckContents(`starter_preview_${starterId}`, {
    preset,
    plainHeroImage: true,
    onBack: ()=>closeModal()
  });
}

let _starterChoicePending = false;
async function pickStarterDeck(starterId) {
  if(_starterChoicePending || !starterAccountIsReady() || USER_PROFILE.starterChosen) return;
  const deck = STARTER_DECKS.find(d=>d.id===starterId);
  if(!deck) return;
  const profile = JSON.parse(JSON.stringify(USER_PROFILE));
  // Grant all cards in the starter deck to the profile
  if(!profile.ownedCards) profile.ownedCards = {};
  deck.ids.forEach(id=>{
    profile.ownedCards[id] = (profile.ownedCards[id]||0) + 1;
  });
  // Save deck as a challenger preset
  if(!profile.challengerPresets) profile.challengerPresets = {};
  const pid = createChallengerDeckId('ch_'+starterId);
  profile.challengerPresets[pid] = {
    name: deck.name,
    description: deck.description,
    theme: deck.theme,
    ids: [...deck.ids],
    faceCardId: deck.faceCardId,
    displayCardIds: deck.displayCardIds,
    starter: true,
    starterId: deck.id
  };
  profile.unopenedProfilePacks = (profile.unopenedProfilePacks||0) + 3;
  profile.unopenedPacks = (profile.unopenedPacks||0) + 3;
  profile.starterChosen = true;
  profile.starterDeckId = starterId;
  profile._clientUpdatedAt = Date.now();
  _starterChoicePending = true;
  try {
    const uid = window.FateOnline?.auth?.currentUser?.uid || window._fateCloudUid;
    const accepted = uid ? await window.FateCloudSave.saveStarterChoice(profile) : profile;
    Object.assign(USER_PROFILE, accepted);
    const selected = STARTER_DECKS.find(d=>d.id === accepted.starterDeckId) || deck;
    G.p1Deck = [...selected.ids];
    G.dbCurrentPlayer = 0;
    saveProfile();
  } catch(error){
    console.warn('Starter choice save failed', error);
    toast('Could not save your starter deck to your account. Please try again.');
    return;
  } finally {
    _starterChoicePending = false;
  }
  toast('Your starter deck is saved to your profile.');
  setTimeout(()=>{
    showScreen('s-challenger');
    switchChTab('play');
  },700);
}

// ─── CHALLENGER HUB UI ───
let _currentChTab = 'play';
const _chTabDomState = {};
let _chBackgroundRequest = 0;
const _chDecodedBackgrounds = new Set();

function setChTabBackground(tab) {
  const bgEl = document.querySelector('#s-challenger .screen-bg img');
  if(!bgEl) return;
  const tabBg = {play:TITLE_BG_PATH(2), war:TITLE_BG_PATH(4), campaign:TITLE_BG_PATH(4), lore:INGAME_BG_PATH(15), store:TITLE_BG_PATH(3), collection:TITLE_BG_PATH(4), deckbuilder:TITLE_BG_PATH(5)};
  const nextBackground = tabBg[tab] || TITLE_BG_PATH(2);
  if(bgEl.getAttribute('src') === nextBackground) return;
  const request = ++_chBackgroundRequest;
  if(_chDecodedBackgrounds.has(nextBackground)) {
    bgEl.src = nextBackground;
    return;
  }
  // Decode large menu art away from the click frame. Keep the current art in
  // place until the replacement is ready so tab input never waits on decode.
  const preload = new Image();
  preload.src = nextBackground;
  const ready = typeof preload.decode === 'function' ? preload.decode().catch(()=>{})
    : new Promise(resolve=>{preload.onload=resolve;preload.onerror=resolve;});
  ready.then(()=>{
    _chDecodedBackgrounds.add(nextBackground);
    if(request === _chBackgroundRequest && _currentChTab === tab && bgEl.isConnected) bgEl.src = nextBackground;
  });
}

function cleanupChTabPaneBeforeDetach(pane) {
  if(!pane) return;
  try {
    const tab = pane.dataset && pane.dataset.tab;
    if(tab) {
      _chTabDomState[tab] = _chTabDomState[tab] || {};
      _chTabDomState[tab].scrollTop = pane.scrollTop || 0;
      const scroller = pane.querySelector('.cdb-collection,.cdb-decklist,.collection-grid,[data-preserve-scroll]');
      if(scroller) _chTabDomState[tab].innerScrollTop = scroller.scrollTop || 0;
      if(window.FateMenuViews && typeof window.FateMenuViews.markDetached === 'function') {
        window.FateMenuViews.markDetached('challenger:' + tab);
      }
    }
    pane.querySelectorAll('.canvas-card-grid-mode').forEach(node=>{
      if(typeof node.__fateCanvasGridCleanup === 'function') node.__fateCanvasGridCleanup();
    });
  } catch(e) {}
}

function getChTabPane(tab, create=true) {
  const content = document.getElementById('ch-content');
  if(!content) return null;
  if(create && content.dataset.persistentTabs !== '1') {
    content.innerHTML = '';
    content.dataset.persistentTabs = '1';
  }
  let pane = content.querySelector(':scope > .ch-tab-pane[data-tab="'+tab+'"]');
  if(!pane && create) {
    pane = document.createElement('div');
    pane.className = 'ch-tab-pane';
    pane.dataset.tab = tab;
    pane.hidden = true;
    pane.style.display = 'none';
    content.appendChild(pane);
  }
  if(pane) pane.classList.toggle('ch-cdb-content', tab === 'deckbuilder');
  return pane;
}

function getChRendererForTab(tab) {
  return {
    play:renderChPlayTab,
    war:window.renderChWarEventTab,
    campaign:window.renderChCampaignTab,
    lore:window.renderChLoreTab,
    store:renderChStoreTab,
    collection:renderChCollectionTab,
    deckbuilder:renderChDeckBuilderTab
  }[tab] || null;
}

function getChTabStateSig(tab) {
  const p = typeof USER_PROFILE !== 'undefined' ? USER_PROFILE : {};
  const presets = p.challengerPresets || {};
  const cdbDeck = tab==='deckbuilder' ? _cdbCurrentDeckIds.join(',') : '';
  const cdbSaved = typeof _cdbCurrentDeckId !== 'undefined' ? (_cdbCurrentDeckId || '') : '';
  const base = [
    tab,
    p.starlight || 0,
    p.unopenedPacks || 0,
    p.unopenedBooster2Packs || 0,
    p.unopenedBooster3Packs || 0,
    p.unopenedBooster4Packs || 0,
    p.unopenedProfilePacks || 0,
    p.challengerElo || 600,
    Object.keys(presets).sort().map(k=>{
      const deck = presets[k] || {};
      return k + ':' + (deck.name || '') + ':' + (deck.ids || []).join(',');
    }).join('|')
  ];
  if(tab === 'store' || tab === 'collection' || tab === 'deckbuilder') {
    const owned = (window.FateChallengerAccess?.collection() || p.ownedCards || {});
    base.push(Object.keys(owned).sort().map(k=>k+':' + owned[k]).join(','));
  }
  if(tab === 'deckbuilder') base.push(cdbSaved, cdbDeck);
  return base.join('||');
}

function ensureChTabMenuView(tab) {
  if(!window.FateMenuViews) return;
  window.FateMenuViews.register('challenger:' + tab, {
    root:()=>getChTabPane(tab),
    signature:()=>getChTabStateSig(tab),
    render:({root})=>{
      const render = getChRendererForTab(tab);
      if(typeof render !== 'function') return false;
      render(root);
      root.dataset.mounted = '1';
      return true;
    },
    onFresh:({root})=>{
      if(root) root.dataset.mounted = '1';
    }
  });
}

function resolveChRenderTarget(content, tab) {
  const parent = document.getElementById('ch-content');
  if(content === parent) return getChTabPane(tab);
  return content;
}

function setChTabPaneVisibility(content, activePane) {
  if(!content || !activePane) return;
  Array.from(content.querySelectorAll(':scope > .ch-tab-pane')).forEach(node=>{
    const active = node === activePane;
    // Cached panes must leave layout completely, including the deck builder
    // whose later display:flex rule otherwise overrides the hidden-pane CSS.
    if(node.hidden !== !active) node.hidden = !active;
    if(node.classList.contains('active') !== active) node.classList.toggle('active', active);
    const ariaHidden = active ? 'false' : 'true';
    if(node.getAttribute('aria-hidden') !== ariaHidden) node.setAttribute('aria-hidden', ariaHidden);
    if(active) {
      if(node.style.getPropertyValue('display')) node.style.removeProperty('display');
      if(node.hasAttribute('inert')) node.removeAttribute('inert');
    } else {
      if(node.style.getPropertyValue('display') !== 'none' || node.style.getPropertyPriority('display') !== 'important') node.style.setProperty('display', 'none', 'important');
      if(!node.hasAttribute('inert')) node.setAttribute('inert', '');
    }
  });
}

function restoreChTabScroll(tab, pane) {
  const state = _chTabDomState[tab];
  if(!state || !pane) return;
  requestAnimationFrame(function(){
    try {
      pane.scrollTop = state.scrollTop || 0;
      const scroller = pane.querySelector('.cdb-collection,.cdb-decklist,.collection-grid,[data-preserve-scroll]');
      if(scroller) scroller.scrollTop = state.innerScrollTop || 0;
    } catch(e) {}
  });
}

function switchChTab(tab, opts) {
  const options = opts || {};
  const previousTab = _currentChTab;
  if(tab === 'war' && typeof window.refreshFateWarfrontState === 'function') window.refreshFateWarfrontState();
  if(typeof window.setWarfrontMusicActive === 'function') window.setWarfrontMusicActive(tab === 'war');
  if(typeof window.closeLoreWindow === 'function') window.closeLoreWindow();
  if(typeof window.dismissCardInfoOverlay === 'function') window.dismissCardInfoOverlay();
  if(!options.warmup) {
    if(typeof window.closeModal === 'function') window.closeModal({silent:tab === 'store' && !document.querySelector('#modal.on')});
    else document.getElementById('modal')?.classList.remove('on');
  }
  const forceLoreArchive = tab === 'lore';
  if(typeof window.fateResetChallengerLoreState === 'function' && (forceLoreArchive || previousTab === 'lore')) {
    window.fateResetChallengerLoreState({render:false});
  } else if(previousTab === 'lore') {
    document.getElementById('s-challenger')?.classList.remove('ch-lore-reading');
  }
  const sameTab = _currentChTab === tab;
  _currentChTab = tab;
  document.querySelectorAll('#s-challenger .ch-tab').forEach(button=>{
    const active = button.dataset.tab === tab;
    button.classList.toggle('active', active);
    if(active) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  updateChTopbar();
  setChTabBackground(tab);
  const content = document.getElementById('ch-content');
  if(!content) return;
  content.classList.toggle('ch-cdb-content', tab === 'deckbuilder');
  content.classList.toggle('ch-store-content', tab === 'store');
  const pane = getChTabPane(tab);
  if(!pane) return;
  ensureChTabMenuView(tab);
  const renderTab = function(){
    setChTabPaneVisibility(content, pane);
    const render = getChRendererForTab(tab);
    const shouldRender = options.force === true || forceLoreArchive || sameTab || pane.dataset.mounted !== '1' || pane.childElementCount === 0;
    // A mounted, unchanged tab already owns live DOM. Avoid rebuilding its
    // potentially large state signature and walking the pane a second time.
    if(window.FateMenuViews) {
      window.FateMenuViews.render('challenger:' + tab, {force:shouldRender});
      pane.dataset.mounted = '1';
    } else if(shouldRender && typeof render === 'function') {
      render(pane);
      pane.dataset.mounted = '1';
    }
    content.dataset.renderedTab = tab;
    content.dataset.activeTab = tab;
    content.style.opacity='1';
    restoreChTabScroll(tab, pane);
  };
  // Immediate navigation also prevents stale delayed renders after rapid clicks.
  content.style.transition='none';
  content.style.opacity='1';
  renderTab();
  window.dispatchEvent(new CustomEvent('fate-challenger-tab-changed', {detail:{tab}}));
}

function updateChTopbar() {
  const slVal = document.getElementById('ch-starlight-val');
  const eloVal = document.getElementById('ch-elo-val');
  const balance = Number(USER_PROFILE.starlight || 0).toLocaleString('en-US');
  if(slVal && slVal.textContent !== balance) {
    slVal.textContent = balance;
    if(_currentChTab === 'store') window.FateChallengerStore.syncBalance();
  }
  if(eloVal) {
    const eloText = String(USER_PROFILE.challengerElo ?? 600);
    if(eloVal.textContent !== eloText) eloVal.textContent = eloText;
    eloVal.classList.toggle('four-digit-elo', eloText.length >= 4);
    eloVal.classList.toggle('three-digit-elo', eloText.length === 3);
  }
  const profile = document.getElementById('cf-rank');
  const elo = Number(USER_PROFILE.challengerElo ?? 600);
  if(!profile) return;
  const play = _currentChTab === 'play' && getChTabPane('play', false);
  if(profile.dataset.elo === String(elo) && !play) return;
  const info = getRankProgressInfo(elo);
  if(profile.dataset.elo !== String(elo)){
    const next = info.nextRank ? `${info.pointsToNext} ELO to ${info.nextRank.name}` : 'Top rank reached';
    profile.innerHTML = `
      <span class="cf-crest" aria-hidden="true"><img alt="" src="rankicons/${getRankIconIdByName(info.currentRank.name)}.png"></span>
      <div class="cf-rank-name"><small>Current Rank</small><strong>${info.currentRank.name}</strong></div>
      <div class="cf-progress">
        <div><span>Division Progress</span><b>${info.progressPct}%</b></div>
        <div class="cf-bar"><i style="width:${info.progressPct}%"></i></div>
        <p>${next}</p>
      </div>`;
    profile.dataset.elo = String(elo);
  }
  // Play can stay mounted while the player visits the store or edits a deck.
  if(play) updateChPlayRecord(play, info);
}

function updateChPlayRecord(pane, info) {
  const division = pane.querySelector('.cf-position');
  const history = pane.querySelector('.cf-record');
  if(division) division.textContent = `#${info.divisionRank} / ${info.divisionSize}`;
  if(history) history.textContent = `${Number(USER_PROFILE.challengerWins || 0)}W\u2002${Number(USER_PROFILE.challengerLosses || 0)}L`;
}

function renderChPlayTab(content) {
  content = resolveChRenderTarget(content, 'play');
  if(!content) return;
  content.innerHTML = `
    <div class="cf-play">
      <div class="cf-fronts">
        <div class="cf-battle cf-human">
          <img src="${FATE_BACKGROUND_URL('ingamebackgrouds/igb7.png')}" alt="" draggable="false">
          <span class="cf-caption">
            <span class="cf-sigil"><svg class="cf-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 2l4 1 12 13-3 3L3 6zM14.3 20.5l6.2-6.2M18 18l4 4M21 2l-4 1-4 4.5m3.1 3.1L21 6zM8 11l-3 5 3 3 3-4M3.5 14.3l6.2 6.2M6 18l-4 4"/><path d="M1.8 20.3 3.7 22M22.2 20.3 20.3 22" stroke-width="2"/></svg></span>
            <strong>Ranked Human</strong>
            <span class="cf-description">Face another player and climb the ladder.</span>
            <button type="button" class="cf-cta" onclick="chStartMatchmaking()">Find Match <svg class="cf-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12h19m-7-6 7 6-7 6"/></svg></button>
          </span>
        </div>
        <div class="cf-battle cf-ai">
          <img src="${FATE_BACKGROUND_URL('ingamebackgrouds/igb3.png')}" alt="" draggable="false">
          <span class="cf-caption">
            <span class="cf-sigil"><svg class="cf-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21h15l-1-3H6zM8 17c0-3 1-4.5 4-7l-5.7 2.2L4 10l5-6-.3-2 3 1.4C18 3 20 9 18 17M12 6.6h-.5M5.2 9.5l1 .5M14 5.8q4 3.4 1.4 9.2"/></svg></span>
            <strong>AI Challenge</strong>
            <span class="cf-description">Take on a random AI opponent.</span>
            <button type="button" class="cf-cta" onclick="chStartVsAI()">Random AI <svg class="cf-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 6h3c5 0 8 12 13 12h4m-4-4 4 4-4 4M2 18h3q3 0 5-4M14 9q2-3 4-3h4m-4-4 4 4-4 4"/></svg></button>
          </span>
        </div>
        <svg class="cf-seam" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path d="M55 0 45 100" stroke="#f5d99795" stroke-width="13"/>
          <path d="M55 0 45 100" stroke="#17131ec0" stroke-width="11"/>
          <path d="M55 0 45 100" stroke="#ffe4ae" stroke-width="3"/>
        </svg>
        <i class="cf-gem" aria-hidden="true"></i>
      </div>
      <div class="cf-bottom"><div id="cf-rank"></div><div class="cf-links">
        <button type="button" onclick="showLeaderboard()">${challengerStandingsIcon(true)}<span>Leaderboard</span></button>
        <button type="button" onclick="showDivisionPage()">${challengerStandingsIcon(false)}<span>Divisions</span><small class="cf-position"></small></button>
        <button type="button" onclick="showMatchHistory()"><svg class="cf-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.8 7.5A9 9 0 1 1 3 14M2 3.7l.7 5.1L8 8M12 6v6l4 2.5"/></svg><span>Recent Matches</span><small class="cf-record"></small></button>
        <button type="button" onclick="switchChTab('deckbuilder')"><svg class="cf-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="2.5" width="12.5" height="17" rx="1.1"/><path d="M5.5 5.5 1.7 6.6l4.4 15.6 9.4-2.6"/><path d="m14.7 6 .9 3.7 3.2 1.2-3.2 1-.9 4-.9-4-3.2-1 3.2-1.2z" fill="currentColor" stroke="none"/></svg><span>My Decks</span></button>
      </div>
    </div></div>`;
  updateChTopbar();
}

function getOrderedChallengerDeckKeys() {
  const presets = USER_PROFILE.challengerPresets || {};
  return Object.keys(presets).sort((a,b)=>{
    const pa = presets[a] || {};
    const pb = presets[b] || {};
    const sa = typeof pa.sortOrder === 'number' ? pa.sortOrder : 1000;
    const sb = typeof pb.sortOrder === 'number' ? pb.sortOrder : 1000;
    if(sa !== sb) return sa - sb;
    return String(pa.name || a).localeCompare(String(pb.name || b));
  });
}

function getDeckPickPresetsForCurrentMode() {
  if(CURRENT_MODE === 'free') return (typeof PRESET_DECKS !== 'undefined' && PRESET_DECKS) ? PRESET_DECKS : {};
  return USER_PROFILE.challengerPresets || {};
}

function getOrderedDeckPickKeysForCurrentMode() {
  if(CURRENT_MODE !== 'free') return getOrderedChallengerDeckKeys();
  const presets = getDeckPickPresetsForCurrentMode();
  return Object.keys(presets).sort((a,b)=>String(presets[a]?.name || a).localeCompare(String(presets[b]?.name || b)));
}

function markPresetTitleLineClasses(container) {
  if(!container) return;
  requestAnimationFrame(function(){
    container.querySelectorAll('.preset-browse-tile, .preset-card').forEach(function(tile){
      const nameEl = tile.querySelector('.preset-name');
      if(!nameEl || !window.getComputedStyle) return;
      let lines = 1;
      try {
        const range = document.createRange();
        range.selectNodeContents(nameEl);
        const tops = [];
        Array.from(range.getClientRects()).forEach(function(rect){
          if(rect.width < 1 || rect.height < 1) return;
          const top = Math.round(rect.top);
          if(!tops.some(function(existing){ return Math.abs(existing - top) <= 2; })) tops.push(top);
        });
        range.detach();
        lines = Math.max(1, tops.length);
      } catch(e) {
        const lineHeight = parseFloat(getComputedStyle(nameEl).lineHeight) || nameEl.getBoundingClientRect().height || 1;
        lines = Math.max(1, Math.round(nameEl.getBoundingClientRect().height / lineHeight));
      }
      tile.classList.toggle('preset-title-single-line', lines <= 1);
      tile.classList.toggle('preset-title-two-line', lines > 1);
    });
  });
}

function resequenceChallengerDeckOrder(orderKeys) {
  const presets = USER_PROFILE.challengerPresets || {};
  orderKeys.forEach((pid, idx)=>{
    if(presets[pid]) presets[pid].sortOrder = idx;
  });
  saveProfile();
}

let _challengerDeckPickPage = 0;
let challengerOrderFromLibrary = false;

window.returnFromChallengerDeckOrderEditor = function(){
  if(challengerOrderFromLibrary) browseChallengerDecks();
  else renderChallengerDeckPickModal(_challengerDeckPickPage);
};
window.closeChallengerDeckOrderEditor = window.returnFromChallengerDeckOrderEditor;

window.moveChallengerDeckOrder = function(pid, dir){
  const keys = getOrderedChallengerDeckKeys();
  const idx = keys.indexOf(pid);
  if(idx < 0) return;
  const swapIdx = idx + dir;
  if(swapIdx < 0 || swapIdx >= keys.length) return;
  const tmp = keys[idx];
  keys[idx] = keys[swapIdx];
  keys[swapIdx] = tmp;
  resequenceChallengerDeckOrder(keys);
  renderChallengerDeckOrderEditor();
};

function renderChallengerDeckOrderEditor() {
  showPresetSequence(false,getOrderedChallengerDeckKeys(),window.returnFromChallengerDeckOrderEditor);
}

function openDeckPickModalChrome(title, actions, extraClasses) {
  if(typeof resetModalChrome === 'function') resetModalChrome();
  const modalEl = document.getElementById('modal');
  const titleEl = document.getElementById('modal-title');
  const bodyEl = document.getElementById('modal-body');
  const actsEl = document.getElementById('modal-acts');
  const modalBox = document.querySelector('#modal .modal');
  if(titleEl) titleEl.textContent = title || '';
  if(bodyEl){
    bodyEl.innerHTML = '';
    bodyEl.style.overflow = 'hidden';
    bodyEl.style.maxHeight = 'none';
  }
  if(actsEl){
    actsEl.innerHTML = '';
    (actions || []).forEach(a=>{
      const btn = document.createElement('button');
      btn.className = 'btn sm' + (a.danger ? ' danger' : '') + (a.pri ? ' pri' : '');
      btn.textContent = a.label;
      btn.onclick = function(e){
        if(typeof playSfx === 'function'){
          const label = String(a.label || '').toLowerCase();
          const cancelLike = a.danger || /cancel|close|back|skip|decline|no|leave/.test(label);
          playSfx(a.sfx || (cancelLike ? 'modalCancel' : 'modalConfirm'));
        }
        if(typeof a.action === 'function') return a.action(e);
      };
      actsEl.appendChild(btn);
    });
  }
  if(modalBox){
    modalBox.classList.add('title-my-decks-modal', 'choose-deck-canonical-modal', 'choose-deck-runtime-modal', ...(extraClasses || []));
    modalBox.dataset.chooseDeckModal = '1';
  }
  if(modalEl){
    modalEl.dataset.chooseDeckOpen = '1';
    modalEl.classList.add('on', 'no-edge-corners-modal');
  }
  if(document.body) document.body.classList.add('choose-deck-open');
  if(typeof playSfx === 'function') playSfx('menuOpen');
}

function getChooseDeckPresentation(pid, preset, options) {
  const ids = Array.isArray(preset?.ids) ? preset.ids : [];
  const usableIds = ids.filter(id=>!(options.freeMode && typeof isRetiredCardForBuilder === 'function' && isRetiredCardForBuilder(id)));
  const sampleCards = [...new Set(usableIds)].map(id=>CARDS.find(c=>c.id===id)).filter(Boolean);
  const hero = preset?.faceCardId ? CARDS.find(c=>c.id===preset.faceCardId) : ([...sampleCards].sort((a,b)=>(b.fate||0)-(a.fate||0))[0] || sampleCards[0]);
  const displayIds = Array.isArray(preset?.displayCardIds) ? preset.displayCardIds : [];
  const miniIds = [];
  displayIds.forEach(id=>{
    if(options.freeMode && typeof isRetiredCardForBuilder === 'function' && isRetiredCardForBuilder(id)) return;
    if(!miniIds.includes(id)) miniIds.push(id);
  });
  sampleCards.filter(c=>c.img).forEach(c=>{
    if(miniIds.length >= 5) return;
    if(!miniIds.includes(c.id)) miniIds.push(c.id);
  });
  const minis = miniIds.map(id=>CARDS.find(c=>c.id===id)).filter(c=>c&&c.img).slice(0,5);
  const ok = ids.length === 40;
  const heroSrc = hero?.img ? (typeof getRuntimeCardImageSrc === 'function' ? getRuntimeCardImageSrc(hero.img, 'thumb') : hero.img) : '';
  return {ids, usableIds, sampleCards, hero, minis, ok, heroSrc};
}

function miniDeckStripHtml(minis) {
  return (Array.isArray(minis) ? minis : []).map(c=>{
    const src = c?.img ? (typeof getRuntimeCardImageSrc === 'function' ? getRuntimeCardImageSrc(c.img, 'thumb') : c.img) : '';
    return `<span>${src ? `<img src="${src}" alt="${escapeHtml(c.name)}" loading="lazy" decoding="async" draggable="false">` : ''}</span>`;
  }).join('');
}

function presetArtwork(preset) {
  const cards = [...new Set(preset.ids || [])].map(id=>CARDS.find(c=>c.id===id)).filter(Boolean);
  const face = cards.find(c=>c.id===preset.faceCardId) || cards[0];
  const display = [...new Set(preset.displayCardIds || cards.map(c=>c.id))]
    .map(id=>cards.find(c=>c.id===id)).filter(Boolean).slice(0,5);
  return {cards, face, display};
}

function presetImage(card) {
  return card?.img ? `<img src="${escapeHtml(card.img)}" alt="${escapeHtml(card.name)}" draggable="false">` : '';
}

function presetStrip(cards) {
  return `<div class="pe-strip">${cards.map(presetImage).join('')}</div>`;
}

function presetWindow(title, subtitle, body, back, save, setup) {
  const order = title==='Edit Preset Order';
  const html = `<div class="rn pe">
    <header><small>Deck Builder &nbsp; ◆ &nbsp; ${escapeHtml(subtitle)}</small><h2>${title}</h2></header>
    <button class="rn-x" aria-label="Close" onclick="closeModal()">×</button>
    ${body}
    <footer><button data-return>${title==='Edit Preset'?'Cancel':'Back'}</button>
    <button class="pe-primary" data-save>${order?'Done':'Save'}</button></footer>
  </div>`;
  showModal(title,html,[],{skipDecorate:true,onOpen(){
    const root=document.querySelector('#modal-body .pe');
    root.querySelector('[data-return]').onclick=back;
    root.querySelector('[data-save]').onclick=save;
    setup?.(root);
  }});
}

function showPresetSequence(titleMode, keys, back) {
  const presets = titleMode ? PRESET_DECKS : USER_PROFILE.challengerPresets;
  const number = i => String(i + 1).padStart(2,'0');
  const arrow = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 20V4M5 11l7-7 7 7"/></svg>';
  const rows = keys.map(id=>{
    const deck = presets[id];
    const {face} = presetArtwork(deck);
    return `<article>
      <button class="rp-pick"><b></b><span class="rp-face">${presetImage(face)}</span>
        <span class="rp-info"><strong>${escapeHtml(deck.name)}</strong>
        <span>${deck.ids.length} cards &nbsp; · &nbsp; ${escapeHtml(normalizeDeckTheme(deck.theme))}</span></span>
      </button>
      <button data-step="-1" aria-label="Move ${escapeHtml(deck.name)} earlier">${arrow}</button>
      <button data-step="1" aria-label="Move ${escapeHtml(deck.name)} later">${arrow}</button>
    </article>`;
  }).join('');
  const html = `<div class="rn pe royal-order">
    <header><small>${titleMode?'My Presets':'Challenger Decks'} &nbsp; / &nbsp; ${String(keys.length).padStart(2,'0')}</small><h2>Edit Order</h2></header>
    <button class="rn-x" aria-label="Close">×</button>
    <div class="rp-layout"><section>${rows || 'No presets to reorder.'}</section>
    <aside aria-live="polite"></aside></div>
    <footer><span>Use the arrows to move a deck. Changes save automatically.</span>
    <button class="pe-primary">Done</button></footer></div>`;
  showModal('Edit Preset Order',html,[],{skipDecorate:true,onOpen(){
    const root = document.querySelector('#modal-body .royal-order');
    const list = root.querySelector('section');
    const preview = root.querySelector('aside');
    root.querySelector('.rn-x').onclick = closeModal;
    root.querySelector('.pe-primary').onclick = back;
    function select(index) {
      Array.from(list.children).forEach((row,i)=>{
        row.querySelector('b').textContent = number(i);
        row.querySelector('.rp-pick').setAttribute('aria-pressed',String(i===index));
        row.querySelector('[data-step="-1"]').disabled = i===0;
        row.querySelector('[data-step="1"]').disabled = i===keys.length-1;
      });
      const deck = presets[keys[index]];
      if (!deck) return;
      const {face,display} = presetArtwork(deck);
      preview.innerHTML = `<small>Selected Deck &nbsp; / &nbsp; ${number(index)}</small>
        ${presetImage(face)}<h3>${escapeHtml(deck.name)}</h3>${presetStrip(display)}`;
    }
    select(0);
    list.onclick = event=>{
      const button = event.target.closest('button');
      if (!button || button.disabled) return;
      const row = button.closest('article');
      const i = Array.prototype.indexOf.call(list.children,row);
      const step = Number(button.dataset.step || 0);
      const next = i + step;
      if (next<0 || next>=keys.length) return;
      if (step) {
        [keys[i],keys[next]] = [keys[next],keys[i]];
        if (titleMode) resequencePresetOrder(keys);
        else resequenceChallengerDeckOrder(keys);
        if (step<0) row.previousElementSibling.before(row);
        else row.nextElementSibling.after(row);
      }
      select(next);
      if (step) {
        (button.disabled ? row.querySelector('.rp-pick') : button).focus({preventScroll:true});
        row.scrollIntoView({block:'nearest'});
      }
      window.playSfx?.(step?'uiClick':'cardPreview');
    };
  }});
}

function editLibraryPreset(pid, source) {
  const titleMode = source === 'title';
  const presets = titleMode ? PRESET_DECKS : USER_PROFILE.challengerPresets;
  const preset = presets?.[pid];
  if (!preset || preset.builtin) return;
  const back = () => titleMode ? browsePresets(_presetBrowsePage) : browseChallengerDecks(pid);
  openTitlePresetSaveDialog(preset.ids, {preset, back, save(changes) {
    if(presets[pid] !== preset) return back();
    Object.assign(preset, changes);
    if(titleMode) {
      savePresetsToStorage();
      if(G._loadedPresetId === pid) renderDBDeck();
    } else {
      if(_cdbCurrentDeckId === pid) {
        _cdbCurrentName = preset.name;
        _cdbCurrentDesc = preset.description;
        _cdbCurrentTheme = preset.theme;
      }
      saveProfile();
    }
    back();
  }});
}

function buildDeckSlateRow(pid, preset, presentation, index, options={}) {
  const libraryMode = !!options.libraryMode;
  const loadDisabled = !!options.loadRequiresComplete && !presentation.ok;
  const row = document.createElement('article');
  row.className = (libraryMode ? 'deck-slate-row' : 'gallery-deck') + (presentation.ok ? '' : ' is-disabled');
  row.dataset.deckKey = pid;
  const heroName = presentation.hero?.name || preset?.name || 'Deck';
  const actionHtml = libraryMode
    ? `<button class="btn sm pri" type="button" data-load ${loadDisabled ? 'disabled' : ''}>Load</button>
       <button class="btn sm" type="button" data-edit-art>Edit Art</button>
       <button class="btn sm" type="button" data-edit-preset>Edit Preset</button>`
    : `<button class="btn sm" type="button" data-preview>Preview</button>
       <button class="btn sm pri" type="button" data-play ${presentation.ok ? '' : 'disabled'}>Play</button>`;
  const portrait = !libraryMode && presentation.hero && window.FateActivationBanner?.portraitFor?.(presentation.hero);
  const heroSrc = portrait || presentation.heroSrc;
  const prefix = libraryMode ? 'deck-slate' : 'gallery-deck';
  row.innerHTML = `
    <div class="${prefix}-portrait ${heroSrc ? '' : 'is-empty'}">
      ${heroSrc ? `<img src="${heroSrc}" alt="${escapeHtml(heroName)}" loading="lazy" decoding="async" draggable="false">` : ''}
    </div>
    <div class="${prefix}-copy">
      <h3>${escapeHtml(preset?.name || 'Untitled Deck')}</h3>
      <p>${escapeHtml(preset?.description || 'No description saved.')}</p>
      <div class="${prefix}-strip">${miniDeckStripHtml(presentation.minis)}</div>
    </div>
    <div class="${prefix}-status">
      <strong>${presentation.ids.length}/40</strong>
      <span>${presentation.ok ? 'Ready' : 'Incomplete'}</span>
    </div>
    <div class="${prefix}-actions">${actionHtml}</div>`;
  if (!libraryMode) {
    const image = row.querySelector('.gallery-deck-portrait img');
    if (image && portrait) image.onerror = () => {
      image.onerror = null;
      image.src = presentation.heroSrc || 'back.png';
    };
    row.querySelector('h3').title = preset?.name || '';
    row.querySelector('p').title = preset?.description || '';
  }
  if(libraryMode){
    row.querySelector('[data-load]')?.addEventListener('click', e=>{
      e.stopPropagation();
      if(!loadDisabled && typeof options.onLoad === 'function') options.onLoad(pid, preset, presentation);
    });
    row.querySelector('[data-edit-preset]').addEventListener('click', e=>{
      e.stopPropagation();
      editLibraryPreset(pid, options.source);
    });
    row.querySelector('[data-edit-art]')?.addEventListener('click', e=>{
      e.stopPropagation();
      if(typeof options.onEditArt === 'function') options.onEditArt(pid, preset, presentation);
    });
  } else {
    row.querySelector('[data-preview]')?.addEventListener('click', e=>{
      e.stopPropagation();
      if(typeof options.onPreview === 'function') return options.onPreview(pid,preset);
      viewChallengerDeckContents(pid);
    });
    row.querySelector('[data-play]')?.addEventListener('click', e=>{
      e.stopPropagation();
      if(!presentation.ok) return;
      if(typeof options.onPlay === 'function') return options.onPlay(pid, preset, presentation);
      chPickDeckAndStart(pid);
    });
  }
  row.addEventListener('click', ()=>{
    if(typeof options.onRowClick === 'function') return options.onRowClick(pid, preset, presentation);
    if(typeof options.onPreview === 'function') return options.onPreview(pid,preset);
    viewChallengerDeckContents(pid);
  });
  return row;
}

function renderUnifiedChooseDeckModal(page=0, options={}) {
  if(typeof presetPickerBlockedByLoading === 'function' && presetPickerBlockedByLoading()) return;
  const freeMode = !!options.freeMode;
  const libraryMode = !!options.libraryMode;
  const librarySource = options.source || (freeMode ? 'title' : 'challenger');
  const presets = options.presets || (freeMode ? ((typeof PRESET_DECKS !== 'undefined' && PRESET_DECKS) ? PRESET_DECKS : {}) : getDeckPickPresetsForCurrentMode());
  const keys = Array.isArray(options.keys) ? options.keys : (freeMode
    ? Object.keys(presets).sort((a,b)=>String(presets[a]?.name || a).localeCompare(String(presets[b]?.name || b)))
    : getOrderedDeckPickKeysForCurrentMode());
  const pageSize = options.pageSize || 3;
  const totalPages = Math.max(1, Math.ceil(keys.length / pageSize));
  const currentPage = Math.max(0, Math.min(page, totalPages - 1));
  const titlePresetMode = freeMode || librarySource === 'title';
  if(libraryMode && librarySource === 'title' && typeof _presetBrowsePage !== 'undefined') _presetBrowsePage = currentPage;
  else if(libraryMode && librarySource === 'challenger') _challengerDeckBrowsePage = currentPage;
  else _challengerDeckPickPage = currentPage;
  const pageKeys = keys.slice(currentPage * pageSize, currentPage * pageSize + pageSize);
  const isRandomCommitted = !libraryMode && !freeMode && G._aiRewardMultiplier === 1.5 && G._pickDeckAfterAi;
  const modalTitle = options.title || (isRandomCommitted ? 'Choose Your Deck - Random Opponent Locked In' : 'Choose Your Deck');
  const modeLabel = options.modeLabel || (freeMode ? 'Free Play' : (G._pickDeckAfterMatchmaking ? 'Challenger Matchmaking' : 'Challenger'));
  const subcopy = options.subcopy || (freeMode ? 'Pick a title-screen preset for this match.' : 'Pick a Challenger preset for this path.');
  const actions = [];
  openDeckPickModalChrome(modalTitle, actions, [libraryMode ? 'deck-slate-modal' : 'three-galleries', titlePresetMode ? 'deck-slate-free' : 'deck-slate-challenger', ...(options.extraClasses || [])]);
  const modalEl = document.getElementById('modal');
  if(modalEl) {
    if(isRandomCommitted) modalEl.dataset.escapeLocked = '1';
    else delete modalEl.dataset.escapeLocked;
  }
  const bodyHost = document.getElementById('modal-body');
  if(!bodyHost) return;
  bodyHost.innerHTML = '';
  const shell = document.createElement('div');
  shell.className = libraryMode ? 'deck-slate-shell' : 'deck-galleries';
  const layout = libraryMode ? 'deck-slate' : 'gallery';
  shell.innerHTML = `
    <header class="${layout}-head">
      <div>
        <span>${escapeHtml(modeLabel)}</span>
        ${libraryMode ? '<p>'+escapeHtml(subcopy)+'</p>' : '<h2>'+escapeHtml(modalTitle)+'</h2>'}
      </div>
      <strong>${keys.length} deck${keys.length === 1 ? '' : 's'}</strong>
    </header>
    <section class="${layout}-list"></section>
    <footer class="${layout}-footer">
      <div class="${layout}-nav">
        <button class="btn sm" type="button" data-deck-prev ${currentPage<=0?'disabled':''}><span class="deck-modal-button-text">Prev</span></button>
        ${libraryMode ? '' : '<b>'+ (currentPage+1) +' / '+ totalPages +'</b>'}
        <button class="btn sm" type="button" data-deck-next ${currentPage>=totalPages-1?'disabled':''}><span class="deck-modal-button-text">Next</span></button>
      </div>
      <div class="${layout}-footer-actions">
        ${(options.allowOrder === false || (freeMode && !libraryMode)) ? '' : `<button class="btn sm" type="button" data-deck-order ${keys.length<=1?'disabled':''}>Edit Order</button>`}
        ${(freeMode || libraryMode) ? `<button class="btn sm" type="button" data-deck-close><span class="deck-modal-button-text">Close</span></button>` : ''}
        ${(!freeMode && !libraryMode && !isRandomCommitted) ? `<button class="btn sm" type="button" data-deck-close>Cancel</button>` : ''}
      </div>
    </footer>`;
  if (!libraryMode) {
    const close = shell.querySelector('[data-deck-close]');
    if (close) shell.querySelector('footer').prepend(close);
    if (options.subcopy) shell.querySelector('header').title = subcopy;
  }
  const list = shell.querySelector('section');
  if(!keys.length){
    list.innerHTML = `<div class="${layout}-empty">${escapeHtml(options.emptyText || 'No saved presets. Go to the Deck Builder to create one.')}</div>`;
  } else {
    pageKeys.forEach((pid, idx)=>{
      const presentation = getChooseDeckPresentation(pid, presets[pid], {freeMode:titlePresetMode});
      list.appendChild(buildDeckSlateRow(pid, presets[pid], presentation, currentPage * pageSize + idx, options));
    });
  }
  const nextOptions = {...options, freeMode, libraryMode, source:librarySource, presets, keys};
  shell.querySelector('[data-deck-prev]')?.addEventListener('click', ()=>renderUnifiedChooseDeckModal(currentPage - 1, nextOptions));
  shell.querySelector('[data-deck-next]')?.addEventListener('click', ()=>renderUnifiedChooseDeckModal(currentPage + 1, nextOptions));
  shell.querySelector('[data-deck-order]')?.addEventListener('click', ()=>{
    challengerOrderFromLibrary=libraryMode;
    if(typeof options.onOrder === 'function') return options.onOrder();
    renderChallengerDeckOrderEditor();
  });
  shell.querySelector('[data-deck-close]')?.addEventListener('click', closeModal);
  bodyHost.appendChild(shell);
  if(!libraryMode) {
    const descriptions = shell.querySelectorAll('.gallery-deck-copy p');
    const fitDescriptions = () => {
      if(!shell.isConnected) return;
      descriptions.forEach(p=>p.classList.remove('is-multiline','has-short-title'));
      const wraps = el => el.offsetHeight > parseFloat(getComputedStyle(el).lineHeight) + 1;
      const wrapped = Array.from(descriptions).filter(p => {
        const title = p.parentElement.querySelector('h3');
        // A single-line title leaves room for two full-size description lines.
        return (title && wraps(title) && wraps(p)) || p.scrollHeight > p.clientHeight + 1;
      });
      wrapped.forEach(p=>{
        const title = p.parentElement.querySelector('h3');
        p.classList.add('is-multiline');
        if(title && !wraps(title)) p.classList.add('has-short-title');
      });
    };
    fitDescriptions();
    document.fonts.ready.then(fitDescriptions);
    new ResizeObserver(fitDescriptions).observe(list);
  }
}

window.renderDeckLibraryModal = function(page=0, options={}) {
  return renderUnifiedChooseDeckModal(page, {...options, libraryMode:true});
};

function renderChallengerDeckPickModal(page=0) {
  if(CURRENT_MODE === 'free') return renderUnifiedChooseDeckModal(page, {freeMode:true});
  return renderUnifiedChooseDeckModal(page, {freeMode:false});
}

function renderFreePlayTitlePresetDeckPickModal(page=0) {
  return renderUnifiedChooseDeckModal(page, {freeMode:true});
}

function chStartVsAI() {
  CURRENT_MODE = 'challenger';
  // The ranked deck picker can be dismissed before a deck is chosen.
  G._pickDeckAfterMatchmaking = false;
  G._pickDeckAfterAi = false;
  G._selectedAI = null;
  const presets = USER_PROFILE.challengerPresets || {};
  const keys = Object.keys(presets);
  if(keys.length === 0){
    toast('Build a deck first in the Deck Builder tab');
    switchChTab('deckbuilder');
    return;
  }
  G._pickDeckAfterAi = true;
  G._aiRewardMultiplier = 1;
  startRandomAiChallenge();
}

window.startRandomAiChallenge = function(){
  const aiList = typeof getRandomMatchAIOpponents === 'function' ? getRandomMatchAIOpponents() : AI_OPPONENTS;
  if(!Array.isArray(aiList) || aiList.length===0){
    toast('No AI opponents available');
    return;
  }
  const ai = aiList[Math.floor(Math.random() * aiList.length)];
  if(typeof markPendingAiChallengeForfeit === 'function') markPendingAiChallengeForfeit(ai);
  G._pickDeckAfterAi = true;
  G._aiRewardMultiplier = 1.5;
  // Find leaderboard entry for wins/losses
  const lbEntry = LEADERBOARD.find(e=>e.username===ai.name);
  const aiWins = lbEntry?.wins || 0;
  const aiLosses = lbEntry?.losses || 0;
  showOpponentFound(ai, aiWins, aiLosses, ()=> selectAIOpponent(ai));
};

window.chPickDeckAndStart = function(pid){
  const preset = getDeckPickPresetsForCurrentMode()?.[pid];
  if(!preset) return;
  if(CURRENT_MODE!=='free' && window.FateChallengerAccess && !window.FateChallengerAccess.requireDeck(preset.ids))return;
  G.p1Deck = [...preset.ids];
  closeModal();
  if(G._pickDeckAfterMatchmaking){
    G._pickDeckAfterMatchmaking = false;
    window.FATE_ONLINE_PENDING_ROOM_DECK = {
      selectedDeckKey:pid,
      selectedDeckName:preset.name || 'Challenger Deck',
      deckIds:[...preset.ids]
    };
    showMatchmakingScreen({onlineQueue:true, queueMode:CURRENT_MODE === 'free' ? 'freeplay' : 'ranked'});
    return;
  }
  if(G._pickDeckAfterAi && G._selectedAI){
    G._pickDeckAfterAi = false;
    startGame(true);
    return;
  }
  showAIDifficultyPicker();
};

function chStartWithDeck(pid) {
  const preset = USER_PROFILE.challengerPresets?.[pid];
  if(!preset){toast('Deck not found');return;}
  if(preset.ids.length!==40){toast('Deck must have 40 cards');return;}
  CURRENT_MODE = 'challenger';
  // Load as P1 deck then go to difficulty picker
  if(CURRENT_MODE!=='free' && window.FateChallengerAccess && !window.FateChallengerAccess.requireDeck(preset.ids))return;
  G.p1Deck = [...preset.ids];
  showAIDifficultyPicker();
}

// ─── CHALLENGER STORE TAB ───
function renderChStoreTab(content) {
  const pane = resolveChRenderTarget(content, 'store');
  if(pane) window.FateChallengerStore.render(pane);
}

function buyPack() {
  if((USER_PROFILE.starlight||0) < PACK_COST_STARLIGHT){toast('Not enough Starlight');return;}
  USER_PROFILE.starlight -= PACK_COST_STARLIGHT;
  USER_PROFILE.unopenedPacks = (USER_PROFILE.unopenedPacks||0) + 1;
  saveProfile();
  toast('Pack purchased!');
  updateChTopbar();
  switchChTab('store');
}

function buyBooster2Pack() {
  if((USER_PROFILE.starlight||0) < BOOSTER2_COST_STARLIGHT){toast('Not enough Starlight');return;}
  USER_PROFILE.starlight -= BOOSTER2_COST_STARLIGHT;
  USER_PROFILE.unopenedBooster2Packs = (USER_PROFILE.unopenedBooster2Packs||0) + 1;
  saveProfile();
  toast('Snow on the Carpathians Booster purchased!');
  updateChTopbar();
  switchChTab('store');
}

function openNextBooster2Pack() {
  if((USER_PROFILE.unopenedBooster2Packs||0) <= 0){toast('No Snow on the Carpathians Boosters to open');return;}
  const ids = generateBooster2Pack();
  if(ids.length !== 3){toast('Snow on the Carpathians Booster is temporarily unavailable');return;}
  USER_PROFILE.unopenedBooster2Packs--;
  if(typeof updateDailyChallengeProgress === 'function'){
    updateDailyChallengeProgress('packsOpened', 1, 'add');
    updateDailyChallengeProgress('booster2PacksOpened', 1, 'add');
  }
  const results = grantCardsToProfile(applyStoreTokenRolls(ids));
  saveProfile();
  playSfx('packOpen');
  showPackOpening(results, 'booster2');
}

window.openWarfrontDeckPicker = function openWarfrontDeckPicker(options={}){
  if(window.fateAuthorityV3Beta?.report?.().spectatingMatchId){
    window.fateAuthorityV3Beta.stopSpectating({showWarfront:false});
  }
  CURRENT_MODE = 'challenger';
  G._pickDeckAfterAi = false;
  G._pickDeckAfterMatchmaking = false;
  G._selectedAI = null;
  const presets = USER_PROFILE.challengerPresets || {};
  const keys = getOrderedDeckPickKeysForCurrentMode().filter(key=>presets[key]);
  return renderUnifiedChooseDeckModal(0, {
    freeMode:false,
    presets,
    keys,
    title:options.title || 'Choose a Warfront Deck',
    modeLabel:options.modeLabel || 'WARFRONT DEPLOYMENT',
    subcopy:options.subcopy || 'Choose a complete Challenger deck before entering this front.',
    extraClasses:['warfront-deck-picker'],
    allowOrder:false,
    onPreview(pid,preset){
      viewChallengerDeckContents(pid,{preset,onBack:()=>window.openWarfrontDeckPicker(options)});
    },
    emptyText:'No Challenger decks are ready. Build a 40-card deck before deploying.',
    onPlay(pid,preset,presentation){
      if(typeof options.onSelect === 'function') options.onSelect({
        selectedDeckKey:pid,
        selectedDeckName:preset.name || 'Challenger Deck',
        deckIds:[...presentation.ids]
      });
    }
  });
};

function buyBooster3Pack() {
  if((USER_PROFILE.starlight||0) < BOOSTER3_COST_STARLIGHT){toast('Not enough Starlight');return;}
  USER_PROFILE.starlight -= BOOSTER3_COST_STARLIGHT;
  USER_PROFILE.unopenedBooster3Packs = (USER_PROFILE.unopenedBooster3Packs||0) + 1;
  saveProfile();
  toast('Brave Horizons Booster purchased!');
  updateChTopbar();
  switchChTab('store');
}

function openNextBooster3Pack() {
  if((USER_PROFILE.unopenedBooster3Packs||0) <= 0){toast('No Brave Horizons Boosters to open');return;}
  const ids = generateBooster3Pack();
  if(ids.length !== 3){toast('Brave Horizons Booster is temporarily unavailable');return;}
  USER_PROFILE.unopenedBooster3Packs--;
  if(typeof updateDailyChallengeProgress === 'function') updateDailyChallengeProgress('packsOpened', 1, 'add');
  const results = grantCardsToProfile(applyStoreTokenRolls(ids));
  saveProfile();
  playSfx('packOpen');
  showPackOpening(results, 'booster3');
}

function buyBooster4Pack() {
  if((USER_PROFILE.starlight||0) < BOOSTER4_COST_STARLIGHT){toast('Not enough Starlight');return;}
  USER_PROFILE.starlight -= BOOSTER4_COST_STARLIGHT;
  USER_PROFILE.unopenedBooster4Packs = (USER_PROFILE.unopenedBooster4Packs||0) + 1;
  saveProfile();
  toast('El Sol Nunca Se Pone Booster purchased!');
  updateChTopbar();
  switchChTab('store');
}

function openNextBooster4Pack() {
  if((USER_PROFILE.unopenedBooster4Packs||0) <= 0){toast('No El Sol Nunca Se Pone Boosters to open');return;}
  const ids = generateBooster4Pack();
  if(ids.length !== 3){toast('El Sol Nunca Se Pone Booster is temporarily unavailable');return;}
  USER_PROFILE.unopenedBooster4Packs--;
  if(typeof updateDailyChallengeProgress === 'function') updateDailyChallengeProgress('packsOpened', 1, 'add');
  const results = grantCardsToProfile(applyStoreTokenRolls(ids));
  saveProfile();
  playSfx('packOpen');
  showPackOpening(results, 'booster4');
}

function buyFavoredPack() {
  if((USER_PROFILE.starlight||0) < 500){toast('Not enough Starlight');return;}
  USER_PROFILE.starlight -= 500;
  USER_PROFILE.unopenedFavoredPacks = (USER_PROFILE.unopenedFavoredPacks||0) + 1;
  saveProfile();
  toast('Favored Pack purchased!');
  updateChTopbar();
  switchChTab('store');
}

function openNextFavoredPack() {
  if((USER_PROFILE.unopenedFavoredPacks||0)<=0){toast('No Favored packs');return;}
  USER_PROFILE.unopenedFavoredPacks--;
  if(typeof updateDailyChallengeProgress === 'function'){
    updateDailyChallengeProgress('packsOpened', 1, 'add');
    updateDailyChallengeProgress('favoredPacksOpened', 1, 'add');
  }
  const pack = generateFavoredPack();
  const results = grantCardsToProfile(pack.map(c=>c.id));
  saveProfile();
  showPackOpening(results, 'favored');
}

function generateFavoredPack() {
  const pool = getChallengerCardPool().filter(c=>c.id!=='76' && String(c?.set || '').toLowerCase() !== 'brave_horizons');
  const tri = pool.filter(c=>c.rarity==='triangle');
  const sq = pool.filter(c=>c.rarity==='square');
  const st = pool.filter(c=>c.rarity==='star');
  const cards = [];
  for(let i=0;i<2;i++) cards.push(tri[Math.floor(Math.random()*tri.length)]);
  for(let i=0;i<3;i++) cards.push(sq[Math.floor(Math.random()*sq.length)]);
  if(Math.random()<1/3 && st.length>0) cards[0]=st[Math.floor(Math.random()*st.length)];
  const ro={circle:0,triangle:1,square:2,star:3};
  cards.sort((a,b)=>(ro[a.rarity]||0)-(ro[b.rarity]||0));
  return cards;
}

// ═══════════════════════════════════════════════════════
//  MARKETPLACE � Multiplayer-ready auction/buyout system
// ═══════════════════════════════════════════════════════
function getMarketplace(){
  if(!USER_PROFILE.marketplace) USER_PROFILE.marketplace={listings:[]};
  return USER_PROFILE.marketplace;
}
function renderMarketplaceListings(){
  const el=document.getElementById('marketplace-listings');
  if(!el) return;
  const mp=getMarketplace();
  if(!mp.listings.length){
    el.innerHTML=`<div style="text-align:center;padding:1.5rem;color:var(--dim);font-style:italic;">No listings yet. List a card to get started!</div>`;
    return;
  }
  el.innerHTML=mp.listings.map((l,i)=>{
    const isPfp = String(l.type || '') === 'pfp';
    if(isPfp){
      const pfpId = Number(l.pfpId || 0);
      const pfpSrc = typeof PFP_PATH === 'function' ? PFP_PATH(pfpId, 'square') : `pfp/pfp${pfpId || 1}.png`;
      return `<div class="market-listing online-market-listing pfp-market-listing" data-listing-id="${escapeHtml(String(l.listingId || i))}">
        <div class="market-listing-thumb pfp-listing-thumb" style="border-color:rgba(232,196,82,.7);"><span class="pfp-listing-frame"><img src="${escapeHtml(pfpSrc)}" alt="Profile picture ${pfpId}"></span></div>
        <div class="market-listing-copy">
          <div class="market-listing-name">Profile Picture ${pfpId}</div>
          <div class="market-listing-meta">Profile Picture - ${escapeHtml(l.seller||'You')}</div>
        </div>
        <div class="market-listing-actions">
          <div class="market-listing-price">${STARLIGHT_ICON} ${l.price}</div>
          ${l.seller===USER_PROFILE.username
            ?`<button class="btn sm danger" onclick="cancelListing(${i})">Cancel</button>`
            :`<button class="btn sm pri" onclick="buyListing(${i})">Buy</button>`}
        </div>
      </div>`;
    }
    const c=CARDS.find(x=>x.id===l.cardId);
    if(!c) return '';
    return `<div style="display:flex;align-items:center;gap:.5rem;padding:.4rem;border:1px solid var(--border);border-radius:4px;margin-bottom:.3rem;background:rgba(0,0,0,.3);">
      <div style="width:32px;height:44px;border-radius:2px;overflow:hidden;border:1px solid ${RARITY_COLOR[c.rarity]||'var(--border)'};flex-shrink:0;">
        ${c.img?`<img src="${c.img}" style="width:100%;height:100%;object-fit:contain;">`:''}
      </div>
      <div style="flex:1;min-width:0;">
        <div style="font-size:.72rem;color:var(--text);font-weight:600;">${escapeHtml(c.name)}</div>
        <div style="font-size:.55rem;color:var(--dim);">${c.rarity} - ${escapeHtml(l.seller||'You')}</div>
      </div>
      <div style="text-align:right;flex-shrink:0;">
        <div style="font-size:.72rem;color:#ffd700;">${STARLIGHT_ICON} ${l.price}</div>
        ${l.seller===USER_PROFILE.username
          ?`<button class="btn sm danger" style="font-size:.5rem;margin-top:.15rem;" onclick="cancelListing(${i})">Cancel</button>`
          :`<button class="btn sm pri" style="font-size:.5rem;margin-top:.15rem;" onclick="buyListing(${i})">Buy</button>`}
      </div>
    </div>`;
  }).join('');
}
function openSellCardModal(){
  const owned=USER_PROFILE.ownedCards||[];
  if(!owned.length){toast('No cards to sell');return;}
  const uniq=[...new Set(owned)].filter(id=>!isRetiredChallengerCard(id));
  let html=`<p style="color:var(--dim);margin-bottom:.8rem;font-size:.82rem;text-align:center;">Select a card to list on the marketplace</p>
  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:.4rem;max-height:240px;overflow-y:auto;padding:.3rem;">`;
  uniq.forEach(id=>{
    const c=CARDS.find(x=>x.id===id);
    if(!c) return;
    const cnt=owned.filter(x=>x===id).length;
    const rarCol=RARITY_COLOR[c.rarity]||'var(--border)';
    html+=`<div style="cursor:pointer;text-align:center;transition:transform .15s,box-shadow .15s;border-radius:6px;padding:4px;" 
      onmouseenter="this.style.transform='scale(1.06)';this.style.boxShadow='0 4px 16px rgba(0,0,0,.4)'" 
      onmouseleave="this.style.transform='';this.style.boxShadow=''" 
      onclick="listCardForSale('${id}')">
      <div style="width:100%;aspect-ratio:5/7;border:2px solid ${rarCol};border-radius:5px;overflow:hidden;background:#0a0a0f;box-shadow:0 0 8px ${rarCol}33;">
        ${c.img?`<img src="${c.img}" style="width:100%;height:100%;object-fit:cover;">`:`<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:.6rem;color:var(--dim);">${escapeHtml(c.name)}</div>`}
      </div>
      <div style="font-size:.58rem;color:var(--text);margin-top:.25rem;line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(c.name)}</div>
      <div style="font-size:.5rem;color:${rarCol};opacity:.8;">x${cnt}</div>
    </div>`;
  });
  html+='</div>';
  showModal('Sell a Card',html,[{label:'Cancel',action:closeModal}]);
  const modalBox=document.querySelector('#modal .modal');
  if(modalBox) modalBox.classList.add('sell-card-modal');
}
function listCardForSale(cardId){
  closeModal();
  const c=CARDS.find(x=>x.id===cardId);
  if(!c || isRetiredChallengerCard(c)) return;
  const rarCol=RARITY_COLOR[c.rarity]||'var(--border)';
  showModal('Set Price',`
    <div style="display:flex;align-items:center;gap:1.2rem;margin-bottom:1rem;padding:.6rem;background:rgba(0,0,0,.25);border-radius:8px;border:1px solid rgba(255,255,255,.06);">
      <div style="width:82px;height:115px;border:2px solid ${rarCol};border-radius:6px;overflow:hidden;background:#0a0a0f;flex-shrink:0;box-shadow:0 4px 16px rgba(0,0,0,.5),0 0 12px ${rarCol}22;">
        ${c.img?`<img src="${c.img}" style="width:100%;height:100%;object-fit:cover;">`:''}
      </div>
      <div style="flex:1;min-width:0;">
        <div style="font-family:'Cinzel',serif;font-size:.95rem;color:var(--gold);margin-bottom:.3rem;">${escapeHtml(c.name)}</div>
        <div style="font-size:.72rem;color:var(--dim);margin-bottom:.15rem;">${escapeHtml(c.type)} � <span style="color:${rarCol}">${c.rarity}</span></div>
        <div style="font-size:.68rem;color:var(--dim);opacity:.7;">${escapeHtml(c.ability||'')}</div>
      </div>
    </div>
    <div style="display:flex;align-items:center;gap:.6rem;justify-content:center;">
      <label style="font-size:.8rem;color:var(--dim);">Price:</label>
      <div style="display:flex;align-items:center;gap:.35rem;background:var(--bg3);border:1px solid var(--border);border-radius:6px;padding:.35rem .6rem;">
        <span style="font-size:.7rem;color:var(--gold);">?</span>
        <input type="number" id="sell-price" min="10" max="10000" value="100" style="padding:.2rem;background:transparent;border:none;color:var(--text);font-size:.9rem;width:80px;outline:none;font-family:inherit;">
      </div>
      <span style="font-size:.7rem;color:var(--dim);">Starlight</span>
    </div>`,
  [{label:'List for Sale',pri:true,action:()=>{
    const price=parseInt(document.getElementById('sell-price')?.value)||100;
    const mp=getMarketplace();
    const idx=(USER_PROFILE.ownedCards||[]).indexOf(cardId);
    if(idx>=0) USER_PROFILE.ownedCards.splice(idx,1);
    mp.listings.push({cardId,seller:USER_PROFILE.username,price,timestamp:Date.now()});
    saveProfile();toast(`${c.name} listed for ${price} Starlight`);closeModal();switchChTab('store');
  }},{label:'Cancel',action:closeModal}]);
  const modalBox=document.querySelector('#modal .modal');
  if(modalBox) modalBox.classList.add('sell-card-modal');
}
function buyListing(i){
  const mp=getMarketplace();const l=mp.listings[i];if(!l) return;
  if((USER_PROFILE.starlight||0)<l.price){toast('Not enough Starlight');return;}
  USER_PROFILE.starlight-=l.price;
  if(!USER_PROFILE.ownedCards) USER_PROFILE.ownedCards=[];
  USER_PROFILE.ownedCards.push(l.cardId);
  mp.listings.splice(i,1);saveProfile();
  toast('Purchased!');playSfx('purchase');switchChTab('store');
}
function cancelListing(i){
  const mp=getMarketplace();const l=mp.listings[i];if(!l) return;
  if(!USER_PROFILE.ownedCards) USER_PROFILE.ownedCards=[];
  USER_PROFILE.ownedCards.push(l.cardId);
  mp.listings.splice(i,1);saveProfile();toast('Listing cancelled');switchChTab('store');
}

function addOwnedCardCount(cardId, amount=1) {
  if(!USER_PROFILE.ownedCards) USER_PROFILE.ownedCards = {};
  USER_PROFILE.ownedCards[cardId] = (USER_PROFILE.ownedCards[cardId] || 0) + amount;
}

function removeOwnedCardCount(cardId, amount=1) {
  if(!USER_PROFILE.ownedCards || !USER_PROFILE.ownedCards[cardId]) return false;
  USER_PROFILE.ownedCards[cardId] -= amount;
  if(USER_PROFILE.ownedCards[cardId] <= 0) delete USER_PROFILE.ownedCards[cardId];
  return true;
}

function showProfilePackOpening(pfpIds) {
  if(!pfpIds.length){
    showModal('Profile Picture Booster', '<p style="color:var(--dim);text-align:center;">You already own every profile picture.</p>', [{label:'Close', action:closeModal}]);
    return;
  }
  const overlay = document.getElementById('pack-opening-overlay');
  const stage = document.getElementById('pack-stage-content');
  const sparkleLayer = document.getElementById('pack-sparkle-layer');
  overlay.classList.add('on');
  sparkleLayer.innerHTML = '';
  stage.innerHTML = `
    <div class="pack-stage">
      <div class="pack-art-container">
        <div class="pack-art profile-pack-art" id="profile-pack-art-el" style="border-color:rgba(127,182,255,.75);box-shadow:0 16px 34px rgba(0,0,0,.58);">
          <img src="booster1.png" alt="Profile Picture Booster" onerror="this.style.display='none';this.parentElement.innerHTML='<div style=&quot;width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 28%,rgba(255,255,255,.12),transparent 36%),linear-gradient(160deg,rgba(74,138,212,.92),rgba(36,94,168,.94));font-family:Cinzel,serif;font-size:1.1rem;letter-spacing:.14em;color:#eff6ff;text-align:center;padding:0 1rem;&quot;>PROFILE PICTURE BOOSTER</div>'">
        </div>
      </div>
      <div class="pack-prompt" style="color:#7fb6ff;text-shadow:0 0 24px rgba(127,182,255,.75);">CLICK TO OPEN</div>
    </div>`;
  const packEl = document.getElementById('profile-pack-art-el');
  const onClick = ()=>{
    packEl.classList.add('opening');
    playSfx('effect');
    setTimeout(()=>renderProfilePackReveal(pfpIds), 1180);
    packEl.removeEventListener('click', onClick);
  };
  packEl.addEventListener('click', onClick);
}

function buyProfilePack() {
  if((USER_PROFILE.starlight||0) < PROFILE_PACK_COST_STARLIGHT){ toast('Not enough Starlight'); return; }
  if(getUnownedPfpIds().length === 0){ toast('You already own every profile picture'); return; }
  USER_PROFILE.starlight -= PROFILE_PACK_COST_STARLIGHT;
  USER_PROFILE.unopenedProfilePacks = (USER_PROFILE.unopenedProfilePacks||0) + 1;
  saveProfile();
  toast('Profile Picture Booster purchased!');
  updateChTopbar();
  switchChTab('store');
}

function openNextProfilePack() {
  if((USER_PROFILE.unopenedProfilePacks||0) <= 0){ toast('No Profile Picture Boosters'); return; }
  const pack = generateProfilePack();
  if(!pack.length){ toast('You already own every profile picture'); return; }
  USER_PROFILE.unopenedProfilePacks--;
  if(typeof updateDailyChallengeProgress === 'function'){
    updateDailyChallengeProgress('packsOpened', 1, 'add');
    updateDailyChallengeProgress('profilePacksOpened', 1, 'add');
  }
  const granted = grantProfilePictures(pack);
  saveProfile();
  updateChTopbar();
  if(document.getElementById('s-challenger').classList.contains('active') && _currentChTab==='store'){
    renderChStoreTab(document.getElementById('ch-content'));
  }
  showProfilePackOpening(granted);
}

function renderMarketplaceListings(){
  const el=document.getElementById('marketplace-listings');
  if(!el) return;
  const mp=getMarketplace();
  if(!mp.listings.length){
    el.innerHTML=`<div style="text-align:center;padding:1.5rem;color:var(--dim);font-style:italic;">No listings yet. List a card or profile picture to get started!</div>`;
    return;
  }
  el.innerHTML = mp.listings.map((l,i)=>{
    if(l.type === 'pfp'){
      return `<div style="display:flex;align-items:center;gap:.75rem;padding:.6rem;border:1px solid rgba(74,138,212,.35);border-radius:8px;margin-bottom:.45rem;background:rgba(0,0,0,.3);">
        <div style="width:56px;height:56px;border-radius:8px;overflow:hidden;border:2px solid #4a8ad4;background:#0a0a0f;flex-shrink:0;">
            <img src="${PFP_PATH(l.pfpId, 'square')}" style="width:100%;height:100%;object-fit:cover;">
        </div>
        <div style="flex:1;min-width:0;">
          <div style="font-size:.82rem;color:var(--text);font-weight:600;">Profile Picture ${l.pfpId}</div>
          <div style="font-size:.62rem;color:var(--dim);">profile picture - ${escapeHtml(l.seller||'You')}</div>
        </div>
        <div style="text-align:right;flex-shrink:0;">
          <div style="font-size:.8rem;color:#7fb6ff;">${STARLIGHT_ICON} ${l.price}</div>
          ${l.seller===USER_PROFILE.username
            ?`<button class="btn sm danger" style="font-size:.55rem;margin-top:.2rem;" onclick="cancelListing(${i})">Cancel</button>`
            :`<button class="btn sm pri" style="font-size:.55rem;margin-top:.2rem;" onclick="buyListing(${i})">Buy</button>`}
        </div>
      </div>`;
    }
    const c=CARDS.find(x=>x.id===l.cardId);
    if(!c) return '';
    return `<div style="display:flex;align-items:center;gap:.75rem;padding:.6rem;border:1px solid var(--border);border-radius:8px;margin-bottom:.45rem;background:rgba(0,0,0,.3);">
      <div style="width:42px;height:58px;border-radius:3px;overflow:hidden;border:1px solid ${RARITY_COLOR[c.rarity]||'var(--border)'};flex-shrink:0;background:#0a0a0f;">
        ${c.img?`<img src="${c.img}" style="width:100%;height:100%;object-fit:contain;">`:''}
      </div>
      <div style="flex:1;min-width:0;">
        <div style="font-size:.78rem;color:var(--text);font-weight:600;">${escapeHtml(c.name)}</div>
        <div style="font-size:.6rem;color:var(--dim);">${c.rarity} - ${escapeHtml(l.seller||'You')}</div>
      </div>
      <div style="text-align:right;flex-shrink:0;">
        <div style="font-size:.78rem;color:#ffd700;">${STARLIGHT_ICON} ${l.price}</div>
        ${l.seller===USER_PROFILE.username
          ?`<button class="btn sm danger" style="font-size:.55rem;margin-top:.2rem;" onclick="cancelListing(${i})">Cancel</button>`
          :`<button class="btn sm pri" style="font-size:.55rem;margin-top:.2rem;" onclick="buyListing(${i})">Buy</button>`}
      </div>
    </div>`;
  }).join('');
}

function openSellCardModal(){
  const owned = USER_PROFILE.ownedCards || {};
  const entries = Object.entries(owned).filter(([id,count])=>count>0 && !isRetiredChallengerCard(id));
  if(!entries.length){toast('No cards to sell');return;}
  let html='<p style="color:var(--dim);margin-bottom:.5rem;font-size:.8rem;">Select a card to list:</p><div class="sell-card-grid">';
  entries.forEach(([id,count])=>{
    const c=CARDS.find(x=>x.id===id);
    if(!c) return;
    html+=`<div class="sell-card-pick" style="cursor:pointer;" onclick="listCardForSale('${id}')">
      <div class="sell-card-thumb" style="border:1px solid ${RARITY_COLOR[c.rarity]||'var(--border)'};overflow:hidden;background:#0a0a0f;">
        ${c.img?`<img src="${c.img}" style="width:100%;height:100%;object-fit:contain;">`:''}
      </div>
      <div style="font-size:.55rem;color:var(--text);margin-top:.15rem;">${escapeHtml(c.name)} x${count}</div>
    </div>`;
  });
  html+='</div>';
  showModal('Sell a Card',html,[{label:'Cancel',action:closeModal}]);
  const modalBox=document.querySelector('#modal .modal');
  if(modalBox) modalBox.classList.add('sell-card-modal');
}

function listCardForSale(cardId){
  closeModal();
  const c=CARDS.find(x=>x.id===cardId);
  if(!c || isRetiredChallengerCard(c)) return;
  const affLabel = escapeHtml(AFF_LABEL[c.aff] || c.aff || 'Neutral');
  const rarity = escapeHtml(c.rarity || 'common');
  const art = c.img ? `<img src="${c.img}" alt="${escapeHtml(c.name)}">` : `<div class="market-list-card-fallback">${getAffIcon(c.aff)}</div>`;
  showModal('List Card',`
    <div class="market-list-card-modal">
      <div class="market-list-card-preview" style="--rarity-color:${RARITY_COLOR[c.rarity]||'var(--border)'};">
        <div class="market-list-card-art">${art}</div>
        <div class="market-list-card-copy">
          <div class="market-list-kicker">Marketplace Listing</div>
          <div class="market-list-name">${escapeHtml(c.name)}</div>
          <div class="market-list-meta">${escapeHtml(c.type)}${c.cost>0?` � Cost ${c.xCost?'X':c.cost}`:''} � ${affLabel} � ${rarity}</div>
          <div class="market-list-note">Set a Starlight price. The card leaves your collection while listed and returns if you cancel the listing.</div>
        </div>
      </div>
      <label class="market-price-row" for="sell-price">
        <span>Price</span>
        <div class="market-price-input-wrap">
          <input type="number" id="sell-price" min="10" max="10000" value="100" step="5">
          <span>Starlight</span>
        </div>
      </label>
    </div>`,
  [{label:'List Card',pri:true,action:()=>{
    const price=parseInt(document.getElementById('sell-price')?.value)||100;
    if(!removeOwnedCardCount(cardId)){ toast('You no longer own that card'); closeModal(); return; }
    const mp=getMarketplace();
    mp.listings.push({type:'card', cardId, seller:USER_PROFILE.username, price, timestamp:Date.now()});
    saveProfile(); toast(`${c.name} listed for ${price} Starlight`); closeModal(); switchChTab('store');
  }},{label:'Cancel',action:closeModal}]);
  const modalBox=document.querySelector('#modal .modal');
  if(modalBox) modalBox.classList.add('sell-card-modal','market-list-modal');
}


function openSellPfpModal(){
  const ownedPfps = normalizeOwnedPfps();
  if(!ownedPfps.length){ toast('No profile pictures to sell'); return; }
  let html='<p style="color:var(--dim);margin-bottom:.6rem;font-size:.82rem;">Select a profile picture to list:</p><div style="display:flex;flex-wrap:wrap;gap:.6rem;max-height:250px;overflow-y:auto;">';
  ownedPfps.forEach(pfpId=>{
    html += `<div style="width:96px;cursor:pointer;text-align:center;" onclick="listPfpForSale(${pfpId})">
      <div style="width:96px;height:96px;border:2px solid #4a8ad4;border-radius:10px;overflow:hidden;background:#0a0a0f;">
        <img src="${PFP_PATH(pfpId, 'square')}" style="width:100%;height:100%;object-fit:cover;">
      </div>
      <div style="font-size:.6rem;color:var(--text);margin-top:.2rem;">PFP ${pfpId}</div>
    </div>`;
  });
  html+='</div>';
  showModal('Sell a Profile Picture', html, [{label:'Cancel', action:closeModal}]);
}

function listPfpForSale(pfpId){
  pfpId = Math.max(1, Math.min(PFP_CATALOG_SIZE, parseInt(pfpId, 10) || 0));
  if(!pfpId) return;
  closeModal();
  showModal('Set Price',`
    <div style="display:flex;align-items:center;gap:1rem;margin-bottom:.7rem;">
      <div style="width:96px;height:96px;border:2px solid #4a8ad4;border-radius:10px;overflow:hidden;background:#0a0a0f;flex-shrink:0;">
          <img src="${PFP_PATH(pfpId, 'square')}" style="width:100%;height:100%;object-fit:cover;">
      </div>
      <div>
        <p style="margin:0 0 .2rem 0;">Listing <strong>Profile Picture ${pfpId}</strong></p>
        <div style="font-size:.72rem;color:var(--dim);">Profile picture listing preview</div>
      </div>
    </div>
    <div style="margin:.45rem 0 .2rem;">
      <label style="font-size:.75rem;color:var(--dim);">Price (Starlight):</label>
      <input type="number" id="sell-price" min="10" max="10000" value="50" style="padding:.3rem;background:var(--bg3);border:1px solid var(--border);color:var(--text);border-radius:3px;width:100px;margin-left:.4rem;">
    </div>`,
  [{label:'List',pri:true,action:()=>{
    const price=parseInt(document.getElementById('sell-price')?.value)||50;
    if(typeof removeOwnedPfp === 'function' && removeOwnedPfp(pfpId) !== true){
      toast('You no longer own that profile picture');
      return;
    }
    const mp=getMarketplace();
    mp.listings.push({type:'pfp', pfpId, seller:USER_PROFILE.username, price, timestamp:Date.now()});
    saveProfile(); toast(`Profile picture ${pfpId} listed for ${price} Starlight`); closeModal(); switchChTab('store');
  }},{label:'Cancel',action:closeModal}]);
  const modalBox=document.querySelector('#modal .modal');
  if(modalBox) modalBox.classList.add('sell-card-modal');
}

function buyListing(i){
  const mp=getMarketplace();
  const l=mp.listings[i];
  if(!l) return;
  if((USER_PROFILE.starlight||0)<l.price){toast('Not enough Starlight');return;}
  if(l.type === 'pfp' && normalizeOwnedPfps().includes(l.pfpId)){ toast('You already own that profile picture'); return; }
  USER_PROFILE.starlight-=l.price;
  if(l.type === 'pfp') grantProfilePictures([l.pfpId]);
  else addOwnedCardCount(l.cardId, 1);
  mp.listings.splice(i,1);
  saveProfile();
  toast('Purchased!');
  playSfx('starPlace');
  switchChTab('store');
}

function cancelListing(i){
  const mp=getMarketplace();
  const l=mp.listings[i];
  if(!l) return;
  if(l.type === 'pfp') grantProfilePictures([l.pfpId]);
  else addOwnedCardCount(l.cardId, 1);
  mp.listings.splice(i,1);
  saveProfile();
  toast('Listing cancelled');
  switchChTab('store');
}

function openNextPack(){
  playSfx('packOpen');
  _openNextPack();
}
function _openNextPack() {
  if((USER_PROFILE.unopenedPacks||0) <= 0){toast('No packs to open');return;}
  USER_PROFILE.unopenedPacks--;
  if(typeof updateDailyChallengeProgress === 'function') updateDailyChallengeProgress('packsOpened', 1, 'add');
  const ids = generatePack();
  const results = grantCardsToProfile(applyStoreTokenRolls(ids));
  saveProfile();
  showPackOpening(results);
}

// ─── PACK OPENING ANIMATION ───
function showPackOpening(results, packType) {
  const overlay = document.getElementById('pack-opening-overlay');
  const stage = document.getElementById('pack-stage-content');
  const sparkleLayer = document.getElementById('pack-sparkle-layer');
  const isFavored = packType === 'favored';
  const isBooster2 = packType === 'booster2';
  const isBooster3 = packType === 'booster3';
  const isBooster4 = packType === 'booster4';
  overlay.classList.add('on');
  if(isFavored) overlay.classList.add('favored-opening');
  else overlay.classList.remove('favored-opening');
  sparkleLayer.innerHTML = '';
  // Stage 1: show the pack, prompt to click
  const packBorder = isFavored
    ? 'border-color:rgba(255,215,0,.8);box-shadow:0 16px 34px rgba(0,0,0,.58);'
    : (isBooster2 ? 'border-color:rgba(155,220,255,.85);box-shadow:0 16px 34px rgba(0,0,0,.58),0 0 44px rgba(118,196,242,.3);' : (isBooster3 ? 'border-color:rgba(255,151,92,.88);box-shadow:0 16px 34px rgba(0,0,0,.58),0 0 44px rgba(255,104,64,.28);' : (isBooster4 ? 'border-color:rgba(166,203,83,.88);box-shadow:0 16px 34px rgba(0,0,0,.58),0 0 44px rgba(116,157,47,.3);' : '')));
  const packArtSrc = isBooster4 ? 'booster4.png' : (isBooster3 ? 'booster3.png' : (isBooster2 ? 'booster2.png' : 'Illustration3.png'));
  const packAlt = isBooster4 ? 'El Sol Nunca Se Pone Booster' : (isBooster3 ? 'Brave Horizons Booster' : (isBooster2 ? 'Snow on the Carpathians Booster' : 'Fates Entwined Booster'));
  stage.innerHTML = `
    <div class="pack-stage">
      <div class="pack-art-container">
        <div class="pack-art ${isFavored?'pack-art-favored':''}" id="pack-art-el" style="${packBorder}">
          <img src="${packArtSrc}" alt="${packAlt}" onerror="this.parentElement.innerHTML='<div style=\\'width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:3rem;color:#dff5ff;text-align:center;\\'>BOOSTER</div>'">
        </div>
      </div>
      <div class="pack-prompt">CLICK TO OPEN</div>
    </div>`;
  const packEl = document.getElementById('pack-art-el');
  const onClick = ()=>{
    packEl.classList.add('opening');
    playSfx('starPlace');
    setTimeout(()=>{
      renderPackReveal(results);
    }, 620);
    packEl.removeEventListener('click', onClick);
  };
  packEl.addEventListener('click', onClick);
}

function renderPackReveal(results) {
  const stage = document.getElementById('pack-stage-content');
  stage.innerHTML = `
    <div class="pack-reveal-stage">
      <div style="font-family:'Cinzel',serif;color:#ffd700;font-size:1.3rem;letter-spacing:.12em;text-shadow:0 0 16px rgba(255,215,0,.6);margin-bottom:.5rem;">YOUR CARDS</div>
      <div class="pack-cards-grid" id="pack-cards-grid"></div>
      <button class="btn pri pack-done-btn" id="pack-done-btn" style="display:none;" onclick="closePackOpening()">Done</button>
    </div>`;
  const grid = document.getElementById('pack-cards-grid');
  results.forEach((r,idx)=>{
    const card = CARDS.find(c=>c.id===r.cardId);
    if(!card) return;
    const wrap = document.createElement('div');
    wrap.className = 'pack-card-wrap';
    const rarityClass = `rarity-${card.rarity}`;
    const badgeCls = `rb-${card.rarity}`;
    const rarityLabel = card.rarity==='star'?'Star':card.rarity==='square'?'Square':card.rarity==='triangle'?'Triangle':'Circle';
    wrap.innerHTML = `
      <div class="pack-card-inner">
        <div class="pack-card-face pack-card-back"></div>
        <div class="pack-card-face pack-card-front ${rarityClass}">
          ${card.img?`<img src="${card.img}" alt="${escapeHtml(card.name)}" onerror="this.style.display='none'">`:''}
          ${r.isNew?'<div class="pack-card-new-badge">NEW</div>':''}
        </div>
      </div>`;
    // Stagger entrance
    setTimeout(()=>wrap.classList.add('show'), 80*idx);
    wrap.addEventListener('click', ()=>{
      if(wrap.classList.contains('flipped')) return;
      wrap.classList.add('flipped');
      // Rarity-appropriate sound
      const rar = card.rarity;
      playSfx(rar==='star'?'starPlace':rar==='square'?'squarePlace':rar==='triangle'?'trianglePlace':'cardReveal');
      // Check all flipped
      const allFlipped = [...grid.querySelectorAll('.pack-card-wrap')].every(w=>w.classList.contains('flipped'));
      if(allFlipped){
        document.getElementById('pack-done-btn').style.display = 'inline-block';
      }
    });
    grid.appendChild(wrap);
  });
  // Auto-reveal button (skip click-one-by-one)
  const skipBtn = document.createElement('button');
  skipBtn.className='btn sm';
  skipBtn.textContent='Reveal All';
  skipBtn.style.marginTop='.6rem';
  skipBtn.onclick=()=>{
    const wraps = [...grid.querySelectorAll('.pack-card-wrap')];
    wraps.forEach((w,i)=>{
      setTimeout(()=>{
        if(!w.classList.contains('flipped')) w.click();
      }, i*120);
    });
    skipBtn.disabled = true;
    skipBtn.style.display = 'none';
    // Show done button after all reveals
    setTimeout(()=>{
      document.getElementById('pack-done-btn').style.display = 'inline-block';
    }, wraps.length * 120 + 200);
  };
  document.querySelector('.pack-reveal-stage').insertBefore(skipBtn, document.getElementById('pack-done-btn'));
}

function renderProfilePackReveal(pfpIds) {
  const stage = document.getElementById('pack-stage-content');
  stage.innerHTML = `
    <div class="pack-reveal-stage">
      <div style="font-family:'Cinzel',serif;color:#7fb6ff;font-size:1.28rem;letter-spacing:.12em;text-shadow:0 0 16px rgba(127,182,255,.6);margin-bottom:.5rem;">NEW PROFILE PICTURES</div>
      <div style="color:var(--dim);font-size:.82rem;font-style:italic;">Your rewards jump straight into view.</div>
      <div class="pack-cards-grid" id="pack-cards-grid"></div>
      <button class="btn pri pack-done-btn" id="pack-done-btn" style="display:none;background:linear-gradient(135deg,#4a8ad4,#245ea8);border-color:#7fb6ff;">Done</button>
    </div>`;
  const grid = document.getElementById('pack-cards-grid');
  const doneBtn = document.getElementById('pack-done-btn');
  doneBtn.onclick = closePackOpening;
  pfpIds.forEach((pfpId, idx)=>{
    const wrap = document.createElement('div');
    wrap.className = 'pack-card-wrap profile-pack-card profile-pack-full-art';
    wrap.innerHTML = `
      <div class="pack-card-face pack-card-front rarity-circle" style="border-color:#7fb6ff;box-shadow:0 8px 18px rgba(0,0,0,.42);">
        <img src="${PFP_PATH(pfpId)}" alt="Profile picture ${pfpId} full art">
      </div>
      <div class="profile-pack-reward-name">Profile Picture ${pfpId}</div>`;
    setTimeout(()=>wrap.classList.add('show'), 180*idx);
    grid.appendChild(wrap);
    setTimeout(()=>{
      playSfx('trianglePlace');
      if(idx === pfpIds.length - 1){
        setTimeout(()=>{ doneBtn.style.display = 'inline-block'; }, 560);
      }
    }, 620 + idx*360);
  });
}

function closePackOpening() {
  const ov = document.getElementById('pack-opening-overlay');
  const stage = document.getElementById('pack-stage-content');
  const sparkleLayer = document.getElementById('pack-sparkle-layer');
  ov.classList.remove('on');
  ov.classList.remove('favored-opening');
  clearTimeout(window.__fatePackCloseCleanupTimer);
  window.__fatePackCloseCleanupTimer = setTimeout(function(){
    if(!ov.classList.contains('on')){
      if(stage) stage.innerHTML = '';
      if(sparkleLayer) sparkleLayer.innerHTML = '';
    }
  }, 360);
  // Refresh current tab if in challenger hub
  if(document.getElementById('s-challenger').classList.contains('active')){
    updateChTopbar();
    switchChTab(_currentChTab);
  }
}

// ─── CHALLENGER COLLECTION TAB ───
let _collFilter = 'all';
function renderChCollectionTab(content) {
  content = resolveChRenderTarget(content, 'collection');
  if(!content) return;
  content.querySelector('#coll-grid')?.__fateCanvasGridCleanup?.();
  const owned = (window.FateChallengerAccess?.collection() || USER_PROFILE.ownedCards || {});
  const collectionPool = [...sortCardsByArtNumber(getChallengerCardPool()), ...TOKEN_DISPLAY_ORDER];
  const count = card => Number(owned[card.id]) || 0;
  const unique = collectionPool.filter(card => count(card) > 0).length;
  const copies = collectionPool.reduce((sum, card) => sum + count(card), 0);
  const total = collectionPool.length;
  const percent = total ? Math.round(unique / total * 100) : 0;
  const filters = {all:'All', owned:'Owned', missing:'Missing', tokens:'Tokens', star:'★ Star', square:'■ Square', triangle:'▲ Triangle', circle:'● Circle'};
  const cards = collectionPool.filter(card => {
    if (_collFilter === 'tokens') return card.deckToken;
    if (_collFilter === 'circle' && card.deckToken) return false;
    if (_collFilter === 'owned') return count(card) > 0;
    if (_collFilter === 'missing') return !count(card);
    return _collFilter === 'all' || card.rarity === _collFilter;
  });
  const size = 14;
  const pages = Math.max(1, Math.ceil(cards.length / size));
  _collPage = Math.min(_collPage, pages - 1);
  content.innerHTML = `
    <div class="royal-gallery">
      <div class="rg-head">
        <div><small>Fates Entwined　 /　 Challenger</small><div class="rg-title">Collection</div></div>
        <div class="rg-stats">
          <span>${unique} / ${total} Unique</span><span>${copies} Copies</span><strong>${percent}% Complete</strong>
          <div style="--progress:${percent}%"></div>
        </div>
      </div>
      <div class="rg-filters" role="group" aria-label="Filter collection">
        ${Object.entries(filters).map(([key,label]) => `<button type="button" data-filter="${key}" aria-pressed="${key === _collFilter}">${label}</button>`).join('')}
      </div>
      <div id="coll-grid" class="rg-cards"></div>
      <div class="rg-foot">
        <small>◆　Gallery</small>
        <button type="button" data-step="-1" ${_collPage ? '' : 'disabled'}>‹　Prev</button>
        <span aria-live="polite">${_collPage + 1}　/　${pages}</span>
        <button type="button" data-step="1" ${_collPage + 1 >= pages ? 'disabled' : ''}>Next　›</button>
      </div>
    </div>`;
  const grid = content.querySelector('#coll-grid');
  if (!cards.length) grid.textContent = 'No cards match this filter.';
  cards.slice(_collPage * size, (_collPage + 1) * size).forEach(card => {
    const copies = count(card);
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = copies ? 'rg-card' : 'rg-card rg-missing';
    tile.title = card.name;
    const art = new Image();
    art.alt = card.name;
    art.draggable = false;
    art.onerror = () => art.replaceWith(document.createTextNode(card.name));
    art.src = card.img || '';
    const badge = document.createElement('span');
    badge.textContent = copies ? '× ' + copies : 'Missing';
    tile.append(art, badge);
    tile.onclick = () => openCardDetail(card);
    grid.append(tile);
  });
  content.querySelectorAll('[data-filter]').forEach(button => {
    button.onclick = () => {
      window.playSfx?.('categorySwitch');
      setCollFilter(button.dataset.filter);
    };
  });
  content.querySelectorAll('[data-step]').forEach(button => {
    button.onclick = () => {
      window.playSfx?.('navClick');
      _collPage += Number(button.dataset.step);
      renderChCollectionTab(content);
      content.scrollTop = 0;
    };
  });
}

let _collPage = 0;
function setCollFilter(f) {
  _collFilter = f;
  _collPage = 0;
  renderChCollectionTab(document.getElementById('ch-content'));
}

// ─── CHALLENGER DECK BUILDER TAB ───
let challengerDeckGallery = null;
let _cdbCurrentDeckId = null; // null = building a new deck
let _cdbCurrentDeckIds = [];
let _cdbCurrentName = 'New Deck';
let _cdbCurrentDesc = '';
let _cdbCurrentTheme = 'Hybrid';
let _challengerDeckBrowsePage = 0;

function createChallengerDeckId(prefix='ch_user') {
  const cryptoApi = typeof crypto !== 'undefined' ? crypto : (typeof window !== 'undefined' ? window.crypto : null);
  if(cryptoApi && typeof cryptoApi.randomUUID === 'function'){
    return `${prefix}_${cryptoApi.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2,8)}`;
}

function renderChDeckBuilderTab(content) {
  const pane = resolveChRenderTarget(content, 'deckbuilder');
  if(!pane) return;
  challengerDeckGallery = FateDeckGallery.mount(pane, true);
  challengerDeckGallery.refresh(true);
}

function browseChallengerDecks(selectedPid=null, page=_challengerDeckBrowsePage) {
  if(typeof resetModalChrome === 'function') resetModalChrome();
  const presets = USER_PROFILE.challengerPresets || {};
  const keys = getOrderedChallengerDeckKeys();
  if(typeof window.renderDeckLibraryModal === 'function'){
    let targetPage = page;
    if(selectedPid && keys.includes(selectedPid)) targetPage = Math.floor(keys.indexOf(selectedPid) / 3);
    window.renderDeckLibraryModal(targetPage, {
      source:'challenger',
      title:'My Decks',
      modeLabel:'Challenger Decks',
      subcopy:'Choose a deck to load into the Challenger builder or customize its art.',
      emptyText:'No Challenger decks yet. Build one in the Deck Builder tab.',
      presets,
      keys,
      extraClasses:['challenger-my-decks-modal'],
      onLoad:(pid)=>{ cdbEditDeck(pid); closeModal(); },
      onEditArt:(pid)=>cdbEditAppearance(pid),
      onOrder:()=>renderChallengerDeckOrderEditor(),
      onRowClick:(pid)=>viewChallengerDeckContents(pid, {returnToLibrary:true})
    });
    return;
  }
  const pageSize = 3;
  const body = document.createElement('div');
  if(!keys.length){
    body.innerHTML = `<div style="text-align:center;padding:2rem 1rem;color:var(--dim);font-style:italic;">No Challenger decks yet. Build one in the Deck Builder tab.</div>`;
    document.getElementById('modal-body').innerHTML='';
    document.getElementById('modal-body').appendChild(body);
    document.getElementById('modal-title').textContent='My Challenger Decks';
    document.getElementById('modal-acts').innerHTML='';
    const close=document.createElement('button');
    close.className='btn sm';
    close.textContent='Close';
    close.onclick=closeModal;
    document.getElementById('modal-acts').appendChild(close);
    document.getElementById('modal').classList.add('on');
    return;
  }

  const totalPages = Math.max(1, Math.ceil(keys.length / pageSize));
  if(selectedPid && keys.includes(selectedPid)){
    _challengerDeckBrowsePage = Math.floor(keys.indexOf(selectedPid) / pageSize);
  } else {
    _challengerDeckBrowsePage = Math.max(0, Math.min(page, totalPages - 1));
  }
  const pageKeys = keys.slice(_challengerDeckBrowsePage * pageSize, _challengerDeckBrowsePage * pageSize + pageSize);

  body.innerHTML = `<div class="my-decks-modal-topbar"><p style="font-size:.85rem;color:var(--dim);font-style:italic;margin:0;">Choose a deck to preview, load, or customize for Challenger.</p></div>`;
  const grid = document.createElement('div');
  grid.className = 'preset-browse-grid deck-pick-grid challenger-deck-browse-grid fixed-deck-tile-grid my-presets-as-choose-deck';
  grid.style.gridAutoRows = '480px';
  pageKeys.forEach(pid=>{
    const preset = presets[pid];
    const sampleIds = [...new Set(preset.ids)];
    const sampleCards = sampleIds.map(id=>CARDS.find(c=>c.id===id)).filter(Boolean);
    const hero = preset.faceCardId ? CARDS.find(c=>c.id===preset.faceCardId) : ([...sampleCards].sort((a,b)=>(b.fate||0)-(a.fate||0))[0] || sampleCards[0]);
    const displayCards = (preset.displayCardIds && preset.displayCardIds.length
      ? preset.displayCardIds.map(id=>CARDS.find(c=>c.id===id)).filter(c=>c&&c.img)
      : sampleCards.filter(c=>c.img)
    ).slice(0,5);
    const tile = document.createElement('div');
    tile.className = 'preset-browse-tile fixed-deck-tile';
    tile.style.height = '480px';
    tile.style.minHeight = '480px';
    tile.style.maxHeight = '480px';
    if(selectedPid===pid) tile.style.borderColor = 'var(--gold)';
    const useCanvasPreview = false;
    tile.innerHTML = `
      <div class="preset-tile-art">
        ${useCanvasPreview ? '<canvas class="canvas-deck-preview-hero" aria-hidden="true"></canvas>' : (hero?.img ? `<img src="${hero.img}" alt="${escapeHtml(hero.name)}" loading="lazy" decoding="async" draggable="false" onerror="this.style.display='none'">` : '')}
        <div class="preset-tile-overlay"></div>
      </div>
      <div class="preset-tile-info">
        <div class="preset-name">${escapeHtml(preset.name)}</div>
        <div class="preset-desc">${escapeHtml(preset.description||'')}</div>
        <div class="preset-minis">
          ${useCanvasPreview ? '<canvas class="canvas-deck-preview-minis" aria-hidden="true"></canvas>' : displayCards.map(c=>`<div class="preset-mini-art">${c.img?`<img src="${typeof getRuntimeCardImageSrc === 'function' ? getRuntimeCardImageSrc(c.img, 'thumb') : c.img}" alt="${escapeHtml(c.name)}" loading="lazy" decoding="async" draggable="false">`:''}</div>`).join('')}
        </div>
        <div class="preset-action-row">
          <button class="btn sm pri" onclick="event.stopPropagation();cdbEditDeck('${pid}');closeModal();">Edit Deck</button>
          <button class="btn sm" onclick="event.stopPropagation();cdbEditAppearance('${pid}')">Edit Art</button>
        </div>
      </div>`;
    if(useCanvasPreview) scheduleCanvasDeckPreviewTile(tile, {hero, minis:displayCards});
    tile.onclick = ()=>viewChallengerDeckContents(pid, {returnToLibrary:true});
    grid.appendChild(tile);
  });
  body.appendChild(grid);
  requestAnimationFrame(function(){
    grid.querySelectorAll('.preset-browse-tile').forEach(function(tile){
      const nameEl = tile.querySelector('.preset-name');
      if(!nameEl || !window.getComputedStyle) return;
      const lineHeight = parseFloat(getComputedStyle(nameEl).lineHeight) || nameEl.getBoundingClientRect().height || 1;
      const lines = Math.max(1, Math.round(nameEl.getBoundingClientRect().height / lineHeight));
      tile.classList.toggle('preset-title-single-line', lines <= 1);
      tile.classList.toggle('preset-title-two-line', lines > 1);
    });
  });
  const footer = document.createElement('div');
  footer.style.display = 'flex';
  footer.style.justifyContent = 'space-between';
  footer.style.alignItems = 'center';
  footer.style.gap = '.75rem';
  footer.style.flexWrap = 'wrap';
  footer.style.marginTop = '1rem';
  footer.innerHTML = `
    <div style="display:flex;gap:.5rem;align-items:center;flex-wrap:wrap;">
      <button class="btn sm" onclick="browseChallengerDecks(null, ${_challengerDeckBrowsePage-1})" ${_challengerDeckBrowsePage<=0?'disabled':''}><span class="deck-modal-button-text">Prev</span></button>
      <button class="btn sm" onclick="renderChallengerDeckOrderEditor()" ${keys.length<=1?'disabled':''}>Edit Order</button>
      <button class="btn sm" onclick="browseChallengerDecks(null, ${_challengerDeckBrowsePage+1})" ${_challengerDeckBrowsePage>=totalPages-1?'disabled':''}><span class="deck-modal-button-text">Next</span></button>
    </div>`;
  body.appendChild(footer);
  document.getElementById('modal-body').innerHTML='';
  document.getElementById('modal-body').appendChild(body);
  document.getElementById('modal-body').style.overflow = 'hidden';
  document.getElementById('modal-body').style.maxHeight = 'none';
  document.getElementById('modal-title').textContent='My Challenger Decks';
  document.getElementById('modal-acts').innerHTML='';
  const close=document.createElement('button');
  close.className='btn sm';
  close.innerHTML='<span class="deck-modal-button-text">Close</span>';
  close.onclick=closeModal;
  document.getElementById('modal-acts').appendChild(close);
  const modalBox = document.querySelector('#modal .modal');
  if(modalBox) modalBox.classList.add('challenger-my-decks-modal');
  document.getElementById('modal')?.classList.add('no-edge-corners-modal');
  document.getElementById('modal').classList.add('on');
}

function viewChallengerDeckContents(pid, options={}) {
  const preset = options.preset || getDeckPickPresetsForCurrentMode()?.[pid] || USER_PROFILE.challengerPresets?.[pid];
  if(!preset) return;
  if(typeof viewPresetContents !== 'function' || typeof PRESET_DECKS === 'undefined') return;
  const previewKey = `__challenger_preview_${String(pid).replace(/[^a-zA-Z0-9_-]/g, '_')}`;
  const cameFromDeckPick = !!document.querySelector('#modal .modal[data-choose-deck-modal="1"], #modal .choose-deck-canonical-modal') ||
    !!(typeof G !== 'undefined' && G && (G._pickDeckAfterMatchmaking || G._pickDeckAfterAi)) ||
    CURRENT_MODE === 'free';
  const goBack = ()=>{
    if(typeof options.onBack === 'function') return options.onBack();
    if(options.returnToLibrary === true && typeof browseChallengerDecks === 'function') {
      return browseChallengerDecks(pid, _challengerDeckBrowsePage || 0);
    }
    if(CURRENT_MODE === 'free' && typeof renderFreePlayTitlePresetDeckPickModal === 'function') {
      return renderFreePlayTitlePresetDeckPickModal(_challengerDeckPickPage || 0);
    }
    if(cameFromDeckPick && typeof renderChallengerDeckPickModal === 'function') {
      return renderChallengerDeckPickModal(_challengerDeckPickPage || 0);
    }
    if(typeof browseChallengerDecks === 'function') {
      return browseChallengerDecks(pid, _challengerDeckBrowsePage || 0);
    }
    if(typeof closeModal === 'function') return closeModal();
  };
  if(typeof openSharedDeckPreview === 'function') {
    openSharedDeckPreview(previewKey, preset, {
      returnMode: 'overlay',
      modalClasses: ['challenger-deck-preview-modal'],
      onBack: goBack
    });
    return;
  }
  PRESET_DECKS[previewKey] = {
    ...preset,
    ids: Array.isArray(preset.ids) ? [...preset.ids] : [],
    displayCardIds: Array.isArray(preset.displayCardIds) ? [...preset.displayCardIds] : []
  };
  viewPresetContents(previewKey, 'overlay');
  const modalBox = document.querySelector('#modal .modal');
  if(modalBox) modalBox.classList.add('challenger-deck-preview-modal');
  const acts = document.getElementById('modal-acts');
  const closeBtn = acts && acts.querySelector('button');
  if(closeBtn){
    closeBtn.textContent = 'Close';
    closeBtn.onclick = ()=>{
      delete PRESET_DECKS[previewKey];
      goBack();
    };
  }
}

function cdbEditAppearance(pid=null){
  if(typeof resetModalChrome === 'function') resetModalChrome();
  const targetId = pid || _cdbCurrentDeckId;
  const presets = USER_PROFILE.challengerPresets || {};
  const p = presets[targetId];
  if(!p){ toast('Save this Challenger deck first'); return; }
  const uniqueIds = [...new Set(p.ids)];
  const deckCards = uniqueIds.map(id=>CARDS.find(c=>c.id===id)).filter(Boolean);
  let currentFace = p.faceCardId || deckCards[0]?.id;
  let currentDisplay = [...(p.displayCardIds || deckCards.slice(0,5).map(c=>c.id))].slice(0,5);

  const renderEditor = ()=>{
    const body = document.createElement('div');
    body.className = 'deck-art-editor challenger-deck-art-editor deck-art-editor-v2';
    body.innerHTML = `
      <div class="deck-art-editor-main">
        <aside class="deck-art-preview-panel">
          <div class="deck-art-preview-label">Selected Preview</div>
          <div class="deck-art-face-preview" id="ch-face-preview"></div>
          <div class="deck-art-display-preview" id="ch-display-preview"></div>
        </aside>
        <div class="deck-art-picker-stack">
        <section class="deck-art-editor-section">
          <div class="deck-art-editor-title">Face Card</div>
          <div class="face-picker-grid" id="ch-face-picker"></div>
        </section>
        <section class="deck-art-editor-section">
          <div class="deck-art-editor-title">Display Cards (up to 5) - <span id="ch-display-count">${currentDisplay.length}/5</span></div>
          <div class="face-picker-grid" id="ch-display-picker"></div>
        </section>
        </div>
      </div>`;
    document.getElementById('modal-body').innerHTML='';
    document.getElementById('modal-body').appendChild(body);
    const renderPreview = ()=>{
      const faceCard = deckCards.find(c=>c.id===currentFace) || deckCards[0];
      const facePreview = body.querySelector('#ch-face-preview');
      if(facePreview) {
        facePreview.innerHTML = faceCard?.img
          ? `<img src="${faceCard.img}" alt="${escapeHtml(faceCard.name)}"><span>${escapeHtml(faceCard.name)}</span>`
          : '';
      }
      const strip = body.querySelector('#ch-display-preview');
      if(strip) {
        strip.innerHTML = currentDisplay.map(id=>{
          const c = deckCards.find(card=>card.id===id);
          return c?.img ? `<div><img src="${c.img}" alt="${escapeHtml(c.name)}"></div>` : '';
        }).join('');
      }
    };
    const renderPickers = ()=>{
      const faceGrid = body.querySelector('#ch-face-picker');
      const displayGrid = body.querySelector('#ch-display-picker');
      if(false && typeof window.renderCanvasSelectableCardGrid === 'function') {
        window.renderCanvasSelectableCardGrid(faceGrid, deckCards, {
          isSelected: c=>c.id===currentFace,
          selectedLabel:'FACE',
          onSelect: c=>{ currentFace = c.id; window.playSfx?.('cardPreview'); renderPickers(); }
        });
        window.renderCanvasSelectableCardGrid(displayGrid, deckCards, {
          isSelected: c=>currentDisplay.includes(c.id),
          selectedLabel: c=>'#'+(currentDisplay.indexOf(c.id)+1),
          onSelect: c=>{
            const idx = currentDisplay.indexOf(c.id);
            if(idx>=0) { currentDisplay.splice(idx,1); window.playSfx?.('deckRemove'); }
            else {
              if(currentDisplay.length>=5){ toast('Max 5 display cards'); return; }
              currentDisplay.push(c.id); window.playSfx?.('deckAdd');
            }
            const countEl = document.getElementById('ch-display-count');
            if(countEl) countEl.textContent = currentDisplay.length+'/5';
            renderPickers();
          }
        });
        return;
      }
      const setBadge = function(el, text, gold){
        let badge = el.querySelector('.fp-badge');
        if(!text){
          if(badge) badge.remove();
          return;
        }
        if(!badge){
          badge = document.createElement('div');
          badge.className = 'fp-badge';
          el.appendChild(badge);
        }
        badge.textContent = text;
        badge.style.color = gold ? 'var(--gold)' : '';
      };
      const syncPickerState = function(){
        faceGrid.querySelectorAll('.face-picker-card').forEach(function(el){
          const selected = el.dataset.cardId === currentFace;
          el.classList.toggle('face-sel', selected);
          setBadge(el, selected ? 'FACE' : '', false);
        });
        displayGrid.querySelectorAll('.face-picker-card').forEach(function(el){
          const idx = currentDisplay.indexOf(el.dataset.cardId);
          const selected = idx >= 0;
          el.classList.toggle('display-sel', selected);
          setBadge(el, selected ? '#' + (idx + 1) : '', true);
        });
        const countEl = document.getElementById('ch-display-count');
        if(countEl) countEl.textContent = currentDisplay.length + '/5';
        renderPreview();
      };
      if(faceGrid.childElementCount || displayGrid.childElementCount){
        syncPickerState();
        return;
      }
      faceGrid.innerHTML=''; displayGrid.innerHTML='';
      deckCards.forEach(c=>{
        const faceEl = document.createElement('div');
        faceEl.className = 'face-picker-card';
        faceEl.dataset.cardId = c.id;
        faceEl.innerHTML = `${c.img?`<img src="${c.img}" alt="${escapeHtml(c.name)}">`:''}`;
        faceEl.title = c.name;
        faceEl.onclick = ()=>{ currentFace = c.id; window.playSfx?.('cardPreview'); syncPickerState(); };
        faceGrid.appendChild(faceEl);

        const displayEl = document.createElement('div');
        displayEl.className = 'face-picker-card';
        displayEl.dataset.cardId = c.id;
        displayEl.innerHTML = `${c.img?`<img src="${c.img}" alt="${escapeHtml(c.name)}">`:''}`;
        displayEl.title = c.name;
        displayEl.onclick = ()=>{
          const idx = currentDisplay.indexOf(c.id);
          if(idx>=0) { currentDisplay.splice(idx,1); window.playSfx?.('deckRemove'); }
          else {
            if(currentDisplay.length>=5){ toast('Max 5 display cards'); return; }
            currentDisplay.push(c.id); window.playSfx?.('deckAdd');
          }
          syncPickerState();
        };
        displayGrid.appendChild(displayEl);
      });
      syncPickerState();
    };
    renderPickers();
    document.getElementById('modal-title').textContent = 'Edit Challenger Deck Art';
    const acts = document.getElementById('modal-acts');
    acts.innerHTML='';
    const cancel = document.createElement('button');
    cancel.className='btn sm';
    cancel.textContent='Back';
    cancel.onclick = ()=>browseChallengerDecks(targetId, _challengerDeckBrowsePage || 0);
    const save = document.createElement('button');
    save.className='btn sm pri';
    save.textContent='Save';
    save.onclick = ()=>{
      p.faceCardId = currentFace;
  p.displayCardIds = currentDisplay.slice(0,5);
      saveProfile();
      if(targetId===_cdbCurrentDeckId) renderChDeckBuilderTab(document.getElementById('ch-content'));
      toast('Challenger deck art updated');
      browseChallengerDecks(targetId, _challengerDeckBrowsePage || 0);
    };
    acts.appendChild(cancel);
    acts.appendChild(save);
    const modalBox = document.querySelector('#modal .modal');
    if(modalBox) modalBox.classList.add('deck-art-editor-modal','challenger-deck-art-editor-modal');
    document.getElementById('modal').classList.add('on');
  };
  renderEditor();
}

function renderCdbCollection() {
  challengerDeckGallery?.refresh(true);
}

function renderCdbDecklist() {
  challengerDeckGallery?.refresh();
}

function setCdbFilter(filter) {
  challengerDeckGallery?.setFilter(filter);
}

function cdbNewDeck() {
  _cdbCurrentDeckId = null;
  _cdbCurrentDeckIds = [];
  _cdbCurrentName = 'New Deck';
  _cdbCurrentDesc = '';
  _cdbCurrentTheme = 'Hybrid';
  challengerDeckGallery?.reset();
  renderChDeckBuilderTab(document.getElementById('ch-content'));
}

function buildChallengerImportDeck(ids) {
  const rawIds = Array.isArray(ids) ? ids : [];
  const owned = (window.FateChallengerAccess?.collection() || USER_PROFILE.ownedCards || {});
  const deck = [];
  let missingOwned = 0;
  let skipped = 0;
  let starUsed = false;
  rawIds.forEach(id=>{
    if(deck.length >= 40) { skipped++; return; }
    const c = CARDS.find(card=>card.id===id);
    if(!c || (typeof isRetiredChallengerCard === 'function' && isRetiredChallengerCard(c))) { skipped++; return; }
    const ownedCount = Number(owned[id] || 0) || 0;
    const inDeck = deck.filter(x=>x===id).length;
    if(inDeck >= ownedCount) { missingOwned++; return; }
    const limit = c.rarity === 'star' ? 1 : 3;
    if(inDeck >= limit) { skipped++; return; }
    if(c.rarity === 'star' && starUsed) { skipped++; return; }
    deck.push(id);
    if(c.rarity === 'star') starUsed = true;
  });
  return {ids:deck, missingOwned, skipped, requested:rawIds.length};
}

function importIdsToChallengerDeckBuilder(ids, meta = {}) {
  const result = buildChallengerImportDeck(ids);
  const importName = (meta.name || 'Shared Deck') + ' (imported)';
  const complete = result.ids.length === Math.min(40, result.requested) && result.missingOwned === 0 && result.skipped === 0 && result.ids.length === 40;

  if(complete) {
    if(!USER_PROFILE.challengerPresets) USER_PROFILE.challengerPresets = {};
    const alreadyImportedKey = Object.keys(USER_PROFILE.challengerPresets).find(pid=>{
      const p = USER_PROFILE.challengerPresets[pid] || {};
      return p._importedFromPublicId === meta.publicId ||
        (p.name === importName && JSON.stringify(p.ids || []) === JSON.stringify(result.ids));
    });
    if(alreadyImportedKey) {
      toast('Already imported this deck to Challenger');
      return Object.assign({saved:false, alreadyImported:true}, result);
    }
    const pid = createChallengerDeckId('ch_public');
    USER_PROFILE.challengerPresets[pid] = {
      name: importName,
      description: meta.description || '',
      theme: 'Imported',
      ids: result.ids.slice(),
      faceCardId: meta.faceCardId || '',
      displayCardIds: Array.isArray(meta.displayCardIds) ? meta.displayCardIds.slice(0, 7) : [],
      _importedFromPublicId: meta.publicId || ''
    };
    saveProfile();
    if(typeof playSfx === 'function') playSfx('deckComplete');
    toast('Deck imported to My Challenger Decks');
    return Object.assign({saved:true, presetId:pid}, result);
  }

  _cdbCurrentDeckId = null;
  _cdbCurrentDeckIds = result.ids.slice(0, 40);
  _cdbCurrentName = importName;
  _cdbCurrentDesc = meta.description || '';
  _cdbCurrentTheme = normalizeDeckTheme(meta.theme || 'Hybrid');
  challengerDeckGallery?.reset();
  if(typeof closeModal === 'function') closeModal();
  CURRENT_MODE = 'challenger';
  if(typeof seedBuiltInPresets === 'function') seedBuiltInPresets();
  if(typeof syncStarterPresetMetadata === 'function') syncStarterPresetMetadata();
  if(typeof showScreen === 'function') showScreen('s-challenger');
  switchChTab('deckbuilder', {force:true});
  const missing = result.missingOwned + result.skipped;
  if(missing > 0) toast(`Missing ${missing} card${missing===1?'':'s'}; imported ${result.ids.length} cards to the Challenger builder.`);
  else toast(`Imported ${result.ids.length} cards to the Challenger builder.`);
  return Object.assign({saved:false}, result);
}
window.importIdsToChallengerDeckBuilder = importIdsToChallengerDeckBuilder;

function cdbEditDeck(pid) {
  const presets = USER_PROFILE.challengerPresets || {};
  const p = presets[pid];
  if(!p) return;
  if(typeof playSfx==='function') playSfx('deckComplete');
  _cdbCurrentDeckId = pid;
  _cdbCurrentDeckIds = [...p.ids];
  _cdbCurrentName = p.name;
  _cdbCurrentDesc = p.description || '';
  _cdbCurrentTheme = normalizeDeckTheme(p.theme || 'Hybrid');
  renderChDeckBuilderTab(document.getElementById('ch-content'));
}

function cdbAdd(id) {
  if(_cdbCurrentDeckIds.length >= 40){toast('Deck is full (40 cards)');return;}
  const c = CARDS.find(x=>x.id===id);
  if(!c) return;
  const owned_n = (window.FateChallengerAccess?.collection() || USER_PROFILE.ownedCards || {})[id] || 0;
  const inDeck = _cdbCurrentDeckIds.filter(x=>x===id).length;
  if(inDeck >= owned_n){toast(`You don't own any more copies of ${c.name}`);return;}
  // Rarity copy limits match the main deck builder: Star cards are singleton, every other rarity can use up to 3 owned copies.
  const lim = c.rarity==='star' ? 1 : 3;
  if(inDeck >= lim){toast(`Max ${lim} copies of this card allowed`);return;}
  // Star rarity: only 1 star card total in deck
  if(c.rarity==='star'){
    const totalStars = _cdbCurrentDeckIds.filter(did=>{ const cd=CARDS.find(x=>x.id===did); return cd&&cd.rarity==='star'; }).length;
    if(totalStars>=1){toast('Only 1 Star card allowed per deck');return;}
  }
  const wasComplete = _cdbCurrentDeckIds.length === 39;
  _cdbCurrentDeckIds.push(id);
  if(typeof playSfx==='function') playSfx('deckAdd');
  renderCdbDecklist();
  if(wasComplete && _cdbCurrentDeckIds.length === 40 && typeof playSfx==='function') playSfx('deckComplete');
}

function getChallengerDeckBuilderAddBlockReason(card) {
  if(!card) return 'Card unavailable';
  if(_cdbCurrentDeckIds.length >= 40) return 'Deck is full (40 cards)';
  const owned = Number((window.FateChallengerAccess?.collection() || USER_PROFILE.ownedCards || {})[card.id]) || 0;
  const inDeck = _cdbCurrentDeckIds.filter(id=>id===card.id).length;
  if(inDeck >= owned) return 'No owned copies remaining';
  const copyLimit = card.rarity === 'star' ? 1 : 3;
  if(inDeck >= copyLimit) return 'Copy limit reached';
  if(card.rarity === 'star') {
    const starCount = _cdbCurrentDeckIds.filter(function(id){
      const entry = CARDS.find(candidate=>candidate.id===id);
      return entry && entry.rarity === 'star';
    }).length;
    if(starCount >= 1) return 'Only one Star card is allowed';
  }
  return '';
}

function openChallengerDeckBuilderCardDetail(card) {
  if(!card || typeof openCardDetail !== 'function') return;
  openCardDetail(card);
  const acts = document.getElementById('modal-acts');
  if(!acts) return;
  const add = document.createElement('button');
  add.type = 'button';
  add.className = 'btn sm pri';
  add.dataset.challengerAddToDeck = '1';
  add.textContent = 'Add to Deck';
  const refresh = function(){
    const reason = getChallengerDeckBuilderAddBlockReason(card);
    add.disabled = !!reason;
    add.title = reason;
  };
  add.onclick = function(ev){
    ev.preventDefault();
    ev.stopPropagation();
    const before = _cdbCurrentDeckIds.length;
    cdbAdd(card.id);
    if(_cdbCurrentDeckIds.length > before) add.textContent = 'Add Another';
    refresh();
  };
  refresh();
  const close = Array.from(acts.querySelectorAll('button')).find(function(button){
    return /^close$/i.test(String((window.FateI18n ? window.FateI18n.sourceText(button) : button?.textContent) || '').trim());
  });
  acts.insertBefore(add, close || null);
}

function cdbRemove(id) {
  const idx = _cdbCurrentDeckIds.lastIndexOf(id);
  if(idx>-1) _cdbCurrentDeckIds.splice(idx,1);
  if(typeof playSfx==='function') playSfx('deckRemove');
  renderCdbDecklist();
}

function cdbClear() {
  if(!_cdbCurrentDeckId && !_cdbCurrentDeckIds.length) return;
  _cdbCurrentDeckIds = [];
  _cdbCurrentDeckId = null;
  _cdbCurrentName = 'Unsaved Deck';
  _cdbCurrentDesc = '';
  _cdbCurrentTheme = 'Hybrid';
  renderChDeckBuilderTab(document.getElementById('ch-content'));
}

function cdbSaveDeck() {
  if(window.FateChallengerAccess && !window.FateChallengerAccess.requireDeck(_cdbCurrentDeckIds))return;
  if(_cdbCurrentDeckIds.length !== 40){toast(`Deck must be exactly 40 cards (currently ${_cdbCurrentDeckIds.length})`);return;}
  openCdbSaveAsNewDialog();
}

function openCdbSaveAsNewDialog() {
  const deckCards = [...new Set(_cdbCurrentDeckIds)].map(id=>CARDS.find(c=>c.id===id)).filter(Boolean);
  if(!deckCards.length){ toast('Add cards before saving'); return; }
  const defaultFace = deckCards.filter(c=>c.type!=='Supporter').sort((a,b)=>(b.fate||0)-(a.fate||0))[0] || deckCards[0];
  let currentFace = defaultFace?.id || deckCards[0]?.id;
  let currentDisplay = deckCards.filter(c=>c.img).slice(0,5).map(c=>c.id);
  const defaultName = (_cdbCurrentName && !/^new deck$/i.test(_cdbCurrentName) && !/^unsaved deck$/i.test(_cdbCurrentName))
    ? `${_cdbCurrentName} Copy`
    : `Challenger Deck ${Object.keys(USER_PROFILE.challengerPresets || {}).length + 1}`;

  showModal('Save Challenger Deck', '', []);
  const modalBox = document.querySelector('#modal .modal');
  if(modalBox) modalBox.classList.add('cdb-save-modal');
  const body = document.createElement('div');
  body.className = 'cdb-save-shell';
  body.innerHTML = `
    <div class="cdb-save-top">
      <div class="cdb-save-preview">
        <div class="cdb-save-face" id="cdb-save-face"></div>
      </div>
      <div class="cdb-save-form">
        <label>Deck Name<input id="cdb-save-name" maxlength="36" value="${escapeHtml(defaultName)}"></label>
        <label>Description<textarea id="cdb-save-desc" maxlength="120">${escapeHtml(_cdbCurrentDesc || '')}</textarea></label>
        ${renderDeckThemeSelector(_cdbCurrentTheme || 'Hybrid', 'cdb-save-theme')}
      </div>
    </div>
    <div class="cdb-save-section">
      <div class="cdb-save-section-title">Card Art</div>
      <div class="face-picker-grid cdb-save-picker" id="cdb-save-face-picker"></div>
    </div>
    <div class="cdb-save-section">
      <div class="cdb-save-section-title">Display Cards <span id="cdb-save-display-count">${currentDisplay.length}/5</span></div>
      <div class="face-picker-grid cdb-save-picker" id="cdb-save-display-picker"></div>
    </div>`;
  const modalBody = document.getElementById('modal-body');
  modalBody.innerHTML = '';
  modalBody.appendChild(body);

  const renderPreview = () => {
    const faceCard = deckCards.find(c=>c.id===currentFace) || deckCards[0];
    const faceEl = body.querySelector('#cdb-save-face');
    if(faceEl) {
      if(faceCard?.img && typeof window.renderCanvasImage === 'function') {
        faceEl.innerHTML = '<canvas class="cdb-save-face-canvas" aria-hidden="true"></canvas><span>'+escapeHtml(faceCard.name)+'</span>';
        window.renderCanvasImage(faceEl.querySelector('canvas'), faceCard.img, {mode:'contain', parent:faceEl, background:'#080910'});
      } else {
        faceEl.innerHTML = faceCard?.img ? `<img src="${faceCard.img}" alt="${escapeHtml(faceCard.name)}"><span>${escapeHtml(faceCard.name)}</span>` : '';
      }
    }
    const count = body.querySelector('#cdb-save-display-count');
    if(count) count.textContent = `${currentDisplay.length}/5`;
  };
  const renderPickers = () => {
    const faceGrid = body.querySelector('#cdb-save-face-picker');
    const displayGrid = body.querySelector('#cdb-save-display-picker');
    faceGrid.classList.remove('canvas-card-grid-mode');
    displayGrid.classList.remove('canvas-card-grid-mode');
    faceGrid.innerHTML = '';
    displayGrid.innerHTML = '';
    const refreshPickerSelections = () => {
      faceGrid.querySelectorAll('.face-picker-card').forEach(el=>{
        const isFace = el.dataset.cardId === currentFace;
        el.classList.toggle('face-sel', isFace);
        el.querySelector('.fp-badge')?.remove();
        if(isFace) {
          const badge = document.createElement('div');
          badge.className = 'fp-badge';
          badge.textContent = 'FACE';
          el.appendChild(badge);
        }
      });
      displayGrid.querySelectorAll('.face-picker-card').forEach(el=>{
        const idx = currentDisplay.indexOf(el.dataset.cardId);
        const selected = idx >= 0;
        el.classList.toggle('display-sel', selected);
        el.querySelector('.fp-badge')?.remove();
        if(selected) {
          const badge = document.createElement('div');
          badge.className = 'fp-badge';
          badge.textContent = '#'+(idx+1);
          el.appendChild(badge);
        }
      });
    };
    deckCards.forEach(c=>{
      const faceEl = document.createElement('div');
      faceEl.className = 'face-picker-card'+(c.id===currentFace?' face-sel':'');
      faceEl.dataset.cardId = c.id;
      faceEl.innerHTML = `${c.img?`<img src="${c.img}" alt="${escapeHtml(c.name)}" decoding="async" loading="lazy">`:''}${c.id===currentFace?'<div class="fp-badge">FACE</div>':''}`;
      faceEl.title = c.name;
      faceEl.onclick = ()=>{ currentFace = c.id; refreshPickerSelections(); renderPreview(); };
      faceGrid.appendChild(faceEl);

      const displayEl = document.createElement('div');
      const selected = currentDisplay.includes(c.id);
      displayEl.className = 'face-picker-card'+(selected?' display-sel':'');
      displayEl.dataset.cardId = c.id;
      displayEl.innerHTML = `${c.img?`<img src="${c.img}" alt="${escapeHtml(c.name)}" decoding="async" loading="lazy">`:''}${selected?`<div class="fp-badge">#${currentDisplay.indexOf(c.id)+1}</div>`:''}`;
      displayEl.title = c.name;
      displayEl.onclick = ()=>{
        const idx = currentDisplay.indexOf(c.id);
        if(idx >= 0) currentDisplay.splice(idx, 1);
        else {
          if(currentDisplay.length >= 5){ toast('Max 5 display cards'); return; }
          currentDisplay.push(c.id);
        }
        refreshPickerSelections();
        renderPreview();
      };
      displayGrid.appendChild(displayEl);
    });
    renderPreview();
  };
  renderPickers();

  const acts = document.getElementById('modal-acts');
  acts.innerHTML = '';
  const cancel = document.createElement('button');
  cancel.className = 'btn sm';
  cancel.textContent = 'Cancel';
  cancel.onclick = closeModal;
  const save = document.createElement('button');
  save.className = 'btn sm pri';
  save.textContent = 'Save Deck';
  save.onclick = () => {
    const name = (body.querySelector('#cdb-save-name')?.value || '').trim();
    const desc = (body.querySelector('#cdb-save-desc')?.value || '').trim();
    const theme = normalizeDeckTheme(body.querySelector('#cdb-save-theme')?.value || _cdbCurrentTheme || 'Hybrid');
    if(!name){ toast('Please enter a deck name'); return; }
    if(!USER_PROFILE.challengerPresets) USER_PROFILE.challengerPresets = {};
    const pid = createChallengerDeckId();
    USER_PROFILE.challengerPresets[pid] = {
      name,
      description: desc || 'Custom challenger deck',
      theme,
      ids: [..._cdbCurrentDeckIds],
      faceCardId: currentFace,
      displayCardIds: currentDisplay.slice(0,5)
    };
    _cdbCurrentDeckId = pid;
    _cdbCurrentName = name;
    _cdbCurrentDesc = desc;
    _cdbCurrentTheme = theme;
    saveProfile();
    if(typeof updateDailyChallengeProgress === 'function') updateDailyChallengeProgress('decksSaved', 1, 'add');
    if(typeof playSfx==='function') playSfx('starPlace');
    closeModal();
    toast(`Deck "${name}" saved`);
    renderChDeckBuilderTab(document.getElementById('ch-content'));
  };
  acts.appendChild(cancel);
  acts.appendChild(save);
}

function cdbOverwriteDeck() {
  const existing = USER_PROFILE.challengerPresets?.[_cdbCurrentDeckId] || {};
  const name = (_cdbCurrentName || existing.name || '').trim();
  const desc = (_cdbCurrentDesc || existing.description || '').trim();
  if(window.FateChallengerAccess && !window.FateChallengerAccess.requireDeck(_cdbCurrentDeckIds))return;
  const theme = normalizeDeckTheme(_cdbCurrentTheme || existing.theme || 'Hybrid');
  if(!name){toast('Please enter a deck name');return;}
  if(_cdbCurrentDeckIds.length !== 40){toast(`Deck must be exactly 40 cards (currently ${_cdbCurrentDeckIds.length})`);return;}
  if(!_cdbCurrentDeckId){toast('No current deck to overwrite');return;}
  if(!USER_PROFILE.challengerPresets) USER_PROFILE.challengerPresets = {};
  const deckCards = [...new Set(_cdbCurrentDeckIds)].map(id=>CARDS.find(c=>c.id===id)).filter(Boolean);
  const face = (existing.faceCardId && deckCards.find(c=>c.id===existing.faceCardId))
    || deckCards.filter(c=>c.type!=='Supporter').sort((a,b)=>(b.fate||0)-(a.fate||0))[0] || deckCards[0];
  const display = (existing.displayCardIds && existing.displayCardIds.length
    ? existing.displayCardIds.map(id=>deckCards.find(c=>c.id===id)).filter(Boolean)
    : deckCards.filter(c=>c.img).slice(0,5)).slice(0,5);
  USER_PROFILE.challengerPresets[_cdbCurrentDeckId] = {
    name, description: desc || 'Custom challenger deck', theme,
      ids: [..._cdbCurrentDeckIds], faceCardId: face?.id, displayCardIds: display.map(c=>c.id)
  };
  _cdbCurrentName = name; _cdbCurrentDesc = desc; _cdbCurrentTheme = theme;
  saveProfile();
  if(typeof updateDailyChallengeProgress === 'function') updateDailyChallengeProgress('decksSaved', 1, 'add');
  if(typeof playSfx==='function') playSfx('deckComplete');
  if(typeof showDeckOverwriteBanner === 'function') showDeckOverwriteBanner(name, 'Challenger deck overwritten');
  toast(`Deck "${name}" overwritten`);
  renderChDeckBuilderTab(document.getElementById('ch-content'));
}
window.cdbOverwriteDeck = cdbOverwriteDeck;

function cdbDeleteDeck() {
  if(!_cdbCurrentDeckId){ toast('No loaded Challenger preset to delete'); return; }
  const presets = USER_PROFILE.challengerPresets || {};
  const p = presets[_cdbCurrentDeckId];
  if(!p){ toast('No loaded Challenger preset to delete'); return; }
  showModal('Delete Deck?',
    FateDeckGallery.deleteSummary(p, 'This deck will be removed from My Decks. You can’t undo this deletion.'),
    [{label:'Cancel',action:closeModal},
     {label:'Delete',danger:true,action:()=>{
       const deletedName = p.name;
       delete presets[_cdbCurrentDeckId];
       saveProfile();
       closeModal();
       if(typeof showDeckOverwriteBanner === 'function') showDeckOverwriteBanner(deletedName, 'Challenger deck deleted');
       setTimeout(()=>toast('Deck deleted'), 80);
       cdbNewDeck();
     }}]);
}

function syncAIOpponentLeaderboardEntries() {
  LEADERBOARD = LEADERBOARD.filter(entry=>!entry.isAI && !entry.isSimPlayer && !String(entry.username||'').startsWith('AI Bot -'));
  const history = getMatchHistory();
  const aiList = typeof getRandomMatchAIOpponents === 'function' ? getRandomMatchAIOpponents() : AI_OPPONENTS;
  aiList.forEach(ai=>{
    if(typeof applyAIBalanceOverride === 'function') applyAIBalanceOverride(ai);
    const rawWins = Math.max(0, Number(ai.challengerWins ?? ai.wins ?? 0) || 0);
    const rawLosses = Math.max(0, Number(ai.challengerLosses ?? ai.losses ?? 0) || 0);
    const seededRecord = isStaleSeededLeaderboardEntry(Object.assign({}, ai, {isAI:true}));
    let aiWins = seededRecord ? 0 : rawWins;
    let aiLosses = seededRecord ? 0 : rawLosses;
    history.forEach(m => {
      if(m && m.simulated) return;
      if(m.p1 === ai.name){ if(m.winner === ai.name) aiWins++; else aiLosses++; }
      if(m.p2 === ai.name){ if(m.winner === ai.name) aiWins++; else aiLosses++; }
    });
    LEADERBOARD.push({
      username: ai.name,
      aiId: ai.aiId || ai.id || '',
      elo: ai.elo,
      wins: aiWins,
      losses: aiLosses,
      profileImg: (typeof getAIProfileImg === 'function' ? getAIProfileImg(ai, 'circle') : (ai.img || ai.profileImg || 'blank.png')),
      isAI: true,
      isMonthly: !!ai.isMonthly,
      monthKey: ai.monthKey || (ai.isMonthly && typeof getMonthKey === 'function' ? getMonthKey() : ''),
      trueElo: ai.trueElo || ai.elo,
      seededWinRate: ai.seededWinRate,
      seededMatches: ai.seededMatches || 0,
      generationVersion: ai.generationVersion || 0,
      recordSchemaVersion: ai.recordSchemaVersion || 5,
    });
  });
  saveLeaderboard();
}

function isStaleSeededLeaderboardEntry(entry){
  if(!entry || !(entry.isAI || entry.aiId || /^monthly_|^preset_/i.test(String(entry.uid || entry.username || entry.name || '')))) return false;
  if(entry.source === 'fly-authority') return false;
  const hasSeedMeta = !!(entry.isMonthly || Number(entry.seededWinRate || 0) || Number(entry.seededMatches || 0) || Number(entry.generationVersion || 0) || Number(entry.recordSchemaVersion || 0));
  if(!hasSeedMeta) return false;
  const wins = entry && entry.challengerWins !== undefined ? Math.max(0, Number(entry.challengerWins || 0) || 0) : Math.max(0, Number(entry?.wins || 0) || 0);
  const losses = entry && entry.challengerLosses !== undefined ? Math.max(0, Number(entry.challengerLosses || 0) || 0) : Math.max(0, Number(entry?.losses || 0) || 0);
  const total = wins + losses;
  return Number(entry.recordSchemaVersion || 0) < 5 && !losses && total > 0 && total <= Math.max(6, Number(entry.seededMatches || 0) || 0);
}
function getLeaderboardRecordWins(entry){
  if(isStaleSeededLeaderboardEntry(entry)) return 0;
  if(entry && entry.challengerWins !== undefined) return Math.max(0, Number(entry.challengerWins || 0) || 0);
  return Math.max(0, Number(entry?.wins || 0) || 0);
}
function getLeaderboardRecordLosses(entry){
  if(isStaleSeededLeaderboardEntry(entry)) return 0;
  if(entry && entry.challengerLosses !== undefined) return Math.max(0, Number(entry.challengerLosses || 0) || 0);
  return Math.max(0, Number(entry?.losses || 0) || 0);
}
function getProfileCropStyleForEntry(entry, fallback='center 22%'){
  const profile = Object.assign({}, entry || {}, {profileImg:entry?.profileImg || entry?.photoURL || entry?.img || null});
  if(window.FateOnline?.profilePhotoCropStyle) return window.FateOnline.profilePhotoCropStyle(profile, fallback);
  return `width:100%;height:100%;object-fit:cover;object-position:${fallback};`;
}
function applyAIBalanceOverrideToLeaderboardEntry(entry){
  if(!entry || typeof applyAIBalanceOverride !== 'function') return entry;
  const balanced = {...entry, name:entry.name || entry.username || ''};
  applyAIBalanceOverride(balanced);
  if(!balanced.name && entry.username) balanced.name = entry.username;
  if(!balanced.username && (entry.username || balanced.name)) balanced.username = entry.username || balanced.name;
  return balanced;
}
function getLeaderboardDisplayName(entry){
  if(!entry) return 'Player';
  const currentUid = window.FATE_ONLINE?.user?.uid || '';
  if(currentUid && entry.uid === currentUid && USER_PROFILE?.username) return USER_PROFILE.username;
  if(window.FateOnline?.profileName) return window.FateOnline.profileName(entry);
  return String(entry.username || entry.chosenUsername || entry.displayName || entry.name || 'Player').trim() || 'Player';
}
function isInternalLeaderboardEntry(entry){
  const candidate = entry || {};
  const identity = [
    candidate.uid,
    candidate.id,
    candidate.aiId,
    candidate.username,
    candidate.name,
    candidate.displayName,
    candidate.chosenUsername,
    candidate.baseCode
  ].filter(Boolean).join(' ').toLowerCase();
  return /(codex|smoke|diagnostic|client[-_\s]*resolved|authority|fly[-_\s]*(?:random[-_\s]*)?queue|queue[-_\s]*bot|(^|[^a-z0-9])test([^a-z0-9]|$))/i.test(identity);
}
function getMergedChallengerLeaderboardEntries() {
  updateLeaderboardEntry();
  syncAIOpponentLeaderboardEntries();
  const leaderboardSizeBeforeCleanup = LEADERBOARD.length;
  LEADERBOARD = LEADERBOARD.filter(entry=>!isInternalLeaderboardEntry(entry));
  if(LEADERBOARD.length !== leaderboardSizeBeforeCleanup && typeof saveLeaderboard === 'function') saveLeaderboard();
  const merged = new Map();
  const currentUid = window.FATE_ONLINE?.user?.uid || '';
  const currentBaseCode = window.FATE_ONLINE?.baseCode || window.FATE_ONLINE?.profile?.baseCode || '';
  const currentAICycleKey = typeof getMonthKey === 'function' ? getMonthKey() : '';
  const isRetiredMonthlyEntry = entry => !!(entry && entry.isMonthly && currentAICycleKey && entry.monthKey !== currentAICycleKey);
  const entryIsAI = entry => !!(entry && (entry.isAI || entry.aiId || /^monthly_|^preset_/i.test(String(entry.uid || ''))));
  const isStaleHumanName = entry => {
    if(entryIsAI(entry)) return false;
    const normalized = String(entry?.username || entry?.name || '').trim().toLowerCase().replace(/\s+/g, ' ');
    return normalized === 'poop god' || normalized === 'plyer' || normalized === 'player' || /^sic kemper tyrann?us$/.test(normalized);
  };
  const isCurrentUserEntry = entry => {
    const rawName = entry?.username || entry?.name || '';
    return !!currentUid && (
      entry?.uid === currentUid ||
      (currentBaseCode && entry?.baseCode === currentBaseCode)
    );
  };
  const aiMergeKey = entry => {
    const rawName = entry?.username || entry?.name || '';
    if(rawName) return 'ai:name:' + String(rawName).trim().toLowerCase();
    const rawId = entry?.aiId || entry?.uid || '';
    return 'ai:id:' + String(rawId || '').trim().toLowerCase();
  };
  const onlineSource = (window.FateOnline && typeof window.FateOnline.getOnlineLeaderboard === 'function')
    ? window.FateOnline.getOnlineLeaderboard()
    : (window.FATE_ONLINE_LEADERBOARD || {});
  const sharedAIEntries = Array.isArray(window.FATE_SHARED_AI_ROSTER) ? window.FATE_SHARED_AI_ROSTER : [];
  const onlineEntries = sharedAIEntries.concat(Object.values(onlineSource || {})).map(applyAIBalanceOverrideToLeaderboardEntry);
  // Signed-in humans come exclusively from the server, including while a
  // refresh is pending. Name-only local history is not an account identity.
  const authoritativeHumans = !!currentUid || onlineEntries.some(entry=>!entryIsAI(entry));
  const hasAuthoritativeAI = onlineEntries.some(entry=>entryIsAI(entry) && !isRetiredMonthlyEntry(entry));
  LEADERBOARD.forEach(entry=>{
    entry = applyAIBalanceOverrideToLeaderboardEntry(entry);
    if(isInternalLeaderboardEntry(entry)) return;
    if(isRetiredMonthlyEntry(entry)) return;
    if(hasAuthoritativeAI && entryIsAI(entry)) return;
    if(authoritativeHumans && !entryIsAI(entry)) return;
    if(isStaleHumanName(entry)) return;
    const rawName = entry.username || entry.name || '';
    const isCurrent = isCurrentUserEntry(entry);
    const key = entryIsAI(entry) ? aiMergeKey(entry) : (isCurrent ? currentUid : (entry.uid || rawName || Math.random().toString(36)));
    const prev = merged.get(key) || {};
    merged.set(key, {...prev, ...entry, uid:isCurrent ? currentUid : (entry.uid || prev.uid), username:rawName || prev.username || 'Player'});
  });
  onlineEntries.forEach(entry=>{
    if(isInternalLeaderboardEntry(entry)) return;
    if(isRetiredMonthlyEntry(entry)) return;
    if(isStaleHumanName(entry)) return;
    const key = entryIsAI(entry) ? aiMergeKey(entry) : entry.uid;
    if(!key) return;
    const local = entryIsAI(entry) ? (merged.get(key) || {}) : {};
    const onlineWins = getLeaderboardRecordWins(entry);
    const onlineLosses = getLeaderboardRecordLosses(entry);
    const wins = onlineWins;
    const losses = onlineLosses;
    const displayName = getLeaderboardDisplayName(entry);
    merged.set(key, {
      ...local,
      uid:entry.uid || local.uid || key,
      username:displayName || local.username || 'Player',
      name:displayName || local.name || local.username || 'Player',
      chosenUsername:entry.chosenUsername || displayName,
      displayName:entry.displayName || displayName,
      aiId:entry.aiId || local.aiId || '',
      elo:Number(entry.elo ?? local.elo ?? 600),
      wins,
      losses,
      challengerWins:wins,
      challengerLosses:losses,
      matchesPlayed:Math.max(Number(entry.matchesPlayed || local.matchesPlayed || 0) || 0, wins + losses),
      profileImg:entry.photoURL || entry.profileImg || local.profileImg || 'blank.png',
      baseCode:entry.baseCode || local.baseCode || '',
      isAI:!!(entryIsAI(entry) || entryIsAI(local)),
      isMonthly:!!(entry.isMonthly || local.isMonthly),
      monthKey:entry.monthKey || local.monthKey || '',
      isOnline:true
    });
  });
  return [...merged.values()].filter(entry=>!isInternalLeaderboardEntry(entry));
}

function challengerStandingsIcon(global) {
  return global
    ? '<svg class="cf-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v4c0 4-2 8-6 8s-6-4-6-8zM6 5H2q0 6 5.5 7M18 5h4q0 6-5.5 7M12 15v4m-4 2h8M9 19h6"/><path fill="currentColor" stroke="none" d="m12 5 1 2 2 .3-1.5 1.5.4 2L12 10l-1.9.8.4-2L9 7.3l2-.3z"/></svg>'
    : '<svg class="cf-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5 19.5 6 12 10.5 4.5 6zM3.5 10l8.5 5 8.5-5M3.5 15l8.5 5 8.5-5"/><path d="m12 4-3 2 3 2 3-2z" fill="currentColor" stroke="none"/></svg>';
}

// These two windows share the same ordered entries. A division filter must never
// change the viewer's own positions, even when another division is being browsed.
function challengerStandingFor(entries) {
  const uid = window.FATE_ONLINE?.user?.uid || '';
  const viewer = entries.find(entry => {
    if (entry.isAI || entry.aiId) return false;
    if (uid) return entry.uid === uid;
    return !entry.isOnline && entry.username === USER_PROFILE.username;
  });
  const elo = Number(viewer?.elo ?? USER_PROFILE.challengerElo ?? 600);
  const progress = getRankProgressInfo(elo);
  const members = entries.filter(entry => getRank(entry.elo) === progress.currentRank);
  return {
    viewer, elo, progress, members,
    globalPosition: entries.indexOf(viewer) + 1,
    divisionPosition: members.indexOf(viewer) + 1
  };
}

function standingPortrait(entry, own = false) {
  if(!own && (entry?.isAI || entry?.aiId || /^(monthly_|preset_)/i.test(entry?.uid || ''))){
    // The leaderboard can contain old card scans and obsolete portrait IDs.
    const key = name => String(name || '').toLowerCase().replace(/hseih|hsieh|hsei/g,'hsei').replace(/[^a-z0-9]/g,'');
    const name = key(entry.username || entry.name);
    const preset = AI_OPPONENTS.find(ai => key(ai.name) === name);
    const avatar = preset ? preset.img : getAIProfileImg({...entry, img:entry.photoURL || entry.img}, 'square');
    const src = /^(aiicons|pfp)\//i.test(avatar || '') ? avatar : getAIProfileImg(entry, 'square');
    return `<div class="cs-portrait"><img alt="" src="${escapeHtml(src)}" style="object-fit:cover;object-position:center" onerror="this.onerror=null;this.src='blank.png'"></div>`;
  }
  const src = own && USER_PROFILE.profileImg ? getProfileImgSrc('square')
    : resolveProfileImgSrc(entry?.profileImg || entry?.photoURL, 'square') || getDefaultProfileImgSrc();
  const crop = own && USER_PROFILE.profileImg ? getProfileCropStyle() : getProfileCropStyleForEntry(entry, 'center center');
  return `<div class="cs-portrait"><img alt="" src="${escapeHtml(src)}" style="${escapeHtml(crop)}" onerror="this.onerror=null;this.src='blank.png'"></div>`;
}

function standingName(name) {
  const safe = escapeHtml(String(name || 'Player'));
  return `<span class="cs-name" translate="no" title="${safe}">${safe}</span>`;
}

function standingPosition(number, global) {
  if (!global || number > 3) return `<div class="cs-position">#${number}</div>`;
  return `<div class="cs-position cs-medal">
    <svg viewBox="0 0 44 52" aria-hidden="true">
      <path d="M7 3h10l5 9 5-9h10L26 19h-8Z" stroke="currentColor" stroke-width="1.4" fill="currentColor" fill-opacity=".28"/>
      <circle cx="22" cy="30" r="16" fill="currentColor" fill-opacity=".18" stroke="currentColor" stroke-width="1.7"/>
      <circle cx="22" cy="30" r="12.6" fill="none" stroke="currentColor" opacity=".42"/>
    </svg><b>${number}</b></div>`;
}

function standingRow(entry, number, global, own) {
  const wins = getLeaderboardRecordWins(entry);
  const losses = getLeaderboardRecordLosses(entry);
  const rate = wins + losses ? Math.round(100 * wins / (wins + losses)) : 0;
  return `<div class="cs-row${own ? ' cs-self' : ''}" style="--cs-tier:${getRank(entry.elo).color}">
    ${standingPosition(number, global)}
    ${standingPortrait(entry, own)}
    <div class="cs-identity">
      <div>${standingName(entry.username)}${own ? '<span class="cs-you">You</span>' : ''}</div>
      ${global ? renderRankBadge(entry.elo, 'md') : ''}
    </div>
    <div class="cs-stats"><span>${wins}W / ${losses}L</span><span>${rate}% wins</span></div>
    <strong>${Number(entry.elo).toLocaleString('en-US')}<small>ELO</small></strong>
  </div>`;
}

function standingPanel({viewer, elo, progress, divisionPosition, globalPosition}) {
  const next = progress.nextRank ? `${progress.pointsToNext} ELO to ${progress.nextRank.name}` : 'Top rank reached';
  return `<aside class="cs-panel">
    <div class="cs-cover"><h3>Your Standing</h3>${standingPortrait(viewer, true)}</div>
    ${standingName(USER_PROFILE.username || viewer?.username)}
    ${renderRankBadge(elo,'md')}
    <div class="cs-rating">${elo.toLocaleString('en-US')} <small>ELO</small></div>
    <div class="cs-places">
      <div>Division<b>${divisionPosition ? '#' + divisionPosition : '—'}</b></div>
      <div>Global<b>${globalPosition ? '#' + globalPosition : '—'}</b></div>
    </div>
    <div class="cs-progress">
      <div>Division Progress<b>${progress.progressPct}%</b></div>
      <div class="cs-rail"><span style="width:${progress.progressPct}%"></span></div>
      <p>${next}</p>
    </div>
  </aside>`;
}

function standingNav(previous, next, canGoBack, canGoForward, center) {
  const arrow = '<svg class="cf-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
  return `<button type="button" onclick="${previous}" ${canGoBack?'':'disabled'}>${arrow}Prev</button>
    ${center}
    <button type="button" onclick="${next}" ${canGoForward?'':'disabled'}>Next${arrow}</button>`;
}

function standingDivisionPicker(index, count) {
  const rank = RANKS[RANKS.length - 1 - index];
  const higher = RANKS[RANKS.length - index];
  const range = higher ? `${rank.minElo}–${higher.minElo - 1}` : `${rank.minElo}+`;
  const center = `<div class="cs-division">
    ${renderRankIconMark(rank)}
    <div><h2>${rank.name}</h2><p>${range} ELO &nbsp; · &nbsp; <span>${count} ${count === 1 ? 'player' : 'players'}</span></p></div>
  </div>`;
  return `<div class="cs-picker">${standingNav(
    `showDivisionPage(${index-1})`, `showDivisionPage(${index+1})`,
    index > 0, index < RANKS.length-1, center
  )}</div>`;
}

function renderChallengerStandings(page, divisionIndex, silentOpen) {
  const sorted = getMergedChallengerLeaderboardEntries().sort((a,b) => b.elo - a.elo);
  const standing = challengerStandingFor(sorted);
  const global = divisionIndex === undefined;
  const ownDivision = RANKS.length - 1 - RANKS.indexOf(standing.progress.currentRank);
  const index = Number.isInteger(divisionIndex) ? Math.max(0, Math.min(divisionIndex, RANKS.length - 1)) : ownDivision;
  const rank = RANKS[RANKS.length - 1 - index];
  const list = global ? sorted : index === ownDivision ? standing.members : sorted.filter(e => getRank(e.elo) === rank);
  const size = global ? 5 : 8;
  const pages = Math.max(1, Math.ceil(list.length / size));
  const current = Math.max(0, Math.min(Number.isInteger(page) ? page : 0, pages - 1));
  const start = current * size;
  const title = global ? 'Global Leaderboard' : 'ELO Divisions';
  const rows = list.slice(start, start + size).map((entry,i) =>
    standingRow(entry, start + i + 1, global, entry === standing.viewer)
  ).join('');
  const goTo = n => global ? `showLeaderboard(${n})` : `showDivisionPage(${index},${n})`;
  const buttons = standingNav(goTo(current-1), goTo(current+1), current > 0, current+1 < pages,
    `<span>Page ${current+1} / ${pages}</span>`);
  const html = `<div class="cs-window${global ? ' cs-global' : ''}" data-page="${current}" data-division="${global ? '' : divisionIndex == null ? 'own' : index}">
    <header><h1>${challengerStandingsIcon(global)}<span>${title}</span></h1>
      <button type="button" onclick="${global ? 'showDivisionPage()' : 'showLeaderboard()'}">
        ${challengerStandingsIcon(!global)}<span>${global ? 'Divisions' : 'Leaderboard'}</span>
      </button>
    </header>
    <div class="cs-split">
      <div class="cs-roster">
        ${global ? '' : standingDivisionPicker(index, list.length)}
        <div class="cs-list">${rows || `<p class="cs-empty">${global ? 'Leaderboard is empty.' : 'No players in this division.'}</p>`}</div>
      </div>
      ${standingPanel(standing)}
    </div>
    <footer><div>${buttons}</div><button type="button" onclick="closeModal()">Close</button></footer>
  </div>`;
  showModal(title, html, [], {
    immediate:true, silentOpen, skipDecorate:true,
    onOpen:()=>document.querySelector('#modal .modal').classList.add('cs-modal')
  });
}

// Paint cached standings first. A refresh follows navigation within this visit,
// but cannot reopen the dialog or overwrite another visit after it closes.
let standingVisit = 0;
showLeaderboard = async function(page=0, opts={}) {
  const alreadyOpen = !!document.querySelector('#modal.on .cs-modal');
  const visit = alreadyOpen ? standingVisit : ++standingVisit;
  renderChallengerStandings(page, opts.division, alreadyOpen || !!opts.skipFresh);
  if (opts.skipFresh || alreadyOpen) return;
  const refreshes = [];
  if (typeof window.FateOnlineReady === 'function') refreshes.push(Promise.resolve(window.FateOnlineReady()).catch(()=>{}));
  if (window.FateOnline?.syncSharedAIRoster) refreshes.push(Promise.resolve(window.FateOnline.syncSharedAIRoster()).catch(()=>{}));
  if (window.FateOnline?.refreshFlyLeaderboard) refreshes.push(Promise.resolve(window.FateOnline.refreshFlyLeaderboard({force:true})).catch(()=>{}));
  if (refreshes.length) Promise.all(refreshes).then(() => {
    const open = document.querySelector('#modal.on .cs-modal .cs-window');
    if (!open || visit !== standingVisit) return;
    const page = Number(open.dataset.page);
    const division = open.dataset.division;
    if (!division) showLeaderboard(page, {skipFresh:true});
    else showLeaderboard(page, {skipFresh:true, division:division === 'own' ? null : Number(division)});
  });
};

function showDivisionPage(page, memberPage=0) {
  // Page zero is High Marshall. Opening without a page starts in the viewer's division.
  return showLeaderboard(memberPage, {division:page ?? null});
}
window.showDivisionPage = showDivisionPage;


// --- MATCHMAKING WAITING SCREEN ---
let _matchmakingTimer = null;
let _matchmakingBgTimer = null;
let _matchmakingBgIdx = 1;
let _matchmakingMatchTimeout = null;
let _matchmakingAutoStartTimeout = null;

function clearMatchmakingTimers() {
  if(_matchmakingTimer){ clearInterval(_matchmakingTimer); _matchmakingTimer = null; }
  if(_matchmakingBgTimer){ clearInterval(_matchmakingBgTimer); _matchmakingBgTimer = null; }
  if(_matchmakingMatchTimeout){ clearTimeout(_matchmakingMatchTimeout); _matchmakingMatchTimeout = null; }
  if(_matchmakingAutoStartTimeout){ clearTimeout(_matchmakingAutoStartTimeout); _matchmakingAutoStartTimeout = null; }
}

function chStartMatchmaking() {
  CURRENT_MODE = 'challenger';
  G._pickDeckAfterAi = false;
  G._selectedAI = null;
  const presets = USER_PROFILE.challengerPresets || {};
  const keys = Object.keys(presets);
  if(keys.length === 0){
    toast('Build a deck first in the Deck Builder tab');
    switchChTab('deckbuilder');
    return;
  }
  // Pick deck first, then queue
  G._pickDeckAfterMatchmaking = true;
  G._aiRewardMultiplier = 1;
  renderChallengerDeckPickModal(0);
}

window.chStartMatchmaking = chStartMatchmaking;

window.chPickDeckAndStartMatchmaking = function(pid){
  const preset = USER_PROFILE.challengerPresets?.[pid];
  if(!preset) return;
  if(CURRENT_MODE!=='free' && window.FateChallengerAccess && !window.FateChallengerAccess.requireDeck(preset.ids))return;
  G.p1Deck = [...preset.ids];
  G._aiRewardMultiplier = 1;
  window.FATE_ONLINE_PENDING_ROOM_DECK = {
    selectedDeckKey:pid,
    selectedDeckName:preset.name || 'Challenger Deck',
    deckIds:[...preset.ids]
  };
  closeModal();
  showMatchmakingScreen({onlineQueue:true, queueMode:CURRENT_MODE === 'free' ? 'freeplay' : 'ranked'});
};

function setMatchmakingStatus(text) {
  const el = document.getElementById('mm-status') || document.querySelector('#s-matchmaking .mm-status');
  if(el) el.textContent = text || 'Ranked Matchmaking';
}

function queueFunctionForMode(queueMode) {
  return queueMode === 'freeplay' ? window.fateStartFreePlayRandomQueue : window.fateStartChallengerRandomQueue;
}

function getOnlineQueueUser() {
  const signedInUser = window.FATE_ONLINE?.user || window.FateOnline?.auth?.currentUser || null;
  if(signedInUser) return signedInUser;
  try{
    if(typeof window.FateOnline?.getEphemeralMultiplayerGuestUser === 'function'){
      return window.FateOnline.getEphemeralMultiplayerGuestUser();
    }
  }catch(e){}
  return null;
}

async function getOnlineQueueFunction(queueMode, timeoutMs=20000) {
  if(typeof window.FateOnlineReady === 'function') {
    await window.FateOnlineReady().catch(()=>{});
  }
  const started = Date.now();
  while(Date.now() - started < Math.max(1500, Number(timeoutMs) || 20000)) {
    const queueFn = queueFunctionForMode(queueMode);
    if(getOnlineQueueUser() && typeof queueFn === 'function') return queueFn;
    await new Promise(resolve=>setTimeout(resolve, 120));
  }
  throw new Error('Online queue did not become ready');
}

function startHumanMatchmakingQueue(queueMode, queueFn) {
  const deckChoice = window.FATE_ONLINE_PENDING_ROOM_DECK || null;
  return queueFn(deckChoice, {
    onStatus(detail){
      if(detail?.message) setMatchmakingStatus(detail.message);
    }
  }).catch(e=>{
    console.error('Random online queue failed', e);
    setMatchmakingStatus('Queue failed. Try again.');
    if(window.toast) toast('Random queue failed');
  });
}

function showMatchmakingScreen(opts={}) {
  clearMatchmakingTimers();
  showScreen('s-matchmaking');
  const queueMode = opts.queueMode || (CURRENT_MODE === 'free' ? 'freeplay' : 'ranked');
  const wantsOnlineQueue = !!opts.onlineQueue;
  setMatchmakingStatus(queueMode === 'freeplay' ? 'Free Play Human Queue' : 'Random Human Queue');
  _matchmakingBgIdx = 1;
  updateMatchmakingBg();
  _matchmakingBgTimer = setInterval(()=>{
    _matchmakingBgIdx++;
    if(_matchmakingBgIdx > 8) _matchmakingBgIdx = 1;
    updateMatchmakingBg();
  }, 10000);

  let elapsed = 0;
  const timerEl = document.getElementById('mm-timer');
  if(timerEl) timerEl.textContent = '0:00';
  _matchmakingTimer = setInterval(()=>{
    elapsed++;
    const m = Math.floor(elapsed / 60);
    const s = elapsed % 60;
    if(timerEl) timerEl.textContent = m + ':' + s.toString().padStart(2,'0');
  }, 1000);

  // Warfront owns its queue lifecycle; this screen only supplies the waiting UI.
  if(opts.externallyManaged && queueMode === 'warfront'){
    setMatchmakingStatus('Waiting in Warfront Queue…');
    return;
  }

  if(wantsOnlineQueue){
    getOnlineQueueFunction(queueMode).then(queueFn => {
      startHumanMatchmakingQueue(queueMode, queueFn);
    }).catch(e=>{
      console.error('Online queue startup failed', e);
      clearMatchmakingTimers();
      setMatchmakingStatus('Queue failed. Try again.');
      if(window.toast) toast('Random queue failed');
    });
    return;
  }

  clearMatchmakingTimers();
  setMatchmakingStatus('Queue failed. Try again.');
  if(window.toast) toast('Random queue failed');
}


function updateMatchmakingBg() {
  const bgImg = document.querySelector('#s-matchmaking .screen-bg img');
  if(bgImg) {
    bgImg.style.opacity = '0';
    bgImg.style.transition = 'opacity 1s ease';
    setTimeout(()=>{
      bgImg.src = INGAME_BG_PATH(_matchmakingBgIdx);
      bgImg.style.opacity = '.5';
    }, 500);
  }
}

function cancelMatchmaking() {
  clearMatchmakingTimers();
  if(typeof window.fateCancelChallengerRandomQueue === 'function'){
    window.fateCancelChallengerRandomQueue({silent:true}).catch(()=>{});
  }
  if(CURRENT_MODE === 'challenger'){
    showScreen('s-challenger');
    switchChTab('play');
  } else {
    showScreen('s-title');
  }
}
window.cancelMatchmaking = cancelMatchmaking;
window.showMatchmakingScreen = showMatchmakingScreen;
// ---------------------------------------------------------------
//  SOCIAL SYSTEM
//  Friends, chat, online players, parties, emoji, world chat
//  All data stored in localStorage for now; designed for backend sync.
// ---------------------------------------------------------------

// --- DATA ---
let SOCIAL = {
  friends: [],           // [{username, profileImg, elo, status:'online'|'offline'|'in-game', addedAt}]
  friendRequests: [],    // [{from, profileImg, elo, sentAt}]
  blocked: [],           // [username]
  conversations: {},     // {username: [{from, text, timestamp, emoji}]}
  party: null,           // {id, leader, members:[{username, profileImg, elo, ready}]}
  worldChat: [],         // [{from, text, timestamp, emoji}]
};
// Expose the existing local Social object so the online bridge can reuse the
// base game's world-chat/DM UI without creating new panels.
window.SOCIAL = SOCIAL;

// Simulated online players (will be replaced with real server data)
const SIMULATED_ONLINE_PLAYERS = [];

function loadSocial() {
  try {
    const stored = localStorage.getItem('fate_social');
    if(stored) SOCIAL = {...SOCIAL, ...JSON.parse(stored)};
  } catch(e){}
  // Legacy offline simulations used to persist fake AI friend requests here.
  // Real signed-in requests now come from the online social layer instead.
  SOCIAL.pendingIncoming = [];
  if(window.FATE_ONLINE_CHAT_MODE){
    // Online mode keeps world chat in RTDB, not localStorage.
    SOCIAL.worldChat = [];
  }
  window.SOCIAL = SOCIAL;
  // Seed simulated online players if empty
  if(SIMULATED_ONLINE_PLAYERS.length === 0) seedOnlinePlayers();
}

function saveSocial() {
  try {
    const toSave = window.FATE_ONLINE_CHAT_MODE ? {...SOCIAL, worldChat: []} : SOCIAL;
    localStorage.setItem('fate_social', JSON.stringify(toSave));
  } catch(e){}
  window.SOCIAL = SOCIAL;
  if(window.FateCloudSave) window.FateCloudSave.saveSocial();
}

function seedOnlinePlayers() {
  SIMULATED_ONLINE_PLAYERS.length = 0;
  const monthly = typeof getMonthlyAIOpponents === 'function' ? getMonthlyAIOpponents() : [];
  monthly.forEach((ai, idx)=>{
    SIMULATED_ONLINE_PLAYERS.push({
      username: ai.name,
      profileImg: (typeof getAIProfileImg === 'function' ? getAIProfileImg(ai, 'circle') : (ai.img || ai.profileImg || 'blank.png')),
      elo: ai.elo || 600,
      status: idx % 4 === 0 ? 'in-game' : 'online',
      isAI: true,
      isMonthly: true,
    });
  });
}

function findLiveAIPlayer(username) {
  const aiList = typeof getRandomMatchAIOpponents === 'function' ? getRandomMatchAIOpponents() : AI_OPPONENTS;
  return (Array.isArray(aiList) ? aiList : []).find(ai=>ai && ai.name === username) || null;
}

// --- EMOJI SUPPORT ---
const EMOJI_LIST = [
  '😀',
  '😃',
  '😄',
  '😁',
  '😆',
  '😅',
  '🤣',
  '😂',
  '🙂',
  '🙃',
  '🫠',
  '😉',
  '😊',
  '😇',
  '🥰',
  '😍',
  '🤩',
  '😘',
  '😗',
  '☺️',
  '😚',
  '😙',
  '🥲',
  '😋',
  '😛',
  '😜',
  '🤪',
  '😝',
  '🤑',
  '🤗',
  '🤭',
  '🫢',
  '🫣',
  '🤫',
  '🤔',
  '🫡',
  '🤐',
  '🤨',
  '😐',
  '😑',
  '😶',
  '🫥',
  '😶‍🌫️',
  '😏',
  '😒',
  '🙄',
  '😬',
  '😮‍💨',
  '🤥',
  '🫨',
  '😌',
  '😔',
  '😪',
  '🤤',
  '😴',
  '😷',
  '🤒',
  '🤕',
  '🤢',
  '🤮',
  '🤧',
  '🥵',
  '🥶',
  '🥴',
  '😵',
  '😵‍💫',
  '🤯',
  '🤠',
  '🥳',
  '🥸',
  '😎',
  '🤓',
  '🧐',
  '😕',
  '🫤',
  '😟',
  '🙁',
  '☹️',
  '😮',
  '😯',
  '😲',
  '😳',
  '🥺',
  '🥹',
  '😦',
  '😧',
  '😨',
  '😰',
  '😥',
  '😢',
  '😭',
  '😱',
  '😖',
  '😣',
  '😞',
  '😓',
  '😩',
  '😫',
  '🥱',
  '😤',
  '😡',
  '😠',
  '🤬',
  '😈',
  '👿',
  '💀',
  '💩',
  '🤡',
  '👹',
  '👺',
  '👻',
  '👽',
  '👾',
  '🤖',
  '😺',
  '😸',
  '😹',
  '😻',
  '😼',
  '😽',
  '🙀',
  '😿',
  '😾'
];

function renderEmojiPicker(onSelect) {
  const wrap = document.createElement('div');
  wrap.className = 'social-emoji-picker';
  EMOJI_LIST.forEach(emoji => {
    const btn = document.createElement('span');
    btn.className = 'social-emoji-btn';
    btn.textContent = emoji;
    btn.onclick = () => onSelect(emoji);
    wrap.appendChild(btn);
  });
  return wrap;
}

// --- FRIEND SYSTEM ---
function addFriend(username) {
  if(username === USER_PROFILE.username) { toast('Cannot add yourself'); return; }
  if(SOCIAL.blocked.includes(username)) { toast('This user is blocked'); return; }
  if(SOCIAL.friends.find(f => f.username === username)) { toast('Already friends'); return; }
  if(SOCIAL.pendingOutgoing && SOCIAL.pendingOutgoing.includes(username)) { toast('Request already sent'); return; }
  // Send friend request
  if(!SOCIAL.pendingOutgoing) SOCIAL.pendingOutgoing = [];
  SOCIAL.pendingOutgoing.push(username);
  saveSocial();
  toast(`Friend request sent to ${username}`);
  playSfx('uiClick');
  renderSocialPage();
  // Simulate them accepting after a delay
  const player = SIMULATED_ONLINE_PLAYERS.find(p => p.username === username);
  setTimeout(() => {
    if(!SOCIAL.friends.find(f => f.username === username)) {
      SOCIAL.friends.push({
        username,
        profileImg: player?.profileImg || null,
        elo: player?.elo || 600,
        status: player?.status || 'offline',
        addedAt: Date.now()
      });
      SOCIAL.pendingOutgoing = (SOCIAL.pendingOutgoing||[]).filter(u=>u!==username);
      saveSocial();
      toast(`${username} accepted your friend request!`);
      playSfx('uiClick');
      renderSocialPage();
    }
  }, 3000 + Math.random() * 4000);
}

// Accept an incoming friend request
function acceptFriendRequest(username) {
  const req = (SOCIAL.pendingIncoming||[]).find(r=>r.username===username);
  if(!req) return;
  const player = SIMULATED_ONLINE_PLAYERS.find(p=>p.username===username);
  SOCIAL.friends.push({
    username,
    profileImg: req.profileImg || player?.profileImg || null,
    elo: req.elo || player?.elo || 600,
    status: player?.status || 'offline',
    addedAt: Date.now()
  });
  SOCIAL.pendingIncoming = (SOCIAL.pendingIncoming||[]).filter(r=>r.username!==username);
  saveSocial();
  toast(`${username} added as friend!`);
  playSfx('uiClick');
  renderSocialPage();
}

function declineFriendRequest(username) {
  SOCIAL.pendingIncoming = (SOCIAL.pendingIncoming||[]).filter(r=>r.username!==username);
  saveSocial();
  toast(`Request from ${username} declined`);
  renderSocialPage();
}
window.acceptFriendRequest = acceptFriendRequest;
window.declineFriendRequest = declineFriendRequest;

function removeFriend(username) {
  SOCIAL.friends = SOCIAL.friends.filter(f => f.username !== username);
  saveSocial();
  toast(`${username} removed from friends`);
  if(typeof renderSocialPage === 'function') renderSocialPage();
}

function blockUser(username) {
  if(!SOCIAL.blocked.includes(username)) SOCIAL.blocked.push(username);
  removeFriend(username);
  saveSocial();
  toast(`${username} blocked`);
}

function unblockUser(username) {
  SOCIAL.blocked = SOCIAL.blocked.filter(u => u !== username);
  saveSocial();
  toast(`${username} unblocked`);
}

// --- INSPECT PROFILE ---
function inspectProfile(username) {
  const friend = SOCIAL.friends.find(f => f.username === username);
  const online = SIMULATED_ONLINE_PLAYERS.find(p => p.username === username);
  const liveAI = findLiveAIPlayer(username);
  const player = friend || online || liveAI;
  if(!player) { toast('Player not found'); return; }

  const lbEntry = LEADERBOARD.find(e=>e.username===username);
  const elo = liveAI?.elo || lbEntry?.elo || player.elo || 600;
  if(friend) friend.elo = elo;
  if(online) online.elo = elo;
  const rank = getRank(elo);
  const statusColors = {online:'#7fffa0', 'in-game':'#ffd700', offline:'#888'};
  const statusLabel = player.status || 'offline';
  const isFriend = SOCIAL.friends.some(f => f.username === username);
  const pWins = lbEntry?.wins || 0;
  const pLosses = lbEntry?.losses || 0;
  const pHumanWins = Number(player.humanWins ?? player.wins ?? pWins) || 0;
  const pHumanLosses = Number(player.humanLosses ?? player.losses ?? pLosses) || 0;
  const pMatchesPlayed = Number(player.matchesPlayed ?? ((Number(pWins)||0) + (Number(pLosses)||0))) || 0;
  const displayLevel = Math.max(1, parseInt(player.level || lbEntry?.level || (liveAI ? Math.round((elo - 500) / 100) : 1), 10) || 1);
  const rankFrame = typeof getRankFrameStyle==='function' ? getRankFrameStyle(elo,'icon') : '';
  const profileImg = (typeof resolveProfileImgSrc === 'function' ? resolveProfileImgSrc(player.profileImg || player.img) : null) || player.profileImg || player.img || null;
  const bio = player.bio || lbEntry?.bio || '';

  const body = `
    <div class="profile-wrap">
      <div class="profile-img-wrap" style="${rankFrame};cursor:default;">
        ${profileImg ? `<img src="${profileImg}" style="width:100%;height:100%;object-fit:cover;object-position:center 20%;" alt="">` : `<span class="pi-placeholder">${username.charAt(0).toUpperCase()}</span>`}
      </div>
      <div class="profile-info">
        <div class="profile-name">${escapeHtml(username)}</div>
        <div class="profile-rank-row">${renderRankBadge(elo,'lg')}</div>
        <div style="margin-bottom:.7rem;">${renderLevelBadge(displayLevel).replace('level-badge','level-badge profile-level-badge')}</div>
        <div style="display:inline-flex;align-items:center;gap:.4rem;margin-bottom:.55rem;">
          <span style="width:9px;height:9px;border-radius:50%;background:${statusColors[statusLabel]};display:inline-block;flex-shrink:0;"></span>
          <span style="font-size:.8rem;color:${statusColors[statusLabel]};text-transform:capitalize;font-family:'Cinzel',serif;letter-spacing:.04em;">${statusLabel}</span>
        </div>
        <div class="profile-stats">
          <div class="profile-stat elo"><div class="ps-label">Challenger ELO</div><div class="ps-value">${elo}</div></div>
          <div class="profile-stat"><div class="ps-label">Human Record</div><div class="ps-value" style="font-size:.9rem;">${pHumanWins}W / ${pHumanLosses}L</div></div>
          <div class="profile-stat"><div class="ps-label">vs AI</div><div class="ps-value" style="font-size:.9rem;">0W / 0L</div></div>
          <div class="profile-stat"><div class="ps-label">Matches Played</div><div class="ps-value">${pMatchesPlayed}</div></div>
        </div>
        <div class="profile-bio${bio?'':' empty'}">${bio ? escapeHtml(bio) : 'No bio set. Click Edit to add one.'}</div>
      </div>
    </div>`;

  const actions = [];
  if(liveAI){
    actions.push({
      label:'Challenge AI',
      pri:true,
      action:()=>{
        closeModal();
        CURRENT_MODE = 'challenger';
        const presets = USER_PROFILE.challengerPresets || {};
        if(Object.keys(presets).length === 0){
          toast('Build a deck first in the Deck Builder tab');
          showScreen('s-challenger');
          switchChTab('deckbuilder');
          return;
        }
        G._pickDeckAfterAi = true;
        G._aiRewardMultiplier = liveAI.isMonthly ? 1.5 : 1;
        selectAIOpponent(liveAI);
      }
    });
  }
  if(!isFriend) {
    actions.push({label:'Add Friend', pri:true, action:()=>{ addFriend(username); closeModal(); }});
  } else {
    actions.push({label:'Message', pri:true, action:()=>{ closeModal(); openDirectMessage(username); }});
    actions.push({label:'Invite to Party', action:()=>{ inviteToParty(username); closeModal(); }});
    actions.push({label:'Remove Friend', danger:true, action:()=>{ removeFriend(username); closeModal(); }});
  }
  actions.push({label:'Close', action:closeModal});
  showModal('Profile', body, actions);
  saveSocial();
}

// --- DIRECT MESSAGES ---
function openDirectMessage(username) {
  if(!SOCIAL.conversations[username]) SOCIAL.conversations[username] = [];
  const msgs = SOCIAL.conversations[username];
  const friend = SOCIAL.friends.find(f => f.username === username);
  const friendPic = friend?.profileImg || null;
  const friendElo = friend?.elo || 600;

  const renderChat = () => {
    const chatHtml = msgs.map(m => {
      const isMe = m.from === USER_PROFILE.username;
      const senderPic = isMe ? getProfileImgSrc() : friendPic;
      return `<div class="social-dm ${isMe ? 'social-dm-me' : 'social-dm-them'}">
        <div class="social-dm-avatar">
          ${senderPic ? `<img src="${senderPic}" style="width:100%;height:100%;object-fit:cover;">` : `<span>${m.from.charAt(0).toUpperCase()}</span>`}
        </div>
        <div class="social-dm-bubble">
          <div class="social-dm-name">${escapeHtml(m.from)}</div>
          <div class="social-dm-text">${escapeHtml(m.text)}</div>
          <div class="social-dm-time">${new Date(m.timestamp).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</div>
        </div>
      </div>`;
    }).join('');

    const headerPic = friendPic
      ? `<img src="${friendPic}" style="width:100%;height:100%;object-fit:cover;">`
      : `<span style="font-size:1.4rem;color:var(--dim);">${username.charAt(0).toUpperCase()}</span>`;

    const body = `
      <div class="social-dm-header">
        <div class="social-dm-header-pic" style="${typeof getRankFrameStyle==='function'?getRankFrameStyle(friendElo,'icon'):''}">${headerPic}</div>
        <div class="social-dm-header-info">
          <div class="social-dm-header-name">${escapeHtml(username)}</div>
          <div class="social-dm-header-meta">${friendElo} ELO � ${renderRankBadge(friendElo,'sm')}</div>
        </div>
      </div>
      <div class="social-chat-box" id="social-dm-box">
        ${chatHtml || '<div style="text-align:center;padding:2rem;color:var(--dim);font-style:italic;">No messages yet. Say hello!</div>'}
      </div>
      <div class="social-chat-input-row">
        <button class="social-emoji-toggle" id="dm-emoji-toggle" title="Emoji"><svg class="emoji-face-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle class="emoji-face-ring" cx="12" cy="12" r="9"></circle><circle class="emoji-face-eye" cx="8.8" cy="10" r="1.35"></circle><circle class="emoji-face-eye" cx="15.2" cy="10" r="1.35"></circle><path class="emoji-face-mouth" d="M8.5 14.1c1.9 1.9 5.1 1.9 7 0"></path></svg></button>
        <input type="text" class="social-chat-input" id="dm-input" placeholder="Type a message..." maxlength="200" autocomplete="off">
        <button class="btn sm pri" onclick='sendDirectMessage(${jsString(username)})'>Send</button>
      </div>
      <div id="dm-emoji-container" style="display:none;"></div>`;

    document.getElementById('modal-body').innerHTML = body;
    document.getElementById('modal-title').textContent = `Chat with ${username}`;
    document.getElementById('modal-acts').innerHTML = '';
    const dmModal = document.querySelector('#modal .modal');
    if(dmModal) Object.assign(dmModal.style, {maxWidth:'820px'});
    const close = document.createElement('button');
    close.className='btn sm'; close.textContent='Close'; close.onclick=closeModal;
    document.getElementById('modal-acts').appendChild(close);
    document.getElementById('modal').classList.add('on');

    // Scroll to bottom
    const box = document.getElementById('social-dm-box');
    if(box) box.scrollTop = box.scrollHeight;

    // Enter key
    const inp = document.getElementById('dm-input');
    if(inp) {
      inp.focus();
      inp.onkeydown = (e) => { if(e.key === 'Enter') sendDirectMessage(username); };
    }

    // Emoji toggle
    const emojiToggle = document.getElementById('dm-emoji-toggle');
    const emojiContainer = document.getElementById('dm-emoji-container');
    if(emojiToggle && emojiContainer) {
      emojiToggle.onclick = () => {
        if(emojiContainer.style.display === 'none') {
          emojiContainer.style.display = 'block';
          emojiContainer.innerHTML = '';
          emojiContainer.appendChild(renderEmojiPicker(emoji => {
            const inp = document.getElementById('dm-input');
            if(inp) inp.value += emoji;
            emojiContainer.style.display = 'none';
            inp.focus();
          }));
        } else {
          emojiContainer.style.display = 'none';
        }
      };
    }
  };

  renderChat();
  // Store render function for refresh
  window._refreshDM = renderChat;
}

function sendDirectMessage(username) {
  const inp = document.getElementById('dm-input');
  if(!inp) return;
  const text = inp.value.trim();
  if(!text) return;
  if(!SOCIAL.conversations[username]) SOCIAL.conversations[username] = [];
  SOCIAL.conversations[username].push({
    from: USER_PROFILE.username,
    text,
    timestamp: Date.now()
  });
  saveSocial();
  inp.value = '';

  // Simulate a reply after a short delay
  setTimeout(() => {
    const replies = [
      'GG!', 'Nice deck!', 'Want to play?', 'Good luck!', '??',
      'Let\'s go!', 'Ready when you are', 'Cool!', '??', 'Interesting strategy...'
    ];
    SOCIAL.conversations[username].push({
      from: username,
      text: replies[Math.floor(Math.random() * replies.length)],
      timestamp: Date.now()
    });
    saveSocial();
    if(typeof window._refreshDM === 'function') window._refreshDM();
  }, 1500 + Math.random() * 2000);

  if(typeof window._refreshDM === 'function') window._refreshDM();
  playSfx('uiClick');
}

// --- PARTY SYSTEM ---
function createParty() {
  SOCIAL.party = {
    id: 'party_' + Date.now(),
    leader: USER_PROFILE.username,
    members: [{
      username: USER_PROFILE.username,
      profileImg: getProfileImgSrc(),
      elo: USER_PROFILE.challengerElo || 600,
      ready: true
    }]
  };
  saveSocial();
  toast('Party created! Invite friends to join.');
  if(!document.querySelector('#s-social.active [data-owner="local"]')) showPartyPanel();
}

function inviteToParty(username) {
  if(!SOCIAL.party) createParty();
  if(SOCIAL.party.members.length >= 2) { toast('Party is full (2 players max)'); return; }
  if(SOCIAL.party.members.find(m => m.username === username)) { toast('Already in party'); return; }
  const friend = SOCIAL.friends.find(f => f.username === username);
  SOCIAL.party.members.push({
    username,
    profileImg: friend?.profileImg || null,
    elo: friend?.elo || 600,
    ready: false
  });
  saveSocial();
  toast(`${username} invited to party!`);

  // Simulate them becoming ready
  setTimeout(() => {
    const member = SOCIAL.party?.members?.find(m => m.username === username);
    if(member) {
      member.ready = true;
      saveSocial();
      toast(`${username} is ready!`);
      if(document.getElementById('social-party-panel')) showPartyPanel();
      if(document.querySelector('#s-social.active [data-owner="local"]')) renderSocialPage();
    }
  }, 2000 + Math.random() * 3000);
}

function leaveParty() {
  SOCIAL.party = null;
  saveSocial();
  toast('Left the party');
}

function showPartyPanel() {
  if(!SOCIAL.party) { toast('No active party'); return; }
  const p = SOCIAL.party;
  const membersHtml = p.members.map(m => {
    const isLeader = m.username === p.leader;
    const readyColor = m.ready ? '#7fffa0' : '#ff6b6b';
    return `<div class="social-party-member">
      <div class="social-party-pic">
        ${m.profileImg ? `<img src="${m.profileImg}" style="width:100%;height:100%;object-fit:cover;">` : `<span style="font-size:1.2rem;color:var(--dim);">${m.username.charAt(0).toUpperCase()}</span>`}
      </div>
      <div style="flex:1;min-width:0;">
        <div style="font-family:'Cinzel',serif;font-size:.9rem;color:${isLeader?'var(--gold)':'var(--text)'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(m.username)} ${isLeader?'<span style="font-size:.6rem;color:var(--gold);">? LEADER</span>':''}</div>
        <div style="font-size:.7rem;color:var(--dim);">${m.elo} ELO</div>
      </div>
      <span style="width:10px;height:10px;border-radius:50%;background:${readyColor};flex-shrink:0;" title="${m.ready?'Ready':'Not Ready'}"></span>
    </div>`;
  }).join('');

  const allReady = p.members.every(m => m.ready);
  const body = `
    <div id="social-party-panel">
      <div style="font-size:.78rem;color:var(--dim);margin-bottom:.8rem;">Party members (${p.members.length}/2):</div>
      <div style="display:flex;flex-direction:column;gap:.5rem;margin-bottom:1rem;">${membersHtml}</div>
      ${p.members.length < 2 ? `<div style="text-align:center;padding:.8rem;border:1px dashed var(--border);border-radius:6px;color:var(--dim);font-size:.82rem;margin-bottom:.8rem;">Waiting for second player... Invite a friend!</div>` : ''}
      ${allReady && p.members.length === 2 ? `<button class="btn pri" onclick="toast('Matchmaking starting...');closeModal();" style="width:100%;margin-bottom:.5rem;">Start Match</button>` : ''}
    </div>`;

  const actions = [
    {label:'Close', action:closeModal},
    {label:'Leave Party', danger:true, action:()=>{ leaveParty(); closeModal(); }}
  ];
  showModal('Party', body, actions);
}

// --- SOCIAL SCREEN (merged single page) ---
let _socialTab = 'friends';
let _socialMenuWarmupPromise = null;

function warmSocialMenuAssets() {
  if(_socialMenuWarmupPromise) return _socialMenuWarmupPromise;
  const sources = new Set(['blank.png', 'ingamebackgrouds/igb23.png', 'assets/ui/challenger-war-map-v3.png']);
  try {
    (SOCIAL?.friends || []).forEach(p => { if(p && p.profileImg) sources.add(p.profileImg); });
    (SOCIAL?.party?.members || []).forEach(p => { if(p && p.profileImg) sources.add(p.profileImg); });
    (SIMULATED_ONLINE_PLAYERS || []).forEach(p => { if(p && p.profileImg) sources.add(p.profileImg); });
    if(typeof getProfileImgSrc === 'function') {
      const own = getProfileImgSrc();
      if(own) sources.add(own);
    }
  } catch(e) {}
  _socialMenuWarmupPromise = Promise.all(Array.from(sources).filter(Boolean).map(src => new Promise(resolve => {
    const img = new Image();
    let done = false;
    const finish = () => {
      if(done) return;
      done = true;
      resolve(src);
    };
    const timer = setTimeout(finish, 1400);
    img.onload = () => { clearTimeout(timer); finish(); };
    img.onerror = () => { clearTimeout(timer); finish(); };
    try { img.decoding = 'async'; } catch(e) {}
    try { img.loading = 'eager'; } catch(e) {}
    img.src = src;
    if(typeof img.decode === 'function') img.decode().then(() => {
      clearTimeout(timer);
      finish();
    }).catch(() => {});
  })));
  return _socialMenuWarmupPromise;
}

try {
  window.fateWarmSocialMenuAssets = warmSocialMenuAssets;
} catch(e) {}

function showSocial() {
  warmSocialMenuAssets();
  if(typeof showScreen === 'function') showScreen('s-social');
  else { document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active')); document.getElementById('s-social').classList.add('active'); }
  renderSocialPage();
}

function switchSocialTab(tab) {
  _socialTab = tab;
  renderSocialPage();
}

function isInternalOnlinePlayerProfile(player){
  const p = player || {};
  const uid = String(p.uid || p.id || '').toLowerCase();
  const name = String(p.username || p.name || p.displayName || p.chosenUsername || '').toLowerCase();
  const baseCode = String(p.baseCode || '').toLowerCase();
  if(/(^|[-_])(smoke|codex|test|diagnostic|client-resolved|authority)([-_]|$)/.test(uid)) return true;
  if(/^(fly\s+smoke|smoke\s+|codex\b|test\s+)/.test(name)) return true;
  if(/\b(smoke|codex|test)\b/.test(name)) return true;
  if(/(smoke|codex|test)/.test(baseCode)) return true;
  return false;
}
function renderSocialPage() {
  const content = document.getElementById('social-content');
  if(!content) return;
  const {friends, party} = SOCIAL;
  const order = {online:0, 'in-game':1, offline:2};
  const sorted = [...friends].sort((a,b) => (order[a.status] ?? 2) - (order[b.status] ?? 2));
  const pages = Math.max(1, Math.ceil(sorted.length / 8));
  const page = window._socialFriendPage = Math.max(0, Math.min(window._socialFriendPage || 0, pages - 1));
  const players = SIMULATED_ONLINE_PLAYERS.filter(p => p.status !== 'offline' && !isInternalOnlinePlayerProfile(p));
  function person(p) {
    const elo = Number(p.elo) || 600;
    return {
      key:p.username, name:p.username, elo, presence:p.status,
      photo:typeof window.resolveProfileImgSrc === 'function' ? resolveProfileImgSrc(p.profileImg, 'circle') : p.profileImg,
      frame:window.getRankFrameStyle?.(elo, 'icon'),
      friend:friends.some(f => f.username === p.username),
      inParty:party?.members.some(m => m.username === p.username)
    };
  }
  const members = (party?.members || []).map(m => ({
    ...person(m), leader:m.username === party.leader, status:m.ready ? 'Ready' : 'Waiting', showElo:true
  }));
  const html = FateSocialPage.directory({
    account:{name:USER_PROFILE.username, photo:getProfileImgSrc(), crop:getProfileCropStyle()},
    friends:sorted.slice(page * 8, (page + 1) * 8).map(person),
    friendCount:friends.length, friendPage:page, friendPages:pages,
    players:players.map(person), onlineCount:players.length,
    members, canStart:members.length === 2 && party.members.every(m => m.ready)
  });
  FateSocialPage.mount(content, html, {
    profile:inspectProfile, message:openDirectMessage, addPlayer:addFriend, remove:removeFriend,
    create:() => { createParty(); renderSocialPage(); },
    partyChoices:() => sorted.map(person),
    invite:username => { inviteToParty(username); renderSocialPage(); },
    leave:() => { leaveParty(); renderSocialPage(); },
    start:() => toast('Matchmaking starting...'),
    friendsPage:delta => {
      window._socialFriendPage += Number(delta);
      content.querySelector('.fs-friends .fs-list').scrollTop = 0;
      renderSocialPage();
    }
  }, 'local');
}

function socialAddFriendFromInput() {
  const inp = document.getElementById('social-add-input');
  if(!inp) return;
  const name = inp.value.trim();
  if(!name) { toast('Enter a username'); return; }
  inp.value = '';
  addFriend(name);
  renderSocialPage();
}

// --- WORLD CHAT (bottom-right of title screen) ---
let _worldChatOpen = false;
let _worldChatUnread = 0;

function installFateCornerDock(){
  // FPS fix: bail early when side panel is active � chat lives in panel, dock is irrelevant
  const sidePanelActive = !!document.getElementById('s-title')?.classList.contains('fate-side-panel');
  const inGameActive = document.body.classList.contains('in-game') || !!document.getElementById('s-game')?.classList.contains('active');
  if(sidePanelActive && !inGameActive){
    const existingDock = document.getElementById('fate-corner-dock');
    if(existingDock) existingDock.classList.remove('dock-visible');
    const existingChat = document.getElementById('world-chat-widget');
    if(existingChat) existingChat.style.display = 'none';
    return existingDock;
  }
  let dock = document.getElementById('fate-corner-dock');
  if(!dock){
    dock = document.createElement('div');
    dock.id = 'fate-corner-dock';
    dock.className = 'fate-corner-dock';
    document.body.appendChild(dock);
  }
  const chat = document.getElementById('world-chat-widget');
  const worldChatDisabled = !!window.FatePrivacyPolicy?.worldChatDisabled?.();
  const inGameChat = document.getElementById('ingame-chat-widget');
  const account = document.getElementById('fate-online-account');
  const titleActive = !!document.getElementById('s-title')?.classList.contains('active') && !inGameActive;
  const showDock = titleActive || inGameActive;
  if(chat) {
    chat.style.display = (!worldChatDisabled && showDock && !inGameActive) ? '' : 'none';
    chat.hidden = worldChatDisabled;
    if(inGameActive && chat.parentElement !== document.body) document.body.appendChild(chat);
    if(!inGameActive && chat.parentElement !== dock) dock.appendChild(chat);
  }
  if(inGameChat && inGameChat.parentElement !== dock) dock.appendChild(inGameChat);
  if(account && account.parentElement === dock) document.body.appendChild(account);
  dock.classList.toggle('has-chat', !!chat);
  dock.classList.toggle('has-ingame-chat', !!inGameChat && inGameActive);
  dock.classList.toggle('game-chat-dock', !!inGameActive);
  dock.classList.remove('has-account');
  const chatVisible = !!(showDock && ((chat && chat.style.display !== 'none') || (!!inGameChat && inGameActive)));
  dock.classList.toggle('dock-visible', chatVisible);
  return dock;
}

function scheduleFateCornerDock(){
  installFateCornerDock();
  if(window.__fateCornerDockScheduled) return;
  window.__fateCornerDockScheduled = true;
  const settle = function(done){
    installFateCornerDock();
    if(done) window.__fateCornerDockScheduled = false;
  };
  if(typeof requestAnimationFrame === 'function') requestAnimationFrame(function(){ settle(false); });
  setTimeout(function(){ settle(false); }, 80);
  setTimeout(function(){ settle(true); }, 260);
}

function bindCornerChatDelegates(){
  if(window.__fateCornerChatDelegatesBound) return;
  window.__fateCornerChatDelegatesBound = true;
  document.addEventListener('click', e=>{
    const toggle = e.target?.closest?.('#world-chat-toggle,.world-chat-toggle');
    if(!toggle || !toggle.closest?.('#world-chat-widget')) return;
    e.preventDefault();
    e.stopPropagation();
    if(typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
    toggleWorldChat();
  }, true);
  document.addEventListener('keydown', e=>{
    const toggle = e.target?.closest?.('#world-chat-toggle,.world-chat-toggle');
    if(!toggle || !toggle.closest?.('#world-chat-widget')) return;
    if(e.key !== 'Enter' && e.key !== ' ') return;
    e.preventDefault();
    toggleWorldChat();
  }, true);
}

function initWorldChat() {
  // Online rebuild: keep the existing world chat UI, but do not seed fake local messages.
  bindCornerChatDelegates();
  if(window.FatePrivacyPolicy?.worldChatDisabled?.()){
    document.getElementById('world-chat-widget')?.remove();
    return;
  }
  if(document.getElementById('world-chat-widget')){
    scheduleFateCornerDock();
    return;
  }
  // Seed some initial messages
  if(false && SOCIAL.worldChat.length === 0) {
    const msgs = [
      {from:'CardMaster99', text:'Anyone want to duel? ??', timestamp:Date.now()-120000},
      {from:'AceOfFates', text:'Just pulled a Star card from a pack!!! ?', timestamp:Date.now()-90000},
      {from:'ZoneControl', text:'GG everyone', timestamp:Date.now()-60000},
      {from:'FateStar', text:'New player here, any tips?', timestamp:Date.now()-30000},
      {from:'DeckSlinger', text:'Shield Wall decks are OP lol', timestamp:Date.now()-15000},
    ];
    SOCIAL.worldChat = msgs;
    saveSocial();
  }

  // Create the world chat widget
  const widget = document.createElement('div');
  widget.id = 'world-chat-widget';
  widget.className = 'world-chat-widget';
  widget.innerHTML = `
    <div class="world-chat-toggle" id="world-chat-toggle">
      <span class="world-chat-icon" aria-hidden="true">💬</span>
      <span class="world-chat-label">World Chat</span>
      <span class="world-chat-badge" id="world-chat-badge" style="display:none;">0</span>
    </div>
    <div class="world-chat-panel" id="world-chat-panel" style="display:none;">
      <div class="world-chat-header">
        <span style="font-family:'Cinzel',serif;font-size:.82rem;color:var(--gold);letter-spacing:.08em;">WORLD CHAT</span>
        <button class="world-chat-close" onclick="toggleWorldChat()">&times;</button>
      </div>
      <div class="world-chat-messages" id="world-chat-messages"></div>
      <div class="world-chat-input-row">
        <button class="social-emoji-toggle" id="wc-emoji-toggle" title="Emoji" onclick="toggleWorldChatEmoji()"><svg class="emoji-face-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle class="emoji-face-ring" cx="12" cy="12" r="9"></circle><circle class="emoji-face-eye" cx="8.8" cy="10" r="1.35"></circle><circle class="emoji-face-eye" cx="15.2" cy="10" r="1.35"></circle><path class="emoji-face-mouth" d="M8.5 14.1c1.9 1.9 5.1 1.9 7 0"></path></svg></button>
        <input type="text" class="social-chat-input" id="wc-input" placeholder="Say something..." maxlength="200" autocomplete="off" onkeydown="if(event.key==='Enter')sendWorldChat()">
        <button class="btn sm pri" onclick="sendWorldChat()">Send</button>
      </div>
      <div id="wc-emoji-container" style="display:none;"></div>
    </div>`;
  document.body.appendChild(widget);
  const toggle = widget.querySelector('#world-chat-toggle');
  if(toggle){
    toggle.setAttribute('role','button');
    toggle.setAttribute('tabindex','0');
    toggle.addEventListener('click', e=>{ e.preventDefault(); e.stopPropagation(); toggleWorldChat(); });
    toggle.addEventListener('keydown', e=>{ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); toggleWorldChat(); } });
  }
  scheduleFateCornerDock();

  // Online rebuild: realtime messages are supplied by 17-online-social.js.
  // Do not simulate local-only world chat messages in online mode.
}

function toggleWorldChat() {
  if(window.FatePrivacyPolicy?.worldChatDisabled?.()) return;
  _worldChatOpen = !_worldChatOpen;
  if(_worldChatOpen && _inGameChatOpen && typeof toggleInGameChat === 'function') toggleInGameChat();
  const widget = document.getElementById('world-chat-widget');
  const panel = document.getElementById('world-chat-panel');
  if(widget) widget.classList.toggle('is-open', _worldChatOpen);
  if(panel){
    panel.style.display = _worldChatOpen ? 'flex' : 'none';
    panel.setAttribute('aria-hidden', _worldChatOpen ? 'false' : 'true');
  }
  if(_worldChatOpen) {
    _worldChatUnread = 0;
    updateWorldChatBadge();
    renderWorldChatMessages({forceBottom:true});
    const inp = document.getElementById('wc-input');
    if(inp) inp.focus();
  }
}

function toggleWorldChatEmoji() {
  const container = document.getElementById('wc-emoji-container');
  if(!container) return;
  if(container.style.display === 'none') {
    container.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(renderEmojiPicker(emoji => {
      const inp = document.getElementById('wc-input');
      if(inp) inp.value += emoji;
      container.style.display = 'none';
      inp.focus();
    }));
  } else {
    container.style.display = 'none';
  }
}

function renderWorldChatMessages(options = {}) {
  if(window.FatePrivacyPolicy?.worldChatDisabled?.()) return;
  const el = document.getElementById('world-chat-messages');
  const forceBottom = !!options.forceBottom || !!window.FATE_WORLD_CHAT_FORCE_BOTTOM_ON_NEXT_RENDER;
  if(el) {
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    const wasNearBottom = distanceFromBottom <= 48;
    const previousScrollTop = el.scrollTop;
    el.innerHTML = getWorldChatMessagesHtml();
    if(forceBottom || wasNearBottom) {
      el.scrollTop = el.scrollHeight;
    } else {
      el.scrollTop = Math.min(previousScrollTop, Math.max(0, el.scrollHeight - el.clientHeight));
    }
  }
  window.FATE_WORLD_CHAT_FORCE_BOTTOM_ON_NEXT_RENDER = false;
  renderInGameWorldMessages({forceBottom});
  // Also update the side panel embedded chat if active
  if(typeof renderSidePanelChat === 'function') renderSidePanelChat();
}

function getWorldChatMessagesHtml() {
  const source = Array.isArray(window.FATE_ONLINE_WORLD_CHAT) ? window.FATE_ONLINE_WORLD_CHAT : SOCIAL.worldChat;
  const msgs = source.slice(-50); // last 50 messages
  return msgs.map(m => {
    const myUid = window.FATE_ONLINE?.user?.uid || '';
    const isMe = (m.uid && m.uid === myUid) || m.from === USER_PROFILE.username;
    const time = new Date(m.timestamp || Date.now()).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'});
    const inspectTarget = m.uid || m.from || '';
    return `<div class="wc-msg ${isMe ? 'wc-msg-me' : ''}">
      <span class="wc-msg-name" style="color:${isMe?'var(--gold)':'var(--p1)'};" onclick='event.stopPropagation();${m.uid ? `window.inspectOnlineProfile && window.inspectOnlineProfile(${jsString(m.uid)})` : `inspectProfile(${jsString(m.from)})`}'>${escapeHtml(m.from)}</span>
      <span class="wc-msg-text">${escapeHtml(m.text)}</span>
      <span class="wc-msg-time">${time}</span>
    </div>`;
  }).join('');
}

function sendWorldChat() {
  if(window.FatePrivacyPolicy?.worldChatDisabled?.()) return;
  const commandInput = document.getElementById('sp-wc-input')?.value.trim()
    ? document.getElementById('sp-wc-input') : document.getElementById('wc-input');
  if(commandInput && window.handleFateChatCommand?.(commandInput.value)){commandInput.value='';return;}
  // Check side panel input first � copy its value to the main input
  const spInput = document.getElementById('sp-wc-input');
  const mainInput = document.getElementById('wc-input');
  if(spInput && spInput.value.trim()){
    if(mainInput) mainInput.value = spInput.value;
    spInput.value = '';
  }
  if(window.FATE_ONLINE_SEND_WORLD_CHAT){
    const commandText = mainInput ? mainInput.value.trim() : '';
    if(commandText && typeof handleFateChatCommand === 'function' && handleFateChatCommand(commandText)){
      if(mainInput) mainInput.value = '';
      return;
    }
    var result = window.FATE_ONLINE_SEND_WORLD_CHAT();
    // Sync side panel chat after sending
    if(typeof renderSidePanelChat === 'function') setTimeout(renderSidePanelChat, 150);
    return result;
  }
  const inp = document.getElementById('wc-input');
  if(!inp) return;
  const text = inp.value.trim();
  if(!text) return;
  if(typeof handleFateChatCommand === 'function' && handleFateChatCommand(text)){
    inp.value = '';
    return;
  }
  // /run command: simulate AI vs AI matches
  if(text.toLowerCase() === '/run') {
    inp.value = '';
    runAISimulations();
    return;
  }
  SOCIAL.worldChat.push({
    from: USER_PROFILE.username,
    text,
    timestamp: Date.now()
  });
  saveSocial();
  inp.value = '';
  renderWorldChatMessages({forceBottom:true});
  playSfx('uiClick');
}

function runAISimulations() {
  let simCount = 0;
  const aiList = typeof getRandomMatchAIOpponents === 'function' ? getRandomMatchAIOpponents() : AI_OPPONENTS;
  if(aiList.length < 2){ toast('Need at least 2 AI opponents'); return; }
  const shuffled = aiList.slice();
  for(let i=shuffled.length-1; i>0; i--){
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const NUM_SIMS = Math.floor(shuffled.length / 2);
  toast('Running '+NUM_SIMS+' AI simulations...');
  for(let s=0; s<NUM_SIMS; s++){
    const a1 = shuffled[s * 2], a2 = shuffled[s * 2 + 1];
    if(!a1 || !a2) continue;
    const expected = 1 / (1 + Math.pow(10, (a2.elo - a1.elo) / 400));
    const a1Wins = Math.random() < expected;
    const winner = a1Wins ? a1.name : a2.name;
    const K = 24;
    const a1Change = typeof applyMinimumEloDelta === 'function' ? applyMinimumEloDelta(K * ((a1Wins?1:0) - expected), a1Wins) : Math.round(K * ((a1Wins?1:0) - expected));
    const a2Change = typeof applyMinimumEloDelta === 'function' ? applyMinimumEloDelta(K * ((a1Wins?0:1) - (1 - expected)), !a1Wins) : -a1Change;
    // Actually update AI ELO
    const a1NewElo = Math.max(100, a1.elo + a1Change);
    const a2NewElo = Math.max(100, a2.elo + a2Change);
    if(typeof logMatch === 'function') {
      logMatch(a1.name, a2.name, winner, a1Change, a2Change, a1NewElo, a2NewElo, true);
    }
    a1.elo = a1NewElo;
    a2.elo = a2NewElo;
    if(typeof syncAIEloEverywhere === 'function'){
      syncAIEloEverywhere(a1.name, a1NewElo, a1Wins);
      syncAIEloEverywhere(a2.name, a2NewElo, !a1Wins);
    }
    simCount++;
  }
  syncAIOpponentLeaderboardEntries();
  SOCIAL.worldChat.push({
    from: 'SYSTEM',
    text: 'Simulated '+simCount+' AI matches. ELO and records updated!',
    timestamp: Date.now()
  });
  saveSocial();
  renderWorldChatMessages();
  playSfx('effect');
}
window.runAISimulations = runAISimulations;

function simulateWorldChatMessage() {
  if(window.FATE_ONLINE_CHAT_MODE) return;
  const senders = SIMULATED_ONLINE_PLAYERS.filter(p => p.status === 'online');
  if(senders.length === 0) return;
  const sender = senders[Math.floor(Math.random() * senders.length)];
  const messages = [
    'Anyone up for a game?', 'GG!', 'Just hit Captain-Officer rank! ??', 'Shield Wall is so strong',
    'Need tips for Eventide decks', 'Looking for a challenge ??', 'Hello everyone ??',
    'That was a close match!', 'Love the new cards', 'Trading cards anyone?',
    'Just opened a Star card! ??', 'Best Coordinator?', 'Third Great War decks are fire ??',
    'Any new players need help?', 'Party up?', 'Let\'s gooo ??', '??', 'Wow', 'Nice!',
  ];
  SOCIAL.worldChat.push({
    from: sender.username,
    text: messages[Math.floor(Math.random() * messages.length)],
    timestamp: Date.now()
  });
  // Trim to last 100
  if(SOCIAL.worldChat.length > 100) SOCIAL.worldChat = SOCIAL.worldChat.slice(-100);
  saveSocial();

  if(_worldChatOpen) {
    renderWorldChatMessages();
  } else {
    _worldChatUnread++;
    updateWorldChatBadge();
  }
}

function updateWorldChatBadge() {
  const badge = document.getElementById('world-chat-badge');
  if(badge && _worldChatUnread > 0) {
    badge.style.display = 'inline-flex';
    badge.textContent = _worldChatUnread > 99 ? '99+' : _worldChatUnread;
  } else if(badge) {
    badge.style.display = 'none';
  }
  if(document.body.classList.contains('in-game') && typeof updateInGameChatBadge === 'function') updateInGameChatBadge();
}

// --- EXPOSE GLOBALS ---
window.showSocial = showSocial;
window.switchSocialTab = switchSocialTab;
window.inspectProfile = inspectProfile;
window.openDirectMessage = openDirectMessage;
window.sendDirectMessage = sendDirectMessage;
window.renderWorldChatMessages = renderWorldChatMessages;
window.addFriend = addFriend;
window.removeFriend = removeFriend;
window.createParty = createParty;
window.inviteToParty = inviteToParty;
window.leaveParty = leaveParty;
window.showPartyPanel = showPartyPanel;
window.toggleWorldChat = toggleWorldChat;
window.sendWorldChat = sendWorldChat;
window.socialAddFriendFromInput = socialAddFriendFromInput;
window.toggleWorldChatEmoji = toggleWorldChatEmoji;
window.installFateCornerDock = installFateCornerDock;
window.scheduleFateCornerDock = scheduleFateCornerDock;
window.renderSocialPage = renderSocialPage;

// --- IN-GAME CHAT (popup during matches) ---
let _inGameChatOpen = false;
let _inGameChatTab = 'lobby';
let _inGameMessages = [];
let _inGameChatUnread = 0;
let _inGameKnownMessageIds = new Set();

function initInGameChat() {
  _inGameMessages = [];
  _inGameChatUnread = 0;
  _inGameKnownMessageIds = new Set();
  _inGameChatTab = 'lobby';
  // Remove existing widget if any
  const existing = document.getElementById('ingame-chat-widget');
  if(existing) existing.remove();

  // Keep world chat available during games; the shared chat dock places it beside match chat.
  if(typeof initWorldChat === 'function') initWorldChat();
  if(typeof scheduleFateCornerDock === 'function') scheduleFateCornerDock();

  const widget = document.createElement('div');
  widget.id = 'ingame-chat-widget';
  widget.className = 'ingame-chat-widget';

  // Build lobby with player info + match chat
  const onlineProfiles = G.playerProfiles || {};
  const p1Profile = onlineProfiles[0] || {};
  const p2Profile = onlineProfiles[1] || {};
  const p1Name = p1Profile.name || G.players[0].name || 'Player 1';
  const p2Name = p2Profile.name || G.players[1].name || 'Player 2';
  const p1Elo = p1Profile.elo || USER_PROFILE.elo || 1000;
  const p2Elo = p2Profile.elo || G._aiOpponentElo || (G._selectedAI ? G._selectedAI.elo : 1000);
  const onlineProfileImg = p => {
    const src = p?.isAI && typeof getAIProfileImg === 'function'
      ? getAIProfileImg(p, 'square')
      : window.FateOnline?.profilePhoto
      ? window.FateOnline.profilePhoto(p || {})
      : (p?.img || p?.photoURL || p?.profileImg || null);
    return src && src !== 'blank.png' && src !== '[object Object]' ? src : null;
  };
  const onlineProfileCrop = p => (
    p?.crop ||
    (window.FateOnline?.profilePhotoCropStyle ? window.FateOnline.profilePhotoCropStyle(p || {}, 'center 22%') : 'width:100%;height:100%;object-fit:cover;object-position:center 22%;')
  );
  const p1Img = onlineProfileImg(p1Profile) || (typeof getProfileImgSrc === 'function' ? getProfileImgSrc() : null);
  const p2Img = onlineProfileImg(p2Profile) || (G._selectedAI && typeof getAIProfileImg === 'function' ? getAIProfileImg(G._selectedAI, 'circle') : (G._selectedAI && G._selectedAI.img ? G._selectedAI.img : null));
  const p1Crop = onlineProfileCrop(p1Profile);
  const p2Crop = onlineProfileCrop(p2Profile);

  widget.innerHTML = `
    <div class="ingame-chat-toggle">
      <span class="ingame-chat-icon" aria-hidden="true">??</span>
      <span class="ingame-chat-label">Chat</span>
      <span class="ingame-chat-badge" id="ingame-chat-badge" style="display:none;">0</span>
    </div>
    <div class="ingame-chat-panel" id="ingame-chat-panel" style="display:none;">
      <div class="ingame-chat-header">
        <span style="font-family:'Cinzel',serif;font-size:.76rem;color:var(--gold);letter-spacing:.06em;">MATCH CHAT</span>
        <button class="world-chat-close" onclick="toggleInGameChat()">&times;</button>
      </div>
      <div class="ingame-chat-switch" role="tablist" aria-label="Chat channel">
        <button id="ig-chat-tab-lobby" class="active" type="button" onclick="switchInGameChatTab('lobby')" role="tab" aria-selected="true">${G._isSpectator ? 'Spectator' : 'Lobby'}</button>
        <button id="ig-chat-tab-world" type="button" onclick="switchInGameChatTab('world')" role="tab" aria-selected="false">World</button>
      </div>
      <div class="ingame-chat-view active" id="ingame-chat-view-lobby" data-chat-view="lobby">
        <div class="ingame-chat-matchup">
          <div class="ingame-chat-player-card">
            <div class="ingame-chat-pic p1">
              ${p1Img ? '<img src="'+p1Img+'" width="96" height="96" decoding="async" loading="eager" fetchpriority="high" style="'+p1Crop+'" onerror="this.onerror=null;this.src=\'blank.png\';">' : '<span style="font-size:.8rem;color:var(--dim);">P1</span>'}
            </div>
            <div class="ingame-chat-name p1">${escapeHtml(p1Name)}</div>
          </div>
          <div class="ingame-chat-versus">VS</div>
          <div class="ingame-chat-player-card">
            <div class="ingame-chat-pic p2">
              ${p2Img ? '<img src="'+p2Img+'" width="96" height="96" decoding="async" loading="eager" fetchpriority="high" style="'+p2Crop+'" onerror="this.onerror=null;this.src=\'blank.png\';">' : '<span style="font-size:.8rem;color:var(--dim);">P2</span>'}
            </div>
            <div class="ingame-chat-name p2">${escapeHtml(p2Name)}</div>
          </div>
        </div>
        <div class="ingame-chat-messages" id="ingame-chat-messages"></div>
        <div class="world-chat-input-row ingame-chat-input-row">
          <button class="social-emoji-toggle ingame-emoji-toggle" onclick="toggleInGameEmoji()" title="Emoji"><svg class="emoji-face-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle class="emoji-face-ring" cx="12" cy="12" r="9"></circle><circle class="emoji-face-eye" cx="8.8" cy="10" r="1.35"></circle><circle class="emoji-face-eye" cx="15.2" cy="10" r="1.35"></circle><path class="emoji-face-mouth" d="M8.5 14.1c1.9 1.9 5.1 1.9 7 0"></path></svg></button>
          <input type="text" class="social-chat-input" id="igc-input" placeholder="${G._isSpectator ? 'Chat as spectator...' : 'Chat...'}" maxlength="150" autocomplete="off" onkeydown="if(event.key==='Enter')sendInGameChat()">
          <button class="btn sm pri ingame-chat-send" onclick="sendInGameChat()" aria-label="Send message" title="Send message">SEND</button>
        </div>
        <div id="igc-emoji-container" style="display:none;"></div>
      </div>
      <div class="ingame-chat-view" id="ingame-chat-view-world" data-chat-view="world">
        <div class="ingame-world-chat-messages world-chat-messages" id="ingame-world-chat-messages"></div>
        <div class="world-chat-input-row ingame-world-chat-input-row">
          <input type="text" class="social-chat-input" id="igwc-input" placeholder="World chat..." maxlength="200" autocomplete="off" onkeydown="if(event.key==='Enter')sendInGameWorldChat()">
          <button class="btn sm pri ingame-chat-send" onclick="sendInGameWorldChat()" aria-label="Send message" title="Send message">SEND</button>
        </div>
      </div>
    </div>`;
  document.body.appendChild(widget);
  const toggle = widget.querySelector('.ingame-chat-toggle');
  if(toggle){
    toggle.setAttribute('role','button');
    toggle.setAttribute('tabindex','0');
    toggle.addEventListener('click', e=>{ e.preventDefault(); e.stopPropagation(); toggleInGameChat(); });
    toggle.addEventListener('keydown', e=>{ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); toggleInGameChat(); } });
  }
  if(typeof scheduleFateCornerDock === 'function') scheduleFateCornerDock();
}

function switchInGameChatTab(tab) {
  if(tab === 'world' && window.FatePrivacyPolicy?.worldChatDisabled?.()) tab = 'lobby';
  _inGameChatTab = tab === 'world' ? 'world' : 'lobby';
  const lobbyView = document.getElementById('ingame-chat-view-lobby');
  const worldView = document.getElementById('ingame-chat-view-world');
  const lobbyTab = document.getElementById('ig-chat-tab-lobby');
  const worldTab = document.getElementById('ig-chat-tab-world');
  const worldActive = _inGameChatTab === 'world';
  if(lobbyView) lobbyView.classList.toggle('active', !worldActive);
  if(worldView) worldView.classList.toggle('active', worldActive);
  if(lobbyTab) {
    lobbyTab.classList.toggle('active', !worldActive);
    lobbyTab.setAttribute('aria-selected', worldActive ? 'false' : 'true');
  }
  if(worldTab) {
    worldTab.classList.toggle('active', worldActive);
    worldTab.setAttribute('aria-selected', worldActive ? 'true' : 'false');
  }
  if(worldActive) {
    _worldChatUnread = 0;
    updateWorldChatBadge();
    renderInGameWorldMessages({forceBottom:true});
    const inp = document.getElementById('igwc-input');
    if(inp) inp.focus();
  } else {
    renderInGameMessages();
    const inp = document.getElementById('igc-input');
    if(inp) inp.focus();
  }
}

function renderInGameWorldMessages(options = {}) {
  const el = document.getElementById('ingame-world-chat-messages');
  if(!el) return;
  const forceBottom = !!options.forceBottom;
  const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
  const wasNearBottom = distanceFromBottom <= 48;
  const previousScrollTop = el.scrollTop;
  el.innerHTML = typeof getWorldChatMessagesHtml === 'function' ? getWorldChatMessagesHtml() : '';
  if(forceBottom || wasNearBottom) el.scrollTop = el.scrollHeight;
  else el.scrollTop = Math.min(previousScrollTop, Math.max(0, el.scrollHeight - el.clientHeight));
}

function sendInGameWorldChat() {
  if(window.FatePrivacyPolicy?.worldChatDisabled?.()) return;
  const mirrorInput = document.getElementById('igwc-input');
  const mainInput = document.getElementById('wc-input');
  if(!mirrorInput) return;
  const text = mirrorInput.value.trim();
  if(!text) return;
  if(mainInput) mainInput.value = text;
  mirrorInput.value = '';
  sendWorldChat();
  renderInGameWorldMessages({forceBottom:true});
}

window.addEventListener('fate-language-change', function(){
  if(window.FatePrivacyPolicy?.worldChatDisabled?.()){
    _worldChatOpen = false;
    const widget = document.getElementById('world-chat-widget');
    if(widget){ widget.hidden = true; widget.style.display = 'none'; }
    switchInGameChatTab('lobby');
  }else{
    initWorldChat();
  }
  scheduleFateCornerDock();
});

function toggleInGameChat() {
  _inGameChatOpen = !_inGameChatOpen;
  if(_inGameChatOpen && _worldChatOpen && typeof toggleWorldChat === 'function') toggleWorldChat();
  const widget = document.getElementById('ingame-chat-widget');
  const panel = document.getElementById('ingame-chat-panel');
  if(widget) widget.classList.toggle('is-open', _inGameChatOpen);
  if(panel){
    panel.style.display = _inGameChatOpen ? 'flex' : 'none';
    panel.setAttribute('aria-hidden', _inGameChatOpen ? 'false' : 'true');
  }
  if(_inGameChatOpen) {
    _inGameChatUnread = 0;
    updateInGameChatBadge();
    switchInGameChatTab(_inGameChatTab);
    const inp = document.getElementById(_inGameChatTab === 'world' ? 'igwc-input' : 'igc-input');
    if(inp) inp.focus();
  }
}

function toggleInGameEmoji() {
  const container = document.getElementById('igc-emoji-container');
  if(!container) return;
  if(container.style.display === 'none') {
    container.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(renderEmojiPicker(emoji => {
      const inp = document.getElementById('igc-input');
      if(inp) inp.value += emoji;
      container.style.display = 'none';
      inp.focus();
    }));
  } else {
    container.style.display = 'none';
  }
}

function renderInGameMessages() {
  const el = document.getElementById('ingame-chat-messages');
  if(!el) return;
  // Count spectator messages for the "X spectators" label
  const spectatorUids = new Set();
  _inGameMessages.forEach(m=>{ if(m.isSpectator || m.player === -1) spectatorUids.add(m.uid); });
  const specCount = spectatorUids.size;
  el.innerHTML = _inGameMessages.map(m => {
    if(m.isSpectator || m.player === -1){
      // Spectator messages: show as "X spectator(s)" with dim styling, no real name
      const specLabel = specCount === 1 ? '1 spectator' : specCount + ' spectators';
      return `<div class="wc-msg wc-msg-spectator">
        <span class="wc-msg-name" style="color:var(--dim);font-style:italic;">&#128065; ${escapeHtml(specLabel)}</span>
        <span class="wc-msg-text" style="color:rgba(255,255,255,.55);">${escapeHtml(m.text)}</span>
      </div>`;
    }
    const isP1 = m.player === 0;
    return `<div class="wc-msg">
      <span class="wc-msg-name" style="color:${isP1?'var(--p1)':'var(--p2)'};">${escapeHtml(m.from)}</span>
      <span class="wc-msg-text">${escapeHtml(m.text)}</span>
    </div>`;
  }).join('');
  el.scrollTop = el.scrollHeight;
}

function updateInGameChatBadge() {
  const badge = document.getElementById('ingame-chat-badge');
  if(!badge) return;
  const totalUnread = _inGameChatUnread + _worldChatUnread;
  if(totalUnread > 0) {
    badge.style.display = 'inline-flex';
    badge.textContent = totalUnread > 9 ? '9+' : String(totalUnread);
    badge.classList.add('has-new');
  } else {
    badge.style.display = 'none';
    badge.textContent = '0';
    badge.classList.remove('has-new');
  }
}

function showInGameChatNotice(message) {
  const widget = document.getElementById('ingame-chat-widget');
  if(!widget || !message) return;
  const old = document.getElementById('ingame-chat-notice');
  if(old) old.remove();
  const notice = document.createElement('div');
  notice.id = 'ingame-chat-notice';
  notice.className = 'ingame-chat-notice';
  notice.innerHTML = '<div class="igcn-from">'+escapeHtml(message.from || 'Opponent')+'</div><div class="igcn-text">'+escapeHtml(message.text || '')+'</div>';
  widget.appendChild(notice);
  setTimeout(()=>notice.classList.add('out'), 2100);
  setTimeout(()=>{ if(notice.parentNode) notice.remove(); }, 2550);
}

function fateSetOnlineInGameMessages(messages) {
  const list = Array.isArray(messages) ? messages : [];
  const localUid = window.FATE_ONLINE?.user?.uid || '';
  let newestRemote = null;
  list.forEach(msg => {
    if(msg && msg.id && !_inGameKnownMessageIds.has(msg.id)){
      _inGameKnownMessageIds.add(msg.id);
      if(msg.uid && msg.uid !== localUid) newestRemote = msg;
    }
  });
  _inGameMessages = list;
  if(_inGameChatOpen){
    renderInGameMessages();
  }else if(newestRemote){
    _inGameChatUnread += 1;
    updateInGameChatBadge();
    if(typeof playSfx === 'function') playSfx('menuOpen');
  }
}

function sendInGameChat() {
  const inp = document.getElementById('igc-input');
  if(!inp) return;
  const text = inp.value.trim();
  if(!text) return;
  if(window.handleFateChatCommand?.(text)){ inp.value=''; return; }
  if(G._onlineRoomCode && typeof window.fateSendRoomChat === 'function') {
    window.fateSendRoomChat(G._onlineRoomCode, text);
    inp.value = '';
    if(typeof playSfx === 'function') playSfx('uiClick');
    return;
  }
  _inGameMessages.push({
    from: G.players[G.currentPlayer]?.name || 'Player',
    player: G.currentPlayer,
    text,
    timestamp: Date.now()
  });
  inp.value = '';
  renderInGameMessages();
  playSfx('uiClick');

  // AI auto-reply if playing vs AI
  if(G.aiEnabled) {
    setTimeout(() => {
      const aiReplies = ['GG','Nice move!','Hmm...','??','Interesting...','??','Good luck!','??','Well played'];
      _inGameMessages.push({
        from: G.players[G.aiPlayer]?.name || 'AI',
        player: G.aiPlayer,
        text: aiReplies[Math.floor(Math.random()*aiReplies.length)],
        timestamp: Date.now()
      });
      if(_inGameChatOpen) {
        renderInGameMessages();
      } else {
        _inGameChatUnread += 1;
        updateInGameChatBadge();
      }
    }, 1500 + Math.random()*3000);
  }
}

function removeInGameChat() {
  const el = document.getElementById('ingame-chat-widget');
  if(el) el.remove();
  if(typeof scheduleFateCornerDock === 'function') scheduleFateCornerDock();
  _inGameChatOpen = false;
  _inGameMessages = [];
  _inGameChatUnread = 0;
  _inGameKnownMessageIds = new Set();
}

window.toggleInGameChat = toggleInGameChat;
window.switchInGameChatTab = switchInGameChatTab;
window.sendInGameWorldChat = sendInGameWorldChat;
window.sendInGameChat = sendInGameChat;
window.fateSetOnlineInGameMessages = fateSetOnlineInGameMessages;
window.toggleInGameEmoji = toggleInGameEmoji;
window.initInGameChat = initInGameChat;
window.removeInGameChat = removeInGameChat;

// --- NOTIFICATION POPUP SYSTEM (top-left) ---
let _notifQueue = [];
let _notifShowing = false;

function showNotifPopup(opts) {
  // opts: {username, profileImg, text, duration, size, sfx}
  _notifQueue.push(opts);
  if(!_notifShowing) processNotifQueue();
}

function processNotifQueue() {
  if(_notifQueue.length === 0) { _notifShowing = false; return; }
  _notifShowing = true;
  const opts = _notifQueue.shift();
  const dur = opts.duration || 5000;
  const isLarge = opts.size === 'large';
  if(opts.sfx) playSfx(opts.sfx);

  const el = document.createElement('div');
  el.className = 'notif-popup' + (isLarge ? ' notif-large' : '');
  el.innerHTML = `
    <div class="notif-pic">
      ${opts.profileImg ? `<img src="${opts.profileImg}" style="width:100%;height:100%;object-fit:cover;">` : `<span>${(opts.username||'?').charAt(0).toUpperCase()}</span>`}
    </div>
    <div class="notif-body">
      <div class="notif-user">${escapeHtml(opts.username||'')}</div>
      <div class="notif-text">${escapeHtml(opts.text||'')}</div>
      ${opts.actions ? `<div class="notif-actions">${opts.actions}</div>` : ''}
    </div>`;
  document.body.appendChild(el);

  // Animate in
  requestAnimationFrame(() => el.classList.add('notif-show'));

  setTimeout(() => {
    el.classList.remove('notif-show');
    el.classList.add('notif-hide');
    setTimeout(() => {
      el.remove();
      processNotifQueue();
    }, 400);
  }, dur);
}

// Simulate incoming friend requests periodically
let _fateSimFriendReqInterval = null;
let _fateSimPartyInviteInterval = null;
window._fateStopOfflineSimulations = function(){
  if(_fateSimFriendReqInterval){ clearInterval(_fateSimFriendReqInterval); _fateSimFriendReqInterval = null; }
  if(_fateSimPartyInviteInterval){ clearInterval(_fateSimPartyInviteInterval); _fateSimPartyInviteInterval = null; }
};
function fateOnlineLayerLoaded(){
  const online = window.FateOnline;
  return !!(online && (online.rtdb || online.auth || typeof online.rtdbDisabledMode === 'function' || typeof online.rtdbAvailable === 'function'));
}
function simulateIncomingFriendRequests() {
  SOCIAL.pendingIncoming = [];
  saveSocial();
  updatePendingBadge();
  return;
  if(_fateSimFriendReqInterval) return;
  // Skip entirely if the online layer is loaded � these simulations are pure
  // overhead for online users and were leaking forever even though the inner
  // body early-returns when signed in.
  if(fateOnlineLayerLoaded()) return;
  _fateSimFriendReqInterval = setInterval(() => {
    if(fateOnlineLayerLoaded() || window.FATE_ONLINE?.user){
      // User came online after sim started � shut it down for good
      window._fateStopOfflineSimulations();
      return;
    }
    if(document.hidden || document.getElementById('s-game')?.classList.contains('active')) return;
    if(Math.random() > 0.15) return; // 15% chance each cycle
    const senders = SIMULATED_ONLINE_PLAYERS.filter(p =>
      p.status === 'online' &&
      !SOCIAL.friends.some(f=>f.username===p.username) &&
      !(SOCIAL.pendingIncoming||[]).some(r=>r.username===p.username)
    );
    if(senders.length === 0) return;
    const sender = senders[Math.floor(Math.random() * senders.length)];
    if(!SOCIAL.pendingIncoming) SOCIAL.pendingIncoming = [];
    SOCIAL.pendingIncoming.push({
      username: sender.username,
      profileImg: sender.profileImg || null,
      elo: sender.elo || 600,
      sentAt: Date.now()
    });
    saveSocial();
    updatePendingBadge();
    showNotifPopup({
      username: sender.username,
      profileImg: sender.profileImg,
      text: 'sent you a friend request',
      duration: 5000,
      sfx: 'uiClick'
    });
  }, 20000);
}

// Simulate incoming party invites
function simulatePartyInvites() {
  if(_fateSimPartyInviteInterval) return;
  if(fateOnlineLayerLoaded()) return;
  _fateSimPartyInviteInterval = setInterval(() => {
    if(fateOnlineLayerLoaded() || window.FATE_ONLINE?.user){
      window._fateStopOfflineSimulations();
      return;
    }
    if(document.hidden || document.getElementById('s-game')?.classList.contains('active')) return;
    if(Math.random() > 0.05) return; // 5% chance
    if(SOCIAL.party) return; // Already in a party
    const inviters = SOCIAL.friends.filter(f => f.status === 'online');
    if(inviters.length === 0) return;
    const inviter = inviters[Math.floor(Math.random() * inviters.length)];
    showNotifPopup({
      username: inviter.username,
      profileImg: inviter.profileImg,
      text: 'invited you to a party!',
      duration: 10000,
      size: 'large',
      sfx: 'starPlace',
      actions: `<button class="btn sm pri" onclick='acceptPartyInviteFromNotif(${jsString(inviter.username)});this.closest(".notif-popup").remove();'>Join</button>
                <button class="btn sm" onclick="this.closest('.notif-popup').remove();">Decline</button>`
    });
  }, 30000);
}

window.acceptPartyInviteFromNotif = function(username) {
  if(!SOCIAL.party) {
    createParty();
  }
  inviteToParty(username);
  toast(`Joined party with ${username}!`);
};

function updatePendingBadge() {
  const badge = document.getElementById('pending-friends-badge');
  const onlineCount = Number(window.FATE_ONLINE_PENDING_FRIEND_REQUEST_COUNT || 0) || 0;
  const localCount = (SOCIAL.pendingIncoming||[]).length;
  const count = window.FATE_ONLINE?.user ? onlineCount : localCount;
  if(badge) {
    badge.textContent = count > 99 ? '99+' : String(count);
    badge.style.display = count > 0 ? '' : 'none';
    const btn = badge.closest('button');
    if(btn) {
      btn.classList.toggle('pending-has-requests', count > 0);
      btn.setAttribute('aria-label', count > 0 ? `Pending friend requests: ${count}` : 'Pending friend requests');
    }
  }
}

function showPendingFriends() {
  if(window.FATE_ONLINE?.user && typeof window.showOnlineFriendRequests === 'function') {
    window.showOnlineFriendRequests();
    updatePendingBadge();
    return;
  }
  function pendingPeople() {
    return (SOCIAL.pendingIncoming || []).map(request => {
      const player = SIMULATED_ONLINE_PLAYERS.find(p => p.username === request.username);
      const photo = request.profileImg || player?.profileImg;
      return {
        key:request.username, name:request.username, code:request.baseCode || player?.baseCode,
        elo:Number(request.elo || player?.elo) || 600, presence:player?.status || request.status || 'offline',
        photo:window.resolveProfileImgSrc?.(photo, 'circle') || photo
      };
    });
  }
  FateSocialPage.openRequests(pendingPeople, {accept:acceptFriendRequest, decline:declineFriendRequest});
}
window.showPendingFriends = showPendingFriends;
window.updatePendingBadge = updatePendingBadge;

// Start simulations on load
if(typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    simulateIncomingFriendRequests();
    simulatePartyInvites();
    setTimeout(updatePendingBadge, 500);
  });
}

// --- MATCH HISTORY ---
function getMatchHistory() {
  try { return JSON.parse(localStorage.getItem('fate_match_history') || '[]'); } catch(e){ return []; }
}
function saveMatchHistory(history) {
  try { localStorage.setItem('fate_match_history', JSON.stringify(history.slice(-75))); } catch(e){}
  if(window.FateCloudSave) window.FateCloudSave.saveMatchHistory();
}
function logMatch(p1, p2, winnerName, p1EloChange, p2EloChange, p1NewElo, p2NewElo, isSimulated) {
  const history = getMatchHistory();
  // Look up profile images
  const p1Lb = LEADERBOARD.find(e=>e.username===p1);
  const p2Lb = LEADERBOARD.find(e=>e.username===p2);
  const aiList = typeof getRandomMatchAIOpponents === 'function' ? getRandomMatchAIOpponents() : AI_OPPONENTS;
  const p1Ai = aiList.find(a=>a.name===p1);
  const p2Ai = aiList.find(a=>a.name===p2);
  const currentName = String(USER_PROFILE?.username || '');
  const activeImg = typeof getProfileImgSrc === 'function' ? getProfileImgSrc('square') : USER_PROFILE?.profileImg;
  const onlineProfiles = Object.values(window.FATE_ONLINE_LEADERBOARD || {});
  const imageFor = (name, lb, ai) => {
    if(currentName && String(name) === currentName) return activeImg || lb?.profileImg || lb?.photoURL || null;
    const online = onlineProfiles.find(entry=>getLeaderboardDisplayName(entry) === name);
    if(ai && typeof getAIProfileImg === 'function') return getAIProfileImg(ai, 'square');
    return lb?.profileImg || lb?.photoURL || online?.photoURL || online?.profileImg || ai?.profileImg || ai?.img || null;
  };
  const p1Img = imageFor(p1, p1Lb, p1Ai);
  const p2Img = imageFor(p2, p2Lb, p2Ai);
  history.push({
    p1, p2, winner: winnerName,
    p1Change: p1EloChange, p2Change: p2EloChange,
    p1Elo: p1NewElo, p2Elo: p2NewElo,
    p1Img: typeof p1Img==='string'?p1Img:(p1Img?.dataUrl||p1Img?.cardImg||null),
    p2Img: typeof p2Img==='string'?p2Img:(p2Img?.dataUrl||p2Img?.cardImg||null),
    simulated: !!isSimulated,
    timestamp: Date.now()
  });
  saveMatchHistory(history);
}
window.logMatch = logMatch;

let _matchHistPage = 0;
function _fmtMatchTime(ts){
  if(!ts) return '';
  var d = new Date(ts);
  var mon = d.getMonth()+1, day = d.getDate();
  var h = d.getHours(), m = d.getMinutes();
  var ampm = h >= 12 ? 'pm' : 'am';
  h = h % 12 || 12;
  return mon+'/'+day+' '+h+':'+(m<10?'0':'')+m+ampm;
}
function showMatchHistory(page) {
  const modalAlreadyOpen = !!document.getElementById('modal')?.classList.contains('on');
  if(typeof page === 'number') _matchHistPage = page;
  const history = getMatchHistory().reverse();
  const PER_PAGE = 5;
  const totalPages = Math.max(1, Math.ceil(history.length / PER_PAGE));
  _matchHistPage = Math.max(0, Math.min(_matchHistPage, totalPages - 1));
  const pageItems = history.slice(_matchHistPage * PER_PAGE, (_matchHistPage + 1) * PER_PAGE);

  let html = '';
  if(history.length === 0) {
    html += '<div style="text-align:center;padding:2rem;color:var(--dim);">No matches recorded yet.</div>';
  } else {
    pageItems.forEach(function(m){
      var p1Won = m.winner === m.p1;
      var historyAiList = typeof getRandomMatchAIOpponents === 'function' ? getRandomMatchAIOpponents() : AI_OPPONENTS;
      var p1Ai = historyAiList.find(function(ai){ return ai.name === m.p1; });
      var p2Ai = historyAiList.find(function(ai){ return ai.name === m.p2; });
      // Historical simulation records contain retired/shortened AI names, so
      // exact catalog matching cannot be the condition for rejecting saved
      // card art. Every simulated participant is an AI and receives a stable
      // portrait derived from its name when no current catalog entry exists.
      if(m.simulated && !p1Ai) p1Ai = {name:m.p1, isAI:true};
      if(m.simulated && !p2Ai) p2Ai = {name:m.p2, isAI:true};
      var p1Img = p1Ai && typeof getAIProfileImg === 'function' ? getAIProfileImg(p1Ai, 'square') : (m.p1Img || (m.p1 === USER_PROFILE?.username && typeof getProfileImgSrc === 'function' ? getProfileImgSrc('square') : null));
      var p2Img = p2Ai && typeof getAIProfileImg === 'function' ? getAIProfileImg(p2Ai, 'square') : (m.p2Img || (m.p2 === USER_PROFILE?.username && typeof getProfileImgSrc === 'function' ? getProfileImgSrc('square') : null));
      var timeStr = _fmtMatchTime(m.timestamp);
      function player(name,img,elo,change,won){
        const safe=escapeHtml(String(name||'?'));
        const delta=Number(change)||0;
        return `<div class="rn-player">
          ${img?`<img src="${escapeHtml(img)}" alt="">`:`<span>${escapeHtml(String(name||'?').charAt(0))}</span>`}
          <div><b title="${safe}">${safe}</b><small>${Number(elo)||0} &nbsp; <em class="${won?'rn-win':'rn-loss'}">${delta>0?'▲ +':delta<0?'▼ ':''}${delta}</em></small></div>
        </div>`;
      }
      html+=`<div class="rn-row rn-match">
        ${player(m.p1,p1Img,m.p1Elo,m.p1Change,p1Won)}
        <div>VS<small>${m.simulated?'SIM · ':''}${timeStr}</small></div>
        ${player(m.p2,p2Img,m.p2Elo,m.p2Change,!p1Won)}
      </div>`;
    });
    html+=`<div class="rn-pager">
      <button onclick="showMatchHistory(${_matchHistPage-1})" ${_matchHistPage<=0?'disabled':''}>Prev</button>
      <span>${_matchHistPage+1} / ${totalPages}</span>
      <button onclick="showMatchHistory(${_matchHistPage+1})" ${_matchHistPage>=totalPages-1?'disabled':''}>Next</button>
    </div>`;
  }
  showModal('Recent Matches',`<div class="rn rn-history"><button class="rn-x" aria-label="Close" onclick="closeModal()">×</button>${html}</div>`,[],{silentOpen:modalAlreadyOpen,skipDecorate:true});
}

window.showMatchHistory = showMatchHistory;


// --- DIVISION REWARDS (first-time achievement) ---
function checkDivisionReward(elo) {
  if(typeof window.isFateDevRewardBlocked === 'function' && window.isFateDevRewardBlocked())return;
  const rank = getRank(elo);
  if(!USER_PROFILE._achievedDivisions) USER_PROFILE._achievedDivisions = [];
  if(USER_PROFILE._achievedDivisions.includes(rank.name)) return;
  if(rank.name === 'Footman') return; // No reward for starting division
  USER_PROFILE._achievedDivisions.push(rank.name);
  USER_PROFILE.starlight = (USER_PROFILE.starlight || 0) + 500;
  USER_PROFILE.unopenedBooster2Packs = (USER_PROFILE.unopenedBooster2Packs || 0) + 1;
  saveProfile();
  toast(`New division: ${rank.name}! +500 Starlight + 1 Snow on the Carpathians Booster`, 4200);
  playSfx('starPlace');
}
window.checkDivisionReward = checkDivisionReward;


// ---------------------------------------------------------------
//  DAILY CHALLENGES
// ---------------------------------------------------------------
const DAILY_CHALLENGE_POOL = [
  { id:'win_any',       label:'First Victory',         desc:'Win any match.',                          target:1,  key:'wins',       reward:{starlight:25},  icon:'??' },
  { id:'win_3',         label:'Hat Trick',             desc:'Win 3 matches.',                          target:3,  key:'wins',       reward:{starlight:60}, icon:'??' },
  { id:'win_5',         label:'Warpath',               desc:'Win 5 matches.',                          target:5,  key:'wins',       reward:{starlight:100}, icon:'???' },
  { id:'place_10',      label:'Field Commander',       desc:'Place 10 cards in one match.',            target:10, key:'cardsPlaced',reward:{starlight:30},  icon:'??' },
  { id:'place_20',      label:'Full Deployment',       desc:'Place 20 cards total.',                   target:20, key:'cardsPlaced',reward:{starlight:45},  icon:'??' },
  { id:'consolidate_1', label:'Power Play',            desc:'Consolidate once.',                       target:1,  key:'consolidations',reward:{starlight:20},icon:'?' },
  { id:'consolidate_3', label:'Chain Reaction',        desc:'Consolidate 3 times.',                    target:3,  key:'consolidations',reward:{starlight:50},icon:'??' },
  { id:'zone_sweep',    label:'Domination',            desc:'Win all 3 zones in one match.',           target:3,  key:'zonesWon',   reward:{starlight:75}, icon:'??' },
  { id:'use_effect_1',  label:'Spark',                 desc:'Activate a card effect.',                 target:1,  key:'effects',    reward:{starlight:15},  icon:'?' },
  { id:'use_effect_5',  label:'Tactician',             desc:'Activate 5 effects.',                     target:5,  key:'effects',    reward:{starlight:40},  icon:'??' },
  { id:'use_effect_10', label:'Mastermind',            desc:'Activate 10 effects.',                    target:10, key:'effects',    reward:{starlight:70}, icon:'??' },
  { id:'play_match',    label:'Ready for Duty',        desc:'Complete a match.',                       target:1,  key:'matches',    reward:{starlight:15},  icon:'??' },
  { id:'play_3',        label:'Marathon',              desc:'Complete 3 matches.',                     target:3,  key:'matches',    reward:{starlight:35},  icon:'??' },
  { id:'play_5',        label:'Iron Will',             desc:'Complete 5 matches.',                     target:5,  key:'matches',    reward:{starlight:55}, icon:'??' },
  { id:'supporter_5',   label:'Supply Line',           desc:'Place 5 supporters.',                     target:5,  key:'supporters', reward:{starlight:25},  icon:'???' },
  { id:'supporter_10',  label:'Army Builder',          desc:'Place 10 supporters.',                    target:10, key:'supporters', reward:{starlight:45},  icon:'??' },
  { id:'char_3',        label:'Summon the Heroes',     desc:'Place 3 characters.',                     target:3,  key:'characters', reward:{starlight:35},  icon:'??' },
  { id:'char_5',        label:'Council of War',        desc:'Place 5 characters.',                     target:5,  key:'characters', reward:{starlight:55}, icon:'?' },
  { id:'star_place',    label:'Star Power',            desc:'Place a star-rarity card.',                target:1,  key:'starPlaced', reward:{starlight:40},  icon:'??' },
  { id:'square_place',  label:'Rare Find',             desc:'Place 2 square-rarity cards.',             target:2,  key:'squarePlaced',reward:{starlight:30}, icon:'??' },
  { id:'open_pack',     label:'Collector',             desc:'Open a booster pack.',                     target:1,  key:'packsOpened',reward:{starlight:20},  icon:'??' },
  { id:'open_3_packs',  label:'Unboxing Spree',        desc:'Open 3 booster packs.',                   target:3,  key:'packsOpened',reward:{starlight:50}, icon:'??' },
  { id:'zone_control_2',label:'Strategist',            desc:'Control 2 zones at once.',                 target:2,  key:'zonesControlled',reward:{starlight:30},icon:'???' },
  { id:'first_blood',   label:'First Blood',           desc:'Win the first zone scored.',               target:1,  key:'firstZone',  reward:{starlight:22},  icon:'??' },
  { id:'play_eventide', label:'Eventide Rising',       desc:'Place 3 Eventide cards.',                  target:3,  key:'affEventide',reward:{starlight:27},  icon:'??' },
  { id:'play_war',      label:'To Arms!',              desc:'Place 3 Third Great War cards.',            target:3,  key:'affWar',     reward:{starlight:27},  icon:'??' },
  { id:'play_expanded', label:'New Horizons',          desc:'Place 3 Expanded Worlds cards.',            target:3,  key:'affExpanded',reward:{starlight:27},  icon:'??' },
  { id:'play_reality',  label:'Face the Truth',        desc:'Place 3 Reality cards.',                    target:3,  key:'affReality', reward:{starlight:27},  icon:'???' },
  { id:'earn_xp',       label:'Growth Spurt',          desc:'Earn 50 XP.',                              target:50, key:'xpEarned',   reward:{starlight:30},  icon:'??' },
  { id:'earn_100xp',    label:'Level Grind',           desc:'Earn 100 XP.',                             target:100,key:'xpEarned',   reward:{starlight:55}, icon:'??' },
  { id:'earn_starlight',label:'Shining Bright',        desc:'Earn 100 Starlight total.',                 target:100,key:'starlightEarned',reward:{starlight:25},icon:'??' },
  { id:'deck_build',    label:'Architect',             desc:'Save a deck in the deck builder.',          target:1,  key:'decksSaved', reward:{starlight:20},  icon:'??' },
  { id:'close_zone',    label:'Nail Biter',            desc:'Win a zone by 2 or fewer fate.',            target:1,  key:'closeZone',  reward:{starlight:35},  icon:'??' },
  { id:'win_fast',      label:'Blitz',                 desc:'Win a match in 6 turns or fewer.',          target:1,  key:'fastWin',    reward:{starlight:60}, icon:'??' },
  { id:'play_variety',  label:'Diverse Arsenal',       desc:'Place cards from 3 different affiliations.', target:3, key:'affVariety', reward:{starlight:32},  icon:'??' },
  { id:'triad_advance', label:'Triangle Advance',      desc:'Place 5 triangle-rarity cards.',            target:5,  key:'trianglePlaced',reward:{starlight:36},icon:'?' },
  { id:'circle_line',   label:'Circle Line',           desc:'Place 6 circle-rarity cards.',              target:6,  key:'circlePlaced',reward:{starlight:30}, icon:'?' },
  { id:'hold_safe_row', label:'Hold the Line',          desc:'Place 5 cards in your safe rows.',          target:5,  key:'safePlaced', reward:{starlight:34},  icon:'?' },
  { id:'contest_mid',   label:'Contest the Center',     desc:'Place 3 cards in contested rows.',          target:3,  key:'contestedPlaced',reward:{starlight:34},icon:'?' },
  { id:'heavy_hitters', label:'Heavy Hitters',          desc:'Place 3 cards with 7 or more Fate.',        target:3,  key:'highFatePlaced',reward:{starlight:42},icon:'?' },
  { id:'cheap_orders',  label:'Efficient Orders',       desc:'Place 4 cards that cost 1 or less.',        target:4,  key:'lowCostPlaced',reward:{starlight:32},icon:'1' },
  { id:'effect_support',label:'Support Network',        desc:'Activate 2 supporter effects.',             target:2,  key:'supporterEffects',reward:{starlight:38},icon:'S' },
  { id:'zone_pair_win', label:'Two-Front Victory',      desc:'Win exactly 2 zones in a match.',           target:1,  key:'twoZoneWins',reward:{starlight:40}, icon:'2' },
  { id:'fate_total_25', label:'Fate Overflow',          desc:'Finish a match with 25 total Fate.',        target:25, key:'totalFateBest',reward:{starlight:45},icon:'25' },
];

const DAILY_CHALLENGE_ICON_LABELS = {
  win_any:'WIN', win_3:'3W', win_5:'5W',
  place_10:'10', place_20:'20',
  consolidate_1:'C1', consolidate_3:'C3',
  zone_sweep:'Z3', zone_control_2:'Z2', zone_pair_win:'Z2',
  use_effect_1:'FX', use_effect_5:'FX', use_effect_10:'FX', effect_support:'SUP',
  play_match:'GO', play_3:'3M', play_5:'5M',
  supporter_5:'S5', supporter_10:'S10',
  char_3:'CH', char_5:'WAR',
  star_place:'ST', square_place:'SQ', triad_advance:'TR', circle_line:'CI',
  open_pack:'PK', open_3_packs:'3P',
  first_blood:'FB', close_zone:'CZ', win_fast:'FAST',
  play_eventide:'EV', play_war:'WAR', play_expanded:'EW', play_reality:'RL', play_variety:'VAR',
  earn_xp:'XP', earn_100xp:'XP', earn_starlight:'SL',
  deck_build:'DB', hold_safe_row:'ROW', contest_mid:'MID',
  heavy_hitters:'7+', cheap_orders:'1', fate_total_25:'25',
  ALL:'ALL'
};

function getDailyChallengeIconLabel(defOrIcon) {
  if(defOrIcon && typeof defOrIcon === 'object') return DAILY_CHALLENGE_ICON_LABELS[defOrIcon.id] || 'M';
  var raw = String(defOrIcon || '').trim();
  if(DAILY_CHALLENGE_ICON_LABELS[raw]) return DAILY_CHALLENGE_ICON_LABELS[raw];
  if(/^[A-Za-z0-9+]{1,4}$/.test(raw)) return raw;
  return 'M';
}

function getDailyChallengeIconKind(defOrIcon) {
  var id = defOrIcon && typeof defOrIcon === 'object' ? defOrIcon.id : String(defOrIcon || '').trim();
  if(id === 'ALL') return 'all';
  if(id === 'win_any') return 'laurel';
  if(id === 'win_3') return 'triple';
  if(id === 'win_5') return 'warpath';
  if(id === 'first_blood') return 'drop';
  if(id === 'close_zone') return 'needle';
  if(id === 'win_fast') return 'bolt';
  if(id === 'zone_pair_win') return 'dual';
  if(id === 'place_10' || id === 'place_20') return 'deploy';
  if(id === 'supporter_5' || id === 'supporter_10') return 'support';
  if(id === 'char_3' || id === 'char_5') return 'council';
  if(id === 'consolidate_1') return 'merge';
  if(id === 'consolidate_3') return 'chain';
  if(id === 'use_effect_1') return 'spark';
  if(id === 'use_effect_5') return 'wand';
  if(id === 'use_effect_10') return 'mind';
  if(id === 'effect_support') return 'network';
  if(id === 'zone_sweep') return 'crown';
  if(id === 'zone_control_2') return 'zone';
  if(id === 'hold_safe_row') return 'shield';
  if(id === 'contest_mid') return 'crosshair';
  if(id === 'play_match') return 'flag';
  if(id === 'play_3') return 'road';
  if(id === 'play_5') return 'anchor';
  if(id === 'heavy_hitters') return 'hammer';
  if(id === 'cheap_orders') return 'coin';
  if(id === 'fate_total_25') return 'fate';
  if(/pack|collector|unboxing/.test(id)) return 'pack';
  if(/star|starlight|shining/.test(id)) return 'star';
  if(/deck|architect/.test(id)) return 'deck';
  if(id === 'play_eventide') return 'moon';
  if(id === 'play_war') return 'banner';
  if(id === 'play_expanded') return 'horizon';
  if(id === 'play_reality') return 'eye';
  if(id === 'play_variety') return 'mosaic';
  if(/xp|growth|level/.test(id)) return 'xp';
  if(/circle/.test(id)) return 'circle';
  if(/triad|triangle/.test(id)) return 'triangle';
  if(/square/.test(id)) return 'square';
  return 'mission';
}

function renderDailyChallengeIcon(defOrIcon, extraClass) {
  var label = getDailyChallengeIconLabel(defOrIcon);
  var kind = getDailyChallengeIconKind(defOrIcon);
  var icons = {
    all:'<path d="M7 5h10v4a5 5 0 0 1-10 0V5Z"/><path d="M9 17h6M12 14v3M8 20h8"/><path d="M7 7H4v1a4 4 0 0 0 4 4M17 7h3v1a4 4 0 0 1-4 4"/>',
    laurel:'<path d="M8 17C4 14 4 8 7 5M16 17c4-3 4-9 1-12"/><path d="m8 11 3 3 5-6"/><path d="M6 8 4 7M6 12l-3 1M18 8l2-1M18 12l3 1"/>',
    triple:'<circle cx="6" cy="12" r="3"/><circle cx="12" cy="8" r="3"/><circle cx="18" cy="12" r="3"/><path d="M8 18h8"/>',
    warpath:'<path d="m14 2-7 11h5l-2 9 7-12h-5l2-8Z"/>',
    bolt:'<path d="m14 2-7 11h5l-2 9 7-12h-5l2-8Z"/>',
    drop:'<path d="M12 3s6 6.2 6 11a6 6 0 0 1-12 0c0-4.8 6-11 6-11Z"/><path d="M9 15c.5 1.5 1.5 2 3 2"/>',
    needle:'<path d="M4 18 18 4M14 4h4v4M5 15l4 4M3 21l3-3"/>',
    dual:'<path d="m5 6 5-3v8l-5 3V6ZM14 10l5-3v8l-5 3v-8Z"/><path d="m8 18 4 3 4-3"/>',
    deploy:'<path d="M4 18h16M6 18v-5h5v5M13 18V8h5v10M8 9l4-5 4 3"/>',
    support:'<circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/><path d="M3 19c0-4 2-6 5-6s5 2 5 6M11 19c0-4 2-6 5-6s5 2 5 6"/>',
    council:'<circle cx="12" cy="6" r="2.5"/><circle cx="6" cy="11" r="2.5"/><circle cx="18" cy="11" r="2.5"/><path d="M3 20c0-3 1-5 3-5s3 2 3 5M9 20c0-4 1-7 3-7s3 3 3 7M15 20c0-3 1-5 3-5s3 2 3 5"/>',
    merge:'<path d="M5 4v4c0 5 3 8 7 8h7M19 16l-3-3M19 16l-3 3M19 8h-3c-2 0-3 1-4 3"/>',
    chain:'<path d="m9 15-2 2a3 3 0 0 1-4-4l4-4a3 3 0 0 1 4 0M15 9l2-2a3 3 0 0 1 4 4l-4 4a3 3 0 0 1-4 0M8 12h8"/>',
    spark:'<path d="m12 2 1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2Z"/><path d="m19 17 .7 2.3L22 20l-2.3.7L19 23l-.7-2.3L16 20l2.3-.7L19 17Z"/>',
    wand:'<path d="m4 20 12-12M14 4l1 3 3 1-3 1-1 3-1-3-3-1 3-1 1-3ZM19 14l.7 2.3L22 17l-2.3.7L19 20l-.7-2.3L16 17l2.3-.7L19 14Z"/>',
    mind:'<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    eye:'<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
    network:'<circle cx="12" cy="5" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><path d="m11 7-5 9M13 7l5 9M7 18h10"/>',
    crown:'<path d="m3 7 5 4 4-7 4 7 5-4-2 11H5L3 7Z"/><path d="M5 21h14"/>',
    zone:'<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>',
    crosshair:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
    shield:'<path d="m12 3 7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3Z"/><path d="m8.5 12 2.2 2.2 4.8-5"/>',
    flag:'<path d="M5 21V4M5 5h12l-2 4 2 4H5"/>',
    banner:'<path d="M5 21V4M19 21V4M5 5h14v10l-7-3-7 3V5Z"/>',
    road:'<path d="M8 22 10 2M16 22 14 2M12 4v3M12 10v3M12 16v3"/>',
    anchor:'<circle cx="12" cy="5" r="2.5"/><path d="M12 8v13M5 12H2M22 12h-3M4 14c1 5 4 7 8 7s7-2 8-7M8 10h8"/>',
    hammer:'<path d="m14 5 5 5M16 3l5 5-4 4-5-5 4-4ZM13 8 4 20"/>',
    coin:'<circle cx="12" cy="12" r="9"/><path d="M15 8h-4a2 2 0 0 0 0 4h2a2 2 0 0 1 0 4H9M12 6v12"/>',
    fate:'<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18 4.5 4.5 0 0 1 0-9 4.5 4.5 0 0 0 0-9Z"/><circle cx="12" cy="7.5" r="1"/><circle cx="12" cy="16.5" r="1"/>',
    pack:'<path d="M5 7h14v14H5V7ZM8 3h8l2 4H6l2-4Z"/><path d="M9 12h6M12 9v6"/>',
    deck:'<rect x="6" y="4" width="13" height="16" rx="2"/><path d="M3 8v11a2 2 0 0 0 2 2h10M9 8h7M9 12h7"/>',
    star:'<path d="m12 2 3 6 7 .9-5 4.8 1.4 6.8L12 17l-6.4 3.5L7 13.7 2 9l7-.9 3-6Z"/>',
    moon:'<path d="M20 15.5A9 9 0 0 1 8.5 4 9 9 0 1 0 20 15.5Z"/>',
    horizon:'<path d="M3 16h18M5 16a7 7 0 0 1 14 0M12 5v3M5.5 9.5l2 2M18.5 9.5l-2 2"/>',
    mosaic:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',
    circle:'<circle cx="12" cy="12" r="8"/>',
    triangle:'<path d="m12 4 9 16H3L12 4Z"/>',
    square:'<rect x="4" y="4" width="16" height="16" rx="1"/>',
    xp:'<path d="M4 5h16v14H4V5Z"/><path d="m7 9 3 3-3 3M12 15h5"/>',
    mission:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 3.5h6M8 9l1.5 1.5L12 8M8 15l1.5 1.5L12 14M14 9h2M14 15h2"/>'
  };
  /* New art direction: filled stamped pictograms, independent from the old line glyphs. */
  var stamps = {all:'✪',laurel:'✓',triple:'⋮',warpath:'ϟ',bolt:'ϟ',drop:'◆',needle:'➤',dual:'Ⅱ',deploy:'▰',support:'✚',council:'♟',merge:'↗',chain:'∞',spark:'✧',wand:'✦',mind:'◉',eye:'⊙',network:'⌘',crown:'♛',zone:'◎',crosshair:'⊕',shield:'⬟',flag:'⚑',banner:'▰',road:'⟫',anchor:'⚓',hammer:'⚒',coin:'●',fate:'◌',pack:'▣',deck:'▤',star:'★',moon:'☾',horizon:'⌒',mosaic:'▦',circle:'○',triangle:'△',square:'□',xp:'»',mission:'◆'};
  var stamp = stamps[kind] || stamps.mission;
  var tone = /^(warpath|bolt|drop|needle|hammer|road|anchor|flag|banner)$/.test(kind) ? 'crimson'
    : /^(support|council|merge|chain|network|deploy)$/.test(kind) ? 'verdant'
    : /^(mind|eye|spark|wand|fate|moon|horizon|mosaic)$/.test(kind) ? 'violet'
    : /^(all|laurel|triple|dual|crown|shield|star|coin)$/.test(kind) ? 'gold'
    : 'azure';
  var centerMark = kind === 'all'
    ? '<circle class="dc-all-ring" cx="16" cy="16" r="7.2"/><path class="dc-all-check" d="m11.8 16.1 2.7 2.7 5.8-6.1"/>'
    : '<text class="dc-emblem-stamp" x="16" y="21" text-anchor="middle">' + stamp + '</text>';
  return '<span class="dc-icon-mark dc-icon-svg-host dc-icon-' + kind + ' dc-icon-tone-' + tone + (extraClass ? ' ' + extraClass : '') + '" data-icon-label="' + escapeHtml(label) + '" aria-label="' + escapeHtml(label) + '"><svg class="dc-icon-svg" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path class="dc-emblem-plate" d="M16 1.5 27.8 8v16L16 30.5 4.2 24V8L16 1.5Z"/><path class="dc-emblem-bevel" d="m16 5 8.6 4.8v12.4L16 27l-8.6-4.8V9.8L16 5Z"/>' + centerMark + '<circle class="dc-emblem-rivet" cx="16" cy="3.4" r="1"/><circle class="dc-emblem-rivet" cx="16" cy="28.6" r="1"/></svg></span>';
}

function getDailyChallengeDate() {
  var d = new Date();
  return d.getFullYear() + '-' + (d.getMonth()+1) + '-' + d.getDate();
}

function getDailyChallenges() {
  var today = getDailyChallengeDate();
  var stored = null;
  try { stored = JSON.parse(localStorage.getItem('fate_daily_challenges') || 'null'); } catch(e){}
  if(stored && stored.date === today) return stored;
  // Generate new daily set: pick 3 challenges seeded by date
  var seed = parseInt(today.replace(/-/g,''), 10);
  var pool = DAILY_CHALLENGE_POOL.slice();
  // Simple seeded shuffle
  for(var i = pool.length-1; i > 0; i--){
    var j = (seed * (i+7) + 13) % (i+1);
    var tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
    seed = (seed * 1664525 + 1013904223) >>> 0;
  }
  var challenges = pool.slice(0,3).map(function(c){ return {id:c.id, progress:0, completed:false}; });
  var fresh = { date:today, challenges:challenges };
  try { localStorage.setItem('fate_daily_challenges', JSON.stringify(fresh)); } catch(e){}
  return fresh;
}

function getDailyChallengeProgress(key) {
  try { return JSON.parse(localStorage.getItem('fate_daily_progress_' + getDailyChallengeDate()) || '{}'); } catch(e){ return {}; }
}

function updateDailyChallengeProgress(key, value, mode) {
  if(typeof CURRENT_MODE !== 'undefined' && CURRENT_MODE === 'tutorial') return;
  if(typeof window.isFateDevRewardBlocked === 'function' && window.isFateDevRewardBlocked())return;
  // mode: 'add' | 'max' | 'set'
  var today = getDailyChallengeDate();
  var prog = getDailyChallengeProgress();
  var beforeValue = Number(prog[key] || 0) || 0;
  if(mode === 'add') prog[key] = (prog[key] || 0) + value;
  else if(mode === 'max') prog[key] = Math.max(prog[key] || 0, value);
  else prog[key] = value;
  var afterValue = Number(prog[key] || 0) || 0;
  if(afterValue > beforeValue && typeof window.playFateSfxOnce === 'function') {
    window.playFateSfxOnce('missionProgress', 'mission-progress:' + key, 700);
  }
  try { localStorage.setItem('fate_daily_progress_' + today, JSON.stringify(prog)); } catch(e){}
  if(window.FateCloudSave) window.FateCloudSave.saveDailyChallenges();
  // Check completions
  var daily = getDailyChallenges();
  var changed = false;
  daily.challenges.forEach(function(ch){
    if(ch.completed) return;
    var def = DAILY_CHALLENGE_POOL.find(function(c){ return c.id === ch.id; });
    if(!def) return;
    var curProg = prog[def.key] || 0;
    if(curProg >= def.target){
      ch.completed = true;
      changed = true;
      // Award reward
      if(def.reward.starlight){
        USER_PROFILE.starlight = (USER_PROFILE.starlight || 0) + def.reward.starlight;
        if(def.key !== 'starlightEarned'){
          prog.starlightEarned = (prog.starlightEarned || 0) + def.reward.starlight;
          try { localStorage.setItem('fate_daily_progress_' + today, JSON.stringify(prog)); } catch(e){}
        }
        if(typeof saveProfile === 'function') saveProfile();
        if(typeof window.playFateSfxOnce === 'function') window.playFateSfxOnce('missionComplete', 'mission-complete:' + def.id, 900);
        else if(typeof playSfx === 'function') playSfx('missionComplete');
        showDailyChallengeNotification(def.label, def.reward.starlight, def);
      }
    }
  });
  if(changed){
    try { localStorage.setItem('fate_daily_challenges', JSON.stringify(daily)); } catch(e){}
    // Check if ALL 3 challenges are now complete � award bonus
    var allDone = daily.challenges.every(function(ch){ return ch.completed; });
    var bonusKey = 'fate_daily_bonus_' + today;
    if(allDone && !localStorage.getItem(bonusKey)){
      localStorage.setItem(bonusKey, '1');
      USER_PROFILE.starlight = (USER_PROFILE.starlight || 0) + 50;
      USER_PROFILE.dailyMissionBonusClaims = (USER_PROFILE.dailyMissionBonusClaims || 0) + 1;
      localStorage.setItem('fate_daily_bonus_claims_total', String(USER_PROFILE.dailyMissionBonusClaims));
      prog.starlightEarned = (prog.starlightEarned || 0) + 50;
      try { localStorage.setItem('fate_daily_progress_' + today, JSON.stringify(prog)); } catch(e){}
      if(typeof saveProfile === 'function') saveProfile();
      setTimeout(function(){
        showDailyChallengeNotification('All Missions Complete!', 50, 'ALL');
        if(typeof window.playFateSfxOnce === 'function') window.playFateSfxOnce('missionComplete', 'mission-complete:all', 900);
        else if(typeof playSfx === 'function') playSfx('missionComplete');
      }, 1800);
    }
  }
  // Refresh panel if visible
  if(document.getElementById('daily-challenges-panel')) renderDailyChallengesPanel();
  if(document.getElementById('mission-control-window')?.classList.contains('on') && typeof renderMissionDaily === 'function') renderMissionDaily();
}

function trackDailyCardPlacement(inst, z, r, c) {
  if(typeof updateDailyChallengeProgress !== 'function' || !inst) return;
  if(typeof G !== 'undefined' && G){
    if(G._isSpectator) return;
    if(G.aiEnabled && G.currentPlayer === G.aiPlayer) return;
  }
  updateDailyChallengeProgress('cardsPlaced', 1, 'add');
  if(inst.type === 'Supporter') updateDailyChallengeProgress('supporters', 1, 'add');
  else updateDailyChallengeProgress('characters', 1, 'add');
  var rarity = String(inst.rarity || '').toLowerCase();
  if(rarity === 'star') updateDailyChallengeProgress('starPlaced', 1, 'add');
  if(rarity === 'square') updateDailyChallengeProgress('squarePlaced', 1, 'add');
  if(rarity === 'triangle') updateDailyChallengeProgress('trianglePlaced', 1, 'add');
  if(rarity === 'circle') updateDailyChallengeProgress('circlePlaced', 1, 'add');
  if(r === 1) updateDailyChallengeProgress('contestedPlaced', 1, 'add');
  if(r !== 1) updateDailyChallengeProgress('safePlaced', 1, 'add');
  if(Number(inst.currentFate || inst.fate || 0) >= 7) updateDailyChallengeProgress('highFatePlaced', 1, 'add');
  if(Number(inst.cost || 0) <= 1) updateDailyChallengeProgress('lowCostPlaced', 1, 'add');
  var aff = String(inst.aff || '');
  var affKey = {eventide:'affEventide', third_great_war:'affWar', expanded_worlds:'affExpanded', reality:'affReality'}[aff];
  if(affKey) updateDailyChallengeProgress(affKey, 1, 'add');
  if(aff){
    var date = typeof getDailyChallengeDate === 'function' ? getDailyChallengeDate() : '';
    var setKey = 'fate_daily_aff_variety_' + date;
    var affs = [];
    try { affs = JSON.parse(localStorage.getItem(setKey) || '[]'); } catch(e){}
    if(!affs.includes(aff)){
      affs.push(aff);
      try { localStorage.setItem(setKey, JSON.stringify(affs)); } catch(e){}
    }
    updateDailyChallengeProgress('affVariety', affs.length, 'max');
  }
  if(typeof getZoneScore === 'function' && typeof G !== 'undefined' && G){
    var controlled = 0;
    for(var zi=0; zi<3; zi++){
      var sMe = getZoneScore(zi, G.currentPlayer);
      var sOpp = getZoneScore(zi, 1 - G.currentPlayer);
      if(sMe > sOpp) controlled++;
    }
    updateDailyChallengeProgress('zonesControlled', controlled, 'max');
  }
}

window.trackDailyCardPlacement = trackDailyCardPlacement;

var dailyChallengeNotificationQueue = [];
var dailyChallengeNotificationActive = false;

function playNextDailyChallengeNotification() {
  if(dailyChallengeNotificationActive) return;
  var next = dailyChallengeNotificationQueue.shift();
  if(!next) return;
  dailyChallengeNotificationActive = true;
  var note = document.createElement('div');
  note.className = 'dc-completion-notify';
  note.innerHTML = '<div class="dc-cn-icon">'+renderDailyChallengeIcon(next.icon, 'dc-cn-icon-mark')+'</div>'
    + '<div class="dc-cn-body">'
    + '<div class="dc-cn-title">Mission Complete</div>'
    + '<div class="dc-cn-label">'+String(next.label)+'</div>'
    + '<div class="dc-cn-reward">+'+next.starlight+' Starlight</div>'
    + '</div>';
  document.body.appendChild(note);
  requestAnimationFrame(function(){ requestAnimationFrame(function(){ note.classList.add('dc-cn-show'); }); });
  setTimeout(function(){ note.classList.remove('dc-cn-show'); note.classList.add('dc-cn-hide'); }, 4200);
  setTimeout(function(){
    note.remove();
    dailyChallengeNotificationActive = false;
    setTimeout(playNextDailyChallengeNotification, 160);
  }, 4900);
}

function showDailyChallengeNotification(label, starlight, icon) {
  dailyChallengeNotificationQueue.push({label:label, starlight:starlight, icon:icon});
  while(dailyChallengeNotificationQueue.length > 8) dailyChallengeNotificationQueue.shift();
  playNextDailyChallengeNotification();
}

function renderDailyChallengesPanel() {
  var el = document.getElementById('daily-challenges-panel');
  if(!el) return;
  var daily = getDailyChallenges();
  var prog = getDailyChallengeProgress();
  var today = getDailyChallengeDate();
  var doneCount = daily.challenges.filter(function(ch){ return ch.completed; }).length;
  var html = '<div class="dc-header">'
    + '<div class="dc-header-left"><span class="dc-title">Daily Missions</span><span class="dc-date">' + today.slice(5).replace('-','/') + '</span></div>'
    + '<div class="dc-header-progress">' + doneCount + '/3</div>'
    + '</div><div class="dc-list">';
  daily.challenges.forEach(function(ch, idx){
    var def = DAILY_CHALLENGE_POOL.find(function(c){ return c.id === ch.id; });
    if(!def) return;
    var cur = Math.min(prog[def.key] || 0, def.target);
    var pct = Math.round((cur / def.target) * 100);
    var done = ch.completed;
    html += '<div class="dc-item' + (done ? ' dc-done' : '') + '">'
      + '<div class="dc-item-icon-wrap"><span class="dc-icon">' + renderDailyChallengeIcon(def) + '</span></div>'
      + '<div class="dc-item-center">'
      + '<div class="dc-item-label">' + def.label + '</div>'
      + '<div class="dc-item-desc">' + def.desc + '</div>'
      + '<div class="dc-bar-wrap"><div class="dc-bar" style="width:' + pct + '%"></div><span class="dc-bar-text">' + (done ? 'Complete' : cur + '/' + def.target) + '</span></div>'
      + '</div>'
      + '<div class="dc-reward-badge">+' + def.reward.starlight + ' SL</div>'
      + '</div>';
  });
  // All-missions bonus row
  var allDone = doneCount >= 3;
  var bonusClaimed = !!localStorage.getItem('fate_daily_bonus_' + today);
  html += '<div class="dc-item dc-bonus-row' + (allDone ? ' dc-done' : '') + '" style="border-color:rgba(255,215,0,.2)!important;background:linear-gradient(135deg,rgba(255,215,0,.04),rgba(255,215,0,.01))!important;margin-top:.15rem;">'
    + '<div class="dc-item-icon-wrap" style="background:rgba(255,215,0,.1)!important;border-color:rgba(255,215,0,.25)!important;"><span class="dc-icon">' + renderDailyChallengeIcon('ALL') + '</span></div>'
    + '<div class="dc-item-center">'
    + '<div class="dc-item-label" style="color:#ffd700!important;">Complete All Missions</div>'
    + '<div class="dc-item-desc">Finish all 3 daily missions for a bonus</div>'
    + '<div class="dc-bar-wrap"><div class="dc-bar" style="width:' + Math.round((doneCount/3)*100) + '%;background:linear-gradient(90deg,rgba(255,215,0,.7),rgba(255,215,0,.4))!important;"></div><span class="dc-bar-text">' + (bonusClaimed ? 'Claimed' : doneCount + '/3') + '</span></div>'
    + '</div>'
    + '<div class="dc-reward-badge" style="color:#ffd700!important;border-color:rgba(255,215,0,.3)!important;">+50 SL</div>'
    + '</div>';
  html += '</div>';
  el.innerHTML = html;
}

window.getDailyChallenges = getDailyChallenges;
window.updateDailyChallengeProgress = updateDailyChallengeProgress;
window.renderDailyChallengesPanel = renderDailyChallengesPanel;


// ---------------------------------------------------------------
//  MATCH SUMMARY
// ---------------------------------------------------------------
