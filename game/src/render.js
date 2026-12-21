// render.js — draws the whole room on one canvas: wall, furniture, locks, panels,
// inventory and overlays. All art is drawn with canvas primitives (original art, no images).
import { DIAL, FLOOR_Y, HOTSPOTS, INVENTORY, ITEMS, KEYPAD, SAFE_NUMBERS, TOPBAR, VIEW } from './config.js';
import { dialNumber, } from './puzzles.js';
import { hintIndex, hintReady, roomTime } from './state.js';

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, align = 'center', weight = '600', font = 'Georgia, serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function glowOutline(ctx, r) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255, 214, 130, 0.95)';
  ctx.lineWidth = 3;
  ctx.shadowColor = '#ffd682';
  ctx.shadowBlur = 14;
  ctx.strokeRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8);
  ctx.restore();
}

function drawKey(ctx, x, y, scale, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(6, -3, 26, 6);
  ctx.fillRect(24, 3, 5, 9);
  ctx.fillRect(31, 3, 5, 7);
  ctx.strokeStyle = color; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

function drawMapIcon(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#e8d9ac';
  ctx.fillRect(-14, -11, 28, 22);
  ctx.strokeStyle = '#7a5c2e'; ctx.lineWidth = 1.5;
  ctx.strokeRect(-14, -11, 28, 22);
  ctx.beginPath(); ctx.moveTo(-12, 4); ctx.quadraticCurveTo(-2, -8, 12, -2); ctx.stroke();
  ctx.fillStyle = '#8a2f2f';
  ctx.font = 'bold 9px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('29·14·7', 0, 7);
  ctx.restore();
}

function drawBookshelf(ctx, state, hover) {
  const r = HOTSPOTS.bookshelf;
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.fillStyle = '#5d4028';
  ctx.fillRect(r.x + 6, r.y + 6, r.w - 12, r.h - 12);
  const shelfYs = [r.y + 108, r.y + 216, r.y + 324];
  const spineColors = ['#7a2f2f', '#2f5d7a', '#7a6a2f', '#3d6b3a', '#6b3a5d', '#8a5a2b', '#2f4a6b', '#5d2f2f'];
  for (let s = 0; s < 3; s += 1) {
    let x = r.x + 14;
    for (let b = 0; b < 8; b += 1) {
      const bw = 16 + ((b * 7 + s * 3) % 9);
      const bh = 78 + ((b * 13 + s * 5) % 22);
      ctx.fillStyle = spineColors[(b + s * 2) % spineColors.length];
      ctx.fillRect(x, shelfYs[s] - bh, bw, bh);
      ctx.fillStyle = 'rgba(255,255,255,0.18)';
      ctx.fillRect(x, shelfYs[s] - bh, bw, 5);
      x += bw + 3;
    }
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(r.x + 6, shelfYs[s], r.w - 12, 10);
  }
  // The red book titled TIDES, second shelf — the margin note lives here.
  text(ctx, 'TIDES', r.x + 62, r.y + 196, 9, '#f3e6c8', 'center', '700');
  if (hover === 'bookshelf') glowOutline(ctx, r);
}

function drawPaintingAndSafe(ctx, state, hover) {
  const r = HOTSPOTS.painting;
  if (!state.paintingOpen) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5;
    ctx.fillStyle = '#8a6a2f';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.restore();
    ctx.fillStyle = '#1d3a4a';
    ctx.fillRect(r.x + 10, r.y + 10, r.w - 20, r.h - 20);
    // A harbour at dusk: sea, sky, a small ship, a compass rose.
    const g = ctx.createLinearGradient(0, r.y + 10, 0, r.y + r.h - 10);
    g.addColorStop(0, '#2c4a5e'); g.addColorStop(0.55, '#c98a4b'); g.addColorStop(0.56, '#274b5e'); g.addColorStop(1, '#16303e');
    ctx.fillStyle = g;
    ctx.fillRect(r.x + 10, r.y + 10, r.w - 20, r.h - 20);
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(r.x + 78, r.y + 78, 44, 8); // hull
    ctx.fillRect(r.x + 96, r.y + 44, 4, 36); // mast
    ctx.fillStyle = '#e8d9ac';
    ctx.beginPath(); ctx.moveTo(r.x + 100, r.y + 46); ctx.lineTo(r.x + 100, r.y + 74); ctx.lineTo(r.x + 124, r.y + 74); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#e8d9ac'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(r.x + 40, r.y + 42, 14, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(r.x + 40, r.y + 26); ctx.lineTo(r.x + 40, r.y + 58); ctx.moveTo(r.x + 24, r.y + 42); ctx.lineTo(r.x + 56, r.y + 42); ctx.stroke();
    text(ctx, '“The Harbour at Dusk”', r.x + r.w / 2, r.y + r.h - 16, 11, '#e8d9ac', 'center', '400', 'italic Georgia, serif');
    if (state.paintingLatched) {
      ctx.fillStyle = '#c9a227';
      ctx.beginPath(); ctx.arc(r.x + r.w - 16, r.y + r.h / 2, 6, 0, Math.PI * 2); ctx.fill();
    }
  } else {
    // Swung aside: the frame leans at the left edge, the safe behind it is exposed.
    ctx.save();
    ctx.translate(r.x + 8, r.y + r.h / 2);
    ctx.rotate(-0.5);
    ctx.fillStyle = '#8a6a2f';
    ctx.fillRect(-14, -r.h / 2, 34, r.h);
    ctx.fillStyle = '#1d3a4a';
    ctx.fillRect(-8, -r.h / 2 + 8, 22, r.h - 16);
    ctx.restore();
    const s = HOTSPOTS.safe;
    ctx.fillStyle = '#2b2f33';
    roundRect(ctx, s.x, s.y, s.w, s.h, 8); ctx.fill();
    ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 2;
    roundRect(ctx, s.x + 4, s.y + 4, s.w - 8, s.h - 8, 6); ctx.stroke();
    if (!state.safeOpen) {
      ctx.fillStyle = '#454b52';
      ctx.beginPath(); ctx.arc(s.x + s.w / 2, s.y + s.h / 2, 30, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(s.x + s.w / 2, s.y + s.h / 2, 30, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s.x + s.w / 2, s.y + s.h / 2); ctx.lineTo(s.x + s.w / 2, s.y + s.h / 2 - 30); ctx.stroke();
      ctx.fillStyle = '#c9a227';
      ctx.beginPath(); ctx.arc(s.x + s.w / 2, s.y + s.h / 2, 6, 0, Math.PI * 2); ctx.fill();
      text(ctx, 'SAFE', s.x + s.w / 2, s.y + s.h - 16, 11, '#c9a227');
    } else {
      ctx.fillStyle = '#0e0f11';
      ctx.fillRect(s.x + 10, s.y + 10, s.w - 20, s.h - 20);
      text(ctx, 'empty', s.x + s.w / 2, s.y + s.h / 2, 12, '#5a6068', 'center', '400', 'italic Georgia, serif');
    }
  }
  if (hover === 'painting') glowOutline(ctx, r);
  if (hover === 'safe' && state.paintingOpen) glowOutline(ctx, HOTSPOTS.safe);
}

function drawClock(ctx, state, hover) {
  const r = HOTSPOTS.clock;
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
  ctx.fillStyle = '#3a2a18';
  ctx.beginPath(); ctx.arc(cx, cy, 54, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#f3ead2';
  ctx.beginPath(); ctx.arc(cx, cy, 46, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 2;
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.sin(a) * 40, cy - Math.cos(a) * 40);
    ctx.lineTo(cx + Math.sin(a) * 46, cy - Math.cos(a) * 46);
    ctx.stroke();
  }
  // Stopped at 4:17 — hour hand just past 4, minute hand on 17 minutes.
  const hourA = ((4 + 17 / 60) / 12) * Math.PI * 2;
  const minA = (17 / 60) * Math.PI * 2;
  ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(hourA) * 24, cy - Math.cos(hourA) * 24); ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(minA) * 36, cy - Math.cos(minA) * 36); ctx.stroke();
  ctx.fillStyle = '#8a2f2f';
  ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fill();
  if (hover === 'clock') glowOutline(ctx, r);
}

