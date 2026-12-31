import { createInitialPrototypeState, createPrototypeEngine } from "./prototypeEngine.js";

const profile = {
  sport: "tennis", title: "網球底線回合", scene: "court", rules: { kind: "tennis", setsToWin: 2, gamesToWin: 6, tiebreakTo: 7 }, roundMs: 2800, aiDelayMs: 720,
  colors: { bg: "#143b54", surface: "#246b73", accent: "#f0cf4a" },
  actions: [{ id: "short", label: "放小球" }, { id: "lob", label: "高吊球" }, { id: "drive", label: "底線強擊" }],
  prompts: [
    { text: "來球落在前場，快速選擇放小球", expected: "short" },
    { text: "對手退到後場，選擇高吊球越過對手", expected: "lob" },
    { text: "來球在底線中間，選擇正拍強擊", expected: "drive" }
  ]
};
export const ACTIONS = profile.actions;
export const INSTRUCTIONS = "每次正確處理拿一分，依 15、30、40、AD 累積成局；三盤兩勝。";
export const createInitialState = () => createInitialPrototypeState(profile);
export const createGameEngine = (options) => createPrototypeEngine(profile, options);
