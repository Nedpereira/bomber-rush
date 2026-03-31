import {
  createIcons,
  Bomb,
  Flame,
  Play,
  RotateCcw,
  Gamepad2,
  Download,
  Trophy,
  Skull,
  Layers,
  BookOpen,
  X,
  Clock,
  Home,
  Crown,
} from "lucide";
import { GRID_W } from "./config/constants.js";
import { Game, GameMode } from "./game/Game.js";
import { STAGE_COUNT } from "./game/stages.js";
import { GameLoop } from "./game/GameLoop.js";
import { formatRunTime, RANKING_MIN_STAGE } from "./scoreStore.js";
import { isFirebaseConfigured } from "./firebase/env.js";
import { nameContainsProfanity } from "./profanityFilter.js";
import { I18N, I18N_STORAGE_KEY } from "./i18n/index.js";
import { createI18nRuntime } from "./ui/i18nRuntime.js";
import { createInstallPrompt } from "./ui/installPrompt.js";
import { registerSW } from "virtual:pwa-register";

registerSW({ immediate: true });

const lucideIcons = {
  Bomb,
  Flame,
  Play,
  RotateCcw,
  Gamepad2,
  Download,
  Trophy,
  Skull,
  Layers,
  BookOpen,
  X,
  Clock,
  Home,
  Crown,
};

function paintLucide(root = document) {
  createIcons({
    icons: lucideIcons,
    attrs: { "stroke-width": 2 },
    root,
  });
}

const boardWrap = document.querySelector(".board-wrap");
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const startOverlay = document.getElementById("start-overlay");
const endOverlay = document.getElementById("end-overlay");
const endTitle = document.getElementById("end-title");
const endMsg = document.getElementById("end-msg");
const endIconWrap = document.getElementById("end-icon-wrap");
const btnPlayMenu = document.getElementById("btn-play-menu");
const btnPlayAgain = document.getElementById("btn-play-again");
const btnEndHome = document.getElementById("btn-end-home");
const menuViewMain = document.getElementById("menu-view-main");
const howToPlayOverlay = document.getElementById("how-to-play-overlay");
const btnHowtoOpen = document.getElementById("btn-howto-open");
const btnHowtoClose = document.getElementById("btn-howto-close");
const rankingOverlay = document.getElementById("ranking-overlay");
const btnRankingOpen = document.getElementById("btn-ranking-open");
const btnRankingClose = document.getElementById("btn-ranking-close");
const optionsOverlay = document.getElementById("options-overlay");
const btnOptionsOpen = document.getElementById("btn-options-open");
const btnOptionsClose = document.getElementById("btn-options-close");
const languageSelect = document.getElementById("language-select");
const btnInstallApp = document.getElementById("btn-install-app");
const installNudge = document.getElementById("install-nudge");
const installNudgeTitle = document.getElementById("install-nudge-title");
const installNudgeMsg = document.getElementById("install-nudge-msg");
const btnInstallNudgeAction = document.getElementById("btn-install-nudge-action");
const btnInstallNudgeClose = document.getElementById("btn-install-nudge-close");
const installIosOverlay = document.getElementById("install-ios-overlay");
const installIosTitle = document.getElementById("install-ios-title");
const installIosStep1 = document.getElementById("install-ios-step1");
const installIosStep2 = document.getElementById("install-ios-step2");
const btnInstallIosClose = document.getElementById("btn-install-ios-close");
const installFeedbackToast = document.getElementById("install-feedback-toast");
const menuRankingList = document.getElementById("menu-ranking-list");
const menuRankingEmpty = document.getElementById("menu-ranking-empty");
const hudStageWrap = document.getElementById("hud-stage-wrap");
const hudStageVal = document.getElementById("hud-stage-val");
const hudStageMax = document.getElementById("hud-stage-max");
const hudTimeWrap = document.getElementById("hud-time-wrap");
const hudTimeVal = document.getElementById("hud-time-val");
const boardToast = document.getElementById("board-toast");
const endScorePanel = document.getElementById("end-score-panel");
const endScoreDetail = document.getElementById("end-score-detail");
const endScoreStep1 = document.getElementById("end-score-step1");
const endScoreStep2 = document.getElementById("end-score-step2");
const btnScoreDecline = document.getElementById("btn-score-decline");
const btnScoreAccept = document.getElementById("btn-score-accept");
const scoreNameInput = document.getElementById("score-name-input");
const btnScoreCommit = document.getElementById("btn-score-commit");
const scoreSavedMsg = document.getElementById("score-saved-msg");
const endScoreFormBlock = document.getElementById("end-score-form-block");

