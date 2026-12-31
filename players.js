// 每種運動的賽制文字與引擎設定集中管理，首頁會直接顯示所選項目的規則。
export const SPORTS_CONFIG = {
  tableTennis: { label: "桌球", modes: ["1v1", "2v2"], scoring: "sets", format: "五局三勝；每局 11 分，領先 2 分才取勝。", engine: "./games/tableTennis.js" },
  tennis: { label: "網球", modes: ["1v1", "2v2"], scoring: "tennis", format: "三盤兩勝；每盤先拿 6 局並領先 2 局，6 比 6 進入搶七。", engine: "./games/tennis.js" },
  pickleball: { label: "匹克球", modes: ["1v1", "2v2"], scoring: "race", format: "單局 11 分；必須領先 2 分。", engine: "./games/pickleball.js" },
  basketball: { label: "籃球", modes: ["1v1", "3v3"], scoring: "basketball", format: "鬥牛先得 11 分且領先 2 分；一般進球 1 分，三分球 2 分。", engine: "./games/basketball.js" },
  badminton: { label: "羽球", modes: ["1v1", "2v2"], scoring: "sets", format: "三局兩勝；每局 11 分，領先 2 分取勝。", engine: "./games/badminton.js" },
  volleyball: { label: "排球", modes: ["2v2", "3v3"], scoring: "race", format: "單局 15 分，領先 2 分取勝。", engine: "./games/volleyball.js" },
  football: { label: "足球", modes: ["1v1", "3v3"], scoring: "timed", format: "兩個半場共 90 秒；進球多者勝，平手進入點球戰。", engine: "./games/football.js" },
  baseball: { label: "棒球", modes: ["1v1", "2v2"], scoring: "innings", format: "三局突破僵局制；三局後得分多者勝，同分延長。", engine: "./games/baseball.js" },
  golf: { label: "高爾夫", modes: ["1v1", "2v2"], scoring: "golf", format: "三洞比總桿；總桿較低者勝，平手逐洞加賽。", engine: "./games/golf.js" },
  billiards: { label: "撞球", modes: ["1v1", "2v2"], scoring: "sets", format: "9 號球制，三局兩勝；安全球不直接得分。", engine: "./games/billiards.js" }
};

