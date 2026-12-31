import { createInitialPrototypeState, createPrototypeEngine } from "./prototypeEngine.js";

const profile = {
  sport: "baseball", title: "棒球投打猜球", scene: "baseball", rules: { kind: "innings", innings: 3 }, roundMs: 2500, aiDelayMs: 670,
  colors: { bg: "#164733", surface: "#bb8d59", accent: "#fff" },
  actions: [{ id: "fastball", label: "直球" }, { id: "slider", label: "滑球" }, { id: "forkball", label: "指叉球" }],
  prompts: [
    { text: "打者等待進壘快的球，選擇直球", expected: "fastball" },
    { text: "打者提早出棒，選擇滑球變化", expected: "slider" },
    { text: "打者追打高球，選擇指叉球下墜", expected: "forkball" }
  ]
};
export const ACTIONS = profile.actions;
export const INSTRUCTIONS = "一個情境回合代表一局；三局同分時繼續延長局。";
export const createInitialState = () => createInitialPrototypeState(profile);
export const createGameEngine = (options) => createPrototypeEngine(profile, options);
