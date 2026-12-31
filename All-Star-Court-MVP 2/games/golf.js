import { createInitialPrototypeState, createPrototypeEngine } from "./prototypeEngine.js";

const profile = {
  sport: "golf", title: "高爾夫三桿攻果嶺", scene: "golf", rules: { kind: "golf", holes: 3, correctStrokes: 3, missStrokes: 5 }, roundMs: 3000, aiDelayMs: 800,
  colors: { bg: "#87b8dd", surface: "#3f9a58", accent: "#fff" },
  actions: [{ id: "drive", label: "開球" }, { id: "approach", label: "攻果嶺" }, { id: "putt", label: "推桿" }],
  prompts: [
    { text: "第一桿從發球台開始，選擇開球", expected: "drive" },
    { text: "球已到球道，選擇鐵桿攻果嶺", expected: "approach" },
    { text: "球停在果嶺，選擇推桿進洞", expected: "putt" }
  ]
};
export const ACTIONS = profile.actions;
export const INSTRUCTIONS = "共三洞比總桿數；情境選擇正確用較少桿，錯誤加桿。";
export const createInitialState = () => createInitialPrototypeState(profile);
export const createGameEngine = (options) => createPrototypeEngine(profile, options);
