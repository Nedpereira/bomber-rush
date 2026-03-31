const ptBR = {
  htmlLang: "pt-BR",
  rankingTitle: "Top 10 global",
  rankingSubtitleCloud: "Melhores tempos de todos os jogadores na nuvem.",
  rankingSubtitleNoFirebase:
    "Configure o Firebase no .env para carregar o top 10 global.",
  rankingEmpty: "Nenhuma pontuação ainda. Jogue e salve na nuvem.",
  rankingItemAria: ({ pos, name, stage, timeStr }) =>
    `${pos}º: ${name}, fase ${stage}, ${timeStr}`,
  rankingMeta: ({ stage, timeStr }) => `${stage} · ${timeStr}`,
  boardToastLast: "Porta aberta! Vá até lá para terminar a campanha.",
  boardToastNext: ({ nextStage }) =>
    `Porta aberta! Vá até lá para a fase ${nextStage}.`,
  endScoreDetail: ({ stage1, timeStr }) =>
    `Fase alcançada: ${stage1}\nTempo: ${timeStr}`,
  endWinTitle: "Campanha concluída!",
  endWinMsg: ({ stageCount, timeStr }) =>
    `Você completou as ${stageCount} fases em ${timeStr}.`,
  endLoseTitle: "Fim de jogo",
  endLoseMinStage: ({ minStage }) =>
    `Boa sorte na próxima. A partir da fase ${minStage} você pode salvar no ranking na nuvem.`,
  endLoseNoFirebase:
    "Boa sorte na próxima. Configure o Firebase no .env para salvar no ranking.",
  endLoseDefault: "Boa sorte na próxima tentativa.",
  profanityError: "Este nome não é permitido.",
  firebaseNotConfigured: "Firebase não configurado (.env).",
  saveErrorDefault: "Não foi possível salvar. Tente mais tarde.",
  saveErrorUnavailable: "Serviço ou rede indisponível. Tente de novo.",
  saveOk: "Salvo na nuvem.",
  installNudgeTitle: "Instale o app",
  installNudgeMsgAndroid: "Tenha acesso rápido direto da tela inicial.",
  installNudgeMsgIos: "Adicione à Tela de Início para abrir como app.",
  installDesktopManualHint:
    "Se o prompt não abrir, use o menu do navegador e escolha Instalar app.",
  installIosTitle: "Instalar no iPhone",
  installIosStep1: "1. Toque em Compartilhar no Safari.",
  installIosStep2: "2. Toque em Adicionar à Tela de Início.",
  text: {
    "txt-hud-stage-label": "Fase",
    "txt-hud-time-label": "Tempo",
    "txt-hud-range-label": "Alcance",
    "txt-hud-bombs-label": "Bombas",
    "txt-hud-bombs-max-tag": "máx",
    "txt-hud-bombs-ground-tag": "chão",
    "txt-btn-home": "Início",
    "txt-btn-restart": "Reiniciar",
    "txt-menu-desc":
      "Limpe o mapa, entre no portal. 20 fases no embalo de um rush.",
    "txt-btn-play-menu": "Jogar",
    "txt-btn-howto-open": "Como jogar",
    "txt-btn-ranking-open": "Top 10 global",
    "txt-btn-options-open": "Opções",
    "txt-btn-install-app": "Instalar app",
    "txt-credits-label": "Desenvolvido por",
    "txt-btn-score-decline": "Agora não",
    "txt-btn-score-accept": "Salvar no ranking",
    "txt-score-name-label": "Nome no ranking",
    "txt-btn-score-commit": "Salvar",
    "txt-btn-end-home": "Início",
    "txt-btn-play-again": "Jogar de novo",
    "txt-btn-home-touch": "Início",
    "txt-btn-restart-touch": "Reiniciar",
    "howto-title": "Como jogar",
    "txt-howto-lead":
      "Use bombas para quebrar as caixas. Afaste-se na hora da explosão. Derrote os inimigos. Quando só você sobrar no mapa, a porta abre. Entre nela para ir à próxima fase.",
    "txt-howto-desktop-title": "No computador",
    "txt-howto-desktop-move":
      "Mover: setas ou <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd>",
    "txt-howto-desktop-bomb": "Soltar bomba: <kbd>Espaço</kbd>",
    "txt-howto-mobile-title": "No celular ou tablet",
    "txt-howto-mobile-move":
      "Mover: toque na cruz embaixo do tabuleiro, na direção que quiser.",
    "txt-howto-mobile-bomb": "Bomba: botão redondo do lado.",
    "txt-howto-map-title": "No mapa",
    "txt-howto-map-you":
      '<span class="leg-swatch leg-you" aria-hidden="true"></span> Você (verde-água)',
    "txt-howto-map-enemy":
      '<span class="leg-swatch leg-mob" aria-hidden="true"></span> Inimigo (rosa)',
    "txt-howto-map-door": "Porta: entre quando estiver aberta",
    "txt-howto-map-bomb": "Bomba no chão: não fique por perto na explosão",
    "txt-howto-map-range":
      '<span class="leg-swatch leg-pu-r" aria-hidden="true"></span> Roxo: explosão alcança mais longe',
    "txt-howto-map-bombs":
      "Amarelo: dá para colocar mais bombas ao mesmo tempo",
    "txt-btn-howto-close": "Fechar",
    "txt-btn-ranking-close": "Fechar",
    "options-dialog-title": "Opções",
    "txt-options-language-label": "Idioma",
    "txt-btn-options-close": "Fechar",
    "txt-install-nudge-action": "Instalar",
    "txt-install-nudge-close": "Agora não",
    "txt-install-ios-close": "Fechar",
  },
  placeholders: { "score-name-input": "Seu nome" },
  titles: {
    "txt-hud-bombs-label":
      "Máximo = bombas ao mesmo tempo. Chão = quantas estão plantadas.",
  },
  aria: {
    "btn-home": "Início",
    "btn-restart": "Reiniciar",
    "btn-home-touch": "Início",
    "btn-restart-touch": "Reiniciar",
    "touch-bomb": "Largar bomba",
    "language-select": "Idioma",
  },
};

export default ptBR;
