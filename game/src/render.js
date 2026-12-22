// The Ninth Bell — all drawing. One canvas, one room, painted with
// gradients and shapes: a clockmaker's attic at dusk, rain on the
// window, a lamp that actually lights the desk, and close-up panels
// for the painting, the books, the clock, the safe and the door.
//
// Geometry for the clickable parts of each panel is exported at the
// bottom, so main.js hit-tests exactly what is drawn here.

import { W, H, FLOOR_Y, ITEMS, BOOKS, objective } from "./room.js";

export const PANEL = { x: 330, y: 84, w: 620, h: 478 };
export const CLOSE_BTN = { x: PANEL.x + PANEL.w - 52, y: PANEL.y + 14, w: 38, h: 38 };
export const HINT_BTN = { x: 1012, y: 14, w: 118, h: 36 };
export const MUTE_BTN = { x: 1142, y: 14, w: 52, h: 36 };
export const RESTART_BTN = { x: 1204, y: 14, w: 62, h: 36 };

const INK = "#f3e7d3";
const DIM = "#c9b48f";
const WOOD = "#5a3d26";
const WOOD_DARK = "#3d2817";
const BRASS = "#d9a441";

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function box(ctx, x, y, w, h, fill, stroke) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
  }
}

function circle(ctx, x, y, r, fill, stroke) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}

function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width || 2;
  ctx.stroke();
}

function text(ctx, str, x, y, size, color, align, weight, font) {
  ctx.fillStyle = color || INK;
  ctx.font = `${weight || ""} ${size}px ${font || "Georgia, 'Times New Roman', serif"}`.trim();
  ctx.textAlign = align || "left";
  ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}

// Wrap a sentence into lines that fit maxWidth, drawn from (x, y).
function wrap(ctx, str, x, y, maxWidth, size, color, align, lineHeight) {
  ctx.font = `${size}px Georgia, 'Times New Roman', serif`;
  const words = str.split(" ");
  const lines = [];
  let cur = "";
  for (const word of words) {
    const trial = cur ? cur + " " + word : word;
    if (ctx.measureText(trial).width > maxWidth && cur) {
      lines.push(cur);
      cur = word;
    } else {
      cur = trial;
    }
  }
  if (cur) lines.push(cur);
  lines.forEach((ln, i) => text(ctx, ln, x, y + i * (lineHeight || size * 1.35), size, color, align));
  return lines.length;
}

// ------------------------------------------------------------------
// Item icons, drawn small in the inventory and large in the panels.
// ------------------------------------------------------------------
export function drawItemIcon(ctx, id, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  if (id === "screwdriver") {
    ctx.rotate(-0.7);
    rr(ctx, -7, -34, 14, 34, 6);
    ctx.fillStyle = "#c8503c"; ctx.fill();
    ctx.strokeStyle = "#7e2a1e"; ctx.lineWidth = 2; ctx.stroke();
    box(ctx, -3, 0, 6, 30, "#b9c0c7");
    ctx.beginPath();
    ctx.moveTo(-4, 30); ctx.lineTo(4, 30); ctx.lineTo(0, 40); ctx.closePath();
    ctx.fillStyle = "#8d959d"; ctx.fill();
  } else if (id === "gear") {
    ctx.fillStyle = BRASS;
    for (let i = 0; i < 12; i++) {
      ctx.save();
      ctx.rotate((i / 12) * Math.PI * 2);
      ctx.fillRect(-5, -38, 10, 14);
      ctx.restore();
    }
    circle(ctx, 0, 0, 27, BRASS, "#8a5f1c");
    circle(ctx, 0, 0, 10, "#2b2119", "#8a5f1c");
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      circle(ctx, Math.cos(a) * 18, Math.sin(a) * 18, 4.5, "#a8782a");
    }
  } else {
    // A key: bow, shaft, two teeth. The sun key's bow is a sun.
    const color = ITEMS[id].color;
    const dark = id === "silverKey" ? "#7d8894" : "#8a5f1c";
    ctx.rotate(-0.5);
    if (id === "sunKey") {
      ctx.strokeStyle = color;
      ctx.lineWidth = 5;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        line(ctx, Math.cos(a) * 17, -26 + Math.sin(a) * 17,
          Math.cos(a) * 25, -26 + Math.sin(a) * 25, color, 5);
      }
      circle(ctx, 0, -26, 15, color, dark);
      circle(ctx, -5, -29, 2.4, dark);
      circle(ctx, 5, -29, 2.4, dark);
      ctx.beginPath();
      ctx.arc(0, -24, 7, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.strokeStyle = dark; ctx.lineWidth = 2.4; ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(0, -26, 15, 0, Math.PI * 2);
      ctx.strokeStyle = color; ctx.lineWidth = 7; ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -26, 15, 0, Math.PI * 2);
      ctx.strokeStyle = dark; ctx.lineWidth = 1.6; ctx.stroke();
    }
    box(ctx, -3.5, -12, 7, 46, color);
    box(ctx, 3.5, 20, 12, 7, color);
    box(ctx, 3.5, 31, 9, 7, color);
  }
  ctx.restore();
}

// ------------------------------------------------------------------
// The room
// ------------------------------------------------------------------
function drawWallAndFloor(ctx, s, t) {
  const wall = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  wall.addColorStop(0, s.lampOn ? "#4a3826" : "#33302e");
  wall.addColorStop(1, s.lampOn ? "#3a2a1c" : "#262423");
  box(ctx, 0, 0, W, FLOOR_Y, wall);
  // Wallpaper stripes, barely there.
  ctx.globalAlpha = 0.08;
  for (let x = 20; x < W; x += 56) box(ctx, x, 64, 22, FLOOR_Y - 64, "#000000");
  ctx.globalAlpha = 1;
  // Wainscot rail.
  box(ctx, 0, FLOOR_Y - 92, W, 8, WOOD_DARK);
  box(ctx, 0, FLOOR_Y - 84, W, 84, s.lampOn ? "#33241a" : "#211d1a");
  // Floorboards in perspective.
  const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, H);
  floor.addColorStop(0, s.lampOn ? "#5d4028" : "#3c322a");
  floor.addColorStop(1, s.lampOn ? "#402b18" : "#292219");
  box(ctx, 0, FLOOR_Y, W, H - FLOOR_Y, floor);
  ctx.strokeStyle = "rgba(0,0,0,0.35)";
  ctx.lineWidth = 2;
  for (let i = 0; i <= 10; i++) {
    const x = i * 142 - 60;
    line(ctx, x, FLOOR_Y, x - 90 + i * 18, H, "rgba(0,0,0,0.35)", 2);
  }
  line(ctx, 0, FLOOR_Y + 46, W, FLOOR_Y + 46, "rgba(0,0,0,0.3)", 2);
  line(ctx, 0, FLOOR_Y + 96, W, FLOOR_Y + 96, "rgba(0,0,0,0.3)", 2);
  // Rug: deep red, worn border, a chalk arrow if you have looked.
  ctx.save();
  ctx.translate(662, 612);
  ctx.scale(1, 0.24);
  circle(ctx, 0, 0, 218, "#6e2a2a");
  circle(ctx, 0, 0, 196, "#7d3333");
  circle(ctx, 0, 0, 150, "#6e2a2a");
  ctx.strokeStyle = "#c9a45c";
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(0, 0, 172, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  if (s.sawRug) {
    ctx.strokeStyle = "rgba(243,231,211,0.75)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(640, 618); ctx.lineTo(686, 600);
    ctx.moveTo(686, 600); ctx.lineTo(668, 598);
    ctx.moveTo(686, 600); ctx.lineTo(680, 616);
    ctx.stroke();
  }
  // Dust motes drifting in whatever light there is.
  ctx.fillStyle = "rgba(243,231,211,0.35)";
  for (let i = 0; i < 26; i++) {
    const x = (i * 173 + Math.sin(t * 0.0004 + i) * 22) % W;
    const y = 110 + ((i * 97 + t * 0.008) % 420);
    ctx.globalAlpha = 0.12 + (i % 5) * 0.05;
    circle(ctx, x, y, 1.6, "rgba(243,231,211,0.8)");
  }
  ctx.globalAlpha = 1;
}

