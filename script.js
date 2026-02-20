let cliquesNao = 0;

const frasesNao = [
  "TEM CERTEZA?",
  "SERIO MESMO?",
  "EU VOU FICAR TRISTE",
  "PARA COM ISSO :(",
  "EU JA TO CHORANDO PARA :(",
  "EU VOU CONTAR PRA MINHA MAE",
  "POR FAVOR :(((",
  "LARISCA PELO AMOR DE DEUS EU VOU CHORAR REAL :(",
];

const imagensNao = [
  "https://i.postimg.cc/j56ZMN6V/imagem-2026-02-19-172601144.png",
  "https://i.postimg.cc/bYTmbxN8/imagem-2026-02-19-172623645.png",
  "https://i.postimg.cc/Bn8pdR5D/imagem-2026-02-19-172654594.png",
  "https://i.postimg.cc/FszVLwBj/imagem-2026-02-19-172729311.png",
  "https://i.postimg.cc/zBpTLkw0/imagem-2026-02-19-172754806.png",
  "https://i.postimg.cc/sgSSPz9n/imagem-2026-02-19-172824105.png",
  "https://i.postimg.cc/VvprMZSP/imagem-2026-02-19-172855949.png",
  "https://i.postimg.cc/fbD3x9bR/imagem-2026-02-19-172915669.png",
];

/* =========================
   CONTROLE DOS STEPS
========================= */
function nextStep(stepNumber) {
  const steps = document.querySelectorAll(".step");
  steps.forEach((step) => step.classList.remove("active"));

  const next = document.getElementById("step" + stepNumber);
  setTimeout(() => next.classList.add("active"), 50);
}

function showError() {
  const steps = document.querySelectorAll(".step");
  steps.forEach((step) => step.classList.remove("active"));
  document.getElementById("stepError").classList.add("active");
}

function mudarTextoNao() {
  const btn = document.getElementById("btnNaoEscala");
  const imgElement = document.querySelector("#step2 .emoji-img");

  if (cliquesNao < frasesNao.length) {
    btn.innerText = frasesNao[cliquesNao];
    imgElement.src = imagensNao[cliquesNao];
    cliquesNao++;
  }
}

function removerNao() {
  const btn = document.getElementById("btnSurpresaNao");
  if (btn.innerText === "Não")
    btn.innerText = "você quer sim, clica no sim anda";
  else btn.remove();
}

/* =========================
   CARTA FINAL + OVERLAY
========================= */
document.addEventListener("DOMContentLoaded", () => {
  const card = document.getElementById("card");
  const heart = document.getElementById("mainHeart");
  const redFill = document.getElementById("redFill");
  const overlay = document.getElementById("imageOverlay");
  function createRain() {
    const rainContainer = document.getElementById("rain");

    for (let i = 0; i < 80; i++) {
      // quantidade de pingos
      const drop = document.createElement("div");
      drop.classList.add("raindrop");

      drop.style.left = Math.random() * 100 + "vw";
      drop.style.animationDuration = 0.8 + Math.random() * 1.2 + "s";
      drop.style.animationDelay = Math.random() * 2 + "s";
      drop.style.height = 10 + Math.random() * 20 + "px";
      drop.style.opacity = (0.2 + Math.random() * 0.5).toFixed(2);

      rainContainer.appendChild(drop);
    }
  }

  createRain();

  if (!card || !heart || !redFill || !overlay) return;

  let clicado = false;

  card.addEventListener("click", () => {
    if (clicado) return;
    clicado = true;

    // ✅ TENTA TOCAR A MÚSICA IMEDIATAMENTE NO CLIQUE (MOBILE LIBERA)
    if (
      window.__playerAPI &&
      typeof window.__playerAPI.startFromGesture === "function"
    ) {
      window.__playerAPI.startFromGesture();
    } else {
      // fallback (se por algum motivo o player ainda não inicializou)
      const btn = document.getElementById("play-pause-button");
      if (btn) btn.click();
    }

    heart.style.animation = "heartbeat 0.5s infinite";

    setTimeout(() => {
      heart.style.animation = "none";
      redFill.classList.add("expand");
    }, 800);

    setTimeout(() => {
      overlay.classList.add("show");
      overlay.setAttribute("aria-hidden", "false");
    }, 2600);
  });
});

