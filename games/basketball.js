import { createInitialPrototypeState, createPrototypeEngine } from "./prototypeEngine.js";

const profile = {
  sport: "basketball", title: "籃球鬥牛攻防", scene: "basketball", rules: { kind: "basketball", target: 11, winBy: 2, actionPoints: { drive: 1, pass: 0, three: 2, screen: 0, steal: 0, block: 0 } }, roundMs: 2700, aiDelayMs: 700,
  colors: { bg: "#633b21", surface: "#b8753e", accent: "#ffe29b" },
  actions: [{ id: "drive", label: "切入" }, { id: "pass", label: "傳球／助攻" }, { id: "three", label: "空位三分" }, { id: "screen", label: "擋拆掩護" }, { id: "steal", label: "抄截" }, { id: "block", label: "火鍋封阻" }],
  prompts: [
    { text: "防守者重心偏高，選擇切入攻框", expected: "drive" },
    { text: "防守者封鎖突破路線，選擇傳導假動作", expected: "pass" },
    { text: "防守者退守禁區，選擇空位三分", expected: "three" },
    { text: "隊友持球被包夾，選擇擋拆或傳球", expected: "screen" },
    { text: "對手橫傳失誤，抓準時機抄截", expected: "steal" },
    { text: "對手已起跳出手，抓準時間火鍋封阻", expected: "block" }
  ]
};
export const ACTIONS = profile.actions;
export const INSTRUCTIONS = "看攻防情境選擇切入、傳球、三分、擋拆、抄截或火鍋；團隊模式由輪到的隊員操作。";
export const createInitialState = () => createInitialPrototypeState(profile);
export const createGameEngine = (options) => createPrototypeEngine(profile, options);