function drawWindow(ctx, s, t) {
  const x = 76, y = 96, w = 196, h = 248;
  // Arched frame.
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 70);
  ctx.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 70);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, "#1c2a44");
  sky.addColorStop(0.7, "#2c3d5c");
  sky.addColorStop(1, "#3d4a63");
  ctx.fillStyle = sky;
  ctx.fill();
  ctx.save();
  ctx.clip();
  // Moon and harbour lights.
  circle(ctx, x + 138, y + 62, 30, "rgba(243,231,211,0.22)");
  circle(ctx, x + 138, y + 62, 21, "#f3e7d3");
  circle(ctx, x + 130, y + 55, 4, "#d9cdb2");
  circle(ctx, x + 146, y + 70, 3, "#d9cdb2");
  for (let i = 0; i < 34; i++) {
    const sx = x + ((i * 61) % w);
    const sy = y + ((i * 37) % 150);
    ctx.globalAlpha = 0.35 + ((i * 7) % 10) / 16;
    circle(ctx, sx, sy, 1.4, "#f3e7d3");
  }
  ctx.globalAlpha = 1;
  // Rooftops and lit windows below.
  ctx.fillStyle = "#141c2c";
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 196); ctx.lineTo(x + 52, y + 172); ctx.lineTo(x + 104, y + 196);
  ctx.lineTo(x + 150, y + 178); ctx.lineTo(x + w, y + 198); ctx.lineTo(x + w, y + h);
  ctx.closePath(); ctx.fill();
  for (let i = 0; i < 14; i++) {
    const wx = x + 14 + ((i * 43) % (w - 28));
    const wy = y + 202 + ((i * 29) % 34);
    box(ctx, wx, wy, 7, 9, i % 3 ? "#e8b45a" : "#8fa3c4");
  }
  // Rain running down the glass.
  ctx.strokeStyle = "rgba(190,210,235,0.5)";
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 22; i++) {
    const rx = x + 8 + ((i * 47) % (w - 16));
    const ry = y + ((i * 83 + t * 0.14) % (h + 40)) - 20;
    line(ctx, rx, ry, rx - 3, ry + 17, "rgba(190,210,235,0.45)", 1.6);
  }
  ctx.restore();
  // Frame and mullions.
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 70);
  ctx.quadraticCurveTo(x + w / 2, y - 46, x + w, y + 70);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.strokeStyle = WOOD_DARK;
  ctx.lineWidth = 12;
  ctx.stroke();
  line(ctx, x + w / 2, y + 6, x + w / 2, y + h, WOOD_DARK, 8);
  line(ctx, x + 4, y + 132, x + w - 4, y + 132, WOOD_DARK, 8);
  box(ctx, x - 10, y + h, w + 20, 14, WOOD, WOOD_DARK);
}

function drawPainting(ctx, s) {
  const x = 330, y = 104, w = 232, h = 176;
  box(ctx, x - 10, y - 10, w + 20, h + 20, "#7a5a24", "#4c3812");
  box(ctx, x - 4, y - 4, w + 8, h + 8, "#a87f34");
  drawHarbour(ctx, x, y, w, h, 1);
}