function drawDesk(ctx, state, hover) {
  const d = HOTSPOTS.desk;
  // Desk body and top.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(d.x, d.y + 20, d.w, 100);
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(d.x - 12, d.y, d.w + 24, 22);
  ctx.fillStyle = '#5d4028';
  ctx.fillRect(d.x - 12, d.y, d.w + 24, 6);
  // Drawer front.
  const dr = HOTSPOTS.drawer;
  ctx.fillStyle = state.drawerOpen ? '#2b1d12' : '#7a5230';
  ctx.fillRect(dr.x, dr.y, dr.w, dr.h);
  ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 2;
  ctx.strokeRect(dr.x, dr.y, dr.w, dr.h);
  if (state.drawerLocked) {
    ctx.fillStyle = '#c9a227';
    roundRect(ctx, dr.x + dr.w / 2 - 26, dr.y + 22, 52, 26, 6); ctx.fill();
    ctx.fillStyle = '#2b2f33';
    for (let i = 0; i < 3; i += 1) { ctx.beginPath(); ctx.arc(dr.x + dr.w / 2 - 15 + i * 15, dr.y + 35, 4, 0, Math.PI * 2); ctx.fill(); }
  } else if (state.drawerOpen) {
    ctx.fillStyle = '#e8d9ac';
    ctx.fillRect(dr.x + 8, dr.y + 8, dr.w - 16, 18);
    text(ctx, 'empty', dr.x + dr.w / 2, dr.y + 40, 11, '#8a7a5a', 'center', '400', 'italic Georgia, serif');
  }
  // Brass knob.
  ctx.fillStyle = '#c9a227';
  ctx.beginPath(); ctx.arc(dr.x + dr.w / 2, dr.y + dr.h - 12, 6, 0, Math.PI * 2); ctx.fill();
  // Lamp.
  const l = HOTSPOTS.lamp;
  if (state.lampOn) {
    const lg = ctx.createRadialGradient(l.x + 35, l.y + 20, 10, l.x + 35, l.y + 20, 150);
    lg.addColorStop(0, 'rgba(255, 205, 110, 0.28)');
    lg.addColorStop(1, 'rgba(255, 205, 110, 0)');
    ctx.fillStyle = lg;
    ctx.fillRect(l.x - 120, l.y - 110, 300, 260);
  }
  ctx.fillStyle = '#2b2f33';
  ctx.fillRect(l.x + 28, l.y + 62, 14, 16); // base
  ctx.fillRect(l.x + 32, l.y + 26, 6, 38); // stem
  ctx.fillStyle = state.lampOn ? '#ffd682' : '#5a4a2a';
  ctx.beginPath(); ctx.moveTo(l.x + 12, l.y + 30); ctx.lineTo(l.x + 58, l.y + 30); ctx.lineTo(l.x + 50, l.y + 4); ctx.lineTo(l.x + 20, l.y + 4); ctx.closePath(); ctx.fill();
  // Papers, inkwell, quill on the desk.
  ctx.fillStyle = '#e8e0c8';
  ctx.save(); ctx.translate(d.x + 300, d.y + 2); ctx.rotate(0.06); ctx.fillRect(0, 0, 70, 18); ctx.restore();
  ctx.fillStyle = '#1a1a1a';
  ctx.fillRect(d.x + 250, d.y + 4, 12, 12);
  ctx.strokeStyle = '#e8e0c8'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(d.x + 262, d.y + 4); ctx.quadraticCurveTo(d.x + 290, d.y - 14, d.x + 305, d.y - 6); ctx.stroke();
  if (hover === 'drawer') glowOutline(ctx, dr);
  if (hover === 'lamp') glowOutline(ctx, l);
  if (hover === 'desk') glowOutline(ctx, d);
}

