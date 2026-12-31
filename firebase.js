import { firebaseConfig, hasFirebaseConfig } from "./firebase-config.js";
import { PLAYERS, SPORTS_CONFIG } from "./players.js";

let firebaseAppSdk;
let firebaseAuthSdk;
let firebaseDatabaseSdk;
let firebaseImportError = null;
if (hasFirebaseConfig()) {
  try {
    [firebaseAppSdk, firebaseAuthSdk, firebaseDatabaseSdk] = await Promise.all([
      import("https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js"),
      import("https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js"),
      import("https://www.gstatic.com/firebasejs/13.5.1/firebase-database.js")
    ]);
  } catch (error) {
    firebaseImportError = error;
  }
}

let app;
let auth;
let db;
let authPromise;
const scheduledInputCleanup = new Set();
const ROOM_TTL_MS = 6 * 60 * 60 * 1000;
const LOCAL_DB = { localDemo: true };
const LOCAL_STORAGE_KEY = "all-star-court-local-demo-v1";
const localListeners = new Set();
const localDisconnectPaths = new Set();
let memoryRoot = {};

export function isDemoMode() { return !hasFirebaseConfig(); }

function readLocalRoot() {
  try {
    const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
    return stored ? JSON.parse(stored) : memoryRoot;
  }
  catch { return memoryRoot; }
}

function pathParts(path) { return String(path || "").split("/").filter(Boolean); }
function localRead(path) {
  return pathParts(path).reduce((value, part) => value?.[part], readLocalRoot()) ?? null;
}
function localWrite(path, value, merge = false) {
  const root = readLocalRoot();
  const parts = pathParts(path);
  let node = root;
  for (const part of parts.slice(0, -1)) node = node[part] ??= {};
  if (!parts.length) memoryRoot = value ?? {};
  else if (value === null) delete node[parts.at(-1)];
  else if (merge) node[parts.at(-1)] = { ...(node[parts.at(-1)] ?? {}), ...value };
  else node[parts.at(-1)] = value;
  const next = parts.length ? root : memoryRoot;
  memoryRoot = next;
  try { localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(next)); } catch {}
  notifyLocalListeners(path);
}
function notifyLocalListeners(changedPath = "") {
  for (const listener of localListeners) {
    if (!changedPath || listener.path === changedPath || listener.path.startsWith(`${changedPath}/`) || changedPath.startsWith(`${listener.path}/`)) {
      listener.callback({ val: () => localRead(listener.path), exists: () => localRead(listener.path) !== null });
    }
  }
}

if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key === LOCAL_STORAGE_KEY) notifyLocalListeners();
  });
  window.addEventListener("pagehide", () => {
    for (const path of localDisconnectPaths) localWrite(path, null);
    localDisconnectPaths.clear();
  });
}

function ref(databaseValue, path = "") {
  return databaseValue === LOCAL_DB ? { localDemo: true, path } : firebaseDatabaseSdk.ref(databaseValue, path);
}
async function get(reference) {
  if (!reference.localDemo) return firebaseDatabaseSdk.get(reference);
  const value = localRead(reference.path);
  return { val: () => value, exists: () => value !== null };
}
async function set(reference, value) {
  if (!reference.localDemo) return firebaseDatabaseSdk.set(reference, value);
  localWrite(reference.path, value);
}
async function update(reference, value) {
  if (!reference.localDemo) return firebaseDatabaseSdk.update(reference, value);
  localWrite(reference.path, value, true);
}
async function remove(reference) {
  if (!reference.localDemo) return firebaseDatabaseSdk.remove(reference);
  localDisconnectPaths.delete(reference.path);
  localWrite(reference.path, null);
}
function onValue(reference, callback, onError) {
  if (!reference.localDemo) return firebaseDatabaseSdk.onValue(reference, callback, onError);
  const listener = { path: reference.path, callback };
  localListeners.add(listener);
  callback({ val: () => localRead(reference.path), exists: () => localRead(reference.path) !== null });
  return () => localListeners.delete(listener);
}
async function runTransaction(reference, updater) {
  if (!reference.localDemo) return firebaseDatabaseSdk.runTransaction(reference, updater, { applyLocally: false });
  const current = localRead(reference.path);
  const next = updater(current);
  if (next === undefined) return { committed: false, snapshot: { val: () => current } };
  localWrite(reference.path, next);
  return { committed: true, snapshot: { val: () => next } };
}
function onDisconnect(reference) {
  if (!reference.localDemo) return firebaseDatabaseSdk.onDisconnect(reference);
  return { remove: async () => { localDisconnectPaths.add(reference.path); } };
}
function push(reference) {
  if (!reference.localDemo) return firebaseDatabaseSdk.push(reference);
  return { localDemo: true, path: `${reference.path}/local_${crypto.randomUUID()}` };
}

