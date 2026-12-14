const SONG_DATABASE = [
  // --- 一般楽曲（ジャケット選択用プール：24曲） ---
  {
    id: "gen_01",
    type: "general",
    title: "夜に駆ける風",
    mood: "energetic",
    coverColors: ["#3b82f6", "#93c5fd"],
    coverShape: "orbit",
    audioUrl: "",
    features: { bpm: 0.78, brightness: 0.82, energy: 0.85, melody: 0.90 }
  },
  {
    id: "gen_02",
    type: "general",
    title: "残響のシルエット",
    mood: "intense",
    coverColors: ["#ef4444", "#fca5a5"],
    coverShape: "slash",
    audioUrl: "",
    features: { bpm: 0.88, brightness: 0.75, energy: 0.95, melody: 0.70 }
  },
  {
    id: "gen_03",
    type: "general",
    title: "雨上がりのモノローグ",
    mood: "emotional",
    coverColors: ["#6366f1", "#c7d2fe"],
    coverShape: "waves",
    audioUrl: "",
    features: { bpm: 0.42, brightness: 0.45, energy: 0.40, melody: 0.92 }
  },
  {
    id: "gen_04",
    type: "general",
    title: "深夜2時のコーヒー",
    mood: "chill",
    coverColors: ["#10b981", "#a7f3d0"],
    coverShape: "circles",
    audioUrl: "",
    features: { bpm: 0.30, brightness: 0.35, energy: 0.25, melody: 0.55 }
  },
  {
    id: "gen_05",
    type: "general",
    title: "ネオンサインの交差点",
    mood: "energetic",
    coverColors: ["#f59e0b", "#fde68a"],
    coverShape: "grid",
    audioUrl: "",
    features: { bpm: 0.65, brightness: 0.78, energy: 0.68, melody: 0.86 }
  },
  {
    id: "gen_06",
    type: "general",
    title: "電脳少女の独白",
    mood: "intense",
    coverColors: ["#ec4899", "#fbcfe8"],
    coverShape: "prism",
    audioUrl: "",
    features: { bpm: 0.92, brightness: 0.88, energy: 0.90, melody: 0.84 }
  },
  {
    id: "gen_07",
    type: "general",
    title: "木漏れ日のアコースティック",
    mood: "chill",
    coverColors: ["#84cc16", "#d9f99d"],
    coverShape: "leaf",
    audioUrl: "",
    features: { bpm: 0.44, brightness: 0.62, energy: 0.32, melody: 0.85 }
  },
  {
    id: "gen_08",
    type: "general",
    title: "蒼い月のノクターン",
    mood: "emotional",
    coverColors: ["#0ea5e9", "#bae6fd"],
    coverShape: "moon",
    audioUrl: "",
    features: { bpm: 0.50, brightness: 0.40, energy: 0.58, melody: 0.91 }
  },
  {
    id: "gen_09",
    type: "general",
    title: "Midnight Drive",
    mood: "chill",
    coverColors: ["#8b5cf6", "#ddd6fe"],
    coverShape: "pulse",
    audioUrl: "",
    features: { bpm: 0.56, brightness: 0.52, energy: 0.55, melody: 0.74 }
  },
  {
    id: "gen_10",
    type: "general",
    title: "閃光のアンセム",
    mood: "energetic",
    coverColors: ["#f97316", "#fed7aa"],
    coverShape: "slash",
    audioUrl: "",
    features: { bpm: 0.86, brightness: 0.88, energy: 0.92, melody: 0.89 }
  },
  {
    id: "gen_11",
    type: "general",
    title: "ガラス越しの東京タワー",
    mood: "chill",
    coverColors: ["#14b8a6", "#99f6e4"],
    coverShape: "waves",
    audioUrl: "",
    features: { bpm: 0.48, brightness: 0.55, energy: 0.42, melody: 0.78 }
  },
  {
    id: "gen_12",
    type: "general",
    title: "零度の静寂",
    mood: "emotional",
    coverColors: ["#64748b", "#cbd5e1"],
    coverShape: "orbit",
    audioUrl: "",
    features: { bpm: 0.38, brightness: 0.32, energy: 0.45, melody: 0.84 }
  },
  {
    id: "gen_13",
    type: "general",
    title: "Hyper Pop Candy",
    mood: "energetic",
    coverColors: ["#d946ef", "#f5d0fe"],
    coverShape: "circles",
    audioUrl: "",
    features: { bpm: 0.82, brightness: 0.92, energy: 0.88, melody: 0.80 }
  },
  {
    id: "gen_14",
    type: "general",
    title: "錆びた駅のホームで",
    mood: "emotional",
    coverColors: ["#4f46e5", "#c7d2fe"],
    coverShape: "grid",
    audioUrl: "",
    features: { bpm: 0.58, brightness: 0.48, energy: 0.64, melody: 0.93 }
  },
  {
    id: "gen_15",
    type: "general",
    title: "Overload System",
    mood: "intense",
    coverColors: ["#dc2626", "#fecaca"],
    coverShape: "pulse",
    audioUrl: "",
    features: { bpm: 0.95, brightness: 0.84, energy: 0.98, melody: 0.62 }
  },
  {
    id: "gen_16",
    type: "general",
    title: "朝露のボタニカル",
    mood: "chill",
    coverColors: ["#059669", "#a7f3d0"],
    coverShape: "leaf",
    audioUrl: "",
    features: { bpm: 0.34, brightness: 0.58, energy: 0.28, melody: 0.88 }
  },
  {
    id: "gen_17",
    type: "general",
    title: "星屑のダンスフロア",
    mood: "energetic",
    coverColors: ["#eab308", "#fef08a"],
    coverShape: "prism",
    audioUrl: "",
    features: { bpm: 0.74, brightness: 0.86, energy: 0.82, melody: 0.79 }
  },
  {
    id: "gen_18",
    type: "general",
    title: "終電後のプラネタリウム",
    mood: "emotional",
    coverColors: ["#2563eb", "#bfdbfe"],
    coverShape: "moon",
    audioUrl: "",
    features: { bpm: 0.46, brightness: 0.44, energy: 0.52, melody: 0.87 }
  },
  {
    id: "gen_19",
    type: "general",
    title: "白昼夢のサイダー",
    mood: "energetic",
    coverColors: ["#06b6d4", "#cffafe"],
    coverShape: "orbit",
    audioUrl: "",
    features: { bpm: 0.72, brightness: 0.90, energy: 0.76, melody: 0.88 }
  },
  {
    id: "gen_20",
    type: "general",
    title: "琥珀色のレコード",
    mood: "chill",
    coverColors: ["#d97706", "#fde68a"],
    coverShape: "circles",
    audioUrl: "",
    features: { bpm: 0.36, brightness: 0.46, energy: 0.30, melody: 0.76 }
  },
  {
    id: "gen_21",
    type: "general",
    title: "閃光ノイズ",
    mood: "intense",
    coverColors: ["#7c3aed", "#ddd6fe"],
    coverShape: "slash",
    audioUrl: "",
    features: { bpm: 0.91, brightness: 0.80, energy: 0.94, melody: 0.66 }
  },
  {
    id: "gen_22",
    type: "general",
    title: "水面のプリズム",
    mood: "emotional",
    coverColors: ["#0284c7", "#bae6fd"],
    coverShape: "prism",
    audioUrl: "",
    features: { bpm: 0.44, brightness: 0.56, energy: 0.44, melody: 0.90 }
  },
  {
    id: "gen_23",
    type: "general",
    title: "夜明けのハイウェイ",
    mood: "energetic",
    coverColors: ["#e11d48", "#fecdd3"],
    coverShape: "pulse",
    audioUrl: "",
    features: { bpm: 0.80, brightness: 0.82, energy: 0.84, melody: 0.82 }
  },
  {
    id: "gen_24",
    type: "general",
    title: "静かな森の雨音",
    mood: "chill",
    coverColors: ["#16a34a", "#bbf7d0"],
    coverShape: "waves",
    audioUrl: "",
    features: { bpm: 0.28, brightness: 0.40, energy: 0.22, melody: 0.70 }
  },

  // --- 未知のゲーム音楽（推薦対象：8曲） ---
  {
    id: "game_01",
    type: "game",
    title: "蒼穹のクロックワーク",
    artist: "Sound Team Aether",
    gameTitle: "Chrono Pendulum（クロノ・ペンデュラム）",
    genreTags: ["探索型2Dアクション", "スチームパンク", "ドット絵"],
    sceneCopy: "巨大な歯車が回る天空の時計塔を駆け上がる中盤ステージのBGM",
    imageUrl: "https://placehold.co/600x340/1e293b/facc15?text=Game+Screenshot+01",
    mood: "energetic",
    audioUrl: "",
    features: { bpm: 0.80, brightness: 0.80, energy: 0.82, melody: 0.88 }
  },
  {
    id: "game_02",
    type: "game",
    title: "紅蓮の境界線 -Phase 2-",
    artist: "K. Takahashi",
    gameTitle: "BLADE ECLIPSE",
    genreTags: ["ハイスピードアクション", "ボスラッシュ", "SF"],
    sceneCopy: "宿敵との最終決戦、相手の攻撃パターンが変化する後半戦の戦闘曲",
    imageUrl: "https://placehold.co/600x340/31102f/fb7185?text=Game+Screenshot+02",
    mood: "intense",
    audioUrl: "",
    features: { bpm: 0.92, brightness: 0.78, energy: 0.96, melody: 0.68 }
  },
  {
    id: "game_03",
    type: "game",
    title: "水没都市の記憶",
    artist: "Mina",
    gameTitle: "Lumina of the Deep",
    genreTags: ["謎解きアドベンチャー", "幻想的", "物語重視"],
    sceneCopy: "かつて栄えた海底神殿で、失われた手紙を紐解く静かな探索シーン",
    imageUrl: "https://placehold.co/600x340/0f2942/38bdf8?text=Game+Screenshot+03",
    mood: "emotional",
    audioUrl: "",
    features: { bpm: 0.40, brightness: 0.42, energy: 0.38, melody: 0.95 }
  },
  {
    id: "game_04",
    type: "game",
    title: "焚き火と星屑のキャンプ",
    artist: "Lofi Guild",
    gameTitle: "Wanderer's Lantern",
    genreTags: ["スローライフRPG", "クラフト", "癒やし"],
    sceneCopy: "長い旅の終わり、仲間と焚き火を囲んで装備を整える夜の拠点BGM",
    imageUrl: "https://placehold.co/600x340/1c241b/a3e635?text=Game+Screenshot+04",
    mood: "chill",
    audioUrl: "",
    features: { bpm: 0.28, brightness: 0.38, energy: 0.22, melody: 0.60 }
  },
  {
    id: "game_05",
    type: "game",
    title: "ネオン・レイン・チェイサー",
    artist: "SynthWave Lab",
    gameTitle: "CYBER COURIER 2099",
    genreTags: ["サイバーパンク", "配達アクション", "シンセウェーブ"],
    sceneCopy: "雨のネオン街をホバーバイクで駆け抜け、制限時間内に荷物を届ける場面",
    imageUrl: "https://placehold.co/600x340/1e1b4b/c084fc?text=Game+Screenshot+05",
    mood: "energetic",
    audioUrl: "",
    features: { bpm: 0.76, brightness: 0.72, energy: 0.80, melody: 0.75 }
  },
  {
    id: "game_06",
    type: "game",
    title: "白銀の弔い歌",
    artist: "Orchestra V",
    gameTitle: "FROSTBOUND",
    genreTags: ["ダークファンタジー", "シミュレーションRPG", "重厚"],
    sceneCopy: "雪原の古戦場で、かつての仲間と対峙するイベントバトルのBGM",
    imageUrl: "https://placehold.co/600x340/1e293b/94a3b8?text=Game+Screenshot+06",
    mood: "emotional",
    audioUrl: "",
    features: { bpm: 0.52, brightness: 0.35, energy: 0.65, melody: 0.90 }
  },
  {
    id: "game_07",
    type: "game",
    title: "木漏れ日の図書室",
    artist: "Acoustica",
    gameTitle: "Atelier of Echoes",
    genreTags: ["調合・経営シム", "ほのぼの", "パズル"],
    sceneCopy: "古い魔導書のレシピを解読しながら素材を組み合わせるアトリエの日常曲",
    imageUrl: "https://placehold.co/600x340/292524/fcd34d?text=Game+Screenshot+07",
    mood: "chill",
    audioUrl: "",
    features: { bpm: 0.45, brightness: 0.60, energy: 0.35, melody: 0.82 }
  },
  {
    id: "game_08",
    type: "game",
    title: "Overdrive Protocol",
    artist: "Rhythm Core",
    gameTitle: "BEAT BREAKER",
    genreTags: ["リズムアクション", "ローグライク", "爽快"],
    sceneCopy: "コンボが最大に達し、BGMと攻撃エフェクトが完全にシンクロする覚醒状態",
    imageUrl: "https://placehold.co/600x340/172554/60a5fa?text=Game+Screenshot+08",
    mood: "intense",
    audioUrl: "",
    features: { bpm: 0.90, brightness: 0.85, energy: 0.92, melody: 0.78 }
  }
];
