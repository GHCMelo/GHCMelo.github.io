(() => {
  "use strict";

  const STORE = { collected: "gta6map.collected", visible: "gta6map.visible", hideCollected: "gta6map.hideCollected", view: "gta6map.view" };
  const BOUNDS = [[-1.40625, 0], [0, 1.4061088354351563]];
  const $ = (id) => document.getElementById(id);
  const fmt = (n) => n.toLocaleString("pt-BR");
  const itens = (n) => `${fmt(n)} ${n === 1 ? "item marcado" : "itens marcados"}`;
  const norm = (s) => (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  // ---------- Armazenamento ----------
  let storageOk = true;
  try { localStorage.setItem("gta6map.test", "1"); localStorage.removeItem("gta6map.test"); } catch { storageOk = false; }
  const load = (k, fallback) => { try { const v = localStorage.getItem(k); return v == null ? fallback : JSON.parse(v); } catch { return fallback; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* aviso já exibido */ } };

  // Guarda todas as chaves, inclusive as que este mapa não mostra, para o backup voltar inteiro.
  let collected = new Set(load(STORE.collected, []));
  let hideCollected = !!load(STORE.hideCollected, false);
  let visible = null; // Set de chaves de categoria
  let data = null, catByKey = new Map(), markerCat = new Map(), map = null, popup = null, mapReady = false;

  // ---------- Avisos ----------
  function banner(text, retry) {
    $("banner-text").textContent = text;
    $("banner-action").hidden = !retry;
    $("banner-action").onclick = retry || null;
    $("banner").hidden = false;
  }
  let toastTimer;
  function toast(text) {
    const t = $("toast"); t.textContent = text; t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => (t.hidden = true), 4000);
  }

  // ---------- Dados ----------
  async function loadData() {
    $("banner").hidden = true;
    $("list").innerHTML = '<p class="list-note">Carregando dados…</p>';
    try {
      const r = await fetch("data/map.json");
      if (!r.ok) throw new Error(r.status);
      data = await r.json();
    } catch (e) {
      $("list").innerHTML = "";
      banner("Não foi possível carregar os dados do mapa.", loadData);
      $("map-notice").hidden = true;
      return;
    }
    for (const c of data.categories) {
      catByKey.set(c.k, c);
      for (const m of c.m) markerCat.set(m[0], c);
    }
    const saved = load(STORE.visible, null);
    visible = new Set(saved ? saved.filter((k) => catByKey.has(k)) : data.categories.filter((c) => c.c).map((c) => c.k));
    if (!storageOk) banner("O navegador não está salvando o progresso. Desative o bloqueio de dados do site ou saia do modo anônimo.");
    renderList();
    renderProgress();
    if (mapReady) addMarkers();
  }

  // ---------- Painel ----------
  function catCount(c) {
    if (!c.c) return { text: fmt(c.m.length), done: false };
    const got = c.m.reduce((n, m) => n + (collected.has(m[0]) ? 1 : 0), 0);
    return { text: `${fmt(got)}/${fmt(c.m.length)}`, done: got === c.m.length, got, total: c.m.length };
  }

  function renderList() {
    const q = norm($("search").value.trim());
    const list = $("list");
    list.innerHTML = "";
    const vehicleWrap = document.createElement("details");
    vehicleWrap.className = "group";
    vehicleWrap.innerHTML = '<summary><span class="group-name">Veículos</span><span class="count"></span></summary>';
    let vehicleTotal = 0, shown = 0;

    for (const g of data.groups) {
      const cats = data.categories.filter((c) => c.g === g.k && (!q || norm(c.n).includes(q)));
      if (!cats.length) continue;
      shown += cats.length;
      const el = document.createElement("details");
      el.className = "group";
      el.open = !!q || (!g.vehicle && cats.some((c) => c.c));
      const coll = cats.filter((c) => c.c);
      let countText = fmt(cats.length);
      let done = false;
      if (coll.length) {
        const got = coll.reduce((n, c) => n + catCount(c).got, 0);
        const total = coll.reduce((n, c) => n + c.m.length, 0);
        countText = `${fmt(got)}/${fmt(total)}`; done = got === total;
      }
      el.innerHTML = `<summary><span class="group-name">${esc(g.n)}</span><span class="count${done ? " done" : ""}">${countText}</span></summary>`;
      const box = document.createElement("div");
      box.className = "cats";
      for (const c of cats) {
        const cnt = catCount(c);
        const b = document.createElement("button");
        b.type = "button"; b.className = "cat"; b.dataset.key = c.k; b.title = c.n;
        b.setAttribute("aria-pressed", visible.has(c.k));
        b.innerHTML = `<img src="images/icons/${esc(c.i)}.png" alt="" loading="lazy"><span class="cat-name">${esc(c.n)}</span><span class="count${cnt.done ? " done" : ""}">${cnt.text}</span>`;
        box.appendChild(b);
      }
      el.appendChild(box);
      if (g.vehicle && g.k !== "vehicles") { vehicleWrap.appendChild(el); vehicleTotal += cats.length; }
      else list.appendChild(el);
    }
    if (vehicleTotal) {
      vehicleWrap.querySelector(".count").textContent = fmt(vehicleTotal);
      vehicleWrap.open = !!q;
      list.appendChild(vehicleWrap);
    }
    if (!shown) {
      list.innerHTML = '<p class="list-note">Nenhuma categoria com esse nome. <button class="link-btn" type="button" id="clear-search">Limpar busca</button></p>';
      $("clear-search").onclick = () => { $("search").value = ""; renderList(); $("search").focus(); };
    }
  }

  function renderProgress() {
    let got = 0, total = 0;
    for (const c of data.categories) if (c.c) { total += c.m.length; for (const m of c.m) if (collected.has(m[0])) got++; }
    $("progress-count").textContent = `${fmt(got)} / ${fmt(total)}`;
    $("progress-fill").style.width = total ? `${(got / total) * 100}%` : "0";
  }

  $("list").addEventListener("click", (e) => {
    const b = e.target.closest(".cat");
    if (!b) return;
    const k = b.dataset.key;
    visible.has(k) ? visible.delete(k) : visible.add(k);
    b.setAttribute("aria-pressed", visible.has(k));
    save(STORE.visible, [...visible]);
    applyFilter();
  });
  $("search").addEventListener("input", () => data && renderList());
  $("hide-collected").checked = hideCollected;
  $("hide-collected").addEventListener("change", (e) => { hideCollected = e.target.checked; save(STORE.hideCollected, hideCollected); applyFilter(); });
  $("show-collectibles").onclick = () => { visible = new Set(data.categories.filter((c) => c.c).map((c) => c.k)); save(STORE.visible, [...visible]); renderList(); applyFilter(); };
  $("hide-all").onclick = () => { visible = new Set(); save(STORE.visible, []); renderList(); applyFilter(); };
  $("open-panel").onclick = () => document.body.classList.add("panel-open");
  $("close-panel").onclick = () => document.body.classList.remove("panel-open");

  // ---------- Mapa ----------
  const protocol = new pmtiles.Protocol();
  maplibregl.addProtocol("pmtiles", protocol.tile);
  const tilesUrl = new URL("tiles/day.pmtiles", document.baseURI).href;
  const view = load(STORE.view, null);

  map = new maplibregl.Map({
    container: "map",
    style: {
      version: 8,
      sources: {
        base: { type: "raster", url: `pmtiles://${tilesUrl}`, tileSize: 256, minzoom: 8, maxzoom: 15, bounds: BOUNDS.flat(), attribution: "Imagens do mapa: Rockstar Games" },
      },
      layers: [
        { id: "bg", type: "background", paint: { "background-color": getComputedStyle(document.documentElement).getPropertyValue("--map-water").trim() || "black" } },
        { id: "base", type: "raster", source: "base" },
      ],
    },
    center: view?.center || [-0.66138746088336, 0.41644054243316],
    zoom: view?.zoom ?? 11,
    minZoom: 8, maxZoom: 17,
    maxBounds: [[-1.9, -0.4], [0.5, 1.8]],
    renderWorldCopies: false, dragRotate: false, attributionControl: false, pitchWithRotate: false,
  });
  map.touchZoomRotate.disableRotation();
  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
  map.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-right");
  map.on("moveend", () => save(STORE.view, { center: map.getCenter().toArray(), zoom: map.getZoom() }));
  map.on("error", (e) => { if (e.sourceId === "base") notice("A imagem do mapa não carregou. Os marcadores continuam funcionando."); });

  const notice = (t) => { $("map-notice").textContent = t; $("map-notice").hidden = !t; };
  notice("Carregando marcadores…");
  map.on("load", () => { mapReady = true; if (data) addMarkers(); });

  async function addMarkers() {
    const icons = [...new Set(data.categories.map((c) => c.i))];
    await Promise.all(icons.map(async (name) => {
      if (map.hasImage(name)) return;
      try { const img = await map.loadImage(`images/icons/${name}.png`); map.addImage(name, img.data); } catch { /* ícone ausente: marcador sem ícone */ }
    }));
    const features = [];
    for (const c of data.categories) for (const m of c.m) {
      features.push({ type: "Feature", geometry: { type: "Point", coordinates: [m[1], m[2]] }, properties: { key: m[0], cat: c.k, icon: c.i, col: c.c } });
    }
    map.addSource("markers", { type: "geojson", data: { type: "FeatureCollection", features }, promoteId: "key" });
    map.addLayer({
      id: "markers", type: "symbol", source: "markers",
      layout: {
        "icon-image": ["get", "icon"],
        "icon-size": ["interpolate", ["linear"], ["zoom"], 9, 0.18, 13, 0.26, 16, 0.34],
        "icon-allow-overlap": true, "icon-ignore-placement": true,
      },
      paint: { "icon-opacity": ["case", ["boolean", ["feature-state", "collected"], false], 0.35, 1] },
    });
    for (const k of collected) if (markerCat.has(k)) map.setFeatureState({ source: "markers", id: k }, { collected: true });
    applyFilter();
    if ($("map-notice").textContent.startsWith("Carregando")) notice("");
    map.on("click", "markers", (e) => openPopup(e.features[0].properties.key, e.lngLat));
    map.on("mouseenter", "markers", () => (map.getCanvas().style.cursor = "pointer"));
    map.on("mouseleave", "markers", () => (map.getCanvas().style.cursor = ""));
  }

  function applyFilter() {
    if (!map.getLayer("markers")) return;
    const f = ["all", ["in", ["get", "cat"], ["literal", [...visible]]]];
    if (hideCollected) f.push(["!", ["in", ["get", "key"], ["literal", [...collected].filter((k) => markerCat.has(k))]]]);
    map.setFilter("markers", f);
  }

  // ---------- Popup ----------
  function openPopup(key, lngLat) {
    const c = markerCat.get(key);
    const m = c.m.find((x) => x[0] === key);
    const title = m[3] || c.mn || c.n;
    const desc = m[4] || (!m[3] && !c.mn ? c.d : null);
    const extra = m[5] || {};
    const el = document.createElement("div");
    el.className = "pop";
    el.innerHTML =
      `<div class="pop-cat"><img src="images/icons/${esc(c.i)}.png" alt="">${esc(c.n)}</div>` +
      `<h3>${esc(title)}</h3>` +
      (desc ? `<p>${esc(desc)}</p>` : "") +
      (extra.code ? `<p>Código da porta: <span class="code">${esc(extra.code)}</span></p>` : "") +
      (c.c ? `<button class="btn" type="button"></button>` : "");
    const btn = el.querySelector("button");
    const paint = () => {
      const has = collected.has(key);
      btn.className = `btn ${has ? "btn-collected" : "btn-primary"}`;
      btn.textContent = has ? "Coletado ✓" : "Marcar como coletado";
      btn.setAttribute("aria-pressed", has);
    };
    if (btn) { paint(); btn.onclick = () => { toggleCollected(key); paint(); }; }
    popup?.remove();
    popup = new maplibregl.Popup({ offset: 14, maxWidth: "300px", focusAfterOpen: false }).setLngLat(lngLat).setDOMContent(el).addTo(map);
  }

  function toggleCollected(key) {
    const has = collected.has(key);
    has ? collected.delete(key) : collected.add(key);
    save(STORE.collected, [...collected]);
    map.setFeatureState({ source: "markers", id: key }, { collected: !has });
    if (hideCollected) { applyFilter(); if (!has) popup?.remove(); }
    refreshCounts();
  }

  function refreshCounts() {
    renderProgress();
    const open = new Set([...document.querySelectorAll("#list details[open] > summary .group-name")].map((s) => s.textContent));
    const scroll = $("list").scrollTop;
    renderList();
    document.querySelectorAll("#list details").forEach((d) => { if (open.has(d.querySelector(":scope > summary .group-name").textContent)) d.open = true; else if (!$("search").value) d.open = false; });
    $("list").scrollTop = scroll;
  }

  // Outra aba pode ter mudado o progresso.
  document.addEventListener("visibilitychange", () => {
    if (document.hidden || !data) return;
    const fresh = new Set(load(STORE.collected, []));
    if (fresh.size === collected.size && [...fresh].every((k) => collected.has(k))) return;
    resetCollected(fresh);
  });

  function resetCollected(next) {
    if (map.getSource("markers")) {
      for (const k of collected) if (markerCat.has(k)) map.setFeatureState({ source: "markers", id: k }, { collected: false });
      for (const k of next) if (markerCat.has(k)) map.setFeatureState({ source: "markers", id: k }, { collected: true });
    }
    collected = next;
    popup?.remove();
    applyFilter();
    refreshCounts();
  }

  // ---------- Backup (mesmo formato do GTA VI Map) ----------
  $("export").onclick = () => {
    const backup = { version: 1, exportedAt: new Date().toISOString(), storage: { collected: [...collected] } };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `gta-vi-map-backup-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  let pending = null;
  $("import").onclick = () => { $("import-file").value = ""; $("import-file").click(); };
  $("import-file").addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    pending = null;
    $("import-error").hidden = true;
    $("import-confirm").hidden = false;
    try {
      const json = JSON.parse(await file.text());
      const s = json && json.version === 1 && json.storage && typeof json.storage === "object" && !Array.isArray(json.storage) ? json.storage : null;
      if (!s) throw new Error("formato");
      const keys = [...(Array.isArray(s.collected) ? s.collected : []), ...(Array.isArray(s.session_collected) ? s.session_collected : [])].filter((k) => typeof k === "string");
      pending = new Set(keys);
      const here = keys.filter((k) => markerCat.get(k)?.c).length;
      $("import-summary").textContent = `O backup tem ${itens(pending.size)}, ${fmt(here)} deles coletáveis deste mapa. Isso substitui o progresso atual (${itens(collected.size)}).`;
    } catch {
      $("import-summary").textContent = "";
      $("import-error").textContent = "Esse arquivo não é um backup válido. Exporte de novo em Settings no GTA VI Map ou neste mapa.";
      $("import-error").hidden = false;
      $("import-confirm").hidden = true;
    }
    $("import-dialog").showModal();
  });
  $("import-dialog").addEventListener("close", () => {
    if ($("import-dialog").returnValue !== "confirm" || !pending) return;
    save(STORE.collected, [...pending]);
    const here = [...pending].filter((k) => markerCat.get(k)?.c).length;
    resetCollected(pending);
    pending = null;
    toast(`Backup importado: ${fmt(here)} coletáveis marcados.`);
  });

  loadData();
})();
