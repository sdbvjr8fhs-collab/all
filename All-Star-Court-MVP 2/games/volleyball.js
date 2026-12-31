import { createInitialPrototypeState, createPrototypeEngine } from "./prototypeEngine.js";

const profile = {
  sport: "volleyball", title: "排球接發與快攻", scene: "volleyball", rules: { kind: "race", target: 15, winBy: 2, scoreActions: ["spike"] }, roundMs: 2900, aiDelayMs: 760,
  colors: { bg: "#123f59", surface: "#3878a0", accent: "#f8d450" },
  actions: [{ id: "receive", label: "接發球" }, { id: "set", label: "舉球" }, { id: "spike", label: "扣殺" }],
  prompts: [
    { text: "強力跳發來球，第一拍要穩定接發", expected: "receive" },
    { text: "一傳到位，選擇舉球組織進攻", expected: "set" },
    { text: "舉球已到網前，抓時機起跳扣殺", expected: "spike" }
  ]
};
export const ACTIONS = profile.actions;
export const INSTRUCTIONS = "單局 15 分且領先 2 分；依序接發、舉球、扣殺，隊員輪流操作。";
export const createInitialState = () => createInitialPrototypeState(profile);
export const createGameEngine = (options) => createPrototypeEngine(profile, options);
