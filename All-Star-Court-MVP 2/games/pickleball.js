import { createInitialPrototypeState, createPrototypeEngine } from "./prototypeEngine.js";

const profile = {
  sport: "pickleball", title: "匹克球 Kitchen 對決", scene: "pickleball", rules: { kind: "race", target: 11, winBy: 2 }, roundMs: 2500, aiDelayMs: 650,
  colors: { bg: "#174d49", surface: "#36a787", accent: "#ffe15b" },
  actions: [{ id: "dink", label: "丁克放短" }, { id: "drive", label: "第三球抽擊" }, { id: "lob", label: "吊高球" }],
  prompts: [
    { text: "雙方在 Kitchen 網前，選擇丁克放短", expected: "dink" },
    { text: "對手回球偏高，選擇第三球抽擊", expected: "drive" },
    { text: "對手貼網進攻，選擇吊高球越頂", expected: "lob" }
  ]
};
export const ACTIONS = profile.actions;
export const INSTRUCTIONS = "每個正確回合得一分，先到 11 分且領先 2 分取勝。";
export const createInitialState = () => createInitialPrototypeState(profile);
export const createGameEngine = (options) => createPrototypeEngine(profile, options);
