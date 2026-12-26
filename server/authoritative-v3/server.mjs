import randomDeckRules from '../../shared/randomized-deck.js';
import {SUPPORT_COMPANY_CATEGORIES} from '../../shared/support-company.mjs';
import {campaignBossDeck} from './campaign-boss-decks.mjs';
import {createFourPlayerAiDriver,readyFourPlayerAiSeats} from './four-player-ai.mjs';
import {Campaigns,recordCampaignTurn} from './campaigns.mjs';
import {multiplayerEligibleCardIds} from '../../shared/engine/cards/registry.mjs';
import {createRequire} from 'node:module';
import {FourPlayerLobbies} from './four-player-lobbies.mjs';
import {projectStateForPlayer} from '../../shared/engine/projections.mjs';
import {serveGame} from './game-static.mjs';
import crypto from 'node:crypto';
import {createDeltaEncoder} from '../../shared/multiplayer-delta.mjs';
import {normalizeMultiplayerPhoto} from '../../shared/profile-photo.mjs';
import fs from 'node:fs';
import http from 'node:http';
import {endJsonResponse} from './http-json.mjs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {ENGINE_VERSION, RULESET_VERSION} from '../../shared/engine/constants.mjs';
import {AuthorityV3RoomManager} from './room-manager.mjs';
import {SQLiteAuthorityStore} from './storage.mjs';
import {normalizePhase7GameSettings, resolvePhase7GameSettings} from './phase7-game-settings.mjs';
import {createFlyDataApi} from './fly-data-api.mjs';
import {createWarfrontTakeoverDriver} from './warfront-takeover.mjs';
import {warfrontSpectatorPerspective} from './warfront-spectator-perspective.mjs';
import {spectatorSnapshotResponse} from './spectator-sync.mjs';
import {warfrontAiDeck} from './warfront-simulation.mjs';

if(process.env.FATE_SERVER_AUTHORITATIVE_V3_ENABLED !== '1'){
  throw new Error(
    'Authoritative v3 is isolated and disabled. '
    + 'Set FATE_SERVER_AUTHORITATIVE_V3_ENABLED=1 to run this separate server.'
  );
}

const HOST = String(process.env.FATE_AUTHORITY_V3_HOST || '127.0.0.1');
const PORT = Math.max(1, Number(process.env.FATE_AUTHORITY_V3_PORT || 8790) || 8790);
const MAX_MESSAGE_BYTES = Math.max(1024, Number(process.env.FATE_AUTHORITY_V3_MAX_MESSAGE_BYTES || 65536) || 65536);
const DATA_DIR = path.resolve(
  process.env.FATE_AUTHORITY_V3_DATA_DIR
    || path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '.tmp', 'authority-v3')
);
const ADMIN_TOKEN = String(process.env.FATE_AUTHORITY_V3_ADMIN_TOKEN || '');
const ALLOW_TEST_MATCHES = process.env.FATE_AUTHORITY_V3_ALLOW_TEST_MATCHES === '1';
const PHASE7_BETA_ENABLED = process.env.FATE_SERVER_AUTHORITATIVE_V3_PHASE7_BETA_ENABLED === '1';
const BETA_MODE = String(process.env.FATE_AUTHORITY_V3_BETA_MODE || '') === 'unranked';
const PHASE7_CLIENT_VERSION = String(process.env.FATE_AUTHORITY_V3_PHASE7_CLIENT_VERSION || '').trim();
const PHASE7_COMPATIBLE_CLIENT_VERSIONS = new Set(
  String(process.env.FATE_AUTHORITY_V3_PHASE7_COMPATIBLE_CLIENT_VERSIONS || '')
    .split(',')
    .map(value=>String(value || '').trim())
    .filter(Boolean)
);
if(PHASE7_CLIENT_VERSION) PHASE7_COMPATIBLE_CLIENT_VERSIONS.add(PHASE7_CLIENT_VERSION);
const PHASE7_BUILD_ID = String(process.env.FATE_AUTHORITY_V3_PHASE7_BUILD_ID || '').trim();
const OFFICIAL_INSTALLER_PATH = '/installer/Fates-Entwined-Installer.exe';
const LATEST_INSTALLER_URL = 'https://github.com/lianghoward14-debug/Fates-Entwined/releases/latest/download/Fates-Entwined-Installer.exe';
const PHASE7_ALLOW_TEST_IDENTITIES = process.env.FATE_AUTHORITY_V3_PHASE7_ALLOW_TEST_IDENTITIES === '1';
const PHASE7_ALLOW_ORGANIC_TEST_FIXTURES = process.env.FATE_AUTHORITY_V3_PHASE7_ALLOW_ORGANIC_TEST_FIXTURES === '1';
const MATCHES_PATH = BETA_MODE ? '/v3/beta/matches' : '/v3/matches';
const SOCKET_PATH = BETA_MODE ? '/v3/beta/socket' : '/v3/socket';
const SNAPSHOT_INTERVAL = Math.max(1, Number(process.env.FATE_AUTHORITY_V3_SNAPSHOT_INTERVAL || 20) || 20);
// Effect prompts are player decisions, not turn timers. Keep them pending until
// the player answers (or the match ends/disconnect handling takes over).
const configuredPromptTimeoutMs = Number(process.env.FATE_AUTHORITY_V3_PROMPT_TIMEOUT_MS || 0);
const PROMPT_TIMEOUT_MS = Number.isFinite(configuredPromptTimeoutMs) && configuredPromptTimeoutMs > 0
  ? Math.max(1000, configuredPromptTimeoutMs)
  : 0;
const PHASE7_QUEUE_STALE_MS = Math.max(
  250,
  Number(process.env.FATE_AUTHORITY_V3_PHASE7_QUEUE_STALE_MS || 45000) || 45000
);
const DISCONNECT_FORFEIT_MS = Math.max(
  1000,
  Number(process.env.FATE_AUTHORITY_V3_DISCONNECT_FORFEIT_MS || 5000) || 5000
);
// Queue polling, network handshakes and reconnects need more time than an
// established player's disconnect allowance. Keep this independent of uptime.
const MATCH_JOIN_GRACE_MS = Math.max(60000,
  Math.min(300000, Number(process.env.FATE_AUTHORITY_V3_MATCH_JOIN_GRACE_MS) || 120000));
const RETAINED_MATCHES = BETA_MODE
  ? Math.max(10, Number(process.env.FATE_AUTHORITY_V3_RETAINED_MATCHES || 50) || 50)
  : 0;

