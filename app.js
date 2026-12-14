let inputMode = "jacket"; // "jacket" or "app"
let selectedGeneralIds = ["gen_01", "gen_03"];
let displayedGeneralIds = [];
let currentDisplayCount = 12;
let syncedServiceInfo = null;
let syncedTrackIds = [];

let playlist = [];
let currentIndex = 0;
let isPlaying = false;
let isDrawerOpen = false;
let audioCtx = null;
let synthTimer = null;
let resizeTimer = null;

const generalSongs = SONG_DATABASE.filter(s => s.type === "general");
const gameSongs = SONG_DATABASE.filter(s => s.type === "game");

const APP_PRESETS = {
  spotify: {
    name: "Spotify",
    ids: ["gen_01", "gen_05", "gen_09"],
    counts: ["直近30日で 28回再生", "直近30日で 19回再生", "お気に入り登録済み"]
  },
  apple: {
    name: "Apple Music",
    ids: ["gen_03", "gen_07", "gen_08"],
    counts: ["ヘビーローテーション", "直近30日で 22回再生", "ライブラリ追加済み"]
  },
  youtube: {
    name: "YouTube Music",
    ids: ["gen_01", "gen_02", "gen_06"],
    counts: ["高評価した音楽", "マイミックス上位", "直近30日で 31回再生"]
  }
};

function createCoverSvg(song) {
  const [c1, c2] = song.coverColors || ["#3b82f6", "#93c5fd"];
  const gradId = `grad_${song.id}_${Math.random().toString(36).slice(2, 6)}`;
  const shapes = {
    orbit: `<circle cx="100" cy="100" r="56" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="2"/><circle cx="142" cy="62" r="14" fill="rgba(255,255,255,0.85)"/>`,
    slash: `<polygon points="40,160 130,30 165,30 75,160" fill="rgba(255,255,255,0.35)"/>`,
    waves: `<path d="M0,120 Q50,90 100,120 T200,120 L200,200 L0,200 Z" fill="rgba(255,255,255,0.35)"/><path d="M0,145 Q50,115 100,145 T200,145 L200,200 L0,200 Z" fill="rgba(255,255,255,0.3)"/>`,
    circles: `<circle cx="75" cy="95" r="38" fill="rgba(255,255,255,0.35)"/><circle cx="125" cy="115" r="32" fill="rgba(255,255,255,0.45)"/>`,
    grid: `<rect x="42" y="42" width="50" height="50" rx="8" fill="rgba(255,255,255,0.4)"/><rect x="108" y="108" width="50" height="50" rx="8" fill="rgba(255,255,255,0.4)"/>`,
    prism: `<polygon points="100,36 164,152 36,152" fill="none" stroke="rgba(255,255,255,0.65)" stroke-width="3"/>`,
    leaf: `<circle cx="100" cy="100" r="46" fill="rgba(255,255,255,0.3)"/><circle cx="100" cy="100" r="18" fill="rgba(255,255,255,0.75)"/>`,
    moon: `<circle cx="105" cy="95" r="44" fill="rgba(255,255,255,0.65)"/><circle cx="122" cy="82" r="36" fill="${c1}"/>`,
    pulse: `<rect x="48" y="80" width="12" height="40" rx="6" fill="rgba(255,255,255,0.6)"/><rect x="74" y="56" width="12" height="88" rx="6" fill="rgba(255,255,255,0.8)"/><rect x="100" y="70" width="12" height="60" rx="6" fill="rgba(255,255,255,0.6)"/><rect x="126" y="48" width="12" height="104" rx="6" fill="rgba(255,255,255,0.8)"/>`
  };
  const art = shapes[song.coverShape] || shapes.orbit;
  return `
    <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${c1}" />
          <stop offset="100%" stop-color="${c2}" />
        </linearGradient>
      </defs>
      <rect width="200" height="200" fill="url(#${gradId})" />
      ${art}
    </svg>
  `;
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// 画面の横幅と縦幅から、決定ボタンまで1画面に収まる最適な列数×行数を計算
function getOptimalGridConfig() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const gridEl = document.getElementById("album-grid");

  // 最小3列、スマホ標準4列、広い画面5列
  let cols = 4;
  if (vw < 360) {
    cols = 3;
  } else if (vw < 520) {
    cols = 4;
  } else {
    cols = 5;
  }

  const gap = vw < 520 ? 8 : 11;
  const cardInnerWidth = (gridEl && gridEl.clientWidth > 0)
    ? gridEl.clientWidth
    : Math.min(vw - 44, 584);

  const tileWidth = (cardInnerWidth - gap * (cols - 1)) / cols;
  const titleAndGapHeight = 20; // 曲名1行＋上下余白
  const tileTotalHeight = tileWidth + titleAndGapHeight;

  // 上部スイッチャー＋ヘッダー＋カード余白＋決定ボタン＋下マージンを差し引く
  const reservedChromeHeight = vw < 520 ? 176 : 196;
  const availableGridHeight = vh - reservedChromeHeight;

  const maxRows = Math.floor((availableGridHeight + gap) / (tileTotalHeight + gap));
  const rows = Math.max(2, Math.min(maxRows, 4));

  return { cols, rows, gap, count: cols * rows };
}