function services() {
  if (!hasFirebaseConfig()) return { auth: null, db: LOCAL_DB };
  if (firebaseImportError) throw Object.assign(new Error(`無法載入 Firebase SDK：${firebaseImportError.message}`), { code: "sdk/load-failed" });
  if (!app) {
    app = firebaseAppSdk.initializeApp(firebaseConfig);
    auth = firebaseAuthSdk.getAuth(app);
    db = firebaseDatabaseSdk.getDatabase(app);
  }
  return { auth, db };
}

export async function ensureSignedIn() {
  if (isDemoMode()) {
    let uid = sessionStorage.getItem("all-star-court-demo-uid");
    if (!uid) {
      uid = `demo_${crypto.randomUUID()}`;
      sessionStorage.setItem("all-star-court-demo-uid", uid);
    }
    return { uid, isDemo: true };
  }
  const { auth: currentAuth } = services();
  if (currentAuth.currentUser) return currentAuth.currentUser;
  if (!authPromise) authPromise = firebaseAuthSdk.signInAnonymously(currentAuth).finally(() => { authPromise = null; });
  const credential = await authPromise;
  return credential.user;
}

function database() { return services().db; }
function roomRef(code, childPath = "") { return ref(database(), `rooms/${code}${childPath ? `/${childPath}` : ""}`); }
function makeRoomCode() { return String(1000 + crypto.getRandomValues(new Uint16Array(1))[0] % 9000); }
function activeSlots(mode) {
  if (mode === "1v1") return ["slot_1", "slot_2"];
  if (mode === "2v2") return ["slot_1", "slot_2", "slot_3", "slot_4"];
  return ["slot_1", "slot_2", "slot_3", "slot_4", "slot_5", "slot_6"];
}
function teamForSlot(slot, mode) {
  return Number(slot.slice(-1)) % 2 === 1 ? "blue" : "red";
}

export async function createRoom({ sport, mode, displayName, characterId }) {
  if (!SPORTS_CONFIG[sport]?.modes.includes(mode)) throw new Error("這項運動不支援目前選擇的賽制，請重新選擇。");
  const user = await ensureSignedIn();
  const room = (code) => ({
    meta: { sport, mode, status: "waiting", hostId: user.uid, createdAt: Date.now() },
    players: { slot_1: { uid: user.uid, type: "human", name: displayName, team: "blue", joinedAt: Date.now() } },
    choices: { [user.uid]: { characterId } }, ready: {}, presence: { [user.uid]: true },
    gameState: null, inputs: {}, joinRequests: {}, leaveRequests: {}
  });
  for (let attempt = 0; attempt < 30; attempt += 1) {
    const code = makeRoomCode();
    const result = await runTransaction(roomRef(code), (current) => {
      if (current === null) return room(code);
      const oldHost = current.meta?.hostId;
      const expiredAndUnhosted = Date.now() - (current.meta?.createdAt ?? Date.now()) > ROOM_TTL_MS && !current.presence?.[oldHost];
      return expiredAndUnhosted || (isDemoMode() && current.meta?.status === "closed") ? room(code) : undefined;
    }, { applyLocally: false });
    if (result.committed) {
      await markPresence(code, user.uid);
      return { code, uid: user.uid, slot: "slot_1" };
    }
  }
  throw new Error("暫時無法取得空房號，請再試一次。");
}

export async function joinRoom(code, displayName) {
  const user = await ensureSignedIn();
  const snapshot = await get(roomRef(code, "meta"));
  if (!snapshot.exists()) throw new Error("找不到這個房間。");
  const meta = snapshot.val();
  if (!PLAYERS[meta.sport]) throw new Error("這個房間的運動項目目前不支援。");
  if (!SPORTS_CONFIG[meta.sport]?.modes.includes(meta.mode)) throw new Error("房間賽制資料不正確，請房主重新建立房間。");
  if (meta.status !== "waiting") throw new Error("這個房間已經開賽或關閉。");
  const hostPresence = (await get(roomRef(code, `presence/${meta.hostId}`))).val() === true;
  if (Date.now() - (meta.createdAt ?? Date.now()) > ROOM_TTL_MS && !hostPresence) throw new Error("這個房間已過期，請請房主重新建立房間。");
  await markPresence(code, user.uid);
  await set(roomRef(code, `joinRequests/${user.uid}`), {
    uid: user.uid, name: displayName, characterId: PLAYERS[meta.sport][0].id, status: "pending", requestedAt: Date.now()
  });
  return { code, uid: user.uid, pending: true };
}

