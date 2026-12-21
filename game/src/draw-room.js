// draw-room.js — paints the observatory: one room, one frame. Wall,
// window and moon, bookshelf, dial cabinet, dead clock, painting, desk,
// safe, telescope with its moonbeam, vent, double-key door, inventory
// strip, message line, intro and escape overlays. Pure canvas paths.

import { BOX, W, H, TOP_BAR, ROOM_BOTTOM, INV, BUTTONS } from "./hotspots.js";
import { ITEMS, elapsedSec, formatClock, locksOpened } from "./state.js";
import { roundRect, ITEM_DRAW, drawSymbol } from "./draw-items.js";

const INK = "#e8eefb";
const DIM = "#9db1d8";
const GOLD = "#f2d492";

function text(ctx, str, x, y, size, color = INK, align = "left", bold = false) {
  ctx.fillStyle = color;
  ctx.font = `${bold ? "bold " : ""}${size}px Georgia, "Times New Roman", serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}

// Deterministic pseudo-random for stars and book spines, so every frame
// of the room is the same room.
function seeded(n) {
  let s = n * 2654435761 % 4294967296;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

function drawWallAndFloor(ctx, now) {
  const wall = ctx.createLinearGradient(0, TOP_BAR, 0, ROOM_BOTTOM);
  wall.addColorStop(0, "#26335c");
  wall.addColorStop(0.7, "#1c2747");
  wall.addColorStop(1, "#141c36");
  ctx.fillStyle = wall;
  ctx.fillRect(0, TOP_BAR, W, ROOM_BOTTOM - TOP_BAR);
  // wall panels
  ctx.strokeStyle = "rgba(140,165,220,0.13)";
  ctx.lineWidth = 2;
  for (let x = 80; x < W; x += 160) {
    ctx.strokeRect(x, TOP_BAR + 26, 128, 400);
  }
  // wainscot + floor
  ctx.fillStyle = "#2c2118";
  ctx.fillRect(0, 520, W, 14);
  const floor = ctx.createLinearGradient(0, 534, 0, ROOM_BOTTOM);
  floor.addColorStop(0, "#4a3520");
  floor.addColorStop(1, "#2e2013");
  ctx.fillStyle = floor;
  ctx.fillRect(0, 534, W, ROOM_BOTTOM - 534);
  ctx.strokeStyle = "rgba(0,0,0,0.35)";
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 9; i++) {
    const y = 542 + i * 9;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  // rug
  const r = BOX.rug;
  ctx.fillStyle = "#5e2436";
  roundRect(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
  ctx.strokeStyle = "#c9a35c";
  ctx.lineWidth = 2.5;
  roundRect(ctx, r.x + 8, r.y + 6, r.w - 16, r.h - 12, 8); ctx.stroke();
  ctx.strokeStyle = "rgba(201,163,92,0.55)";
  for (let x = r.x + 40; x < r.x + r.w - 20; x += 44) {
    ctx.beginPath();
    ctx.moveTo(x, r.y + r.h / 2 - 9);
    ctx.lineTo(x + 11, r.y + r.h / 2);
    ctx.lineTo(x, r.y + r.h / 2 + 9);
    ctx.lineTo(x - 11, r.y + r.h / 2);
    ctx.closePath(); ctx.stroke();
  }
  // drifting dust in the lamplight
  ctx.fillStyle = "rgba(240,225,190,0.35)";
  const rnd = seeded(7);
  for (let i = 0; i < 26; i++) {
    const x = rnd() * W;
    const y = TOP_BAR + 40 + ((rnd() * 480 + now / 90) % 480);
    ctx.beginPath(); ctx.arc(x, y, 1.3, 0, Math.PI * 2); ctx.fill();
  }
}

function drawWindow(ctx, now) {
  const b = BOX.window;
  ctx.fillStyle = "#0b1230";
  roundRect(ctx, b.x, b.y, b.w, b.h, 90); ctx.fill();
  ctx.save();
  roundRect(ctx, b.x, b.y, b.w, b.h, 90); ctx.clip();
  const sky = ctx.createLinearGradient(0, b.y, 0, b.y + b.h);
  sky.addColorStop(0, "#0a1030");
  sky.addColorStop(1, "#23386e");
  ctx.fillStyle = sky;
  ctx.fillRect(b.x, b.y, b.w, b.h);
  const rnd = seeded(42);
  for (let i = 0; i < 90; i++) {
    const x = b.x + rnd() * b.w, y = b.y + rnd() * b.h;
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(now / 700 + i));
    ctx.fillStyle = `rgba(255,248,220,${tw})`;
    ctx.fillRect(x, y, 2, 2);
  }
  // the fat moon
  const mx = b.x + b.w - 62, my = b.y + 64;
  const halo = ctx.createRadialGradient(mx, my, 8, mx, my, 86);
  halo.addColorStop(0, "rgba(250,240,200,0.55)");
  halo.addColorStop(1, "rgba(250,240,200,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(mx - 90, my - 90, 180, 180);
  ctx.fillStyle = "#f7ecc4";
  ctx.beginPath(); ctx.arc(mx, my, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(190,175,130,0.5)";
  for (const [dx, dy, r] of [[-12, -6, 7], [10, 12, 5], [14, -14, 4], [-4, 16, 4]]) {
    ctx.beginPath(); ctx.arc(mx + dx, my + dy, r, 0, Math.PI * 2); ctx.fill();
  }
  // hill silhouette
  ctx.fillStyle = "#101c3d";
  ctx.beginPath();
  ctx.moveTo(b.x, b.y + b.h);
  ctx.quadraticCurveTo(b.x + b.w * 0.4, b.y + b.h - 74, b.x + b.w, b.y + b.h - 34);
  ctx.lineTo(b.x + b.w, b.y + b.h);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  // frame + mullions
  ctx.strokeStyle = "#4a3520";
  ctx.lineWidth = 10;
  roundRect(ctx, b.x, b.y, b.w, b.h, 90); ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(b.x + b.w / 2, b.y + 6); ctx.lineTo(b.x + b.w / 2, b.y + b.h - 6);
  ctx.moveTo(b.x + 8, b.y + b.h / 2); ctx.lineTo(b.x + b.w - 8, b.y + b.h / 2);
  ctx.stroke();
}

function drawBookshelf(ctx, state) {
  const b = BOX.bookshelf;
  ctx.fillStyle = "#3a2a1a";
  roundRect(ctx, b.x, b.y, b.w, b.h, 6); ctx.fill();
  ctx.fillStyle = "#2a1e12";
  ctx.fillRect(b.x + 10, b.y + 10, b.w - 20, b.h - 20);
  const spineColors = ["#6e2f35", "#2f4a6e", "#3d5a3a", "#71562a", "#4a3566", "#7a4a21", "#33555a"];
  const rnd = seeded(11);
  for (let shelf = 0; shelf < 3; shelf++) {
    const sy = b.y + 22 + shelf * 104;
    let x = b.x + 18;
    while (x < b.x + b.w - 34) {
      const w = 16 + rnd() * 14;
      const h = 66 + rnd() * 16;
      const isVerseBook = shelf === 0 && x + w > BOX.book.x && x < BOX.book.x + BOX.book.w;
      if (!isVerseBook) {
        ctx.fillStyle = spineColors[Math.floor(rnd() * spineColors.length)];
        ctx.fillRect(x, sy + 84 - h, w - 3, h);
        ctx.fillStyle = "rgba(242,212,146,0.75)";
        ctx.fillRect(x + 2, sy + 84 - h + 8, w - 7, 2.5);
        ctx.fillRect(x + 2, sy + 84 - h + 16, w - 7, 2.5);
      }
      x += w;
    }
    ctx.fillStyle = "#4a3520";
    ctx.fillRect(b.x + 10, sy + 84, b.w - 20, 9);
  }
  // the green verse book, proud of its neighbours
  const bk = BOX.book;
  ctx.fillStyle = state.flags.bookRead ? "#2e6e4e" : "#35a06a";
  roundRect(ctx, bk.x, bk.y, bk.w, bk.h, 3); ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  roundRect(ctx, bk.x + 4, bk.y + 5, bk.w - 8, bk.h - 10, 2); ctx.stroke();
  drawSymbol(ctx, "moon", bk.x + bk.w / 2, bk.y + 20, 0.5);
  text(ctx, "VERSE", bk.x + bk.w / 2, bk.y + 46, 8.5, GOLD, "center", true);
  text(ctx, "BOOK", bk.x + bk.w / 2, bk.y + 60, 8.5, GOLD, "center", true);
}

function drawCabinet(ctx, state, now) {
  const b = BOX.cabinet;
  const open = state.flags.cabinetOpen;
  const t = open ? Math.min(1, (now - (state.anim.cabinet || 0)) / 600) : 0;
  ctx.fillStyle = "#33415e";
  roundRect(ctx, b.x, b.y, b.w, b.h, 8); ctx.fill();
  const cabIn = ctx.createLinearGradient(0, b.y, 0, b.y + b.h);
  cabIn.addColorStop(0, "#2c3a5c");
  cabIn.addColorStop(1, "#1a2338");
  ctx.fillStyle = cabIn;
  ctx.fillRect(b.x + 10, b.y + 10, b.w - 20, b.h - 20);
  ctx.fillStyle = "#42557a";
  ctx.fillRect(b.x + 12, b.y + b.h - 26, b.w - 24, 7);
  if (open) {
    if (!state.inventory.includes("oilCan") && !state.usedUp.includes("oilCan")) {
      ITEM_DRAW.oilCan(ctx, BOX.oilItem.x + 22, BOX.oilItem.y + 34, 0.95);
    }
    if (!state.inventory.includes("crank") && !state.usedUp.includes("crank")) {
      ITEM_DRAW.crank(ctx, BOX.crankItem.x + 28, BOX.crankItem.y + 34, 0.95);
    }
  }
  // two doors that swing wide
  const doorW = (b.w - 16) / 2;
  for (const side of [0, 1]) {
    const swing = t * doorW * 0.92;
    const x = side === 0 ? b.x + 8 - swing * 0.25 : b.x + b.w / 2 + swing * 0.25;
    const w = doorW - swing;
    if (w < 4) continue;
    ctx.fillStyle = "#42557a";
    roundRect(ctx, x, b.y + 8, w, b.h - 16, 5); ctx.fill();
    ctx.strokeStyle = "rgba(242,212,146,0.4)";
    ctx.lineWidth = 2;
    roundRect(ctx, x + 7, b.y + 16, Math.max(2, w - 14), b.h - 32, 4); ctx.stroke();
  }
  if (!open) {
    // the three symbol wheels, visible on the doors
    const shown = state.dialWheels;
    for (let i = 0; i < 3; i++) {
      const cx = b.x + b.w / 2 + (i - 1) * 44;
      const cy = b.y + 52;
      ctx.fillStyle = "#141c30";
      ctx.beginPath(); ctx.arc(cx, cy, 19, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(cx, cy, 19, 0, Math.PI * 2); ctx.stroke();
      drawSymbol(ctx, ["moon", "star", "comet", "sun", "key", "wave"][shown[i]], cx, cy, 0.62);
    }
    text(ctx, "three wheels, one verse", b.x + b.w / 2, b.y + 96, 13, DIM, "center");
    ctx.fillStyle = "#c9a35c";
    ctx.beginPath(); ctx.arc(b.x + b.w / 2, b.y + 122, 7, 0, Math.PI * 2); ctx.fill();
  }
}

function drawClock(ctx) {
  const b = BOX.clock;
  const cx = b.x + b.w / 2;
  ctx.fillStyle = "#3a2a1a";
  roundRect(ctx, b.x, b.y, b.w, b.h, 46); ctx.fill();
  ctx.fillStyle = "#f3ead2";
  ctx.beginPath(); ctx.arc(cx, b.y + 52, 40, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#8a6a35";
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(cx, b.y + 52, 40, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ctx.strokeStyle = "#4a3a22";
    ctx.lineWidth = i % 3 === 0 ? 3.5 : 1.8;
    ctx.beginPath();
    ctx.moveTo(cx + Math.sin(a) * 32, b.y + 52 - Math.cos(a) * 32);
    ctx.lineTo(cx + Math.sin(a) * 37, b.y + 52 - Math.cos(a) * 37);
    ctx.stroke();
  }
  // hands frozen at 11:47 — the clue in plain sight
  const hourA = ((11 + 47 / 60) / 12) * Math.PI * 2;
  const minA = (47 / 60) * Math.PI * 2;
  ctx.strokeStyle = "#2a2013";
  ctx.lineCap = "round";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx, b.y + 52);
  ctx.lineTo(cx + Math.sin(hourA) * 21, b.y + 52 - Math.cos(hourA) * 21);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, b.y + 52);
  ctx.lineTo(cx + Math.sin(minA) * 31, b.y + 52 - Math.cos(minA) * 31);
  ctx.stroke();
  ctx.fillStyle = "#8a6a35";
  ctx.beginPath(); ctx.arc(cx, b.y + 52, 4.5, 0, Math.PI * 2); ctx.fill();
  // dead pendulum, hanging still
  ctx.strokeStyle = "#c9a35c";
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, b.y + 96); ctx.lineTo(cx + 14, b.y + 132); ctx.stroke();
  ctx.fillStyle = "#c9a35c";
  ctx.beginPath(); ctx.arc(cx + 15, b.y + 136, 9, 0, Math.PI * 2); ctx.fill();
  text(ctx, "11:47", cx, b.y + b.h + 14, 15, GOLD, "center", true);
}

function drawPainting(ctx, state, now) {
  const b = BOX.painting;
  const moved = state.flags.paintingMoved;
  const t = moved ? Math.min(1, (now - (state.anim.painting || 0)) / 700) : 0;
  // the niche behind
  const niche = ctx.createLinearGradient(0, b.y, 0, b.y + b.h);
  niche.addColorStop(0, "#1a2444");
  niche.addColorStop(1, "#0d1428");
  ctx.fillStyle = niche;
  ctx.fillRect(b.x + 8, b.y + 8, b.w - 16, b.h - 16);
  ctx.strokeStyle = "rgba(242,212,146,0.5)";
  ctx.lineWidth = 2;
  ctx.strokeRect(b.x + 8, b.y + 8, b.w - 16, b.h - 16);
  ctx.fillStyle = "#2c2118";
  ctx.fillRect(b.x + 18, b.y + b.h - 34, b.w - 36, 8);
  if (moved && !state.inventory.includes("crystalKey") && !state.usedUp.includes("crystalKey")) {
    ITEM_DRAW.crystalKey(ctx, BOX.crystalItem.x + 28, BOX.crystalItem.y + 38, 1.15);
  }
  // the painting itself, swung open on its left hinge like a door,
  // foreshortened so it never covers the clock beside it
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.transform(1 - t * 0.8, t * 0.05, 0, 1, 0, 0);
  ctx.fillStyle = "#6e5226";
  roundRect(ctx, 0, 0, b.w, b.h, 4); ctx.fill();
  const art = ctx.createLinearGradient(0, 10, 0, b.h - 10);
  art.addColorStop(0, "#1d2c56");
  art.addColorStop(1, "#3d5a7a");
  ctx.fillStyle = art;
  ctx.fillRect(10, 10, b.w - 20, b.h - 20);
  ctx.fillStyle = "#f7ecc4";
  ctx.beginPath(); ctx.arc(b.w - 44, 38, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#16233f";
  ctx.beginPath();
  ctx.moveTo(10, b.h - 10);
  ctx.quadraticCurveTo(b.w * 0.45, b.h - 78, b.w - 10, b.h - 40);
  ctx.lineTo(b.w - 10, b.h - 10);
  ctx.closePath(); ctx.fill();
  // tiny observatory on the painted hill
  ctx.fillStyle = "#0d1730";
  ctx.fillRect(b.w * 0.42, b.h - 84, 26, 30);
  ctx.beginPath(); ctx.arc(b.w * 0.42 + 13, b.h - 84, 15, Math.PI, 0); ctx.fill();
  ctx.fillStyle = "#ffd97a";
  ctx.fillRect(b.w * 0.42 + 9, b.h - 70, 7, 9);
  ctx.restore();
  if (state.flags.telescopeTurned && !moved) {
    const pulse = 0.55 + 0.45 * Math.sin(now / 260);
    ctx.strokeStyle = `rgba(255,240,190,${pulse})`;
    ctx.lineWidth = 3;
    roundRect(ctx, b.x - 3, b.y - 3, b.w + 6, b.h + 6, 6); ctx.stroke();
  }
}

function drawDesk(ctx, state, now) {
  const d = BOX.desk;
  // desktop + legs
  ctx.fillStyle = "#5a4026";
  roundRect(ctx, d.x, d.y, d.w, 18, 4); ctx.fill();
  ctx.fillStyle = "#43301c";
  ctx.fillRect(d.x + 12, d.y + 18, 16, d.h - 18);
  ctx.fillRect(d.x + d.w - 28, d.y + 18, 16, d.h - 18);
  ctx.fillRect(d.x + 12, d.y + 118, d.w - 24, 12);
  // star charts on the desk
  ctx.save();
  ctx.translate(d.x + 196, d.y - 6);
  ctx.rotate(-0.06);
  ctx.fillStyle = "#e9dfc4";
  ctx.fillRect(-52, -8, 104, 16);
  ctx.fillStyle = "#33415e";
  const rnd = seeded(5);
  for (let i = 0; i < 14; i++) ctx.fillRect(-46 + rnd() * 92, -5 + rnd() * 10, 2.4, 2.4);
  ctx.restore();
  // the drawer
  const dr = BOX.drawer;
  const open = state.flags.drawerOpen;
  const t = open ? Math.min(1, (now - (state.anim.drawer || 0)) / 500) : 0;
  ctx.fillStyle = "#2a1e12";
  ctx.fillRect(dr.x - 4, dr.y - 4, dr.w + 8, dr.h + 8);
  if (open) {
    ctx.fillStyle = "#6e5232";
    ctx.fillRect(dr.x, dr.y + 10 + t * 6, dr.w, dr.h - 8);
    if (!state.inventory.includes("screwdriver") && !state.flags.ventOpen) {
      ITEM_DRAW.screwdriver(ctx, BOX.screwdriverItem.x + 46, BOX.screwdriverItem.y + 24, 0.8);
    }
    // the note, cream paper with a wax dot
    const n = BOX.noteItem;
    ctx.save();
    ctx.translate(n.x + n.w / 2, n.y + n.h / 2);
    ctx.rotate(0.08);
    ctx.fillStyle = "#f3ead2";
    ctx.fillRect(-n.w / 2, -n.h / 2, n.w, n.h);
    ctx.strokeStyle = "rgba(90,70,40,0.6)";
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-n.w / 2 + 7, -n.h / 2 + 12 + i * 10);
      ctx.lineTo(n.w / 2 - 7 - (i === 3 ? 14 : 0), -n.h / 2 + 12 + i * 10);
      ctx.stroke();
    }
    ctx.fillStyle = "#8e2f3a";
    ctx.beginPath(); ctx.arc(0, n.h / 2 - 9, 6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // drawer front, slid down-out when open
  const fy = dr.y + t * 34;
  ctx.fillStyle = "#6e5232";
  roundRect(ctx, dr.x, fy, dr.w, dr.h, 5); ctx.fill();
  ctx.strokeStyle = "rgba(242,212,146,0.45)";
  ctx.lineWidth = 2;
  roundRect(ctx, dr.x + 8, fy + 8, dr.w - 16, dr.h - 16, 4); ctx.stroke();
  ctx.fillStyle = "#c9a35c";
  ctx.beginPath(); ctx.arc(dr.x + dr.w / 2, fy + dr.h / 2, 7, 0, Math.PI * 2); ctx.fill();
  // oil lamp with a living flame
  const l = BOX.lamp;
  const flicker = 0.85 + 0.15 * Math.sin(now / 90) * Math.sin(now / 37);
  const glow = ctx.createRadialGradient(l.x + 28, l.y + 26, 4, l.x + 28, l.y + 26, 130 * flicker);
  glow.addColorStop(0, "rgba(255,196,96,0.42)");
  glow.addColorStop(1, "rgba(255,196,96,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(l.x - 110, l.y - 110, 280, 280);
  ctx.fillStyle = "#7a4a21";
  roundRect(ctx, l.x + 12, l.y + 52, 32, 20, 5); ctx.fill();
  ctx.fillStyle = "rgba(255,220,160,0.28)";
  roundRect(ctx, l.x + 16, l.y + 6, 24, 48, 10); ctx.fill();
  ctx.fillStyle = "#ffca6a";
  ctx.beginPath();
  ctx.ellipse(l.x + 28, l.y + 34, 6, 13 * flicker, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fff3d0";
  ctx.beginPath();
  ctx.ellipse(l.x + 28, l.y + 38, 3, 7 * flicker, 0, 0, Math.PI * 2);
  ctx.fill();
  // celestial globe beside the desk
  const g = BOX.globe;
  ctx.strokeStyle = "#8a6a35";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(g.x + g.w / 2, g.y + 74); ctx.lineTo(g.x + g.w / 2, g.y + 108);
  ctx.moveTo(g.x + 14, g.y + 112); ctx.lineTo(g.x + g.w - 14, g.y + 112);
  ctx.stroke();
  const globeGrad = ctx.createRadialGradient(g.x + 32, g.y + 26, 6, g.x + 46, g.y + 42, 46);
  globeGrad.addColorStop(0, "#3d5a8a");
  globeGrad.addColorStop(1, "#1c2c50");
  ctx.fillStyle = globeGrad;
  ctx.beginPath(); ctx.arc(g.x + g.w / 2, g.y + 40, 38, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(242,212,146,0.65)";
  ctx.lineWidth = 1.6;
  for (const ry of [14, 26, 36]) {
    ctx.beginPath(); ctx.ellipse(g.x + g.w / 2, g.y + 40, 38, ry, 0, 0, Math.PI * 2); ctx.stroke();
  }
  const rnd2 = seeded(9);
  ctx.fillStyle = "#ffeec0";
  for (let i = 0; i < 22; i++) {
    const a = rnd2() * Math.PI * 2, rr = rnd2() * 32;
    ctx.fillRect(g.x + g.w / 2 + Math.cos(a) * rr, g.y + 40 + Math.sin(a) * rr, 2, 2);
  }
}

function drawSafe(ctx, state, now) {
  const b = BOX.safe;
  const open = state.flags.safeOpen;
  const t = open ? Math.min(1, (now - (state.anim.safe || 0)) / 700) : 0;
  ctx.fillStyle = "#232a38";
  roundRect(ctx, b.x, b.y, b.w, b.h, 10); ctx.fill();
  const safeIn = ctx.createLinearGradient(0, b.y, 0, b.y + b.h);
  safeIn.addColorStop(0, "#2e3a50");
  safeIn.addColorStop(1, "#161c28");
  ctx.fillStyle = safeIn;
  ctx.fillRect(b.x + 10, b.y + 10, b.w - 20, b.h - 20);
  ctx.fillStyle = "#1e4632";
  ctx.fillRect(b.x + 14, b.y + b.h - 30, b.w - 28, 14);
  if (open && !state.inventory.includes("ironKey") && !state.flags.ironTurned) {
    ctx.fillStyle = "#1e4632";
    ctx.fillRect(b.x + 16, b.y + b.h - 34, b.w - 32, 18);
    ITEM_DRAW.ironKey(ctx, BOX.ironKeyItem.x + 29, BOX.ironKeyItem.y + 38, 1.05);
  }
  // the door, swung toward the viewer-left
  const doorW = (b.w - 12) * (1 - t * 0.82);
  ctx.fillStyle = "#39445c";
  roundRect(ctx, b.x + 6, b.y + 6, Math.max(6, doorW), b.h - 12, 8); ctx.fill();
  if (t < 0.6) {
    // keypad: dark until the battery wakes it
    const lit = state.flags.batteryFitted;
    ctx.fillStyle = lit ? "#0e2a1e" : "#0c0f16";
    roundRect(ctx, b.x + 26, b.y + 18, 52, 26, 4); ctx.fill();
    text(ctx, lit ? "• • • •" : "— — — —", b.x + 52, b.y + 32, 15,
      lit ? "#7dffb0" : "#4a5568", "center", true);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        ctx.fillStyle = lit ? "#5a6c8f" : "#2c3547";
        roundRect(ctx, b.x + 28 + c * 18, b.y + 52 + r * 18, 14, 14, 3); ctx.fill();
      }
    }
    ctx.fillStyle = "#c9a35c";
    ctx.beginPath(); ctx.arc(b.x + b.w - 26, b.y + b.h / 2, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#7a5c22";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(b.x + b.w - 26, b.y + b.h / 2 - 14);
    ctx.lineTo(b.x + b.w - 26, b.y + b.h / 2 + 14);
    ctx.stroke();
  }
  text(ctx, open ? "safe — open" : "keypad safe", b.x + b.w / 2, b.y + b.h + 10, 13, DIM, "center");
}

function drawTelescope(ctx, state, now) {
  const f = state.flags;
  const pivotX = 806, pivotY = 468;
  // moonbeam first, behind the tube, over the room
  if (f.telescopeTurned) {
    const t = Math.min(1, (now - (state.anim.beam || 0)) / 900);
    const targetX = BOX.painting.x + BOX.painting.w / 2;
    const targetY = BOX.painting.y + BOX.painting.h / 2;
    const lensX = 902, lensY = 330;
    const grad = ctx.createLinearGradient(lensX, lensY, targetX, targetY);
    grad.addColorStop(0, `rgba(255,246,205,${0.5 * t})`);
    grad.addColorStop(1, `rgba(255,246,205,${0.16 * t})`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(lensX, lensY - 16);
    ctx.lineTo(targetX + 70, targetY - 58);
    ctx.lineTo(targetX + 70, targetY + 58);
    ctx.lineTo(lensX, lensY + 16);
    ctx.closePath(); ctx.fill();
    const pool = ctx.createRadialGradient(targetX, targetY, 4, targetX, targetY, 110);
    pool.addColorStop(0, `rgba(255,244,196,${0.4 * t})`);
    pool.addColorStop(1, "rgba(255,244,196,0)");
    ctx.fillStyle = pool;
    ctx.fillRect(targetX - 115, targetY - 115, 230, 230);
  }
  // tripod
  ctx.strokeStyle = "#4a3520";
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  for (const [fx, fy] of [[716, 602], [806, 610], [896, 602]]) {
    ctx.beginPath(); ctx.moveTo(pivotX, pivotY); ctx.lineTo(fx, fy); ctx.stroke();
  }
  ctx.strokeStyle = "#6e5232";
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(742, 552); ctx.lineTo(870, 552); ctx.stroke();
  // mount + crank socket
  ctx.fillStyle = "#565e70";
  ctx.beginPath(); ctx.arc(pivotX, pivotY, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#39404f";
  ctx.beginPath(); ctx.arc(pivotX, pivotY, 15, 0, Math.PI * 2); ctx.fill();
  if (f.crankFitted) {
    const spin = f.telescopeTurned ? Math.min(1, (now - (state.anim.beam || 0)) / 900) * Math.PI * 4 : 0.7;
    ctx.save();
    ctx.translate(pivotX + 30, pivotY + 6);
    ctx.rotate(spin);
    ctx.strokeStyle = "#9aa3b5";
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(26, 0); ctx.lineTo(26, 18); ctx.stroke();
    ctx.fillStyle = "#8a5a2b";
    roundRect(ctx, 18, 14, 30, 13, 6); ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = "#22262f";
    ctx.fillRect(pivotX + 22, pivotY - 2, 14, 14);
  }
  if (f.mountOiled && !f.telescopeTurned) {
    ctx.fillStyle = "rgba(255,220,140,0.85)";
    ctx.beginPath(); ctx.arc(pivotX - 14, pivotY - 18, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  // the brass tube, angled at the window; swings a touch when turned
  const swing = f.telescopeTurned ? Math.min(1, (now - (state.anim.beam || 0)) / 900) : 0;
  ctx.save();
  ctx.translate(pivotX, pivotY - 26);
  ctx.rotate(-0.62 + swing * 0.1);
  const brass = ctx.createLinearGradient(0, -26, 0, 26);
  brass.addColorStop(0, "#e8c476");
  brass.addColorStop(0.5, "#b98d42");
  brass.addColorStop(1, "#7a5c22");
  ctx.fillStyle = brass;
  roundRect(ctx, -118, -24, 252, 48, 20); ctx.fill();
  ctx.fillStyle = "#8a6a35";
  for (const x of [-92, -30, 44, 104]) ctx.fillRect(x, -27, 13, 54);
  ctx.fillStyle = "#a8e6ff";
  ctx.beginPath(); ctx.ellipse(136, 0, 9, 21, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.beginPath(); ctx.ellipse(133, -7, 3.5, 8, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#39404f";
  roundRect(ctx, -146, -11, 30, 22, 6); ctx.fill();
  ctx.restore();
  text(ctx, "the great telescope", pivotX, 608, 13, DIM, "center");
}

function drawVent(ctx, state, now) {
  const b = BOX.vent;
  const open = state.flags.ventOpen;
  const t = open ? Math.min(1, (now - (state.anim.vent || 0)) / 500) : 0;
  ctx.fillStyle = "#10182c";
  roundRect(ctx, b.x, b.y, b.w, b.h, 6); ctx.fill();
  if (open && !state.inventory.includes("battery") && !state.flags.batteryFitted) {
    ITEM_DRAW.battery(ctx, BOX.batteryItem.x + 30, BOX.batteryItem.y + 30, 0.95);
  }
  // cover, dropped and leaning once unscrewed
  ctx.save();
  ctx.translate(b.x + b.w / 2, b.y + b.h / 2 + t * 44);
  ctx.rotate(t * 0.16);
  ctx.fillStyle = "#4c5a78";
  roundRect(ctx, -b.w / 2, -b.h / 2, b.w, b.h, 6); ctx.fill();
  ctx.strokeStyle = "rgba(10,14,26,0.55)";
  ctx.lineWidth = 5;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-b.w / 2 + 14, -b.h / 2 + 20 + i * 18);
    ctx.lineTo(b.w / 2 - 14, -b.h / 2 + 20 + i * 18);
    ctx.stroke();
  }
  if (!open) {
    ctx.fillStyle = "#d9dde6";
    for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const sx = dx * (b.w / 2 - 11), sy = dy * (b.h / 2 - 11);
      ctx.beginPath(); ctx.arc(sx, sy, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#565e70";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(sx - 4, sy); ctx.lineTo(sx + 4, sy); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawDoor(ctx, state, now) {
  const b = BOX.door;
  const f = state.flags;
  const openT = state.escaped ? Math.min(1, (now - (state.anim.door || 0)) / 1200) : 0;
  ctx.fillStyle = "#2c2118";
  roundRect(ctx, b.x - 8, b.y - 8, b.w + 16, b.h + 8, 8); ctx.fill();
  if (openT > 0) {
    const light = ctx.createLinearGradient(b.x, 0, b.x + b.w, 0);
    light.addColorStop(0, "#ffeec0");
    light.addColorStop(1, "#9db8e8");
    ctx.fillStyle = light;
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.fillStyle = "#f7ecc4";
    ctx.beginPath(); ctx.arc(b.x + b.w - 34, b.y + 70, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2c4a6e";
    ctx.beginPath();
    ctx.moveTo(b.x, b.y + b.h);
    ctx.quadraticCurveTo(b.x + b.w * 0.5, b.y + b.h - 90, b.x + b.w, b.y + b.h - 40);
    ctx.lineTo(b.x + b.w, b.y + b.h);
    ctx.closePath(); ctx.fill();
  }
  const doorW = b.w * (1 - openT * 0.88);
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.transform(1 - openT * 0.3, 0, 0, 1, 0, 0);
  const wood = ctx.createLinearGradient(0, 0, doorW, 0);
  wood.addColorStop(0, "#5a4026");
  wood.addColorStop(1, "#43301c");
  ctx.fillStyle = wood;
  ctx.fillRect(0, 0, doorW, b.h);
  ctx.strokeStyle = "rgba(0,0,0,0.4)";
  ctx.lineWidth = 2;
  for (let x = 24; x < doorW; x += 30) {
    ctx.beginPath(); ctx.moveTo(x, 6); ctx.lineTo(x, b.h - 6); ctx.stroke();
  }
  ctx.strokeStyle = "rgba(201,163,92,0.5)";
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 22, Math.max(4, doorW - 28), 150);
  ctx.strokeRect(14, 300, Math.max(4, doorW - 28), 150);
  ctx.restore();
  if (openT < 0.5) {
    // two keyholes: iron above, crystal below
    const kx = b.x + 34;
    for (const [ky, turned, label, metal] of [
      [b.y + 196, f.ironTurned, "IRON", "#3a3f4a"],
      [b.y + 262, f.crystalTurned, "CRYSTAL", "#a8e6ff"],
    ]) {
      ctx.fillStyle = "#c9a35c";
      ctx.beginPath(); ctx.arc(kx, ky, 17, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = turned ? "#7dffb0" : "#14100a";
      ctx.beginPath(); ctx.arc(kx, ky - 4, 6, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(kx - 3.5, ky - 2, 7, 13);
      if (turned) {
        ctx.strokeStyle = "#2e7d4f";
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(kx - 24, ky + 16); ctx.lineTo(kx - 17, ky + 23); ctx.lineTo(kx - 6, ky + 9);
        ctx.stroke();
      }
      text(ctx, label, kx + 26, ky, 12, metal === "#a8e6ff" ? "#cfeeff" : DIM, "left", true);
    }
    ctx.fillStyle = "#c9a35c";
    ctx.beginPath(); ctx.arc(b.x + b.w - 26, b.y + 230, 11, 0, Math.PI * 2); ctx.fill();
  }
}

function drawTopBar(ctx, state, now, soundOn) {
  ctx.fillStyle = "#0d1428";
  ctx.fillRect(0, 0, W, TOP_BAR);
  ctx.strokeStyle = "rgba(140,165,220,0.35)";
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(0, TOP_BAR); ctx.lineTo(W, TOP_BAR); ctx.stroke();
  drawSymbol(ctx, "moon", 34, TOP_BAR / 2, 0.8);
  text(ctx, "The Astronomer's Observatory", 62, TOP_BAR / 2, 21, INK, "left", true);
  text(ctx, `⏱ ${formatClock(elapsedSec(state, now))}`, 470, TOP_BAR / 2, 19, GOLD, "left", true);
  // three lock pips
  const opened = locksOpened(state);
  const labels = ["safe", "cabinet", "door"];
  for (let i = 0; i < 3; i++) {
    const x = 600 + i * 118;
    ctx.fillStyle = i < opened ? "#2e7d4f" : "#26335c";
    roundRect(ctx, x, 12, 106, 30, 15); ctx.fill();
    text(ctx, `${i < opened ? "✓" : "🔒"} ${labels[i]}`, x + 53, 27, 14,
      i < opened ? "#d8ffe4" : DIM, "center", true);
  }
  for (const [id, b] of Object.entries(BUTTONS)) {
    ctx.fillStyle = "#1c2747";
    roundRect(ctx, b.x, b.y, b.w, b.h, 8); ctx.fill();
    ctx.strokeStyle = "rgba(140,165,220,0.5)";
    ctx.lineWidth = 1.5;
    roundRect(ctx, b.x, b.y, b.w, b.h, 8); ctx.stroke();
    const label = id === "sound" ? (soundOn ? "Sound on" : "Sound off") : b.label;
    text(ctx, label, b.x + b.w / 2, b.y + b.h / 2, 14, INK, "center", true);
  }
}

function drawInventory(ctx, state, hoverSlot) {
  ctx.fillStyle = "#0d1428";
  ctx.fillRect(0, ROOM_BOTTOM, W, H - ROOM_BOTTOM);
  ctx.strokeStyle = "rgba(140,165,220,0.35)";
  ctx.beginPath(); ctx.moveTo(0, ROOM_BOTTOM); ctx.lineTo(W, ROOM_BOTTOM); ctx.stroke();
  text(ctx, "INVENTORY", 28, ROOM_BOTTOM + 30, 15, GOLD, "left", true);
  if (state.selected) {
    text(ctx, `${ITEMS[state.selected].name} selected —`, 28, ROOM_BOTTOM + 50, 13, DIM, "left");
    text(ctx, "click where to use it", 28, ROOM_BOTTOM + 68, 13, DIM, "left");
  } else {
    text(ctx, "click an item to select it,", 28, ROOM_BOTTOM + 50, 13, DIM, "left");
    text(ctx, "or just click the room", 28, ROOM_BOTTOM + 68, 13, DIM, "left");
  }
  for (let i = 0; i < INV.count; i++) {
    const x = INV.x + i * (INV.slot + INV.gap);
    const item = state.inventory[i];
    const selected = item && state.selected === item;
    ctx.fillStyle = selected ? "#2c4a3a" : "#16203c";
    roundRect(ctx, x, INV.y, INV.slot, INV.slot, 10); ctx.fill();
    ctx.strokeStyle = selected ? "#7dffb0" : hoverSlot === i && item ? GOLD : "rgba(140,165,220,0.4)";
    ctx.lineWidth = selected ? 3 : 1.8;
    roundRect(ctx, x, INV.y, INV.slot, INV.slot, 10); ctx.stroke();
    if (item) {
      ITEM_DRAW[item](ctx, x + INV.slot / 2, INV.y + 30, 0.72);
      text(ctx, ITEMS[item].name, x + INV.slot / 2, INV.y + INV.slot - 9, 11.5, INK, "center", true);
    }
  }
  // message line, right of the slots
  const mx = INV.x + INV.count * (INV.slot + INV.gap) + 16;
  const colors = { info: INK, good: "#a8ffc4", bad: "#ffb3a8", clue: "#ffe9a8" };
  ctx.fillStyle = "rgba(22,32,60,0.85)";
  roundRect(ctx, mx, INV.y, W - mx - 18, INV.slot, 10); ctx.fill();
  ctx.strokeStyle = "rgba(140,165,220,0.35)";
  roundRect(ctx, mx, INV.y, W - mx - 18, INV.slot, 10); ctx.stroke();
  wrapText(ctx, state.message, mx + 14, INV.y + 20, W - mx - 46, 21, 16.5,
    colors[state.messageKind] || INK);
}

export function wrapText(ctx, str, x, y, maxWidth, lineHeight, size, color) {
  ctx.fillStyle = color;
  ctx.font = `${size}px Georgia, "Times New Roman", serif`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  const words = str.split(" ");
  let line = "", ly = y;
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, ly);
      line = word;
      ly += lineHeight;
    } else line = trial;
  }
  if (line) ctx.fillText(line, x, ly);
  return ly;
}

function drawHover(ctx, hover, mouse) {
  if (!hover) return;
  const b = hover.box;
  ctx.strokeStyle = "rgba(255,233,168,0.9)";
  ctx.lineWidth = 2.5;
  ctx.setLineDash([7, 5]);
  roundRect(ctx, b.x - 3, b.y - 3, b.w + 6, b.h + 6, 8);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = "bold 15px Georgia, serif";
  const w = ctx.measureText(hover.label).width + 22;
  const x = Math.min(W - w - 8, Math.max(8, mouse.x - w / 2));
  const y = Math.max(TOP_BAR + 8, mouse.y - 44);
  ctx.fillStyle = "rgba(10,15,32,0.92)";
  roundRect(ctx, x, y, w, 30, 8); ctx.fill();
  ctx.strokeStyle = "rgba(242,212,146,0.7)";
  ctx.lineWidth = 1.5;
  roundRect(ctx, x, y, w, 30, 8); ctx.stroke();
  text(ctx, hover.label, x + w / 2, y + 15, 15, "#ffe9a8", "center", true);
}

function drawToast(ctx, state, now) {
  if (!state.toast || now > state.toast.until) return;
  const remain = state.toast.until - now;
  const alpha = Math.min(1, remain / 500);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = "bold 19px Georgia, serif";
  const w = ctx.measureText(state.toast.text).width + 44;
  const x = (W - w) / 2, y = TOP_BAR + 18;
  ctx.fillStyle = "rgba(18,44,32,0.94)";
  roundRect(ctx, x, y, w, 42, 21); ctx.fill();
  ctx.strokeStyle = "#7dffb0";
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, 42, 21); ctx.stroke();
  text(ctx, `✦ ${state.toast.text}`, W / 2, y + 21, 19, "#d8ffe4", "center", true);
  ctx.restore();
}

function drawIntro(ctx, now) {
  ctx.fillStyle = "rgba(6,9,20,0.62)";
  ctx.fillRect(0, TOP_BAR, W, ROOM_BOTTOM - TOP_BAR);
  const cx = W / 2;
  drawSymbol(ctx, "moon", cx - 150, 196, 1.5);
  drawSymbol(ctx, "star", cx + 150, 196, 1.3);
  text(ctx, "The Astronomer's Observatory", cx, 200, 46, INK, "center", true);
  text(ctx, "an escape room in one room, three locks deep", cx, 240, 19, GOLD, "center");
  const lines = [
    "Midnight. The hilltop observatory door has shut behind you —",
    "two keyholes, iron and crystal, and no key in your pocket.",
    "Search the room. The clues chain: a drawer, a vent, a dead clock,",
    "a verse, a telescope, and the moon itself.",
  ];
  lines.forEach((line, i) => text(ctx, line, cx, 292 + i * 28, 18.5, INK, "center"));
  const pulse = 0.75 + 0.25 * Math.sin(now / 380);
  ctx.save();
  ctx.globalAlpha = pulse;
  ctx.fillStyle = "#2e7d4f";
  roundRect(ctx, cx - 130, 428, 260, 56, 28); ctx.fill();
  ctx.restore();
  text(ctx, "Click to begin", cx, 456, 23, "#ffffff", "center", true);
  text(ctx, "Mouse or touch · H for a hint · Esc closes a panel · R restarts", cx, 516, 15, DIM, "center");
}

function drawEscaped(ctx, state, now) {
  const t = Math.min(1, (now - (state.anim.door || 0)) / 1400);
  if (t < 0.55) return;
  ctx.fillStyle = `rgba(6,9,20,${0.55 * Math.min(1, (t - 0.55) / 0.45)})`;
  ctx.fillRect(0, TOP_BAR, W, ROOM_BOTTOM - TOP_BAR);
  const cx = W / 2 - 60;
  text(ctx, "You escaped the observatory!", cx, 218, 42, INK, "center", true);
  const secs = state.finishedInSec;
  const stars = secs <= 240 && state.hintsUsed === 0 ? 3
    : secs <= 480 && state.hintsUsed <= 2 ? 2 : 1;
  text(ctx, "★".repeat(stars) + "☆".repeat(3 - stars), cx, 272, 40, GOLD, "center");
  text(ctx, `Out in ${formatClock(secs)} · ${state.clicks} clicks · ${state.hintsUsed} hint${state.hintsUsed === 1 ? "" : "s"}`,
    cx, 322, 20, INK, "center");
  text(ctx, "Iron and crystal turned, the moonbeam did its work,", cx, 362, 17, DIM, "center");
  text(ctx, "and the astronomer's secret keeps itself a little longer.", cx, 388, 17, DIM, "center");
  ctx.fillStyle = "#2e7d4f";
  roundRect(ctx, cx - 120, 428, 240, 52, 26); ctx.fill();
  text(ctx, "Play again (R)", cx, 454, 21, "#ffffff", "center", true);
}

export function drawRoom(ctx, state, now, view) {
  ctx.clearRect(0, 0, W, H);
  drawWallAndFloor(ctx, now);
  drawWindow(ctx, now);
  drawBookshelf(ctx, state);
  drawCabinet(ctx, state, now);
  drawClock(ctx);
  drawPainting(ctx, state, now);
  drawDesk(ctx, state, now);
  drawSafe(ctx, state, now);
  drawVent(ctx, state, now);
  drawDoor(ctx, state, now);
  drawTelescope(ctx, state, now);
  // vignette
  const vig = ctx.createRadialGradient(W / 2, 340, 380, W / 2, 340, 820);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(2,4,12,0.5)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, TOP_BAR, W, ROOM_BOTTOM - TOP_BAR);
  drawTopBar(ctx, state, now, view.soundOn);
  drawInventory(ctx, state, view.hoverSlot);
  if (state.started && !state.escaped && !state.panel) drawHover(ctx, view.hover, view.mouse);
  drawToast(ctx, state, now);
  if (!state.started) drawIntro(ctx, now);
  if (state.escaped) drawEscaped(ctx, state, now);
}