function snapBoardSize() {
  if (!boardWrap) return;
  boardWrap.style.width = "";
  boardWrap.style.height = "";
  const raw = Math.min(boardWrap.clientWidth, boardWrap.clientHeight);
  if (raw < 32) return;
  const step = GRID_W;
  const stepped = Math.floor(raw / step) * step;
  const side = Math.max(step * 8, stepped);
  if (side > raw) return;
  boardWrap.style.width = `${side}px`;
  boardWrap.style.height = `${side}px`;
}

const hudRangeVal = document.getElementById("hud-range-val");
const hudBombsMax = document.getElementById("hud-bombs-max");
const hudBombsAct = document.getElementById("hud-bombs-act");
const btnHome = document.getElementById("btn-home");
const btnRestart = document.getElementById("btn-restart");
const btnHomeTouch = document.getElementById("btn-home-touch");
const btnRestartTouch = document.getElementById("btn-restart-touch");
const appRoot = document.getElementById("app");

const game = new Game();
const { t, applyLanguage, getCurrentLang } = createI18nRuntime({
  i18nMap: I18N,
  storageKey: I18N_STORAGE_KEY,
  menuRankingEmpty,
  languageSelect,
  onAfterApply: () => installPrompt.syncInstallTexts(),
});

const installPrompt = createInstallPrompt({
  t,
  getGameStatus: () => game.status,
  paintLucide,
  closeHowToPlay: () => closeHowToPlay(),
  closeRanking: () => closeRanking(),
  closeOptions: () => closeOptions(),
  btnInstallApp,
  installNudge,
  installNudgeTitle,
  installNudgeMsg,
  btnInstallNudgeAction,
  btnInstallNudgeClose,
  installIosOverlay,
  installIosTitle,
  installIosStep1,
  installIosStep2,
  btnInstallIosClose,
  installFeedbackToast,
});
canvas.width = game.canvasW;
canvas.height = game.canvasH;

function renderBoard(g, nowMs = performance.now()) {
  g.render(ctx, nowMs);
}

async function syncMenuRanking() {
  if (!menuRankingList) return;
  const dict = t();
  const rankingTitle = document.getElementById("ranking-dialog-title");
  const rankingSubtitle = document.getElementById("menu-ranking-subtitle");
  if (rankingTitle) {
    rankingTitle.textContent = dict.rankingTitle;
  }
  if (rankingSubtitle) {
    rankingSubtitle.textContent = isFirebaseConfigured()
      ? dict.rankingSubtitleCloud
      : dict.rankingSubtitleNoFirebase;
  }
  let list = [];
  if (isFirebaseConfigured()) {
    try {
      const { fetchLeaderboard } = await import("./firebase/firestoreScores.js");
      list = await fetchLeaderboard(10);
    } catch {
      list = [];
    }
  }
  menuRankingList.replaceChildren();
  if (menuRankingEmpty) {
    menuRankingEmpty.hidden = list.length > 0;
  }
  for (let i = 0; i < list.length; i++) {
    const row = list[i];
    const pos = i + 1;
    const stage = row.stage ?? 0;
    const timeStr = formatRunTime(row.timeMs ?? 0);
    const li = document.createElement("li");
    li.className = "menu-ranking__item";
    if (pos === 1) li.classList.add("menu-ranking__item--first");
    else if (pos >= 2 && pos <= 5) li.classList.add("menu-ranking__item--podium");
    const name = row.name ?? "—";
    li.setAttribute(
      "aria-label",
      dict.rankingItemAria({ pos, name, stage, timeStr }),
    );

    const rankEl = document.createElement("span");
    rankEl.className = "menu-ranking__rank";
    if (pos === 1) {
      const icon = document.createElement("i");
      icon.setAttribute("data-lucide", "crown");
      icon.setAttribute("aria-hidden", "true");
      rankEl.appendChild(icon);
    } else {
      const num = document.createElement("span");
      num.className = "menu-ranking__num";
      num.textContent = String(pos);
      rankEl.appendChild(num);
    }

    const nameEl = document.createElement("span");
    nameEl.className = "menu-ranking__name";
    nameEl.textContent = name;

    const metaEl = document.createElement("span");
    metaEl.className = "menu-ranking__meta";
    metaEl.textContent = dict.rankingMeta({ stage, timeStr });

    li.append(rankEl, nameEl, metaEl);
    menuRankingList.appendChild(li);
  }
  if (rankingOverlay) paintLucide(rankingOverlay);
}

