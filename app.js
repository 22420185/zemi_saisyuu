let selectedGeneralIds = ["gen_01", "gen_03"];
let currentMode = "B"; // "A" or "B"
let playlist = [];
let currentIndex = 0;
let isPlaying = false;
let audioCtx = null;
let synthTimer = null;

const generalSongs = SONG_DATABASE.filter(s => s.type === "general");
const gameSongs = SONG_DATABASE.filter(s => s.type === "game");

// 初期化：一般楽曲チップの描画
function init() {
  const listEl = document.getElementById("general-song-list");
  generalSongs.forEach(song => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "song-chip" + (selectedGeneralIds.includes(song.id) ? " selected" : "");
    btn.innerHTML = `<strong>${song.title}</strong><small>${song.artist}</small>`;
    btn.onclick = () => toggleSong(song.id, btn);
    listEl.appendChild(btn);
  });

  // A/B実験モード切替イベント
  document.querySelectorAll(".mode-btn").forEach(btn => {
    btn.onclick = () => switchExperimentMode(btn.dataset.mode);
  });

  document.getElementById("btn-generate").onclick = buildPlaylist;
  document.getElementById("btn-back").onclick = () => {
    stopAudio();
    document.getElementById("step-player").classList.add("hidden");
    document.getElementById("step-input").classList.remove("hidden");
  };
  document.getElementById("btn-play").onclick = togglePlay;
  document.getElementById("btn-prev").onclick = () => changeTrack(-1);
  document.getElementById("btn-next").onclick = () => changeTrack(1);
  document.getElementById("btn-hook").onclick = () => {
    document.getElementById("game-reveal-card").classList.remove("hidden");
    showToast(`ログ記録: [${currentMode}条件] ゲーム情報を展開`);
  };

  document.querySelectorAll(".metric-btn").forEach(btn => {
    btn.onclick = () => {
      const track = playlist[currentIndex];
      showToast(`行動指標記録: 「${track.gameTitle}」で【${btn.dataset.action}】`);
    };
  });
}

function toggleSong(id, btn) {
  if (selectedGeneralIds.includes(id)) {
    if (selectedGeneralIds.length <= 1) return showToast("最低1曲は選択してください");
    selectedGeneralIds = selectedGeneralIds.filter(item => item !== id);
    btn.classList.remove("selected");
  } else {
    if (selectedGeneralIds.length >= 3) return showToast("最大3曲まで選択できます");
    selectedGeneralIds.push(id);
    btn.classList.add("selected");
  }
}