export const PLAYERS = {
  "tableTennis": [
    {
      "id": "tt_01",
      "name": "馬龍 (Ma Long)",
      "sport": "tableTennis",
      "role": "全能六邊形",
      "skill": {
        "name": "六邊形戰士",
        "effect": "發動後 3 回合內自身擊球威力與防守範圍全面 +25%"
      },
      "avatar": {
        "color": "#2468bd",
        "number": "1",
        "initials": "ML"
      }
    },
    {
      "id": "tt_02",
      "name": "樊振東 (Fan Zhendong)",
      "sport": "tableTennis",
      "role": "暴力反手",
      "skill": {
        "name": "霸王擰",
        "effect": "回擊速度瞬間提升 60%，大幅提高對手失誤率"
      },
      "avatar": {
        "color": "#2468bd",
        "number": "2",
        "initials": "FZ"
      }
    },
    {
      "id": "tt_03",
      "name": "林昀儒 (Lin Yun-Ju)",
      "sport": "tableTennis",
      "role": "沉默殺手",
      "skill": {
        "name": "反手擰拉",
        "effect": "回球帶有極低平的詭異側旋，縮短對手反應判定區"
      },
      "avatar": {
        "color": "#2468bd",
        "number": "3",
        "initials": "LYJ"
      }
    },
    {
      "id": "tt_04",
      "name": "王楚欽 (Wang Chuqin)",
      "sport": "tableTennis",
      "role": "強力近台",
      "skill": {
        "name": "左手暴衝",
        "effect": "連續進攻時每一球球速額外疊加 +8%"
      },
      "avatar": {
        "color": "#2468bd",
        "number": "4",
        "initials": "WC"
      }
    },
    {
      "id": "tt_05",
      "name": "張本智和 (Tomokazu Harimoto)",
      "sport": "tableTennis",
      "role": "極速吼叫",
      "skill": {
        "name": "超頻連擊",
        "effect": "得分後下一球直接獲得 15% SP 並加快對手出球節奏"
      },
      "avatar": {
        "color": "#2468bd",
        "number": "5",
        "initials": "TH"
      }
    },
    {
      "id": "tt_06",
      "name": "費利克斯·勒布倫 (F. Lebrun)",
      "sport": "tableTennis",
      "role": "直拍快攻",
      "skill": {
        "name": "直拍橫打",
        "effect": "在球桌近台區反應判定區放大 30%"
      },
      "avatar": {
        "color": "#2468bd",
        "number": "6",
        "initials": "FL"
      }
    },
    {
      "id": "tt_07",
      "name": "雨果 (Hugo Calderano)",
      "sport": "tableTennis",
      "role": "力量中遠台",
      "skill": {
        "name": "暴力弧圈",
        "effect": "球觸碰桌面後彈跳變高、擊退對手防守位置"
      },
      "avatar": {
        "color": "#2468bd",
        "number": "7",
        "initials": "HC"
      }
    },
    {
      "id": "tt_08",
      "name": "奧恰洛夫 (D. Ovtcharov)",
      "sport": "tableTennis",
      "role": "潛水艇發球",
      "skill": {
        "name": "潛水艇發球",
        "effect": "發球時球路會突然下墜加速，擾亂接發球時機"
      },
      "avatar": {
        "color": "#2468bd",
        "number": "8",
        "initials": "DO"
      }
    },
    {
      "id": "tt_09",
      "name": "波爾 (Timo Boll)",
      "sport": "tableTennis",
      "role": "旋轉大師",
      "skill": {
        "name": "極致高吊旋轉",
        "effect": "回球滯空變慢但落地後劇烈向右/左偏移"
      },
      "avatar": {
        "color": "#2468bd",
        "number": "9",
        "initials": "TB"
      }
    },
    {
      "id": "tt_10",
      "name": "鄭怡靜 (Cheng I-Ching)",
      "sport": "tableTennis",
      "role": "穩健相持",
      "skill": {
        "name": "鋼鐵防線",
        "effect": "每局一次自動救起一記本來會失誤的絕殺球"
      },
      "avatar": {
        "color": "#2468bd",
        "number": "10",
        "initials": "CIC"
      }
    }
  ],
  "tennis": [
    {
      "id": "te_01",
      "name": "喬科維奇 (N. Djokovic)",
      "sport": "tennis",
      "role": "防守反擊",
      "skill": {
        "name": "橡皮筋防守",
        "effect": "場地極限救球範圍 +40%，救球成功必回深球"
      },
      "avatar": {
        "color": "#ba4a42",
        "number": "1",
        "initials": "ND"
      }
    },
    {
      "id": "te_02",
      "name": "艾卡拉茲 (C. Alcaraz)",
      "sport": "tennis",
      "role": "全能爆發",
      "skill": {
        "name": "神級放小球",
        "effect": "發動後回出一記極貼網的短球，逼對手衝上網前"
      },
      "avatar": {
        "color": "#ba4a42",
        "number": "2",
        "initials": "CA"
      }
    },
    {
      "id": "te_03",
      "name": "辛納 (J. Sinner)",
      "sport": "tennis",
      "role": "暴力底線",
      "skill": {
        "name": "重砲底線",
        "effect": "連續 3 球底線對抽後，下一球自動附加「破防」加速"
      },
      "avatar": {
        "color": "#ba4a42",
        "number": "3",
        "initials": "JS"
      }
    },
    {
      "id": "te_04",
      "name": "納達爾 (R. Nadal)",
      "sport": "tennis",
      "role": "紅土之王",
      "skill": {
        "name": "超級上旋球",
        "effect": "球的彈跳軌跡大幅變高，降低對手的回球力量"
      },
      "avatar": {
        "color": "#ba4a42",
        "number": "4",
        "initials": "RN"
      }
    },
    {
      "id": "te_05",
      "name": "費德勒 (R. Federer)",
      "sport": "tennis",
      "role": "優雅全能",
      "skill": {
        "name": "SABR 偷襲",
        "effect": "接發球時可直接縮短擊球距離，回出高速平擊"
      },
      "avatar": {
        "color": "#ba4a42",
        "number": "5",
        "initials": "RF"
      }
    },
    {
      "id": "te_06",
      "name": "梅德韋傑夫 (D. Medvedev)",
      "sport": "tennis",
      "role": "怪異底線",
      "skill": {
        "name": "章魚回擊",
        "effect": "站位退後時防守成功率提升 25%"
      },
      "avatar": {
        "color": "#ba4a42",
        "number": "6",
        "initials": "DM"
      }
    },
    {
      "id": "te_07",
      "name": "茲韋列夫 (A. Zverev)",
      "sport": "tennis",
      "role": "發球機器",
      "skill": {
        "name": "雷霆 ACE",
        "effect": "發球速度 +35%，直接壓制對手的接發判定條"
      },
      "avatar": {
        "color": "#ba4a42",
        "number": "7",
        "initials": "AZ"
      }
    },
    {
      "id": "te_08",
      "name": "史薇泰克 (I. Świątek)",
      "sport": "tennis",
      "role": "女網霸主",
      "skill": {
        "name": "極速橫掃",
        "effect": "正手擊球力量額外 +20% 且 SP 累積加速"
      },
      "avatar": {
        "color": "#ba4a42",
        "number": "8",
        "initials": "IWT"
      }
    },
    {
      "id": "te_09",
      "name": "謝淑薇 (Hsieh Su-wei)",
      "sport": "tennis",
      "role": "鬼之切球",
      "skill": {
        "name": "魔幻角度",
        "effect": "回球有 50% 機率改變落點至場地邊角大斜線"
      },
      "avatar": {
        "color": "#ba4a42",
        "number": "9",
        "initials": "HSW"
      }
    },
    {
      "id": "te_10",
      "name": "高芙 (C. Gauff)",
      "sport": "tennis",
      "role": "極速跑動",
      "skill": {
        "name": "閃電移速",
        "effect": "角色移動速度常駐 +15%"
      },
      "avatar": {
        "color": "#ba4a42",
        "number": "10",
        "initials": "CG"
      }
    }
  ],
  "pickleball": [
    {
      "id": "pk_01",
      "name": "班·約翰斯 (Ben Johns)",
      "sport": "pickleball",
      "role": "歷史第一",
      "skill": {
        "name": "廚房主宰",
        "effect": "在非截擊區（Kitchen）丁克球（Dink）失誤率歸零"
      },
      "avatar": {
        "color": "#24a789",
        "number": "1",
        "initials": "BJ"
      }
    },
    {
      "id": "pk_02",
      "name": "泰森·麥高芬 (Tyson McGuffin)",
      "sport": "pickleball",
      "role": "熱血進攻",
      "skill": {
        "name": "重砲抽球",
        "effect": "第三球抽球（Third Shot Drive）威力與球速 +30%"
      },
      "avatar": {
        "color": "#24a789",
        "number": "2",
        "initials": "TM"
      }
    },
    {
      "id": "pk_03",
      "name": "安娜·莉·沃特斯 (Anna Leigh Waters)",
      "sport": "pickleball",
      "role": "天才少女",
      "skill": {
        "name": "閃電快手",
        "effect": "網前高速截擊對決（Hands Battle）判定速度 +25%"
      },
      "avatar": {
        "color": "#24a789",
        "number": "3",
        "initials": "ALW"
      }
    },
    {
      "id": "pk_04",
      "name": "費德里科·斯塔克魯德 (F. Staksrud)",
      "sport": "pickleball",
      "role": "穩定大師",
      "skill": {
        "name": "精準落點",
        "effect": "發球與接發球永遠落在對手最難受的深區角落"
      },
      "avatar": {
        "color": "#24a789",
        "number": "4",
        "initials": "FS"
      }
    },
    {
      "id": "pk_05",
      "name": "萊利·紐曼 (Riley Newman)",
      "sport": "pickleball",
      "role": "網前防守",
      "skill": {
        "name": "雙手反拍",
        "effect": "網前截擊防守判定區放大 35%"
      },
      "avatar": {
        "color": "#24a789",
        "number": "5",
        "initials": "RN"
      }
    },
    {
      "id": "pk_06",
      "name": "科林·約翰斯 (Collin Johns)",
      "sport": "pickleball",
      "role": "鐵壁搭檔",
      "skill": {
        "name": "無盡重置（Reset）",
        "effect": "能將對手的強力殺球強制轉化為無傷害短球"
      },
      "avatar": {
        "color": "#24a789",
        "number": "6",
        "initials": "CJ"
      }
    },
    {
      "id": "pk_07",
      "name": "凱瑟琳·帕倫托 (Catherine Parenteau)",
      "sport": "pickleball",
      "role": "全能技巧",
      "skill": {
        "name": "完美吊高球（Lob）",
        "effect": "輕鬆將高球送過對手頭頂逼其退守底線"
      },
      "avatar": {
        "color": "#24a789",
        "number": "7",
        "initials": "CP"
      }
    },
    {
      "id": "pk_08",
      "name": "傑·德維利耶 (Jay Devilliers)",
      "sport": "pickleball",
      "role": "飛人",
      "skill": {
        "name": "Erne 飛身截擊",
        "effect": "從場地側邊繞網暴扣，必殺技直接加速得分"
      },
      "avatar": {
        "color": "#24a789",
        "number": "8",
        "initials": "JD"
      }
    },
    {
      "id": "pk_09",
      "name": "狄倫·弗雷澤 (Dylan Frazier)",
      "sport": "pickleball",
      "role": "反擊專家",
      "skill": {
        "name": "反拍重擊",
        "effect": "防守反擊時有額外 25% 機率觸發暴擊加速"
      },
      "avatar": {
        "color": "#24a789",
        "number": "9",
        "initials": "DF"
      }
    },
    {
      "id": "pk_10",
      "name": "加布里埃爾·塔迪奧 (Gabriel Tardio)",
      "sport": "pickleball",
      "role": "新生代",
      "skill": {
        "name": "極速反應",
        "effect": "每局第一次失分時立刻回復 30% SP"
      },
      "avatar": {
        "color": "#24a789",
        "number": "10",
        "initials": "GT"
      }
    }
  ],
  "basketball": [
    {
      "id": "bb_01",
      "name": "Stephen Curry",
      "sport": "basketball",
      "role": "歷史射手",
      "skill": {
        "name": "Logo Shot",
        "effect": "超遠距離出手三分時，投籃綠條（完美區）放大 40%"
      },
      "avatar": {
        "color": "#ed8a2a",
        "number": "1",
        "initials": "SC"
      }
    },
    {
      "id": "bb_02",
      "name": "LeBron James",
      "sport": "basketball",
      "role": "全能坦克",
      "skill": {
        "name": "坦克切入",
        "effect": "強行突破無法被一般防守動作撞停，進攻成功率 +30%"
      },
      "avatar": {
        "color": "#ed8a2a",
        "number": "2",
        "initials": "LJ"
      }
    },
    {
      "id": "bb_03",
      "name": "Kevin Durant",
      "sport": "basketball",
      "role": "無解死神",
      "skill": {
        "name": "死神幹拔",
        "effect": "無視對手火鍋判定（干擾效果減半）"
      },
      "avatar": {
        "color": "#ed8a2a",
        "number": "3",
        "initials": "KD"
      }
    },
    {
      "id": "bb_04",
      "name": "Giannis Antetokounmpo",
      "sport": "basketball",
      "role": "希臘怪物",
      "skill": {
        "name": "歐洲步暴扣",
        "effect": "切入距離極長，且觸發「扣籃」必進球"
      },
      "avatar": {
        "color": "#ed8a2a",
        "number": "4",
        "initials": "GA"
      }
    },
    {
      "id": "bb_05",
      "name": "Nikola Jokić",
      "sport": "basketball",
      "role": "魔術中鋒",
      "skill": {
        "name": "金雞獨立",
        "effect": "背框單打後仰跳投的出手時機判定放寬 35%"
      },
      "avatar": {
        "color": "#ed8a2a",
        "number": "5",
        "initials": "NJ"
      }
    },
    {
      "id": "bb_06",
      "name": "Luka Dončić",
      "sport": "basketball",
      "role": "節奏大師",
      "skill": {
        "name": "後撤步三分",
        "effect": "假動作晃開對手的成功率 +30%"
      },
      "avatar": {
        "color": "#ed8a2a",
        "number": "6",
        "initials": "LDI"
      }
    },
    {
      "id": "bb_07",
      "name": "Victor Wembanyama",
      "sport": "basketball",
      "role": "斑馬怪物",
      "skill": {
        "name": "遮天火鍋",
        "effect": "防守時蓋火鍋判定範圍放大 50%"
      },
      "avatar": {
        "color": "#ed8a2a",
        "number": "7",
        "initials": "VW"
      }
    },
    {
      "id": "bb_08",
      "name": "Shai Gilgeous-Alexander",
      "sport": "basketball",
      "role": "中距離王",
      "skill": {
        "name": "急停中投",
        "effect": "晃動節奏中距離跳投命中率額外 +25%"
      },
      "avatar": {
        "color": "#ed8a2a",
        "number": "8",
        "initials": "SGA"
      }
    },
    {
      "id": "bb_09",
      "name": "Anthony Edwards",
      "sport": "basketball",
      "role": "爆發得分",
      "skill": {
        "name": "隔人暴扣",
        "effect": "SP 集滿時可發動不可阻擋的飛身灌籃"
      },
      "avatar": {
        "color": "#ed8a2a",
        "number": "9",
        "initials": "AE"
      }
    },
    {
      "id": "bb_10",
      "name": "Kyrie Irving",
      "sport": "basketball",
      "role": "運球藝術",
      "skill": {
        "name": "腳踝終結者",
        "effect": "連續變向運球直接凍結對手防守按鍵 0.8 秒"
      },
      "avatar": {
        "color": "#ed8a2a",
        "number": "10",
        "initials": "KI"
      }
    }
  ],
  "badminton": [
    {
      "id": "bd_01",
      "name": "戴資穎 (Tai Tzu-Ying)",
      "sport": "badminton",
      "role": "魔術假動作",
      "skill": {
        "name": "假動作滑拍",
        "effect": "揮拍瞬間變向，凍結對手移動 0.6 秒"
      },
      "avatar": {
        "color": "#287a8c",
        "number": "1",
        "initials": "TTY"
      }
    },
    {
      "id": "bd_02",
      "name": "安賽龍 (Viktor Axelsen)",
      "sport": "badminton",
      "role": "重砲殺球",
      "skill": {
        "name": "雷霆重殺",
        "effect": "跳躍殺球球速 +50%，壓制對手防守判定"
      },
      "avatar": {
        "color": "#287a8c",
        "number": "2",
        "initials": "VA"
      }
    },
    {
      "id": "bd_03",
      "name": "周天成 (Chou Tien-Chen)",
      "sport": "badminton",
      "role": "鐵人相持",
      "skill": {
        "name": "毅力防守",
        "effect": "低體力或落後時，防守範圍與回球穩定度 +25%"
      },
      "avatar": {
        "color": "#287a8c",
        "number": "3",
        "initials": "CTC"
      }
    },
    {
      "id": "bd_04",
      "name": "李洋 (Lee Yang)",
      "sport": "badminton",
      "role": "網前組織",
      "skill": {
        "name": "網前攔截",
        "effect": "雙打前排搶網截擊判定速度 +30%"
      },
      "avatar": {
        "color": "#287a8c",
        "number": "4",
        "initials": "LY"
      }
    },
    {
      "id": "bd_05",
      "name": "王齊麟 (Wang Chi-Lin)",
      "sport": "badminton",
      "role": "後場重砲",
      "skill": {
        "name": "暴力連續殺球",
        "effect": "連續進攻時每一拍球速額外 +10%"
      },
      "avatar": {
        "color": "#287a8c",
        "number": "5",
        "initials": "WCL"
      }
    },
    {
      "id": "bd_06",
      "name": "安洗瑩 (An Se-Young)",
      "sport": "badminton",
      "role": "鐵壁防守",
      "skill": {
        "name": "銅牆鐵壁",
        "effect": "極限救球範圍 +35%，成功救起後回復 10% SP"
      },
      "avatar": {
        "color": "#287a8c",
        "number": "6",
        "initials": "ASY"
      }
    },
    {
      "id": "bd_07",
      "name": "陳雨菲 (Chen Yufei)",
      "sport": "badminton",
      "role": "穩定拉吊",
      "skill": {
        "name": "精準四角拉吊",
        "effect": "逼對手大範圍跑動，降低對手移速 15%"
      },
      "avatar": {
        "color": "#287a8c",
        "number": "7",
        "initials": "CY"
      }
    },
    {
      "id": "bd_08",
      "name": "李梓嘉 (Lee Zii Jia)",
      "sport": "badminton",
      "role": "暴力反手",
      "skill": {
        "name": "反手重殺",
        "effect": "反手區擊球威力額外 +35%"
      },
      "avatar": {
        "color": "#287a8c",
        "number": "8",
        "initials": "LZJ"
      }
    },
    {
      "id": "bd_09",
      "name": "桃田賢斗 (Kento Momota)",
      "sport": "badminton",
      "role": "控球大師",
      "skill": {
        "name": "網前搓球",
        "effect": "放網小球極度貼網，縮短對手回擊判定區"
      },
      "avatar": {
        "color": "#287a8c",
        "number": "9",
        "initials": "KM"
      }
    },
    {
      "id": "bd_10",
      "name": "奈良岡功大 (K. Naraoka)",
      "sport": "badminton",
      "role": "磨王相持",
      "skill": {
        "name": "無盡多拍",
        "effect": "每回合超過 6 拍後，對手失誤率提升 20%"
      },
      "avatar": {
        "color": "#287a8c",
        "number": "10",
        "initials": "KN"
      }
    }
  ],
  "volleyball": [
    {
      "id": "vb_01",
      "name": "石川祐希 (Yuki Ishikawa)",
      "sport": "volleyball",
      "role": "全能主攻",
      "skill": {
        "name": "超手暴扣",
        "effect": "起跳扣殺可無視一般攔網判定"
      },
      "avatar": {
        "color": "#714bb3",
        "number": "1",
        "initials": "YI"
      }
    },
    {
      "id": "vb_02",
      "name": "高橋藍 (Ran Takahashi)",
      "sport": "volleyball",
      "role": "攻守兼備",
      "skill": {
        "name": "精準後排",
        "effect": "接發球必轉化為高品質舉球，全隊 +10% SP"
      },
      "avatar": {
        "color": "#714bb3",
        "number": "2",
        "initials": "RT"
      }
    },
    {
      "id": "vb_03",
      "name": "西田有志 (Yuji Nishida)",
      "sport": "volleyball",
      "role": "左手重砲",
      "skill": {
        "name": "暴力跳發",
        "effect": "發球時球速與威力 +40%，提高對手接飛率"
      },
      "avatar": {
        "color": "#714bb3",
        "number": "3",
        "initials": "YN"
      }
    },
    {
      "id": "vb_04",
      "name": "威爾弗雷多·萊昂 (W. Leon)",
      "sport": "volleyball",
      "role": "天神下凡",
      "skill": {
        "name": "138km 重砲發球",
        "effect": "發球時大幅壓縮對手接球判定條"
      },
      "avatar": {
        "color": "#714bb3",
        "number": "4",
        "initials": "WL"
      }
    },
    {
      "id": "vb_05",
      "name": "詹尼利 (S. Giannelli)",
      "sport": "volleyball",
      "role": "魔術舉球",
      "skill": {
        "name": "幻影快攻",
        "effect": "舉球瞬間隱藏攻擊手路線，干擾對手攔網"
      },
      "avatar": {
        "color": "#714bb3",
        "number": "5",
        "initials": "SG"
      }
    },
    {
      "id": "vb_06",
      "name": "厄文·恩加佩斯 (E. Ngapeth)",
      "sport": "volleyball",
      "role": "創意主攻",
      "skill": {
        "name": "奇襲輕吊",
        "effect": "扣殺動作瞬間變為網前吊球，凍結對手 0.7 秒"
      },
      "avatar": {
        "color": "#714bb3",
        "number": "6",
        "initials": "EN"
      }
    },
    {
      "id": "vb_07",
      "name": "朱婷 (Zhu Ting)",
      "sport": "volleyball",
      "role": "女排王者",
      "skill": {
        "name": "霸王重扣",
        "effect": "高點強攻突破成功率 +35%"
      },
      "avatar": {
        "color": "#714bb3",
        "number": "7",
        "initials": "ZT"
      }
    },
    {
      "id": "vb_08",
      "name": "蒂亞娜·博斯科維奇 (T. Bošković)",
      "sport": "volleyball",
      "role": "強力接應",
      "skill": {
        "name": "雷霆斜線",
        "effect": "大斜線扣殺無法被單人攔網擋下"
      },
      "avatar": {
        "color": "#714bb3",
        "number": "8",
        "initials": "TBK"
      }
    },
    {
      "id": "vb_09",
      "name": "加比 (Gabi Guimarães)",
      "sport": "volleyball",
      "role": "全能主攻",
      "skill": {
        "name": "鐵壁防守與平拉開",
        "effect": "一傳穩定度 +30%，快速攻擊威力提升"
      },
      "avatar": {
        "color": "#714bb3",
        "number": "9",
        "initials": "GG"
      }
    },
    {
      "id": "vb_10",
      "name": "喬金·埃斯波西托 (A. De Cecco)",
      "sport": "volleyball",
      "role": "傳球大師",
      "skill": {
        "name": "神級背飛",
        "effect": "隊友配合快攻時，攻擊威力額外 +25%"
      },
      "avatar": {
        "color": "#714bb3",
        "number": "10",
        "initials": "ADC"
      }
    }
  ],
  "football": [
    {
      "id": "fb_01",
      "name": "梅西 (Lionel Messi)",
      "sport": "football",
      "role": "盤帶之神",
      "skill": {
        "name": "極致弧線",
        "effect": "射門死角判定區放大 40%，盤帶轉向加速"
      },
      "avatar": {
        "color": "#3b8b58",
        "number": "1",
        "initials": "LM"
      }
    },
    {
      "id": "fb_02",
      "name": "姆巴佩 (Kylian Mbappé)",
      "sport": "football",
      "role": "極速邊鋒",
      "skill": {
        "name": "閃電突破",
        "effect": "盤帶過人速度瞬間 +45%"
      },
      "avatar": {
        "color": "#3b8b58",
        "number": "2",
        "initials": "KM"
      }
    },
    {
      "id": "fb_03",
      "name": "C羅 (Cristiano Ronaldo)",
      "sport": "football",
      "role": "禁區王者",
      "skill": {
        "name": "電梯球",
        "effect": "射門軌跡在門前突然急墜，擾亂門將撲救"
      },
      "avatar": {
        "color": "#3b8b58",
        "number": "3",
        "initials": "CR"
      }
    },
    {
      "id": "fb_04",
      "name": "哈蘭德 (Erling Haaland)",
      "sport": "football",
      "role": "魔人前鋒",
      "skill": {
        "name": "暴力重砲",
        "effect": "禁區內射門威力 +40%，無視門將部分撲救判定"
      },
      "avatar": {
        "color": "#3b8b58",
        "number": "4",
        "initials": "EH"
      }
    },
    {
      "id": "fb_05",
      "name": "貝林漢姆 (Jude Bellingham)",
      "sport": "football",
      "role": "全能中場",
      "skill": {
        "name": "後插上绝殺",
        "effect": "比賽最後 30 秒全屬性 +20%"
      },
      "avatar": {
        "color": "#3b8b58",
        "number": "5",
        "initials": "JB"
      }
    },
    {
      "id": "fb_06",
      "name": "維尼修斯 (Vinícius Jr.)",
      "sport": "football",
      "role": "邊路魔術",
      "skill": {
        "name": "彩虹過人",
        "effect": "晃過防守球員並凍結對手 0.6 秒"
      },
      "avatar": {
        "color": "#3b8b58",
        "number": "6",
        "initials": "VJ"
      }
    },
    {
      "id": "fb_07",
      "name": "德布勞內 (Kevin De Bruyne)",
      "sport": "football",
      "role": "傳球大師",
      "skill": {
        "name": "上帝視角直塞",
        "effect": "傳球必精準穿過防線，助攻加雙倍 SP"
      },
      "avatar": {
        "color": "#3b8b58",
        "number": "7",
        "initials": "KDB"
      }
    },
    {
      "id": "fb_08",
      "name": "內馬爾 (Neymar Jr.)",
      "sport": "football",
      "role": "桑巴舞王",
      "skill": {
        "name": "花式盤帶",
        "effect": "連續變向成功率 +35%，極難被抄截"
      },
      "avatar": {
        "color": "#3b8b58",
        "number": "8",
        "initials": "NJ"
      }
    },
    {
      "id": "fb_09",
      "name": "孫興慜 (Son Heung-min)",
      "sport": "football",
      "role": "亞洲天王",
      "skill": {
        "name": "內切兜射",
        "effect": "禁區外左右腳遠射命中率額外 +25%"
      },
      "avatar": {
        "color": "#3b8b58",
        "number": "9",
        "initials": "SHM"
      }
    },
    {
      "id": "fb_10",
      "name": "庫爾圖瓦 (Thibaut Courtois)",
      "sport": "football",
      "role": "門神",
      "skill": {
        "name": "遮天巨掌",
        "effect": "擔任門將時撲救判定範圍放大 35%"
      },
      "avatar": {
        "color": "#3b8b58",
        "number": "10",
        "initials": "TC"
      }
    }
  ],
  "baseball": [
    {
      "id": "bs_01",
      "name": "大谷翔平 (Shohei Ohtani)",
      "sport": "baseball",
      "role": "二刀流怪物",
      "skill": {
        "name": "165km 火球 / 暴力轟炸",
        "effect": "投球極速化；打擊甜蜜點擴大 35%"
      },
      "avatar": {
        "color": "#c14d3e",
        "number": "1",
        "initials": "SO"
      }
    },
    {
      "id": "bs_02",
      "name": "亞倫·賈吉 (Aaron Judge)",
      "sport": "baseball",
      "role": "法官重砲",
      "skill": {
        "name": "怪力全壘打",
        "effect": "擊中球時飛行距離與全壘打率 +30%"
      },
      "avatar": {
        "color": "#c14d3e",
        "number": "2",
        "initials": "AJ"
      }
    },
    {
      "id": "bs_03",
      "name": "胡安·索托 (Juan Soto)",
      "sport": "baseball",
      "role": "選球天才",
      "skill": {
        "name": "鷹眼選球",
        "effect": "自動放大好球帶判斷提示，提升長打率"
      },
      "avatar": {
        "color": "#c14d3e",
        "number": "3",
        "initials": "JS"
      }
    },
    {
      "id": "bs_04",
      "name": "林昱珉 (Lin Yu-Min)",
      "sport": "baseball",
      "role": "王牌左投",
      "skill": {
        "name": "犀利變速",
        "effect": "變速球落點偏移加劇，大幅干擾揮棒時機"
      },
      "avatar": {
        "color": "#c14d3e",
        "number": "4",
        "initials": "LYM"
      }
    },
    {
      "id": "bs_05",
      "name": "達比修有 (Yu Darvish)",
      "sport": "baseball",
      "role": "七彩變化球",
      "skill": {
        "name": "魔球滑球",
        "effect": "可額外切換 2 種變化球軌跡混淆打者"
      },
      "avatar": {
        "color": "#c14d3e",
        "number": "5",
        "initials": "YD"
      }
    },
    {
      "id": "bs_06",
      "name": "山本由伸 (Yoshinobu Yamamoto)",
      "sport": "baseball",
      "role": "控球大師",
      "skill": {
        "name": "精準指叉",
        "effect": "九宮格邊角投球誤差歸零"
      },
      "avatar": {
        "color": "#c14d3e",
        "number": "6",
        "initials": "YY"
      }
    },
    {
      "id": "bs_07",
      "name": "穆奇·貝茲 (Mookie Betts)",
      "sport": "baseball",
      "role": "全能核彈頭",
      "skill": {
        "name": "閃電揮棒",
        "effect": "出棒反應時間放寬 25%，安打率極高"
      },
      "avatar": {
        "color": "#c14d3e",
        "number": "7",
        "initials": "MB"
      }
    },
    {
      "id": "bs_08",
      "name": "小阿庫尼亞 (R. Acuña Jr.)",
      "sport": "baseball",
      "role": "速度砲手",
      "skill": {
        "name": "暴力首球",
        "effect": "每打席第一球打擊威力額外 +35%"
      },
      "avatar": {
        "color": "#c14d3e",
        "number": "8",
        "initials": "RAJ"
      }
    },
    {
      "id": "bs_09",
      "name": "柯爾 (Gerrit Cole)",
      "sport": "baseball",
      "role": "速球機器",
      "skill": {
        "name": "高轉速四縫線",
        "effect": "好球帶上緣速球產生上竄錯覺"
      },
      "avatar": {
        "color": "#c14d3e",
        "number": "9",
        "initials": "GC"
      }
    },
    {
      "id": "bs_10",
      "name": "陳傑憲 (Chen Chieh-Hsien)",
      "sport": "baseball",
      "role": "台灣隊長",
      "skill": {
        "name": "關鍵安打",
        "effect": "落後或平手時，安打判定區放大 35%"
      },
      "avatar": {
        "color": "#c14d3e",
        "number": "10",
        "initials": "CCH"
      }
    }
  ],
  "golf": [
    {
      "id": "gf_01",
      "name": "麥克羅伊 (Rory McIlroy)",
      "sport": "golf",
      "role": "長距離砲手",
      "skill": {
        "name": "超遠開球",
        "effect": "開球距離 +25% 且無視逆風影響"
      },
      "avatar": {
        "color": "#3e9072",
        "number": "1",
        "initials": "RM"
      }
    },
    {
      "id": "gf_02",
      "name": "舍夫勒 (Scottie Scheffler)",
      "sport": "golf",
      "role": "穩定球王",
      "skill": {
        "name": "鐵桿鎖洞",
        "effect": "攻果嶺與推桿誤差範圍縮減 40%"
      },
      "avatar": {
        "color": "#3e9072",
        "number": "2",
        "initials": "SS"
      }
    },
    {
      "id": "gf_03",
      "name": "老虎伍茲 (Tiger Woods)",
      "sport": "golf",
      "role": "傳奇霸主",
      "skill": {
        "name": "關鍵推桿",
        "effect": "果嶺推桿判定綠條放大 50%"
      },
      "avatar": {
        "color": "#3e9072",
        "number": "3",
        "initials": "TW"
      }
    },
    {
      "id": "gf_04",
      "name": "潘政琮 (C.T. Pan)",
      "sport": "golf",
      "role": "穩定戰將",
      "skill": {
        "name": "逆轉氣勢",
        "effect": "上一洞低於標準桿時，下一洞力量條速度放慢 20%"
      },
      "avatar": {
        "color": "#3e9072",
        "number": "4",
        "initials": "CTP"
      }
    },
    {
      "id": "gf_05",
      "name": "贊德·謝奧菲勒 (X. Schauffele)",
      "sport": "golf",
      "role": "大賽殺手",
      "skill": {
        "name": "精準切桿",
        "effect": "沙坑或長草區救球完全不受減速懲罰"
      },
      "avatar": {
        "color": "#3e9072",
        "number": "5",
        "initials": "XS"
      }
    },
    {
      "id": "gf_06",
      "name": "喬恩·拉姆 (Jon Rahm)",
      "sport": "golf",
      "role": "強力全能",
      "skill": {
        "name": "暴力揮桿",
        "effect": "極限力量擊球時，準心偏移幅度減少 35%"
      },
      "avatar": {
        "color": "#3e9072",
        "number": "6",
        "initials": "JR"
      }
    },
    {
      "id": "gf_07",
      "name": "科林·森川 (Collin Morikawa)",
      "sport": "golf",
      "role": "鐵桿大師",
      "skill": {
        "name": "雷射導引",
        "effect": "擊球落點預測線長度加倍"
      },
      "avatar": {
        "color": "#3e9072",
        "number": "7",
        "initials": "CM"
      }
    },
    {
      "id": "gf_08",
      "name": "德尚博 (Bryson DeChambeau)",
      "sport": "golf",
      "role": "科學怪力",
      "skill": {
        "name": "物理轟炸",
        "effect": "開球最大力量上限提升 30%"
      },
      "avatar": {
        "color": "#3e9072",
        "number": "8",
        "initials": "BD"
      }
    },
    {
      "id": "gf_09",
      "name": "維克多·霍夫蘭 (Viktor Hovland)",
      "sport": "golf",
      "role": "進攻型球星",
      "skill": {
        "name": "旗桿獵手",
        "effect": "果嶺周邊短切球進洞率大幅提升"
      },
      "avatar": {
        "color": "#3e9072",
        "number": "9",
        "initials": "VH"
      }
    },
    {
      "id": "gf_10",
      "name": "松山英樹 (Hideki Matsuyama)",
      "sport": "golf",
      "role": "亞洲球王",
      "skill": {
        "name": "黃金停球",
        "effect": "球落上果嶺後滾動距離減少 50%，精準停球"
      },
      "avatar": {
        "color": "#3e9072",
        "number": "10",
        "initials": "HM"
      }
    }
  ],
  "billiards": [
    {
      "id": "bi_01",
      "name": "柯秉逸 (Ko Pin-Yi)",
      "sport": "billiards",
      "role": "撞球王子",
      "skill": {
        "name": "精準做球",
        "effect": "輔助瞄準線長度加倍，母球走位提示"
      },
      "avatar": {
        "color": "#946a36",
        "number": "1",
        "initials": "KPY"
      }
    },
    {
      "id": "bi_02",
      "name": "張榮麟 (Chang Jung-Lin)",
      "sport": "billiards",
      "role": "火雲邪神",
      "skill": {
        "name": "強力拉桿",
        "effect": "母球下塞（高低左塞）控制精度 +35%"
      },
      "avatar": {
        "color": "#946a36",
        "number": "2",
        "initials": "CJL"
      }
    },
    {
      "id": "bi_03",
      "name": "羅尼·奧沙利文 (R. O'Sullivan)",
      "sport": "billiards",
      "role": "火箭大師",
      "skill": {
        "name": "閃電清台",
        "effect": "擊球冷卻時間減半，連續進球 SP 雙倍累積"
      },
      "avatar": {
        "color": "#946a36",
        "number": "3",
        "initials": "ROS"
      }
    },
    {
      "id": "bi_04",
      "name": "柯秉中 (Ko Ping-Chung)",
      "sport": "billiards",
      "role": "撞球天才",
      "skill": {
        "name": "完美角度",
        "effect": "大角度切球進袋判定範圍放大 30%"
      },
      "avatar": {
        "color": "#946a36",
        "number": "4",
        "initials": "KPC"
      }
    },
    {
      "id": "bi_05",
      "name": "賈德·特魯姆普 (Judd Trump)",
      "sport": "billiards",
      "role": "準度怪物",
      "skill": {
        "name": "神準遠台",
        "effect": "長距離直線進球誤差歸零"
      },
      "avatar": {
        "color": "#946a36",
        "number": "5",
        "initials": "JT"
      }
    },
    {
      "id": "bi_06",
      "name": "沙恩·范伯寧 (Shane Van Boening)",
      "sport": "billiards",
      "role": "美國戰神",
      "skill": {
        "name": "雷霆衝球",
        "effect": "開球瞬間擊球力量 +40%，提高直接進球率"
      },
      "avatar": {
        "color": "#946a36",
        "number": "6",
        "initials": "SVB"
      }
    },
    {
      "id": "bi_07",
      "name": "吳珈慶 (Wu Chia-Ching)",
      "sport": "billiards",
      "role": "泰山神童",
      "skill": {
        "name": "關鍵跳球",
        "effect": "解球與障礙球瞄準輔助線穿透目標球"
      },
      "avatar": {
        "color": "#946a36",
        "number": "7",
        "initials": "WCC"
      }
    },
    {
      "id": "bi_08",
      "name": "弗朗西斯科·桑切斯 (F. Sánchez)",
      "sport": "billiards",
      "role": "歐洲王者",
      "skill": {
        "name": "控球大師",
        "effect": "母球碰撞後自動微調減速避免洗袋"
      },
      "avatar": {
        "color": "#946a36",
        "number": "8",
        "initials": "FS"
      }
    },
    {
      "id": "bi_09",
      "name": "喬書亞·費勒 (Joshua Filler)",
      "sport": "billiards",
      "role": "殺人蜂",
      "skill": {
        "name": "極速進攻",
        "effect": "連續進攻 2 顆球後，下一顆瞄準綠條放大 35%"
      },
      "avatar": {
        "color": "#946a36",
        "number": "9",
        "initials": "JF"
      }
    },
    {
      "id": "bi_10",
      "name": "馬克·塞爾比 (Mark Selby)",
      "sport": "billiards",
      "role": "逆轉大師",
      "skill": {
        "name": "鐵壁吊球",
        "effect": "防守做球（Safety）成功率提升 40%"
      },
      "avatar": {
        "color": "#946a36",
        "number": "10",
        "initials": "MS"
      }
    }
  ]
};

