// draw-panels.js — close-up panels over the room: the safe's keypad,
// the cabinet's three symbol wheels, the verse book, the desk note and
// the dead clock. Geometry is exported so main.js hit-tests exactly
// what is drawn.

import { W, H, TOP_BAR, ROOM_BOTTOM } from "./hotspots.js";
import { DIAL_SYMBOLS } from "./state.js";
import { roundRect, drawSymbol } from "./draw-items.js";
import { wrapText } from "./draw-room.js";

const INK = "#e8eefb";
const DIM = "#9db1d8";
const GOLD = "#f2d492";

export const PANEL = { x: 390, y: 118, w: 500, h: 452 };
export const CLOSE_BTN = { x: PANEL.x + PANEL.w - 52, y: PANEL.y + 14, w: 38, h: 38 };

export const KEYPAD_KEYS = [];
for (let r = 0; r < 4; r++) {
  for (let c = 0; c < 3; c++) {
    const label = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⏎"][r * 3 + c];
    KEYPAD_KEYS.push({
      label,
      x: PANEL.x + 118 + c * 92,
      y: PANEL.y + 186 + r * 58,
      w: 80,
      h: 50,
    });
  }
}

export const DIAL_WHEELS = [0, 1, 2].map((i) => ({
  cx: PANEL.x + 110 + i * 140,
  cy: PANEL.y + 218,
  r: 58,
}));
export const DIAL_TRY = { x: PANEL.x + 150, y: PANEL.y + 330, w: 200, h: 54 };

function text(ctx, str, x, y, size, color = INK, align = "center", bold = false) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? "bold " : ""}${size}px Georgia, "Times New Roman", serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}

function panelShell(ctx, title, subtitle) {
  ctx.fillStyle = "rgba(5,8,18,0.66)";
  ctx.fillRect(0, TOP_BAR, W, ROOM_BOTTOM - TOP_BAR);
  const p = PANEL;
  const grad = ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
  grad.addColorStop(0, "#232f52");
  grad.addColorStop(1, "#141d38");
  ctx.fillStyle = grad;
  roundRect(ctx, p.x, p.y, p.w, p.h, 18); ctx.fill();
  ctx.strokeStyle = "rgba(242,212,146,0.65)";
  ctx.lineWidth = 2.5;
  roundRect(ctx, p.x, p.y, p.w, p.h, 18); ctx.stroke();
  text(ctx, title, p.x + p.w / 2, p.y + 42, 27, INK, "center", true);
  if (subtitle) text(ctx, subtitle, p.x + p.w / 2, p.y + 76, 16, DIM);
  // close button
  const c = CLOSE_BTN;
  ctx.fillStyle = "#33415e";
  roundRect(ctx, c.x, c.y, c.w, c.h, 10); ctx.fill();
  text(ctx, "✕", c.x + c.w / 2, c.y + c.h / 2 + 1, 19, INK, "center", true);
  text(ctx, "Esc to close", p.x + p.w / 2, p.y + p.h - 20, 13.5, DIM);
}

function drawKeypad(ctx, state, now) {
  panelShell(ctx, "Keypad Safe", "Four digits. The room knows them — a note, a clock.");
  const p = PANEL;
  const shake = now < state.keypadShakeUntil
    ? Math.sin(now / 28) * 7 : 0;
  ctx.save();
  ctx.translate(shake, 0);
  // display
  ctx.fillStyle = "#0a2016";
  roundRect(ctx, p.x + 118, p.y + 104, 264, 62, 10); ctx.fill();
  ctx.strokeStyle = "#2e7d4f";
  ctx.lineWidth = 2.5;
  roundRect(ctx, p.x + 118, p.y + 104, 264, 62, 10); ctx.stroke();
  const shown = state.keypadEntry.padEnd(4, "·").split("").join("  ");
  text(ctx, shown, p.x + p.w / 2, p.y + 136, 36, "#7dffb0", "center", true);
  for (const key of KEYPAD_KEYS) {
    const isEnter = key.label === "⏎";
    const isClear = key.label === "C";
    ctx.fillStyle = isEnter ? "#2e7d4f" : isClear ? "#6e2f35" : "#33415e";
    roundRect(ctx, key.x, key.y, key.w, key.h, 10); ctx.fill();
    ctx.strokeStyle = "rgba(160,185,235,0.45)";
    ctx.lineWidth = 1.6;
    roundRect(ctx, key.x, key.y, key.w, key.h, 10); ctx.stroke();
    text(ctx, isEnter ? "OPEN" : key.label, key.x + key.w / 2, key.y + key.h / 2,
      isEnter ? 19 : 25, "#ffffff", "center", true);
  }
  ctx.restore();
}