function showMenuMain() {
  if (menuViewMain) menuViewMain.hidden = false;
  closeHowToPlay();
  closeRanking();
  closeOptions();
}

function openHowToPlay() {
  if (!howToPlayOverlay) return;
  closeRanking();
  howToPlayOverlay.classList.remove("hidden");
  howToPlayOverlay.setAttribute("aria-hidden", "false");
  paintLucide(howToPlayOverlay);
  requestAnimationFrame(() =>
    btnHowtoClose?.focus({ preventScroll: true }),
  );
}

function closeHowToPlay() {
  if (!howToPlayOverlay) return;
  howToPlayOverlay.classList.add("hidden");
  howToPlayOverlay.setAttribute("aria-hidden", "true");
}

async function openRanking() {
  if (!rankingOverlay) return;
  closeHowToPlay();
  closeOptions();
  await syncMenuRanking();
  rankingOverlay.classList.remove("hidden");
  rankingOverlay.setAttribute("aria-hidden", "false");
  paintLucide(rankingOverlay);
  requestAnimationFrame(() =>
    btnRankingClose?.focus({ preventScroll: true }),
  );
}

function closeRanking() {
  if (!rankingOverlay) return;
  rankingOverlay.classList.add("hidden");
  rankingOverlay.setAttribute("aria-hidden", "true");
}

function openOptions() {
  if (!optionsOverlay) return;
  closeHowToPlay();
  closeRanking();
  optionsOverlay.classList.remove("hidden");
  optionsOverlay.setAttribute("aria-hidden", "false");
  paintLucide(optionsOverlay);
  requestAnimationFrame(() => btnOptionsClose?.focus({ preventScroll: true }));
}

function closeOptions() {
  if (!optionsOverlay) return;
  optionsOverlay.classList.add("hidden");
  optionsOverlay.setAttribute("aria-hidden", "true");
}

paintLucide();
applyLanguage(getCurrentLang());
installPrompt.updateInstallButton();
installPrompt.maybeShowInstallNudge();
installPrompt.bindEvents();

languageSelect?.addEventListener("change", () => {
  const nextLang = languageSelect.value;
  if (!I18N[nextLang]) return;
  applyLanguage(nextLang);
  void syncMenuRanking();
});

btnHowtoOpen?.addEventListener("click", () => {
  openHowToPlay();
});

btnHowtoClose?.addEventListener("click", () => {
  closeHowToPlay();
  paintLucide(startOverlay);
});

btnRankingOpen?.addEventListener("click", () => {
  void openRanking();
});

btnRankingClose?.addEventListener("click", () => {
  closeRanking();
  paintLucide(startOverlay);
});

btnOptionsOpen?.addEventListener("click", () => {
  openOptions();
});

btnOptionsClose?.addEventListener("click", () => {
  closeOptions();
  paintLucide(startOverlay);
});

howToPlayOverlay?.addEventListener("click", (e) => {
  if (e.target === howToPlayOverlay) closeHowToPlay();
});

rankingOverlay?.addEventListener("click", (e) => {
  if (e.target === rankingOverlay) closeRanking();
});

optionsOverlay?.addEventListener("click", (e) => {
  if (e.target === optionsOverlay) closeOptions();
});

window.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (!rankingOverlay?.classList.contains("hidden")) {
    closeRanking();
    return;
  }
  if (!optionsOverlay?.classList.contains("hidden")) {
    closeOptions();
    return;
  }
  if (!installIosOverlay?.classList.contains("hidden")) {
    installPrompt.closeInstallIosOverlay();
    return;
  }
  if (!howToPlayOverlay?.classList.contains("hidden")) {
    closeHowToPlay();
  }
});

const keys = new Set();
const touchDirs = new Set();
let lastAnnouncedStatus = "__init__";

const resolveAxis = (x, y) => {
  if (x !== 0 && y !== 0) {
    if (Math.abs(x) >= Math.abs(y)) return { x, y: 0 };
    return { x: 0, y };
  }
  return { x, y };
};