function syncGridLayout(forceRerender = false) {
  const stepInput = document.getElementById("step-input");
  const viewJacket = document.getElementById("view-jacket");
  if (!stepInput || stepInput.classList.contains("hidden") || viewJacket.classList.contains("hidden")) {
    return;
  }

  const { cols, gap, count } = getOptimalGridConfig();
  const gridEl = document.getElementById("album-grid");
  gridEl.style.setProperty("--grid-cols", cols);
  gridEl.style.setProperty("--grid-gap", `${gap}px`);

  const prevCount = currentDisplayCount;
  currentDisplayCount = count;

  if (displayedGeneralIds.length === 0) {
    displayedGeneralIds = generalSongs.slice(0, count).map(s => s.id);
    renderAlbumGrid();
    return;
  }

  if (displayedGeneralIds.length < count) {
    const needed = count - displayedGeneralIds.length;
    const extra = generalSongs
      .filter(s => !displayedGeneralIds.includes(s.id))
      .slice(0, needed)
      .map(s => s.id);
    displayedGeneralIds = [...displayedGeneralIds, ...extra];
    renderAlbumGrid();
  } else if (displayedGeneralIds.length > count) {
    // 選択中の曲は残しつつ、画面に収まる枚数へトリミング
    const kept = displayedGeneralIds.filter(id => selectedGeneralIds.includes(id));
    const others = displayedGeneralIds.filter(id => !selectedGeneralIds.includes(id));
    displayedGeneralIds = [...kept, ...others].slice(0, count);
    renderAlbumGrid();
  } else if (forceRerender || prevCount !== count) {
    renderAlbumGrid();
  }
}

function init() {
  setupSwipeSwitcher();
  syncGridLayout(true);

  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => syncGridLayout(false), 120);
  });

  document.getElementById("btn-shuffle-jackets").onclick = shuffleAlbums;

  setupAppSync();

  document.getElementById("btn-generate-jacket").onclick = () => {
    buildPlaylist(selectedGeneralIds, "ジャケット選曲モード");
  };

  document.getElementById("btn-generate-app").onclick = () => {
    if (!syncedTrackIds.length) return;
    buildPlaylist(syncedTrackIds, `${syncedServiceInfo.name} 連携モード`);
  };

  document.getElementById("btn-back").onclick = () => {
    stopAudio();
    closeDrawer();
    document.getElementById("step-player").classList.add("hidden");
    document.getElementById("step-input").classList.remove("hidden");
    syncGridLayout(false);
  };

  document.getElementById("btn-play").onclick = togglePlay;
  document.getElementById("btn-prev").onclick = () => changeTrack(-1);
  document.getElementById("btn-next").onclick = () => changeTrack(1);

  document.getElementById("btn-hook").onclick = () => {
    if (isDrawerOpen) {
      closeDrawer();
    } else {
      openDrawer();
      showToast("ゲーム詳細を表示しました");
    }
  };

  document.getElementById("btn-close-drawer").onclick = closeDrawer;
  document.getElementById("drawer-backdrop").onclick = closeDrawer;

  document.querySelectorAll(".metric-btn").forEach(btn => {
    btn.onclick = () => {
      const track = playlist[currentIndex];
      showToast(`行動指標記録：「${track.gameTitle}」で【${btn.dataset.action}】`);
    };
  });
}

function shuffleAlbums() {
  const btn = document.getElementById("btn-shuffle-jackets");
  btn.classList.add("spinning");
  setTimeout(() => btn.classList.remove("spinning"), 350);

  const keptIds = [...selectedGeneralIds];
  const needed = Math.max(0, currentDisplayCount - keptIds.length);

  const unseenPool = shuffleArray(
    generalSongs.filter(s => !displayedGeneralIds.includes(s.id) && !keptIds.includes(s.id))
  );
  const fallbackPool = shuffleArray(
    generalSongs.filter(s => displayedGeneralIds.includes(s.id) && !keptIds.includes(s.id))
  );

  const nextNewIds = [...unseenPool, ...fallbackPool]
    .slice(0, needed)
    .map(s => s.id);

  displayedGeneralIds = [...keptIds, ...nextNewIds];
  renderAlbumGrid();

  if (keptIds.length > 0) {
    showToast(`選択中の${keptIds.length}曲を残して入れ替えました`);
  } else {
    showToast("候補曲を入れ替えました");
  }
}

