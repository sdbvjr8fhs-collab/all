import { PLAYERS, SPORTS_CONFIG, getCharacter, getPlayersBySport } from "./players.js";
import {
  isDemoMode, ensureSignedIn, createRoom, joinRoom, listenRoom, listenOwnJoinRequest,
  listenHostRequests, listenHostLeaves, hostAcceptJoin, hostAddAI,
  setChoice, setReady, setInput, hostStartMatch, hostSetGameState,
  hostFinishMatch, hostRematch, saveMatchResult, hostRemovePlayer, requestLeave, hostTryClaim,
  hostHandleDisconnected, clearPresence
} from "./firebase.js";

const $ = (id) => document.getElementById(id);
const ui = {
  lobby: $("lobby-screen"), room: $("room-screen"), game: $("game-screen"),
  notice: $("notice"), connection: $("connection-pill"), name: $("name-input"),
  sport: $("sport-select"), mode: $("mode-select"),
  codeInput: $("room-code-input"), codeLabel: $("room-code-label"), roomStatus: $("room-status"),
  blueSlot: $("blue-slot"), redSlot: $("red-slot"), character: $("character-select"),
  ready: $("ready-button"), addAI: $("add-ai-button"), aiTeamField: $("ai-team-field"), aiTeam: $("ai-team-select"),
  aiDifficultyField: $("ai-difficulty-field"), aiDifficulty: $("ai-difficulty-select"), start: $("start-button"),
  blueScore: $("blue-score"), redScore: $("red-score"), spLabel: $("sp-label"),
  spFill: $("sp-fill"), skill: $("skill-button"), result: $("result-banner"), canvas: $("court"),
  characterDetail: $("character-detail"), characterAvatar: $("character-avatar"), statsRadar: $("stats-radar"),
  rule: $("sport-rule"), prompt: $("game-prompt"), help: $("game-help"), actions: $("game-actions"),
  resultScreen: $("result-screen"), resultTitle: $("result-title"), resultScore: $("result-score"), mvpSummary: $("mvp-summary"),
  rematch: $("rematch-button"), resultLobby: $("result-lobby-button"),
  gameLabel: document.querySelector(".versus"), teamStatus: $("game-team-status")
};

let uid = null;
let roomCode = null;
let mySlot = null;
let isHost = false;
let roomState = { players: {}, choices: {}, ready: {}, presence: {}, inputs: {}, gameState: null };
let stopRoom = null;
let stopOwnRequest = null;
let stopHostRequests = null;
let stopHostLeaves = null;
let game = null;
let selectedSport = "tableTennis";
let selectedMode = "1v1";
let selectedCharacterId = PLAYERS.tableTennis[0].id;
let characterRosterSport = selectedSport;
let gameModule = null;
let gameModuleSport = null;
let loadingGame = false;
let inputDirection = 0;
let skillTimestamp = 0;
let actionSequence = 0;
let lastWriteBusy = false;
let finishRequested = false;
let processingRequests = new Set();
let processingLeaves = new Set();
let disconnectCleanupBusy = false;
let disconnectTimer = 0;
const disconnectedSince = new Map();
const playerCleanupTimers = new Map();
let gameStatusSeen = "";
let lastScoreSignature = "";

function playScoreEffect() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    const context = new AudioContextClass();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "triangle";
    oscillator.frequency.value = 720;
    gain.gain.setValueAtTime(0.035, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.12);
    oscillator.connect(gain); gain.connect(context.destination);
    oscillator.start(); oscillator.stop(context.currentTime + 0.12);
    oscillator.onended = () => context.close();
  } catch {}
}

selectedSport = ui.sport.value || selectedSport;
selectedMode = ui.mode.value || selectedMode;

function renderSportRule() {
  const config = SPORTS_CONFIG[selectedSport];
  ui.rule.textContent = config ? `賽制：${config.format}` : "";
  for (const card of document.querySelectorAll(".sport-card")) {
    const active = card.dataset.sport === selectedSport;
    card.classList.toggle("active", active);
    card.setAttribute("aria-pressed", String(active));
  }
}

function renderModeOptions(sport, preferredMode = "") {
  const modes = SPORTS_CONFIG[sport]?.modes ?? ["1v1"];
  ui.mode.replaceChildren();
  for (const mode of modes) {
    const option = document.createElement("option");
    option.value = mode;
    option.textContent = mode === "1v1" ? "單打 1v1" : mode === "2v2" ? "雙打 2v2" : "團隊 3v3";
    ui.mode.append(option);
  }
  selectedMode = modes.includes(preferredMode) ? preferredMode : modes[0];
  ui.mode.value = selectedMode;
}

renderSportRule();