/* =========================
   BOTÃO FLUTUANTE DRAG + TOGGLE PLAYER
========================= */
document.addEventListener("DOMContentLoaded", () => {
  const overlay = document.getElementById("imageOverlay");
  const fab = document.getElementById("playerFab");
  const panel = document.getElementById("musicPlayerPanel");

  if (!overlay || !fab || !panel) return;

  let isOpen = false;
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

  let fabX = null;
  let fabY = null;

  function applyFabPos(x, y) {
    fab.style.left = x + "px";
    fab.style.top = y + "px";
    fab.style.right = "auto";
    fab.style.bottom = "auto";
  }

  function setDefaultFabPos() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const size = fab.getBoundingClientRect().width || 64;

    const x = vw - size - 16;
    const y = vh - size - 16;
    fabX = x;
    fabY = y;
    applyFabPos(fabX, fabY);
  }

  window.addEventListener("resize", () => {
    if (!overlay.classList.contains("show")) return;
    if (fabX === null || fabY === null) setDefaultFabPos();

    const size = fab.getBoundingClientRect().width || 64;
    fabX = clamp(fabX, 8, window.innerWidth - size - 8);
    fabY = clamp(fabY, 8, window.innerHeight - size - 8);
    applyFabPos(fabX, fabY);
  });

  function openPanel() {
    panel.classList.add("open");
    panel.setAttribute("aria-hidden", "false");
    isOpen = true;
  }

  function closePanel() {
    panel.classList.remove("open");
    panel.setAttribute("aria-hidden", "true");
    isOpen = false;
  }

  function togglePanel() {
    if (!overlay.classList.contains("show")) return;
    if (isOpen) closePanel();
    else openPanel();
  }

  let dragging = false;
  let startX = 0,
    startY = 0;
  let startFabX = 0,
    startFabY = 0;
  let moved = false;

  fab.addEventListener("pointerdown", (e) => {
    if (!overlay.classList.contains("show")) return;

    if (fabX === null || fabY === null) setDefaultFabPos();

    dragging = true;
    moved = false;
    fab.setPointerCapture(e.pointerId);

    startX = e.clientX;
    startY = e.clientY;
    startFabX = fabX;
    startFabY = fabY;
  });

  fab.addEventListener("pointermove", (e) => {
    if (!dragging) return;

    const dx = e.clientX - startX;
    const dy = e.clientY - startY;

    if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;

    const size = fab.getBoundingClientRect().width || 64;

    fabX = clamp(startFabX + dx, 8, window.innerWidth - size - 8);
    fabY = clamp(startFabY + dy, 8, window.innerHeight - size - 8);

    applyFabPos(fabX, fabY);
  });

  fab.addEventListener("pointerup", (e) => {
    if (!dragging) return;
    dragging = false;
    fab.releasePointerCapture(e.pointerId);

    if (!moved) togglePanel();
  });

  document.querySelector(".final-image-wrap")?.addEventListener("click", () => {
    if (isOpen) closePanel();
  });
});