// The harbour picture, used in the room and large in its panel.
// Everything countable is drawn exactly: four gulls, one lighthouse,
// seven lit windows, nine little bells along the quay.
export function drawHarbour(ctx, x, y, w, h, detail) {
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, "#e8a56b");
  sky.addColorStop(0.55, "#d97e5a");
  sky.addColorStop(1, "#7a4a5e");
  box(ctx, x, y, w, h, sky);
  circle(ctx, x + w * 0.72, y + h * 0.42, h * 0.13, "#f7d9a0");
  // Four gulls.
  ctx.strokeStyle = "#3d2b33";
  ctx.lineWidth = Math.max(1.6, h * 0.012);
  const gulls = [[0.16, 0.2], [0.3, 0.13], [0.45, 0.24], [0.58, 0.15]];
  for (const [gx, gy] of gulls) {
    const px = x + w * gx, py = y + h * gy, r = h * 0.045;
    ctx.beginPath();
    ctx.arc(px - r, py, r, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(px + r, py, r, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }
  // Sea.
  box(ctx, x, y + h * 0.58, w, h * 0.42, "#33506b");
  ctx.strokeStyle = "rgba(247,217,160,0.55)";
  ctx.lineWidth = Math.max(1.2, h * 0.008);
  for (let i = 0; i < 9; i++) {
    const wy = y + h * (0.62 + i * 0.04);
    const wx = x + w * (0.08 + ((i * 37) % 70) / 100);
    line(ctx, wx, wy, wx + w * 0.09, wy, "rgba(247,217,160,0.5)", Math.max(1.2, h * 0.008));
  }
  // One lighthouse on the left point.
  const lx = x + w * 0.13, ly = y + h * 0.58;
  ctx.fillStyle = "#2e2430";
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.66); ctx.lineTo(lx + w * 0.09, ly); ctx.lineTo(x + w * 0.3, y + h * 0.66);
  ctx.lineTo(x + w * 0.3, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
  const lh = h * 0.34, lw = w * 0.055;
  for (let i = 0; i < 4; i++) {
    box(ctx, lx - lw / 2 + i * 1.2, ly - lh + i * (lh / 4), lw - i * 2.4, lh / 4,
      i % 2 ? "#e8ded0" : "#b8433a");
  }
  box(ctx, lx - lw * 0.62, ly - lh - h * 0.045, lw * 1.24, h * 0.045, "#2e2430");
  circle(ctx, lx, ly - lh - h * 0.07, h * 0.028, "#ffe9a8");
  ctx.globalAlpha = 0.28;
  ctx.beginPath();
  ctx.moveTo(lx, ly - lh - h * 0.07);
  ctx.lineTo(x + w * 0.62, y + h * 0.3);
  ctx.lineTo(x + w * 0.62, y + h * 0.52);
  ctx.closePath();
  ctx.fillStyle = "#ffe9a8";
  ctx.fill();
  ctx.globalAlpha = 1;
  // Quay houses with exactly seven lit windows.
  const hy = y + h * 0.8;
  box(ctx, x + w * 0.34, hy, w * 0.62, h * 0.2, "#2e2430");
  for (let i = 0; i < 5; i++) {
    const hx = x + w * (0.36 + i * 0.125);
    ctx.fillStyle = "#241b26";
    ctx.beginPath();
    ctx.moveTo(hx - 3, hy); ctx.lineTo(hx + w * 0.05, hy - h * 0.07);
    ctx.lineTo(hx + w * 0.1 + 3, hy); ctx.closePath(); ctx.fill();
  }
  const litAt = [0, 2, 3, 5, 6, 8, 9];
  for (let i = 0; i < 10; i++) {
    const wx = x + w * (0.375 + i * 0.058);
    box(ctx, wx, hy + h * 0.055, w * 0.032, h * 0.075,
      litAt.includes(i) ? "#ffca6a" : "#17121c");
  }
  // Nine bells strung along the quay rail.
  for (let i = 0; i < 9; i++) {
    const bx = x + w * (0.37 + i * 0.068);
    const by = y + h * 0.755;
    line(ctx, bx, by - h * 0.03, bx, by, "#2e2430", Math.max(1.2, h * 0.008));
    ctx.beginPath();
    ctx.arc(bx, by + h * 0.018, h * 0.02, Math.PI, 0);
    ctx.lineTo(bx + h * 0.026, by + h * 0.045);
    ctx.lineTo(bx - h * 0.026, by + h * 0.045);
    ctx.closePath();
    ctx.fillStyle = "#e8b45a";
    ctx.fill();
  }
  if (detail > 1) {
    text(ctx, "“The harbour, counting itself.”", x + w / 2, y + h - 14, 17, "rgba(243,231,211,0.9)", "center", "italic");
  }
}

function drawBookshelf(ctx, s) {
  const x = 602, y = 92, w = 192, h = 344;
  box(ctx, x, y, w, h, WOOD_DARK);
  box(ctx, x + 10, y + 10, w - 20, h - 20, "#2c1d10");
  const shelfYs = [y + 128, y + 238, y + h - 14];
  // Top shelf: the named books.
  let bx = x + 20;
  for (const book of BOOKS) {
    const bw = 17;
    const bh = book.h * 0.78;
    const pulled = book.hollow && s.readBook;
    box(ctx, bx, shelfYs[0] - bh + (pulled ? 6 : 0), bw, bh, book.color, "rgba(0,0,0,0.45)");
    box(ctx, bx + 2, shelfYs[0] - bh + 8 + (pulled ? 6 : 0), bw - 4, 3, "#c9a45c");
    box(ctx, bx + 2, shelfYs[0] - 16 + (pulled ? 6 : 0), bw - 4, 3, "#c9a45c");
    bx += bw + 2.5;
  }
  // Middle shelf: jars, a small clock, leaning books.
  for (let i = 0; i < 5; i++) {
    const jx = x + 26 + i * 34;
    rr(ctx, jx, shelfYs[1] - 52 - (i % 3) * 8, 24, 52 + (i % 3) * 8, 5);
    ctx.fillStyle = ["#51683a", "#7a5a24", "#37506b", "#6b3737", "#4a3a5e"][i];
    ctx.fill();
    box(ctx, jx + 3, shelfYs[1] - 58 - (i % 3) * 8, 18, 7, "#c9a45c");
  }
  // Bottom shelf: stacked ledgers and a teapot.
  for (let i = 0; i < 4; i++) {
    box(ctx, x + 24, shelfYs[2] - 16 - i * 17, 92 - i * 7, 15,
      ["#6b3737", "#37506b", "#7a5a24", "#2e4a3a"][i], "rgba(0,0,0,0.4)");
  }
  circle(ctx, x + 150, shelfYs[2] - 26, 21, "#8fa3c4", "#5a6d8a");
  circle(ctx, x + 150, shelfYs[2] - 48, 6, "#5a6d8a");
  ctx.beginPath();
  ctx.arc(x + 172, shelfYs[2] - 28, 11, -1.1, 1.1);
  ctx.strokeStyle = "#5a6d8a"; ctx.lineWidth = 5; ctx.stroke();
  for (const sy of shelfYs) box(ctx, x + 8, sy, w - 16, 9, WOOD);
  box(ctx, x - 6, y - 8, w + 12, 14, WOOD, WOOD_DARK);
}

function drawClockFace(ctx, cx, cy, r, hour, minute, second) {
  circle(ctx, cx, cy, r, "#f0e3c8", "#7a5a24");
  circle(ctx, cx, cy, r - 7, null, "#c9a45c");
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const big = i % 3 === 0;
    line(ctx,
      cx + Math.sin(a) * (r - (big ? 16 : 11)), cy - Math.cos(a) * (r - (big ? 16 : 11)),
      cx + Math.sin(a) * (r - 6), cy - Math.cos(a) * (r - 6),
      "#3d2817", big ? 3.4 : 1.8);
  }
  const ha = ((hour % 12) + minute / 60) / 12 * Math.PI * 2;
  const ma = (minute / 60) * Math.PI * 2;
  line(ctx, cx, cy, cx + Math.sin(ha) * r * 0.52, cy - Math.cos(ha) * r * 0.52, "#2c1d10", r * 0.09);
  line(ctx, cx, cy, cx + Math.sin(ma) * r * 0.78, cy - Math.cos(ma) * r * 0.78, "#2c1d10", r * 0.055);
  if (second !== null && second !== undefined) {
    const sa = (second / 60) * Math.PI * 2;
    line(ctx, cx, cy, cx + Math.sin(sa) * r * 0.84, cy - Math.cos(sa) * r * 0.84, "#b8433a", 2);
  }
  circle(ctx, cx, cy, r * 0.09, BRASS, "#7a5a24");
}

function drawClock(ctx, s, t) {
  const x = 834, y = 78, w = 122, h = 452;
  // Hood, trunk and plinth.
  rr(ctx, x, y, w, 150, 26);
  ctx.fillStyle = WOOD; ctx.fill();
  ctx.strokeStyle = WOOD_DARK; ctx.lineWidth = 3; ctx.stroke();
  box(ctx, x + 12, y + 138, w - 24, h - 168, WOOD, WOOD_DARK);
  box(ctx, x - 4, y + h - 34, w + 8, 34, WOOD_DARK);
  circle(ctx, x + w / 2, y + 16, 9, BRASS, "#7a5a24");
  circle(ctx, x + 14, y + 30, 7, BRASS, "#7a5a24");
  circle(ctx, x + w - 14, y + 30, 7, BRASS, "#7a5a24");
  const second = s.gearIn ? Math.floor(t / 1000) % 60 : null;
  drawClockFace(ctx, x + w / 2, y + 82, 47, s.clockHour, s.clockMinute, second);
  // Glass door over the pendulum.
  box(ctx, x + 24, y + 168, w - 48, 196, "rgba(160,190,220,0.13)", WOOD_DARK);
  const swing = s.gearIn ? Math.sin(t * 0.0032) * 0.34 : 0.12;
  const px = x + w / 2, py = y + 182;
  const bobX = px + Math.sin(swing) * 148;
  const bobY = py + Math.cos(swing) * 148;
  line(ctx, px, py, bobX, bobY, "#c9a45c", 4);
  circle(ctx, bobX, bobY, 19, BRASS, "#7a5a24");
  circle(ctx, bobX - 6, bobY - 6, 5, "#f2d492");
  // Weights.
  for (const wx of [x + 34, x + w - 34]) {
    line(ctx, wx, y + 168, wx, y + 268, "rgba(201,164,92,0.7)", 2);
    rr(ctx, wx - 7, y + 268, 14, 44, 6);
    ctx.fillStyle = "#8a6a34"; ctx.fill();
  }
  // The belly compartment: silver key glints once solved.
  box(ctx, x + 24, y + 378, w - 48, 44, "#2c1d10", WOOD_DARK);
  if (s.clockSolved && !s.has.silverKey) {
    drawItemIcon(ctx, "silverKey", x + w / 2, y + 400, 0.55);
  } else if (!s.gearIn) {
    circle(ctx, x + w / 2, y + 400, 13, null, "#6e5636");
    text(ctx, "?", x + w / 2, y + 401, 17, "#8a7350", "center", "bold");
  }
}

function drawVent(ctx, s) {
  const x = 976, y = 140, w = 58, h = 74;
  box(ctx, x, y, w, h, "#4c4438", "#2c2620");
  if (s.ventOpen) {
    box(ctx, x + 6, y + 6, w - 12, h - 12, "#171310");
    if (!s.has.gear && !s.gearIn) drawItemIcon(ctx, "gear", x + w / 2, y + h / 2, 0.62);
    // The cover hangs by one screw, swung aside.
    ctx.save();
    ctx.translate(x + w + 4, y + 4);
    ctx.rotate(0.5);
    box(ctx, 0, 0, w - 8, h - 10, "#5a5142", "#2c2620");
    for (let i = 0; i < 5; i++) box(ctx, 6, 8 + i * 12, w - 20, 5, "#332c24");
    ctx.restore();
  } else {
    for (let i = 0; i < 5; i++) box(ctx, x + 7, y + 10 + i * 13, w - 14, 6, "#2c2620");
    for (const [sx, sy] of [[x + 8, y + 8], [x + w - 8, y + 8], [x + 8, y + h - 8], [x + w - 8, y + h - 8]]) {
      circle(ctx, sx, sy, 4, "#9aa2ab", "#565e66");
      line(ctx, sx - 2.6, sy, sx + 2.6, sy, "#565e66", 1.6);
      line(ctx, sx, sy - 2.6, sx, sy + 2.6, "#565e66", 1.6);
    }
  }
}