function refreshCharacterOptions(sport, preferredId = "") {
  const roster = getPlayersBySport(sport);
  characterRosterSport = sport;
  ui.character.replaceChildren();
  for (const player of roster) {
    const option = document.createElement("option");
    option.value = player.id;
    option.textContent = `${player.name} · ${player.role} · ${player.skill.name}`;
    ui.character.append(option);
  }
  selectedCharacterId = roster.some((player) => player.id === preferredId) ? preferredId : roster[0]?.id;
  if (selectedCharacterId) ui.character.value = selectedCharacterId;
  renderCharacterDetail();
}

function renderCharacterDetail() {
  const player = getCharacter(selectedCharacterId);
  if (!player) {
    ui.characterDetail.textContent = "選擇角色後顯示定位與招式。";
    ui.characterAvatar.textContent = "";
    ui.statsRadar.replaceChildren();
    return;
  }
  ui.characterDetail.textContent = `${player.name}｜${player.role}｜被動：${player.passive.name}（${player.passive.effect}）｜必殺：${player.skill.name}（${player.skill.effect}）｜SP ${player.spRate.toFixed(2)}×`;
  ui.characterAvatar.textContent = `${player.avatar.number}\n${player.avatar.initials}`;
  ui.characterAvatar.style.background = `linear-gradient(145deg, ${player.avatar.color}, ${player.avatar.color}bb)`;
  ui.characterAvatar.style.borderColor = player.avatar.accent;
  renderStatsRadar(player);
}

function renderStatsRadar(player) {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 220 190");
  const center = { x: 110, y: 92 };
  const labels = [["power", "力量"], ["speed", "速度"], ["control", "控球"], ["defense", "防守"], ["spin", "技巧"]];
  const point = (index, value) => {
    const angle = -Math.PI / 2 + index * (Math.PI * 2 / labels.length);
    const radius = 58 * value / 100;
    return [center.x + Math.cos(angle) * radius, center.y + Math.sin(angle) * radius];
  };
  for (const level of [0.35, 0.7, 1]) {
    const ring = document.createElementNS(ns, "polygon");
    ring.setAttribute("points", labels.map((_, index) => point(index, level * 100).join(",")).join(" "));
    ring.setAttribute("class", "radar-grid");
    svg.append(ring);
  }
  const values = document.createElementNS(ns, "polygon");
  values.setAttribute("points", labels.map(([key], index) => point(index, player.stats[key]).join(",")).join(" "));
  svg.append(values);
  labels.forEach(([key, label], index) => {
    const text = document.createElementNS(ns, "text");
    const angle = -Math.PI / 2 + index * (Math.PI * 2 / labels.length);
    text.setAttribute("x", String(center.x + Math.cos(angle) * 82));
    text.setAttribute("y", String(center.y + Math.sin(angle) * 82 + 4));
    text.setAttribute("text-anchor", "middle");
    text.textContent = `${label} ${player.stats[key]}`;
    svg.append(text);
  });
  ui.statsRadar.replaceChildren(svg);
}

refreshCharacterOptions(selectedSport, selectedCharacterId);

function showOnly(screen) {
  for (const target of [ui.lobby, ui.room, ui.game, ui.resultScreen]) target.classList.add("hidden");
  screen.classList.remove("hidden");
}

function showNotice(message, isError = false) {
  ui.notice.textContent = message;
  ui.notice.style.color = isError ? "#ff8a8a" : "";
}

function cleanName() {
  const name = ui.name.value.trim().replace(/[\u0000-\u001f\u007f]/g, "").slice(0, 20);
  return name || "球員";
}

function currentPlayer() {
  if (!mySlot) return null;
  return roomState.players?.[mySlot] ?? null;
}

function updateRole() {
  const nextHost = roomState.meta?.hostId === uid;
  if (nextHost !== isHost) {
    isHost = nextHost;
    for (const element of [ui.addAI, ui.aiTeamField, ui.aiDifficultyField]) element.classList.toggle("hidden", !isHost || roomState.meta?.status !== "waiting");
    ui.start.classList.toggle("hidden", !isHost || roomState.meta?.status !== "waiting");
    if (game) game.setAuthority(isHost);
    if (isHost) attachHostListeners();
    else detachHostListeners();
  }
}

function setText(element, value) { element.textContent = String(value ?? ""); }

function mvpScore(stats = {}, sport = "") {
  if (sport === "golf") return (stats.actionsCorrect ?? 0) - (stats.strokes ?? 0);
  return (stats.points ?? 0) + (stats.assists ?? 0) * 2 + (stats.blocks ?? 0) * 2 + (stats.steals ?? 0) + (stats.skillsUsed ?? 0) + (stats.actionsCorrect ?? 0) * 0.05;
}