function setupSwipeSwitcher() {
  const switchEl = document.getElementById("swipe-switch");
  if (!switchEl) return;

  const tabs = switchEl.querySelectorAll(".swipe-tab");
  let startX = 0;
  let isPointerDown = false;
  let hasSwiped = false;

  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      if (hasSwiped) {
        hasSwiped = false;
        return;
      }
      setInputMode(tab.dataset.mode);
    });
  });

  switchEl.addEventListener("pointerdown", e => {
    startX = e.clientX;
    isPointerDown = true;
    hasSwiped = false;
  });

  window.addEventListener("pointermove", e => {
    if (!isPointerDown || hasSwiped) return;
    const diffX = e.clientX - startX;
    if (Math.abs(diffX) > 22) {
      hasSwiped = true;
      isPointerDown = false;
      const nextMode = inputMode === "jacket" ? "app" : "jacket";
      setInputMode(nextMode);
    }
  });

  window.addEventListener("pointerup", () => {
    isPointerDown = false;
  });

  window.addEventListener("pointercancel", () => {
    isPointerDown = false;
  });
}

function setInputMode(mode) {
  if (inputMode === mode) return;
  inputMode = mode;

  const switchEl = document.getElementById("swipe-switch");
  switchEl.classList.toggle("is-app", mode === "app");

  switchEl.querySelectorAll(".swipe-tab").forEach(tab => {
    const active = tab.dataset.mode === mode;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", active ? "true" : "false");
  });

  document.getElementById("view-jacket").classList.toggle("hidden", mode !== "jacket");
  document.getElementById("view-app").classList.toggle("hidden", mode !== "app");

  if (mode === "jacket") {
    syncGridLayout(false);
  }
}

function renderAlbumGrid() {
  const gridEl = document.getElementById("album-grid");
  gridEl.innerHTML = "";

  const songsToRender = displayedGeneralIds
    .map(id => generalSongs.find(s => s.id === id))
    .filter(Boolean);

  songsToRender.forEach((song, index) => {
    const tile = document.createElement("button");
    tile.type = "button";
    tile.style.animationDelay = `${index * 16}ms`;
    tile.className = "album-tile" + (selectedGeneralIds.includes(song.id) ? " selected" : "");
    tile.innerHTML = `
      <div class="album-art">
        ${createCoverSvg(song)}
        <span class="check-badge" aria-hidden="true">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
        </span>
      </div>
      <span class="album-title">${song.title}</span>
    `;
    tile.onclick = () => toggleSong(song.id, tile);
    gridEl.appendChild(tile);
  });
  updateSelectionUI();
}

function toggleSong(id, tile) {
  if (selectedGeneralIds.includes(id)) {
    if (selectedGeneralIds.length <= 1) return showToast("最低1曲は選択してください");
    selectedGeneralIds = selectedGeneralIds.filter(item => item !== id);
    tile.classList.remove("selected");
  } else {
    if (selectedGeneralIds.length >= 4) return showToast("最大4曲まで選択できます");
    selectedGeneralIds.push(id);
    tile.classList.add("selected");
  }
  updateSelectionUI();
}

function updateSelectionUI() {
  const count = selectedGeneralIds.length;
  document.getElementById("selection-counter").textContent = `${count} / 4`;
  document.getElementById("btn-generate-jacket").textContent = `選択した${count}曲からミックスを作成`;
}

function setupAppSync() {
  const serviceCards = document.querySelectorAll(".service-card");
  serviceCards.forEach(card => {
    card.onclick = () => {
      const key = card.dataset.service;
      const preset = APP_PRESETS[key];
      if (!preset) return;

      serviceCards.forEach(c => c.classList.remove("active"));
      card.classList.add("active");

      const loadingEl = document.getElementById("sync-loading");
      const resultEl = document.getElementById("sync-result");
      resultEl.classList.add("hidden");
      loadingEl.classList.remove("hidden");
      document.getElementById("sync-loading-text").textContent = `${preset.name} の再生履歴・音響傾向を読み取っています...`;

      setTimeout(() => {
        loadingEl.classList.add("hidden");
        syncedServiceInfo = preset;
        syncedTrackIds = preset.ids;

        document.getElementById("synced-service-badge").textContent = `${preset.name} 連携済み`;
        const listEl = document.getElementById("synced-track-list");
        listEl.innerHTML = "";

        preset.ids.forEach((id, idx) => {
          const song = generalSongs.find(s => s.id === id);
          if (!song) return;
          const row = document.createElement("div");
          row.className = "synced-track-row";
          row.innerHTML = `
            <div class="synced-mini-cover">${createCoverSvg(song)}</div>
            <div class="synced-track-meta">
              <strong>${song.title}</strong>
            </div>
            <span class="synced-play-count">${preset.counts[idx]}</span>
          `;
          listEl.appendChild(row);
        });

        resultEl.classList.remove("hidden");
        showToast(`${preset.name} からよく聴く${preset.ids.length}曲を取得しました`);
      }, 650);
    };
  });
}

