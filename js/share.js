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

  function background(ctx) {
    const horizon = 860;
    const sky = ctx.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, css("--card-sky-top"));
    sky.addColorStop(0.62, css("--card-sky-mid"));
    sky.addColorStop(1, css("--card-sky-low"));
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, horizon);

    // Sol com faixas, atrás do conteúdo, encostado no horizonte.
    const r = 250, cx = W / 2, cy = horizon - 10;
    const sun = ctx.createLinearGradient(0, cy - r, 0, cy + r);
    sun.addColorStop(0, css("--card-sun-top"));
    sun.addColorStop(1, css("--card-sun-bottom"));
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, horizon);
    ctx.clip();
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = sun;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 7; i++) {
      const y = cy - 30 + i * 28, h = 5 + i * 3;
      ctx.fillRect(cx - r, y, r * 2, h);
    }
    ctx.restore();
    // Repinta o céu onde as faixas abriram buracos.
    ctx.save();
    ctx.globalCompositeOperation = "destination-over";
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, horizon);
    ctx.restore();

    const sea = ctx.createLinearGradient(0, horizon, 0, H);
    sea.addColorStop(0, css("--card-sea-top"));
    sea.addColorStop(1, css("--card-sea-bottom"));
    ctx.fillStyle = sea;
    ctx.fillRect(0, horizon, W, H - horizon);
    // Reflexo do sol na água.
    ctx.fillStyle = css("--card-sun-bottom");
    for (let i = 0; i < 6; i++) {
      const w = 360 - i * 50, y = horizon + 18 + i * 26;
      ctx.globalAlpha = 0.5 - i * 0.07;
      ctx.fillRect(W / 2 - w / 2, y, w, 6);
    }
    ctx.globalAlpha = 1;
  }

  // stats: { got, total, completeCats, top: [{name, icon, got, total}], state: "zero"|"some"|"done" }
  async function render(stats, t, fmt) {
    const canvas = document.createElement("canvas");
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext("2d");
    ctx.textBaseline = "alphabetic";
    background(ctx);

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
    let y = 420;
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

    // Lista de categorias num painel translúcido
    const px = PAD, py = 640, pw = W - PAD * 2, rowH = 78, ph = 40 + 52 + stats.top.length * rowH + 16;
    ctx.fillStyle = css("--card-panel");
    roundRect(ctx, px, py, pw, ph, 28);
    ctx.fill();
    ctx.fillStyle = soft;
    ctx.font = font(600, 30);
    ctx.fillText(t(stats.state === "zero" ? "cardBiggest" : "cardTop").toUpperCase(), px + 36, py + 40 + 26);
    const icons = await Promise.all(stats.top.map((c) => loadImage(`images/icons/${c.icon}.png`)));
    stats.top.forEach((c, i) => {
      const ry = py + 40 + 52 + i * rowH;
      if (icons[i]) ctx.drawImage(icons[i], px + 32, ry + 6, 48, 48);
      ctx.fillStyle = white;
      ctx.font = font(600, 36);
      const countText = `${fmt(c.got)}/${fmt(c.total)}`;
      ctx.font = font(600, 32);
      const cw = ctx.measureText(countText).width;
      ctx.fillText(countText, px + pw - 36 - cw, ry + 36);
      ctx.font = font(600, 36);
      ctx.fillText(fit(ctx, c.name, pw - 36 - cw - 36 - 100), px + 100, ry + 36);
      const bx = px + 100, bw = pw - 136, by = ry + 52;
      ctx.fillStyle = css("--card-bar-bg");
      roundRect(ctx, bx, by, bw, 10, 5); ctx.fill();
      if (c.got) {
        ctx.fillStyle = css("--card-bar");
        roundRect(ctx, bx, by, Math.max(10, (bw * c.got) / c.total), 10, 5); ctx.fill();
      }
    });

    // Rodapé com o link
    const fy = H - PAD - 150;
    ctx.fillStyle = css("--card-panel");
    roundRect(ctx, PAD, fy, W - PAD * 2, 150, 28);
    ctx.fill();
    ctx.fillStyle = soft;
    ctx.font = font(500, 32);
    ctx.fillText(t("cardCta"), PAD + 36, fy + 56);
    ctx.fillStyle = css("--card-bar");
    ctx.font = font(800, 58);
    ctx.fillText(SITE, PAD + 36, fy + 120);

    return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob"))), "image/png"));
  }

  return { render, SITE };
})();