async function markPresence(code, uid) {
  const presenceRef = roomRef(code, `presence/${uid}`);
  await onDisconnect(presenceRef).remove();
  await set(presenceRef, true);
}

export async function clearPresence(code, uid) {
  await remove(roomRef(code, `presence/${uid}`));
}

export function listenRoom(code, callback, onError) {
  const state = { meta: null, players: {}, choices: {}, ready: {}, presence: {}, inputs: {}, gameState: null };
  const stopFns = [
    ["meta", "meta"], ["players", "players"], ["choices", "choices"],
    ["ready", "ready"], ["presence", "presence"], ["inputs", "inputs"], ["gameState", "gameState"]
  ].map(([key, path]) => onValue(roomRef(code, path), (snapshot) => {
    state[key] = snapshot.val() ?? (key === "meta" || key === "gameState" ? null : {});
    callback({ ...state });
  }, onError));
  return () => stopFns.forEach((stop) => stop());
}

export function listenOwnJoinRequest(code, uid, callback, onError) {
  return onValue(roomRef(code, `joinRequests/${uid}`), (snapshot) => callback(snapshot.val()), onError);
}

export function listenHostRequests(code, callback, onError) {
  return onValue(roomRef(code, "joinRequests"), (snapshot) => callback(snapshot.val() ?? {}), onError);
}

export function listenHostLeaves(code, callback, onError) {
  return onValue(roomRef(code, "leaveRequests"), (snapshot) => callback(snapshot.val() ?? {}), onError);
}

export async function hostAcceptJoin(code, request, mode) {
  const slots = activeSlots(mode);
  const currentPlayers = (await get(roomRef(code, "players"))).val() ?? {};
  const existing = Object.entries(currentPlayers).find(([, player]) => player.uid === request.uid);
  if (existing) {
    await update(roomRef(code, `joinRequests/${request.uid}`), { status: "accepted", slot: existing[0] });
    return existing[0];
  }
  for (const slot of slots) {
    if (currentPlayers[slot]) continue;
    const result = await runTransaction(roomRef(code, `players/${slot}`), (current) => current === null
      ? { uid: request.uid, type: "human", name: request.name, team: teamForSlot(slot, mode), joinedAt: Date.now() }
      : undefined, { applyLocally: false });
    if (!result.committed) continue;
    await set(roomRef(code, `choices/${request.uid}`), { characterId: request.characterId });
    await update(roomRef(code, `joinRequests/${request.uid}`), { status: "accepted", slot });
    return slot;
  }
  await update(roomRef(code, `joinRequests/${request.uid}`), { status: "full" });
  return null;
}

export async function hostAddAI(code, mode, sport, team = "red", difficulty = "normal") {
  const characterId = PLAYERS[sport]?.[0]?.id;
  if (!characterId) throw new Error("這個運動沒有可用的 AI 角色資料。");
  const slots = activeSlots(mode);
  const currentPlayers = (await get(roomRef(code, "players"))).val() ?? {};
  const slot = slots.find((slotId) => !currentPlayers[slotId] && teamForSlot(slotId, mode) === team);
  if (!slot) throw new Error("房間已滿，沒有空位可加入 AI。");
  const result = await runTransaction(roomRef(code, `players/${slot}`), (current) => current === null
    ? { uid: `ai_${slot}`, type: "ai", name: "AI 對手", difficulty, team: teamForSlot(slot, mode), joinedAt: Date.now() }
    : undefined, { applyLocally: false });
  if (!result.committed) throw new Error("空位剛被使用，請再試一次。");
  await set(roomRef(code, `choices/ai_${slot}`), { characterId });
  await set(roomRef(code, `ready/ai_${slot}`), true);
  return slot;
}

export async function setChoice(code, uid, characterId) {
  await set(roomRef(code, `choices/${uid}`), { characterId });
}

export async function setReady(code, uid, isReady) {
  if (isReady) await set(roomRef(code, `ready/${uid}`), true);
  else await remove(roomRef(code, `ready/${uid}`));
}