const axisFromKeys = () => {
  let x = 0;
  let y = 0;
  if (keys.has("ArrowLeft") || keys.has("a") || keys.has("A")) x -= 1;
  if (keys.has("ArrowRight") || keys.has("d") || keys.has("D")) x += 1;
  if (keys.has("ArrowUp") || keys.has("w") || keys.has("W")) y -= 1;
  if (keys.has("ArrowDown") || keys.has("s") || keys.has("S")) y += 1;
  return resolveAxis(x, y);
};

const axisFromTouchDirs = () => {
  let x = 0;
  let y = 0;
  if (touchDirs.has("left")) x -= 1;
  if (touchDirs.has("right")) x += 1;
  if (touchDirs.has("up")) y -= 1;
  if (touchDirs.has("down")) y += 1;
  return resolveAxis(x, y);
};

const axisFromInput = () => {
  const k = axisFromKeys();
  if (k.x !== 0 || k.y !== 0) return k;
  return axisFromTouchDirs();
};

function bindTouchPad() {
  const pad = document.getElementById("touch-pad");
  if (!pad) return;
  pad.querySelectorAll("[data-dir]").forEach((btn) => {
    const dir = btn.dataset.dir;
    if (!dir) return;
    btn.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      e.preventDefault();
      btn.setPointerCapture(e.pointerId);
      touchDirs.add(dir);
    });
    const release = (e) => {
      touchDirs.delete(dir);
      if (e.pointerId != null) {
        try {
          btn.releasePointerCapture(e.pointerId);
        } catch {
          /* */
        }
      }
    };
    btn.addEventListener("pointerup", release);
    btn.addEventListener("pointercancel", release);
    btn.addEventListener("lostpointercapture", () => {
      touchDirs.delete(dir);
    });
  });
  const bombBtn = document.getElementById("touch-bomb");
  bombBtn?.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault();
    if (game.status === "running") game.setBombPressed(true);
  });
}

bindTouchPad();

window.addEventListener(
  "keydown",
  (e) => {
    if (game.status === "running") {
      if (
        e.key === "ArrowUp" ||
        e.key === "ArrowDown" ||
        e.key === "ArrowLeft" ||
        e.key === "ArrowRight" ||
        e.key === " " ||
        e.key === "Enter"
      ) {
        e.preventDefault();
      }
    }
    if (e.repeat) return;
    keys.add(e.key);
    if (e.key === " " || e.key === "Enter") {
      game.setBombPressed(true);
    }
  },
  { passive: false },
);

window.addEventListener("keyup", (e) => {
  keys.delete(e.key);
});

function syncHud() {
  const dict = t();
  if (boardToast) {
    const run =
      game.status === "running" &&
      game.gameMode === GameMode.SOLO &&
      game.exitDoorOpen;
    if (run) {
      const last = game.stageIndex >= STAGE_COUNT - 1;
      boardToast.textContent = last
        ? dict.boardToastLast
        : dict.boardToastNext({ nextStage: game.stageIndex + 2 });
      boardToast.hidden = false;
    } else {
      boardToast.textContent = "";
      boardToast.hidden = true;
    }
  }
  const p = game.players[0];
  if (!p) return;
  hudRangeVal.textContent = String(p.blastRange);
  hudBombsMax.textContent = String(p.maxBombs);
  hudBombsAct.textContent = String(p.activeBombs);
  if (hudStageWrap) {
    hudStageWrap.style.display = game.status === "running" ? "" : "none";
  }
  if (hudStageVal) {
    hudStageVal.textContent = String(game.stageIndex + 1);
  }
  if (hudStageMax) {
    hudStageMax.textContent = String(STAGE_COUNT);
  }
  if (hudTimeWrap) {
    hudTimeWrap.style.display = game.status === "running" ? "" : "none";
  }
  if (hudTimeVal) {
    hudTimeVal.textContent = formatRunTime(
      game.status === "running" ? game.runTimeMs : 0,
    );
  }
}

function syncUiShell() {
  if (appRoot) {
    appRoot.classList.toggle("app--idle", game.status === "idle");
  }
  const touchPad = document.getElementById("touch-pad");
  if (touchPad) {
    const on = game.status === "running";
    touchPad.setAttribute("aria-hidden", on ? "false" : "true");
    if (!on) touchDirs.clear();
  }
}