function drawDoor(ctx, s) {
  const x = 1052, y = 108, w = 166, h = 452;
  box(ctx, x - 12, y - 14, w + 24, h + 14, WOOD_DARK);
  const doorGrad = ctx.createLinearGradient(x, y, x + w, y);
  doorGrad.addColorStop(0, "#4c6b52");
  doorGrad.addColorStop(0.5, "#5d7f62");
  doorGrad.addColorStop(1, "#425e48");
  box(ctx, x, y, w, h, doorGrad);
  // Panels.
  for (const py of [y + 26, y + 176, y + 326]) {
    rr(ctx, x + 22, py, w - 44, 122, 8);
    ctx.strokeStyle = "rgba(20,34,24,0.75)";
    ctx.lineWidth = 5;
    ctx.stroke();
    rr(ctx, x + 32, py + 10, w - 64, 102, 6);
    ctx.strokeStyle = "rgba(220,240,220,0.14)";
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  // A sliver of harbour light under the door.
  box(ctx, x + 4, y + h - 5, w - 8, 4, "rgba(255,202,106,0.85)");
  // Three locks down the opening edge.
  const locks = [
    { id: "sun", y: y + 92, color: "#f2c14e" },
    { id: "silver", y: y + 232, color: "#cfd6dd" },
    { id: "brass", y: y + 372, color: "#e0aa3e" },
  ];
  for (const lock of locks) {
    const lx = x + w - 34;
    rr(ctx, lx - 19, lock.y - 24, 38, 48, 7);
    ctx.fillStyle = s.locks[lock.id] ? "#2e4a3a" : "#33291d";
    ctx.fill();
    ctx.strokeStyle = lock.color;
    ctx.lineWidth = 3;
    ctx.stroke();
    circle(ctx, lx, lock.y - 6, 6.5, lock.color);
    box(ctx, lx - 2.5, lock.y - 4, 5, 13, lock.color);
    if (s.locks[lock.id]) {
      text(ctx, "✓", lx, lock.y + 17, 17, "#9fd8a8", "center", "bold");
    }
  }
  // Handle.
  circle(ctx, x + w - 34, y + 162, 10, BRASS, "#7a5a24");
  line(ctx, x + w - 34, y + 162, x + w - 66, y + 176, BRASS, 7);
}

function drawDesk(ctx, s, t) {
  const x = 96, y = 462;
  // Lamp glow first, so it falls over desk and wall alike.
  if (s.lampOn) {
    const glow = ctx.createRadialGradient(196, 392, 10, 196, 392, 330);
    glow.addColorStop(0, "rgba(255,196,96,0.42)");
    glow.addColorStop(0.55, "rgba(255,176,80,0.16)");
    glow.addColorStop(1, "rgba(255,176,80,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 60, 560, 560);
  }
  // Desktop and legs.
  box(ctx, x, y, 348, 20, WOOD, WOOD_DARK);
  box(ctx, x + 14, y + 20, 16, 112, WOOD_DARK);
  box(ctx, x + 318, y + 20, 16, 112, WOOD_DARK);
  // Drawer, open once searched.
  const dx = x + 36, dy = y + 30;
  if (s.drawerOpen) {
    box(ctx, dx, dy + 26, 196, 52, "#6e4c2c", WOOD_DARK);
    box(ctx, dx + 8, dy + 32, 180, 34, "#e8dcc0");
    for (let i = 0; i < 4; i++) {
      line(ctx, dx + 20, dy + 42 + i * 7, dx + 150 - i * 18, dy + 42 + i * 7, "#9a8a6e", 2);
    }
    if (!s.has.screwdriver) drawItemIcon(ctx, "screwdriver", dx + 162, dy + 46, 0.62);
  }
  box(ctx, dx, dy, 196, 58, "#66452a", WOOD_DARK);
  rr(ctx, dx + 12, dy + 10, 172, 38, 5);
  ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 3; ctx.stroke();
  circle(ctx, dx + 98, dy + 29, 8, BRASS, "#7a5a24");
  // Papers, an inkwell, a stopped pocket watch on the desktop.
  ctx.save();
  ctx.translate(x + 238, y - 8);
  ctx.rotate(-0.06);
  box(ctx, -52, -6, 104, 12, "#e8dcc0");
  box(ctx, -46, -12, 96, 10, "#f0e6cc");
  ctx.restore();
  circle(ctx, x + 312, y - 12, 13, "#2c2c34", BRASS);
  line(ctx, x + 312, y - 12, x + 312, y - 21, "#f3e7d3", 2.4);
  line(ctx, x + 312, y - 12, x + 319, y - 8, "#f3e7d3", 2.4);
  // Lamp: stem, shade, bulb.
  line(ctx, 196, y, 196, y - 62, "#33291d", 7);
  box(ctx, 168, y - 4, 56, 8, "#33291d");
  ctx.beginPath();
  ctx.moveTo(158, y - 58);
  ctx.lineTo(182, y - 104);
  ctx.lineTo(214, y - 104);
  ctx.lineTo(238, y - 58);
  ctx.closePath();
  ctx.fillStyle = s.lampOn ? "#2e6b4f" : "#27493a";
  ctx.fill();
  ctx.strokeStyle = "#173327"; ctx.lineWidth = 3; ctx.stroke();
  if (s.lampOn) circle(ctx, 198, y - 56, 11, "#ffe2a0");
  // Globe beside the lamp.
  const gx = 378, gy = 420;
  circle(ctx, gx, gy, 42, "#37506b", "#22344a");
  ctx.fillStyle = "#7a9a5e";
  ctx.beginPath(); ctx.ellipse(gx - 16, gy - 12, 17, 11, 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(gx + 15, gy + 9, 14, 17, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(gx + 22, gy - 20, 9, 6, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(243,231,211,0.35)";
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(gx, gy, 42, 15, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(gx, gy, 16, 42, 0, 0, Math.PI * 2); ctx.stroke();
  line(ctx, gx, gy + 42, gx, gy + 54, WOOD_DARK, 6);
  box(ctx, gx - 26, gy + 54, 52, 8, WOOD_DARK);
}

function drawPlant(ctx, s) {
  const x = 522, base = 610;
  // Leaves.
  ctx.strokeStyle = "#2e5e3a";
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.34;
    const len = 96 + (i % 3) * 26;
    const ex = x + Math.cos(a) * len;
    const ey = base - 74 + Math.sin(a) * len;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(x, base - 74);
    ctx.quadraticCurveTo(x + Math.cos(a) * len * 0.5, base - 74 + Math.sin(a) * len * 0.7 - 16, ex, ey);
    ctx.stroke();
    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(a + Math.PI / 2);
    ctx.beginPath();
    ctx.ellipse(0, -17, 11, 21, 0, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 ? "#3a7a4a" : "#2e6b3e";
    ctx.fill();
    ctx.restore();
  }
  // Pot and soil.
  ctx.beginPath();
  ctx.moveTo(x - 42, base - 78);
  ctx.lineTo(x + 42, base - 78);
  ctx.lineTo(x + 32, base);
  ctx.lineTo(x - 32, base);
  ctx.closePath();
  ctx.fillStyle = "#a85a3c";
  ctx.fill();
  ctx.strokeStyle = "#6e3a26"; ctx.lineWidth = 3; ctx.stroke();
  box(ctx, x - 47, base - 92, 94, 17, "#b96a48", "#6e3a26");
  ctx.beginPath();
  ctx.ellipse(x, base - 90, 40, 8, 0, 0, Math.PI * 2);
  ctx.fillStyle = s.dugPlant ? "#3a2a1a" : "#4a3420";
  ctx.fill();
  if (s.dugPlant && !s.has.brassKey) {
    drawItemIcon(ctx, "brassKey", x + 14, base - 104, 0.6);
  }
}

function drawSafe(ctx, s) {
  const x = 618, y = 462, w = 156, h = 132;
  rr(ctx, x, y, w, h, 10);
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, "#3d4a52");
  grad.addColorStop(1, "#26313a");
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = "#141c22"; ctx.lineWidth = 3; ctx.stroke();
  if (s.safeOpen) {
    rr(ctx, x + 16, y + 16, w - 32, h - 32, 7);
    ctx.fillStyle = "#10161c"; ctx.fill();
    box(ctx, x + 26, y + h - 44, w - 52, 18, "#2e5e3a");
    if (!s.has.sunKey) drawItemIcon(ctx, "sunKey", x + w / 2, y + 66, 0.8);
    // Door swung open to the left.
    ctx.save();
    ctx.translate(x + 4, y + 8);
    ctx.transform(0.42, 0.1, 0, 1, 0, 0);
    rr(ctx, -w + 30, 0, w - 30, h - 16, 9);
    ctx.fillStyle = "#33414b"; ctx.fill();
    ctx.strokeStyle = "#141c22"; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
  } else {
    rr(ctx, x + 14, y + 14, w - 28, h - 28, 7);
    ctx.strokeStyle = "rgba(200,220,235,0.25)"; ctx.lineWidth = 3; ctx.stroke();
    // Keypad hint and handle wheel.
    box(ctx, x + 26, y + 28, 52, 64, "#1a232c", "#0e141a");
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 3; c++) {
        circle(ctx, x + 38 + c * 14, y + 40 + r * 14, 4.6, "#5a6d7a");
      }
    }
    circle(ctx, x + 116, y + 60, 24, null, "#8fa3b4");
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2 + 0.5;
      line(ctx, x + 116, y + 60, x + 116 + Math.cos(a) * 24, y + 60 + Math.sin(a) * 24, "#8fa3b4", 5);
    }
    circle(ctx, x + 116, y + 60, 7, "#8fa3b4");
    text(ctx, "EST. 1897", x + w / 2, y + h - 18, 13, "#7d8f9c", "center", "bold");
  }
}

function drawTrunk(ctx) {
  const x = 826, y = 516, w = 176, h = 88;
  rr(ctx, x, y + 18, w, h - 18, 8);
  ctx.fillStyle = "#4c3a28"; ctx.fill();
  ctx.strokeStyle = WOOD_DARK; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + w / 2, y + 22, w / 2, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = "#5a4630"; ctx.fill();
  ctx.stroke();
  for (const sx of [x + 26, x + w - 38]) box(ctx, sx, y - 6, 12, h + 2, "#33291d");
  rr(ctx, x + w / 2 - 15, y + 30, 30, 36, 5);
  ctx.fillStyle = "#8a6a34"; ctx.fill();
  ctx.strokeStyle = "#5a451c"; ctx.lineWidth = 2; ctx.stroke();
  circle(ctx, x + w / 2, y + 44, 5.5, "#33291d");
  box(ctx, x + w / 2 - 2.2, y + 46, 4.4, 11, "#33291d");
}

// ------------------------------------------------------------------
// Chrome: title bar, inventory, message, hover label
// ------------------------------------------------------------------
function formatTime(ms) {
  const total = Math.floor(ms / 1000);
  const m = Math.floor(total / 60);
  const sec = total % 60;
  return `${m}:${String(sec).padStart(2, "0")}`;
}

function drawChrome(ctx, s, ui) {
  // Title bar.
  box(ctx, 0, 0, W, 62, "rgba(18,13,9,0.92)");
  line(ctx, 0, 62, W, 62, "#7a5a24", 2);
  text(ctx, "THE NINTH BELL", 26, 32, 27, INK, "left", "bold");
  text(ctx, objective(s), 300, 32, 18, DIM, "left", "italic");
  text(ctx, formatTime(s.elapsed), 952, 32, 24, INK, "center", "bold", "ui-monospace, Menlo, monospace");
  const buttons = [
    { r: HINT_BTN, label: `Hint (${s.hintsUsed})` },
    { r: MUTE_BTN, label: s.muted ? "✕♪" : "♪" },
    { r: RESTART_BTN, label: "Again" },
  ];
  for (const b of buttons) {
    const hot = ui.hoverBtn === b.r;
    rr(ctx, b.r.x, b.r.y, b.r.w, b.r.h, 8);
    ctx.fillStyle = hot ? "#5a4630" : "#33291d";
    ctx.fill();
    ctx.strokeStyle = "#7a5a24"; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, b.label, b.r.x + b.r.w / 2, b.r.y + b.r.h / 2 + 1, 17, INK, "center");
  }
  // Inventory bar.
  box(ctx, 0, H - 74, W, 74, "rgba(18,13,9,0.94)");
  line(ctx, 0, H - 74, W, H - 74, "#7a5a24", 2);
  text(ctx, "POCKET", 26, H - 37, 15, DIM, "left", "bold");
  const order = ["screwdriver", "gear", "brassKey", "silverKey", "sunKey"];
  order.forEach((id, i) => {
    const sx = 118 + i * 96;
    const sy = H - 64;
    rr(ctx, sx, sy, 84, 54, 9);
    ctx.fillStyle = s.has[id] ? "#2e2418" : "rgba(255,255,255,0.04)";
    ctx.fill();
    ctx.strokeStyle = s.has[id] ? ITEMS[id].color : "rgba(201,180,143,0.25)";
    ctx.lineWidth = 2;
    ctx.stroke();
    if (s.has[id]) {
      drawItemIcon(ctx, id, sx + 24, sy + 27, 0.52);
      const words = id === "screwdriver" ? ["Screw", "driver"] : ITEMS[id].name.split(" ");
      words.forEach((word, wi) => {
        text(ctx, word, sx + 42, sy + 20 + wi * 17, 13.5, INK, "left");
      });
    } else {
      text(ctx, "· · ·", sx + 42, sy + 28, 16, "rgba(201,180,143,0.4)", "center");
    }
  });
  // Lock progress, right of the pocket.
  const lockInfo = [
    ["sun", "Sun", "#f2c14e"], ["silver", "Silver", "#cfd6dd"], ["brass", "Brass", "#e0aa3e"],
  ];
  lockInfo.forEach(([id, label, color], i) => {
    const lx = 640 + i * 150;
    circle(ctx, lx + 14, H - 37, 11, s.locks[id] ? "#2e5e3a" : "rgba(255,255,255,0.05)", color);
    text(ctx, s.locks[id] ? "✓" : "–", lx + 14, H - 36, 14, s.locks[id] ? "#9fd8a8" : DIM, "center", "bold");
    text(ctx, `${label} lock`, lx + 34, H - 37, 16, s.locks[id] ? "#9fd8a8" : DIM, "left");
  });
  text(ctx, "Esc close · H hint · M mute",
    W - 26, H - 37, 14.5, "rgba(201,180,143,0.75)", "right", "italic");
  // Message ribbon above the pocket.
  if (s.message) {
    const age = ui.now - s.messageAt;
    const alpha = age > 6500 ? Math.max(0, 1 - (age - 6500) / 900) : 1;
    if (alpha > 0) {
      ctx.globalAlpha = alpha;
      rr(ctx, 190, H - 140, 900, 54, 12);
      ctx.fillStyle = "rgba(24,18,12,0.93)";
      ctx.fill();
      ctx.strokeStyle = "#7a5a24"; ctx.lineWidth = 2; ctx.stroke();
      wrap(ctx, s.message, W / 2, H - 121, 860, 19, INK, "center", 23);
      ctx.globalAlpha = 1;
    }
  }
  // Hover: outline the hotspot and name it.
  if (ui.hover && !s.zoom && s.screen === "room") {
    const spot = ui.hover;
    rr(ctx, spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8, 12);
    ctx.strokeStyle = "rgba(242,193,78,0.85)";
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.font = "17px Georgia, serif";
    const labelW = ctx.measureText(spot.label).width + 26;
    const lx = Math.min(Math.max(ui.mouse.x - labelW / 2, 8), W - labelW - 8);
    const ly = Math.max(spot.y - 40, 70);
    rr(ctx, lx, ly, labelW, 30, 8);
    ctx.fillStyle = "rgba(24,18,12,0.94)";
    ctx.fill();
    ctx.strokeStyle = "#7a5a24"; ctx.lineWidth = 1.6; ctx.stroke();
    text(ctx, spot.label, lx + labelW / 2, ly + 16, 17, INK, "center");
  }
}

// ------------------------------------------------------------------
// Close-up panels
// ------------------------------------------------------------------
function drawPanelBase(ctx, title, subtitle) {
  ctx.fillStyle = "rgba(10,7,5,0.62)";
  ctx.fillRect(0, 62, W, H - 136);
  rr(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 16);
  const grad = ctx.createLinearGradient(PANEL.x, PANEL.y, PANEL.x, PANEL.y + PANEL.h);
  grad.addColorStop(0, "#3a2c1e");
  grad.addColorStop(1, "#2a2016");
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = "#a87f34"; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, title, PANEL.x + 34, PANEL.y + 36, 29, INK, "left", "bold");
  if (subtitle) text(ctx, subtitle, PANEL.x + 34, PANEL.y + 68, 17, DIM, "left", "italic");
  // Close button.
  rr(ctx, CLOSE_BTN.x, CLOSE_BTN.y, CLOSE_BTN.w, CLOSE_BTN.h, 9);
  ctx.fillStyle = "#33291d"; ctx.fill();
  ctx.strokeStyle = "#7a5a24"; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, "✕", CLOSE_BTN.x + CLOSE_BTN.w / 2, CLOSE_BTN.y + CLOSE_BTN.h / 2 + 1, 19, INK, "center", "bold");
}

