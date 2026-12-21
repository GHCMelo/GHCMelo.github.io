(() => {
  "use strict";

  const STORE = { collected: "gta6map.collected", visible: "gta6map.visible", hideCollected: "gta6map.hideCollected", view: "gta6map.view", soloPrev: "gta6map.soloPrev" };
  const BOUNDS = [[-1.40625, 0], [0, 1.4061088354351563]];
  const $ = (id) => document.getElementById(id);
  const { t, lang, locale } = window.I18N;
  window.I18N.apply();
  const fmt = (n) => n.toLocaleString(locale);
  const itens = (n) => t(n === 1 ? "markedOne" : "markedMany", { n: fmt(n) });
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
  let searchIndex = []; // [chave, nome normalizado, categoria, marcador]
  let query = "", matchKeys = null; // chaves dos marcadores que batem com a busca (null = sem busca)
  const ITEM_LIMIT = 50;
  // Itens que aparecem em vários pontos do mapa com o mesmo nome (a mesma revista, a mesma carta):
  // marcar um marca todos. Categorias com nome genérico por item (contêineres, flamingos...) ficam de fora.
  const TWIN_CATS = new Set(["native_reading_collectibles", "native_cards_hooker", "native_cards_amhero"]);
  let twins = new Map(); // chave -> todas as chaves do mesmo item (inclui ela mesma)
  const withTwins = (set) => {
    const out = new Set(set);
    for (const k of set) for (const x of twins.get(k) || []) out.add(x);
    return out;
  };
  const markerName = (c, m) => m[3] || c.mn || c.n;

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
    $("list").innerHTML = `<p class="list-note">${esc(t("loadingData"))}</p>`;
    try {
      const r = await fetch(`data/map.${lang}.json?v=20261221a`);
      if (!r.ok) throw new Error(r.status);
      data = await r.json();
    } catch (e) {
      $("list").innerHTML = "";
      banner(t("dataFailed"), loadData);
      $("map-notice").hidden = true;
      return;
    }
    for (const c of data.categories) {
      catByKey.set(c.k, c);
      const cn = norm(c.n);
      for (const m of c.m) { markerCat.set(m[0], c); searchIndex.push([m[0], norm(markerName(c, m)), c, m, cn]); }
    }
    for (const c of data.categories) {
      if (!TWIN_CATS.has(c.k)) continue;
      const byName = new Map();
      for (const m of c.m) { if (!m[3]) continue; if (!byName.has(m[3])) byName.set(m[3], []); byName.get(m[3]).push(m[0]); }
      for (const keys of byName.values()) if (keys.length > 1) for (const k of keys) twins.set(k, keys);
    }
    const expanded = withTwins(collected);
    if (expanded.size !== collected.size) { collected = expanded; save(STORE.collected, [...collected]); }
    const saved = load(STORE.visible, null);
    visible = new Set(saved ? saved.filter((k) => catByKey.has(k)) : data.categories.filter((c) => c.c).map((c) => c.k));
    if (!storageOk) banner(t("storageOff"));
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

  // Calcula o que bate com a busca: itens pelo nome e categorias pelo nome ou por terem itens que batem.
  function runSearch() {
    query = norm($("search").value.trim());
    if (!query) { matchKeys = null; return { items: [], cats: null }; }
    const items = [], keys = [], catHits = new Set();
    for (const row of searchIndex) {
      const byName = row[1].includes(query), byCat = row[4].includes(query);
      if (byName || byCat) { keys.push(row[0]); catHits.add(row[2].k); }
      if (byName) items.push(row);
    }
    matchKeys = keys;
    return { items, cats: catHits };
  }

  // Ícone do grupo: o da maior categoria dele (mesma regra do cartão de compartilhar)
  const groupIcon = (cats) => {
    const big = cats.reduce((a, c) => (!a || c.m.length > a.m.length ? c : a), null);
    return big ? `<img class="group-icon" src="images/icons/${esc(big.i)}.png" alt="" loading="lazy">` : "";
  };
  const SEARCH_ICON = `<svg class="group-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg>`;

  function renderItems(list, items) {
    if (!items.length) return;
    const el = document.createElement("details");
    el.className = "group"; el.open = true;
    el.innerHTML = `<summary>${SEARCH_ICON}<span class="group-name">${esc(t("items"))}</span><span class="count">${fmt(items.length)}</span></summary>`;
    const box = document.createElement("div");
    box.className = "cats";
    for (const [key, , c, m] of items.slice(0, ITEM_LIMIT)) {
      const b = document.createElement("button");
      const name = markerName(c, m);
      b.type = "button"; b.className = "cat item"; b.dataset.marker = key; b.title = `${name} · ${c.n}`;
      b.innerHTML = `<img src="images/icons/${esc(c.i)}.png" alt="" loading="lazy"><span class="cat-name">${esc(name)}</span><span class="item-cat">${esc(c.n)}</span>` +
        (c.c ? `<span class="count${collected.has(key) ? " done" : ""}">${collected.has(key) ? "✓" : ""}</span>` : "");
      box.appendChild(b);
    }
    if (items.length > ITEM_LIMIT) {
      const more = document.createElement("p");
      more.className = "list-note";
      more.textContent = t("moreItems", { n: fmt(items.length - ITEM_LIMIT) });
      box.appendChild(more);
    }
    el.appendChild(box);
    list.appendChild(el);
  }

  function renderList() {
    const { items, cats: catHits } = runSearch();
    const q = query;
    const list = $("list");
    list.innerHTML = "";
    renderItems(list, items);
    const vehicleWrap = document.createElement("details");
    vehicleWrap.className = "group";
    vehicleWrap.innerHTML = `<summary><span class="group-name">${esc(t("vehicles"))}</span><span class="count"></span></summary>`;
    const vehicleCats = [];
    let vehicleTotal = 0, shown = 0;

    for (const g of data.groups) {
      const cats = data.categories.filter((c) => c.g === g.k && (!catHits || catHits.has(c.k)));
      if (!cats.length) continue;
      shown += cats.length;
      const el = document.createElement("details");
      el.className = "group";
      el.open = q ? !items.length : !g.vehicle && cats.some((c) => c.c);
      const coll = cats.filter((c) => c.c);
      let countText = fmt(cats.length);
      let done = false;
      if (coll.length) {
        const got = coll.reduce((n, c) => n + catCount(c).got, 0);
        const total = coll.reduce((n, c) => n + c.m.length, 0);
        countText = `${fmt(got)}/${fmt(total)}`; done = got === total;
      }
      el.innerHTML = `<summary>${groupIcon(cats)}<span class="group-name">${esc(g.n)}</span><span class="count${done ? " done" : ""}">${countText}</span></summary>`;
      const box = document.createElement("div");
      box.className = "cats";
      for (const c of cats) {
        const cnt = catCount(c);
        const row = document.createElement("div");
        row.className = "cat-row";
        const b = document.createElement("button");
        b.type = "button"; b.className = "cat"; b.dataset.key = c.k; b.title = c.n;
        b.setAttribute("aria-pressed", visible.has(c.k));
        b.innerHTML = `<img src="images/icons/${esc(c.i)}.png" alt="" loading="lazy"><span class="cat-name">${esc(c.n)}</span><span class="count${cnt.done ? " done" : ""}">${cnt.text}</span>`;
        const solo = document.createElement("button");
        solo.type = "button"; solo.className = "solo"; solo.dataset.solo = c.k;
        row.append(b, solo);
        paintSolo(solo, c);
        box.appendChild(row);
      }
      el.appendChild(box);
      if (g.vehicle && g.k !== "vehicles") { vehicleWrap.appendChild(el); vehicleTotal += cats.length; vehicleCats.push(...cats); }
      else list.appendChild(el);
    }
    if (vehicleTotal) {
      vehicleWrap.querySelector(".count").textContent = fmt(vehicleTotal);
      vehicleWrap.querySelector("summary").insertAdjacentHTML("afterbegin", groupIcon(vehicleCats));
      vehicleWrap.open = !!q && !items.length;
      list.appendChild(vehicleWrap);
    }
    if (!shown && !items.length) {
      list.innerHTML = `<p class="list-note">${esc(t("noResults"))} <button class="link-btn" type="button" id="clear-search">${esc(t("clearSearch"))}</button></p>`;
      $("clear-search").onclick = () => { $("search").value = ""; renderList(); applyFilter(); $("search").focus(); };
    }
  }

  // "Só": mostra só esta categoria; "Todas": volta às categorias que estavam visíveis antes.
  const isSolo = (k) => visible.size === 1 && visible.has(k);
  function paintSolo(btn, c) {
    const on = isSolo(c.k);
    btn.textContent = t(on ? "soloAll" : "soloOnly");
    btn.classList.toggle("on", on);
    btn.parentElement?.classList.toggle("solo-on", on);
    btn.setAttribute("aria-label", on ? t("soloAllLabel") : t("soloOnlyLabel", { name: c.n }));
    btn.title = btn.getAttribute("aria-label");
  }
  function syncRows() {
    for (const b of document.querySelectorAll("#list .cat[data-key]")) b.setAttribute("aria-pressed", visible.has(b.dataset.key));
    for (const s of document.querySelectorAll("#list .solo")) paintSolo(s, catByKey.get(s.dataset.solo));
  }
  function toggleSolo(k) {
    if (isSolo(k)) {
      const prev = load(STORE.soloPrev, null);
      const keys = (prev || []).filter((x) => catByKey.has(x));
      // Sem seleção anterior útil (vazia ou só esta): volta para todas as categorias de coletáveis
      visible = new Set(keys.length && !(keys.length === 1 && keys[0] === k) ? keys : data.categories.filter((c) => c.c).map((c) => c.k));
    } else {
      save(STORE.soloPrev, [...visible]);
      visible = new Set([k]);
    }
    save(STORE.visible, [...visible]);
    syncRows();
    applyFilter();
  }

  function renderProgress() {
    let got = 0, total = 0;
    for (const c of data.categories) if (c.c) { total += c.m.length; for (const m of c.m) if (collected.has(m[0])) got++; }
    $("progress-count").textContent = `${fmt(got)} / ${fmt(total)}`;
    $("progress-fill").style.width = total ? `${(got / total) * 100}%` : "0";
  }

  $("list").addEventListener("click", (e) => {
    const solo = e.target.closest(".solo");
    if (solo) { toggleSolo(solo.dataset.solo); return; }
    const b = e.target.closest(".cat");
    if (!b) return;
    if (b.dataset.marker) { flyToMarker(b.dataset.marker); return; }
    const k = b.dataset.key;
    visible.has(k) ? visible.delete(k) : visible.add(k);
    save(STORE.visible, [...visible]);
    syncRows();
    applyFilter();
  });
  let searchTimer;
  $("search").addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => { if (data) { renderList(); applyFilter(); } }, 150);
  });
  $("hide-collected").checked = hideCollected;
  const filterDot = () => { $("filter-dot").hidden = !hideCollected; };
  filterDot();
  $("hide-collected").addEventListener("change", (e) => { hideCollected = e.target.checked; save(STORE.hideCollected, hideCollected); filterDot(); applyFilter(); });

  // Menu de filtros (ícone ao lado da busca)
  const filterBtn = $("filter-open"), filterMenu = $("filter-menu");
  const setFilterMenu = (open) => { filterMenu.hidden = !open; filterBtn.setAttribute("aria-expanded", open); };
  filterBtn.onclick = () => setFilterMenu(filterMenu.hidden);
  filterMenu.addEventListener("click", (e) => { if (e.target.closest(".menu-item")) setFilterMenu(false); });
  document.addEventListener("click", (e) => { if (!filterMenu.hidden && !e.target.closest("#filter-menu, #filter-open")) setFilterMenu(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !filterMenu.hidden) { setFilterMenu(false); filterBtn.focus(); return; }
    // Atalho "/": vai para a busca, a menos que já se esteja digitando em algum campo
    if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest("input, textarea, select, [contenteditable]")) {
      e.preventDefault(); document.body.classList.add("panel-open"); $("search").focus();
    }
  });
  $("show-collectibles").onclick = () => { visible = new Set(data.categories.filter((c) => c.c).map((c) => c.k)); save(STORE.visible, [...visible]); renderList(); applyFilter(); };
  $("hide-all").onclick = () => { visible = new Set(); save(STORE.visible, []); renderList(); applyFilter(); };
  $("open-panel").onclick = () => document.body.classList.add("panel-open");
  $("close-panel").onclick = () => document.body.classList.remove("panel-open");

  // ---------- Mapa ----------
  const protocol = new pmtiles.Protocol();
  maplibregl.addProtocol("pmtiles", protocol.tile);
  // Imagens do mapa: vários arquivos PMTiles, cada um com uma faixa de zoom e uma tira do mapa.
  // TILE_BASE pode apontar para outro servidor (ex.: Cloudflare Pages); vazio = pasta tiles/ deste site.
  const TILE_BASE = new URL(window.TILE_BASE || "tiles/", document.baseURI).href;
  const TILE_FILES = window.TILE_FILES || [{ file: "day.pmtiles", minzoom: 8, maxzoom: 15, bounds: BOUNDS.flat() }];
  const tileSources = {}, tileLayers = [];
  for (const [i, f] of TILE_FILES.entries()) {
    const id = `tiles${i}`;
    // tiles (e não url) evita baixar o índice de cada arquivo antes de precisar dele.
    tileSources[id] = { type: "raster", tiles: [`pmtiles://${TILE_BASE}${f.file}/{z}/{x}/{y}`], tileSize: 256, minzoom: f.minzoom, maxzoom: f.maxzoom, bounds: f.bounds,
      attribution: i === 0 ? t("mapAttribution") : undefined };
    // A camada de baixo fica sempre visível como reserva enquanto as mais nítidas carregam.
    const layer = { id, type: "raster", source: id, paint: { "raster-fade-duration": 150 } };
    if (i > 0) { layer.minzoom = f.minzoom; layer.maxzoom = Math.min(24, f.maxzoom + 2); }
    tileLayers.push(layer);
  }
  const view = load(STORE.view, null);

  map = new maplibregl.Map({
    container: "map",
    style: {
      version: 8,
      sources: {
        ...tileSources,
      },
      layers: [
        { id: "bg", type: "background", paint: { "background-color": getComputedStyle(document.documentElement).getPropertyValue("--map-water").trim() || "black" } },
        ...tileLayers,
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
  map.on("error", (e) => { if (e.sourceId?.startsWith("tiles")) notice(t("mapImageFailed")); });

  const notice = (t) => { $("map-notice").textContent = t; $("map-notice").hidden = !t; };
  notice(t("loadingMarkers"));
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
    if ($("map-notice").textContent === t("loadingMarkers")) notice("");
    map.on("click", onMapClick);
    map.on("mouseenter", "markers", () => (map.getCanvas().style.cursor = "pointer"));
    map.on("mouseleave", "markers", () => (map.getCanvas().style.cursor = ""));
  }

  function applyFilter() {
    if (!map.getLayer("markers")) return;
    const f = ["all", ["!", ["in", ["get", "key"], ["literal", spreadKeys]]], matchKeys ? ["in", ["get", "key"], ["literal", matchKeys]] : ["in", ["get", "cat"], ["literal", [...visible]]]];
    if (hideCollected) f.push(["!", ["in", ["get", "key"], ["literal", [...collected].filter((k) => markerCat.has(k))]]]);
    map.setFilter("markers", f);
  }

  // ---------- Marcadores sobrepostos ----------
  // Ao clicar onde há mais de um marcador, eles se abrem em leque ao redor do ponto para escolher um.
  let spreadKeys = [], spreadEls = [];
  const spreadRadius = () => (matchMedia("(pointer: coarse)").matches ? 18 : 11);

  function closeSpread() {
    if (!spreadEls.length) return;
    for (const mk of spreadEls) mk.remove();
    spreadEls = []; spreadKeys = [];
    applyFilter();
  }

  // Posições em anéis concêntricos (px a partir do centro): 7 no primeiro, depois cada anel cabe mais.
  function fanOffsets(n) {
    const out = [];
    for (let ring = 0, left = n; left > 0; ring++) {
      const r = 38 + ring * 34, cap = ring === 0 ? 7 : Math.floor((2 * Math.PI * r) / 34);
      const take = Math.min(cap, left);
      for (let i = 0; i < take; i++) {
        const a = -Math.PI / 2 + (2 * Math.PI * i) / take + (ring % 2 ? Math.PI / take : 0);
        out.push([Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r)]);
      }
      left -= take;
    }
    return out;
  }

  function openSpread(keys, center) {
    closeSpread();
    popup?.remove();
    spreadKeys = keys;
    const offsets = fanOffsets(keys.length);
    const hub = document.createElement("div");
    hub.className = "fan-hub";
    spreadEls.push(new maplibregl.Marker({ element: hub }).setLngLat(center).addTo(map));
    keys.forEach((key, i) => {
      const c = markerCat.get(key), m = c.m.find((x) => x[0] === key), name = markerName(c, m);
      const [dx, dy] = offsets[i];
      const el = document.createElement("div");
      el.className = "fan-item";
      el.style.setProperty("--dx", `${dx}px`); el.style.setProperty("--dy", `${dy}px`);
      el.style.setProperty("--i", i);
      const b = document.createElement("button");
      b.type = "button"; b.className = collected.has(key) ? "fan-btn done" : "fan-btn";
      b.dataset.name = name; b.setAttribute("aria-label", `${name} · ${c.n}`);
      b.innerHTML = `<img src="images/icons/${esc(c.i)}.png" alt="">`;
      b.onclick = (ev) => { ev.stopPropagation(); closeSpread(); openPopup(key, [m[1], m[2]]); };
      el.appendChild(b);
      spreadEls.push(new maplibregl.Marker({ element: el, offset: [dx, dy] }).setLngLat(center).addTo(map));
    });
    applyFilter();
    spreadEls[1]?.getElement().querySelector("button").focus({ preventScroll: true });
  }

  function onMapClick(e) {
    const r = spreadRadius();
    const hits = map.getLayer("markers")
      ? map.queryRenderedFeatures([[e.point.x - r, e.point.y - r], [e.point.x + r, e.point.y + r]], { layers: ["markers"] })
      : [];
    const seen = new Set(), feats = [];
    for (const f of hits) if (!seen.has(f.properties.key)) { seen.add(f.properties.key); feats.push(f); }
    if (feats.length <= 1) {
      closeSpread();
      if (feats.length) openPopup(feats[0].properties.key, e.lngLat);
      return;
    }
    // Centro do leque: média das posições dos marcadores encontrados
    const pts = feats.map((f) => f.geometry.coordinates);
    const center = [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
    openSpread(feats.map((f) => f.properties.key), center);
  }
  map.on("zoomstart", closeSpread);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && spreadEls.length) closeSpread(); });

  function flyToMarker(key) {
    const c = markerCat.get(key);
    const m = c && c.m.find((x) => x[0] === key);
    if (!m) return;
    document.body.classList.remove("panel-open");
    closeSpread();
    map.flyTo({ center: [m[1], m[2]], zoom: Math.max(map.getZoom(), 14), duration: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 800 });
    openPopup(key, [m[1], m[2]]);
  }

  // ---------- Popup ----------
  function openPopup(key, lngLat) {
    const c = markerCat.get(key);
    const m = c.m.find((x) => x[0] === key);
    const title = markerName(c, m);
    const desc = m[4] || (!m[3] && !c.mn ? c.d : null);
    const extra = m[5] || {};
    const el = document.createElement("div");
    el.className = "pop";
    el.innerHTML =
      `<div class="pop-cat"><img src="images/icons/${esc(c.i)}.png" alt="">${esc(c.n)}</div>` +
      `<h3>${esc(title)}</h3>` +
      (desc ? desc.split("\n\n").map((d) => `<p>${esc(d)}</p>`).join("") : "") +
      (extra.code ? `<p>${esc(t("doorCode"))} <span class="code">${esc(extra.code)}</span></p>` : "") +
      (c.c ? `<button class="btn" type="button"></button>` : "");
    const btn = el.querySelector("button");
    const paint = () => {
      const has = collected.has(key);
      btn.className = `btn ${has ? "btn-collected" : "btn-primary"}`;
      btn.textContent = t(has ? "collected" : "markCollected");
      btn.setAttribute("aria-pressed", has);
    };
    if (btn) { paint(); btn.onclick = () => { toggleCollected(key); paint(); }; }
    popup?.remove();
    popup = new maplibregl.Popup({ offset: 14, maxWidth: "300px", focusAfterOpen: false }).setLngLat(lngLat).setDOMContent(el).addTo(map);
  }

  function toggleCollected(key) {
    const has = collected.has(key);
    const group = twins.get(key) || [key];
    for (const k of group) {
      has ? collected.delete(k) : collected.add(k);
      map.setFeatureState({ source: "markers", id: k }, { collected: !has });
    }
    save(STORE.collected, [...collected]);
    if (group.length > 1) toast(t(has ? "twinsOff" : "twinsOn", { n: fmt(group.length - 1) }));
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
    next = withTwins(next);
    save(STORE.collected, [...next]);
    if (map.getSource("markers")) {
      for (const k of collected) if (markerCat.has(k)) map.setFeatureState({ source: "markers", id: k }, { collected: false });
      for (const k of next) if (markerCat.has(k)) map.setFeatureState({ source: "markers", id: k }, { collected: true });
    }
    collected = next;
    popup?.remove();
    applyFilter();
    refreshCounts();
  }

  // ---------- Backup ----------
  $("export").onclick = () => {
    const backup = { version: 1, exportedAt: new Date().toISOString(), storage: { collected: [...collected] } };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `mapa-gta6-backup-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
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
      $("import-summary").textContent = t("importSummary", { marked: itens(pending.size), here: fmt(here), current: itens(collected.size) });
    } catch {
      $("import-summary").textContent = "";
      $("import-error").textContent = t("invalidBackup");
      $("import-error").hidden = false;
      $("import-confirm").hidden = true;
    }
    $("import-dialog").showModal();
  });
  $("import-dialog").addEventListener("close", () => {
    if ($("import-dialog").returnValue !== "confirm" || !pending) return;
    const here = [...pending].filter((k) => markerCat.get(k)?.c).length;
    resetCollected(pending);
    pending = null;
    toast(t("imported", { n: fmt(here) }));
  });

  // ---------- Compartilhar ----------
  let shareBlob = null;
  const CARD_GROUPS = ["exploration", "collectible_cards", "stunts", "waink_locations"];
  function shareStats() {
    const cats = data.categories.filter((c) => c.c).map((c) => {
      const got = c.m.reduce((n, m) => n + (collected.has(m[0]) ? 1 : 0), 0);
      return { name: c.n, icon: c.i, group: c.g, got, total: c.m.length };
    });
    const got = cats.reduce((n, c) => n + c.got, 0), total = cats.reduce((n, c) => n + c.total, 0);
    const state = got === 0 ? "zero" : got === total ? "done" : "some";
    // Sempre os mesmos quatro grupos, nesta ordem, cada um somado numa linha.
    // Ícone: o da maior categoria do grupo (nas cartas, o ícone amarelo das cartas).
    const top = CARD_GROUPS.map((k) => {
      const cs = cats.filter((c) => c.group === k);
      if (!cs.length) return null;
      const biggest = [...cs].sort((x, y) => y.total - x.total)[0];
      return {
        name: data.groups.find((g) => g.k === k)?.n || k,
        icon: biggest.icon,
        got: cs.reduce((n, c) => n + c.got, 0),
        total: cs.reduce((n, c) => n + c.total, 0),
      };
    }).filter(Boolean);
    return { got, total, state, top };
  }

  async function makeCard() {
    shareBlob = null;
    $("share-status").hidden = false; $("share-img").hidden = true; $("share-error").hidden = true;
    for (const id of ["share-native", "share-download"]) $(id).disabled = true;
    try {
      shareBlob = await window.ShareCard.render(shareStats(), t, fmt);
      const img = $("share-img");
      if (img.src) URL.revokeObjectURL(img.src);
      img.src = URL.createObjectURL(shareBlob);
      img.alt = t("cardAlt");
      img.hidden = false; $("share-status").hidden = true;
      for (const id of ["share-native", "share-download"]) $(id).disabled = false;
    } catch {
      $("share-status").hidden = true; $("share-error").hidden = false;
    }
  }

  const cardFile = () => new File([shareBlob], "mapa-gta6-progresso.png", { type: "image/png" });
  $("share-open").onclick = () => {
    if (!data) return;
    let canShare = false;
    try { canShare = !!navigator.canShare && navigator.canShare({ files: [new File([""], "x.png", { type: "image/png" })] }); } catch { /* sem suporte */ }
    $("share-native").hidden = !canShare;
    $("share-download").classList.toggle("btn-primary", !canShare);
    $("share-dialog").showModal();
    makeCard();
  };
  $("share-close").onclick = () => $("share-dialog").close();

  // Sobre o mapa: texto fixo no HTML (também lido pelos buscadores).
  $("about-open").onclick = () => $("about-dialog").showModal();
  $("about-close").onclick = () => $("about-dialog").close();
  $("about-dialog").addEventListener("click", (e) => { if (e.target === $("about-dialog")) $("about-dialog").close(); });
  $("share-dialog").addEventListener("click", (e) => { if (e.target === $("share-dialog")) $("share-dialog").close(); });
  $("share-retry").onclick = makeCard;
  $("share-download").onclick = () => {
    if (!shareBlob) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(shareBlob); a.download = "mapa-gta6-progresso.png";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  $("share-native").onclick = async () => {
    if (!shareBlob) return;
    try { await navigator.share({ files: [cardFile()], title: t("shareTitle"), text: t("shareText") }); } catch { /* cancelado */ }
  };
  let copyTimer;
  $("share-copy").onclick = async () => {
    try { await navigator.clipboard.writeText(`https://${window.ShareCard.SITE}/`); } catch { return; }
    const b = $("share-copy");
    b.textContent = t("linkCopied");
    clearTimeout(copyTimer); copyTimer = setTimeout(() => (b.textContent = t("copyLink")), 2000);
  };

  loadData();
})();
