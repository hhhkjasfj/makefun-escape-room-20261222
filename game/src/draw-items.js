// draw-items.js — vector icons for inventory objects and the dial
// symbols. Everything is drawn with paths; the game ships no images.

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawScrewdriver(ctx, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.6);
  ctx.fillStyle = "#c8ccd6";
  ctx.fillRect(-4 * s, -34 * s, 8 * s, 38 * s);           // shaft
  ctx.fillStyle = "#8a5a2b";
  roundRect(ctx, -9 * s, 2 * s, 18 * s, 34 * s, 7 * s);   // wooden handle
  ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.35)";
  ctx.lineWidth = 1.4 * s;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-8 * s, (10 + i * 8) * s);
    ctx.lineTo(8 * s, (10 + i * 8) * s);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawBattery(ctx, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = "#2e7d4f";
  roundRect(ctx, -16 * s, -24 * s, 32 * s, 48 * s, 4 * s);
  ctx.fill();
  ctx.fillStyle = "#f2c94c";
  ctx.fillRect(-16 * s, -24 * s, 32 * s, 14 * s);
  ctx.fillStyle = "#d9dde6";
  ctx.fillRect(-6 * s, -30 * s, 12 * s, 7 * s);           // terminal
  ctx.fillStyle = "#fff";
  ctx.font = `bold ${20 * s}px Georgia, serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("9V", 0, 8 * s);
  ctx.restore();
}

function drawKey(ctx, cx, cy, s, metal, glow) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(0.5);
  if (glow) {
    ctx.shadowColor = glow;
    ctx.shadowBlur = 18 * s;
  }
  ctx.strokeStyle = metal;
  ctx.fillStyle = metal;
  ctx.lineWidth = 7 * s;
  ctx.beginPath();
  ctx.arc(0, -20 * s, 13 * s, 0, Math.PI * 2);           // bow
  ctx.stroke();
  ctx.fillRect(-3.5 * s, -8 * s, 7 * s, 40 * s);          // shaft
  ctx.fillRect(3 * s, 18 * s, 13 * s, 7 * s);             // teeth
  ctx.fillRect(3 * s, 29 * s, 10 * s, 7 * s);
  ctx.restore();
}

export function drawIronKey(ctx, cx, cy, s) {
  drawKey(ctx, cx, cy, s, "#3a3f4a", null);
  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,0.25)";
  ctx.lineWidth = 1.2 * s;
  ctx.beginPath();
  ctx.arc(cx - 6 * s, cy - 26 * s, 10 * s, Math.PI * 0.9, Math.PI * 1.6);
  ctx.stroke();
  ctx.restore();
}

export function drawCrystalKey(ctx, cx, cy, s) {
  drawKey(ctx, cx, cy, s, "#a8e6ff", "rgba(140,220,255,0.9)");
  ctx.save();
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  const spark = (x, y, r) => {
    ctx.beginPath();
    ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.3, y - r * 0.3);
    ctx.lineTo(x + r, y); ctx.lineTo(x + r * 0.3, y + r * 0.3);
    ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.3, y + r * 0.3);
    ctx.lineTo(x - r, y); ctx.lineTo(x - r * 0.3, y - r * 0.3);
    ctx.closePath(); ctx.fill();
  };
  spark(cx + 16 * s, cy - 30 * s, 7 * s);
  spark(cx - 18 * s, cy + 6 * s, 5 * s);
  ctx.restore();
}

export function drawOilCan(ctx, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = "#7a4a21";
  ctx.beginPath();                                        // spout
  ctx.moveTo(2 * s, -14 * s);
  ctx.lineTo(26 * s, -38 * s);
  ctx.lineTo(30 * s, -34 * s);
  ctx.lineTo(10 * s, -10 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#b07a3a";
  roundRect(ctx, -18 * s, -16 * s, 36 * s, 44 * s, 6 * s);
  ctx.fill();
  ctx.strokeStyle = "#7a4a21";
  ctx.lineWidth = 5 * s;
  ctx.beginPath();
  ctx.arc(-20 * s, 4 * s, 11 * s, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = "#f7e3b0";
  ctx.font = `bold ${13 * s}px Georgia, serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("OIL", 0, 6 * s);
  ctx.restore();
}

export function drawCrank(ctx, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = "#9aa3b5";
  ctx.lineWidth = 8 * s;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-22 * s, 22 * s);
  ctx.lineTo(-22 * s, -6 * s);
  ctx.lineTo(14 * s, -6 * s);
  ctx.stroke();
  ctx.fillStyle = "#8a5a2b";                              // grip
  roundRect(ctx, 12 * s, -16 * s, 30 * s, 15 * s, 7 * s);
  ctx.fill();
  ctx.fillStyle = "#565e70";                              // square socket
  ctx.fillRect(-30 * s, 16 * s, 16 * s, 16 * s);
  ctx.fillStyle = "#22262f";
  ctx.fillRect(-26 * s, 20 * s, 8 * s, 8 * s);
  ctx.restore();
}

export const ITEM_DRAW = {
  screwdriver: drawScrewdriver,
  battery: drawBattery,
  ironKey: drawIronKey,
  oilCan: drawOilCan,
  crank: drawCrank,
  crystalKey: drawCrystalKey,
};

// The six dial symbols, drawn as simple celestial glyphs.
export function drawSymbol(ctx, symbol, cx, cy, s, color = "#f2d492") {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  if (symbol === "moon") {
    ctx.beginPath();
    ctx.arc(0, 0, 16 * s, Math.PI * 0.35, Math.PI * 1.65);
    ctx.arc(9 * s, 0, 13 * s, Math.PI * 1.55, Math.PI * 0.45, true);
    ctx.closePath();
    ctx.fill();
  } else if (symbol === "star") {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 18 * s : 7.5 * s;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  } else if (symbol === "comet") {
    ctx.beginPath();
    ctx.arc(9 * s, -9 * s, 8 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 4 * s;
    ctx.lineCap = "round";
    for (const [dx, dy] of [[-20, 8], [-14, 16], [-22, -2]]) {
      ctx.beginPath();
      ctx.moveTo(4 * s, -4 * s);
      ctx.lineTo(dx * s, dy * s);
      ctx.stroke();
    }
  } else if (symbol === "sun") {
    ctx.beginPath();
    ctx.arc(0, 0, 10 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 4 * s;
    ctx.lineCap = "round";
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 14 * s, Math.sin(a) * 14 * s);
      ctx.lineTo(Math.cos(a) * 20 * s, Math.sin(a) * 20 * s);
      ctx.stroke();
    }
  } else if (symbol === "key") {
    ctx.lineWidth = 5 * s;
    ctx.beginPath();
    ctx.arc(-8 * s, -8 * s, 8 * s, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-2 * s, -2 * s);
    ctx.lineTo(14 * s, 14 * s);
    ctx.moveTo(8 * s, 8 * s);
    ctx.lineTo(14 * s, 4 * s);
    ctx.moveTo(12 * s, 12 * s);
    ctx.lineTo(18 * s, 8 * s);
    ctx.stroke();
  } else if (symbol === "wave") {
    ctx.lineWidth = 5 * s;
    ctx.lineCap = "round";
    for (const dy of [-8, 6]) {
      ctx.beginPath();
      for (let x = -20; x <= 20; x += 2) {
        const y = dy * s + Math.sin((x / 20) * Math.PI * 1.6) * 5 * s;
        if (x === -20) ctx.moveTo(x * s, y); else ctx.lineTo(x * s, y);
      }
      ctx.stroke();
    }
  }
  ctx.restore();
}
