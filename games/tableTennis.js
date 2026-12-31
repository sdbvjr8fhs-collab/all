import { getCharacter } from "../players.js";

const FIELD = { width: 800, height: 420, paddleH: 82, paddleW: 13, ballR: 9, inset: 34 };
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function blankState() {
  return {
    sport: "tableTennis", prompt: "使用 W／S 或 ↑／↓ 移動球拍，接住球並回擊。",
    setsBlue: 0, setsRed: 0,
    rallyCount: 0, countdownEndsAt: Date.now() + 3000,
    activeBlueUid: "", activeRedUid: "", playerStats: {},
    blueY: 210, redY: 210, ballX: 400, ballY: 210, ballVX: 260, ballVY: 125,
    scoreBlue: 0, scoreRed: 0, spBlue: 0, spRed: 0, blueBoostFactor: 1, redBoostFactor: 1,
    blueBoostUntil: 0, redBoostUntil: 0, winner: "", updatedAt: Date.now()
  };
}

export const ACTIONS = [];
export const INSTRUCTIONS = "使用 W／S 或 ↑／↓ 移動球拍；手機按住藍隊／紅隊方向按鈕。成功回擊集 SP。";
export function createInitialState() { return blankState(); }

export function createGameEngine({ canvas, team, uid, players, choices, onInput, onState, onFinish }) {
  const ctx = canvas.getContext("2d");
  let state = blankState();
  let inputs = {};
  let selections = choices ?? {};
  let authority = false;
  let loopId = 0;
  let lastFrame = 0;
  let lastPublish = 0;
  let stopped = false;
  let aiTarget = { blue: 210, red: 210 };
  let seenSkillAt = {};
  let finishSent = false;

  function setCanvasSize() {
    const bounds = canvas.getBoundingClientRect();
    const dpr = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
    const width = Math.max(1, Math.round(bounds.width * dpr));
    const height = Math.max(1, Math.round(bounds.height * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    ctx.setTransform(canvas.width / FIELD.width, 0, 0, canvas.height / FIELD.height, 0, 0);
  }

  function render() {
    setCanvasSize();
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = "#0b604c";
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.strokeStyle = "rgba(255,255,255,.8)";
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, FIELD.width - 36, FIELD.height - 36);
    ctx.setLineDash([10, 12]);
    ctx.beginPath(); ctx.moveTo(FIELD.width / 2, 18); ctx.lineTo(FIELD.width / 2, FIELD.height - 18); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#54a1ff";
    ctx.fillRect(FIELD.inset, state.blueY - FIELD.paddleH / 2, FIELD.paddleW, FIELD.paddleH);
    ctx.fillStyle = "#ff7272";
    ctx.fillRect(FIELD.width - FIELD.inset - FIELD.paddleW, state.redY - FIELD.paddleH / 2, FIELD.paddleW, FIELD.paddleH);
    ctx.beginPath(); ctx.arc(state.ballX, state.ballY, FIELD.ballR, 0, Math.PI * 2); ctx.fillStyle = "#fff4c4"; ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.8)";
    ctx.font = "bold 42px system-ui"; ctx.textAlign = "center"; ctx.textBaseline = "top";
    ctx.fillText(String(state.scoreBlue), FIELD.width * .35, 26);
    ctx.fillText(String(state.scoreRed), FIELD.width * .65, 26);
    for (const teamName of ["blue", "red"]) {
      const player = activePlayer(teamName);
      const character = player ? getCharacter(selections[player.uid]?.characterId) : null;
      if (!player || !character) continue;
      const x = teamName === "blue" ? 76 : FIELD.width - 76;
      const y = FIELD.height - 47;
      ctx.beginPath(); ctx.arc(x, y, 23, 0, Math.PI * 2);
      ctx.fillStyle = character.avatar.color; ctx.fill();
      ctx.lineWidth = state[teamName === "blue" ? "spBlue" : "spRed"] >= 100 ? 5 : 2;
      ctx.strokeStyle = state[teamName === "blue" ? "spBlue" : "spRed"] >= 100 ? "#ffc857" : character.avatar.accent;
      ctx.stroke();
      ctx.fillStyle = "#fff"; ctx.font = "bold 12px system-ui"; ctx.textBaseline = "middle";
      ctx.fillText(character.avatar.initials, x, y);
    }
  }

  function resetBall(direction) {
    state.ballX = FIELD.width / 2;
    state.ballY = FIELD.height / 2;
    state.ballVX = 260 * direction;
    state.ballVY = (Math.random() * 150 + 75) * (Math.random() < .5 ? -1 : 1);
  }

  function awardRally(teamName) {
    const ownScore = teamName === "blue" ? "scoreBlue" : "scoreRed";
    const otherScore = teamName === "blue" ? "scoreRed" : "scoreBlue";
    const ownSets = teamName === "blue" ? "setsBlue" : "setsRed";
    const scorer = activePlayer(teamName);
    state[ownScore] += 1;
    state.rallyCount += 1;
    if (scorer) {
      const stats = (state.playerStats[scorer.uid] ??= { points: 0, assists: 0, blocks: 0, steals: 0, skillsUsed: 0, actionsCorrect: 0, actionsWrong: 0, strokes: 0 });
      stats.points += 1;
      stats.actionsCorrect += 1;
    }
    const character = scorer ? getCharacter(selections[scorer.uid]?.characterId) : null;
    const spKey = teamName === "blue" ? "spBlue" : "spRed";
    state[spKey] = Math.min(100, state[spKey] + 12 * (character?.spRate ?? 1));
    if (state[ownScore] >= 11 && state[ownScore] - state[otherScore] >= 2) {
      state[ownSets] += 1;
      state.scoreBlue = 0;
      state.scoreRed = 0;
      if (state[ownSets] >= 3) state.winner = teamName;
    }
  }

  function activePlayer(teamName) {
    const teammates = Object.values(players ?? {}).filter((player) => player.team === teamName);
    if (!teammates.length) return null;
    return teammates[(state.rallyCount ?? 0) % teammates.length];
  }

  function controlFor(player, dt) {
    if (!player) return 0;
    if (player.type === "ai") {
      const approachesPaddle = player.team === "blue" ? state.ballVX < 0 : state.ballVX > 0;
      const target = approachesPaddle ? state.ballY : FIELD.height / 2;
      const diff = target - aiTarget[player.team];
      const speed = player.difficulty === "hard" ? 340 : player.difficulty === "easy" ? 150 : 235;
      aiTarget[player.team] = clamp(aiTarget[player.team] + Math.sign(diff) * Math.min(Math.abs(diff), speed * dt), FIELD.paddleH / 2 + 18, FIELD.height - FIELD.paddleH / 2 - 18);
      const paddle = player.team === "blue" ? state.blueY : state.redY;
      return Math.abs(aiTarget[player.team] - paddle) < 8 ? 0 : Math.sign(aiTarget[player.team] - paddle);
    }
    return Number(inputs[player.uid]?.direction ?? 0);
  }

  function step(dt) {
    if (state.winner) return;
    const now = Date.now();
    if (now < state.countdownEndsAt) return;
    const byTeam = { blue: activePlayer("blue"), red: activePlayer("red") };
    state.activeBlueUid = byTeam.blue?.uid ?? "";
    state.activeRedUid = byTeam.red?.uid ?? "";
    for (const player of Object.values(byTeam)) {
      if (!player || player.type !== "human") continue;
      const input = inputs[player.uid] ?? {};
      if (input.skillAt > (seenSkillAt[player.uid] ?? 0)) {
        seenSkillAt[player.uid] = input.skillAt;
        const spKey = player.team === "blue" ? "spBlue" : "spRed";
        const boostKey = player.team === "blue" ? "blueBoostUntil" : "redBoostUntil";
        const factorKey = player.team === "blue" ? "blueBoostFactor" : "redBoostFactor";
        if ((state[spKey] ?? 0) >= 100) {
          state[spKey] = 0;
          state[boostKey] = now + 3200;
          state[factorKey] = 1.25;
          const stats = (state.playerStats[player.uid] ??= { points: 0, assists: 0, blocks: 0, steals: 0, skillsUsed: 0, actionsCorrect: 0, actionsWrong: 0, strokes: 0 });
          stats.skillsUsed += 1;
        }
      }
    }
    const blueMove = controlFor(byTeam.blue, dt);
    const redMove = controlFor(byTeam.red, dt);
    const blueSpeed = (280 + (getCharacter(selections[byTeam.blue?.uid]?.characterId)?.stats?.speed ?? 70) * 0.8) * (state.blueBoostUntil > now ? state.blueBoostFactor : 1);
    const redSpeed = (280 + (getCharacter(selections[byTeam.red?.uid]?.characterId)?.stats?.speed ?? 70) * 0.8) * (state.redBoostUntil > now ? state.redBoostFactor : 1);
    state.blueY = clamp(state.blueY + blueMove * blueSpeed * dt, FIELD.paddleH / 2 + 18, FIELD.height - FIELD.paddleH / 2 - 18);
    state.redY = clamp(state.redY + redMove * redSpeed * dt, FIELD.paddleH / 2 + 18, FIELD.height - FIELD.paddleH / 2 - 18);
    state.ballX += state.ballVX * dt;
    state.ballY += state.ballVY * dt;
    const topEdge = FIELD.ballR + 18;
    const bottomEdge = FIELD.height - FIELD.ballR - 18;
    if (state.ballY < topEdge) { state.ballY = topEdge; state.ballVY = Math.abs(state.ballVY); }
    else if (state.ballY > bottomEdge) { state.ballY = bottomEdge; state.ballVY = -Math.abs(state.ballVY); }
    const leftX = FIELD.inset + FIELD.paddleW;
    const rightX = FIELD.width - FIELD.inset - FIELD.paddleW;
    if (state.ballVX < 0 && state.ballX - FIELD.ballR <= leftX && Math.abs(state.ballY - state.blueY) <= FIELD.paddleH / 2 + FIELD.ballR) {
      state.ballX = leftX + FIELD.ballR;
      state.ballVX = Math.min(640, Math.abs(state.ballVX) * 1.035);
      state.ballVY = clamp(state.ballVY + (state.ballY - state.blueY) * 1.25, -520, 520);
      state.spBlue = Math.min(100, (state.spBlue ?? 0) + 12);
    } else if (state.ballVX > 0 && state.ballX + FIELD.ballR >= rightX && Math.abs(state.ballY - state.redY) <= FIELD.paddleH / 2 + FIELD.ballR) {
      state.ballX = rightX - FIELD.ballR;
      state.ballVX = -Math.min(640, Math.abs(state.ballVX) * 1.035);
      state.ballVY = clamp(state.ballVY + (state.ballY - state.redY) * 1.25, -520, 520);
      state.spRed = Math.min(100, (state.spRed ?? 0) + 12);
    }
    if (state.ballX < -20) {
      awardRally("red");
      if (!state.winner) resetBall(-1);
    } else if (state.ballX > FIELD.width + 20) {
      awardRally("blue");
      if (!state.winner) resetBall(1);
    }
  }

  function tick(timestamp) {
    if (stopped) return;
    if (authority) {
      const dt = lastFrame ? Math.min((timestamp - lastFrame) / 1000, .033) : 0;
      lastFrame = timestamp;
      if (Date.now() < state.countdownEndsAt) state.prompt = `比賽倒數 ${Math.ceil((state.countdownEndsAt - Date.now()) / 1000)}`;
      else step(dt);
      if (timestamp - lastPublish >= 100) {
        lastPublish = timestamp;
        state.updatedAt = Date.now();
        onState({ ...state });
      }
      if (state.winner && !finishSent) {
        finishSent = true;
        onFinish(state.winner);
      }
    }
    render();
    loopId = requestAnimationFrame(tick);
  }

  function setSnapshot(nextState) {
    if (!authority && nextState) state = { ...nextState };
    render();
  }
  function setInputs(nextInputs) { inputs = nextInputs ?? {}; }
  function setPlayers(nextPlayers) { players = nextPlayers ?? {}; }
  function setChoices(nextChoices) { selections = nextChoices ?? {}; }
  function setAuthority(nextAuthority) {
    const next = Boolean(nextAuthority);
    if (authority !== next) { authority = next; lastFrame = 0; }
  }
  function start(initialState) {
    stopped = false;
    if (initialState) state = { ...initialState };
    if (!loopId) loopId = requestAnimationFrame(tick);
  }
  function stop() {
    stopped = true;
    if (loopId) cancelAnimationFrame(loopId);
    loopId = 0;
  }

  return {
    start, stop, setSnapshot, setInputs, setPlayers, setChoices, setAuthority,
    sendInput(direction, skill = false) { onInput(direction, skill); },
    getState() { return { ...state }; },
    getTeam() { return team; },
    getUid() { return uid; }
  };
}