function drawPaintingPanel(ctx, s) {
  drawPanelBase(ctx, "The harbour painting", "Oil on board, unsigned. The painter counted everything twice.");
  const x = PANEL.x + 60, y = PANEL.y + 96, w = PANEL.w - 120, h = 300;
  box(ctx, x - 12, y - 12, w + 24, h + 24, "#7a5a24", "#4c3812");
  drawHarbour(ctx, x, y, w, h, 2);
  wrap(ctx, "Four gulls over the water. One lighthouse, keeping its beam to itself. " +
    "Seven windows lit along the quay, and nine little bells strung on the rail, " +
    "waiting for a wind. Whoever painted this was leaving numbers where a friend would find them.",
    PANEL.x + PANEL.w / 2, PANEL.y + 432, PANEL.w - 90, 18.5, INK, "center", 24);
}

export function bookRects() {
  const rects = [];
  let bx = PANEL.x + 58;
  const shelfY = PANEL.y + 330;
  for (const book of BOOKS) {
    const bw = 52;
    rects.push({ book, x: bx, y: shelfY - book.h * 1.55, w: bw, h: book.h * 1.55 });
    bx += bw + 6;
  }
  return rects;
}

function drawBooksPanel(ctx, s, ui) {
  drawPanelBase(ctx, "The bookshelf", "A working library. Click a spine to pull the book out.");
  const shelfY = PANEL.y + 330;
  box(ctx, PANEL.x + 34, shelfY, PANEL.w - 68, 14, WOOD, WOOD_DARK);
  for (const r of bookRects()) {
    const pulled = r.book.hollow && s.readBook;
    const hot = ui.hoverBook === r.book;
    const y = r.y + (pulled ? 16 : hot ? -8 : 0);
    box(ctx, r.x, y, r.w, r.h, r.book.color, "rgba(0,0,0,0.5)");
    box(ctx, r.x + 5, y + 14, r.w - 10, 4, "#c9a45c");
    box(ctx, r.x + 5, y + r.h - 20, r.w - 10, 4, "#c9a45c");
    ctx.save();
    ctx.translate(r.x + r.w / 2, y + r.h / 2);
    ctx.rotate(-Math.PI / 2);
    text(ctx, r.book.title, 0, 0, 17, "#f0e3c8", "center", "bold");
    ctx.restore();
    if (r.book.hollow && !s.readBook) {
      circle(ctx, r.x + r.w - 9, y + 26, 4, "#f2c14e");
    }
  }
  if (s.readBook) {
    // The note, unfolded under the shelf.
    rr(ctx, PANEL.x + 110, PANEL.y + 362, PANEL.w - 220, 92, 6);
    ctx.fillStyle = "#efe3c4"; ctx.fill();
    ctx.strokeStyle = "#b39b6e"; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, "“She stopped at nine forty-one,", PANEL.x + PANEL.w / 2, PANEL.y + 392, 23, "#4c3812", "center", "italic");
    text(ctx, "and so shall we all.”", PANEL.x + PANEL.w / 2, PANEL.y + 424, 23, "#4c3812", "center", "italic");
  } else {
    wrap(ctx, "Tides, gears, stars, bells, maps, herbs, knots, winter — and one spine " +
      "that looks newer than the rest, with a brass dot on it.",
      PANEL.x + PANEL.w / 2, PANEL.y + 386, PANEL.w - 110, 18.5, INK, "center", 24);
  }
}

