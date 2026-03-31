const INSTALL_NUDGE_COUNT_KEY = "bomberRush.installNudgeCount";
const INSTALL_NUDGE_LAST_AT_KEY = "bomberRush.installNudgeLastAt";
const INSTALL_NUDGE_MAX_SHOWS = 3;
const INSTALL_NUDGE_COOLDOWN_MS = 1000 * 60 * 60 * 36;

export function createInstallPrompt({
  t,
  getGameStatus,
  paintLucide,
  closeHowToPlay,
  closeRanking,
  closeOptions,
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
}) {
  let deferredInstallPrompt = null;
  let toastTimer = null;

  function isStandaloneMode() {
    const iosStandalone = window.navigator.standalone === true;
    const displayStandalone = window.matchMedia(
      "(display-mode: standalone)",
    ).matches;
    return iosStandalone || displayStandalone;
  }

  function isIosDevice() {
    const ua = navigator.userAgent.toLowerCase();
    const touchMac =
      navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
    return /iphone|ipad|ipod/.test(ua) || touchMac;
  }

  function canInstallNow() {
    if (isStandaloneMode()) return false;
    if (deferredInstallPrompt) return true;
    return isIosDevice();
  }

  function openInstallIosOverlay() {
    if (!installIosOverlay) return;
    closeHowToPlay();
    closeRanking();
    closeOptions();
    installIosOverlay.classList.remove("hidden");
    installIosOverlay.setAttribute("aria-hidden", "false");
    paintLucide(installIosOverlay);
    requestAnimationFrame(() =>
      btnInstallIosClose?.focus({ preventScroll: true }),
    );
  }

  function closeInstallIosOverlay() {
    if (!installIosOverlay) return;
    installIosOverlay.classList.add("hidden");
    installIosOverlay.setAttribute("aria-hidden", "true");
  }

  function installNudgeCount() {
    const raw = Number(localStorage.getItem(INSTALL_NUDGE_COUNT_KEY) ?? "0");
    if (!Number.isFinite(raw) || raw < 0) return 0;
    return Math.floor(raw);
  }

  function hideInstallNudge() {
    if (!installNudge) return;
    installNudge.classList.add("hidden");
  }

  function dismissInstallNudge() {
    const count = installNudgeCount() + 1;
    localStorage.setItem(INSTALL_NUDGE_COUNT_KEY, String(count));
    localStorage.setItem(INSTALL_NUDGE_LAST_AT_KEY, String(Date.now()));
    hideInstallNudge();
  }

  function shouldShowInstallNudge() {
    if (!canInstallNow()) return false;
    if (getGameStatus() !== "idle") return false;
    if (installNudgeCount() >= INSTALL_NUDGE_MAX_SHOWS) return false;
    const lastAtRaw = Number(localStorage.getItem(INSTALL_NUDGE_LAST_AT_KEY) ?? "0");
    if (
      Number.isFinite(lastAtRaw) &&
      Date.now() - lastAtRaw < INSTALL_NUDGE_COOLDOWN_MS
    ) {
      return false;
    }
    return true;
  }

  function updateInstallButton() {
    if (!btnInstallApp) return;
    btnInstallApp.classList.toggle("hidden", !canInstallNow());
  }

  function syncInstallTexts() {
    const dict = t();
    if (installNudgeTitle) installNudgeTitle.textContent = dict.installNudgeTitle;
    if (installNudgeMsg) {
      installNudgeMsg.textContent = isIosDevice()
        ? dict.installNudgeMsgIos
        : dict.installNudgeMsgAndroid;
    }
    if (installIosTitle) installIosTitle.textContent = dict.installIosTitle;
    if (installIosStep1) installIosStep1.textContent = dict.installIosStep1;
    if (installIosStep2) installIosStep2.textContent = dict.installIosStep2;
  }

  function showToast(message) {
    if (!installFeedbackToast) return;
    installFeedbackToast.textContent = message;
    installFeedbackToast.classList.remove("hidden");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      installFeedbackToast.classList.add("hidden");
    }, 3600);
  }

  function maybeShowInstallNudge() {
    if (!installNudge) return;
    if (!shouldShowInstallNudge()) {
      hideInstallNudge();
      return;
    }
    syncInstallTexts();
    installNudge.classList.remove("hidden");
    localStorage.setItem(INSTALL_NUDGE_LAST_AT_KEY, String(Date.now()));
  }

  async function triggerInstallFlow() {
    const dict = t();
    if (isStandaloneMode()) return;
    if (deferredInstallPrompt) {
      const promptEvent = deferredInstallPrompt;
      deferredInstallPrompt = null;
      updateInstallButton();
      try {
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (choice.outcome === "accepted") {
          localStorage.setItem(
            INSTALL_NUDGE_COUNT_KEY,
            String(INSTALL_NUDGE_MAX_SHOWS),
          );
          hideInstallNudge();
        } else {
          showToast(dict.installDesktopManualHint);
        }
      } catch {
        showToast(dict.installDesktopManualHint);
      }
      return;
    }
    if (isIosDevice()) {
      openInstallIosOverlay();
      return;
    }
    showToast(dict.installDesktopManualHint);
  }

  function bindEvents() {
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      updateInstallButton();
      maybeShowInstallNudge();
    });

    window.addEventListener("appinstalled", () => {
      deferredInstallPrompt = null;
      localStorage.setItem(INSTALL_NUDGE_COUNT_KEY, String(INSTALL_NUDGE_MAX_SHOWS));
      hideInstallNudge();
      updateInstallButton();
    });

    btnInstallApp?.addEventListener("click", () => {
      void triggerInstallFlow();
    });

    btnInstallNudgeAction?.addEventListener("click", () => {
      dismissInstallNudge();
      void triggerInstallFlow();
    });

    btnInstallNudgeClose?.addEventListener("click", () => {
      dismissInstallNudge();
    });

    btnInstallIosClose?.addEventListener("click", () => {
      closeInstallIosOverlay();
    });

    installIosOverlay?.addEventListener("click", (e) => {
      if (e.target === installIosOverlay) closeInstallIosOverlay();
    });
  }

  return {
    bindEvents,
    updateInstallButton,
    maybeShowInstallNudge,
    hideInstallNudge,
    syncInstallTexts,
    closeInstallIosOverlay,
  };
}
