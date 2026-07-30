/**
 * JamSync MVP — Vanilla JS SPA
 * Ensayo en vivo para bandas
 */

(function () {
  "use strict";

  // ─── Constants & Storage Keys ───────────────────────────────────────────────
  const STORAGE = {
    ANNOTATIONS: "jamsync_annotations",
    SUBSCRIPTION: "jamsync_subscription",
    PRACTICE_LOG: "jamsync_practice_log",
  };

  const NOTE_SYMBOLS = ["♩", "♪", "♯", "♭", "✕", "↑", "↓", "♫"];

  // ─── Seed Data ──────────────────────────────────────────────────────────────
  const BAND_MEMBERS = [
    { id: "m1", name: "Alex (Voz)", initials: "AV", color: "#bb86fc", online: true, song: "Neon Dreams" },
    { id: "m2", name: "María (Guitarra)", initials: "MG", color: "#1db954", online: true, song: "Midnight Groove" },
    { id: "m3", name: "Carlos (Bajo)", initials: "CB", color: "#ff6b6b", online: true, song: "Neon Dreams" },
    { id: "m4", name: "Diana (Batería)", initials: "DB", color: "#ffd93d", online: false, song: "Desconectada" },
    { id: "m5", name: "Luis (Teclado)", initials: "LT", color: "#6bcbff", online: true, song: "Electric Pulse" },
  ];

  const PLAYLIST = [
    {
      id: "s1",
      title: "Neon Dreams",
      genre: "Indie Rock",
      bpm: 128,
      key: "Em",
      duration: "4:12",
      tags: ["Ensayo", "Nuevo"],
      color: "#7c3aed",
    },
    {
      id: "s2",
      title: "Midnight Groove",
      genre: "Funk",
      bpm: 105,
      key: "Am",
      duration: "3:45",
      tags: ["Listo"],
      color: "#059669",
    },
    {
      id: "s3",
      title: "Electric Pulse",
      genre: "Synth Pop",
      bpm: 140,
      key: "Dm",
      duration: "3:58",
      tags: ["PRO"],
      color: "#db2777",
    },
    {
      id: "s4",
      title: "Velvet Sky",
      genre: "Ballad",
      bpm: 72,
      key: "G",
      duration: "5:01",
      tags: ["Lento"],
      color: "#2563eb",
    },
    {
      id: "s5",
      title: "Thunder Road",
      genre: "Rock",
      bpm: 156,
      key: "E",
      duration: "4:30",
      tags: ["Encore"],
      color: "#ea580c",
    },
    {
      id: "s6",
      title: "City Lights",
      genre: "Pop",
      bpm: 118,
      key: "C",
      duration: "3:22",
      tags: ["Cover"],
      color: "#0891b2",
    },
  ];

  // ─── State ──────────────────────────────────────────────────────────────────
  const state = {
    currentView: "dashboard",
    currentSong: null,
    subscription: loadSubscription(),
    practiceSeconds: 0,
    practiceInterval: null,
    searchQuery: "",
    metronome: {
      bpm: 120,
      running: false,
      intervalId: null,
      audioContext: null,
    },
  };

  // ─── DOM References ─────────────────────────────────────────────────────────
  const dom = {
    bandList: document.getElementById("bandList"),
    playlistGrid: document.getElementById("playlistGrid"),
    statSongs: document.getElementById("statSongs"),
    statOnline: document.getElementById("statOnline"),
    searchInput: document.getElementById("searchInput"),
    planBadge: document.getElementById("planBadge"),
    sidebar: document.getElementById("sidebar"),
    sidebarToggle: document.getElementById("sidebarToggle"),
    mobileMenuBtn: document.getElementById("mobileMenuBtn"),
    navButtons: document.querySelectorAll(".nav-btn"),
    views: document.querySelectorAll(".view"),
    practiceSongTitle: document.getElementById("practiceSongTitle"),
    practiceSongMeta: document.getElementById("practiceSongMeta"),
    practiceTimer: document.getElementById("practiceTimer"),
    backToDashboard: document.getElementById("backToDashboard"),
    scoreViewer: document.getElementById("scoreViewer"),
    scoreOverlay: document.getElementById("scoreOverlay"),
    clearAnnotations: document.getElementById("clearAnnotations"),
    bpmValue: document.getElementById("bpmValue"),
    bpmSlider: document.getElementById("bpmSlider"),
    bpmIncrease: document.getElementById("bpmIncrease"),
    bpmDecrease: document.getElementById("bpmDecrease"),
    metronomeToggle: document.getElementById("metronomeToggle"),
    metronomePulse: document.getElementById("metronomePulse"),
    savePractice: document.getElementById("savePractice"),
    activateProPlan: document.getElementById("activateProPlan"),
    selectFreePlan: document.getElementById("selectFreePlan"),
    paymentModal: document.getElementById("paymentModal"),
    paymentBackdrop: document.getElementById("paymentBackdrop"),
    cancelPayment: document.getElementById("cancelPayment"),
    confirmPayment: document.getElementById("confirmPayment"),
    paymentStatus: document.getElementById("paymentStatus"),
    toast: document.getElementById("toast"),
  };

  // ─── Storage Helpers ────────────────────────────────────────────────────────
  function loadSubscription() {
    try {
      const data = localStorage.getItem(STORAGE.SUBSCRIPTION);
      return data ? JSON.parse(data) : { plan: "free", activatedAt: null };
    } catch {
      return { plan: "free", activatedAt: null };
    }
  }

  function saveSubscription(sub) {
    localStorage.setItem(STORAGE.SUBSCRIPTION, JSON.stringify(sub));
    state.subscription = sub;
    updatePlanBadge();
  }

  function loadAnnotations(songId) {
    try {
      const all = JSON.parse(localStorage.getItem(STORAGE.ANNOTATIONS) || "{}");
      return all[songId] || [];
    } catch {
      return [];
    }
  }

  function saveAnnotations(songId, annotations) {
    try {
      const all = JSON.parse(localStorage.getItem(STORAGE.ANNOTATIONS) || "{}");
      all[songId] = annotations;
      localStorage.setItem(STORAGE.ANNOTATIONS, JSON.stringify(all));
    } catch (err) {
      console.error("Error guardando anotaciones:", err);
    }
  }

  function loadPracticeLog() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE.PRACTICE_LOG) || "[]");
    } catch {
      return [];
    }
  }

  function savePracticeLog(entry) {
    const log = loadPracticeLog();
    log.unshift(entry);
    localStorage.setItem(STORAGE.PRACTICE_LOG, JSON.stringify(log.slice(0, 50)));
  }

  // ─── UI Helpers ─────────────────────────────────────────────────────────────
  function showToast(message) {
    dom.toast.textContent = message;
    dom.toast.classList.add("toast--visible");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      dom.toast.classList.remove("toast--visible");
    }, 3200);
  }

  function formatTime(totalSeconds) {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return [h, m, s].map((n) => String(n).padStart(2, "0")).join(":");
  }

  function updatePlanBadge() {
    const isPro = state.subscription.plan === "pro";
    dom.planBadge.textContent = isPro ? "Plan PRO" : "Plan Gratis";
    dom.planBadge.classList.toggle("plan-badge--pro", isPro);
    dom.selectFreePlan.textContent = isPro ? "Cambiar a Gratis" : "Plan actual";
    dom.selectFreePlan.disabled = !isPro;
  }

  // ─── Navigation (SPA) ───────────────────────────────────────────────────────
  function navigateTo(viewName) {
    state.currentView = viewName;

    dom.views.forEach((view) => {
      view.classList.toggle("view--active", view.dataset.view === viewName);
    });

    dom.navButtons.forEach((btn) => {
      btn.classList.toggle("nav-btn--active", btn.dataset.view === viewName);
    });

    dom.sidebar.classList.remove("sidebar--open");

    if (viewName !== "practice") {
      stopPracticeTimer();
      stopMetronome();
    }
  }

  // ─── Render: Band Members ───────────────────────────────────────────────────
  function renderBandList() {
    dom.bandList.innerHTML = BAND_MEMBERS.map((member) => `
      <li class="band-member">
        <div
          class="band-member__avatar ${member.online ? "band-member__avatar--online" : ""}"
          style="background: linear-gradient(135deg, ${member.color}, ${member.color}88)"
          aria-hidden="true"
        >${member.initials}</div>
        <div class="band-member__info">
          <div class="band-member__name">${member.name}</div>
          <div class="band-member__status ${member.online ? "band-member__status--active" : ""}">
            ${member.online ? `Ensayando: ${member.song}` : member.song}
          </div>
        </div>
      </li>
    `).join("");

    dom.statOnline.textContent = BAND_MEMBERS.filter((m) => m.online).length;
  }

  // ─── Render: Playlist ───────────────────────────────────────────────────────
  function getFilteredPlaylist() {
    const query = state.searchQuery.toLowerCase().trim();
    if (!query) return PLAYLIST;
    return PLAYLIST.filter(
      (song) =>
        song.title.toLowerCase().includes(query) ||
        song.genre.toLowerCase().includes(query) ||
        song.key.toLowerCase().includes(query)
    );
  }

  function renderPlaylist() {
    const songs = getFilteredPlaylist();
    dom.statSongs.textContent = PLAYLIST.length;

    if (songs.length === 0) {
      dom.playlistGrid.innerHTML = `
        <p style="color: var(--text-muted); grid-column: 1 / -1; text-align: center; padding: 2rem;">
          No se encontraron canciones para "${state.searchQuery}".
        </p>
      `;
      return;
    }

    dom.playlistGrid.innerHTML = songs.map((song) => `
      <article class="song-card" data-song-id="${song.id}">
        <div class="song-card__cover" style="--card-color: ${song.color}">
          <span class="song-card__genre">${song.genre}</span>
        </div>
        <div class="song-card__body">
          <h3 class="song-card__title">${song.title}</h3>
          <p class="song-card__meta">${song.bpm} BPM · ${song.key} · ${song.duration}</p>
          <div class="song-card__tags">
            ${song.tags.map((tag) => `<span class="song-card__tag">${tag}</span>`).join("")}
          </div>
          <button class="btn btn--primary btn--full btn-enter-practice" data-song-id="${song.id}" type="button">
            Entrar a ensayar
          </button>
        </div>
      </article>
    `).join("");

    dom.playlistGrid.querySelectorAll(".btn-enter-practice").forEach((btn) => {
      btn.addEventListener("click", () => {
        const song = PLAYLIST.find((s) => s.id === btn.dataset.songId);
        if (song) enterPractice(song);
      });
    });
  }

  // ─── Practice Mode ──────────────────────────────────────────────────────────
  function enterPractice(song) {
    state.currentSong = song;
    state.practiceSeconds = 0;

    dom.practiceSongTitle.textContent = song.title;
    dom.practiceSongMeta.textContent = `${song.bpm} BPM · Tonalidad ${song.key} · ${song.genre}`;
    dom.practiceTimer.textContent = "00:00:00";

    setBpm(song.bpm);
    renderAnnotations();
    navigateTo("practice");
    startPracticeTimer();
  }

  function startPracticeTimer() {
    stopPracticeTimer();
    state.practiceInterval = setInterval(() => {
      state.practiceSeconds += 1;
      dom.practiceTimer.textContent = formatTime(state.practiceSeconds);
    }, 1000);
  }

  function stopPracticeTimer() {
    if (state.practiceInterval) {
      clearInterval(state.practiceInterval);
      state.practiceInterval = null;
    }
  }

  // ─── Score Annotations ──────────────────────────────────────────────────────
  function renderAnnotations() {
    if (!state.currentSong) return;

    const annotations = loadAnnotations(state.currentSong.id);
    dom.scoreOverlay.innerHTML = "";

    annotations.forEach((note, index) => {
      const el = document.createElement("button");
      el.className = "score-annotation";
      el.type = "button";
      el.textContent = note.symbol;
      el.style.left = `${note.x}%`;
      el.style.top = `${note.y}%`;
      el.title = "Clic para eliminar";
      el.setAttribute("aria-label", `Nota ${note.symbol}, clic para eliminar`);
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        removeAnnotation(index);
      });
      dom.scoreOverlay.appendChild(el);
    });
  }

  function addAnnotation(xPercent, yPercent) {
    if (!state.currentSong) return;

    const symbol = NOTE_SYMBOLS[Math.floor(Math.random() * NOTE_SYMBOLS.length)];
    const annotations = loadAnnotations(state.currentSong.id);
    annotations.push({ x: xPercent, y: yPercent, symbol, createdAt: Date.now() });
    saveAnnotations(state.currentSong.id, annotations);
    renderAnnotations();
    showToast(`Nota "${symbol}" agregada y guardada.`);
  }

  function removeAnnotation(index) {
    if (!state.currentSong) return;

    const annotations = loadAnnotations(state.currentSong.id);
    annotations.splice(index, 1);
    saveAnnotations(state.currentSong.id, annotations);
    renderAnnotations();
  }

  function clearAllAnnotations() {
    if (!state.currentSong) return;

    saveAnnotations(state.currentSong.id, []);
    renderAnnotations();
    showToast("Notas eliminadas de esta canción.");
  }

  function handleScoreClick(event) {
    const rect = dom.scoreViewer.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    addAnnotation(Math.round(x * 10) / 10, Math.round(y * 10) / 10);
  }

  // ─── Metronome (Web Audio API) ──────────────────────────────────────────────
  function initAudioContext() {
    if (!state.metronome.audioContext) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      state.metronome.audioContext = new AudioCtx();
    }
    if (state.metronome.audioContext.state === "suspended") {
      state.metronome.audioContext.resume();
    }
    return state.metronome.audioContext;
  }

  function playClick(isAccent) {
    const ctx = initAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.frequency.value = isAccent ? 1000 : 800;
    osc.type = "sine";

    const now = ctx.currentTime;
    gain.gain.setValueAtTime(isAccent ? 0.35 : 0.2, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.start(now);
    osc.stop(now + 0.06);
  }

  function pulseMetronome(isAccent) {
    dom.metronomePulse.classList.add("metronome-pulse--active");
    playClick(isAccent);
    setTimeout(() => {
      dom.metronomePulse.classList.remove("metronome-pulse--active");
    }, 80);
  }

  function setBpm(bpm) {
    const clamped = Math.max(40, Math.min(240, bpm));
    state.metronome.bpm = clamped;
    dom.bpmValue.textContent = clamped;
    dom.bpmSlider.value = clamped;

    if (state.metronome.running) {
      stopMetronome();
      startMetronome();
    }
  }

  function startMetronome() {
    stopMetronome();
    initAudioContext();

    state.metronome.running = true;
    dom.metronomeToggle.textContent = "Detener metrónomo";
    dom.metronomeToggle.classList.remove("btn--primary");
    dom.metronomeToggle.classList.add("btn--accent");

    let beat = 0;
    const intervalMs = (60 / state.metronome.bpm) * 1000;

    pulseMetronome(true);
    beat = 1;

    state.metronome.intervalId = setInterval(() => {
      pulseMetronome(beat % 4 === 0);
      beat += 1;
    }, intervalMs);
  }

  function stopMetronome() {
    if (state.metronome.intervalId) {
      clearInterval(state.metronome.intervalId);
      state.metronome.intervalId = null;
    }
    state.metronome.running = false;
    dom.metronomeToggle.textContent = "Iniciar metrónomo";
    dom.metronomeToggle.classList.add("btn--primary");
    dom.metronomeToggle.classList.remove("btn--accent");
    dom.metronomePulse.classList.remove("metronome-pulse--active");
  }

  function toggleMetronome() {
    if (state.metronome.running) {
      stopMetronome();
    } else {
      startMetronome();
    }
  }

  // ─── Subscription / Payment Simulation ──────────────────────────────────────
  function openPaymentModal() {
    dom.paymentModal.hidden = false;
    dom.paymentStatus.textContent = "";
    document.getElementById("cardName").focus();
  }

  function closePaymentModal() {
    dom.paymentModal.hidden = true;
    dom.paymentStatus.textContent = "";
  }

  function simulatePayment() {
    const name = document.getElementById("cardName").value.trim();
    const number = document.getElementById("cardNumber").value.replace(/\s/g, "");
    const expiry = document.getElementById("cardExpiry").value.trim();
    const cvc = document.getElementById("cardCvc").value.trim();

    if (!name || number.length < 13 || !expiry || cvc.length < 3) {
      dom.paymentStatus.textContent = "Completa todos los campos de la tarjeta.";
      dom.paymentStatus.style.color = "var(--accent-red)";
      return;
    }

    dom.confirmPayment.disabled = true;
    dom.confirmPayment.textContent = "Procesando...";
    dom.paymentStatus.textContent = "";
    dom.paymentStatus.style.color = "var(--accent-green)";

    setTimeout(() => {
      saveSubscription({ plan: "pro", activatedAt: new Date().toISOString() });
      dom.paymentStatus.textContent = "¡Pago exitoso! Plan PRO activado.";
      dom.confirmPayment.disabled = false;
      dom.confirmPayment.textContent = "Pagar $9.99";
      showToast("JamSync PRO activado. ¡Bienvenido a Salones Virtuales!");
      setTimeout(closePaymentModal, 1500);
    }, 1800);
  }

  function downgradeToFree() {
    saveSubscription({ plan: "free", activatedAt: null });
    showToast("Has cambiado al plan Gratis.");
  }

  function savePracticeSession() {
    if (!state.currentSong) return;

    savePracticeLog({
      songId: state.currentSong.id,
      songTitle: state.currentSong.title,
      duration: state.practiceSeconds,
      savedAt: new Date().toISOString(),
    });

    showToast(`Sesión guardada: ${formatTime(state.practiceSeconds)} en "${state.currentSong.title}".`);
  }

  // ─── Event Listeners ────────────────────────────────────────────────────────
  function bindEvents() {
    dom.navButtons.forEach((btn) => {
      btn.addEventListener("click", () => navigateTo(btn.dataset.view));
    });

    dom.backToDashboard.addEventListener("click", () => navigateTo("dashboard"));
    dom.searchInput.addEventListener("input", (e) => {
      state.searchQuery = e.target.value;
      renderPlaylist();
    });

    dom.scoreViewer.addEventListener("click", handleScoreClick);
    dom.clearAnnotations.addEventListener("click", clearAllAnnotations);

    dom.bpmSlider.addEventListener("input", (e) => setBpm(Number(e.target.value)));
    dom.bpmIncrease.addEventListener("click", () => setBpm(state.metronome.bpm + 1));
    dom.bpmDecrease.addEventListener("click", () => setBpm(state.metronome.bpm - 1));
    dom.metronomeToggle.addEventListener("click", toggleMetronome);
    dom.savePractice.addEventListener("click", savePracticeSession);

    dom.activateProPlan.addEventListener("click", openPaymentModal);
    dom.selectFreePlan.addEventListener("click", downgradeToFree);
    dom.cancelPayment.addEventListener("click", closePaymentModal);
    dom.paymentBackdrop.addEventListener("click", closePaymentModal);
    dom.confirmPayment.addEventListener("click", simulatePayment);

    dom.mobileMenuBtn.addEventListener("click", () => {
      dom.sidebar.classList.toggle("sidebar--open");
    });

    dom.sidebarToggle.addEventListener("click", () => {
      dom.sidebar.classList.toggle("sidebar--open");
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !dom.paymentModal.hidden) {
        closePaymentModal();
      }
    });

    window.addEventListener("beforeunload", () => {
      stopPracticeTimer();
      stopMetronome();
    });
  }

  // ─── Init ───────────────────────────────────────────────────────────────────
  function init() {
    renderBandList();
    renderPlaylist();
    updatePlanBadge();
    bindEvents();
  }

  init();
})();