export function clockButtons() {
  const cx = PANEL.x + 205;
  return [
    { id: "hourUp", x: cx - 118, y: PANEL.y + 150, w: 52, h: 44, label: "＋" },
    { id: "hourDown", x: cx - 118, y: PANEL.y + 300, w: 52, h: 44, label: "－" },
    { id: "minUp", x: cx + 66, y: PANEL.y + 150, w: 52, h: 44, label: "＋" },
    { id: "minDown", x: cx + 66, y: PANEL.y + 300, w: 52, h: 44, label: "－" },
  ];
}

function drawClockPanel(ctx, s, t) {
  drawPanelBase(ctx, "The grandfather clock", s.gearIn
    ? "The gear is in. Set the hands with the brass buttons, or the arrow keys."
    : "Still as a held breath. Something is missing inside.");
  const cx = PANEL.x + 205, cy = PANEL.y + 252;
  // Hood silhouette behind the face.
  rr(ctx, cx - 108, cy - 142, 216, 330, 30);
  ctx.fillStyle = WOOD; ctx.fill();
  ctx.strokeStyle = WOOD_DARK; ctx.lineWidth = 3; ctx.stroke();
  const second = s.gearIn ? Math.floor(t / 1000) % 60 : null;
  drawClockFace(ctx, cx, cy - 28, 88, s.clockHour, s.clockMinute, second);
  text(ctx, `${s.clockHour}:${String(s.clockMinute).padStart(2, "0")}`,
    cx, cy + 92, 34, INK, "center", "bold", "ui-monospace, Menlo, monospace");
  text(ctx, "hour", cx - 92, PANEL.y + 128, 16, DIM, "center", "italic");
  text(ctx, "minute", cx + 92, PANEL.y + 128, 16, DIM, "center", "italic");
  for (const b of clockButtons()) {
    rr(ctx, b.x, b.y, b.w, b.h, 10);
    ctx.fillStyle = s.gearIn ? "#5a4630" : "#3a3128";
    ctx.fill();
    ctx.strokeStyle = s.gearIn ? BRASS : "#5a5142"; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 24, s.gearIn ? INK : DIM, "center", "bold");
  }
  // Right-hand story column.
  const rx = PANEL.x + 400;
  if (!s.gearIn) {
    drawItemIcon(ctx, "gear", rx + 60, PANEL.y + 170, 1.05);
    wrap(ctx, "Through the glass: an empty axle, polished by years of turning, " +
      "waiting for a twelve-toothed brass gear.",
      rx + 60, PANEL.y + 252, 210, 18, INK, "center", 24);
    if (s.has.gear) {
      text(ctx, "Click the clock to fit your gear.", rx + 60, PANEL.y + 356, 18, "#f2c14e", "center", "bold");
    }
  } else if (s.clockSolved) {
    drawItemIcon(ctx, "silverKey", rx + 60, PANEL.y + 176, 1.0);
    wrap(ctx, s.has.silverKey
      ? "Nine forty-one, and the silver key is in your pocket. The pendulum keeps the time now."
      : "Nine forty-one. A silver key has dropped into the clock's belly — take it.",
      rx + 60, PANEL.y + 262, 210, 18, INK, "center", 24);
  } else {
    wrap(ctx, "The pendulum swings. Somewhere in this room, the right time is written down. " +
      "The clock will know it when it sees it.",
      rx + 60, PANEL.y + 196, 210, 18, INK, "center", 24);
    text(ctx, "← → hour · ↑ ↓ minute", rx + 60, PANEL.y + 320, 16.5, DIM, "center", "italic");
  }
}

