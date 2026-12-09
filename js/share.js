// Cartão de progresso para compartilhar (1080×1350), desenhado num canvas.
window.ShareCard = (() => {
  "use strict";
  const W = 1080, H = 1350, PAD = 80;
  const SITE = "ghcmelo.github.io";

  const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const font = (weight, size) => `${weight} ${size}px ${css("--font") || "system-ui, sans-serif"}`;

  function loadImage(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null); // ícone ausente não impede o cartão
      img.src = src;
    });
  }

  function fit(ctx, text, max) {
    if (ctx.measureText(text).width <= max) return text;
    let s = text;
    while (s.length > 1 && ctx.measureText(s + "…").width > max) s = s.slice(0, -1);
    return s.trimEnd() + "…";
  }

  // Diminui a fonte até o texto caber na largura.
  function fitFont(ctx, text, weight, size, max, min = 40) {
    while (size > min) { ctx.font = font(weight, size); if (ctx.measureText(text).width <= max) return; size -= 4; }
    ctx.font = font(weight, min);
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // Fundo sólido com um pedaço real do mapa, bem apagado, sumindo do topo até o meio.
  async function background(ctx) {
    const base = css("--card-bg");
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, W, H);
    const img = await loadImage("images/card-map.jpg");
    if (!img) return; // sem a imagem, o cartão fica só com o fundo sólido
    const fadeEnd = H * 0.5;
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, W, fadeEnd); ctx.clip();
    ctx.globalAlpha = 0.38;
    ctx.drawImage(img, 0, 0, W, (W * img.height) / img.width);
    ctx.globalCompositeOperation = "color"; // tinge o mapa para casar com o fundo
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = css("--card-map-tint");
    ctx.fillRect(0, 0, W, fadeEnd);
    ctx.restore();
    const fade = ctx.createLinearGradient(0, 0, 0, fadeEnd);
    fade.addColorStop(0, css("--card-fade-top"));
    fade.addColorStop(0.55, css("--card-fade-mid"));
    fade.addColorStop(1, base);
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, W, fadeEnd + 2);
  }

  // stats: { got, total, completeCats, top: [{name, icon, got, total}], state: "zero"|"some"|"done" }
  async function render(stats, t, fmt) {
    const canvas = document.createElement("canvas");
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext("2d");
    ctx.textBaseline = "alphabetic";
    await background(ctx);

    const white = css("--card-text"), soft = css("--card-text-soft");
    ctx.fillStyle = soft;
    ctx.font = font(600, 34);
    ctx.fillText(t("cardKicker").toUpperCase(), PAD, PAD + 34);
    ctx.fillStyle = white;
    ctx.font = font(800, 92);
    ctx.fillText("GTA VI", PAD, PAD + 34 + 96);

    // Número principal
    const pct = stats.total ? (stats.got / stats.total) * 100 : 0;
    const pctText = stats.state === "done" ? "100%" : stats.got && pct < 1 ? "<1%" : `${Math.floor(pct)}%`;
    let y = 410;
    if (stats.state === "zero") {
      fitFont(ctx, t("cardStartTitle"), 800, 120, W - PAD * 2);
      ctx.fillText(t("cardStartTitle"), PAD, y);
      ctx.font = font(500, 44);
      ctx.fillStyle = soft;
      ctx.fillText(t("cardStartSub", { total: fmt(stats.total) }), PAD, y + 70);
    } else {
      ctx.font = font(800, 220);
      ctx.fillText(pctText, PAD - 8, y + 30);
      const line = stats.state === "done" ? t("cardDoneTitle") : t("cardCollected", { got: fmt(stats.got), total: fmt(stats.total) });
      fitFont(ctx, line, 600, 46, W - PAD * 2, 32);
      ctx.fillText(stats.state === "done" ? t("cardDoneTitle") : t("cardCollected", { got: fmt(stats.got), total: fmt(stats.total) }), PAD, y + 104);
      ctx.fillStyle = soft;
      ctx.font = font(500, 36);
      const sub = stats.state === "done" ? t("cardCollected", { got: fmt(stats.got), total: fmt(stats.total) })
        : stats.completeCats ? t("cardCompleteCats", { n: fmt(stats.completeCats) }) : t("cardStartedCats", { n: fmt(stats.startedCats) });
      ctx.fillText(sub, PAD, y + 156);
    }

    // Lista de categorias direto sobre o fundo sólido
    const px = PAD, py = 700, pw = W - PAD * 2, rowH = 96;
    ctx.fillStyle = soft;
    ctx.font = font(700, 28);
    ctx.fillText(t(stats.state === "zero" ? "cardBiggest" : "cardTop").toUpperCase(), px, py);
    const icons = await Promise.all(stats.top.map((c) => loadImage(`images/icons/${c.icon}.png`)));
    stats.top.forEach((c, i) => {
      const ry = py + 36 + i * rowH;
      if (icons[i]) ctx.drawImage(icons[i], px, ry + 4, 52, 52);
      const countText = `${fmt(c.got)}/${fmt(c.total)}`;
      ctx.font = font(600, 34);
      const cw = ctx.measureText(countText).width;
      ctx.fillStyle = soft;
      ctx.fillText(countText, px + pw - cw, ry + 40);
      ctx.fillStyle = white;
      ctx.font = font(600, 38);
      ctx.fillText(fit(ctx, c.name, pw - 76 - cw - 32), px + 76, ry + 40);
      const bx = px + 76, bw = pw - 76, by = ry + 60;
      ctx.fillStyle = css("--card-bar-bg");
      roundRect(ctx, bx, by, bw, 12, 6); ctx.fill();
      if (c.got) {
        ctx.fillStyle = css("--card-bar");
        roundRect(ctx, bx, by, Math.max(12, (bw * c.got) / c.total), 12, 6); ctx.fill();
      }
    });

    // Faixa do link, de ponta a ponta, encostada embaixo. Único amarelo do cartão.
    const fh = 190, fy = H - fh;
    ctx.fillStyle = css("--card-raised");
    ctx.fillRect(0, fy, W, fh);
    ctx.fillStyle = soft;
    ctx.font = font(500, 32);
    ctx.fillText(t("cardCta"), PAD, fy + 66);
    ctx.fillStyle = css("--card-link");
    ctx.font = font(800, 64);
    ctx.fillText(SITE, PAD, fy + 140);

    return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob"))), "image/png"));
  }

  return { render, SITE };
})();