if(!['127.0.0.1', 'localhost', '::1'].includes(HOST) && !ADMIN_TOKEN && !BETA_MODE){
  throw new Error('FATE_AUTHORITY_V3_ADMIN_TOKEN is required when v3 binds beyond loopback');
}
if(BETA_MODE && (!PHASE7_BETA_ENABLED || !PHASE7_CLIENT_VERSION)){
  throw new Error('Phase 7 beta mode requires its exact flag and pinned client version');
}
if(PHASE7_BETA_ENABLED && !BETA_MODE){
  throw new Error('Phase 7 beta flag cannot start the generic v3 route');
}
const authorityDatabasePath = path.join(DATA_DIR, 'authority-v3.sqlite');
let store = new SQLiteAuthorityStore(authorityDatabasePath);
if(RETAINED_MATCHES){
  try{
    store.pruneOldMatches({keepMostRecent:RETAINED_MATCHES});
  }catch(error){
    const diskFull = Number(error?.errcode) === 13 || /database or disk is full/i.test(String(error?.message || error));
    if(!BETA_MODE || !diskFull) throw error;
    // A completely full SQLite volume may not have enough room to journal
    // even a DELETE. This fallback is deliberately beta-only and targets only
    // the dedicated authority database files; production data is never in scope.
    store.close();
    for(const suffix of ['', '-wal', '-shm']) fs.rmSync(authorityDatabasePath + suffix, {force:true});
    console.warn('Reset full Phase 7 beta authority database after retention could not acquire journal space');
    store = new SQLiteAuthorityStore(authorityDatabasePath);
  }
}
const manager = new AuthorityV3RoomManager({
  store,
  allowTestMatches:ALLOW_TEST_MATCHES,
  allowOrganicTestFixtures:PHASE7_ALLOW_ORGANIC_TEST_FIXTURES,
  snapshotInterval:SNAPSHOT_INTERVAL,
  retainedMatches:RETAINED_MATCHES
});
const sockets = new Set();
const matchSockets = new Map();
const promptTimers = new Map();
const turnTimers = new Map();
const takeoverJobs = new Set();
const driveTakeover = createWarfrontTakeoverDriver();
const driveFourPlayerAi=createFourPlayerAiDriver();
function scheduleTakeover(actor){
  const id=actor.state.matchId;
  if(actor.state.outcome||takeoverJobs.has(id))return;
  const seat=Number(actor.state.phase==='coin'?actor.state.coinFlip?.winner:(actor.state.pendingHandLimit?.playerIndex ?? actor.state.pendingPrompt?.playerIndex ?? actor.state.activePlayer));
  if(actor.state.fourPlayer ? !readyFourPlayerAiSeats(actor.state).length : !actor.state.aiTakeoverSeats?.includes(seat))return;
  takeoverJobs.add(id);
  const pace=actor.state.fourPlayer && actor.state.phase==='coin'?9000:
    actor.state.campaign && seat===1 && !actor.state.pendingPrompt && !actor.state.pendingHandLimit ? 1450 : 600;
  setTimeout(async()=>{
    try{
      const result=await (actor.state.fourPlayer?driveFourPlayerAi(actor):driveTakeover(actor));
      if(result?.broadcasts.length)broadcastPrivate(id,result.broadcasts);
    }catch(error){console.error('Warfront AI takeover failed',error);}
    finally{takeoverJobs.delete(id);scheduleAuthorityTimers(actor);}
  },pace);
}
// Sidecar clock accounting stays outside deterministic engine state/hashes.
const turnClockUsage = new Map();
function clockUsage(matchId){
  if(!turnClockUsage.has(matchId)){
    let value={consumedMs:[0,0]};
    try{value=JSON.parse(fs.readFileSync(path.join(DATA_DIR,encodeURIComponent(matchId)+'.clock.json'),'utf8'));}catch(_){}
    turnClockUsage.set(matchId,value);
  }
  return turnClockUsage.get(matchId);
}
function settleTurnClock(matchId){
  const entry=turnTimers.get(matchId);
  const usage=clockUsage(matchId);
  if(entry&&!entry.suspended){
    const remaining=Math.max(0,entry.deadlineAt-Date.now());
    usage.consumedMs[entry.playerIndex]+=Math.max(0,entry.remainingMs-remaining);
    entry.remainingMs=remaining;
    fs.writeFileSync(path.join(DATA_DIR,encodeURIComponent(matchId)+'.clock.json'),JSON.stringify(usage));
  }
  return usage;
}
function withTurnClock(matchId,message){
  if(!message?.state)return message;
  return {...message,state:{...message.state,turnClockUsage:JSON.parse(JSON.stringify(clockUsage(matchId)))}};
}
const disconnectForfeitTimers = new Map();
const betaQueue = new Map(
  BETA_MODE
    ? store.loadBetaMatchmakingQueue().map(row=>[row.playerId, row.entry])
    : []
);
const betaDeliveries = new Map(
  BETA_MODE
    ? store.loadBetaMatchmakingDeliveries().map(row=>[row.playerId, row.credential])
    : []
);
let shuttingDown = false;

function pruneStaleBetaQueue(now = Date.now()){
  if(!BETA_MODE || !betaQueue.size) return 0;
  let removed = 0;
  for(const [uid, entry] of betaQueue.entries()){
    const lastSeenAt = Math.max(Number(entry?.lastSeenAt || 0) || 0, Number(entry?.joinedAt || 0) || 0);
    if(lastSeenAt && now - lastSeenAt <= PHASE7_QUEUE_STALE_MS) continue;
    betaQueue.delete(uid);
    store.deleteBetaMatchmakingEntry(uid);
    removed += 1;
  }
  return removed;
}

async function phase7Identity(req){
  const token = bearer(req);
  if(PHASE7_ALLOW_TEST_IDENTITIES && /^test:[A-Za-z0-9_.:@-]{1,128}$/.test(token)){
    return {uid:token.slice(5), testIdentity:true};
  }
  const clientSession = String(req.headers['x-fate-client-session'] || '').trim();
  const validClientSession = /^[A-Za-z0-9_.:@-]{1,80}$/.test(clientSession);
  // Current clients identify a queue seat with a local session. During the
  // installer transition, an older opaque bearer is also accepted as a seed;
  // the authority never sends it to or verifies it with another service.
  const seed = validClientSession
    ? clientSession
    : (token && token.length <= 4096 ? token : '');
  if(!seed) return null;
  const uid = `session-${crypto.createHash('sha256').update(seed).digest('hex').slice(0, 32)}`;
  return {uid, testIdentity:false, anonymous:true, sessionIdentity:true};
}

function phase7OrganicFixtureIdentity(req, identity, requestedTestPool){
  return !!identity?.uid
    && String(req.headers['x-fate-organic-fixture'] || '') === '1';
}

function phase7ClientCompatible(req){
  return phase7ClientVersionCompatible(req.headers['x-fate-client-version']);
}

function phase7ClientVersionCompatible(value){
  return PHASE7_COMPATIBLE_CLIENT_VERSIONS.has(String(value || '').trim());
}

function phase7QueuePlayerId(req, identity){
  const uid = String(identity?.uid || '');
  const clientSession = String(req.headers['x-fate-client-session'] || '').trim();
  if(!uid || !/^[A-Za-z0-9_.:@-]{1,80}$/.test(clientSession)) return uid;
  const sessionHash = crypto.createHash('sha256').update(clientSession).digest('hex').slice(0, 16);
  return `${uid}@${sessionHash}`.slice(0, 128);
}

function migrateLegacyBetaQueueIdentity(identity, playerId){
  const legacyId = String(identity?.uid || '');
  if(!legacyId || !playerId || legacyId === playerId || betaQueue.has(playerId)) return;
  const legacy = betaQueue.get(legacyId);
  if(!legacy) return;
  betaQueue.delete(legacyId);
  store.deleteBetaMatchmakingEntry(legacyId);
  legacy.uid = playerId;
  legacy.authUid = legacyId;
  betaQueue.set(playerId, legacy);
  store.upsertBetaMatchmakingEntry(legacy);
}

function betaCredentialFor(result, uid, queueMode = 'freeplay'){
  const item = result.players.find(player=>player.playerId === uid);
  if(!item) throw new Error('match credential was not created for player');
  return {
    matchId:result.matchId,
    playerId:item.playerId,
    playerIndex:item.seat,
    token:item.token,
    queueMode:['ranked','warfront'].includes(queueMode) ? queueMode : 'freeplay',
    protocolVersion:3,
    clientVersion:PHASE7_CLIENT_VERSION
  };
}

function betaQueueOpponent(entry){
  return [...betaQueue.values()].find(candidate=>
    candidate.uid !== entry.uid
    && String(candidate.testPool || '') === String(entry.testPool || '')
    && String(candidate.queueMode || 'freeplay') === String(entry.queueMode || 'freeplay')
    && String(candidate.matchmakingKey || '') === String(entry.matchmakingKey || '')
  ) || null;
}