function createSlotContent(player) {
  const wrap = document.createElement("div");
  wrap.className = "slot-player";
  if (!player) {
    wrap.textContent = "等待玩家";
    return wrap;
  }
  const title = document.createElement("strong");
  title.textContent = `${player.type === "ai" ? "🤖 " : ""}${player.name || "玩家"}`;
  const characterLine = document.createElement("small");
  const characterId = roomState.choices?.[player.uid]?.characterId;
  const character = characterId ? getCharacter(characterId) : null;
  characterLine.textContent = character ? `　${character.name}・${character.skill.name}` : "　尚未選角";
  const statusLine = document.createElement("small");
  const ready = player.type === "ai" || roomState.ready?.[player.uid] === true;
  statusLine.textContent = player.type === "ai" ? "　AI 已就緒" : (ready ? "　已準備" : "　尚未準備");
  wrap.append(title, characterLine, statusLine);
  return wrap;
}

function renderRoom() {
  if (!roomState.meta) return;
  const sport = roomState.meta.sport;
  if (characterRosterSport !== sport) {
    selectedSport = sport;
    ui.sport.value = sport;
    renderSportRule();
    renderModeOptions(sport, roomState.meta.mode);
    refreshCharacterOptions(sport);
  }
  const players = Object.values(roomState.players ?? {});
  const blue = players.filter((player) => player.team === "blue");
  const red = players.filter((player) => player.team === "red");
  const slots = roomState.meta.mode === "1v1" ? 2 : roomState.meta.mode === "2v2" ? 4 : 6;
  const teamCapacity = slots / 2;
  const slotCards = (teamPlayers) => [...teamPlayers.map(createSlotContent), ...Array.from({ length: Math.max(0, teamCapacity - teamPlayers.length) }, () => createSlotContent(null))];
  ui.blueSlot.replaceChildren(...slotCards(blue));
  ui.redSlot.replaceChildren(...slotCards(red));
  setText(ui.codeLabel, roomCode);
  const status = roomState.meta.status;
  const sportLabel = SPORTS_CONFIG[sport]?.label ?? sport;
  setText(ui.roomStatus, `${sportLabel} ${roomState.meta.mode}｜${status === "waiting" ? "等待玩家加入並準備" : status === "playing" ? "比賽進行中" : status === "finished" ? "比賽已結束" : "房間已關閉"}`);
  const me = currentPlayer();
  if (me) {
    const choice = roomState.choices?.[uid]?.characterId;
    if (choice) {
      selectedCharacterId = choice;
      if (ui.character.value !== choice) ui.character.value = choice;
      renderCharacterDetail();
    }
    ui.ready.textContent = roomState.ready?.[uid] ? "取消準備" : "準備好了";
    ui.ready.disabled = status !== "waiting";
  } else {
    ui.ready.disabled = true;
  }
  const full = players.length >= slots;
  const allReady = full && players.every((player) => Boolean(roomState.choices?.[player.uid]?.characterId) && (player.type === "ai" || roomState.ready?.[player.uid] === true));
  const desiredTeam = ui.aiTeam.value || "red";
  const desiredTeamFull = players.filter((player) => player.team === desiredTeam).length >= slots / 2;
  ui.addAI.disabled = full || desiredTeamFull;
  ui.start.disabled = !allReady;
  ui.aiTeamField.classList.toggle("hidden", !isHost || status !== "waiting");
  ui.aiDifficultyField.classList.toggle("hidden", !isHost || status !== "waiting");
  ui.addAI.classList.toggle("hidden", !isHost || status !== "waiting");
  ui.start.classList.toggle("hidden", !isHost || status !== "waiting");
}

function attachHostListeners() {
  if (!roomCode || stopHostRequests || !isHost) return;
  stopHostRequests = listenHostRequests(roomCode, (requests) => {
    for (const request of Object.values(requests)) {
      if (request?.status !== "pending" || processingRequests.has(request.uid)) continue;
      processingRequests.add(request.uid);
      hostAcceptJoin(roomCode, request, roomState.meta?.mode ?? "1v1")
        .catch((error) => showNotice(error.message, true))
        .finally(() => processingRequests.delete(request.uid));
    }
  }, handleFirebaseError);
  stopHostLeaves = listenHostLeaves(roomCode, (requests) => {
    for (const request of Object.values(requests)) {
      if (!request?.uid || processingLeaves.has(request.uid)) continue;
      const entry = Object.entries(roomState.players ?? {}).find(([, player]) => player.uid === request.uid);
      if (!entry) continue;
      processingLeaves.add(request.uid);
      hostRemovePlayer(roomCode, request.uid, entry[0])
        .catch((error) => showNotice(error.message, true))
        .finally(() => processingLeaves.delete(request.uid));
    }
  }, handleFirebaseError);
}

function detachHostListeners() {
  stopHostRequests?.(); stopHostRequests = null;
  stopHostLeaves?.(); stopHostLeaves = null;
  processingRequests.clear(); processingLeaves.clear();
}

