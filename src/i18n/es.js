const es = {
  htmlLang: "es",
  rankingTitle: "Top 10 global",
  rankingSubtitleCloud: "Mejores tiempos de todos los jugadores en la nube.",
  rankingSubtitleNoFirebase:
    "Configura Firebase en .env para cargar el top 10 global.",
  rankingEmpty: "Todavía no hay puntajes. Juega y guarda en la nube.",
  rankingItemAria: ({ pos, name, stage, timeStr }) =>
    `${pos}: ${name}, fase ${stage}, ${timeStr}`,
  rankingMeta: ({ stage, timeStr }) => `${stage} · ${timeStr}`,
  boardToastLast: "Puerta abierta. Ve allí para terminar la campaña.",
  boardToastNext: ({ nextStage }) =>
    `Puerta abierta. Ve allí para la fase ${nextStage}.`,
  endScoreDetail: ({ stage1, timeStr }) =>
    `Fase alcanzada: ${stage1}\nTiempo: ${timeStr}`,
  endWinTitle: "Campaña completada",
  endWinMsg: ({ stageCount, timeStr }) =>
    `Completaste las ${stageCount} fases en ${timeStr}.`,
  endLoseTitle: "Fin del juego",
  endLoseMinStage: ({ minStage }) =>
    `Buena suerte la próxima vez. Desde la fase ${minStage}, puedes guardar en el ranking en la nube.`,
  endLoseNoFirebase:
    "Buena suerte la próxima vez. Configura Firebase en .env para guardar en el ranking.",
  endLoseDefault: "Buena suerte en el próximo intento.",
  profanityError: "Este nombre no está permitido.",
  firebaseNotConfigured: "Firebase no configurado (.env).",
  saveErrorDefault: "No se pudo guardar. Inténtalo más tarde.",
  saveErrorUnavailable: "Servicio o red no disponible. Inténtalo de nuevo.",
  saveOk: "Guardado en la nube.",
  installNudgeTitle: "Instala la app",
  installNudgeMsgAndroid: "Acceso rápido desde tu pantalla de inicio.",
  installNudgeMsgIos: "Añade a Inicio para abrirla como app.",
  installDesktopManualHint:
    "Si no aparece el aviso, usa el menú del navegador y elige Instalar app.",
  installIosTitle: "Instalar en iPhone",
  installIosStep1: "1. Toca Compartir en Safari.",
  installIosStep2: "2. Toca Añadir a pantalla de inicio.",
  text: {
    "txt-hud-stage-label": "Fase",
    "txt-hud-time-label": "Tiempo",
    "txt-hud-range-label": "Alcance",
    "txt-hud-bombs-label": "Bombas",
    "txt-hud-bombs-max-tag": "máx",
    "txt-hud-bombs-ground-tag": "suelo",
    "txt-btn-home": "Inicio",
    "txt-btn-restart": "Reiniciar",
    "txt-menu-desc": "Limpia el mapa y entra al portal. 20 fases a todo ritmo.",
    "txt-btn-play-menu": "Jugar",
    "txt-btn-howto-open": "Cómo jugar",
    "txt-btn-ranking-open": "Top 10 global",
    "txt-btn-options-open": "Opciones",
    "txt-btn-install-app": "Instalar app",
    "txt-credits-label": "Desarrollado por",
    "txt-btn-score-decline": "Ahora no",
    "txt-btn-score-accept": "Guardar en ranking",
    "txt-score-name-label": "Nombre en ranking",
    "txt-btn-score-commit": "Guardar",
    "txt-btn-end-home": "Inicio",
    "txt-btn-play-again": "Jugar de nuevo",
    "txt-btn-home-touch": "Inicio",
    "txt-btn-restart-touch": "Reiniciar",
    "howto-title": "Cómo jugar",
    "txt-howto-lead":
      "Usa bombas para romper cajas. Aléjate antes de la explosión. Derrota a los enemigos. Cuando solo quedes tú en el mapa, la puerta se abre. Entra para ir a la siguiente fase.",
    "txt-howto-desktop-title": "En computadora",
    "txt-howto-desktop-move":
      "Mover: flechas o <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd>",
    "txt-howto-desktop-bomb": "Soltar bomba: <kbd>Espacio</kbd>",
    "txt-howto-mobile-title": "En celular o tablet",
    "txt-howto-mobile-move":
      "Mover: toca la cruz debajo del tablero en la dirección deseada.",
    "txt-howto-mobile-bomb": "Bomba: botón redondo al lado.",
    "txt-howto-map-title": "En el mapa",
    "txt-howto-map-you":
      '<span class="leg-swatch leg-you" aria-hidden="true"></span> Tú (cian)',
    "txt-howto-map-enemy":
      '<span class="leg-swatch leg-mob" aria-hidden="true"></span> Enemigo (rosa)',
    "txt-howto-map-door": "Puerta: entra cuando esté abierta",
    "txt-howto-map-bomb": "Bomba en el suelo: no te quedes cerca al explotar",
    "txt-howto-map-range":
      '<span class="leg-swatch leg-pu-r" aria-hidden="true"></span> Morado: más alcance de explosión',
    "txt-howto-map-bombs":
      "Amarillo: permite poner más bombas al mismo tiempo",
    "txt-btn-howto-close": "Cerrar",
    "txt-btn-ranking-close": "Cerrar",
    "options-dialog-title": "Opciones",
    "txt-options-language-label": "Idioma",
    "txt-btn-options-close": "Cerrar",
    "txt-install-nudge-action": "Instalar",
    "txt-install-nudge-close": "Ahora no",
    "txt-install-ios-close": "Cerrar",
  },
  placeholders: { "score-name-input": "Tu nombre" },
  titles: {
    "txt-hud-bombs-label":
      "Máx = bombas al mismo tiempo. Suelo = cuántas hay colocadas.",
  },
  aria: {
    "btn-home": "Inicio",
    "btn-restart": "Reiniciar",
    "btn-home-touch": "Inicio",
    "btn-restart-touch": "Reiniciar",
    "touch-bomb": "Soltar bomba",
    "language-select": "Idioma",
  },
};

export default es;