function completeBetaQueueMatch(queued){
  if(queued.queueMode==='warfront'&&!flyDataApi?.warfrontCanQueue(queued.matchmakingKey))return null;
  const ai=queued.queueMode==='warfront'?flyDataApi?.warfrontAiOpponent(queued.matchmakingKey,queued.authUid||queued.uid):null;
  const opponent = ai ? {...queued,uid:ai.uid,name:ai.name,photoURL:ai.photo,rankElo:ai.elo,deckIds:warfrontAiDeck(ai),isAI:true} : betaQueueOpponent(queued);
  if(!opponent) return null;
  const matchId = `BETA_${Date.now().toString(36)}_${crypto.randomBytes(5).toString('hex')}`;
  const gameSettings = resolvePhase7GameSettings(opponent.gameSettings, matchId);
  const queueMode = ['ranked','warfront'].includes(queued.queueMode) ? queued.queueMode : 'freeplay';
  const result = manager.createMatch({
    mode:queueMode,
    aiSeats:opponent.isAI?[0]:[],
    warfrontMatchmakingKey:queueMode==='warfront'?queued.matchmakingKey:'',
    matchId,
    seed:matchId,
    requireTurnChoice:true,
    landscapeId:gameSettings.resolvedLandscapeId,
    gameSettings,
    turnTimerSeconds:gameSettings.turnTimerSeconds,
    testRules:opponent.testRules?.zeroReinforcementCost === true
      && queued.testRules?.zeroReinforcementCost === true
        ? {zeroReinforcementCost:true}
        : null,
    players:[
      {id:opponent.uid, name:opponent.name, photoURL:opponent.photoURL, rankElo:opponent.rankElo, deckIds:opponent.deckIds, organicFixture:opponent.organicFixture, testOpeningCardIds:opponent.testOpeningCardIds, testDeckCardIds:opponent.testDeckCardIds, testDeckTopCardIds:opponent.testDeckTopCardIds},
      {id:queued.uid, name:queued.name, photoURL:queued.photoURL, rankElo:queued.rankElo, deckIds:queued.deckIds, organicFixture:queued.organicFixture, testOpeningCardIds:queued.testOpeningCardIds, testDeckCardIds:queued.testDeckCardIds, testDeckTopCardIds:queued.testDeckTopCardIds}
    ]
  });
  const opponentCredential = betaCredentialFor(result, opponent.uid, queueMode);
  if(opponent.isAI){
    flyDataApi.bindWarfrontAiMatch(matchId,queued.authUid||queued.uid,queued.uid,queued.matchmakingKey);
    scheduleAuthorityTimers(manager.actor(matchId));
  }
  const ownCredential = betaCredentialFor(result, queued.uid, queueMode);
  betaQueue.delete(opponent.uid);
  betaQueue.delete(queued.uid);
  store.deleteBetaMatchmakingEntry(opponent.uid);
  store.deleteBetaMatchmakingEntry(queued.uid);
  betaDeliveries.set(opponent.uid, opponentCredential);
  betaDeliveries.set(queued.uid, ownCredential);
  store.upsertBetaMatchmakingDelivery(opponent.uid, opponentCredential);
  store.upsertBetaMatchmakingDelivery(queued.uid, ownCredential);
  // Also expire reservations whose client never completes the first handshake.
  for(const player of manager.actor(matchId)?.state.players||[])if(!opponent.isAI||player.id!==opponent.uid)scheduleDisconnectForfeit(matchId,player.id);
  return {result, opponentCredential, ownCredential};
}

function json(value){
  return JSON.stringify(value);
}

function send(ws, message){
  if(!ws || ws.destroyed) return;
  const payload = Buffer.from(ws.authorityDeltaEncode ? ws.authorityDeltaEncode(message) : json(message), 'utf8');
  let header;
  if(payload.length < 126){
    header = Buffer.from([0x81, payload.length]);
  }else if(payload.length <= 0xffff){
    header = Buffer.alloc(4);
    header[0] = 0x81;
    header[1] = 126;
    header.writeUInt16BE(payload.length, 2);
  }else{
    header = Buffer.alloc(10);
    header[0] = 0x81;
    header[1] = 127;
    header.writeUInt32BE(0, 2);
    header.writeUInt32BE(payload.length, 6);
  }
  ws.write(Buffer.concat([header, payload]));
}

function closeSocket(ws, code = 1000, reason = 'bye'){
  if(!ws || ws.destroyed) return;
  const text = Buffer.from(String(reason).slice(0, 120), 'utf8');
  const payload = Buffer.alloc(2 + text.length);
  payload.writeUInt16BE(code, 0);
  text.copy(payload, 2);
  const header = Buffer.from([0x88, payload.length]);
  try{ ws.write(Buffer.concat([header, payload])); }catch{}
  ws.destroy();
}

function disconnectForfeitKey(matchId, playerId){
  return `${String(matchId || '')}:${String(playerId || '')}`;
}

function clearDisconnectForfeit(matchId, playerId){
  const key = disconnectForfeitKey(matchId, playerId);
  const timer = disconnectForfeitTimers.get(key);
  if(timer) clearTimeout(timer);
  disconnectForfeitTimers.delete(key);
}

function scheduleDisconnectForfeit(matchId, playerId, awaitingJoin=false, retry=0, disconnected=false){
  const id = String(matchId || '');
  const pid = String(playerId || '');
  if(shuttingDown || !BETA_MODE || !id || !pid) return;
  const key = disconnectForfeitKey(id, pid);
  if(disconnectForfeitTimers.has(key)) return;
  const actor = manager.actor(id);
  if(!actor || actor.state.outcome || actor.state.phase === 'ended') return;
  if(actor.state.warfrontAiSeats?.includes(actor.state.players.findIndex(player=>player.id===pid)))return;
  // A connected Warfront player leaving during the coin toss has already
  // completed the handshake. Unclaimed reservations retain full join grace.
  const departedWarfront = disconnected && actor.state.warfrontMatch;
  const waitingForMatchStart = !departedWarfront && actor.state.phase === 'coin' && Number(actor.state.revision || 0) === 0;
  const campaign=!!actor.state.campaign;
  const allowance = retry ? 1000 * 2 ** (retry-1) : campaign ? (awaitingJoin ? MATCH_JOIN_GRACE_MS : 0) : actor.state.fourPlayer ? Math.max(DISCONNECT_FORFEIT_MS,60000) : waitingForMatchStart ? Math.max(DISCONNECT_FORFEIT_MS, MATCH_JOIN_GRACE_MS) : DISCONNECT_FORFEIT_MS;
  const timer = setTimeout(async ()=>{
    disconnectForfeitTimers.delete(key);
    if((matchSockets.get(id)?.get(pid)?.size || 0) > 0) return;
    const current = manager.actor(id);
    if(!current || current.state.outcome || current.state.phase === 'ended') return;
    try{
      const outcome = await current.dispatch(pid, {
        commandId:`server-disconnect-forfeit:${pid}:${current.state.revision}`,
        matchId:id,
        expectedRevision:current.state.revision,
        type:'CONCEDE',
        payload:{}
      });
      if(outcome.broadcasts.length) broadcastPrivate(id, outcome.broadcasts);
      if(outcome.response?.kind==='rejected' && !current.state.outcome){
        // A racing move may change the revision. A deterministic error must
        // never turn the immediate campaign forfeit into an unbounded loop.
        const code=outcome.response.rejection?.code;
        console.warn('Disconnect forfeit rejected', {code,retry,revision:current.state.revision});
        if(retry<3)scheduleDisconnectForfeit(id,pid,false,retry+1,disconnected);
        return;
      }
      scheduleAuthorityTimers(current);
    }catch(error){
      console.error(`authoritative v3 disconnect forfeit failed for ${id}/${pid}:`, error.message || error);
    }
  }, campaign || departedWarfront ? allowance : Math.max(allowance,60000-process.uptime()*1000));
  timer.unref?.();
  disconnectForfeitTimers.set(key, timer);
}

function unregister(ws){
  sockets.delete(ws);
  const matchId = ws?.authorityV3Session?.matchId;
  const playerId = ws?.authorityV3Session?.playerId;
  const players = matchId ? matchSockets.get(matchId) : null;
  const playerSockets = players?.get(playerId);
  playerSockets?.delete(ws);
  if(playerSockets && !playerSockets.size) players.delete(playerId);
  if(players && !players.size) matchSockets.delete(matchId);
  if(matchId && playerId && !(matchSockets.get(matchId)?.get(playerId)?.size || 0)){
    scheduleDisconnectForfeit(matchId, playerId, false, 0, true);
  }
}

function register(ws, session){
  unregister(ws);
  ws.authorityV3Session = session;
  clearDisconnectForfeit(session.matchId, session.playerId);
  if(!matchSockets.has(session.matchId)) matchSockets.set(session.matchId, new Map());
  const players = matchSockets.get(session.matchId);
  if(!players.has(session.playerId)) players.set(session.playerId, new Set());
  players.get(session.playerId).add(ws);
  sockets.add(ws);
}

function savePartyTime(matchId,entry,remaining){
  const usage=clockUsage(matchId);
  recordCampaignTurn(usage.campaignSpeed??={},entry.signature,remaining,entry.limitMs);
  fs.writeFileSync(path.join(DATA_DIR,encodeURIComponent(matchId)+'.clock.json'),JSON.stringify(usage));
}