function maybeClaimHost() {
  if (!roomState.meta || isHost || !roomCode) return;
  const oldHost = roomState.meta.hostId;
  if (!oldHost || roomState.presence?.[oldHost] === true || disconnectTimer) return;
  disconnectTimer = window.setTimeout(async () => {
    disconnectTimer = 0;
    if (roomState.meta?.hostId !== oldHost || roomState.presence?.[oldHost] === true) return;
    try { await hostTryClaim(roomCode, uid); }
    catch (error) { showNotice(`房主接手失敗：${error.message}`, true); }
  }, 10000);
}

function cleanDisconnectedPlayers() {
  if (!roomState.meta) return;
  for (const player of Object.values(roomState.players ?? {})) {
    if (player.type !== "human") continue;
    if (roomState.presence?.[player.uid] === true) {
      disconnectedSince.delete(player.uid);
      const timer = playerCleanupTimers.get(player.uid);
      if (timer) window.clearTimeout(timer);
      playerCleanupTimers.delete(player.uid);
      continue;
    }
    if (!disconnectedSince.has(player.uid)) disconnectedSince.set(player.uid, Date.now());
    if (!playerCleanupTimers.has(player.uid)) {
      const remaining = Math.max(0, 10000 - (Date.now() - disconnectedSince.get(player.uid)));
      playerCleanupTimers.set(player.uid, window.setTimeout(() => {
        playerCleanupTimers.delete(player.uid);
        cleanDisconnectedPlayers();
      }, remaining));
    }
  }
  if (!isHost || disconnectCleanupBusy) return;
  const elapsedByUid = Object.fromEntries(disconnectedSince);
  const hasExpired = Object.values(roomState.players ?? {}).some((player) => player.type === "human" && roomState.presence?.[player.uid] !== true && Date.now() - (disconnectedSince.get(player.uid) ?? Date.now()) >= 10000);
  if (!hasExpired) return;
  disconnectCleanupBusy = true;
  hostHandleDisconnected(roomCode, roomState.players, roomState.presence, roomState.meta.status, elapsedByUid)
    .catch((error) => showNotice(`離線玩家清理失敗：${error.message}`, true))
    .finally(() => { disconnectCleanupBusy = false; });
}

function renderGameState() {
  const state = roomState.gameState;
  if (!state) return;
  const sport = roomState.meta?.sport;
  const scoring = SPORTS_CONFIG[sport]?.scoring;
  const scoreSignature = [state.scoreBlue, state.scoreRed, state.setsBlue, state.setsRed, state.gamesBlue, state.gamesRed, state.hole, state.inning, state.penaltiesBlue, state.penaltiesRed].join(":");
  if (lastScoreSignature && scoreSignature !== lastScoreSignature) playScoreEffect();
  lastScoreSignature = scoreSignature;
  const scoreFor = (team) => {
    const score = state[team === "blue" ? "scoreBlue" : "scoreRed"] ?? 0;
    const sets = state[team === "blue" ? "setsBlue" : "setsRed"] ?? 0;
    const games = state[team === "blue" ? "gamesBlue" : "gamesRed"] ?? 0;
    if (scoring === "tennis") {
      const label = state.inTiebreak ? String(score) : (["0", "15", "30", "40", "AD"][score] ?? "0");
      return `${label}｜${games} 局｜${sets} 盤`;
    }
    if (scoring === "sets") return sport === "billiards" ? `${sets} 局｜本局 ${score} 球` : `${sets} 局｜${score} 分`;
    if (scoring === "golf") return `${score} 桿｜第 ${state.hole ?? 1} 洞`;
    if (scoring === "innings") return `${score} 分｜第 ${state.inning ?? 1} 局`;
    if (scoring === "timed") {
      const penalties = state[team === "blue" ? "penaltiesBlue" : "penaltiesRed"] ?? 0;
      return state.penaltyPhase ? `${score} 球｜點球 ${penalties}` : `${score} 球｜${state.period === 1 ? "上半場" : "下半場"}`;
    }
    return String(score);
  };
  setText(ui.blueScore, scoreFor("blue"));
  setText(ui.redScore, scoreFor("red"));
  const team = currentPlayer()?.team;
  const activeUid = team === "blue" ? state.activeBlueUid : state.activeRedUid;
  const isActive = !activeUid || activeUid === uid;
  const statusFor = (teamName) => Object.values(roomState.players ?? {})
    .filter((player) => player.team === teamName)
    .map((player) => {
      const active = player.uid === (teamName === "blue" ? state.activeBlueUid : state.activeRedUid);
      return `${player.name}${player.type === "ai" ? "（AI）" : ""}${active ? "・操作中" : "・待命"}`;
    }).join("、") || "等待加入";
  ui.teamStatus.textContent = `藍隊：${statusFor("blue")}　｜　紅隊：${statusFor("red")}`;
  const sp = team === "blue" ? state.spBlue ?? 0 : state.spRed ?? 0;
  const characterId = roomState.choices?.[uid]?.characterId;
  const character = getCharacter(characterId);
  setText(ui.spLabel, `SP ${Math.round(sp)}% · ${character?.skill?.name ?? "招式"}`);
  const config = SPORTS_CONFIG[sport];
  const label = config?.label ?? "對決";
  if (scoring === "timed" && state.matchEndsAt) {
    const remaining = Math.max(0, Math.ceil((state.matchEndsAt - Date.now()) / 1000));
    const clock = `${String(Math.floor(remaining / 60)).padStart(2, "0")}:${String(remaining % 60).padStart(2, "0")}`;
    ui.gameLabel.textContent = state.penaltyPhase ? `${label}・點球第 ${(state.penaltyRound ?? 0) + 1} 輪` : `${label}・${state.period === 1 ? "上半場" : "下半場"} ${clock}`;
  } else {
    ui.gameLabel.textContent = `${label}・對戰`;
  }
  ui.canvas.setAttribute("aria-label", `${label}比賽場地`);
  const countdown = state.roundEndsAt ? ` · ${Math.max(0, Math.ceil((state.roundEndsAt - Date.now()) / 1000))} 秒` : "";
  const turnHint = activeUid ? (isActive ? "輪到你操作｜" : "隊友正在操作｜") : "";
  setText(ui.prompt, state.prompt ? `${label}｜${turnHint}${state.prompt}${countdown}` : `${label} 比賽進行中`);
  ui.spFill.style.width = `${Math.max(0, Math.min(100, sp))}%`;
  ui.skill.disabled = sp < 100 || roomState.meta?.status !== "playing" || !isActive;
  for (const button of ui.actions.querySelectorAll("button")) button.disabled = !isActive || Boolean(state.winner);
  for (const button of document.querySelectorAll(".touch-controls button")) button.disabled = !isActive || Boolean(state.winner);
  ui.result.classList.toggle("hidden", !state.winner);
  if (state.winner) setText(ui.result, state.winner === "draw" ? "比賽和局" : state.winner === team ? "你贏了！" : "對手獲勝");
}