const STAT_NAMES = ["power", "speed", "control", "defense", "spin"];
const PASSIVE_TEXT = {
  power: "進攻得分加成提升，適合強攻型打法。",
  speed: "反應時間略增，適合快節奏回合。",
  control: "操作判定窗口略增，適合精準控球。",
  defense: "防守容錯提升，適合穩定守備。",
  spin: "SP 集氣倍率提升，適合旋轉與技巧打法。"
};
for (const roster of Object.values(PLAYERS)) {
  for (const player of roster) {
    const seed = [...player.id].reduce((sum, char) => sum + char.charCodeAt(0), 0);
    player.stats = Object.fromEntries(STAT_NAMES.map((stat, index) => [stat, 64 + ((seed * (index + 7) + index * 13) % 36)]));
    const focus = STAT_NAMES.reduce((best, stat) => player.stats[stat] > player.stats[best] ? stat : best, STAT_NAMES[0]);
    player.passive = { name: `${player.role}天賦`, effect: PASSIVE_TEXT[focus], focus };
    player.spRate = 0.9 + player.stats.spin / 500;
    player.avatar.accent ??= focus === "power" ? "#ff9a62" : focus === "speed" ? "#7de3ff" : focus === "control" ? "#d4a6ff" : focus === "defense" ? "#88e0a4" : "#ffe36e";
  }
}

export function getPlayersBySport(sport) { return PLAYERS[sport] ?? []; }
export function getCharacter(id) {
  for (const roster of Object.values(PLAYERS)) {
    const player = roster.find((entry) => entry.id === id);
    if (player) return player;
  }
  return PLAYERS.tableTennis[0];
}
