// Textos da interface em português e inglês.
window.I18N = (() => {
  "use strict";
  const KEY = "gta6map.lang";
  const STR = {
    pt: {
      title: "Mapa GTA VI",
      description: "Mapa interativo de fã do GTA VI para marcar coletáveis.",
      language: "Idioma",
      categories: "Categorias",
      closeCategories: "Fechar categorias",
      collectibles: "coletáveis",
      retry: "Tentar de novo",
      search: "Buscar categoria ou item",
      items: "Itens",
      moreItems: "E mais {n}. Escreva mais para afinar a busca.",
      hideCollected: "Esconder coletados",
      showCollectibles: "Mostrar só coletáveis",
      hideAll: "Esconder tudo",
      loadingData: "Carregando dados…",
      exportBackup: "Exportar backup",
      importBackup: "Importar backup",
      credit: "Imagens do mapa e ícones: Rockstar Games. Projeto de fã, sem vínculo com a Rockstar.",
      map: "Mapa",
      mapImageFailed: "A imagem do mapa não carregou. Os marcadores continuam funcionando.",
      loadingMarkers: "Carregando marcadores…",
      cancel: "Cancelar",
      replaceProgress: "Substituir progresso",
      dataFailed: "Não foi possível carregar os dados do mapa.",
      storageOff: "O navegador não está salvando o progresso. Desative o bloqueio de dados do site ou saia do modo anônimo.",
      vehicles: "Veículos",
      noResults: "Nenhuma categoria ou item com esse nome.",
      clearSearch: "Limpar busca",
      mapAttribution: "Imagens do mapa: Rockstar Games",
      doorCode: "Código da porta:",
      collected: "Coletado ✓",
      markCollected: "Marcar como coletado",
      markedOne: "{n} item marcado",
      markedMany: "{n} itens marcados",
      importSummary: "O backup tem {marked}, {here} deles coletáveis deste mapa. Isso substitui o progresso atual ({current}).",
      invalidBackup: "Esse arquivo não é um backup válido. Exporte o backup de novo e tente outra vez.",
      imported: "Backup importado: {n} coletáveis marcados.",
      shareProgress: "Compartilhar progresso",
      shareTitle: "Compartilhar progresso",
      close: "Fechar",
      cardMaking: "Gerando imagem…",
      cardFailed: "Não foi possível gerar a imagem.",
      share: "Compartilhar",
      downloadImage: "Baixar imagem",
      copyLink: "Copiar link",
      linkCopied: "Link copiado ✓",
      shareText: "Meu progresso no GTA VI. Acompanhe o seu em https://ghcmelo.github.io/",
      cardAlt: "Cartão com o meu progresso no GTA VI",
      cardKicker: "Meu progresso no",
      cardStartTitle: "Começando agora",
      cardStartSub: "{total} coletáveis para encontrar",
      cardCollected: "{got} de {total} coletáveis",
      cardCompleteCats: "{n} categorias completas",
      cardStartedCats: "{n} categorias em andamento",
      cardDoneTitle: "Leonida completa!",
      cardTop: "Mais avançadas",
      cardBiggest: "Maiores coleções",
      cardCta: "Mapa grátis para acompanhar o seu:",
    },
    en: {
      title: "GTA VI Map",
      description: "Fan-made interactive GTA VI map for tracking collectibles.",
      language: "Language",
      categories: "Categories",
      closeCategories: "Close categories",
      collectibles: "collectibles",
      retry: "Try again",
      search: "Search categories or items",
      items: "Items",
      moreItems: "And {n} more. Keep typing to narrow it down.",
      hideCollected: "Hide collected",
      showCollectibles: "Show collectibles only",
      hideAll: "Hide all",
      loadingData: "Loading data…",
      exportBackup: "Export backup",
      importBackup: "Import backup",
      credit: "Map imagery and icons: Rockstar Games. Fan project, not affiliated with Rockstar.",
      map: "Map",
      mapImageFailed: "The map image didn't load. Markers still work.",
      loadingMarkers: "Loading markers…",
      cancel: "Cancel",
      replaceProgress: "Replace progress",
      dataFailed: "Couldn't load the map data.",
      storageOff: "Your browser isn't saving progress. Allow site data or leave private browsing.",
      vehicles: "Vehicles",
      noResults: "No category or item with that name.",
      clearSearch: "Clear search",
      mapAttribution: "Map imagery: Rockstar Games",
      doorCode: "Door code:",
      collected: "Collected ✓",
      markCollected: "Mark as collected",
      markedOne: "{n} marked item",
      markedMany: "{n} marked items",
      importSummary: "The backup has {marked}, {here} of them collectibles on this map. This replaces your current progress ({current}).",
      invalidBackup: "This file isn't a valid backup. Export the backup again and try once more.",
      imported: "Backup imported: {n} collectibles marked.",
      shareProgress: "Share progress",
      shareTitle: "Share progress",
      close: "Close",
      cardMaking: "Creating image…",
      cardFailed: "Couldn't create the image.",
      share: "Share",
      downloadImage: "Download image",
      copyLink: "Copy link",
      linkCopied: "Link copied ✓",
      shareText: "My GTA VI progress. Track yours at https://ghcmelo.github.io/",
      cardAlt: "Card with my GTA VI progress",
      cardKicker: "My progress in",
      cardStartTitle: "Just getting started",
      cardStartSub: "{total} collectibles to find",
      cardCollected: "{got} of {total} collectibles",
      cardCompleteCats: "{n} categories complete",
      cardStartedCats: "{n} categories in progress",
      cardDoneTitle: "Leonida complete!",
      cardTop: "Most progress",
      cardBiggest: "Biggest collections",
      cardCta: "Free map to track yours:",
    },
  };

  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch { /* sem armazenamento */ }
  const browserPt = (navigator.languages || [navigator.language]).some((l) => /^pt\b/i.test(l || ""));
  const lang = STR[saved] ? saved : browserPt ? "pt" : "en";
  const locale = lang === "pt" ? "pt-BR" : "en-US";

  const t = (key, vars = {}) => (STR[lang][key] ?? key).replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");

  function apply() {
    document.documentElement.lang = locale;
    document.title = t("title");
    document.querySelector('meta[name="description"]')?.setAttribute("content", t("description"));
    for (const el of document.querySelectorAll("[data-i18n]")) el.textContent = t(el.dataset.i18n);
    for (const el of document.querySelectorAll("[data-i18n-placeholder]")) el.placeholder = t(el.dataset.i18nPlaceholder);
    for (const el of document.querySelectorAll("[data-i18n-label]")) el.setAttribute("aria-label", t(el.dataset.i18nLabel));
    for (const b of document.querySelectorAll("[data-lang]")) {
      b.setAttribute("aria-pressed", b.dataset.lang === lang);
      b.onclick = () => {
        if (b.dataset.lang === lang) return;
        try { localStorage.setItem(KEY, b.dataset.lang); } catch { /* sem armazenamento */ }
        location.reload();
      };
    }
  }

  return { lang, locale, t, apply };
})();
