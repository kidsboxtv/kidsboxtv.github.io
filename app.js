(function () {
  "use strict";

  const config = window.KIDSBOX_CONFIG;
  if (!config) return;

  let hlsInstance = null;
  let activeChannelId = config.channels[0]?.id || "";
  let currentProgramIndex = 0;
  let loopMode = "playlist"; // "playlist" (전체 반복) | "single" (한 편 반복)
  let consecutiveErrors = 0;
  let toastTimer = null;

  const els = {
    siteTitle: document.getElementById("siteTitle"),
    siteTagline: document.getElementById("siteTagline"),
    footerBrand: document.getElementById("footerBrand"),
    footerYear: document.getElementById("footerYear"),
    videoPlayer: document.getElementById("videoPlayer"),
    youtubePlayer: document.getElementById("youtubePlayer"),
    playerWatermark: document.getElementById("playerWatermark"),
    activeChannelBadge: document.getElementById("activeChannelBadge"),
    channelButtons: document.getElementById("channelButtons"),
    playlistControls: document.getElementById("playlistControls"),
    prevVideoBtn: document.getElementById("prevVideoBtn"),
    nextVideoBtn: document.getElementById("nextVideoBtn"),
    loopModeBtn: document.getElementById("loopModeBtn"),
    playerStatusText: document.getElementById("playerStatusText"),
    currentClock: document.getElementById("currentClock"),
    nowPoster: document.getElementById("nowPoster"),
    nowCategory: document.getElementById("nowCategory"),
    nowTimeRange: document.getElementById("nowTimeRange"),
    nowTitle: document.getElementById("nowTitle"),
    nowDesc: document.getElementById("nowDesc"),
    nowProgressBar: document.getElementById("nowProgressBar"),
    nowRemaining: document.getElementById("nowRemaining"),
    upcomingList: document.getElementById("upcomingList"),
    supportTitle: document.getElementById("supportTitle"),
    supportDesc: document.getElementById("supportDesc"),
    supportBtn: document.getElementById("supportBtn"),
    shareUrlInput: document.getElementById("shareUrlInput"),
    m3uInput: document.getElementById("m3uInput"),
    noticeText: document.getElementById("noticeText"),
    scheduleModal: document.getElementById("scheduleModal"),
    fullScheduleList: document.getElementById("fullScheduleList"),
    themeToggle: document.getElementById("themeToggle"),
    toastMsg: document.getElementById("toastMsg")
  };

  /** 한글/공백이 포함된 상대 경로를 안전하게 URL 인코딩 */
  function encodeAssetPath(path) {
    return path
      .split("/")
      .map((segment) => encodeURIComponent(segment))
      .join("/");
  }

  /** 초(seconds)를 MM:SS 또는 HH:MM:SS 형식으로 포맷 */
  function formatSeconds(sec) {
    const total = Math.max(0, Math.round(sec || 0));
    const hh = Math.floor(total / 3600);
    const mm = String(Math.floor((total % 3600) / 60)).padStart(2, "0");
    const ss = String(total % 60).padStart(2, "0");
    return hh > 0 ? `${String(hh).padStart(2, "0")}:${mm}:${ss}` : `${mm}:${ss}`;
  }

  /** 재생 길이를 읽기 쉬운 한국어(예: 6초, 56분 12초)로 포맷 */
  function formatDurationLabel(sec) {
    const total = Math.max(0, Math.round(sec || 0));
    if (total < 60) return `${total}초`;
    const mins = Math.floor(total / 60);
    const secs = total % 60;
    return secs > 0 ? `${mins}분 ${secs}초` : `${mins}분`;
  }

  /** 편성표 각 항목의 누적 시작/종료 오프셋 계산 */
  function getScheduleTimeline() {
    const list = config.schedule || [];
    let offset = 0;
    return list.map((item, index) => {
      const duration = Math.max(1, Number(item.durationSec) || 6);
      const startSec = offset;
      const endSec = offset + duration;
      offset = endSec;
      return { item, index, startSec, endSec, duration };
    });
  }

  /** YouTube ID 또는 URL에서 임베드 URL 생성 */
  function buildYoutubeEmbedUrl(src) {
    const idMatch = src.match(/(?:v=|youtu\.be\/|embed\/)([a-zA-Z0-9_-]{6,})/);
    const videoId = idMatch ? idMatch[1] : src;
    return `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1&rel=0`;
  }

  /** 기존 HLS 인스턴스 정리 */
  function destroyHls() {
    if (hlsInstance) {
      hlsInstance.destroy();
      hlsInstance = null;
    }
  }

  /** 현재 활성 채널 객체 반환 */
  function getActiveChannel() {
    return config.channels.find((ch) => ch.id === activeChannelId) || config.channels[0];
  }

  /** 편성표 플레이리스트의 특정 인덱스 영상 재생 */
  function playProgramAt(index) {
    const list = config.schedule || [];
    if (!list.length) return;

    currentProgramIndex = ((index % list.length) + list.length) % list.length;
    const program = list[currentProgramIndex];
    const channel = getActiveChannel();

    if (channel && channel.type !== "playlist") {
      const playlistChannel = config.channels.find((ch) => ch.type === "playlist");
      if (playlistChannel) {
        activeChannelId = playlistChannel.id;
        renderChannelButtons();
      }
    }

    destroyHls();
    els.youtubePlayer.src = "";
    els.youtubePlayer.classList.add("hidden");
    els.videoPlayer.classList.remove("hidden");
    els.playerWatermark.classList.remove("hidden");
    els.playlistControls.classList.remove("hidden");

    const trackNo = String(currentProgramIndex + 1).padStart(2, "0");
    els.activeChannelBadge.textContent = `${getActiveChannel().label} · #${trackNo}/${list.length}`;

    els.videoPlayer.loop = loopMode === "single";
    els.videoPlayer.src = encodeAssetPath(program.src);
    els.videoPlayer.play().catch(() => {});

    const modeLabel = loopMode === "single" ? "한 편 반복 중" : "전체 편성 연속 반복 중";
    els.playerStatusText.textContent = `🎬 ${program.title} (${modeLabel} · 음소거 해제 가능)`;

    updateEpg();
    if (!els.scheduleModal.classList.contains("hidden")) {
      renderFullSchedule();
    }
  }

  /** 채널 전환 및 플레이어 로드 */
  function selectChannel(channelId) {
    const channel = config.channels.find((ch) => ch.id === channelId) || config.channels[0];
    if (!channel) return;

    activeChannelId = channel.id;
    renderChannelButtons();
    destroyHls();

    if (channel.type === "playlist") {
      consecutiveErrors = 0;
      playProgramAt(currentProgramIndex);
      return;
    }

    els.playlistControls.classList.add("hidden");
    els.activeChannelBadge.textContent = channel.label;

    if (channel.type === "youtube") {
      els.videoPlayer.pause();
      els.videoPlayer.removeAttribute("src");
      els.videoPlayer.classList.add("hidden");
      els.playerWatermark.classList.add("hidden");
      els.youtubePlayer.classList.remove("hidden");
      els.youtubePlayer.src = buildYoutubeEmbedUrl(channel.src);
      els.playerStatusText.textContent = "▶️ YouTube 채널 재생 중";
      updateEpg();
      return;
    }

    els.youtubePlayer.src = "";
    els.youtubePlayer.classList.add("hidden");
    els.videoPlayer.classList.remove("hidden");
    els.playerWatermark.classList.remove("hidden");

    if (channel.type === "hls") {
      els.videoPlayer.loop = false;
      if (window.Hls && window.Hls.isSupported()) {
        hlsInstance = new window.Hls({ enableWorker: true });
        hlsInstance.loadSource(channel.src);
        hlsInstance.attachMedia(els.videoPlayer);
        hlsInstance.on(window.Hls.Events.MANIFEST_PARSED, () => {
          els.videoPlayer.play().catch(() => {});
        });
      } else if (els.videoPlayer.canPlayType("application/vnd.apple.mpegurl")) {
        els.videoPlayer.src = channel.src;
        els.videoPlayer.play().catch(() => {});
      }
      els.playerStatusText.textContent = "📡 실시간 HLS 스트림 재생 중 (음소거 해제 가능)";
      updateEpg();
      return;
    }

    // 단일 MP4 채널 (반복 재생)
    els.videoPlayer.loop = true;
    els.videoPlayer.src = encodeAssetPath(channel.src);
    els.videoPlayer.play().catch(() => {});
    els.playerStatusText.textContent = "🎬 영상 반복 재생 중 (음소거 해제 가능)";
    updateEpg();
  }

  /** 채널 버튼 렌더링 */
  function renderChannelButtons() {
    els.channelButtons.innerHTML = "";
    config.channels.forEach((ch) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `ch-btn${ch.id === activeChannelId ? " active" : ""}`;

      const labelSpan = document.createElement("span");
      labelSpan.textContent = ch.label;

      const tagSpan = document.createElement("span");
      tagSpan.className = "ch-tag";
      tagSpan.textContent = ch.badge;

      btn.appendChild(labelSpan);
      btn.appendChild(tagSpan);
      btn.addEventListener("click", () => selectChannel(ch.id));
      els.channelButtons.appendChild(btn);
    });
  }

  /** 비디오 진행률 UI 업데이트 */
  function updateVideoProgress() {
    const channel = getActiveChannel();
    const list = config.schedule || [];
    const current = list[currentProgramIndex];
    if (!channel || channel.type !== "playlist" || !current) return;

    const videoDuration = Number.isFinite(els.videoPlayer.duration) && els.videoPlayer.duration > 0
      ? els.videoPlayer.duration
      : current.durationSec || 6;
    const currentTime = Math.min(videoDuration, Math.max(0, els.videoPlayer.currentTime || 0));
    const percent = Math.min(100, Math.round((currentTime / videoDuration) * 100));
    const remainSec = Math.max(0, Math.ceil(videoDuration - currentTime));

    els.nowProgressBar.style.width = `${percent}%`;
    els.nowRemaining.textContent = `${formatSeconds(currentTime)} / ${formatSeconds(videoDuration)} · ${formatDurationLabel(remainSec)} 남음`;
  }

  /** 현재 시계 및 EPG(지금 방송 중 + 다음 방송 예정) 업데이트 */
  function updateClock() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    els.currentClock.textContent = `${hh}:${mm}`;
  }

  function updateEpg() {
    updateClock();
    const timeline = getScheduleTimeline();
    if (!timeline.length) return;

    const currentEntry = timeline[currentProgramIndex] || timeline[0];
    const { item, startSec, endSec, duration } = currentEntry;
    const trackNo = String(currentProgramIndex + 1).padStart(2, "0");

    els.nowPoster.textContent = item.emoji || "📺";
    els.nowCategory.textContent = item.category || "전체관람가";
    els.nowTimeRange.textContent = `#${trackNo} / ${timeline.length} · ${formatSeconds(startSec)} ~ ${formatSeconds(endSec)} (${formatDurationLabel(duration)})`;
    els.nowTitle.textContent = item.title;
    els.nowDesc.textContent = `${item.desc} (파일: ${item.file})`;

    if (getActiveChannel()?.type === "playlist") {
      updateVideoProgress();
    } else {
      els.nowProgressBar.style.width = "100%";
      els.nowRemaining.textContent = "외부 채널 재생 중";
    }

    els.upcomingList.innerHTML = "";
    const upcomingCount = Math.min(3, timeline.length - 1);
    for (let i = 1; i <= upcomingCount; i++) {
      const nextIdx = (currentProgramIndex + i) % timeline.length;
      const nextEntry = timeline[nextIdx];
      const nextNo = String(nextIdx + 1).padStart(2, "0");

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `next-item${i === 1 ? " primary" : ""}`;
      btn.title = `${nextEntry.item.title} 바로 재생`;

      const emojiSpan = document.createElement("span");
      emojiSpan.className = "next-emoji";
      emojiSpan.textContent = nextEntry.item.emoji || "🎞️";

      const timeSpan = document.createElement("span");
      timeSpan.className = "next-time";
      timeSpan.textContent = `#${nextNo} · ${formatSeconds(nextEntry.duration)}`;

      const titleSpan = document.createElement("span");
      titleSpan.className = "next-title";
      titleSpan.textContent = nextEntry.item.title;

      btn.appendChild(emojiSpan);
      btn.appendChild(timeSpan);
      btn.appendChild(titleSpan);
      btn.addEventListener("click", () => playProgramAt(nextIdx));

      els.upcomingList.appendChild(btn);
    }
  }

  /** 전체 편성표 모달 렌더링 (클릭 시 해당 동영상 즉시 재생) */
  function renderFullSchedule() {
    const timeline = getScheduleTimeline();
    els.fullScheduleList.innerHTML = "";

    timeline.forEach((entry) => {
      const { item, index, startSec, endSec, duration } = entry;
      const isNow = index === currentProgramIndex && getActiveChannel()?.type === "playlist";
      const trackNo = String(index + 1).padStart(2, "0");

      const row = document.createElement("button");
      row.type = "button";
      row.className = `schedule-row${isNow ? " is-now" : ""}`;
      row.title = `${item.title} 재생하기`;

      const emojiDiv = document.createElement("div");
      emojiDiv.className = "schedule-row-emoji";
      emojiDiv.textContent = item.emoji || "📺";

      const infoDiv = document.createElement("div");
      infoDiv.className = "schedule-row-info";

      const timeDiv = document.createElement("div");
      timeDiv.className = "schedule-row-time";
      timeDiv.textContent = `#${trackNo} · ${formatSeconds(startSec)} ~ ${formatSeconds(endSec)} (${formatDurationLabel(duration)}) · ${item.category}`;

      const titleDiv = document.createElement("div");
      titleDiv.className = "schedule-row-title";
      titleDiv.textContent = item.title;

      const descDiv = document.createElement("div");
      descDiv.className = "schedule-row-desc";
      descDiv.textContent = item.desc || "";

      const fileDiv = document.createElement("div");
      fileDiv.className = "schedule-row-file";
      fileDiv.textContent = `📁 ${item.src}`;

      infoDiv.appendChild(timeDiv);
      infoDiv.appendChild(titleDiv);
      infoDiv.appendChild(descDiv);
      infoDiv.appendChild(fileDiv);

      row.appendChild(emojiDiv);
      row.appendChild(infoDiv);

      if (isNow) {
        const nowPill = document.createElement("span");
        nowPill.className = "now-pill";
        nowPill.textContent = "방송 중";
        row.appendChild(nowPill);
      }

      row.addEventListener("click", () => {
        playProgramAt(index);
        els.scheduleModal.classList.add("hidden");
      });

      els.fullScheduleList.appendChild(row);
    });
  }

  /** 플레이리스트 제어 바인딩 (이전/다음/반복모드/자동연속재생) */
  function initPlayerEvents() {
    els.videoPlayer.addEventListener("loadedmetadata", () => {
      consecutiveErrors = 0;
      updateVideoProgress();
    });

    els.videoPlayer.addEventListener("timeupdate", updateVideoProgress);

    els.videoPlayer.addEventListener("ended", () => {
      const channel = getActiveChannel();
      if (!channel || channel.type !== "playlist") return;

      if (loopMode === "single") {
        els.videoPlayer.currentTime = 0;
        els.videoPlayer.play().catch(() => {});
        return;
      }

      playProgramAt(currentProgramIndex + 1);
    });

    els.videoPlayer.addEventListener("error", () => {
      const channel = getActiveChannel();
      const total = (config.schedule || []).length;
      if (!channel || channel.type !== "playlist" || total === 0) return;

      consecutiveErrors += 1;
      if (consecutiveErrors < total) {
        playProgramAt(currentProgramIndex + 1);
      } else {
        els.playerStatusText.textContent = "⚠️ 영상을 불러올 수 없습니다. 로컬 웹 서버 또는 파일 경로를 확인해 주세요.";
      }
    });

    els.prevVideoBtn.addEventListener("click", () => {
      playProgramAt(currentProgramIndex - 1);
    });

    els.nextVideoBtn.addEventListener("click", () => {
      playProgramAt(currentProgramIndex + 1);
    });

    els.loopModeBtn.addEventListener("click", () => {
      loopMode = loopMode === "playlist" ? "single" : "playlist";
      const isSingle = loopMode === "single";
      els.loopModeBtn.textContent = isSingle ? "🔂 한 편 반복" : "🔁 전체 반복";
      els.videoPlayer.loop = isSingle;

      const current = (config.schedule || [])[currentProgramIndex];
      if (current && getActiveChannel()?.type === "playlist") {
        const modeLabel = isSingle ? "한 편 반복 중" : "전체 편성 연속 반복 중";
        els.playerStatusText.textContent = `🎬 ${current.title} (${modeLabel} · 음소거 해제 가능)`;
      }
    });
  }

  /** 토스트 메시지 표시 */
  function showToast(message) {
    els.toastMsg.textContent = message;
    els.toastMsg.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toastMsg.classList.add("hidden");
    }, 2000);
  }

  /** 텍스트 복사 처리 */
  async function handleCopy(btn) {
    const targetId = btn.getAttribute("data-copy-target");
    const input = document.getElementById(targetId);
    if (!input) return;

    try {
      await navigator.clipboard.writeText(input.value);
    } catch {
      input.select();
      document.execCommand("copy");
    }

    const original = btn.textContent;
    btn.textContent = "완료!";
    btn.classList.add("copied");
    showToast("주소가 클립보드에 복사되었습니다!");

    setTimeout(() => {
      btn.textContent = original;
      btn.classList.remove("copied");
    }, 1800);
  }

  /** 다크/라이트 테마 전환 */
  function initTheme() {
    const saved = localStorage.getItem("kidsbox_theme") || "dark";
    applyTheme(saved);

    els.themeToggle.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      localStorage.setItem("kidsbox_theme", next);
    });
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    els.themeToggle.textContent = theme === "dark" ? "🌙" : "☀️";
  }

  /** 편성표 모달 바인딩 */
  function initModal() {
    const openModal = () => {
      renderFullSchedule();
      els.scheduleModal.classList.remove("hidden");
    };
    const closeModal = () => els.scheduleModal.classList.add("hidden");

    document.getElementById("openScheduleBtn").addEventListener("click", openModal);
    document.getElementById("openScheduleLink").addEventListener("click", openModal);
    document.getElementById("closeScheduleBtn").addEventListener("click", closeModal);
    els.scheduleModal.addEventListener("click", (e) => {
      if (e.target === els.scheduleModal) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeModal();
    });
  }

  /** 초기 정적 텍스트 바인딩 */
  function hydrateBranding() {
    els.siteTitle.textContent = config.siteTitle;
    els.siteTagline.textContent = config.siteTagline;
    els.footerBrand.textContent = config.siteTitle;
    els.footerYear.textContent = String(new Date().getFullYear());

    els.supportTitle.textContent = config.support.title;
    els.supportDesc.textContent = config.support.description;
    els.supportBtn.textContent = config.support.buttonText;
    els.supportBtn.href = config.support.buttonUrl;

    els.shareUrlInput.value = config.shareUrl;
    els.m3uInput.value = config.m3uUrl;
    els.noticeText.textContent = config.notice;

    document.querySelectorAll(".copy-btn").forEach((btn) => {
      btn.addEventListener("click", () => handleCopy(btn));
    });
  }

  function init() {
    hydrateBranding();
    initTheme();
    initModal();
    initPlayerEvents();
    selectChannel(activeChannelId);
    setInterval(updateClock, 15000);
  }

  init();
})();