function renderMatchResult() {
  const state = roomState.gameState;
  if (!state || !roomState.meta) return;
  const winnerLabel = state.winner === "draw" ? "平手" : state.winner === "blue" ? "藍隊獲勝" : "紅隊獲勝";
  ui.resultTitle.textContent = winnerLabel;
  const formatScore = (team) => {
    const points = state[team === "blue" ? "scoreBlue" : "scoreRed"] ?? 0;
    const sets = state[team === "blue" ? "setsBlue" : "setsRed"] ?? 0;
    const games = state[team === "blue" ? "gamesBlue" : "gamesRed"] ?? 0;
    if (roomState.meta.sport === "golf") return `${points} 桿`;
    if (roomState.meta.sport === "tennis") return `${sets} 盤、${games} 局、${points} 分`;
    if (["tableTennis", "badminton"].includes(roomState.meta.sport)) return `${sets} 局、${points} 分`;
    if (roomState.meta.sport === "billiards") return `${sets} 局、本局 ${points} 球`;
    if (roomState.meta.sport === "volleyball") return `${points} 分`;
    return `${points}`;
  };
  const penaltyText = roomState.meta.sport === "football" && (state.penaltiesBlue || state.penaltiesRed) ? `（點球 ${state.penaltiesBlue}：${state.penaltiesRed}）` : "";
  ui.resultScore.textContent = `${SPORTS_CONFIG[roomState.meta.sport]?.label ?? "比賽"} ${roomState.meta.mode}｜藍隊 ${formatScore("blue")}：紅隊 ${formatScore("red")}${penaltyText}`;
  const participants = roomState.players ?? {};
  const entries = Object.entries(state.playerStats ?? {});
  const ranked = entries.sort(([, a], [, b]) => mvpScore(b, roomState.meta.sport) - mvpScore(a, roomState.meta.sport));
  const [mvpUid, stats = {}] = ranked[0] ?? [Object.values(participants)[0]?.uid ?? uid, {}];
  const player = Object.values(participants).find((candidate) => candidate.uid === mvpUid);
  const character = getCharacter(roomState.choices?.[mvpUid]?.characterId);
  ui.mvpSummary.textContent = `${player?.name ?? "本場球員"}${character ? `｜${character.name}` : ""}｜得分 ${stats.points ?? 0}｜助攻 ${stats.assists ?? 0}｜火鍋 ${stats.blocks ?? 0}｜必殺 ${stats.skillsUsed ?? 0}${stats.strokes ? `｜桿數 ${stats.strokes}` : ""}`;
  ui.rematch.classList.toggle("hidden", !isHost);
}