function drawRug(ctx, state, hover) {
  ctx.save();
  ctx.fillStyle = '#5d2f2f';
  ctx.beginPath(); ctx.ellipse(650, 600, 260, 46, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(650, 600, 240, 38, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(650, 600, 150, 24, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  if (hover === 'rug') {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 214, 130, 0.95)'; ctx.lineWidth = 3;
    ctx.shadowColor = '#ffd682'; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.ellipse(650, 600, 260, 46, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
}

function drawDoor(ctx, state, hover) {
  const r = HOTSPOTS.door;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(r.x - 8, r.y - 8, r.w + 16, r.h + 8);
  ctx.restore();
  ctx.fillStyle = '#5d4028';
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 3;
  ctx.strokeRect(r.x + 18, r.y + 22, r.w - 36, 150);
  ctx.strokeRect(r.x + 18, r.y + 200, r.w - 36, 150);
  ctx.strokeRect(r.x + 18, r.y + 372, r.w - 36, 60);
  // Brass handle and keyhole.
  ctx.fillStyle = '#c9a227';
  ctx.beginPath(); ctx.arc(r.x + 26, r.y + 250, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(r.x + 26, r.y + 244, 34, 6);
  ctx.beginPath(); ctx.arc(r.x + 26, r.y + 282, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(r.x + 22, r.y + 282, 8, 12);
  // Plaque: the cartographer's name.
  ctx.fillStyle = '#e8d9ac';
  roundRect(ctx, r.x + 30, r.y + 60, r.w - 60, 34, 4); ctx.fill();
  text(ctx, 'E. MARLOWE', r.x + r.w / 2, r.y + 72, 13, '#3a2a18', 'center', '700');
  text(ctx, 'CARTOGRAPHER', r.x + r.w / 2, r.y + 86, 8, '#5d4a2a', 'center', '400');
  if (hover === 'door') glowOutline(ctx, r);
}

function drawInventory(ctx, state, hover) {
  const bar = INVENTORY;
  ctx.fillStyle = 'rgba(12, 14, 18, 0.92)';
  ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(bar.x, bar.y, bar.w, 2);
  text(ctx, 'INVENTORY', 70, bar.y + 26, 12, '#c9a227', 'left', '700');
  state.inventory.forEach((id, i) => {
    const x = 150 + i * (bar.slot + bar.gap);
    const y = bar.y + 4;
    ctx.fillStyle = hover === `item:${id}` ? '#3a3f47' : '#23262c';
    roundRect(ctx, x, y, bar.slot, bar.slot, 6); ctx.fill();
    ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 1;
    roundRect(ctx, x, y, bar.slot, bar.slot, 6); ctx.stroke();
    if (id === 'brassKey') drawKey(ctx, x + 12, y + 22, 0.8, '#d8b45a');
    if (id === 'goldenKey') drawKey(ctx, x + 12, y + 22, 0.8, '#ffd700');
    if (id === 'mapFragment') drawMapIcon(ctx, x + 22, y + 22, 1);
  });
  const names = state.inventory.map((id) => ITEMS[id].name).join('  ·  ');
  if (names) text(ctx, names, 150 + state.inventory.length * (bar.slot + bar.gap) + 8, bar.y + 26, 13, '#e8e0c8', 'left', '400');
  else text(ctx, 'Nothing yet — search the room.', 150, bar.y + 26, 13, '#8a8f98', 'left', '400', 'italic Georgia, serif');
}

function drawTopBar(ctx, state, hover) {
  ctx.fillStyle = 'rgba(12, 14, 18, 0.85)';
  ctx.fillRect(0, 0, VIEW.width, 52);
  text(ctx, 'THE CARTOGRAPHER’S STUDY', 20, 27, 18, '#e8d9ac', 'left', '700');
  text(ctx, `⏱ ${roomTime(state)}`, VIEW.width / 2, 27, 15, '#c9c9c9', 'center', '400');
  const h = TOPBAR.hint;
  const ready = hintReady(state) && !state.won;
  ctx.fillStyle = ready ? '#c9a227' : '#3a3f47';
  roundRect(ctx, h.x, h.y, h.w, h.h, 6); ctx.fill();
  ctx.strokeStyle = ready ? '#ffd682' : '#5a6068'; ctx.lineWidth = 1;
  roundRect(ctx, h.x, h.y, h.w, h.h, 6); ctx.stroke();
  text(ctx, ready ? '💡 Hint (H)' : '💡 Hint…', h.x + h.w / 2, h.y + 17, 13, ready ? '#1a1a1a' : '#8a8f98');
  if (hover === 'hint') {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 214, 130, 0.95)'; ctx.lineWidth = 2;
    roundRect(ctx, h.x - 2, h.y - 2, h.w + 4, h.h + 4, 8); ctx.stroke();
    ctx.restore();
  }
}

function drawToast(ctx, state) {
  if (Date.now() > state.toastUntil) return;
  ctx.save();
  ctx.fillStyle = 'rgba(12, 14, 18, 0.88)';
  const w = 900;
  roundRect(ctx, (VIEW.width - w) / 2, 622, w, 38, 8); ctx.fill();
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 1;
  roundRect(ctx, (VIEW.width - w) / 2, 622, w, 38, 8); ctx.stroke();
  text(ctx, state.toast, VIEW.width / 2, 641, 14, '#f3ead2', 'center', '400');
  ctx.restore();
}

function drawKeypad(ctx, state, hover) {
  const k = KEYPAD;
  const shake = Date.now() < state.shakeUntil ? (Math.random() * 8 - 4) : 0;
  ctx.save();
  ctx.translate(shake, 0);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#23262c';
  roundRect(ctx, k.x, k.y, k.w, k.h, 12); ctx.fill();
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 2;
  roundRect(ctx, k.x, k.y, k.w, k.h, 12); ctx.stroke();
  text(ctx, 'DESK DRAWER — 3 DIGITS', k.x + k.w / 2, k.y + 26, 15, '#e8d9ac');
  const d = k.display;
  ctx.fillStyle = '#101216';
  roundRect(ctx, d.x, d.y, d.w, d.h, 8); ctx.fill();
  text(ctx, state.keypadEntry ? state.keypadEntry.split('').join(' ') : '_ _ _', d.x + d.w / 2, d.y + 30, 28, '#ffd682', 'center', '700', 'monospace');
  if (state.keypadError) text(ctx, state.keypadError, k.x + k.w / 2, d.y + d.h + 22, 13, '#e88a8a', 'center', '400', 'italic Georgia, serif');
  const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'];
  const g = k.keys;
  const bw = (g.w - g.gap * (g.cols - 1)) / g.cols;
  const bh = (g.h - g.gap * (g.rows - 1)) / g.rows;
  labels.forEach((label, i) => {
    const col = i % g.cols, row = Math.floor(i / g.cols);
    const x = g.x + col * (bw + g.gap), y = g.y + row * (bh + g.gap);
    const isHover = hover === `key:${label}`;
    ctx.fillStyle = label === 'OK' ? '#2f5d3a' : isHover ? '#3a3f47' : '#2b2f36';
    roundRect(ctx, x, y, bw, bh, 8); ctx.fill();
    ctx.strokeStyle = label === 'OK' ? '#7ac98a' : '#5a6068'; ctx.lineWidth = 1;
    roundRect(ctx, x, y, bw, bh, 8); ctx.stroke();
    text(ctx, label, x + bw / 2, y + bh / 2 + 1, 20, '#f3ead2', 'center', '700', 'monospace');
  });
  text(ctx, '✕', k.close.x + 15, k.close.y + 15, 16, '#c9c9c9');
  ctx.restore();
}

function drawDial(ctx, state, hover) {
  const p = DIAL;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#23262c';
  roundRect(ctx, p.x, p.y, p.w, p.h, 12); ctx.fill();
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 2;
  roundRect(ctx, p.x, p.y, p.w, p.h, 12); ctx.stroke();
  text(ctx, 'WALL SAFE — TURN THE DIAL', p.x + p.w / 2, p.y + 26, 15, '#e8d9ac');
  const c = p.centre;
  ctx.save();
  ctx.translate(c.x, c.y);
  ctx.fillStyle = '#101216';
  ctx.beginPath(); ctx.arc(0, 0, c.r + 14, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, c.r + 14, 0, Math.PI * 2); ctx.stroke();
  // Tick ring: 60 numbers, a mark every 5.
  ctx.rotate((state.dialAngle * Math.PI) / 180);
  for (let n = 0; n < 60; n += 1) {
    const a = (n / 60) * Math.PI * 2;
    const major = n % 5 === 0;
    ctx.strokeStyle = major ? '#e8d9ac' : '#5a6068';
    ctx.lineWidth = major ? 2.5 : 1;
    ctx.beginPath();
    ctx.moveTo(Math.sin(a) * (c.r - (major ? 16 : 8)), -Math.cos(a) * (c.r - (major ? 16 : 8)));
    ctx.lineTo(Math.sin(a) * c.r, -Math.cos(a) * c.r);
    ctx.stroke();
    if (major) {
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = '#e8d9ac';
      ctx.font = '700 13px monospace';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(String(n), 0, -c.r + 30);
      ctx.restore();
    }
  }
  ctx.restore();
  // Pointer at the top, and the current number.
  ctx.fillStyle = '#e84a4a';
  ctx.beginPath(); ctx.moveTo(c.x - 8, c.y - c.r - 22); ctx.lineTo(c.x + 8, c.y - c.r - 22); ctx.lineTo(c.x, c.y - c.r - 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2b2f33';
  ctx.beginPath(); ctx.arc(c.x, c.y, 26, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(c.x, c.y, 26, 0, Math.PI * 2); ctx.stroke();
  text(ctx, String(dialNumber(state)).padStart(2, '0'), c.x, c.y, 20, '#ffd682', 'center', '700', 'monospace');
  // Progress dots for the three numbers.
  SAFE_NUMBERS.forEach((n, i) => {
    const x = c.x - 60 + i * 60;
    ctx.fillStyle = i < state.dialStage ? '#7ac98a' : '#3a3f47';
    ctx.beginPath(); ctx.arc(x, p.y + 380, 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(x, p.y + 380, 10, 0, Math.PI * 2); ctx.stroke();
    text(ctx, i < state.dialStage ? String(n) : '·', x, p.y + 380, 11, '#1a1a1a', 'center', '700', 'monospace');
  });
  text(ctx, state.dialMessage, p.x + p.w / 2, p.y + 406, 13, '#f3ead2', 'center', '400', 'italic Georgia, serif');
  text(ctx, 'Drag the dial — or use ← → keys.', p.x + p.w / 2, p.y + 426, 11, '#8a8f98');
  const rb = p.reset;
  ctx.fillStyle = hover === 'dialReset' ? '#3a3f47' : '#2b2f36';
  roundRect(ctx, rb.x, rb.y, rb.w, rb.h, 8); ctx.fill();
  ctx.strokeStyle = '#5a6068'; ctx.lineWidth = 1;
  roundRect(ctx, rb.x, rb.y, rb.w, rb.h, 8); ctx.stroke();
  text(ctx, 'Reset combination', rb.x + rb.w / 2, rb.y + 18, 13, '#e8e0c8');
  text(ctx, '✕', p.close.x + 15, p.close.y + 15, 16, '#c9c9c9');
}

function drawMap(ctx, state) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.save();
  ctx.translate(640, 340);
  ctx.rotate(-0.02);
  ctx.fillStyle = '#e8d9ac';
  ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
  ctx.fillRect(-220, -150, 440, 300);
  ctx.restore();
  ctx.strokeStyle = '#7a5c2e'; ctx.lineWidth = 2;
  ctx.strokeRect(420, 190, 440, 300);
  text(ctx, 'TORN CHART — THE HARBOUR', 640, 220, 16, '#3a2a18', 'center', '700');
  ctx.beginPath(); ctx.moveTo(450, 330); ctx.quadraticCurveTo(560, 260, 640, 300); ctx.quadraticCurveTo(720, 340, 830, 290); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(640, 300); ctx.quadraticCurveTo(660, 380, 760, 420); ctx.stroke();
  ctx.fillStyle = '#8a2f2f';
  ctx.beginPath(); ctx.arc(760, 420, 6, 0, Math.PI * 2); ctx.fill();
  text(ctx, 'X', 760, 396, 18, '#8a2f2f', 'center', '700');
  text(ctx, '“29 — 14 — 7”', 640, 448, 26, '#3a2a18', 'center', '700');
  text(ctx, 'The safe turns: right, left, right.', 640, 474, 13, '#5d4a2a', 'center', '400', 'italic Georgia, serif');
  text(ctx, 'Click anywhere to put it away.  (Esc)', 640, 640, 12, '#c9c9c9');
}

function drawWin(ctx, state) {
  ctx.fillStyle = 'rgba(8, 10, 14, 0.9)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#ffd682';
  ctx.beginPath(); ctx.arc(640, 250, 64, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.font = '700 44px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('✦', 640, 252);
  text(ctx, 'YOU ESCAPED!', 640, 350, 44, '#ffd682', 'center', '700');
  text(ctx, 'The door swings open onto the harbour steps. E. Marlowe’s study keeps its secrets no longer.', 640, 398, 15, '#e8e0c8', 'center', '400', 'italic Georgia, serif');
  text(ctx, `Time  ${roomTime(state)}      Clicks  ${state.clicks}      Locks opened  3 / 3`, 640, 440, 16, '#c9c9c9');
  ctx.fillStyle = '#c9a227';
  roundRect(ctx, 540, 480, 200, 48, 10); ctx.fill();
  text(ctx, 'Play again  (R)', 640, 504, 16, '#1a1a1a', 'center', '700');
}

/** Draw the current frame. `hover` is the id of the hotspot under the mouse, or null. */
export function render(ctx, state, hover) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  // Wall.
  const wg = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  wg.addColorStop(0, '#23362f');
  wg.addColorStop(1, '#2e463c');
  ctx.fillStyle = wg;
  ctx.fillRect(0, 0, VIEW.width, FLOOR_Y);
  ctx.fillStyle = '#1d2c26';
  ctx.fillRect(0, 300, VIEW.width, 6);
  // Wainscot panels.
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2;
  for (let x = 40; x < VIEW.width; x += 130) ctx.strokeRect(x, 330, 100, 170);
  // Floor.
  const fg = ctx.createLinearGradient(0, FLOOR_Y, 0, VIEW.height);
  fg.addColorStop(0, '#6b4a2f');
  fg.addColorStop(1, '#4a3220');
  ctx.fillStyle = fg;
  ctx.fillRect(0, FLOOR_Y, VIEW.width, VIEW.height - FLOOR_Y);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1;
  for (let y = FLOOR_Y + 34; y < VIEW.height; y += 34) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW.width, y); ctx.stroke();
  }
  ctx.fillStyle = '#3a2a18';
  ctx.fillRect(0, FLOOR_Y - 8, VIEW.width, 8);

  drawRug(ctx, state, hover);
  drawBookshelf(ctx, state, hover);
  drawPaintingAndSafe(ctx, state, hover);
  drawClock(ctx, state, hover);
  drawDesk(ctx, state, hover);
  drawDoor(ctx, state, hover);

  // Lamp glow over everything when lit.
  if (state.lampOn && !state.won) {
    const lg = ctx.createRadialGradient(490, 350, 20, 490, 350, 260);
    lg.addColorStop(0, 'rgba(255, 205, 110, 0.10)');
    lg.addColorStop(1, 'rgba(255, 205, 110, 0)');
    ctx.fillStyle = lg;
    ctx.fillRect(200, 100, 580, 520);
  }

  drawTopBar(ctx, state, hover);
  drawToast(ctx, state);
  drawInventory(ctx, state, hover);

  if (state.panel === 'keypad') drawKeypad(ctx, state, hover);
  if (state.panel === 'dial') drawDial(ctx, state, hover);
  if (state.panel === 'map') drawMap(ctx, state);
  if (state.panel === 'win') drawWin(ctx, state);
}