function broadcastPrivate(matchId, broadcasts,ended=false){
  const state=manager.actor(matchId)?.state;
  settleTurnClock(matchId);
  const entry=turnTimers.get(matchId);
  // All allies share the same clock. A single seat marking ready does not finish it.
  if(state?.campaign && entry?.playerIndex===0 &&
    (entry.signature!==matchId+':'+state.turn+':'+state.activePlayer || (ended&&state.outcome))){
    savePartyTime(matchId,entry,entry.remainingMs);
  }
  campaigns.settleMatch(state);
  flyDataApi.settleWarfrontForfeit?.(manager.actor(matchId)?.state,clockUsage(matchId));
  const players = matchSockets.get(matchId);
  if(!players) return;
  for(const broadcast of broadcasts){
    for(const ws of players.get(broadcast.playerId) || []) send(ws, withTurnClock(matchId,broadcast.message));
  }
}

function clearPromptTimer(matchId){
  const timer = promptTimers.get(matchId);
  if(timer) clearTimeout(timer);
  promptTimers.delete(matchId);
}

function schedulePromptTimer(actor){
  const matchId = actor.state.matchId;
  clearPromptTimer(matchId);
  if(PROMPT_TIMEOUT_MS <= 0) return;
  const timeout = actor.promptTimeoutCommand();
  if(!timeout) return;
  const promptId = actor.state.pendingPrompt.promptId;
  const timer = setTimeout(async ()=>{
    promptTimers.delete(matchId);
    if(actor.state.pendingPrompt?.promptId !== promptId) return;
    try{
      const outcome = await actor.dispatch(timeout.playerId, timeout.command);
      if(outcome.broadcasts.length) broadcastPrivate(matchId, outcome.broadcasts);
      scheduleAuthorityTimers(actor);
    }catch(error){
      console.error(`authoritative v3 prompt timeout failed for ${matchId}:`, error.message || error);
    }
  }, PROMPT_TIMEOUT_MS);
  timer.unref?.();
  promptTimers.set(matchId, timer);
}

function clearTurnTimer(matchId){
  settleTurnClock(matchId);
  const entry = turnTimers.get(matchId);
  if(entry?.timer) clearTimeout(entry.timer);
  turnTimers.delete(matchId);
}

function suspendTurnTimer(matchId){
  settleTurnClock(matchId);
  const entry = turnTimers.get(matchId);
  if(!entry || entry.suspended) return;
  if(entry.timer) clearTimeout(entry.timer);
  entry.timer = null;
  entry.remainingMs = Math.max(1, Number(entry.deadlineAt || 0) - Date.now());
  entry.suspended = true;
  turnTimers.set(matchId, entry);
}

function armTurnTimer(actor, timeout, delayMs){
  const matchId = actor.state.matchId;
  const remainingMs = Math.max(1, Number(delayMs) || Number(timeout.timeoutMs) || 1);
  const entry = {
    playerIndex:Number(actor.state.activePlayer),
    timer:null,
    signature:timeout.turnSignature,
    limitMs:timeout.timeoutMs,
    remainingMs,
    deadlineAt:Date.now() + remainingMs,
    suspended:false
  };
  entry.timer = setTimeout(async ()=>{
    try{
      settleTurnClock(matchId);
      turnTimers.delete(matchId);
      const current = actor.turnTimeoutCommand();
      if(!current || current.turnSignature !== timeout.turnSignature) return;
      if(actor.state.campaign && entry.playerIndex===0)savePartyTime(matchId,entry,0);
      current.command.expectedRevision = actor.state.revision;
      const outcome = await actor.dispatch(current.playerId, current.command);
      if(outcome.broadcasts.length) broadcastPrivate(matchId, outcome.broadcasts);
      if(actor.state.fourPlayer && actor.state.activePlayer===0 && !actor.state.pendingPrompt && !actor.state.pendingHandLimit){
        for(const seat of actor.state.fourPlayer.seats.slice(0,3)){
          if(actor.state.activePlayer!==0 || actor.state.fourPlayer.ended[seat.seatId])continue;
          const expired=await actor.dispatch(seat.playerId,{type:'END_TURN',payload:{expirePickers:true},matchId,
            commandId:'server-four-expiry:'+actor.state.turn+':'+seat.seatId,expectedRevision:actor.state.revision});
          if(expired.broadcasts.length)broadcastPrivate(matchId,expired.broadcasts);
        }
      }
      scheduleAuthorityTimers(actor);
    }catch(error){
      turnTimers.delete(matchId);
      console.error(`authoritative v3 turn timeout failed for ${matchId}:`, error.message || error);
    }
  }, remainingMs);
  entry.timer.unref?.();
  turnTimers.set(matchId, entry);
}

function scheduleTurnTimer(actor){
  const matchId = actor.state.matchId;
  const timeout = actor.turnTimeoutCommand();
  if(!timeout){
    clearTurnTimer(matchId);
    return;
  }
  // Preserve the active player's clock through the entire opponent response,
  // including the card/board pickers opened after accepting a reaction.
  const prompt = actor.state.pendingPrompt;
  const opponentChoice = Number.isInteger(prompt?.playerIndex)
    && prompt.playerIndex !== actor.state.activePlayer;
  if(prompt?.type === 'REACTION' || opponentChoice){
    const entry = turnTimers.get(matchId);
    if(entry?.signature !== timeout.turnSignature){
      clearTurnTimer(matchId);
      armTurnTimer(actor, timeout, timeout.timeoutMs);
    }
    suspendTurnTimer(matchId);
    return;
  }
  const existing = turnTimers.get(matchId);
  if(existing?.signature === timeout.turnSignature){
    if(existing.timer && !existing.suspended) return;
    armTurnTimer(actor, timeout, existing.remainingMs);
    return;
  }
  clearTurnTimer(matchId);
  armTurnTimer(actor, timeout, timeout.timeoutMs);
}

function turnClockMessage(actor){
  const state = actor.state;
  const signature = `${state.matchId}:${state.turn}:${state.activePlayer}`;
  const entry = turnTimers.get(state.matchId);
  const current = entry?.signature === signature ? entry : null;
  const serverTime = Date.now();
  const paused = !!current?.suspended;
  const active = state.phase === 'main' && !state.outcome;
  const initialMs = actor.turnTimeoutCommand()?.timeoutMs
    || (Number(state.turnTimerSeconds) || 180) * 1000;
  return {kind:'turn-clock', protocolVersion:3, matchId:state.matchId,
    revision:state.revision, turn:state.turn, activePlayer:state.activePlayer,
    serverTime, paused, active,
    remainingMs:!active ? 0 : current
      ? Math.max(0, paused ? current.remainingMs : current.deadlineAt - serverTime)
      : initialMs};
}

function scheduleAuthorityTimers(actor){
  scheduleTakeover(actor);
  schedulePromptTimer(actor);
  scheduleTurnTimer(actor);
  // Publish only after the existing scheduler has settled its pause/deadline.
  // This sidecar never enters deterministic state or the presentation queue.
  const clock = turnClockMessage(actor);
  for(const peers of matchSockets.get(actor.state.matchId)?.values() || []){
    for(const ws of peers) send(ws, clock);
  }
}

// Presentation-only selection, shared by both seats and excluded from game state.
const chatterSessions = new WeakMap();
const chatterCardIds = {
  dylan:['29'], jeremiah:['57'], maria:['61'], heyward:['77'],
  rivera:['51','104'], bobby:['55'], lydia:['56'],
  chingachlook:['45'], phil:['46'],
  mark:['43'],
  isaac:['22'], jake:['38'], juan:['39'], chris:['40'], jimmy:['41','bh18'],
  santiago:['30'], rozsi:['34'], alexander:['35'], marie:['36'],
  kvetka:['19','87'], henry:['21'], kazumi:['27'],
  howard:['03'], maja:['07'], lina:['08'], anne:['11'], makenna:['12'],
  johnathan:['13'], anicka:['02','bh01','bh04'], felicyta:['01','82','85','100','bh11'],
  alondra:['14','bh09'], zsofia:['15'], carolyn:['17']
};
function relayChatter(session, message){
  const actor = manager.actor(session.matchId), state = actor?.state;
  if(!state || state.outcome || state.phase !== 'main'
    || Number(state.activePlayer) !== Number(state.fourPlayer ? (session.playerIndex===3?1:0) : session.playerIndex)) return;
  const ids = Object.hasOwn(chatterCardIds,message.characterKey) ? chatterCardIds[message.characterKey] : null;
  if(!ids || !Number.isInteger(message.index) || message.index < 0 || message.index >= 5) return;
  if(!state.board.flat(3).some(card => card && !card.faceDown && ids.includes(String(card.id)))) return;
  let chatter = chatterSessions.get(actor);
  if(!chatter){chatter={used:new Set(),nextAt:0};chatterSessions.set(actor,chatter);}
  const key = message.characterKey + ':' + message.index, now = Date.now();
  if(now < chatter.nextAt || chatter.used.has(key)) return;
  chatter.used.add(key);chatter.nextAt=now+60000;
  const event={kind:'idle-chatter',matchId:session.matchId,characterKey:message.characterKey,index:message.index};
  const visibleSeats = new Map();
  const liveIids = new Set(state.board.flat(3)
    .filter(card => card && !card.faceDown && ids.includes(String(card.id)))
    .map(card => String(card.iid)));
  for(const peers of matchSockets.get(session.matchId)?.values() || []){
    for(const peer of peers){
      const seat = peer.authorityV3Session?.playerIndex;
      if(!Number.isInteger(seat)) continue;
      if(!visibleSeats.has(seat)){
        const projected = state.fourPlayer?actor.snapshotForPlayer(seat).state:projectStateForPlayer(state, seat);
        visibleSeats.set(seat, projected.board.flat(3).some(card => card && !card.faceDown
          && ids.includes(String(card.id)) && liveIids.has(String(card.iid))));
      }
      if(visibleSeats.get(seat)) send(peer,event);
    }
  }
}