function renderGameActions(actions = []) {
  ui.actions.replaceChildren();
  const hasActions = actions.length > 0;
  ui.actions.classList.toggle("hidden", !hasActions);
  document.querySelector(".touch-controls").classList.toggle("hidden", hasActions);
  for (const action of actions) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = action.label;
    button.addEventListener("click", () => game?.sendAction(action.id));
    ui.actions.append(button);
  }
}

async function loadGameModule(sport = roomState.meta?.sport ?? selectedSport) {
  if (gameModule && gameModuleSport === sport) return gameModule;
  const config = SPORTS_CONFIG[sport];
  if (!config) throw new Error("找不到這項運動的設定。");
  gameModule = await import(config.engine);
  gameModuleSport = sport;
  return gameModule;
}

async function mountGame() {
  if (!roomState.gameState || !mySlot || loadingGame) return;
  if (!game) {
    loadingGame = true;
    try {
      const sport = roomState.meta.sport;
      const module = await loadGameModule(sport);
      if (roomState.meta?.status !== "playing" || roomState.meta?.sport !== sport) return;
      const player = currentPlayer();
      const format = SPORTS_CONFIG[sport]?.format ?? "";
      ui.help.textContent = `${module.INSTRUCTIONS ?? "選擇操作回應場上情境。"} 賽制：${format}`;
      renderGameActions(module.ACTIONS ?? []);
      game = module.createGameEngine({
        canvas: ui.canvas,
        team: player?.team,
        uid,
        players: roomState.players,
        choices: roomState.choices,
        onInput: (direction, skill, action) => {
          if (direction !== null && direction !== undefined) inputDirection = direction;
          if (skill) skillTimestamp = Math.max(Date.now(), skillTimestamp + 1);
          if (action) actionSequence += 1;
          setInput(roomCode, uid, inputDirection, skillTimestamp, action ?? "", actionSequence).catch(handleFirebaseError);
        },
        onState: (nextState) => {
          if (!isHost || lastWriteBusy) return;
          lastWriteBusy = true;
          hostSetGameState(roomCode, nextState).catch(handleFirebaseError).finally(() => { lastWriteBusy = false; });
        },
        onFinish: (winner) => {
          if (!isHost || finishRequested) return;
          finishRequested = true;
          const finalState = game?.getState?.() ?? roomState.gameState ?? {};
          game?.stop();
          const participant = Object.values(roomState.players ?? {});
          const stats = finalState.playerStats ?? {};
          const [mvpUid, mvpStats = {}] = Object.entries(stats).sort(([, a], [, b]) => mvpScore(b, sport) - mvpScore(a, sport))[0] ?? [participant[0]?.uid ?? "", {}];
          const mvpPlayer = participant.find((candidate) => candidate.uid === mvpUid);
          const mvpCharacter = getCharacter(roomState.choices?.[mvpUid]?.characterId);
          hostSetGameState(roomCode, finalState)
            .then(() => saveMatchResult(roomCode, {
              sport, mode: roomState.meta?.mode, winner,
              finalScore: { blue: finalState.scoreBlue ?? 0, red: finalState.scoreRed ?? 0, setsBlue: finalState.setsBlue ?? 0, setsRed: finalState.setsRed ?? 0, penaltiesBlue: finalState.penaltiesBlue ?? 0, penaltiesRed: finalState.penaltiesRed ?? 0 },
              playerStats: stats,
              mvp: { uid: mvpUid, name: mvpPlayer?.name ?? "本場球員", character: mvpCharacter?.name ?? "", ...mvpStats }
            }))
            .then(() => hostFinishMatch(roomCode))
            .catch(handleFirebaseError);
        }
      });
      game.setAuthority(isHost);
      game.setInputs(roomState.inputs);
      game.start(roomState.gameState);
      showOnly(ui.game);
    } finally {
      loadingGame = false;
    }
  } else {
    game.setPlayers(roomState.players);
    game.setChoices(roomState.choices);
    game.setInputs(roomState.inputs);
    game.setSnapshot(roomState.gameState);
    game.setAuthority(isHost);
  }
  renderGameState();
}