export function safeButtons() {
  const buttons = [];
  const startX = PANEL.x + 120;
  const startY = PANEL.y + 196;
  const labels = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "⏎"];
  labels.forEach((label, i) => {
    buttons.push({
      id: label,
      x: startX + (i % 3) * 76,
      y: startY + Math.floor(i / 3) * 62,
      w: 64,
      h: 52,
      label,
    });
  });
  return buttons;
}

function drawSafePanel(ctx, s, ui) {
  drawPanelBase(ctx, "The floor safe", s.safeOpen
    ? "Open, and smelling faintly of green felt and secrets."
    : "Four digits. The clockmaker calls a combination “a story told in numbers.”");
  // Safe body.
  const x = PANEL.x + 84, y = PANEL.y + 96, w = 300, h = 356;
  rr(ctx, x, y, w, h, 14);
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, "#3d4a52");
  grad.addColorStop(1, "#232e36");
  ctx.fillStyle = grad; ctx.fill();
  ctx.strokeStyle = "#10161c"; ctx.lineWidth = 3; ctx.stroke();
  if (s.safeOpen) {
    rr(ctx, x + 24, y + 24, w - 48, h - 48, 10);
    ctx.fillStyle = "#0d1218"; ctx.fill();
    box(ctx, x + 44, y + h - 96, w - 88, 34, "#2e5e3a");
    if (!s.has.sunKey) {
      drawItemIcon(ctx, "sunKey", x + w / 2, y + 168, 1.7);
      text(ctx, "Click the sun key to take it.", x + w / 2, y + h - 36, 18, "#f2c14e", "center", "bold");
    } else {
      text(ctx, "Green felt, and the shape", x + w / 2, y + 158, 19, DIM, "center", "italic");
      text(ctx, "of a key that used to be here.", x + w / 2, y + 186, 19, DIM, "center", "italic");
    }
  } else {
    // Display.
    rr(ctx, PANEL.x + 120, PANEL.y + 122, 212, 56, 9);
    ctx.fillStyle = "#0d1a14"; ctx.fill();
    ctx.strokeStyle = "#2e5e3a"; ctx.lineWidth = 2; ctx.stroke();
    const shown = (s.safeEntry + "····").slice(0, 4).split("").join(" ");
    text(ctx, shown, PANEL.x + 226, PANEL.y + 151, 34, "#9fe8b0", "center", "bold",
      "ui-monospace, Menlo, monospace");
    for (const b of safeButtons()) {
      const hot = ui.hoverBtn === b;
      rr(ctx, b.x, b.y, b.w, b.h, 10);
      ctx.fillStyle = hot ? "#4c5e6b" : "#2c3944";
      ctx.fill();
      ctx.strokeStyle = "#141c22"; ctx.lineWidth = 2; ctx.stroke();
      text(ctx, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 24, INK, "center", "bold",
        "ui-monospace, Menlo, monospace");
    }
  }
  // Right-hand column: what the room has told you so far.
  const rx = PANEL.x + 462;
  text(ctx, "What you know", rx, PANEL.y + 130, 21, INK, "center", "bold");
  const clues = s.sawPainting
    ? ["Four gulls", "One lighthouse", "Seven lit windows", "Nine little bells"]
    : ["Somewhere, a painter", "has been counting", "things in fours and", "sevens and nines…"];
  clues.forEach((clue, i) => {
    text(ctx, clue, rx, PANEL.y + 176 + i * 36, 19, s.sawPainting ? "#f2d492" : DIM, "center", "italic");
  });
  if (!s.safeOpen) {
    wrap(ctx, "Type digits or click. C clears.",
      rx, PANEL.y + 352, 200, 16.5, DIM, "center", 22);
  }
}

export function doorLockRects() {
  const rows = [
    { id: "sun", key: "sunKey", label: "Sun lock", y: PANEL.y + 128 },
    { id: "silver", key: "silverKey", label: "Silver lock", y: PANEL.y + 238 },
    { id: "brass", key: "brassKey", label: "Brass lock", y: PANEL.y + 348 },
  ];
  return rows.map((r) => ({ ...r, x: PANEL.x + 300, w: 270, h: 92 }));
}

function drawDoorPanel(ctx, s, ui) {
  drawPanelBase(ctx, "The door", "Three locks, top to bottom: sun, silver, brass. Click a lock to try its key.");
  // A slice of the green door on the left.
  const x = PANEL.x + 52, y = PANEL.y + 100, w = 196, h = 348;
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, "#4c6b52");
  grad.addColorStop(1, "#3c5a44");
  box(ctx, x, y, w, h, grad, "#22392a");
  for (const py of [y + 24, y + 138, y + 252]) {
    rr(ctx, x + 22, py, w - 44, 92, 8);
    ctx.strokeStyle = "rgba(20,34,24,0.8)"; ctx.lineWidth = 5; ctx.stroke();
  }
  box(ctx, x + 4, y + h - 5, w - 8, 4, "rgba(255,202,106,0.9)");
  circle(ctx, x + w - 30, y + 168, 10, BRASS, "#7a5a24");
  line(ctx, x + w - 30, y + 168, x + w - 62, y + 182, BRASS, 7);
  // Lock rows.
  for (const r of doorLockRects()) {
    const open = s.locks[r.id];
    const have = s.has[r.key];
    const hot = ui.hoverBtn === r;
    rr(ctx, r.x, r.y, r.w, r.h, 12);
    ctx.fillStyle = open ? "#24382a" : hot ? "#453522" : "#33291d";
    ctx.fill();
    ctx.strokeStyle = ITEMS[r.key].color;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    drawItemIcon(ctx, r.key, r.x + 46, r.y + r.h / 2, 0.78);
    text(ctx, r.label, r.x + 92, r.y + 30, 22, INK, "left", "bold");
    text(ctx,
      open ? "Open — one less to go."
        : have ? "Key in pocket — click to turn it."
        : `Wants the ${ITEMS[r.key].name.toLowerCase()}.`,
      r.x + 92, r.y + 62, 16.5, open ? "#9fd8a8" : DIM, "left", "italic");
    if (open) text(ctx, "✓", r.x + r.w - 30, r.y + r.h / 2, 30, "#9fd8a8", "center", "bold");
  }
}