function openDrawer() {
  isDrawerOpen = true;
  document.getElementById("step-player").classList.add("is-open");
  const hookBtn = document.getElementById("btn-hook");
  hookBtn.classList.add("is-active");
  document.getElementById("hook-btn-label").textContent = "ゲーム情報を閉じる";
}

function closeDrawer() {
  isDrawerOpen = false;
  document.getElementById("step-player").classList.remove("is-open");
  const hookBtn = document.getElementById("btn-hook");
  hookBtn.classList.remove("is-active");
  document.getElementById("hook-btn-label").textContent = "この曲が使われているゲームを見る";
}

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

function buildPlaylist(sourceIds, modeLabel) {
  const pickedGenerals = generalSongs.filter(s => sourceIds.includes(s.id));

  const userVec = { bpm: 0, brightness: 0, energy: 0, melody: 0 };
  const moodCounts = {};
  pickedGenerals.forEach(s => {
    Object.keys(userVec).forEach(k => userVec[k] += s.features[k] / pickedGenerals.length);
    moodCounts[s.mood] = (moodCounts[s.mood] || 0) + 1;
  });

  const scoredGames = gameSongs.map(game => {
    let sim = cosineSimilarity(userVec, game.features);
    if (moodCounts[game.mood]) {
      sim += 0.06 * (moodCounts[game.mood] / pickedGenerals.length);
    }
    const matchPercent = Math.min(99, Math.round(sim * 95));
    return { ...game, score: sim, matchPercent };
  }).sort((a, b) => b.score - a.score);

  const topGames = scoredGames.slice(0, Math.max(3, pickedGenerals.length));
  playlist = [];
  const maxLen = Math.max(pickedGenerals.length, topGames.length);
  for (let i = 0; i < maxLen; i++) {
    if (pickedGenerals[i]) playlist.push(pickedGenerals[i]);
    if (topGames[i]) playlist.push(topGames[i]);
  }

  currentIndex = 0;
  closeDrawer();
  document.getElementById("source-mode-badge").textContent = modeLabel;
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
    const pillClass = track.type === "game" ? "game" : "known";
    const pillText = track.type === "game" ? `未知ゲーム ${track.matchPercent}%` : "ユーザーの好きな曲";
    li.innerHTML = `<span class="track-row-title">${idx + 1}. ${track.title}</span><span class="track-row-pill ${pillClass}">${pillText}</span>`;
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
  document.getElementById("np-artist").textContent = track.artist || "";

  const typeBadge = document.getElementById("track-type-badge");
  const simBadge = document.getElementById("similarity-badge");
  const bridgeEl = document.getElementById("np-bridge");
  const hookBtn = document.getElementById("btn-hook");

  if (isGame) {
    typeBadge.textContent = "未知のゲーム音楽";
    typeBadge.classList.remove("known");
    simBadge.classList.remove("hidden");
    simBadge.textContent = `感性マッチ度 ${track.matchPercent}%`;
    bridgeEl.textContent = "入力された好みの曲と音の雰囲気・テンポが近い1曲です";
    hookBtn.classList.remove("hidden");

    document.getElementById("game-title").textContent = track.gameTitle;
    document.getElementById("drawer-track-name").textContent = track.title;
    document.getElementById("game-ss").src = track.imageUrl;
    document.getElementById("game-scene").textContent = track.sceneCopy;
    document.getElementById("game-tags").innerHTML = track.genreTags.map(t => `<span>#${t}</span>`).join("");
  } else {
    typeBadge.textContent = "ユーザーの好きな曲";
    typeBadge.classList.add("known");
    simBadge.classList.add("hidden");
    bridgeEl.textContent = "プレイリストの基準となる既知の楽曲";
    hookBtn.classList.add("hidden");
    closeDrawer();
  }

  renderPlaylist();
  if (autoPlay) startAudio(track);
}

function changeTrack(dir) {
  const next = (currentIndex + dir + playlist.length) % playlist.length;
  loadTrack(next, isPlaying);
}

function togglePlay() {
  if (isPlaying) stopAudio();
  else startAudio(playlist[currentIndex]);
}

function startAudio(track) {
  isPlaying = true;
  document.getElementById("play-label").textContent = "一時停止";
  document.getElementById("play-icon").innerHTML = `<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>`;
  document.getElementById("visualizer").classList.add("playing");

  const audioEl = document.getElementById("audio-player");
  if (track.audioUrl) {
    audioEl.src = track.audioUrl;
    audioEl.play();
    return;
  }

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
  document.getElementById("play-label").textContent = "試聴する";
  document.getElementById("play-icon").innerHTML = `<polygon points="5 3 19 12 5 21 5 3"/>`;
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