/* =========================
   PLAYER (jQuery) — ÍCONES PNG + TIMER OK
========================= */
$(function () {
  const playerTrack = $("#player-track");
  const albumName = $("#album-name");
  const trackName = $("#track-name");
  const albumArt = $("#album-art");
  const sArea = $("#seek-bar-container");
  const seekBar = $("#seek-bar");
  const trackTime = $("#track-time");
  const seekTime = $("#seek-time");
  const sHover = $("#s-hover");
  const playPauseButton = $("#play-pause-button");
  const tProgress = $("#current-time");
  const tTime = $("#track-length");
  const playPreviousTrackButton = $("#play-previous");
  const playNextTrackButton = $("#play-next");

  // ✅ PNG do play/pause
  const playPauseIconEl = document.getElementById("playPauseIcon");

  const albums = [
    "My Kind Of Woman",
    "Nothing Else Matters",
    "Lonely Day",
    "K.",
    "Mrs. Magic",
  ];

  const trackNames = [
    "Mac DeMarco - My Kind Of Woman",
    "Metallica - Nothing Else Matters",
    "System Of A Down - Lonely Day",
    "Cigarettes After Sex - K.",
    "Strawberry Guy - Mrs. Magic",
  ];

  const albumArtworks = ["_1", "_2", "_3", "_4", "_5"];

  // ✅ raw.githubusercontent.com (mais estável)
  const trackUrl = [
    "https://raw.githubusercontent.com/Haisemsinho/jquerytest/main/musicaum.mp3",
    "https://raw.githubusercontent.com/Haisemsinho/jquerytest/main/musicadois.mp3",
    "https://raw.githubusercontent.com/Haisemsinho/jquerytest/main/musicatres.mp3",
    "https://raw.githubusercontent.com/Haisemsinho/jquerytest/main/musicaquatro.mp3",
    "https://raw.githubusercontent.com/Haisemsinho/jquerytest/main/musicacinco.mp3",
  ];

  let seekT, seekLoc, seekBarPos, cM, ctMinutes, ctSeconds;
  let curMinutes, curSeconds, durMinutes, durSeconds, playProgress;
  let nTime = 0;
  let tFlag = false;
  let currIndex = -1;

  let audio;

  function setPlayIcon(isPlaying) {
    if (!playPauseIconEl) return;
    playPauseIconEl.src = isPlaying ? "icons/pause.png" : "icons/play.png";
    playPauseIconEl.alt = isPlaying ? "Pause" : "Play";
  }

  function setUIPlaying() {
    playerTrack.addClass("active");
    albumArt.addClass("active");
    setPlayIcon(true);
  }

  function setUIPaused() {
    playerTrack.removeClass("active");
    albumArt.removeClass("active");
    albumArt.removeClass("buffering");
    setPlayIcon(false);
  }

  function playPause() {
    if (!audio) return;

    if (audio.paused) {
      setUIPlaying();
      audio.play().catch(() => {});
    } else {
      setUIPaused();
      audio.pause();
    }
  }

  function showHover(event) {
    if (!audio || !isFinite(audio.duration) || audio.duration === 0) return;

    seekBarPos = sArea.offset();
    seekT = event.clientX - seekBarPos.left;
    seekLoc = audio.duration * (seekT / sArea.outerWidth());

    sHover.width(seekT);

    cM = seekLoc / 60;
    ctMinutes = Math.floor(cM);
    ctSeconds = Math.floor(seekLoc - ctMinutes * 60);

    if (ctMinutes < 0 || ctSeconds < 0) return;

    if (ctMinutes < 10) ctMinutes = "0" + ctMinutes;
    if (ctSeconds < 10) ctSeconds = "0" + ctSeconds;

    if (isNaN(ctMinutes) || isNaN(ctSeconds)) seekTime.text("--:--");
    else seekTime.text(ctMinutes + ":" + ctSeconds);

    seekTime.css({ left: seekT, "margin-left": "-21px" }).fadeIn(0);
  }

  function hideHover() {
    sHover.width(0);
    seekTime
      .text("00:00")
      .css({ left: "0px", "margin-left": "0px" })
      .fadeOut(0);
  }

  function playFromClickedPos() {
    if (!audio || !isFinite(seekLoc)) return;
    audio.currentTime = seekLoc;
    seekBar.width(seekT);
    hideHover();
  }

  // ✅ Timer robusto (não buga ao trocar de música)
  function updateCurrTime() {
    if (!audio) return;

    // ainda sem metadata -> não calcula
    if (!isFinite(audio.duration) || audio.duration === 0) {
      seekBar.width("0%");
      tProgress.text("00:00");
      return;
    }

    nTime = Date.now();

    if (!tFlag) {
      tFlag = true;
      trackTime.addClass("active");
    }

    curMinutes = Math.floor(audio.currentTime / 60);
    curSeconds = Math.floor(audio.currentTime - curMinutes * 60);

    durMinutes = Math.floor(audio.duration / 60);
    durSeconds = Math.floor(audio.duration - durMinutes * 60);

    playProgress = (audio.currentTime / audio.duration) * 100;

    const curM = String(curMinutes).padStart(2, "0");
    const curS = String(curSeconds).padStart(2, "0");
    const durM = String(durMinutes).padStart(2, "0");
    const durS = String(durSeconds).padStart(2, "0");

    tProgress.text(curM + ":" + curS);
    tTime.text(durM + ":" + durS);
    seekBar.width(playProgress + "%");

    if (playProgress >= 100) {
      setUIPaused();
      seekBar.width(0);
      tProgress.text("00:00");
    }
  }

  function wireBufferEvents() {
    audio.addEventListener("waiting", () => albumArt.addClass("buffering"));
    audio.addEventListener("stalled", () => albumArt.addClass("buffering"));
    audio.addEventListener("playing", () => albumArt.removeClass("buffering"));
    audio.addEventListener("canplay", () => albumArt.removeClass("buffering"));
  }

  function selectTrack(flag) {
    const wasPlaying = audio && !audio.paused;

    if (flag === 0 || flag === 1) ++currIndex;
    else --currIndex;

    if (currIndex < 0) currIndex = 0;
    if (currIndex >= albumArtworks.length) currIndex = albumArtworks.length - 1;

    // reset UI + flags
    seekBar.width("0%");
    tProgress.text("00:00");
    tTime.text("00:00");
    trackTime.removeClass("active");
    tFlag = false;

    const currAlbum = albums[currIndex];
    const currTrackName = trackNames[currIndex];
    const currArtwork = albumArtworks[currIndex];

    // HARD RESET do áudio
    audio.pause();
    audio.currentTime = 0;
    audio.removeAttribute("src");
    audio.load();

    audio.src = trackUrl[currIndex];
    audio.load();

    // quando metadata carregar, seta o tempo total certinho
    audio.onloadedmetadata = () => {
      if (!isFinite(audio.duration)) return;
      const m = String(Math.floor(audio.duration / 60)).padStart(2, "0");
      const s = String(Math.floor(audio.duration % 60)).padStart(2, "0");
      tTime.text(m + ":" + s);
    };

    // atualiza textos e capa
    albumName.text(currAlbum);
    trackName.text(currTrackName);
    albumArt.find("img.active").removeClass("active");
    $("#" + currArtwork).addClass("active");

    // atualiza FAB
    const fabImg = document.getElementById("playerFabImg");
    const artImg = document.getElementById(currArtwork);
    if (fabImg && artImg) fabImg.src = artImg.getAttribute("src");

    // mantém estado: se estava tocando, toca a nova quando ficar pronta
    const tryAutoPlay = () => {
      if (wasPlaying) {
        setUIPlaying();
        audio.play().catch(() => {});
      } else {
        setUIPaused();
      }
    };
    audio.addEventListener("canplay", tryAutoPlay, { once: true });
  }

  function initPlayer() {
    audio = new Audio();
    audio.preload = "auto";
    audio.crossOrigin = "anonymous";

    wireBufferEvents();

    // listeners
    playPauseButton.on("click", playPause);
    sArea.mousemove(showHover);
    sArea.mouseout(hideHover);
    sArea.on("click", playFromClickedPos);
    $(audio).on("timeupdate", updateCurrTime);

    playPreviousTrackButton.on("click", () => selectTrack(-1));
    playNextTrackButton.on("click", () => selectTrack(1));

    audio.addEventListener("error", () => {
      albumArt.removeClass("buffering");
      setUIPaused();
      console.log("Erro ao carregar faixa:", trackUrl[currIndex]);
    });

    // start
    selectTrack(0);
    setPlayIcon(false);

    // API global pra tocar no clique do envelope (mobile)
    window.__playerAPI = {
      startFromGesture: () => {
        try {
          if (audio && audio.paused) {
            setUIPlaying();
            audio.play().catch(() => {});
          }
        } catch (_) {}
      },
    };
  }

  initPlayer();
});