function syncStatus() {
  const s = game.status;
  if (s === lastAnnouncedStatus) return;
  lastAnnouncedStatus = s;

  setOverlaysForStatus(s);
  syncUiShell();
  installPrompt.updateInstallButton();
  if (s === "idle") installPrompt.maybeShowInstallNudge();
  else installPrompt.hideInstallNudge();
  requestAnimationFrame(() => snapBoardSize());
}

const loop = new GameLoop(
  (dt, now) => {
    const ax = axisFromInput();
    game.setInputAxis(ax.x, ax.y);
    game.update(dt, now);
    syncHud();
    syncStatus();
  },
  (now) => renderBoard(game, now),
);

function setOverlaysForStatus(s) {
  if (!startOverlay || !endOverlay) return;

  endOverlay.classList.remove("overlay--win", "overlay--lose");

  if (s === "idle") {
    startOverlay.classList.remove("hidden");
    startOverlay.setAttribute("aria-hidden", "false");
    endOverlay.classList.add("hidden");
    endOverlay.setAttribute("aria-hidden", "true");
    showMenuMain();
    paintLucide(startOverlay);
    return;
  }

  if (s === "running") {
    startOverlay.classList.add("hidden");
    startOverlay.setAttribute("aria-hidden", "true");
    endOverlay.classList.add("hidden");
    endOverlay.setAttribute("aria-hidden", "true");
    return;
  }

  if (s === "gameover" || s === "win") {
    const dict = t();
    loop.stop();
    startOverlay.classList.add("hidden");
    startOverlay.setAttribute("aria-hidden", "true");
    endOverlay.classList.remove("hidden");
    endOverlay.setAttribute("aria-hidden", "false");
    if (s === "win") endOverlay.classList.add("overlay--win");
    else endOverlay.classList.add("overlay--lose");

    const solo = game.gameMode === GameMode.SOLO;
    const stage1 = s === "win" ? STAGE_COUNT : game.stageIndex + 1;
    const timeMs = game.runTimeMs;
    const timeStr = formatRunTime(timeMs);

    const canSaveRanking =
      solo &&
      stage1 >= RANKING_MIN_STAGE &&
      isFirebaseConfigured();

    if (canSaveRanking && endScorePanel) {
      endScorePanel.hidden = false;
      endScoreDetail.textContent = dict.endScoreDetail({ stage1, timeStr });
      if (endScoreStep1) endScoreStep1.hidden = false;
      if (endScoreStep2) endScoreStep2.hidden = true;
      if (scoreSavedMsg) {
        scoreSavedMsg.hidden = true;
        scoreSavedMsg.classList.remove("end-score-saved--error");
      }
      if (endScoreFormBlock) endScoreFormBlock.hidden = false;
      if (scoreNameInput) {
        scoreNameInput.value = "";
        scoreNameInput.disabled = false;
      }
      if (btnScoreCommit) btnScoreCommit.disabled = false;
    } else if (endScorePanel) {
      endScorePanel.hidden = true;
    }

    if (s === "win") {
      endTitle.textContent = dict.endWinTitle;
      endMsg.textContent = dict.endWinMsg({ stageCount: STAGE_COUNT, timeStr });
    } else {
      endTitle.textContent = dict.endLoseTitle;
      endMsg.textContent =
        solo && stage1 < RANKING_MIN_STAGE
          ? dict.endLoseMinStage({ minStage: RANKING_MIN_STAGE })
          : solo && !isFirebaseConfigured()
            ? dict.endLoseNoFirebase
            : dict.endLoseDefault;
    }
    endIconWrap.innerHTML =
      s === "win"
        ? `<i data-lucide="trophy"></i>`
        : `<i data-lucide="skull"></i>`;
    paintLucide(endOverlay);
    requestAnimationFrame(() => btnPlayAgain?.focus({ preventScroll: true }));
  }
}

function beginGame() {
  showMenuMain();
  game.reset({
    mode: GameMode.SOLO,
    stage: 0,
  });
  game.runTimeMs = 0;
  game.status = "running";
  lastAnnouncedStatus = "__init__";
  setOverlaysForStatus("running");
  syncHud();
  syncStatus();
  loop.start();
  canvas.width = game.canvasW;
  canvas.height = game.canvasH;
  renderBoard(game);
  requestAnimationFrame(() => {
    snapBoardSize();
    renderBoard(game);
    requestAnimationFrame(() => {
      snapBoardSize();
      renderBoard(game);
      canvas.focus({ preventScroll: true });
    });
  });
}

