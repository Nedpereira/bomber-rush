export function createI18nRuntime({
  i18nMap,
  storageKey,
  menuRankingEmpty,
  languageSelect,
  onAfterApply,
}) {
  let currentLang =
    storageKey in localStorage ? localStorage.getItem(storageKey) : "pt-BR";
  if (!currentLang || !i18nMap[currentLang]) currentLang = "pt-BR";

  function t() {
    return i18nMap[currentLang] ?? i18nMap["pt-BR"];
  }

  function applyLanguage(lang) {
    if (!i18nMap[lang]) return;
    currentLang = lang;
    localStorage.setItem(storageKey, currentLang);
    const dict = t();
    document.documentElement.lang = dict.htmlLang;
    for (const [id, text] of Object.entries(dict.text)) {
      const el = document.getElementById(id);
      if (!el) continue;
      if (text.includes("<")) el.innerHTML = text;
      else el.textContent = text;
    }
    for (const [id, text] of Object.entries(dict.placeholders)) {
      const el = document.getElementById(id);
      if (el) el.setAttribute("placeholder", text);
    }
    for (const [id, text] of Object.entries(dict.titles)) {
      const el = document.getElementById(id);
      if (el) el.setAttribute("title", text);
    }
    for (const [id, text] of Object.entries(dict.aria)) {
      const el = document.getElementById(id);
      if (el) el.setAttribute("aria-label", text);
    }
    if (menuRankingEmpty) menuRankingEmpty.textContent = dict.rankingEmpty;
    if (languageSelect) languageSelect.value = currentLang;
    onAfterApply?.();
  }

  return {
    t,
    applyLanguage,
    getCurrentLang: () => currentLang,
  };
}
