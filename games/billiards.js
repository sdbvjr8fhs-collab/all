import { createInitialPrototypeState, createPrototypeEngine } from "./prototypeEngine.js";

const profile = {
  sport: "billiards", title: "撞球走位與進攻", scene: "billiards", rules: { kind: "sets", setsToWin: 2, target: 9, winBy: 0, scoreActions: ["pot", "bank"] }, roundMs: 2800, aiDelayMs: 730,
  colors: { bg: "#29251f", surface: "#19764d", accent: "#f2d28b" },
  actions: [{ id: "pot", label: "直接進攻" }, { id: "bank", label: "借庫球" }, { id: "safety", label: "防守做球" }],
  prompts: [
    { text: "目標球直線可進袋，選擇直接進攻", expected: "pot" },
    { text: "直線受阻但庫邊開放，選擇借庫球", expected: "bank" },
    { text: "沒有穩定進攻線，選擇防守做球", expected: "safety" }
  ]
};
export const ACTIONS = profile.actions;
export const INSTRUCTIONS = "9 號球制，先贏兩局取勝；直接進攻或借庫有效進球，安全球不直接得分。";
export const createInitialState = () => createInitialPrototypeState(profile);
export const createGameEngine = (options) => createPrototypeEngine(profile, options);