// コサイン類似度計算
function cosineSimilarity(vecA, vecB) {
  const keys = Object.keys(vecA);
  let dot = 0, normA = 0, normB = 0;
  keys.forEach(k => {
    dot += vecA[k] * vecB[k];
    normA += vecA[k] * vecA[k];
    normB += vecB[k] * vecB[k];
  });
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

// ユーザー好みに基づくミックスプレイリスト生成
function buildPlaylist() {
  const mood = document.querySelector('input[name="mood"]:checked').value;
  const instPref = document.querySelector('input[name="inst"]:checked').value;

  const pickedGenerals = generalSongs.filter(s => selectedGeneralIds.includes(s.id));

  // 選択曲の平均特徴量ベクトル算出
  const userVec = { bpm: 0, brightness: 0, energy: 0, melody: 0 };
  pickedGenerals.forEach(s => {
    Object.keys(userVec).forEach(k => userVec[k] += s.features[k] / pickedGenerals.length);
  });

  // ゲーム音楽のスコアリング（類似度 ＋ 気分一致 ＋ インスト耐性補正）
  const scoredGames = gameSongs.map(game => {
    let sim = cosineSimilarity(userVec, game.features);
    if (game.mood === mood) sim += 0.08;
    if (instPref === "low" && game.features.melody >= 0.85) sim += 0.05;
    const matchPercent = Math.min(99, Math.round(sim * 95));
    return { ...game, score: sim, matchPercent };
  }).sort((a, b) => b.score - a.score);

  // 既知曲と未知ゲーム曲を交互にミックス（最大6曲）
  const topGames = scoredGames.slice(0, 4);
  playlist = [];
  const maxLen = Math.max(pickedGenerals.length, topGames.length);
  for (let i = 0; i < maxLen; i++) {
    if (pickedGenerals[i]) playlist.push(pickedGenerals[i]);
    if (topGames[i]) playlist.push(topGames[i]);
  }

  currentIndex = 0;
  document.getElementById("step-input").classList.add("hidden");
  document.getElementById("step-player").classList.remove("hidden");
  renderPlaylist();
  loadTrack(0);
}

function renderPlaylist() {
  const ul = document.getElementById("playlist-items");
  ul.innerHTML = "";
  playlist.forEach((track, idx) => {
    const li = document.createElement("li");
    li.className = "playlist-item" + (idx === currentIndex ? " active" : "");
    const tag = track.type === "game" ? `🎮 未知ゲーム (${track.matchPercent}%)` : "🎵 あなたの好きな曲";
    li.innerHTML = `<span>${idx + 1}. ${track.title}</span><small>${tag}</small>`;
    li.onclick = () => loadTrack(idx, true);
    ul.appendChild(li);
  });
}

function loadTrack(idx, autoPlay = false) {
  stopAudio();
  currentIndex = idx;
  const track = playlist[idx];
  const isGame = track.type === "game";

  document.getElementById("np-title").textContent = track.title;
  document.getElementById("np-artist").textContent = track.artist;

  const typeBadge = document.getElementById("track-type-badge");
  const simBadge = document.getElementById("similarity-badge");
  const bridgeEl = document.getElementById("np-bridge");
  const hookBtn = document.getElementById("btn-hook");
  const revealCard = document.getElementById("game-reveal-card");

  revealCard.classList.add("hidden");

  if (isGame) {
    typeBadge.textContent = "未知のゲーム音楽";
    typeBadge.classList.remove("known");
    simBadge.classList.remove("hidden");
    simBadge.textContent = `感性マッチ度 ${track.matchPercent}%`;
    bridgeEl.textContent = "あなたの選曲と音の雰囲気・エネルギー傾向が近い未知のゲーム曲です";
    hookBtn.classList.remove("hidden");

    // A/B両方のDOMにデータをセット
    document.getElementById("game-title-a").textContent = track.gameTitle;
    document.getElementById("game-title-b").textContent = track.gameTitle;
    document.getElementById("game-ss-b").src = track.imageUrl;
    document.getElementById("game-scene-b").textContent = track.sceneCopy;
    document.getElementById("game-tags-b").innerHTML = track.genreTags.map(t => `<span>#${t}</span>`).join("");
  } else {
    typeBadge.textContent = "既知の好きな曲";
    typeBadge.classList.add("known");
    simBadge.classList.add("hidden");
    bridgeEl.textContent = "プレイリストに安心感と自然な流れを作るベース楽曲";
    hookBtn.classList.add("hidden");
  }

  applyModeVisibility();
  renderPlaylist();
  if (autoPlay) startAudio(track);
}

// 実験モード（A/B）の切り替え反映
function switchExperimentMode(mode) {
  currentMode = mode;
  document.querySelectorAll(".mode-btn").forEach(b => {
    b.classList.toggle("active", b.dataset.mode === mode);
  });
  document.getElementById("current-mode-badge").textContent =
    mode === "A" ? "現在：条件A（曲名・作品名のみ）" : "現在：条件B（提案UI）";
  applyModeVisibility();
  showToast(`実験UIを「条件${mode}」に切り替えました`);
}

function applyModeVisibility() {
  document.getElementById("reveal-mode-a").classList.toggle("hidden", currentMode !== "A");
  document.getElementById("reveal-mode-b").classList.toggle("hidden", currentMode !== "B");
}

function changeTrack(dir) {
  const next = (currentIndex + dir + playlist.length) % playlist.length;
  loadTrack(next, isPlaying);
}

// 再生制御（MP3があれば実再生、なければWeb Audio APIで雰囲気プレビュー音を鳴らす）
function togglePlay() {
  if (isPlaying) stopAudio();
  else startAudio(playlist[currentIndex]);
}

function startAudio(track) {
  isPlaying = true;
  document.getElementById("btn-play").textContent = "⏸ 一時停止";
  document.getElementById("visualizer").classList.add("playing");

  const audioEl = document.getElementById("audio-player");
  if (track.audioUrl) {
    audioEl.src = track.audioUrl;
    audioEl.play();
    return;
  }

  // MP3未設定時のデモ用シンセプレビュー音
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const baseFreq = track.mood === "intense" ? 220 : track.mood === "energetic" ? 261.63 : 196;
  const intervals = track.mood === "emotional" ? [1, 1.2, 1.5, 1.8] : [1, 1.25, 1.5, 2];
  let step = 0;

  synthTimer = setInterval(() => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = track.type === "game" ? "triangle" : "sine";
    osc.frequency.value = baseFreq * intervals[step % intervals.length];
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.35);
    step++;
  }, Math.round(450 - track.features.bpm * 200));
}

function stopAudio() {
  isPlaying = false;
  document.getElementById("btn-play").textContent = "▶ 試聴する（プレビュー）";
  document.getElementById("visualizer").classList.remove("playing");
  const audioEl = document.getElementById("audio-player");
  audioEl.pause();
  if (synthTimer) { clearInterval(synthTimer); synthTimer = null; }
}

function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.remove("hidden");
  setTimeout(() => t.classList.add("hidden"), 2400);
}

init();