function drawDial(ctx, state, now) {
  panelShell(ctx, "Symbol-Dial Cabinet", "Click a wheel to turn it. Then pull the handle.");
  const shake = now < state.dialShakeUntil ? Math.sin(now / 28) * 6 : 0;
  ctx.save();
  ctx.translate(shake, 0);
  DIAL_WHEELS.forEach((wheel, i) => {
    const symbol = DIAL_SYMBOLS[state.dialWheels[i]];
    const grad = ctx.createRadialGradient(wheel.cx - 16, wheel.cy - 18, 8, wheel.cx, wheel.cy, wheel.r);
    grad.addColorStop(0, "#4c5f8a");
    grad.addColorStop(1, "#232f52");
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(wheel.cx, wheel.cy, wheel.r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(wheel.cx, wheel.cy, wheel.r, 0, Math.PI * 2); ctx.stroke();
    // tick marks
    ctx.strokeStyle = "rgba(242,212,146,0.55)";
    ctx.lineWidth = 2.5;
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3 - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(wheel.cx + Math.cos(a) * (wheel.r - 9), wheel.cy + Math.sin(a) * (wheel.r - 9));
      ctx.lineTo(wheel.cx + Math.cos(a) * (wheel.r - 2), wheel.cy + Math.sin(a) * (wheel.r - 2));
      ctx.stroke();
    }
    if (state.dialFocus === i) {
      ctx.strokeStyle = "rgba(125,255,176,0.85)";
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.arc(wheel.cx, wheel.cy, wheel.r + 9, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
    drawSymbol(ctx, symbol, wheel.cx, wheel.cy, 1.55);
    text(ctx, symbol.toUpperCase(), wheel.cx, wheel.cy + wheel.r + 22, 15, GOLD, "center", true);
    // turn arrows
    text(ctx, "↻", wheel.cx, wheel.cy - wheel.r - 18, 22, DIM);
  });
  ctx.restore();
  const t = DIAL_TRY;
  ctx.fillStyle = "#2e7d4f";
  roundRect(ctx, t.x, t.y, t.w, t.h, 27); ctx.fill();
  text(ctx, "Pull the handle", t.x + t.w / 2, t.y + t.h / 2, 20, "#ffffff", "center", true);
}

function drawBook(ctx) {
  panelShell(ctx, "Verses for Night Watchers", "The green book falls open at a marked page.");
  const p = PANEL;
  ctx.fillStyle = "#f3ead2";
  roundRect(ctx, p.x + 56, p.y + 104, p.w - 112, 288, 8); ctx.fill();
  ctx.strokeStyle = "rgba(122,92,34,0.6)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(p.x + p.w / 2, p.y + 112);
  ctx.lineTo(p.x + p.w / 2, p.y + 384);
  ctx.stroke();
  const verse = [
    "First the Moon climbs, silver and slow,",
    "then the wandering Star takes her glow,",
    "last the Comet, with fire in her hair —",
    "turn them in order, and open what's there.",
  ];
  verse.forEach((line, i) => {
    text(ctx, line, p.x + p.w / 2, p.y + 152 + i * 36, 19.5, "#3a2c16");
  });
  drawSymbol(ctx, "moon", p.x + 150, p.y + 330, 1.0, "#7a5c22");
  text(ctx, "→", p.x + 205, p.y + 330, 24, "#7a5c22");
  drawSymbol(ctx, "star", p.x + 250, p.y + 330, 1.0, "#7a5c22");
  text(ctx, "→", p.x + 305, p.y + 330, 24, "#7a5c22");
  drawSymbol(ctx, "comet", p.x + 352, p.y + 330, 1.0, "#7a5c22");
}

function drawNote(ctx) {
  panelShell(ctx, "A Note in the Drawer", "Careful handwriting, recently inked.");
  const p = PANEL;
  ctx.save();
  ctx.translate(p.x + p.w / 2, p.y + 248);
  ctx.rotate(-0.02);
  ctx.fillStyle = "#f3ead2";
  roundRect(ctx, -190, -140, 380, 280, 6); ctx.fill();
  ctx.strokeStyle = "rgba(122,92,34,0.5)";
  ctx.lineWidth = 2;
  roundRect(ctx, -190, -140, 380, 280, 6); ctx.stroke();
  const lines = [
    "If you are reading this, the door",
    "has done its trick again. Sorry.",
    "",
    "The safe keeps the hour",
    "the clock died.",
    "",
    "— M., who owes you a ladder",
  ];
  lines.forEach((line, i) => {
    text(ctx, line, 0, -104 + i * 34, 21, "#3a2c16");
  });
  ctx.fillStyle = "#8e2f3a";
  ctx.beginPath(); ctx.arc(140, 104, 17, 0, Math.PI * 2); ctx.fill();
  drawSymbol(ctx, "moon", 140, 104, 0.5, "#f3d9dc");
  ctx.restore();
}

function drawClockPanel(ctx) {
  panelShell(ctx, "The Wall Clock", "Dead. The pendulum hangs where it stopped.");
  const p = PANEL;
  const cx = p.x + p.w / 2, cy = p.y + 238;
  ctx.fillStyle = "#f3ead2";
  ctx.beginPath(); ctx.arc(cx, cy, 118, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#8a6a35";
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.arc(cx, cy, 118, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ctx.strokeStyle = "#4a3a22";
    ctx.lineWidth = i % 3 === 0 ? 6 : 3;
    ctx.beginPath();
    ctx.moveTo(cx + Math.sin(a) * 96, cy - Math.cos(a) * 96);
    ctx.lineTo(cx + Math.sin(a) * 110, cy - Math.cos(a) * 110);
    ctx.stroke();
    text(ctx, String(i === 0 ? 12 : i), cx + Math.sin(a) * 78, cy - Math.cos(a) * 78,
      21, "#4a3a22", "center", true);
  }
  const hourA = ((11 + 47 / 60) / 12) * Math.PI * 2;
  const minA = (47 / 60) * Math.PI * 2;
  ctx.strokeStyle = "#2a2013";
  ctx.lineCap = "round";
  ctx.lineWidth = 11;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(hourA) * 58, cy - Math.cos(hourA) * 58);
  ctx.stroke();
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.sin(minA) * 90, cy - Math.cos(minA) * 90);
  ctx.stroke();
  ctx.fillStyle = "#8a6a35";
  ctx.beginPath(); ctx.arc(cx, cy, 9, 0, Math.PI * 2); ctx.fill();
  text(ctx, "frozen at 11:47", cx, cy + 152, 22, GOLD, "center", true);
}

export function drawPanel(ctx, state, now) {
  if (!state.panel) return;
  if (state.panel === "keypad") drawKeypad(ctx, state, now);
  else if (state.panel === "dial") drawDial(ctx, state, now);
  else if (state.panel === "book") drawBook(ctx);
  else if (state.panel === "note") drawNote(ctx);
  else if (state.panel === "clock") drawClockPanel(ctx);
}

export { wrapText };
