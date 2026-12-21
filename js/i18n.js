// Textos da interface em português e inglês.
window.I18N = (() => {
  "use strict";
  const KEY = "gta6map.lang";
  const STR = {
    pt: {
      title: "Mapa GTA VI",
      pageTitle: "Mapa GTA VI: todos os coletáveis de Leonida, grátis | GTA 6",
      description: "Mapa interativo grátis do GTA 6 com 2.469 coletáveis: 482 cartas colecionáveis, flamingos, dobrões, relógios e mais. Marque o que já pegou e salve o progresso.",
      aboutOpen: "Sobre o mapa",
      aboutTitle: "Sobre o mapa",
      aboutIntro: "Mapa interativo grátis do GTA VI com 16.429 marcadores em 579 categorias. Entre eles estão os 2.469 coletáveis de Leonida: as 482 cartas colecionáveis das 18 coleções, 312 meteoritos, 125 flamingos de cocaína, 99 dobrões, 39 relógios de luxo e muito mais.",
      aboutQ1: "Como marco o que já peguei?",
      aboutA1: "Clique num marcador no mapa e depois em “Marcar como coletado”. A barra no topo do painel mostra quanto falta para os 100%.",
      aboutQ2: "Meu progresso fica salvo?",
      aboutA2: "Sim, no próprio navegador, sem cadastro. Para levar para outro aparelho, use “Exportar backup” e depois “Importar backup” no outro.",
      aboutQ3: "Dá para mostrar meu progresso para os amigos?",
      aboutA3: "Sim. “Compartilhar progresso” gera uma imagem com a sua porcentagem e o andamento em Exploração, Cartas, Acrobacias e Waink, pronta para postar.",
      aboutQ4: "Este mapa é oficial?",
      aboutA4: "Não. É um projeto de fã, sem vínculo com a Rockstar Games, que é dona das imagens do mapa e dos ícones.",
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
      soloOnly: "Só",
      soloAll: "Todas",
      soloOnlyLabel: "Mostrar só {name}",
      soloAllLabel: "Voltar a mostrar as categorias de antes",
      filters: "Filtros",
      tenebraeLink: "Puzzle Tenebrae Lux",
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
      twinsOn: "Marcou também as outras {n} cópias deste item.",
      twinsOff: "Desmarcou também as outras {n} cópias deste item.",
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
      cardDoneTitle: "Leonida completa!",
      cardCta: "Mapa grátis para acompanhar o seu:",
    },
    en: {
      title: "GTA VI Map",
      pageTitle: "GTA 6 Map: every Leonida collectible, free | GTA VI",
      description: "Free interactive GTA 6 map with 2,469 collectibles: 482 collectible cards, flamingos, doubloons, watches and more. Mark what you found and keep your progress.",
      aboutOpen: "About this map",
      aboutTitle: "About this map",
      aboutIntro: "A free interactive GTA VI map with 16,429 markers in 579 categories. They include all 2,469 Leonida collectibles: the 482 collectible cards in 18 sets, 312 meteorites, 125 cocaine flamingos, 99 doubloons, 39 luxury watches and much more.",
      aboutQ1: "How do I mark what I found?",
      aboutA1: "Click a marker on the map, then “Mark as collected”. The bar at the top of the panel shows how far you are from 100%.",
      aboutQ2: "Is my progress saved?",
      aboutA2: "Yes, in your browser, with no account. To move it to another device, use “Export backup”, then “Import backup” on the other one.",
      aboutQ3: "Can I show my progress to friends?",
      aboutA3: "Yes. “Share progress” makes an image with your percentage and your progress in Exploration, Cards, Stunts and Waink, ready to post.",
      aboutQ4: "Is this an official map?",
      aboutA4: "No. It's a fan project, not affiliated with Rockstar Games, who own the map imagery and icons.",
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
      soloOnly: "Only",
      soloAll: "All",
      soloOnlyLabel: "Show only {name}",
      soloAllLabel: "Show the previous categories again",
      filters: "Filters",
      tenebraeLink: "Tenebrae Lux puzzle",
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
      twinsOn: "Also marked the other {n} copies of this item.",
      twinsOff: "Also unmarked the other {n} copies of this item.",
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
      cardDoneTitle: "Leonida complete!",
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
    document.title = t("pageTitle");
    document.querySelector('meta[name="description"]')?.setAttribute("content", t("description"));
    for (const el of document.querySelectorAll("[data-i18n]")) el.textContent = t(el.dataset.i18n);
    for (const el of document.querySelectorAll("[data-i18n-placeholder]")) el.placeholder = t(el.dataset.i18nPlaceholder);
    for (const el of document.querySelectorAll("[data-i18n-label]")) el.setAttribute("aria-label", t(el.dataset.i18nLabel));
    for (const el of document.querySelectorAll("[data-i18n-title]")) el.title = t(el.dataset.i18nTitle);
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