function handleRoomUpdate(nextState) {
  roomState = nextState;
  if (roomState.meta?.status === "closed") {
    clearPresence(roomCode, uid).catch(() => {});
    resetRoom(); showOnly(ui.lobby); showNotice("房間已關閉。"); return;
  }
  const mine = Object.entries(roomState.players ?? {}).find(([, player]) => player.uid === uid);
  mySlot = mine ? mine[0] : null;
  updateRole();
  maybeClaimHost();
  cleanDisconnectedPlayers();
  renderRoom();
  if (roomState.meta?.status === "playing" && roomState.gameState) {
    if (gameStatusSeen !== "playing") { gameStatusSeen = "playing"; showOnly(ui.game); }
    mountGame().catch(handleFirebaseError);
  } else if (roomState.meta?.status === "finished") {
    if (game) game.setSnapshot(roomState.gameState);
    renderMatchResult();
    showOnly(ui.resultScreen);
  } else if (roomState.meta?.status === "waiting") {
    if (finishRequested) {
      game?.stop(); game = null;
      gameModule = null; gameModuleSport = null;
      gameStatusSeen = "";
      finishRequested = false;
    }
    showOnly(ui.room);
  }
}

function handleFirebaseError(error) {
  console.error(error);
  const code = String(error?.code ?? "").toLowerCase();
  const message = code.includes("operation-not-allowed")
    ? "Firebase 尚未開啟匿名登入：到 Authentication → Sign-in method 啟用 Anonymous。"
    : code.includes("invalid-api-key") || code.includes("invalid-app-options")
      ? "Firebase Web 設定不正確：請從 Firebase Console 複製完整設定到 firebase-config.js。"
    : code.includes("permission_denied") || code.includes("permission-denied")
      ? "Firebase 拒絕寫入：請確認已部署專案附帶的 database.rules.json。"
      : code.includes("unauthorized-domain")
        ? "目前網址尚未加入 Firebase 授權網域；請在 Authentication 設定中加入 localhost 或部署網域。"
        : code.includes("network-request-failed") || code.includes("network_error")
          ? "Firebase 連線失敗；請確認網路、Realtime Database URL 與 Firebase 專案設定。"
        : code.includes("sdk/load-failed")
          ? "無法載入 Firebase SDK；請確認網路可連到 gstatic.com，或先使用本機展示模式。"
          : error?.message || "連線失敗，請稍後再試。";
  showNotice(message, true);
}

function attachRoom(code, ownId, initialSlot = null) {
  resetRoom();
  roomCode = code;
  uid = ownId;
  mySlot = initialSlot;
  roomState = { players: {}, choices: {}, ready: {}, presence: {}, inputs: {}, gameState: null };
  ui.codeInput.value = "";
  showOnly(ui.room);
  stopRoom = listenRoom(code, handleRoomUpdate, handleFirebaseError);
  stopOwnRequest = listenOwnJoinRequest(code, ownId, (request) => {
    if (request?.status === "accepted") showNotice("已加入房間，請選角並準備。");
    if (request?.status === "full") {
      showNotice("房間已滿，請換一個房號。", true);
      clearPresence(code, ownId).catch(handleFirebaseError);
    }
  }, handleFirebaseError);
}

function resetRoom() {
  stopRoom?.(); stopRoom = null;
  stopOwnRequest?.(); stopOwnRequest = null;
  detachHostListeners();
  if (disconnectTimer) window.clearTimeout(disconnectTimer);
  for (const timer of playerCleanupTimers.values()) window.clearTimeout(timer);
  playerCleanupTimers.clear();
  disconnectedSince.clear();
  disconnectTimer = 0;
  game?.stop(); game = null;
  gameModule = null; gameModuleSport = null; loadingGame = false;
  roomCode = null; mySlot = null; isHost = false;
  roomState = { players: {}, choices: {}, ready: {}, presence: {}, inputs: {}, gameState: null };
  inputDirection = 0; skillTimestamp = 0; actionSequence = 0; lastWriteBusy = false; finishRequested = false; gameStatusSeen = "";
}

async function withBusy(button, action) {
  button.disabled = true;
  try { await action(); }
  catch (error) { handleFirebaseError(error); }
  finally { button.disabled = false; }
}

$("create-button").addEventListener("click", (event) => withBusy(event.currentTarget, async () => {
  showNotice("正在建立房間…");
  const result = await createRoom({ sport: selectedSport, mode: selectedMode, displayName: cleanName(), characterId: selectedCharacterId });
  isHost = true;
  attachRoom(result.code, result.uid, result.slot);
  showNotice(`房間已建立，房號 ${result.code}。等待玩家加入。`);
}));

$("join-button").addEventListener("click", (event) => withBusy(event.currentTarget, async () => {
  const code = ui.codeInput.value.trim();
  if (!/^\d{4}$/.test(code)) throw new Error("請輸入 4 碼數字房號。");
  showNotice("正在送出加入要求…");
  const result = await joinRoom(code, cleanName());
  attachRoom(result.code, result.uid);
  showNotice("已通知房主，等待房主確認空位…");
}));