export async function setInput(code, uid, direction, skillAt = 0, action = "", actionSeq = 0) {
  const inputRef = roomRef(code, `inputs/${uid}`);
  const cleanupKey = `${code}:${uid}`;
  if (!scheduledInputCleanup.has(cleanupKey)) {
    await onDisconnect(inputRef).remove();
    scheduledInputCleanup.add(cleanupKey);
  }
  await set(inputRef, { direction, skillAt, action, actionSeq, at: Date.now() });
}

export async function hostStartMatch(code, roomState, initialState) {
  const active = activeSlots(roomState.meta.mode).map((slot) => roomState.players?.[slot]).filter(Boolean);
  if (active.length !== activeSlots(roomState.meta.mode).length) throw new Error("房間人數不足，請加入玩家或 AI。");
  const choices = roomState.choices ?? {};
  const ready = roomState.ready ?? {};
  for (const player of active) {
    const id = player.type === "ai" ? player.uid : player.uid;
    if (!choices[id]?.characterId || (player.type === "human" && ready[id] !== true)) throw new Error("所有玩家都要選角並準備完成。");
  }
  if (!initialState || initialState.sport !== roomState.meta.sport) throw new Error("找不到這款運動的引擎初始狀態。");
  await set(roomRef(code, "gameState"), initialState);
  await update(roomRef(code, "meta"), { status: "playing" });
}

export async function hostSetGameState(code, gameState) {
  await set(roomRef(code, "gameState"), { ...gameState, updatedAt: Date.now() });
}

export async function hostFinishMatch(code) {
  await update(roomRef(code, "meta"), { status: "finished" });
}

export async function hostRematch(code) {
  const players = (await get(roomRef(code, "players"))).val() ?? {};
  await Promise.all([
    remove(roomRef(code, "gameState")),
    remove(roomRef(code, "inputs")),
    remove(roomRef(code, "ready"))
  ]);
  for (const player of Object.values(players)) {
    if (player.type === "ai") await set(roomRef(code, `ready/${player.uid}`), true);
  }
  await update(roomRef(code, "meta"), { status: "waiting" });
}

export async function saveMatchResult(code, resultData) {
  const matchRef = push(ref(database(), "matches"));
  await set(matchRef, { ...resultData, roomCode: code, finishedAt: Date.now() });
}

export async function hostRemovePlayer(code, uid, slot) {
  await Promise.all([
    remove(roomRef(code, `players/${slot}`)), remove(roomRef(code, `choices/${uid}`)),
    remove(roomRef(code, `ready/${uid}`)), remove(roomRef(code, `inputs/${uid}`)),
    remove(roomRef(code, `leaveRequests/${uid}`))
  ]);
}

export async function requestLeave(code, uid, isHost, roomState) {
  if (isHost) {
    const nextHost = Object.values(roomState.players ?? {}).find((player) => player.uid !== uid && player.type === "human" && roomState.presence?.[player.uid]);
    if (nextHost) await update(roomRef(code, "meta"), { hostId: nextHost.uid });
    else await update(roomRef(code, "meta"), { status: "closed" });
  }
  await set(roomRef(code, `leaveRequests/${uid}`), { uid, requestedAt: Date.now() });
  await remove(roomRef(code, `inputs/${uid}`));
  await remove(roomRef(code, `presence/${uid}`));
}

export async function hostTryClaim(code, myUid) {
  const metaRef = roomRef(code, "meta");
  const result = await runTransaction(metaRef, (meta) => {
    if (!meta || meta.hostId === myUid) return undefined;
    return { ...meta, hostId: myUid };
  }, { applyLocally: false });
  return result.committed && result.snapshot.val()?.hostId === myUid;
}

export async function hostHandleDisconnected(code, players, presence, status, disconnectedSince = {}) {
  const now = Date.now();
  for (const [slot, player] of Object.entries(players ?? {})) {
    if (player.type !== "human" || presence?.[player.uid] === true || now - (disconnectedSince[player.uid] ?? now) < 10000) continue;
    if (status === "playing") {
      await update(roomRef(code, `players/${slot}`), { uid: `ai_${slot}`, type: "ai", name: "AI 接手", difficulty: "normal", joinedAt: now });
      await set(roomRef(code, `ready/ai_${slot}`), true);
      const oldChoice = (await get(roomRef(code, `choices/${player.uid}`))).val();
      await remove(roomRef(code, `choices/${player.uid}`));
      if (oldChoice) await set(roomRef(code, `choices/ai_${slot}`), oldChoice);
      await remove(roomRef(code, `inputs/${player.uid}`));
    } else {
      await hostRemovePlayer(code, player.uid, slot);
    }
  }
}

export async function hostSetMeta(code, data) { await update(roomRef(code, "meta"), data); }
