// Tenebrae Lux · ruínas e ponte: a pessoa associa cada objeto ao símbolo do jogo dela,
// monta a ordem do poema e lê a sequência da ponte. Nada é resolvido automaticamente.
(() => {
  const $ = (id) => document.getElementById(id);
  const KEY = "gta6map.tenebrae", LANG_KEY = "gta6map.lang";

  const STR = {
    pt: {
      back: "← Mapa", language: "Idioma", title: "Tenebrae Lux · Ruínas e ponte",
      lead: "Anote o símbolo que aparece acima de cada objeto no seu jogo, monte a ordem do poema e siga a sequência na ponte. Tudo fica salvo neste navegador.",
      s1: "Objetos e símbolos", s2: "Ordem do poema", s3: "Sequência da ponte", s4: "Poema e anotações",
      assigned: "{n} de 7 com símbolo", choose: "Escolher símbolo", change: "Trocar símbolo de {name}",
      pickTitle: "Símbolo de {name}", usedBy: "em {name}", draw: "Desenhar", photo: "Anexar print",
      clearSymbol: "Tirar símbolo", close: "Fechar", drawTitle: "Desenhe o símbolo", drawArea: "Área de desenho",
      erase: "Apagar", cancel: "Cancelar", save: "Usar desenho",
      glyphNote: "Os símbolos foram redesenhados a partir de prints do jogo e são aproximados. Se algum não bater com o seu, desenhe ou anexe um print.",
      clearOrder: "Limpar ordem", orderHint: "Toque nos objetos na ordem em que o poema fala deles, uma linha por vez.",
      add: "Adicionar {name} à ordem", seqEmpty: "A sequência aparece aqui depois que você montar a ordem do poema.",
      noSymbol: "sem símbolo", up: "Subir", down: "Descer", remove: "Tirar da ordem", row: "Fileira {n}",
      notesPh: "Copie aqui as linhas do poema ou o que quiser lembrar.",
      ruleNote: "Dica dos guias: palavras como \"dormir\" e \"descansar\" podem mudar a ordem, e três erros na ponte embaralham tudo de novo.",
      reset: "Nova tentativa (limpar tudo)", resetConfirm: "Limpar símbolos, ordem e anotações para uma nova tentativa?",
      resetDone: "Tudo limpo para a nova tentativa", photoFail: "Não deu para abrir essa imagem",
      storageOff: "Este navegador não está salvando dados: as anotações somem ao fechar a página.",
      credit: "Projeto de fã, sem vínculo com a Rockstar Games.",
      objects: {
        moon: ["Escultura da lua", "lua, lunar, noite"], sundial: ["Relógio de sol", "sol, nascer do sol, luz"],
        tree: ["Árvore", "floresta, árvore, mata"], brazier: ["Braseiro", "chamas, fogo, calor"],
        trophy: ["Troféu", "riquezas, ouro, tesouro"], pot: ["Vaso com terra", "terra, solo, chão"],
        fountain: ["Fonte", "água, pântano, alagados"],
      },
      glyphs: { steps: "degraus", bird: "asas", moonstar: "lua e ponta", fork: "forquilha", mountain: "montanha", hood: "capuz", wheel: "roda", moonblock: "bloco com lua", vcircle: "círculo com V" },
    },
    en: {
      back: "← Map", language: "Language", title: "Tenebrae Lux · Ruins and bridge",
      lead: "Note the symbol above each object in your game, build the poem's order and follow the sequence on the bridge. Everything is saved in this browser.",
      s1: "Objects and symbols", s2: "Poem order", s3: "Bridge sequence", s4: "Poem and notes",
      assigned: "{n} of 7 with a symbol", choose: "Choose symbol", change: "Change symbol for {name}",
      pickTitle: "Symbol for {name}", usedBy: "on {name}", draw: "Draw", photo: "Attach screenshot",
      clearSymbol: "Remove symbol", close: "Close", drawTitle: "Draw the symbol", drawArea: "Drawing area",
      erase: "Erase", cancel: "Cancel", save: "Use drawing",
      glyphNote: "The symbols were redrawn from in-game screenshots and are approximate. If one doesn't match yours, draw it or attach a screenshot.",
      clearOrder: "Clear order", orderHint: "Tap the objects in the order the poem mentions them, one line at a time.",
      add: "Add {name} to the order", seqEmpty: "The sequence shows up here once you build the poem's order.",
      noSymbol: "no symbol", up: "Move up", down: "Move down", remove: "Remove from order", row: "Row {n}",
      notesPh: "Paste the poem's lines here, or anything you want to remember.",
      ruleNote: "Tip from the guides: words like \"sleep\" and \"rest\" can change the order, and three mistakes on the bridge shuffle everything again.",
      reset: "New attempt (clear all)", resetConfirm: "Clear symbols, order and notes for a new attempt?",
      resetDone: "All cleared for the new attempt", photoFail: "Couldn't open that image",
      storageOff: "This browser isn't saving data: your notes disappear when you close the page.",
      credit: "Fan project, not affiliated with Rockstar Games.",
      objects: {
        moon: ["Moon sculpture", "moon, lunar, night"], sundial: ["Sundial", "sun, sunrise, light"],
        tree: ["Tree", "forest, tree, woods"], brazier: ["Brazier", "flames, fire, heat"],
        trophy: ["Trophy", "riches, gold, treasure"], pot: ["Pot of soil", "earth, soil, ground"],
        fountain: ["Fountain", "water, swamp, wetlands"],
      },
      glyphs: { steps: "steps", bird: "wings", moonstar: "moon and point", fork: "fork", mountain: "mountain", hood: "hood", wheel: "wheel", moonblock: "moon block", vcircle: "V circle" },
    },
  };

  const OBJECTS = ["moon", "sundial", "tree", "brazier", "trophy", "pot", "fountain"];
  // Símbolos das ruínas e da ponte, redesenhados à mão a partir de prints (aproximados).
  // Cor clara = parte acesa; "var(--glyph-cut)" = recorte escuro dentro do símbolo.
  const CUT = 'fill="none" stroke="var(--glyph-cut)" stroke-width="1.4" stroke-linejoin="round"';
  const GLYPH_SVG = {
    steps: '<path d="M3 21h18v-7h-5.5l4-8H14v3.5h-3.5V14H3z"/>',
    bird: '<path d="M2.5 4 12 9.5 21.5 4 20 7.5Q16.5 11.5 12 11.5T4 7.5z"/><path d="M5 12.5h14a1.6 1.6 0 0 1 0 3.2H5a1.6 1.6 0 0 1 0-3.2z"/><path d="M8 16.8h8V21H8z"/>',
    // girado 90° no sentido horário: a ponta fica embaixo do círculo, como no jogo
    moonstar: `<g transform="rotate(90 12 12)"><circle cx="10" cy="12" r="8"/><path d="M15.5 12 22 6l-2.5 6 2.5 6z"/><path d="M8 5.5a7 7 0 0 1 0 13" ${CUT}/></g>`,
    fork: '<path d="M3 3.5h6l3 5 3-5h6l-6 9V21H9v-8.5z"/>',
    mountain: `<ellipse cx="12.5" cy="11" rx="9" ry="7"/><path d="M3 18.5l3.2-3.5 1.6 2.6z"/><path d="M9.5 17.5 14 9.5l4.5 8z" ${CUT}/>`,
    hood: `<path d="M12 2.5C16.7 2.5 19.5 6 19.5 11Q21.5 17 21 21.5Q15.5 20 12 13.5Q8.5 20 3 21.5Q2.5 17 4.5 11C4.5 6 7.3 2.5 12 2.5Z"/><ellipse cx="12" cy="8.8" rx="3" ry="2.1" fill="var(--glyph-cut)"/>`,
    wheel: `<circle cx="12" cy="12" r="9.5"/><path d="M12 2.5v5M12 16.5v5M3.8 7.2l4.3 2.5M15.9 14.3l4.3 2.5M3.8 16.8l4.3-2.5M15.9 9.7l4.3-2.5" ${CUT}/><circle cx="12" cy="12" r="4" ${CUT}/><circle cx="12" cy="12" r="2" ${CUT}/>`,
    // girado 90° no sentido anti-horário: a lua recortada fica em cima do bloco, como no jogo
    moonblock: `<g transform="rotate(-90 12 12)"><path d="M3.5 3.5h5v4l4-4h8v17h-8l-4-4v4h-5z"/><path d="M17.5 7a5.5 5.5 0 0 0 0 10 4 4 0 0 1 0-10z" fill="var(--glyph-cut)"/></g>`,
    vcircle: `<circle cx="12" cy="13" r="8.5"/><path d="M7.5 4.5 12 14l4.5-9.5" ${CUT}/>`,
  };
  const GLYPHS = Object.keys(GLYPH_SVG);
  const glyphSvg = (g, cls = "") => `<svg class="tl-glyph ${cls}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${GLYPH_SVG[g] || ""}</svg>`;
  // Ícones de traço próprios (24×24), nada copiado do jogo
  const ICON = {
    moon: '<path d="M15 3a9 9 0 1 0 6 14A7.5 7.5 0 0 1 15 3z"/><path d="M8 21h8"/>',
    sundial: '<circle cx="12" cy="13" r="8"/><path d="M12 13V5l5 8z"/><path d="M12 21v1"/>',
    tree: '<path d="M12 3l6 8h-3.5l4 5h-13l4-5H6z"/><path d="M12 16v6"/>',
    brazier: '<path d="M12 3c2.5 3 3.5 4.5 3.5 6.5a3.5 3.5 0 0 1-7 0C8.5 7.5 9.5 6 12 3z"/><path d="M4 14h16l-2.5 4h-11z"/><path d="M12 18v3M8 21h8"/>',
    trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4"/><path d="M12 13v4M9 21h6M10 17h4v4h-4z"/>',
    pot: '<path d="M5 10h14l-2 11H7z"/><path d="M8 10c0-2.5 2-4 4-4s4 1.5 4 4"/><path d="M12 6V3"/>',
    fountain: '<path d="M3 21h18M5 21v-4h14v4"/><path d="M12 17V8"/><path d="M12 8c-3 0-5 2-5 5M12 8c3 0 5 2 5 5"/><path d="M12 8V4"/>',
  };
  const svg = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  let lang = "pt";
  try { lang = STR[localStorage.getItem(LANG_KEY)] ? localStorage.getItem(LANG_KEY) : (navigator.language || "").toLowerCase().startsWith("pt") ? "pt" : "en"; } catch { /* sem armazenamento */ }
  const t = (k, vars = {}) => (STR[lang][k] ?? k).replace(/\{(\w+)\}/g, (_, v) => vars[v] ?? "");
  const objName = (k) => STR[lang].objects[k][0];

  // Estado: símbolo por objeto ({g: "日"} ou {img: dataURL}), ordem (lista de objetos) e anotações
  let storageOk = true;
  const blank = () => ({ symbols: {}, order: [], notes: "" });
  let state = blank();
  try { state = { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { storageOk = false; }
  for (const k of Object.keys(state.symbols)) if (state.symbols[k]?.g && !(state.symbols[k].g in { steps: 1, bird: 1, moonstar: 1, fork: 1, mountain: 1, hood: 1, wheel: 1, moonblock: 1, vcircle: 1 })) delete state.symbols[k];
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { if (storageOk) { storageOk = false; toast(t("storageOff")); } } };

  function toast(text) {
    const el = $("toast"); el.textContent = text; el.hidden = false;
    clearTimeout(toast.timer); toast.timer = setTimeout(() => { el.hidden = true; }, 2600);
  }

  const symbolHTML = (s, cls = "") => !s ? "" : s.g ? glyphSvg(s.g, cls) : `<img class="tl-symimg ${cls}" src="${esc(s.img)}" alt="">`;

  // ---------- 1 · Objetos ----------
  function renderObjects() {
    const box = $("objects");
    box.innerHTML = OBJECTS.map((k) => {
      const s = state.symbols[k];
      return `<div class="tl-obj">
        <div class="tl-obj-head"><span class="tl-ico">${svg(k)}</span><div><h3>${esc(objName(k))}</h3><p>${esc(STR[lang].objects[k][1])}</p></div></div>
        <button class="tl-slot${s ? " filled" : ""}" type="button" data-obj="${k}" aria-label="${esc(s ? t("change", { name: objName(k) }) : t("choose") + ": " + objName(k))}">
          ${s ? symbolHTML(s) : `<span class="tl-slot-empty">+ ${esc(t("choose"))}</span>`}
        </button>
      </div>`;
    }).join("");
    $("assigned").textContent = t("assigned", { n: OBJECTS.filter((k) => state.symbols[k]).length });
  }

  // ---------- 2 · Ordem ----------
  function renderChips() {
    $("chips").innerHTML = OBJECTS.map((k) => {
      const n = state.order.filter((x) => x === k).length;
      return `<button class="tl-chip" type="button" data-add="${k}" aria-label="${esc(t("add", { name: objName(k) }))}">
        <span class="tl-ico">${svg(k)}</span><span>${esc(objName(k))}</span>${n ? `<span class="tl-chip-n">${n}</span>` : ""}
      </button>`;
    }).join("");
  }

  // ---------- 3 · Sequência ----------
  function renderSeq() {
    const list = $("seq");
    list.innerHTML = state.order.map((k, i) => {
      const s = state.symbols[k];
      return `<li class="tl-row">
        <span class="tl-row-n" aria-label="${esc(t("row", { n: i + 1 }))}">${i + 1}</span>
        <span class="tl-row-sym">${s ? symbolHTML(s, "big") : '<span class="tl-unknown">?</span>'}</span>
        <span class="tl-row-name"><span class="tl-ico">${svg(k)}</span>${esc(objName(k))}${s ? "" : `<small>${esc(t("noSymbol"))}</small>`}</span>
        <span class="tl-row-act">
          <button class="icon-btn" type="button" data-up="${i}" aria-label="${esc(t("up"))}" title="${esc(t("up"))}" ${i === 0 ? "disabled" : ""}>↑</button>
          <button class="icon-btn" type="button" data-down="${i}" aria-label="${esc(t("down"))}" title="${esc(t("down"))}" ${i === state.order.length - 1 ? "disabled" : ""}>↓</button>
          <button class="icon-btn" type="button" data-del="${i}" aria-label="${esc(t("remove"))}" title="${esc(t("remove"))}">✕</button>
        </span>
      </li>`;
    }).join("");
    $("seq-empty").hidden = state.order.length > 0;
    $("order-clear").hidden = !state.order.length;
  }

  function renderAll() { renderObjects(); renderChips(); renderSeq(); }

  // ---------- Escolher símbolo ----------
  let editing = null;
  function openPick(k) {
    editing = k;
    $("pick-title").textContent = t("pickTitle", { name: objName(k) });
    $("palette").innerHTML = GLYPHS.map((g) => {
      const owner = OBJECTS.find((o) => o !== k && state.symbols[o]?.g === g);
      const mine = state.symbols[k]?.g === g;
      return `<button class="tl-pal${mine ? " on" : ""}${owner ? " used" : ""}" type="button" data-g="${g}" aria-pressed="${mine}">
        ${glyphSvg(g)}<small>${esc(owner ? t("usedBy", { name: objName(owner) }) : STR[lang].glyphs[g])}</small>
      </button>`;
    }).join("");
    $("pick-clear").hidden = !state.symbols[k];
    $("pick").showModal();
  }
  function setSymbol(k, s) {
    // Um símbolo de caractere fica em um objeto só: se já estava em outro, troca de lugar
    if (s?.g) for (const o of OBJECTS) if (o !== k && state.symbols[o]?.g === s.g) delete state.symbols[o];
    if (s) state.symbols[k] = s; else delete state.symbols[k];
    save(); renderAll();
  }

  $("objects").addEventListener("click", (e) => { const b = e.target.closest("[data-obj]"); if (b) openPick(b.dataset.obj); });
  $("palette").addEventListener("click", (e) => {
    const b = e.target.closest("[data-g]"); if (!b) return;
    setSymbol(editing, { g: b.dataset.g }); $("pick").close();
  });
  $("pick-clear").onclick = () => { setSymbol(editing, null); $("pick").close(); };
  $("pick-close").onclick = () => $("pick").close();

  // Print: reduz para no máximo 320 px e guarda no navegador
  $("photo-open").onclick = () => $("photo-file").click();
  $("photo-file").onchange = (e) => {
    const file = e.target.files[0]; e.target.value = "";
    if (!file) return;
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 320 / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      setSymbol(editing, { img: c.toDataURL("image/jpeg", 0.8) }); $("pick").close();
    };
    img.onerror = () => toast(t("photoFail"));
    img.src = URL.createObjectURL(file);
  };

  // Desenho à mão
  const canvas = $("canvas"), ctx = canvas.getContext("2d");
  let drawing = false, drew = false;
  const clearCanvas = () => { ctx.fillStyle = "#202428"; ctx.fillRect(0, 0, canvas.width, canvas.height); drew = false; };
  const pos = (e) => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) * canvas.width / r.width, (e.clientY - r.top) * canvas.height / r.height]; };
  canvas.addEventListener("pointerdown", (e) => {
    drawing = true; canvas.setPointerCapture(e.pointerId);
    ctx.strokeStyle = "#e7e9ea"; ctx.lineWidth = 14; ctx.lineCap = ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(...pos(e)); ctx.lineTo(...pos(e)); ctx.stroke(); drew = true;
  });
  canvas.addEventListener("pointermove", (e) => { if (!drawing) return; ctx.lineTo(...pos(e)); ctx.stroke(); });
  canvas.addEventListener("pointerup", () => { drawing = false; });
  canvas.addEventListener("pointercancel", () => { drawing = false; });
  $("draw-open").onclick = () => { $("pick").close(); clearCanvas(); $("draw").showModal(); };
  $("draw-clear").onclick = clearCanvas;
  $("draw-cancel").onclick = () => $("draw").close();
  $("draw-save").onclick = () => {
    if (drew) {
      const c = document.createElement("canvas"); c.width = c.height = 160;
      c.getContext("2d").drawImage(canvas, 0, 0, 160, 160);
      setSymbol(editing, { img: c.toDataURL("image/png") });
    }
    $("draw").close();
  };

  // Ordem e sequência
  $("chips").addEventListener("click", (e) => {
    const b = e.target.closest("[data-add]"); if (!b) return;
    state.order.push(b.dataset.add); save(); renderChips(); renderSeq();
  });
  $("seq").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    const o = state.order;
    if (b.dataset.up) { const i = +b.dataset.up; [o[i - 1], o[i]] = [o[i], o[i - 1]]; }
    else if (b.dataset.down) { const i = +b.dataset.down; [o[i + 1], o[i]] = [o[i], o[i + 1]]; }
    else if (b.dataset.del) o.splice(+b.dataset.del, 1);
    save(); renderChips(); renderSeq();
  });
  $("order-clear").onclick = () => { state.order = []; save(); renderChips(); renderSeq(); };

  $("notes").value = state.notes;
  $("notes").addEventListener("input", (e) => { state.notes = e.target.value; save(); });

  $("reset").onclick = () => {
    if (!confirm(t("resetConfirm"))) return;
    state = blank(); save(); $("notes").value = ""; renderAll(); toast(t("resetDone"));
  };

  // Idioma (o mesmo do mapa)
  function applyLang() {
    document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
    for (const el of document.querySelectorAll("[data-t]")) el.textContent = t(el.dataset.t);
    for (const el of document.querySelectorAll("[data-t-label]")) el.setAttribute("aria-label", t(el.dataset.tLabel));
    for (const el of document.querySelectorAll("[data-t-placeholder]")) el.placeholder = t(el.dataset.tPlaceholder);
    for (const b of document.querySelectorAll("[data-lang]")) b.setAttribute("aria-pressed", b.dataset.lang === lang);
    renderAll();
  }
  for (const b of document.querySelectorAll("[data-lang]")) b.onclick = () => {
    lang = b.dataset.lang; try { localStorage.setItem(LANG_KEY, lang); } catch { /* sem armazenamento */ }
    applyLang();
  };
  applyLang();
  if (!storageOk) toast(t("storageOff"));
})();