function goHome() {
  loop.stop();
  showMenuMain();
  game.reset({
    mode: GameMode.SOLO,
    stage: 0,
  });
  game.status = "idle";
  lastAnnouncedStatus = "__init__";
  setOverlaysForStatus("idle");
  syncHud();
  syncStatus();
  canvas.width = game.canvasW;
  canvas.height = game.canvasH;
  renderBoard(game);
  requestAnimationFrame(() => snapBoardSize());
  paintLucide();
}

btnHome?.addEventListener("click", () => {
  goHome();
});

btnHomeTouch?.addEventListener("click", () => {
  goHome();
});

btnRestart?.addEventListener("click", () => {
  beginGame();
});

btnRestartTouch?.addEventListener("click", () => {
  beginGame();
});

btnPlayMenu?.addEventListener("click", () => {
  beginGame();
});

btnPlayAgain?.addEventListener("click", () => {
  beginGame();
});

btnEndHome?.addEventListener("click", () => {
  goHome();
});

function currentRunSavePayload() {
  const win = game.status === "win";
  const stage1 = win ? STAGE_COUNT : game.stageIndex + 1;
  const timeMs = game.runTimeMs;
  return { stage1, timeMs };
}

btnScoreDecline?.addEventListener("click", () => {
  if (endScorePanel) endScorePanel.hidden = true;
});

btnScoreAccept?.addEventListener("click", () => {
  if (endScoreStep1) endScoreStep1.hidden = true;
  if (endScoreStep2) endScoreStep2.hidden = false;
  if (scoreSavedMsg) {
    scoreSavedMsg.hidden = true;
    scoreSavedMsg.classList.remove("end-score-saved--error");
  }
  if (endScoreFormBlock) endScoreFormBlock.hidden = false;
  requestAnimationFrame(() =>
    scoreNameInput?.focus({ preventScroll: true }),
  );
});

async function commitSavedScore() {
  const dict = t();
  const nameRaw = scoreNameInput?.value?.trim() ?? "";
  if (!nameRaw) {
    scoreNameInput?.focus({ preventScroll: true });
    return;
  }
  if (nameContainsProfanity(nameRaw)) {
    if (scoreSavedMsg) {
      scoreSavedMsg.hidden = false;
      scoreSavedMsg.textContent = dict.profanityError;
      scoreSavedMsg.classList.add("end-score-saved--error");
    }
    scoreNameInput?.focus({ preventScroll: true });
    return;
  }
  if (scoreSavedMsg) scoreSavedMsg.classList.remove("end-score-saved--error");
  if (!isFirebaseConfigured()) {
    if (scoreSavedMsg) {
      scoreSavedMsg.hidden = false;
      scoreSavedMsg.textContent = dict.firebaseNotConfigured;
    }
    return;
  }
  const { stage1, timeMs } = currentRunSavePayload();
  if (stage1 < RANKING_MIN_STAGE) return;
  let ok = false;
  let errText = dict.saveErrorDefault;
  try {
    const { savePlayerScore } = await import("./firebase/firestoreScores.js");
    await savePlayerScore({
      name: nameRaw.slice(0, 24),
      stage: stage1,
      timeMs,
    });
    ok = true;
  } catch (e) {
    ok = false;
    const code = e && typeof e === "object" && "code" in e ? e.code : "";
    if (code === "unavailable" || code === "deadline-exceeded") {
      errText = dict.saveErrorUnavailable;
    }
  }
  if (scoreSavedMsg) {
    scoreSavedMsg.hidden = false;
    scoreSavedMsg.textContent = ok ? dict.saveOk : errText;
    scoreSavedMsg.classList.toggle("end-score-saved--error", !ok);
  }
  if (endScoreFormBlock) endScoreFormBlock.hidden = ok;
  if (scoreNameInput) scoreNameInput.disabled = ok;
  if (btnScoreCommit) btnScoreCommit.disabled = ok;
}

btnScoreCommit?.addEventListener("click", () => {
  void commitSavedScore();
});

scoreNameInput?.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    void commitSavedScore();
  }
});

const stageEl = document.querySelector(".stage");
if (stageEl) {
  new ResizeObserver(() => snapBoardSize()).observe(stageEl);
}
snapBoardSize();

syncHud();
syncStatus();
renderBoard(game);