// ------------------------------------------------------------------
// Title and ending
// ------------------------------------------------------------------
function drawTitle(ctx, s, t) {
  // The room behind, dimmed, lamp lit.
  drawRoom(ctx, { ...s, lampOn: true }, t, { hover: null, mouse: { x: 0, y: 0 }, now: t });
  ctx.fillStyle = "rgba(12,8,5,0.66)";
  ctx.fillRect(0, 0, W, H);
  // A little bell over the title.
  const bx = W / 2, by = 148;
  const sway = Math.sin(t * 0.0016) * 0.14;
  ctx.save();
  ctx.translate(bx, by - 52);
  ctx.rotate(sway);
  line(ctx, 0, -34, 0, -6, "#8a7350", 4);
  ctx.beginPath();
  ctx.arc(0, 16, 34, Math.PI, 0);
  ctx.lineTo(42, 44);
  ctx.quadraticCurveTo(0, 56, -42, 44);
  ctx.closePath();
  const bellGrad = ctx.createLinearGradient(-42, 0, 42, 0);
  bellGrad.addColorStop(0, "#a8782a");
  bellGrad.addColorStop(0.5, "#f2c14e");
  bellGrad.addColorStop(1, "#a8782a");
  ctx.fillStyle = bellGrad;
  ctx.fill();
  ctx.strokeStyle = "#6e4c14"; ctx.lineWidth = 3; ctx.stroke();
  circle(ctx, 0, 54, 8, "#8a5f1c");
  ctx.restore();
  text(ctx, "THE NINTH BELL", W / 2, 268, 74, INK, "center", "bold");
  text(ctx, "a one-room escape in a clockmaker's attic", W / 2, 318, 24, DIM, "center", "italic");
  wrap(ctx, "The clockmaker locked you in at dusk, smiling. “Out by the ninth bell, " +
    "or stay for tea.” Three locks on the door — sun, silver and brass — and a room " +
    "full of things that are counting, ticking, or hiding keys.",
    W / 2, 376, 760, 21, INK, "center", 30);
  const pulse = 0.72 + Math.sin(t * 0.004) * 0.28;
  ctx.globalAlpha = pulse;
  rr(ctx, W / 2 - 170, 486, 340, 62, 14);
  ctx.fillStyle = "#5a4630"; ctx.fill();
  ctx.strokeStyle = "#f2c14e"; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, "Click to begin", W / 2, 518, 27, INK, "center", "bold");
  ctx.globalAlpha = 1;
  text(ctx, "Mouse to search · keyboard for the keypad and clock · hints if you want them",
    W / 2, 592, 17, DIM, "center", "italic");
}

function drawWin(ctx, s, t) {
  // Dawn over the harbour: you made it out.
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, "#2c3d5c");
  sky.addColorStop(0.55, "#d97e5a");
  sky.addColorStop(0.8, "#e8a56b");
  sky.addColorStop(1, "#33506b");
  box(ctx, 0, 0, W, H, sky);
  circle(ctx, W / 2, 430, 86, "rgba(247,217,160,0.35)");
  circle(ctx, W / 2, 430, 58, "#f7d9a0");
  box(ctx, 0, 470, W, H - 470, "#2c4258");
  ctx.strokeStyle = "rgba(247,217,160,0.6)";
  for (let i = 0; i < 26; i++) {
    const wy = 492 + i * 8;
    const wx = W / 2 - 160 + ((i * 67) % 320);
    line(ctx, wx, wy, wx + 44 + (i % 4) * 14, wy, "rgba(247,217,160,0.5)", 2.4);
  }
  // Rooftops in silhouette, one window still lit: the attic.
  ctx.fillStyle = "#1c1620";
  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.lineTo(0, 520); ctx.lineTo(150, 470); ctx.lineTo(300, 520);
  ctx.lineTo(430, 486); ctx.lineTo(560, 530); ctx.lineTo(760, 530);
  ctx.lineTo(900, 478); ctx.lineTo(1050, 524); ctx.lineTo(1180, 490);
  ctx.lineTo(W, 524); ctx.lineTo(W, H);
  ctx.closePath(); ctx.fill();
  box(ctx, 612, 496, 16, 20, "#ffca6a");
  text(ctx, "OUT BY THE NINTH BELL", W / 2, 150, 58, INK, "center", "bold");
  wrap(ctx, "The last lock turned as the bell began. Wet stone steps, cold harbour air, " +
    "and behind you a window going dark — the clockmaker, one hopes, putting the kettle on anyway.",
    W / 2, 222, 820, 21, INK, "center", 30);
  const mins = Math.floor(s.elapsed / 60000);
  const secs = Math.floor((s.elapsed % 60000) / 1000);
  const rating = s.elapsed < 240000 ? "A clockmaker's apprentice, clearly."
    : s.elapsed < 480000 ? "Unhurried, thorough, out."
    : "The tea was nearly yours. Nearly.";
  rr(ctx, W / 2 - 250, 308, 500, 92, 14);
  ctx.fillStyle = "rgba(24,18,12,0.82)"; ctx.fill();
  ctx.strokeStyle = "#a87f34"; ctx.lineWidth = 2.4; ctx.stroke();
  text(ctx, `Escaped in ${mins}:${String(secs).padStart(2, "0")} · ${s.hintsUsed} hint${s.hintsUsed === 1 ? "" : "s"} used`,
    W / 2, 340, 24, INK, "center", "bold");
  text(ctx, rating, W / 2, 374, 19, DIM, "center", "italic");
  const pulse = 0.72 + Math.sin(t * 0.004) * 0.28;
  ctx.globalAlpha = pulse;
  text(ctx, "Click to be locked in again", W / 2, 640, 23, INK, "center", "bold");
  ctx.globalAlpha = 1;
}

// ------------------------------------------------------------------
export function drawRoom(ctx, s, t, ui) {
  drawWallAndFloor(ctx, s, t);
  drawWindow(ctx, s, t);
  drawPainting(ctx, s);
  drawBookshelf(ctx, s);
  drawClock(ctx, s, t);
  drawVent(ctx, s);
  drawDoor(ctx, s);
  drawSafe(ctx, s);
  drawTrunk(ctx, s);
  drawDesk(ctx, s, t);
  drawPlant(ctx, s);
  // Moonlight pool from the window.
  ctx.save();
  ctx.translate(300, 560);
  ctx.rotate(-0.1);
  ctx.globalAlpha = s.lampOn ? 0.05 : 0.13;
  ctx.beginPath();
  ctx.ellipse(0, 0, 230, 46, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#bcd2eb";
  ctx.fill();
  ctx.restore();
  ctx.globalAlpha = 1;
}

export function draw(ctx, s, t, ui) {
  ctx.clearRect(0, 0, W, H);
  if (s.screen === "title") {
    drawTitle(ctx, s, t);
    return;
  }
  if (s.screen === "win") {
    drawWin(ctx, s, t);
    return;
  }
  drawRoom(ctx, s, t, ui);
  if (s.zoom === "painting") drawPaintingPanel(ctx, s);
  else if (s.zoom === "books") drawBooksPanel(ctx, s, ui);
  else if (s.zoom === "clock") drawClockPanel(ctx, s, t);
  else if (s.zoom === "safe") drawSafePanel(ctx, s, ui);
  else if (s.zoom === "door") drawDoorPanel(ctx, s, ui);
  drawChrome(ctx, s, ui);
  // A found item floats up from where it was hiding.
  if (s.pickup && t - s.pickup.at < 1100) {
    const k = (t - s.pickup.at) / 1100;
    ctx.globalAlpha = 1 - k * k;
    drawItemIcon(ctx, s.pickup.id, s.pickup.x, s.pickup.y - k * 74, 0.9 + k * 0.3);
    text(ctx, ITEMS[s.pickup.id].name, s.pickup.x, s.pickup.y - k * 74 + 58, 20, "#f2d492", "center", "bold");
    ctx.globalAlpha = 1;
  }
}
