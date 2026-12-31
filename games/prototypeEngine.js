import { getCharacter } from "../players.js";

const WIDTH = 800;
const HEIGHT = 420;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export function createInitialPrototypeState(profile) {
  return {
    sport: profile.sport,
    scoreBlue: 0, scoreRed: 0, spBlue: 0, spRed: 0,
    setsBlue: 0, setsRed: 0, gamesBlue: 0, gamesRed: 0,
    inning: 1, hole: 1, period: 1, inTiebreak: false, matchEndsAt: 0,
    penaltyPhase: false, penaltyRound: 0, penaltiesBlue: 0, penaltiesRed: 0,
    countdownEndsAt: Date.now() + 3000, activeBlueUid: "", activeRedUid: "", playerStats: {},
    blueY: 210, redY: 210, ballX: 400, ballY: 210, ballVX: 0, ballVY: 0,
    blueBoostUntil: 0, redBoostUntil: 0, blueBoostFactor: 1, redBoostFactor: 1,
    winner: "", prompt: profile.prompts[0].text, promptIndex: 0,
    roundEndsAt: 0, lastResult: "", actionBlue: "", actionRed: "", updatedAt: Date.now()
  };
}

function drawScene(ctx, profile, state) {
  const colors = profile.colors;
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = colors.bg;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.lineWidth = 4;
  ctx.strokeStyle = "rgba(255,255,255,.82)";
  ctx.fillStyle = colors.surface;

  if (profile.scene === "court" || profile.scene === "pickleball" || profile.scene === "badminton" || profile.scene === "volleyball") {
    ctx.fillRect(38, 38, WIDTH - 76, HEIGHT - 76);
    ctx.strokeRect(38, 38, WIDTH - 76, HEIGHT - 76);
    if (profile.scene === "pickleball") {
      ctx.fillStyle = "rgba(255,255,255,.14)";
      ctx.fillRect(WIDTH / 2 - 46, 38, 92, HEIGHT - 76);
      ctx.beginPath(); ctx.moveTo(38, HEIGHT / 2); ctx.lineTo(WIDTH - 38, HEIGHT / 2); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(WIDTH / 2, 38); ctx.lineTo(WIDTH / 2, HEIGHT - 38); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(38, HEIGHT / 2); ctx.lineTo(WIDTH - 38, HEIGHT / 2); ctx.stroke();
  } else if (profile.scene === "basketball") {
    ctx.fillRect(38, 38, WIDTH - 76, HEIGHT - 76);
    ctx.strokeRect(38, 38, WIDTH - 76, HEIGHT - 76);
    ctx.beginPath(); ctx.moveTo(WIDTH / 2, 38); ctx.lineTo(WIDTH / 2, HEIGHT - 38); ctx.stroke();
    for (const x of [80, WIDTH - 80]) {
      ctx.beginPath(); ctx.arc(x, HEIGHT / 2, 76, -Math.PI / 2, Math.PI / 2); ctx.stroke();
      ctx.strokeRect(x - 10, HEIGHT / 2 - 34, 10, 68);
      ctx.beginPath(); ctx.arc(x + (x < WIDTH / 2 ? 16 : -16), HEIGHT / 2, 13, 0, Math.PI * 2); ctx.stroke();
    }
  } else if (profile.scene === "football") {
    ctx.fillRect(38, 38, WIDTH - 76, HEIGHT - 76);
    ctx.strokeRect(38, 38, WIDTH - 76, HEIGHT - 76);
    ctx.beginPath(); ctx.moveTo(WIDTH / 2, 38); ctx.lineTo(WIDTH / 2, HEIGHT - 38); ctx.stroke();
    ctx.beginPath(); ctx.arc(WIDTH / 2, HEIGHT / 2, 64, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeRect(38, HEIGHT / 2 - 85, 70, 170); ctx.strokeRect(WIDTH - 108, HEIGHT / 2 - 85, 70, 170);
  } else if (profile.scene === "baseball") {
    ctx.fillRect(38, 38, WIDTH - 76, HEIGHT - 76);
    ctx.beginPath(); ctx.moveTo(WIDTH / 2, HEIGHT / 2); ctx.lineTo(140, 300); ctx.lineTo(WIDTH / 2, 78); ctx.lineTo(WIDTH - 140, 300); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.arc(WIDTH / 2, HEIGHT / 2 + 40, 22, 0, Math.PI * 2); ctx.stroke();
    for (const [x, y] of [[140, 300], [WIDTH / 2, 78], [WIDTH - 140, 300]]) { ctx.fillStyle = "#fff"; ctx.fillRect(x - 6, y - 6, 12, 12); }
  } else if (profile.scene === "golf") {
    ctx.fillStyle = "#91c5e8"; ctx.fillRect(0, 0, WIDTH, HEIGHT * .53);
    ctx.fillStyle = colors.surface; ctx.beginPath(); ctx.ellipse(WIDTH / 2, 300, 280, 120, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#62a66b"; ctx.beginPath(); ctx.ellipse(WIDTH / 2, 300, 280, 120, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.fillRect(WIDTH / 2 + 90, 118, 4, 185);
    ctx.fillStyle = colors.accent; ctx.beginPath(); ctx.moveTo(WIDTH / 2 + 94, 120); ctx.lineTo(WIDTH / 2 + 150, 135); ctx.lineTo(WIDTH / 2 + 94, 150); ctx.fill();
    ctx.fillStyle = "#17241c"; ctx.beginPath(); ctx.ellipse(WIDTH / 2 + 90, 304, 17, 8, 0, 0, Math.PI * 2); ctx.fill();
  } else if (profile.scene === "billiards") {
    ctx.fillStyle = "#78492e"; ctx.fillRect(25, 25, WIDTH - 50, HEIGHT - 50);
    ctx.fillStyle = colors.surface; ctx.fillRect(45, 45, WIDTH - 90, HEIGHT - 90);
    for (const [x, y] of [[45,45],[WIDTH/2,45],[WIDTH-45,45],[45,HEIGHT-45],[WIDTH/2,HEIGHT-45],[WIDTH-45,HEIGHT-45]]) {
      ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(x, y, 15, 0, Math.PI * 2); ctx.fill();
    }
    for (const [x, y, color] of [[270,205,"#fff"],[390,175,"#f43f5e"],[425,218,"#eab308"],[470,165,"#3b82f6"],[465,250,"#a855f7"]]) {
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.fill();
    }
  }

  // 每種運動有自己的球具圖形，用幾何圖案維持輕量並避免外部美術素材依賴。
  const cx = WIDTH / 2;
  const cy = HEIGHT / 2 + 2;
  ctx.fillStyle = colors.accent;
  if (profile.scene === "badminton") {
    ctx.beginPath(); ctx.ellipse(cx, cy, 13, 22, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - 12, cy); ctx.lineTo(cx, cy + 20); ctx.lineTo(cx + 12, cy); ctx.stroke();
  } else if (profile.scene === "basketball" || profile.scene === "football" || profile.scene === "baseball") {
    ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(20,20,20,.8)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, 10, -.9, 1.1); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.arc(cx, cy, 14, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = "rgba(8,13,25,.78)";
  ctx.fillRect(88, 92, WIDTH - 176, 104);
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = "bold 23px system-ui";
  ctx.fillText(profile.title, WIDTH / 2, 118);
  ctx.font = "bold 18px system-ui";
  ctx.fillText(state.prompt || profile.prompts[0].text, WIDTH / 2, 158, WIDTH - 210);
  ctx.font = "bold 35px system-ui";
  ctx.fillStyle = "#54a1ff"; ctx.fillText(String(state.scoreBlue ?? 0), WIDTH * .28, 240);
  ctx.fillStyle = "#ff7272"; ctx.fillText(String(state.scoreRed ?? 0), WIDTH * .72, 240);
  if (state.lastResult) {
    ctx.font = "bold 15px system-ui"; ctx.fillStyle = colors.accent;
    ctx.fillText(state.lastResult, WIDTH / 2, 224);
  }
}

export function createPrototypeEngine(profile, { canvas, team, uid, players, choices, onInput, onState, onFinish }) {
  let state = createInitialPrototypeState(profile);
  let inputs = {};
  let authority = false;
  let stopped = false;
  let frame = 0;
  let lastFrame = 0;
  let lastPublish = 0;
  let playersState = players ?? {};
  let choicesState = choices ?? {};
  let seenActionSeq = {};
  let seenSkillAt = {};
  let answered = new Set();
  let skillArmed = new Set();
  let expectedAction = profile.prompts[0].expected;
  let lastAiRound = { blue: -1, red: -1 };
  let finishSent = false;
  const ctx = canvas.getContext("2d");

  function resize() {
    const box = canvas.getBoundingClientRect();
    const dpr = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
    const width = Math.max(1, Math.round(box.width * dpr));
    const height = Math.max(1, Math.round(box.height * dpr));
    if (canvas.width !== width || canvas.height !== height) { canvas.width = width; canvas.height = height; }
    ctx.setTransform(canvas.width / WIDTH, 0, 0, canvas.height / HEIGHT, 0, 0);
  }

  function drawPlayerMarker(teamName) {
    const uidForTeam = teamName === "blue" ? state.activeBlueUid : state.activeRedUid;
    const player = Object.values(playersState).find((candidate) => candidate.uid === uidForTeam);
    const character = getCharacter(choicesState[uidForTeam]?.characterId);
    if (!player || !character) return;
    const x = teamName === "blue" ? 96 : WIDTH - 96;
    const y = HEIGHT - 82;
    const active = state[teamName === "blue" ? "spBlue" : "spRed"] >= 100;
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, 31, 0, Math.PI * 2);
    ctx.fillStyle = character.avatar.color; ctx.fill();
    ctx.lineWidth = active ? 5 : 3;
    ctx.strokeStyle = active ? "#ffc857" : character.avatar.accent;
    if (active) { ctx.shadowColor = "#ffc857"; ctx.shadowBlur = 18; }
    ctx.stroke(); ctx.shadowBlur = 0;
    ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "bold 15px system-ui"; ctx.fillText(character.avatar.initials, x, y);
    ctx.font = "bold 11px system-ui"; ctx.fillText(player.name.slice(0, 12), x, y + 43, 150);
    ctx.restore();
  }

  function render() {
    resize(); drawScene(ctx, profile, state);
    drawPlayerMarker("blue"); drawPlayerMarker("red");
  }

  function teamRoster(teamName) {
    return Object.values(playersState).filter((player) => player.team === teamName);
  }

  function statFor(playerUid) {
    state.playerStats ??= {};
    state.playerStats[playerUid] ??= { points: 0, assists: 0, blocks: 0, steals: 0, skillsUsed: 0, actionsCorrect: 0, actionsWrong: 0, strokes: 0 };
    return state.playerStats[playerUid];
  }

  function beginRound(now) {
    const index = (state.promptIndex ?? 0) % profile.prompts.length;
    const prompt = profile.rules.kind === "timed" && state.penaltyPhase
      ? { text: "點球大戰：抓時機射門", expected: "shoot" }
      : profile.prompts[index];
    expectedAction = prompt.expected;
    const bluePlayers = teamRoster("blue");
    const redPlayers = teamRoster("red");
    state.activeBlueUid = bluePlayers[index % Math.max(1, bluePlayers.length)]?.uid ?? "";
    state.activeRedUid = redPlayers[index % Math.max(1, redPlayers.length)]?.uid ?? "";
    const kind = profile.rules.kind;
    const phase = kind === "innings" ? `第 ${state.inning} 局｜` : kind === "golf" ? `第 ${state.hole} 洞｜` : kind === "timed" ? (state.penaltyPhase ? `點球第 ${state.penaltyRound + 1} 輪｜` : `${state.period === 1 ? "上半場" : "下半場"}｜`) : "";
    state.prompt = `${phase}${prompt.text}`;
    state.promptIndex = index;
    state.roundEndsAt = now + profile.roundMs;
    state.lastResult = "";
    state.actionBlue = "";
    state.actionRed = "";
    answered = new Set();
    lastAiRound = { blue: -1, red: -1 };
  }

  function scoreSetPoint(teamName) {
    const rules = profile.rules;
    const ownKey = teamName === "blue" ? "scoreBlue" : "scoreRed";
    const otherKey = teamName === "blue" ? "scoreRed" : "scoreBlue";
    const ownSetsKey = teamName === "blue" ? "setsBlue" : "setsRed";
    const setTarget = profile.sport === "volleyball" && state.setsBlue + state.setsRed === 4 ? rules.finalTarget : rules.target;
    state[ownKey] += 1;
    const reachedCap = rules.cap && state[ownKey] >= rules.cap;
    if (reachedCap || (state[ownKey] >= setTarget && state[ownKey] - state[otherKey] >= rules.winBy)) {
      state[ownSetsKey] += 1;
      state.scoreBlue = 0;
      state.scoreRed = 0;
      if (state[ownSetsKey] >= rules.setsToWin) state.winner = teamName;
      state.lastResult = `${teamName === "blue" ? "藍隊" : "紅隊"} 拿下一局`;
    }
  }

  function finishTennisSet(teamName) {
    const ownKey = teamName === "blue" ? "setsBlue" : "setsRed";
    state[ownKey] += 1;
    state.scoreBlue = 0;
    state.scoreRed = 0;
    state.gamesBlue = 0;
    state.gamesRed = 0;
    state.inTiebreak = false;
    if (state[ownKey] >= profile.rules.setsToWin) state.winner = teamName;
    state.lastResult = `${teamName === "blue" ? "藍隊" : "紅隊"} 贏下一盤`;
  }

  function finishTennisGame(teamName, tiebreak = false) {
    const ownKey = teamName === "blue" ? "gamesBlue" : "gamesRed";
    const otherKey = teamName === "blue" ? "gamesRed" : "gamesBlue";
    state[ownKey] += 1;
    state.scoreBlue = 0;
    state.scoreRed = 0;
    if (tiebreak || (state[ownKey] >= profile.rules.gamesToWin && state[ownKey] - state[otherKey] >= 2)) {
      finishTennisSet(teamName);
    } else if (state.gamesBlue === 6 && state.gamesRed === 6) {
      state.inTiebreak = true;
    }
  }

  function scoreTennisPoint(teamName) {
    const ownKey = teamName === "blue" ? "scoreBlue" : "scoreRed";
    const otherKey = teamName === "blue" ? "scoreRed" : "scoreBlue";
    if (state.inTiebreak) {
      state[ownKey] += 1;
      if (state[ownKey] >= profile.rules.tiebreakTo && state[ownKey] - state[otherKey] >= 2) finishTennisGame(teamName, true);
      return;
    }
    const own = state[ownKey];
    const other = state[otherKey];
    if (own === 4) {
      finishTennisGame(teamName);
    } else if (own === 3 && other === 3) {
      state[ownKey] = 4;
    } else if (other === 4) {
      state[otherKey] = 3;
      state[ownKey] = 3;
    } else if (own >= 3 && other < 3) {
      finishTennisGame(teamName);
    } else {
      state[ownKey] += 1;
    }
  }

  function award(player, bonus = false, action = "") {
    const teamName = player.team;
    const scoreKey = teamName === "blue" ? "scoreBlue" : "scoreRed";
    const spKey = teamName === "blue" ? "spBlue" : "spRed";
    const playerStats = statFor(player.uid);
    const character = getCharacter(choicesState[player.uid]?.characterId);
    state[spKey] = Math.min(100, state[spKey] + 20 * (character?.spRate ?? 1));
    const rules = profile.rules;
    const multipliers = bonus ? 2 : 1;
    if (action === "pass" || action === "screen") playerStats.assists += 1;
    if (action === "block") playerStats.blocks += 1;
    if (action === "steal") playerStats.steals += 1;
    if (rules.kind === "tennis") {
      for (let point = 0; point < multipliers && !state.winner; point += 1) scoreTennisPoint(teamName);
      playerStats.points += multipliers;
    } else if (rules.kind === "sets") {
      if (rules.scoreActions && !rules.scoreActions.includes(action)) {
        state.lastResult = `${teamName === "blue" ? "藍隊" : "紅隊"} 完成安全球，未取得進球分`;
        return;
      }
      for (let point = 0; point < multipliers && !state.winner; point += 1) scoreSetPoint(teamName);
      playerStats.points += multipliers;
    } else if (rules.kind === "golf") {
      const strokes = Math.max(1, rules.correctStrokes - (bonus ? 1 : 0));
      state[scoreKey] += strokes;
      playerStats.strokes += strokes;
    } else if (rules.kind === "basketball") {
      const powerPassive = character?.passive?.focus === "power" && action === "drive" ? 1 : 0;
      const points = ((rules.actionPoints[action] ?? 1) + powerPassive) * multipliers;
      state[scoreKey] += points;
      playerStats.points += points;
      const otherScore = state[teamName === "blue" ? "scoreRed" : "scoreBlue"];
      if (state[scoreKey] >= rules.target && state[scoreKey] - otherScore >= rules.winBy) state.winner = teamName;
    } else if (rules.kind === "race") {
      const scores = !rules.scoreActions || rules.scoreActions.includes(action);
      if (scores) {
        state[scoreKey] += multipliers;
        playerStats.points += multipliers;
        const otherScore = state[teamName === "blue" ? "scoreRed" : "scoreBlue"];
        if (state[scoreKey] >= rules.target && state[scoreKey] - otherScore >= (rules.winBy ?? 0)) state.winner = teamName;
      } else {
        const label = profile.actions.find((item) => item.id === action)?.label ?? "操作";
        state.lastResult = action === "safety"
          ? `${teamName === "blue" ? "藍隊" : "紅隊"} 做出安全球，取得防守位置`
          : `${teamName === "blue" ? "藍隊" : "紅隊"} 完成${label}，等待得分機會`;
        return;
      }
    } else if (rules.kind === "timed") {
      if (rules.scoreActions && !rules.scoreActions.includes(action)) {
        state.lastResult = action === "pass"
          ? `${teamName === "blue" ? "藍隊" : "紅隊"} 完成傳球` 
          : `${teamName === "blue" ? "藍隊" : "紅隊"} 完成盤帶`;
        return;
      }
      if (state.penaltyPhase) {
        const penaltyKey = teamName === "blue" ? "penaltiesBlue" : "penaltiesRed";
        state[penaltyKey] += multipliers;
        playerStats.points += multipliers;
      } else {
        state[scoreKey] += multipliers;
        playerStats.points += multipliers;
      }
    } else {
      state[scoreKey] += multipliers;
      playerStats.points += multipliers;
    }
    if (!state.winner && !state.lastResult.includes("拿下一局") && !state.lastResult.includes("贏下一盤")) {
      const result = bonus ? `發動「${character?.skill?.name ?? "必殺技"}」成功！` : "成功！";
      state.lastResult = `${teamName === "blue" ? "藍隊" : "紅隊"} ${result}`;
    }
  }

  function resolveAction(player, action, now) {
    const activeUid = player?.team === "blue" ? state.activeBlueUid : state.activeRedUid;
    const control = getCharacter(choicesState[player?.uid]?.characterId)?.stats?.control ?? 70;
    const reactionGrace = Math.max(0, control - 60) * 8;
    if (!player || player.uid !== activeUid || answered.has(player.team) || now > state.roundEndsAt + reactionGrace) return;
    answered.add(player.team);
    const actionKey = player.team === "blue" ? "actionBlue" : "actionRed";
    state[actionKey] = action;
    if (action === expectedAction) {
      const skillKey = player.team === "blue" ? "spBlue" : "spRed";
      const skillReady = skillArmed.has(player.team);
      skillArmed.delete(player.team);
      statFor(player.uid).actionsCorrect += 1;
      award(player, skillReady, action);
    } else {
      statFor(player.uid).actionsWrong += 1;
      if (profile.rules.kind === "golf") {
        const scoreKey = player.team === "blue" ? "scoreBlue" : "scoreRed";
        const defense = getCharacter(choicesState[player.uid]?.characterId)?.stats?.defense ?? 70;
        const penalty = Math.max(2, profile.rules.missStrokes - Math.floor(defense / 35));
        state[scoreKey] += penalty;
        statFor(player.uid).strokes += penalty;
      }
      state.lastResult = `${player.team === "blue" ? "藍隊" : "紅隊"} 判斷失誤`;
    }
  }

  function applyInputs(now) {
    for (const teamName of ["blue", "red"]) {
      const activeUid = teamName === "blue" ? state.activeBlueUid : state.activeRedUid;
      const player = Object.values(playersState).find((candidate) => candidate.uid === activeUid);
      if (!player) continue;
      const input = inputs[player.uid] ?? {};
      if (player.type === "human") {
        const sequence = input.actionSeq ?? 0;
        if (sequence > (seenActionSeq[player.uid] ?? 0)) {
          seenActionSeq[player.uid] = sequence;
          resolveAction(player, input.action, now);
        }
        if (input.skillAt > (seenSkillAt[player.uid] ?? 0)) {
          seenSkillAt[player.uid] = input.skillAt;
          const spKey = player.team === "blue" ? "spBlue" : "spRed";
          // 技能文字保留角色原文；原型中統一為下一次成功操作的賽制加成。
          if (state[spKey] >= 100) {
            state[spKey] = 0;
            skillArmed.add(player.team);
            statFor(player.uid).skillsUsed += 1;
            state.lastResult = `${getCharacter(choicesState[player.uid]?.characterId)?.skill?.name ?? "必殺技"} 已蓄力`;
          }
        }
      } else if (player.type === "ai" && lastAiRound[teamName] !== state.promptIndex && now >= state.roundEndsAt - profile.roundMs + profile.aiDelayMs) {
        lastAiRound[teamName] = state.promptIndex;
        const skillBonus = (getCharacter(choicesState[player.uid]?.characterId)?.stats?.control ?? 70) / 1000;
        const hitChance = Math.min(.98, (player.difficulty === "hard" ? .86 : player.difficulty === "easy" ? .42 : .66) + skillBonus);
        const spKey = teamName === "blue" ? "spBlue" : "spRed";
        const skillChance = player.difficulty === "hard" ? .85 : player.difficulty === "normal" ? .55 : .25;
        if (state[spKey] >= 100 && Math.random() < skillChance) {
          state[spKey] = 0;
          skillArmed.add(teamName);
          statFor(player.uid).skillsUsed += 1;
        }
        const aiAction = Math.random() < hitChance ? expectedAction : profile.actions.find((item) => item.id !== expectedAction)?.id;
        resolveAction(player, aiAction, now);
        const opponentSpKey = teamName === "blue" ? "spRed" : "spBlue";
        if (player.difficulty === "hard" && aiAction === expectedAction && state[opponentSpKey] >= 100 && Math.random() < .35) {
          state[opponentSpKey] = 75;
          statFor(player.uid).blocks += 1;
          state.lastResult = "傳奇 AI 預判反制了對手必殺技";
        }
      }
    }
  }

  function step(now) {
    if (state.winner) return;
    if (state.countdownEndsAt && now < state.countdownEndsAt) return;
    const rules = profile.rules;
    if (rules.kind === "timed") {
      if (!state.matchEndsAt) state.matchEndsAt = Math.max(now, state.countdownEndsAt || now) + rules.matchMs;
      const elapsed = rules.matchMs - Math.max(0, state.matchEndsAt - now);
      state.period = elapsed >= rules.matchMs / 2 ? 2 : 1;
      if (now >= state.matchEndsAt && !state.penaltyPhase) {
        if (state.scoreBlue !== state.scoreRed) {
          state.winner = state.scoreBlue > state.scoreRed ? "blue" : "red";
          state.lastResult = "終場哨響";
          return;
        }
        state.penaltyPhase = true;
        state.penaltyRound = 0;
        state.lastResult = "進入點球大戰";
        beginRound(now);
      }
    }
    applyInputs(now);
    if (now >= state.roundEndsAt + 550) {
      if (rules.kind === "golf") {
        for (const teamName of ["blue", "red"]) {
          if (!answered.has(teamName)) state[teamName === "blue" ? "scoreBlue" : "scoreRed"] += rules.missStrokes;
        }
        state.hole += 1;
        if (state.hole > rules.holes && state.scoreBlue !== state.scoreRed) state.winner = state.scoreBlue < state.scoreRed ? "blue" : "red";
      } else if (rules.kind === "innings") {
        state.inning += 1;
        if (state.inning > rules.innings && state.scoreBlue !== state.scoreRed) state.winner = state.scoreBlue > state.scoreRed ? "blue" : "red";
      } else if (rules.kind === "timed" && state.penaltyPhase) {
        state.penaltyRound += 1;
        if (state.penaltyRound >= 5 && state.penaltiesBlue !== state.penaltiesRed) state.winner = state.penaltiesBlue > state.penaltiesRed ? "blue" : "red";
      }
      if (state.winner) return;
      state.promptIndex = ((state.promptIndex ?? 0) + 1) % profile.prompts.length;
      beginRound(now);
    }
  }

  function tick(timestamp) {
    if (stopped) return;
    if (authority) {
      const now = Date.now();
      const dt = lastFrame ? Math.min((timestamp - lastFrame) / 1000, .05) : 0;
      lastFrame = timestamp;
      if (state.countdownEndsAt && now < state.countdownEndsAt) {
        state.prompt = `比賽倒數 ${Math.ceil((state.countdownEndsAt - now) / 1000)}`;
      } else {
        if (!state.roundEndsAt) beginRound(now);
        step(now);
      }
      if (timestamp - lastPublish >= 100) {
        lastPublish = timestamp;
        state.updatedAt = Date.now();
        onState({ ...state });
      }
      if (state.winner && !finishSent) { finishSent = true; onFinish(state.winner); }
      void dt;
    }
    render();
    frame = requestAnimationFrame(tick);
  }

  function setSnapshot(next) { if (!authority && next) state = { ...next }; render(); }
  function setAuthority(nextValue) {
    const next = Boolean(nextValue);
    if (next === authority) return;
    authority = next;
    lastFrame = 0;
    if (authority && !state.winner && (!state.roundEndsAt || state.roundEndsAt < Date.now())) beginRound(Date.now());
    if (authority && state.roundEndsAt > Date.now()) expectedAction = profile.prompts[state.promptIndex % profile.prompts.length].expected;
  }
  function start(initial) {
    stopped = false;
    if (initial) state = { ...initial };
    if (!frame) frame = requestAnimationFrame(tick);
  }
  function stop() { stopped = true; if (frame) cancelAnimationFrame(frame); frame = 0; }

  return {
    start, stop, setSnapshot,
    setInputs(next) { inputs = next ?? {}; },
    setPlayers(next) { playersState = next ?? {}; },
    setChoices(next) { choicesState = next ?? {}; },
    setAuthority,
    sendInput(direction, skill = false) { onInput(direction, skill); },
    sendAction(action) { onInput(null, false, action); },
    getState() { return { ...state }; },
    getTeam() { return team; },
    getUid() { return uid; }
  };
}