ui.character.addEventListener("change", async () => {
  selectedCharacterId = ui.character.value;
  renderCharacterDetail();
  if (!roomCode || !uid || !currentPlayer()) return;
  try { await setChoice(roomCode, uid, selectedCharacterId); renderRoom(); }
  catch (error) { handleFirebaseError(error); }
});

ui.ready.addEventListener("click", (event) => withBusy(event.currentTarget, async () => {
  if (!currentPlayer()) throw new Error("你還沒有加入房間槽位。");
  const ready = roomState.ready?.[uid] === true;
  await setReady(roomCode, uid, !ready);
}));

ui.addAI.addEventListener("click", (event) => withBusy(event.currentTarget, async () => {
  await hostAddAI(roomCode, roomState.meta?.mode ?? "1v1", roomState.meta?.sport, ui.aiTeam.value, ui.aiDifficulty.value);
  showNotice(`${ui.aiTeam.value === "blue" ? "藍隊" : "紅隊"}已加入${ui.aiDifficulty.selectedOptions[0].textContent} AI。`);
}));

ui.start.addEventListener("click", (event) => withBusy(event.currentTarget, async () => {
  const module = await loadGameModule(roomState.meta?.sport);
  await hostStartMatch(roomCode, roomState, module.createInitialState());
  showNotice("比賽開始！");
}));

ui.rematch.addEventListener("click", (event) => withBusy(event.currentTarget, async () => {
  if (!isHost) throw new Error("只有房主可以重新開始這個房間。");
  await hostRematch(roomCode);
  showNotice("房間已重置，雙方重新準備後即可再開一局。");
}));

ui.resultLobby.addEventListener("click", (event) => withBusy(event.currentTarget, async () => {
  if (roomCode && uid) await requestLeave(roomCode, uid, isHost, roomState);
  resetRoom();
  showOnly(ui.lobby);
  showNotice("已返回大廳，可更換運動、模式或角色。");
}));

ui.sport.addEventListener("change", () => {
  selectedSport = ui.sport.value;
  renderSportRule();
  renderModeOptions(selectedSport);
  refreshCharacterOptions(selectedSport);
});
ui.mode.addEventListener("change", () => { selectedMode = ui.mode.value; });

$("leave-button").addEventListener("click", (event) => withBusy(event.currentTarget, async () => {
  if (roomCode && uid) await requestLeave(roomCode, uid, isHost, roomState);
  resetRoom(); showOnly(ui.lobby); showNotice("已離開房間。");
}));

ui.skill.addEventListener("click", () => {
  if (game && !ui.skill.disabled) game.sendInput(inputDirection, true);
});

window.addEventListener("keydown", (event) => {
  if (!game || event.repeat || document.activeElement?.tagName === "INPUT") return;
  const team = currentPlayer()?.team;
  const up = team === "blue" ? ["w", "W"] : ["ArrowUp"];
  const down = team === "blue" ? ["s", "S"] : ["ArrowDown"];
  if (up.includes(event.key)) { event.preventDefault(); game.sendInput(-1); }
  if (down.includes(event.key)) { event.preventDefault(); game.sendInput(1); }
});
window.addEventListener("keyup", (event) => {
  const team = currentPlayer()?.team;
  const keys = team === "blue" ? ["w", "W", "s", "S"] : ["ArrowUp", "ArrowDown"];
  if (keys.includes(event.key)) game?.sendInput(0);
});
window.addEventListener("blur", () => game?.sendInput(0));

for (const button of document.querySelectorAll("[data-direction]")) {
  const team = button.dataset.team;
  const direction = Number(button.dataset.direction);
  const start = (event) => {
    if (currentPlayer()?.team !== team) return;
    event.preventDefault(); button.setPointerCapture?.(event.pointerId); game?.sendInput(direction);
  };
  const stop = () => { if (currentPlayer()?.team === team) game?.sendInput(0); };
  button.addEventListener("pointerdown", start);
  button.addEventListener("pointerup", stop);
  button.addEventListener("pointercancel", stop);
  button.addEventListener("lostpointercapture", stop);
}

ui.name.addEventListener("input", () => { ui.name.value = ui.name.value.slice(0, 20); });
ui.codeInput.addEventListener("input", () => { ui.codeInput.value = ui.codeInput.value.replace(/\D/g, "").slice(0, 4); });

try {
  await ensureSignedIn();
  if (isDemoMode()) {
    ui.connection.textContent = "本機展示模式";
    showNotice("Firebase 尚未設定：現在可在本機建立房間並用 AI 試玩；跨裝置連線請填入 firebase-config.js。", false);
  } else {
    ui.connection.textContent = "已匿名登入";
    showNotice("已連線，可以建立或加入房間。");
  }
} catch (error) {
  ui.connection.textContent = "尚未設定 Firebase";
  showNotice(error.message, true);
  $("create-button").disabled = true;
  $("join-button").disabled = true;
}