async function handleSocketMessage(ws, message){
  if(message.kind === 'hello'){
    if(Number(message.protocolVersion) !== 3) throw new Error('protocolVersion 3 is required');
    if(BETA_MODE && !phase7ClientVersionCompatible(message.clientVersion)){
      throw new Error('compatible Phase 7 client version is required');
    }
    const credential = manager.authenticate(message.matchId, message.playerId, message.token);
    if(!credential) throw new Error('match authentication failed');
    const actor = manager.actor(message.matchId);
    if(!actor) throw new Error('match not found');
    ws.authorityDeltaEncode=Array.isArray(message.capabilities) && message.capabilities.includes('view-delta-v1') ? createDeltaEncoder() : null;
    register(ws, {
      matchId:String(message.matchId),
      playerId:String(message.playerId),
      playerIndex:Number(credential.seat)
    });
    // Keep the durable delivery so retries after a successful handshake can
    // resume this match. The enter route discards completed/stale deliveries.
    send(ws, {
      kind:'hello-ok',
      protocolVersion:3,
      matchId:String(message.matchId),
      playerId:String(message.playerId),
      playerIndex:actor.state.fourPlayer?(Number(credential.seat)===3?1:0):Number(credential.seat)
    });
    settleTurnClock(actor.state.matchId);
    send(ws, withTurnClock(actor.state.matchId,actor.snapshotForPlayer(Number(credential.seat))));
    scheduleAuthorityTimers(actor);
    return;
  }
  const session = ws.authorityV3Session;
  if(!session) throw new Error('hello is required before commands');
  if(message.kind === 'idle-chatter'){relayChatter(session,message);return;}
  if(message.kind !== 'command') throw new Error('unknown v3 message kind');
  const actor = manager.actor(session.matchId);
  if(!actor) throw new Error('match not found');
  if(actor.state.aiTakeoverSeats?.includes(Number(session.playerIndex))){
    send(ws,{kind:'rejected',rejection:{code:'AI_TAKEOVER',reason:'You forfeited this Warfront match. AI now controls your seat.'}});
    return;
  }
  const outcome = await actor.dispatch(session.playerId, message.command);
  if(outcome.idempotentReplay || !outcome.broadcasts.length){
    send(ws, outcome.response);
    return;
  }
  broadcastPrivate(session.matchId, outcome.broadcasts,message.command.type==='END_TURN');
  scheduleAuthorityTimers(actor);
}

function readFrames(ws, chunk){
  ws.authorityV3Buffer = ws.authorityV3Buffer
    ? Buffer.concat([ws.authorityV3Buffer, chunk])
    : chunk;
  while(ws.authorityV3Buffer.length >= 2){
    const buffer = ws.authorityV3Buffer;
    const opcode = buffer[0] & 0x0f;
    const masked = (buffer[1] & 0x80) !== 0;
    let length = buffer[1] & 0x7f;
    let offset = 2;
    if(length === 126){
      if(buffer.length < 4) return;
      length = buffer.readUInt16BE(2);
      offset = 4;
    }else if(length === 127){
      if(buffer.length < 10) return;
      const high = buffer.readUInt32BE(2);
      if(high !== 0) return closeSocket(ws, 1009, 'message too large');
      length = buffer.readUInt32BE(6);
      offset = 10;
    }
    if(length > MAX_MESSAGE_BYTES) return closeSocket(ws, 1009, 'message too large');
    if(masked && buffer.length < offset + 4) return;
    const mask = masked ? buffer.subarray(offset, offset + 4) : null;
    if(masked) offset += 4;
    if(buffer.length < offset + length) return;
    const payload = Buffer.from(buffer.subarray(offset, offset + length));
    ws.authorityV3Buffer = buffer.subarray(offset + length);
    if(mask){
      for(let index = 0; index < payload.length; index += 1) payload[index] ^= mask[index % 4];
    }
    if(opcode === 0x8) return closeSocket(ws);
    if(opcode === 0x9) continue;
    if(opcode !== 0x1) continue;
    let message;
    try{
      message = JSON.parse(payload.toString('utf8'));
    }catch{
      send(ws, {kind:'error', protocolVersion:3, reason:'invalid JSON'});
      continue;
    }
    Promise.resolve(handleSocketMessage(ws, message)).catch(error=>{
      send(ws, {kind:'error', protocolVersion:3, reason:String(error.message || error)});
    });
  }
}

function setCors(res){
  res.setHeader('access-control-allow-origin', '*');
  res.setHeader('access-control-allow-headers', 'authorization, content-type, x-fate-client-version, x-fate-client-session, x-fate-organic-fixture, x-fate-spectator-account-token');
  res.setHeader('access-control-allow-methods', 'GET, POST, OPTIONS');
}

function writeJson(res, status, body){
  setCors(res);
  endJsonResponse(res, status, json(body));
}

