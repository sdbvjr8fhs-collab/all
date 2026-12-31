import { createInitialPrototypeState, createPrototypeEngine } from "./prototypeEngine.js";

const profile = {
  sport: "badminton", title: "羽球前後場拉吊", scene: "badminton", rules: { kind: "sets", setsToWin: 2, target: 11, winBy: 2 }, roundMs: 2400, aiDelayMs: 620,
  colors: { bg: "#12454c", surface: "#207b7f", accent: "#e2f878" },
  actions: [{ id: "clear", label: "高遠球" }, { id: "drop", label: "網前小球" }, { id: "smash", label: "跳躍殺球" }],
  prompts: [
    { text: "對手站在網前，選擇高遠球調動後場", expected: "clear" },
    { text: "對手退到後場，選擇網前小球", expected: "drop" },
    { text: "來球浮高，選擇跳躍殺球", expected: "smash" }
  ]
};
export const ACTIONS = profile.actions;
export const INSTRUCTIONS = "採三局兩勝，每局 11 分並領先 2 分；看前後場提示選擇高遠、放網或殺球。";
export const createInitialState = () => createInitialPrototypeState(profile);
export const createGameEngine = (options) => createPrototypeEngine(profile, options);
