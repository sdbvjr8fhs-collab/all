import { createInitialPrototypeState, createPrototypeEngine } from "./prototypeEngine.js";

const profile = {
  sport: "football", title: "足球攻防限時賽", scene: "football", rules: { kind: "timed", matchMs: 90000, scoreActions: ["shoot"] }, roundMs: 2600, aiDelayMs: 680,
  colors: { bg: "#174a32", surface: "#2e8b57", accent: "#fff" },
  actions: [{ id: "dribble", label: "盤帶突破" }, { id: "pass", label: "直塞傳球" }, { id: "shoot", label: "射門" }],
  prompts: [
    { text: "邊路出現空間，選擇盤帶突破", expected: "dribble" },
    { text: "隊友插入防線身後，選擇直塞傳球", expected: "pass" },
    { text: "進入射門區，抓時機起腳射門", expected: "shoot" }
  ]
};
export const ACTIONS = profile.actions;
export const INSTRUCTIONS = "讀取場上提示選擇盤帶、直塞或射門；只有射門會計進球，兩個半場合計 90 秒，平手進入點球戰。";
export const createInitialState = () => createInitialPrototypeState(profile);
export const createGameEngine = (options) => createPrototypeEngine(profile, options);