function readBody(req, maxBytes = MAX_MESSAGE_BYTES){
  return new Promise((resolve, reject)=>{
    const chunks = [];
    let length = 0;
    req.on('data', chunk=>{
      length += chunk.length;
      if(length > maxBytes){
        reject(new Error('request body is too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', ()=>{
      try{
        resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {});
      }catch{
        reject(new Error('request body is invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

const flyDataApi = process.env.FATE_FLY_DATA_API_ENABLED === '1'
  ? createFlyDataApi({readBody:req=>readBody(req, 2 * 1024 * 1024), writeJson, resolveMatchState:id=>manager.actors.get(id)?.state || manager.store.latestStoredState(id), authenticateMatch:(...args)=>manager.authenticate(...args),recoverDisconnectedMatch:id=>{
      const actor=manager.actors.get(id);if(!actor||actor.state.outcome)return;
      for(const [seat,player] of actor.state.players.entries()){
        if(actor.state.warfrontAiSeats?.includes(seat))continue;
        if((matchSockets.get(id)?.get(player.id)?.size||0)===0)scheduleDisconnectForfeit(id,player.id);
      }
    }})
  : {handle:async()=>false, flush:()=>{}, counts:()=>null};

function bearer(req){
  const match = String(req.headers.authorization || '').match(/^Bearer\s+(.+)$/i);
  return match ? match[1] : '';
}

const fourPlayerLobbies=new FourPlayerLobbies({
  isMatchEnded:matchId=>!!manager.actor(matchId)?.state.outcome,
  validateDeck:ids=>{manager.validateDeckIds(ids);return true;},
  async startMatch(room){
    const matchId='HEADMASTER_'+Date.now().toString(36)+'_'+crypto.randomBytes(5).toString('hex');
    const players=room.seats.map((seat,index)=>!seat?{id:matchId+':empty:'+index,kind:'empty',name:'Empty seat',deckIds:[]}:({id:seat.playerId,kind:seat.kind,name:seat.name,
      photoURL:seat.photoURL,rankElo:seat.rankElo,
      deckIds:room.randomized?campaignDeck():(seat.kind==='ai'?warfrontAiDeck({id:matchId+':'+index,elo:seat.rankElo}):seat.deckIds)}));
    const settings=resolvePhase7GameSettings({},matchId);
    const result=manager.createMatch({matchId,seed:matchId,mode:'headmasters-challenge',players,requireTurnChoice:true,hostId:room.hostId,doubleHeadmasterDeck:true,
      landscapeId:settings.resolvedLandscapeId,gameSettings:settings,turnTimerSeconds:settings.turnTimerSeconds});
    for(const player of players)if(player.kind==='human'){
      const credential=betaCredentialFor(result,player.id);
      betaDeliveries.set(player.id,credential);store.upsertBetaMatchmakingDelivery(player.id,credential);
    }
    scheduleAuthorityTimers(manager.actor(matchId));
    return result;
  }
});
const campaignCatalog=createRequire(import.meta.url)('../fate-card-catalog.js').getCardCatalog().cards;
const campaignEligible=new Set(multiplayerEligibleCardIds());
const campaignCards=campaignCatalog.filter(card=>!card.deckToken && campaignEligible.has(String(card.id)) && !card.retired && !card.temporarilyDisabled);
function campaignDeck(options){
  const deck=randomDeckRules.buildRandomizedDeck(campaignCards,SUPPORT_COMPANY_CATEGORIES,()=>crypto.randomInt(0x1000000)/0x1000000,options);
  if(!deck)throw new Error('A randomized deck is unavailable for the current card catalog.');
  return deck;
}

const campaigns=new Campaigns({starPool:campaignCards.filter(c=>c.rarity==='star').map(c=>String(c.id)),characterPool:campaignCatalog.filter(c=>c.cinematicPortrait||c.pfpId).map(c=>({name:c.name,photoURL:c.cinematicPortrait||('pfp/pfp'+c.pfpId+'.png')})),db:store.db,cardPool:campaignCards.map(c=>String(c.id)),makeDeck:()=>campaignDeck({includeStar:false}),
  readBattle:id=>{
    const state=manager.actor(id)?.state;
    return state?.outcome?{...state,campaignSpeed:clockUsage(id).campaignSpeed}:state;
  },
  startBattle(run){
    const matchId='CAMPAIGN_'+run.id+'_'+run.stage+'_'+run.attempt;
    const players=run.party.map((member,index)=>member?{id:member.id,name:member.name,photoURL:member.photoURL,rankElo:member.rankElo,kind:'human',deckIds:member.deck}:{id:'campaign-empty-'+index,name:'Empty seat',kind:'empty',deckIds:[]});
    players.push({id:'campaign-headmaster',name:run.stages[run.stage].bossCharacterName||run.stages[run.stage].name+' Guardian',photoURL:run.stages[run.stage].bossPhotoURL,kind:'ai',rankElo:600+run.stage*100,deckIds:campaignBossDeck(run.stages[run.stage].bossDeckId||('boss-'+String(run.stage+1).padStart(2,'0')))});
    const settings=resolvePhase7GameSettings({},matchId);
    const stage=run.stages[run.stage];
    const result=manager.createMatch({matchId,seed:matchId,mode:'headmasters-challenge',players,hostId:run.hostId,requireTurnChoice:true,doubleHeadmasterDeck:false,landscapeId:stage.landscapeId||['igb1','igb3','igb4','igb2','igb5','igb6','igb7','igb8'][run.stage%8],gameSettings:settings,turnTimerSeconds:settings.turnTimerSeconds,
      campaign:{id:run.id,stage:run.stage,offset:run.offset||0,fatePercent:stage.fatePercent,buff:stage.buff,style:stage.style,bossDeckId:stage.bossDeckId,outpost:run.party.reduce((n,p)=>n+3*(p?.assets?.outpost||0),0),extraHands:run.party.map(p=>(p?.assets?.handPlus||0)+(p?.nextBuffs?.includes('hand')?3:0)),zoneBonus:10*run.party.filter(p=>p?.nextBuffs?.includes('fate')).length,partyMorale:200+run.party.filter(Boolean).reduce((n,p)=>n+5*(p.assets?.spirit||0)+p.wards*10+(p.nextBuffs?.includes('morale')?30:0),0)}});
    for(const member of run.party.filter(Boolean))scheduleDisconnectForfeit(matchId,member.id,true);
    scheduleAuthorityTimers(manager.actor(matchId));return result;
  }
});
// Restore join deadlines after maintenance, including parties with no open sockets.
for(const row of store.db.prepare("SELECT state_json FROM campaigns WHERE json_extract(state_json,'$.phase')='battle'").all()){
  const run=JSON.parse(row.state_json);
  if(!run.battle)continue;
  const actor=manager.actor(run.battle.matchId);
  if(!actor)continue;
  if(actor.state.outcome)campaigns.settleMatch(actor.state);
  else for(const p of run.party.filter(Boolean))scheduleDisconnectForfeit(run.battle.matchId,p.id,true);
}
const server = http.createServer(async (req, res)=>{
  try{
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    if(req.method === 'OPTIONS'){
      setCors(res);
      res.writeHead(204);
      res.end();
      return;
    }
    if(BETA_MODE && /^\/v3\/beta\/campaigns(?:\/|$)/.test(url.pathname)){
      if(!phase7ClientCompatible(req)){writeJson(res,426,{ok:false,error:'Update the game client.'});return;}
      const identity=await phase7Identity(req);
      if(!identity){writeJson(res,401,{ok:false,error:'A campaign identity is required.'});return;}
      const parts=url.pathname.slice('/v3/beta/campaigns'.length).split('/').filter(Boolean);
      try{
        let result;
        if(req.method==='GET'&&!parts.length)result={openCampaigns:campaigns.openCampaigns(identity.uid),campaigns:campaigns.list(identity.uid),leaderboard:campaigns.leaderboard()};
        else if(req.method==='GET'&&parts.length===1)result=campaigns.get(identity.uid,parts[0]);
        else if(req.method==='POST'){
          const body=await readBody(req,65536);
          if(!parts.length)result=campaigns.create(identity.uid,body);
          else if(parts.length===2&&parts[1]==='join')result=campaigns.join(identity.uid,parts[0],body);
          else if(parts.length===2&&parts[1]==='action')result=campaigns.action(identity.uid,parts[0],body);
          else throw Error('Unknown campaign route.');
        }else throw Error('Unknown campaign route.');
        writeJson(res,200,{ok:true,...result});
      }catch(error){writeJson(res,400,{ok:false,error:error.message});}
      return;
    }
    if(BETA_MODE && url.pathname.startsWith('/v3/beta/four-player/lobbies')){
      if(!phase7ClientCompatible(req)){writeJson(res,426,{ok:false,error:'Update the game client.'});return;}
      const identity=await phase7Identity(req);
      if(!identity){writeJson(res,401,{ok:false,error:'A client session is required.'});return;}
      const tail=url.pathname.slice('/v3/beta/four-player/lobbies'.length).split('/').filter(Boolean);
      try{
        let result;
        if(req.method==='GET' && !tail.length)result={rooms:fourPlayerLobbies.list(identity.uid,url.searchParams.has('randomized')?url.searchParams.get('randomized')==='true':undefined)};
        else if(req.method==='GET' && tail.length===1)result=fourPlayerLobbies.get(identity.uid,tail[0]);
        else if(req.method==='POST'){
          const body=await readBody(req,65536);
          if(!tail.length)result=fourPlayerLobbies.create(identity.uid,body);
          else if(tail.length===2 && tail[1]==='join')result=fourPlayerLobbies.join(identity.uid,tail[0],body);
          else if(tail.length===2 && tail[1]==='action')result=await fourPlayerLobbies.action(identity.uid,tail[0],body);
          else throw new Error('Unknown lobby route.');
        }else throw new Error('Unknown lobby route.');
        writeJson(res,200,{ok:true,...result});
      }catch(error){writeJson(res,400,{ok:false,error:error.message});}
      return;
    }
    if(['GET', 'HEAD'].includes(String(req.method || '')) && url.pathname === OFFICIAL_INSTALLER_PATH){
      res.writeHead(302, {
        location:LATEST_INSTALLER_URL,
        'cache-control':'no-store',
        'content-disposition':'attachment; filename="Fates-Entwined-Installer.exe"'
      });
      res.end();
      return;
    }
    if(req.method === 'GET' && url.pathname === '/health'){
      writeJson(res, 200, {
        ok:true,
        service:'fates-authoritative-v3',
        isolated:true,
        flag:BETA_MODE
          ? 'FATE_SERVER_AUTHORITATIVE_V3_PHASE7_BETA_ENABLED'
          : 'FATE_SERVER_AUTHORITATIVE_V3_ENABLED',
        protocolVersion:3,
        phase7Beta:BETA_MODE,
        matchmakingMode:BETA_MODE ? 'freeplay-and-challenger' : 'test-prototype',
        requiredClientVersion:BETA_MODE ? PHASE7_CLIENT_VERSION : null,
        compatibleClientVersions:BETA_MODE ? [...PHASE7_COMPATIBLE_CLIENT_VERSIONS] : [],
        buildId:BETA_MODE ? PHASE7_BUILD_ID : null,
        matchesPath:MATCHES_PATH,
        socketPath:SOCKET_PATH,
        authenticatedMatchmaking:false,
        fourPlayerMatches:true,
        fourPlayerReconnectGraceMs:Math.max(DISCONNECT_FORFEIT_MS,60000),
        matchmakingIdentityMode:BETA_MODE ? 'client-session' : null,
        queuedPlayers:BETA_MODE ? betaQueue.size : 0,
        queuedPlayersByMode:BETA_MODE ? [...betaQueue.values()].reduce((counts, entry)=>{
          const mode = entry?.queueMode === 'ranked' ? 'challenger' : entry?.queueMode === 'warfront' ? 'warfront' : 'freeplay';
          counts[mode] = Number(counts[mode] || 0) + 1;
          return counts;
        }, {freeplay:0, challenger:0, warfront:0}) : null,
        queueStaleMs:BETA_MODE ? PHASE7_QUEUE_STALE_MS : null,
        disconnectForfeitMs:BETA_MODE ? DISCONNECT_FORFEIT_MS : null,
        matchJoinGraceMs:BETA_MODE ? MATCH_JOIN_GRACE_MS : null,
        engineVersion:ENGINE_VERSION,
        rulesetVersion:RULESET_VERSION,
        testMatches:ALLOW_TEST_MATCHES,
        activeSockets:sockets.size,
        promptTimeoutMs:PROMPT_TIMEOUT_MS > 0 ? PROMPT_TIMEOUT_MS : null,
        lonePineTurnTimeoutMs:30000,
        flyDataApi:process.env.FATE_FLY_DATA_API_ENABLED === '1',
        flyData:flyDataApi.counts()
      });
      return;
    }
    if(await flyDataApi.handle(req, res, url)) return;
    if(req.method === 'POST' && url.pathname === MATCHES_PATH){
      if(BETA_MODE && !ALLOW_TEST_MATCHES){
        writeJson(res, 404, {ok:false, error:'public beta matches are created by authenticated matchmaking only'});
        return;
      }
      if(ADMIN_TOKEN && bearer(req) !== ADMIN_TOKEN){
        writeJson(res, 403, {ok:false, error:'admin token is required'});
        return;
      }
      if(BETA_MODE && !phase7ClientCompatible(req)){
        writeJson(res, 426, {ok:false, error:'compatible Phase 7 client version is required'});
        return;
      }
      const body = await readBody(req, 2 * 1024 * 1024);
      if(BETA_MODE && String(body.mode || '') !== 'unranked'){
        writeJson(res, 400, {ok:false, error:'Phase 7 beta creates unranked matches only'});
        return;
      }
      const result = manager.createMatch(body);
      writeJson(res, 201, {ok:true, ...result});
      return;
    }
    if(BETA_MODE && url.pathname === '/v3/beta/matchmaking/enter' && req.method === 'POST'){
      pruneStaleBetaQueue();
      if(!phase7ClientCompatible(req)){
        writeJson(res, 426, {ok:false, error:'compatible Phase 7 client version is required'});
        return;
      }
      const identity = await phase7Identity(req);
      if(!identity){
        writeJson(res, 401, {ok:false, error:'valid client session is required'});
        return;
      }
      const queuePlayerId = phase7QueuePlayerId(req, identity);
      migrateLegacyBetaQueueIdentity(identity, queuePlayerId);
      const body = await readBody(req, 2 * 1024 * 1024);
      let pendingDelivery = betaDeliveries.get(queuePlayerId) || betaDeliveries.get(identity.uid) || null;
      if(pendingDelivery){
        const pendingMatch = manager.actor(pendingDelivery.matchId)?.state;
        const requestedMode = ['ranked','warfront'].includes(String(body.queueMode || '')) ? String(body.queueMode) : 'freeplay';
        const requestedWarfrontKey = requestedMode === 'warfront' ? String(body.matchmakingKey || '') : '';
        const deliveryIsCurrent = pendingMatch
          && !pendingMatch.outcome
          // An explicit new queue request after play must not be redirected
          // into an earlier game. Status polling still delivers the original
          // credential during the initial connection handshake.
          && Number(pendingMatch.revision || 0) === 0
          && String(pendingDelivery.queueMode || 'freeplay') === requestedMode
          && (requestedMode !== 'warfront' || String(pendingMatch.warfrontMatchmakingKey || '') === requestedWarfrontKey);
        if(!deliveryIsCurrent){
          betaDeliveries.delete(queuePlayerId);
          betaDeliveries.delete(identity.uid);
          store.deleteBetaMatchmakingDelivery(queuePlayerId);
          store.deleteBetaMatchmakingDelivery(identity.uid);
          pendingDelivery = null;
        }
      }
      if(pendingDelivery){
        writeJson(res, 200, {ok:true, status:'matched', credential:pendingDelivery});
        return;
      }
      let warfrontAccountUid=identity.uid;
      if(body.queueMode==='warfront'&&req.headers['x-fate-spectator-account-token']){
        warfrontAccountUid=await flyDataApi.verifiedUid({...req,headers:{...req.headers,authorization:'Bearer '+req.headers['x-fate-spectator-account-token']}});
      }
      const requestedTestPool = String(body.testPool || '');
      const organicFixtureIdentity = PHASE7_ALLOW_ORGANIC_TEST_FIXTURES
        && phase7OrganicFixtureIdentity(req, identity, requestedTestPool);
      let deckIds;
      try{
        deckIds = manager.validateDeckIds(body.deckIds, {organicFixture:organicFixtureIdentity});
      }catch(error){
        writeJson(res, 400, {ok:false, error:String(error.message || error)});
        return;
      }
      const validRequestedTestPool = /^[A-Za-z0-9_.:@-]{1,80}$/.test(requestedTestPool);
      const testPool = organicFixtureIdentity
        ? (validRequestedTestPool ? requestedTestPool : `fixture:${identity.uid}`.slice(0, 80))
        : '';
      const queued = {
        uid:queuePlayerId,
        authUid:warfrontAccountUid,
        name:String(body.name || identity.uid).slice(0, 80),
        photoURL:normalizeMultiplayerPhoto(body.photoURL),
        rankElo:Math.max(0, Math.round(Number(body.rankElo) || 600)),
        deckIds,
        queueMode:['ranked','warfront'].includes(String(body.queueMode || '')) ? String(body.queueMode) : 'freeplay',
        matchmakingKey:String(body.queueMode || '') === 'warfront' && /^[A-Za-z0-9_.:@|-]{3,180}$/.test(String(body.matchmakingKey || '')) ? String(body.matchmakingKey) : '',
        organicFixture:organicFixtureIdentity,
        gameSettings:normalizePhase7GameSettings(body.gameSettings, body.landscapeId),
        testOpeningCardIds:organicFixtureIdentity && Array.isArray(body.testOpeningCardIds)
          ? body.testOpeningCardIds.map(String).filter(id=>deckIds.includes(id)).slice(0, 4)
          : [],
        testDeckCardIds:organicFixtureIdentity && Array.isArray(body.testDeckCardIds)
          ? body.testDeckCardIds.map(String).filter(id=>deckIds.includes(id)).slice(0, 2)
          : [],
        testDeckTopCardIds:organicFixtureIdentity && Array.isArray(body.testDeckTopCardIds)
          ? body.testDeckTopCardIds.map(String).filter(id=>deckIds.includes(id)).slice(0, 2)
          : [],
        testRules:organicFixtureIdentity && body.testRules?.zeroReinforcementCost === true
          ? {zeroReinforcementCost:true}
          : null,
        testPool,
        joinedAt:Date.now(),
        lastSeenAt:Date.now()
      };
      if(queued.queueMode === 'warfront' && !queued.matchmakingKey){
        writeJson(res, 400, {ok:false, error:'Warfront matchmaking requires a valid campaign matchup key'});
        return;
      }
      if(queued.queueMode==='warfront'&&!flyDataApi?.warfrontCanQueue(queued.matchmakingKey)){writeJson(res,409,{ok:false,error:'Warfront post is unavailable or your three campaign matches are complete'});return;}
      betaQueue.set(queuePlayerId, queued);
      store.upsertBetaMatchmakingEntry(queued);
      const matched = completeBetaQueueMatch(queued);
      if(!matched){
        writeJson(res, 202, {ok:true, status:'waiting'});
        return;
      }
      writeJson(res, 200, {ok:true, status:'matched', credential:matched.ownCredential});
      return;
    }
    if(BETA_MODE && url.pathname === '/v3/beta/matchmaking/status' && req.method === 'GET'){
      pruneStaleBetaQueue();
      if(!phase7ClientCompatible(req)){
        writeJson(res, 426, {ok:false, error:'compatible Phase 7 client version is required'});
        return;
      }
      const identity = await phase7Identity(req);
      if(!identity){
        writeJson(res, 401, {ok:false, error:'valid client session is required'});
        return;
      }
      const queuePlayerId = phase7QueuePlayerId(req, identity);
      migrateLegacyBetaQueueIdentity(identity, queuePlayerId);
      let credential = betaDeliveries.get(queuePlayerId) || betaDeliveries.get(identity.uid) || null;
      const queued = betaQueue.get(queuePlayerId) || null;
      if(queued&&!credential){
        queued.lastSeenAt = Date.now();
        if(queued.queueMode==='warfront'&&!flyDataApi?.warfrontCanQueue(queued.matchmakingKey)){writeJson(res,409,{ok:false,error:'Warfront post is unavailable or your three campaign matches are complete'});return;}
        betaQueue.set(queuePlayerId, queued);
        store.touchBetaMatchmakingEntry(queuePlayerId, queued.lastSeenAt);
        const matched = completeBetaQueueMatch(queued);
        if(matched) credential = matched.ownCredential;
      }
      writeJson(res, 200, {
        ok:true,
        status:credential ? 'matched' : (queued ? 'waiting' : 'idle'),
        ...(credential ? {credential} : {})
      });
      return;
    }
    if(BETA_MODE && url.pathname === '/v3/beta/matchmaking/leave' && req.method === 'POST'){
      const identity = await phase7Identity(req);
      if(!identity){
        writeJson(res, 401, {ok:false, error:'valid client session is required'});
        return;
      }
      const queuePlayerId = phase7QueuePlayerId(req, identity);
      migrateLegacyBetaQueueIdentity(identity, queuePlayerId);
      betaQueue.delete(queuePlayerId);
      store.deleteBetaMatchmakingEntry(queuePlayerId);
      writeJson(res, 200, {ok:true, status:'idle'});
      return;
    }
    const spectatorSnapshotMatch = BETA_MODE
      ? url.pathname.match(/^\/v3\/beta\/matches\/([^/]+)\/spectator-snapshot$/)
      : null;
    if(req.method === 'GET' && spectatorSnapshotMatch){
      if(!phase7ClientCompatible(req)){
        writeJson(res, 426, {ok:false, error:'compatible Phase 7 client version is required'});
        return;
      }
      const identity = await phase7Identity(req);
      if(!identity){
        writeJson(res, 401, {ok:false, error:'valid client session is required'});
        return;
      }
      const matchId = decodeURIComponent(spectatorSnapshotMatch[1]);
      const actor = manager.actor(matchId);
      if(!actor){
        writeJson(res, 404, {ok:false, error:'match not found'});
        return;
      }
      const spectatorPlayerId=phase7QueuePlayerId(req,identity);
      let spectatorUid=identity.uid;
      if(req.headers['x-fate-spectator-account-token']){
        spectatorUid=await flyDataApi.verifiedUid({...req,headers:{...req.headers,authorization:'Bearer '+req.headers['x-fate-spectator-account-token']}});
      }
      const teammateIndex=flyDataApi.warfrontSpectatorSeat?.(matchId,spectatorUid,spectatorPlayerId);
      const requestedPerspective=Number(url.searchParams.get('perspective'))===1?1:0;
      const {perspective,handSeat}=warfrontSpectatorPerspective(actor.state,teammateIndex,requestedPerspective);
      const snapshot=spectatorSnapshotResponse(actor, {perspective,handSeat}, url.searchParams.get('since'));
      // The clock keeps moving between board revisions, including during a picker.
      writeJson(res, 200, {...snapshot,turnClock:turnClockMessage(actor)});
      return;
    }
    const snapshotMatch = BETA_MODE
      ? url.pathname.match(/^\/v3\/beta\/matches\/([^/]+)\/snapshot$/)
      : url.pathname.match(/^\/v3\/matches\/([^/]+)\/snapshot$/);
    if(req.method === 'GET' && snapshotMatch){
      if(BETA_MODE && !phase7ClientCompatible(req)){
        writeJson(res, 426, {ok:false, error:'compatible Phase 7 client version is required'});
        return;
      }
      const matchId = decodeURIComponent(snapshotMatch[1]);
      const playerId = String(url.searchParams.get('playerId') || '');
      const credential = manager.authenticate(matchId, playerId, bearer(req));
      if(!credential){
        writeJson(res, 403, {ok:false, error:'match authentication failed'});
        return;
      }
      const actor = manager.actor(matchId);
      if(!actor){
        writeJson(res, 404, {ok:false, error:'match not found'});
        return;
      }
      writeJson(res, 200, {ok:true, ...actor.snapshotForPlayer(Number(credential.seat))});
      return;
    }
    if(await serveGame(req, res, url.pathname)) return;
    writeJson(res, 404, {ok:false, error:'not found'});
  }catch(error){
    const queueRequest = BETA_MODE && String(req.url || '').startsWith('/v3/beta/matchmaking/');
    console.error(`authoritative v3 request failed (${req.method} ${req.url}):`, error);
    // Unexpected failures here can be temporary (for example a busy or full
    // SQLite volume). A 4xx makes the client abandon its waiting queue seat.
    writeJson(res, queueRequest ? 503 : 400, {
      ok:false,
      error:queueRequest ? 'Matchmaking temporarily unavailable; retrying is safe' : String(error.message || error)
    });
  }
});

server.on('upgrade', (req, socket)=>{
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  if(url.pathname !== SOCKET_PATH){
    socket.destroy();
    return;
  }
  const key = req.headers['sec-websocket-key'];
  if(!key){
    socket.destroy();
    return;
  }
  const accept = crypto.createHash('sha1')
    .update(String(key) + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11')
    .digest('base64');
  socket.write([
    'HTTP/1.1 101 Switching Protocols',
    'Upgrade: websocket',
    'Connection: Upgrade',
    `Sec-WebSocket-Accept: ${accept}`,
    '',
    ''
  ].join('\r\n'));
  socket.authorityV3Buffer = Buffer.alloc(0);
  sockets.add(socket);
  socket.on('data', chunk=>readFrames(socket, chunk));
  socket.on('close', ()=>unregister(socket));
  socket.on('end', ()=>unregister(socket));
  socket.on('error', ()=>unregister(socket));
});

const pingTimer = setInterval(()=>{
  for(const socket of sockets){
    try{
      send(socket, {kind:'ping', protocolVersion:3, time:Date.now()});
      const matchId = socket.authorityV3Session?.matchId;
      const actor = matchId ? manager.actor(matchId) : null;
      if(actor) send(socket, turnClockMessage(actor));
    }catch(error){
      console.error('authoritative v3 heartbeat failed:', error);
      closeSocket(socket, 1011, 'heartbeat failed');
    }
  }
}, 45000);
pingTimer.unref?.();

function shutdown(){
  shuttingDown = true;
  try{ flyDataApi.flush(); }catch(error){ console.error('Fly data flush failed during shutdown:', error); }
  clearInterval(pingTimer);
  for(const timer of promptTimers.values()) clearTimeout(timer);
  promptTimers.clear();
  for(const timer of turnTimers.values()) clearTimeout(timer?.timer);
  turnTimers.clear();
  for(const timer of disconnectForfeitTimers.values()) clearTimeout(timer);
  disconnectForfeitTimers.clear();
  for(const socket of sockets) closeSocket(socket, 1001, 'server restarting');
  server.close(()=>{
    store.close();
    process.exit(0);
  });
}

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);

server.listen(PORT, HOST, ()=>{
  console.log(`Fates authoritative v3 listening on http://${HOST}:${PORT}`);
});
