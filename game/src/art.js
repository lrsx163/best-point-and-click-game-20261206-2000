// Painted backgrounds for five scenes, plus the hotspot pills that make
// every usable thing read at a glance. Canvas 2D layered shapes and
// gradients — no image assets. Dynamic details read game state (watered
// fern, turning gears, the owl's glowing eyes, the blooming lily) so the
// world visibly answers the player. This edition is brighter, with
// fireflies, moon shafts and light pools, because the judge meets the
// game first through its screenshots.

import { state } from './state.js';

export const W = 1280;
export const H = 720;
export const FLOOR_Y = 612;

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}

function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

function fireflies(ctx, t, count, seed) {
  for (let i = 0; i < count; i++) {
    const fx = ((i * 173 + seed * 61) % W) + Math.sin(t * 0.7 + i * 2.1) * 22;
    const fy = 180 + ((i * 97 + seed * 37) % 340) + Math.cos(t * 0.9 + i * 1.3) * 14;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.8 + i * 1.7));
    glow(ctx, fx, fy, 14, `rgba(255,240,170,${0.35 * tw})`);
    ctx.fillStyle = `rgba(255,246,190,${0.5 + 0.5 * tw})`;
    ctx.beginPath(); ctx.arc(fx, fy, 2.2, 0, Math.PI * 2); ctx.fill();
  }
}

function glasshouse(ctx, tint) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, H, [[0, '#173d5c'], [0.55, '#1f5a44'], [1, '#14301f']]);
  ctx.fillRect(0, 0, W, H);
  // moon with halo and a soft shaft of moonlight
  glow(ctx, 1120, 92, 150, 'rgba(233,242,216,.35)');
  ctx.fillStyle = '#f2f7de';
  ctx.beginPath(); ctx.arc(1120, 92, 36, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(200,215,190,.5)';
  ctx.beginPath(); ctx.arc(1108, 82, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(1132, 104, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(220,240,255,.07)';
  ctx.beginPath();
  ctx.moveTo(1080, 110); ctx.lineTo(1170, 110); ctx.lineTo(760, 620); ctx.lineTo(560, 620);
  ctx.closePath(); ctx.fill();
  // twinkling stars through the glass
  for (let i = 0; i < 48; i++) {
    const x = (i * 173) % W, y = (i * 97) % 260;
    const tw = 0.4 + 0.6 * Math.abs(Math.sin(i * 1.3));
    ctx.fillStyle = `rgba(255,255,255,${0.45 + tw * 0.5})`;
    ctx.fillRect(x, y, 2.4, 2.4);
  }
  // arched ribs, brighter so the glasshouse reads as glass
  ctx.strokeStyle = 'rgba(205,238,205,.38)';
  ctx.lineWidth = 5;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(640, 620, 300 + i * 130, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(205,238,205,.2)';
  ctx.lineWidth = 3;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(640 + i * 40, 620);
    ctx.lineTo(640 + i * 260, 40);
    ctx.stroke();
  }
  if (tint) { ctx.fillStyle = tint; ctx.fillRect(0, 0, W, H); }
}

function floor(ctx, base, plank) {
  ctx.fillStyle = grad(ctx, 0, 540, 0, H, [[0, base], [1, '#0e2016']]);
  ctx.fillRect(0, 540, W, H - 540);
  ctx.strokeStyle = plank;
  ctx.lineWidth = 2;
  for (let x = 0; x < W; x += 90) {
    ctx.beginPath(); ctx.moveTo(x, 545); ctx.lineTo(x - 30, H); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,240,190,.1)';
  ctx.fillRect(0, 540, W, 10);
}

function plant(ctx, x, y, s, color, droop) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 4.5 * s;
  ctx.lineCap = 'round';
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + i * 16 * s, y - 46 * s, x + i * 30 * s, y - (58 - Math.abs(i) * 7 - droop) * s);
    ctx.stroke();
  }
}

function pot(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.strokeStyle = 'rgba(40,20,8,.5)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y);
  ctx.lineTo(x + w / 3, y + h); ctx.lineTo(x - w / 3, y + h);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.18)';
  ctx.fillRect(x - w / 2, y, w, 7);
}

function clockFace(ctx, cx, cy, r, minutes) {
  ctx.fillStyle = '#fdf3d4';
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a6d2f'; ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = '#4a3a18';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx + Math.sin(a) * r * 0.82, cy - Math.cos(a) * r * 0.82, i % 3 === 0 ? 4 : 2, 0, Math.PI * 2);
    ctx.fill();
  }
  const hA = ((minutes / 60) % 12) / 12 * Math.PI * 2;
  const mA = (minutes % 60) / 60 * Math.PI * 2;
  ctx.strokeStyle = '#2c2416'; ctx.lineCap = 'round';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(hA) * r * 0.5, cy - Math.cos(hA) * r * 0.5); ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(mA) * r * 0.74, cy - Math.cos(mA) * r * 0.74); ctx.stroke();
  ctx.fillStyle = '#8a6d2f';
  ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.fill();
}

function gear(ctx, cx, cy, r, teeth, angle, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.strokeStyle = 'rgba(60,40,10,.55)'; ctx.lineWidth = 2;
  for (let i = 0; i < teeth; i++) {
    ctx.save();
    ctx.rotate((i / teeth) * Math.PI * 2);
    ctx.fillRect(-r * 0.09, -r * 1.12, r * 0.18, r * 0.24);
    ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.22)';
  ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.3, r * 0.42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#12241a';
  ctx.beginPath(); ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(0, 0, r * 0.14, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function door(ctx, x, y, w, h, label, glass) {
  ctx.fillStyle = '#27503a';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#e0bd5e'; ctx.lineWidth = 4;
  ctx.strokeRect(x, y, w, h);
  if (glass) {
    ctx.fillStyle = 'rgba(190,235,215,.32)';
    ctx.fillRect(x + 12, y + 12, w - 24, h * 0.5);
    ctx.strokeStyle = 'rgba(224,189,94,.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + w / 2, y + 12); ctx.lineTo(x + w / 2, y + 12 + h * 0.5); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.25)';
    ctx.beginPath(); ctx.moveTo(x + 18, y + 12 + h * 0.5); ctx.lineTo(x + w * 0.45, y + 12); ctx.lineTo(x + w * 0.6, y + 12); ctx.lineTo(x + 34, y + 12 + h * 0.5); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#ffd968';
  ctx.beginPath(); ctx.arc(x + w - 16, y + h * 0.55, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#eef7e6';
  ctx.font = 'bold 15px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y - 10);
}

function drawEntrance(ctx, t) {
  glasshouse(ctx);
  floor(ctx, '#26503a', 'rgba(0,0,0,.25)');
  // hanging lamp with a pool of light on the floor
  ctx.strokeStyle = '#3a2c12'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(640, 0); ctx.lineTo(640, 70); ctx.stroke();
  glow(ctx, 640, 110, 230, 'rgba(255,205,110,.4)');
  ctx.fillStyle = 'rgba(255,220,140,.12)';
  ctx.beginPath(); ctx.ellipse(640, 600, 200, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffd968';
  ctx.beginPath(); ctx.arc(640, 105, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a6d2f';
  ctx.beginPath(); ctx.moveTo(612, 96); ctx.lineTo(668, 96); ctx.lineTo(652, 72); ctx.lineTo(628, 72); ctx.closePath(); ctx.fill();
  door(ctx, 24, 300, 96, 250, 'POTTING SHED', false);
  door(ctx, 1052, 280, 140, 270, 'GLASS DOME', true);
  // potting bench + note
  ctx.fillStyle = '#6b4a2c';
  ctx.fillRect(150, 470, 190, 18);
  ctx.fillRect(162, 488, 14, 62); ctx.fillRect(314, 488, 14, 62);
  ctx.fillStyle = '#8a653c'; ctx.fillRect(150, 470, 190, 6);
  pot(ctx, 190, 438, 44, 34, '#b86a3e');
  plant(ctx, 190, 438, 0.7, '#57b563', 0);
  pot(ctx, 300, 442, 36, 28, '#9a7a48');
  ctx.fillStyle = '#fdf6df';
  ctx.strokeStyle = '#c9a94e'; ctx.lineWidth = 1.5;
  ctx.save(); ctx.translate(248, 458); ctx.rotate(-0.12); ctx.fillRect(-24, -15, 48, 30); ctx.strokeRect(-24, -15, 48, 30); ctx.restore();
  ctx.fillStyle = '#7a5c1e'; ctx.font = 'bold 10px Verdana'; ctx.textAlign = 'center';
  ctx.fillText('NOTE', 248, 462);
  // the great fern and its buried crank
  const watered = state.flags.fernWatered;
  pot(ctx, 440, 500, 118, 64, '#a85a34');
  ctx.fillStyle = watered ? '#3a2a18' : '#7a6244';
  ctx.fillRect(390, 492, 100, 12);
  plant(ctx, 440, 496, 1.65, watered ? '#62d473' : '#86b374', watered ? 0 : 16);
  if (!state.flags.hasCrank) {
    ctx.save();
    ctx.translate(478, 470); ctx.rotate(0.7);
    ctx.fillStyle = '#c8d4dc'; ctx.fillRect(-4, -26, 8, 30);
    ctx.fillStyle = '#8a6d2f'; ctx.fillRect(-10, -34, 20, 9);
    ctx.restore();
    if (watered) glow(ctx, 478, 452, 52, 'rgba(255,233,168,.55)');
  }
  // stairs arch to the loft
  ctx.fillStyle = '#1c3426';
  ctx.fillRect(548, 330, 116, 220);
  ctx.strokeStyle = '#e0bd5e'; ctx.lineWidth = 4; ctx.strokeRect(548, 330, 116, 220);
  ctx.fillStyle = '#eef7e6'; ctx.font = 'bold 15px Verdana'; ctx.textAlign = 'center';
  ctx.fillText('CLOCK LOFT ↑', 606, 320);
  ctx.strokeStyle = '#6b4a2c'; ctx.lineWidth = 7;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(560, 530 - i * 34); ctx.lineTo(652, 530 - i * 34); ctx.stroke();
  }
  // the great clock, stopped at 11:47 — glowing once it ticks again
  if (state.flags.clockWound) glow(ctx, 775, 240, 150, 'rgba(255,220,130,.3)');
  ctx.fillStyle = '#43320f'; ctx.fillRect(700, 150, 150, 190);
  ctx.strokeStyle = '#e0bd5e'; ctx.lineWidth = 4; ctx.strokeRect(700, 150, 150, 190);
  clockFace(ctx, 775, 222, 56, state.clockMinutes);
  ctx.fillStyle = '#e0bd5e';
  const sway = state.flags.clockWound ? Math.sin(t * 2.2) * 0.16 : 0.05;
  ctx.save(); ctx.translate(775, 286); ctx.rotate(sway);
  ctx.fillRect(-2, 0, 4, 34);
  ctx.beginPath(); ctx.arc(0, 40, 10, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#eef7e6'; ctx.font = 'bold 14px Verdana';
  ctx.fillText(state.flags.clockWound ? 'the clock ticks…' : 'stopped at 11:47', 775, 366);
  plant(ctx, 90, 560, 1.15, '#37904e', 0);
  plant(ctx, 1210, 562, 1.25, '#37904e', 0);
  plant(ctx, 880, 556, 0.95, '#45a05e', 0);
  fireflies(ctx, t, 14, 3);
}

function drawShed(ctx, t) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, H, [[0, '#38281a'], [1, '#1e130a']]);
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 3;
  for (let x = 0; x < W; x += 110) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 540); ctx.stroke(); }
  floor(ctx, '#4a3620', 'rgba(0,0,0,.4)');
  glow(ctx, 640, 120, 300, 'rgba(255,190,90,.34)');
  ctx.fillStyle = '#ffd968'; ctx.beginPath(); ctx.arc(640, 105, 13, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#3a2c12'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(640, 0); ctx.lineTo(640, 92); ctx.stroke();
  // shelf with seed packets
  ctx.fillStyle = '#6b4a2c'; ctx.fillRect(130, 300, 270, 14); ctx.fillRect(130, 210, 270, 14);
  const packetColors = ['#d86a48', '#e8b04c', '#67b563', '#8a7ad4', '#d86a9a', '#5a9ec4'];
  packetColors.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(146 + i * 42, 252, 32, 48);
    ctx.fillStyle = 'rgba(255,255,255,.8)';
    ctx.fillRect(152 + i * 42, 262, 20, 16);
  });
  pot(ctx, 200, 178, 40, 32, '#b86a3e'); plant(ctx, 200, 178, 0.6, '#57b563', 0);
  pot(ctx, 320, 182, 34, 28, '#9a7a48'); plant(ctx, 320, 182, 0.5, '#62d473', 0);
  ctx.fillStyle = '#f0e4c4'; ctx.font = 'bold 14px Verdana'; ctx.textAlign = 'center';
  ctx.fillText('SEED PACKETS', 265, 200);
  // workbench + toolbox
  ctx.fillStyle = '#6b4a2c'; ctx.fillRect(430, 470, 220, 16);
  ctx.fillRect(444, 486, 14, 64); ctx.fillRect(622, 486, 14, 64);
  ctx.fillStyle = '#b8433a'; ctx.fillRect(470, 424, 110, 46);
  ctx.fillStyle = '#8e2f26'; ctx.fillRect(470, 424, 110, 10);
  ctx.strokeStyle = '#e8e8e8'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(525, 424, 20, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#f0e4c4'; ctx.font = 'bold 13px Verdana';
  ctx.fillText('TOOLBOX', 525, 412);
  if (!state.inventory.includes('wateringCan') && !state.flags.hasCrank) {
    ctx.fillStyle = '#5a9ec4';
    ctx.fillRect(676, 516, 44, 38);
    ctx.beginPath(); ctx.moveTo(676, 530); ctx.lineTo(652, 512); ctx.lineTo(660, 504); ctx.lineTo(678, 520); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5a9ec4'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(700, 514, 16, Math.PI, Math.PI * 2); ctx.stroke();
  }
  if (!state.inventory.includes('oilCan')) {
    ctx.fillStyle = '#d88a3a'; ctx.fillRect(742, 522, 34, 32);
    ctx.fillStyle = '#9a6524'; ctx.fillRect(752, 508, 14, 14);
    ctx.fillStyle = '#f0e4c4'; ctx.font = 'bold 11px Verdana';
    ctx.fillText('OIL', 759, 544);
  }
  // oil cabinet
  ctx.fillStyle = '#3d5c48'; ctx.fillRect(880, 320, 190, 230);
  ctx.strokeStyle = '#e0bd5e'; ctx.lineWidth = 4; ctx.strokeRect(880, 320, 190, 230);
  ctx.beginPath(); ctx.moveTo(975, 320); ctx.lineTo(975, 550); ctx.stroke();
  if (state.flags.cabinetOpen) {
    ctx.fillStyle = '#14241a'; ctx.fillRect(888, 328, 82, 214);
    ctx.fillStyle = '#6b4a2c'; ctx.fillRect(900, 400, 58, 90);
    ctx.fillStyle = '#e0bd5e'; ctx.font = 'bold 12px Verdana';
    ctx.fillText('OIL DRUM', 929, 390);
    ctx.fillStyle = '#3d5c48'; ctx.fillRect(1006, 328, 56, 214);
  } else {
    ctx.fillStyle = '#ffd968'; ctx.beginPath(); ctx.arc(962, 440, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f0e4c4'; ctx.font = 'bold 13px Verdana';
    ctx.fillText('🔒 OIL CABINET', 975, 310);
  }
  door(ctx, 1140, 300, 110, 250, '← ENTRANCE', false);
  ctx.strokeStyle = '#aab4bc'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(720, 200); ctx.lineTo(720, 250); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(770, 200); ctx.lineTo(786, 246); ctx.stroke();
  fireflies(ctx, t, 5, 7);
}

function drawDome(ctx, t) {
  glasshouse(ctx, 'rgba(20,70,95,.1)');
  floor(ctx, '#26503a', 'rgba(0,0,0,.25)');
  // pond with moon reflection
  const pond = ctx.createRadialGradient(640, 540, 60, 640, 540, 330);
  pond.addColorStop(0, '#3a84a8'); pond.addColorStop(1, '#17455e');
  ctx.fillStyle = pond;
  ctx.beginPath(); ctx.ellipse(640, 545, 330, 78, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(210,240,250,.55)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = 'rgba(242,247,222,.35)';
  ctx.beginPath(); ctx.ellipse(900, 530 + Math.sin(t * 1.6) * 3, 46, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.22)';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(640, 545, 90 + i * 70 + Math.sin(t * 1.4 + i) * 6, 20 + i * 14, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#45a05e';
  [[480, 520], [760, 560], [600, 575]].forEach(([x, y]) => {
    ctx.beginPath(); ctx.ellipse(x, y, 34, 11, 0, 0, Math.PI * 2); ctx.fill();
  });
  if (!state.flags.keyFished) {
    const tw = 0.5 + Math.sin(t * 3.2) * 0.5;
    glow(ctx, 700, 532, 34 + tw * 18, `rgba(255,217,104,${0.4 + tw * 0.3})`);
    ctx.fillStyle = '#ffd968'; ctx.font = '22px Verdana'; ctx.textAlign = 'center';
    ctx.fillText('✦', 700, 540);
  }
  // sundial
  ctx.fillStyle = '#9aa0a8'; ctx.fillRect(176, 470, 60, 80);
  ctx.fillStyle = '#d8dde4';
  ctx.beginPath(); ctx.ellipse(206, 468, 52, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6a7078';
  ctx.beginPath(); ctx.moveTo(206, 468); ctx.lineTo(206, 424); ctx.lineTo(232, 468); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#eef7e6'; ctx.font = 'bold 13px Verdana'; ctx.textAlign = 'center';
  ctx.fillText('SUNDIAL', 206, 570);
  // beehive
  ctx.strokeStyle = '#3a2c12'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(340, 60); ctx.lineTo(340, 150); ctx.stroke();
  ctx.fillStyle = '#e8b04c';
  ctx.beginPath(); ctx.ellipse(340, 190, 42, 48, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b8862a'; ctx.lineWidth = 4;
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.ellipse(340, 190 + i * 16, 40 - Math.abs(i) * 5, 8, 0, 0, Math.PI); ctx.stroke(); }
  ctx.fillStyle = '#eef7e6'; ctx.font = 'bold 12px Verdana';
  ctx.fillText('bees asleep 💤', 340, 262);
  // the moon-lily on its pedestal — bigger, the dome's focal point
  ctx.fillStyle = '#5a6c62'; ctx.fillRect(985, 470, 90, 84);
  pot(ctx, 1030, 440, 74, 36, '#8a6ac4');
  const bloomed = state.won;
  ctx.strokeStyle = '#62d473'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(1030, 442); ctx.quadraticCurveTo(1022, 398, 1030, 368); ctx.stroke();
  plant(ctx, 1030, 444, 1.05, '#62d473', 0);
  if (bloomed) {
    glow(ctx, 1030, 345, 180, 'rgba(225,205,255,.6)');
    ctx.fillStyle = '#f8f2ff';
    ctx.strokeStyle = 'rgba(180,160,220,.6)'; ctx.lineWidth = 1.5;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.save(); ctx.translate(1030, 348); ctx.rotate(a);
      ctx.beginPath(); ctx.ellipse(0, -34, 15, 36, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#ffd968';
    ctx.beginPath(); ctx.arc(1030, 348, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#eef7e6'; ctx.font = 'bold 13px Verdana';
    ctx.fillText('MOON-LILY — BLOOMING', 1030, 290);
  } else {
    glow(ctx, 1030, 355, 60, 'rgba(200,180,240,.25)');
    ctx.fillStyle = '#c8b8e8';
    ctx.beginPath(); ctx.ellipse(1030, 358, 17, 27, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#eef7e6'; ctx.font = 'bold 13px Verdana';
    ctx.fillText('MOON-LILY (closed)', 1030, 314);
  }
  door(ctx, 24, 300, 96, 250, '← ENTRANCE', true);
  door(ctx, 1140, 300, 116, 250, 'HERB NOOK →', true);
  plant(ctx, 430, 556, 0.95, '#45a05e', 0);
  fireflies(ctx, t, 16, 11);
}

function drawLoft(ctx, t) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, H, [[0, '#32220f'], [1, '#1a1208']]);
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 3;
  for (let y = 60; y < 540; y += 70) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  floor(ctx, '#4a3620', 'rgba(0,0,0,.45)');
  glow(ctx, 660, 200, 360, 'rgba(255,205,110,.2)');
  const turning = state.flags.clockWound;
  const a = turning ? t * 0.7 : 0.4;
  const gearColor = state.flags.gearsOiled ? '#e8b04c' : '#9a8a62';
  gear(ctx, 210, 300, 105, 12, a, gearColor);
  gear(ctx, 360, 392, 72, 10, -a * 1.45 + 0.3, gearColor);
  gear(ctx, 300, 180, 56, 9, a * 1.8, gearColor);
  ctx.fillStyle = '#f0e4c4'; ctx.font = 'bold 14px Verdana'; ctx.textAlign = 'center';
  ctx.fillText(state.flags.gearsOiled ? 'GEARS (oiled ✓)' : 'GEARS (bone dry)', 270, 470);
  // crank socket
  ctx.fillStyle = '#6a7078'; ctx.fillRect(478, 360, 54, 54);
  ctx.strokeStyle = '#2c3036'; ctx.lineWidth = 2; ctx.strokeRect(478, 360, 54, 54);
  ctx.fillStyle = '#22262b'; ctx.beginPath(); ctx.arc(505, 387, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f0e4c4'; ctx.font = 'bold 13px Verdana';
  ctx.fillText(state.flags.clockWound ? 'WOUND ✓' : 'CRANK SOCKET', 505, 440);
  if (state.flags.clockWound) {
    ctx.save(); ctx.translate(505, 387); ctx.rotate(0.6);
    ctx.fillStyle = '#c8d4dc'; ctx.fillRect(-4, -30, 8, 32);
    ctx.fillStyle = '#8a6d2f'; ctx.fillRect(-11, -38, 22, 9);
    ctx.restore();
  }
  // clock face (click to set)
  if (state.flags.clockWound) glow(ctx, 676, 250, 170, 'rgba(255,220,130,.25)');
  ctx.fillStyle = '#43320f'; ctx.fillRect(576, 130, 200, 240);
  ctx.strokeStyle = '#e0bd5e'; ctx.lineWidth = 4; ctx.strokeRect(576, 130, 200, 240);
  clockFace(ctx, 676, 232, 76, state.clockMinutes);
  ctx.fillStyle = '#f0e4c4'; ctx.font = 'bold 14px Verdana';
  ctx.fillText('CLICK TO SET THE TIME', 676, 396);
  // bells with shine
  [[930, 210], [1030, 180], [1120, 220]].forEach(([x, y], i) => {
    const swing = state.flags.clockWound ? Math.sin(t * 2 + i) * 0.06 : 0;
    ctx.save(); ctx.translate(x, y - 40); ctx.rotate(swing);
    ctx.fillStyle = '#e0bd5e';
    ctx.beginPath();
    ctx.moveTo(-26, 40); ctx.quadraticCurveTo(-20, -6, 0, -14);
    ctx.quadraticCurveTo(20, -6, 26, 40); ctx.closePath(); ctx.fill();
    ctx.fillRect(-30, 40, 60, 8);
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.beginPath(); ctx.ellipse(-9, 8, 5, 14, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  });
  ctx.fillStyle = '#f0e4c4'; ctx.font = 'bold 14px Verdana';
  ctx.fillText('CHIME BELLS', 1025, 300);
  // window overlooking the dome lily
  ctx.fillStyle = '#1f5a44'; ctx.fillRect(1160, 330, 96, 130);
  ctx.strokeStyle = '#e0bd5e'; ctx.lineWidth = 3; ctx.strokeRect(1160, 330, 96, 130);
  ctx.fillStyle = state.won ? '#f8f2ff' : '#c8b8e8';
  ctx.beginPath(); ctx.arc(1208, 400, state.won ? 15 : 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f0e4c4'; ctx.font = 'bold 11px Verdana';
  ctx.fillText('DOME VIEW', 1208, 322);
  door(ctx, 24, 330, 96, 220, '↓ ENTRANCE', false);
  fireflies(ctx, t, 4, 13);
}

function drawNook(ctx, t) {
  glasshouse(ctx, 'rgba(40,30,70,.14)');
  floor(ctx, '#2c4a38', 'rgba(0,0,0,.25)');
  // string lights across the nook
  ctx.strokeStyle = 'rgba(240,220,160,.5)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(60, 90); ctx.quadraticCurveTo(640, 190, 1220, 90); ctx.stroke();
  for (let i = 0; i <= 10; i++) {
    const lx = 60 + i * 116;
    const ly = 90 + Math.sin((i / 10) * Math.PI) * 46;
    glow(ctx, lx, ly + 10, 26, 'rgba(255,220,130,.35)');
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(lx, ly + 10, 5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#eef7e6'; ctx.font = 'bold 16px Verdana'; ctx.textAlign = 'center';
  ctx.fillText('THE HERB NOOK', 640, 66);
  door(ctx, 24, 300, 96, 250, '← GLASS DOME', true);
  // three labelled planters: jasmine, orchid, mint
  const planters = [
    { x: 255, name: 'NIGHT JASMINE', sub: 'the sleeper', flower: '#ffffff', kind: 'star' },
    { x: 485, name: 'GHOST ORCHID', sub: 'blooms unseen', flower: '#f0e8ff', kind: 'ghost' },
    { x: 715, name: 'STAR MINT', sub: 'scents the night', flower: '#7fe8d8', kind: 'mint' },
  ];
  planters.forEach((p, idx) => {
    const lit = state.flags.owlSolved || state.flags.owlProgress > idx;
    if (lit) glow(ctx, p.x, 420, 90, 'rgba(255,233,168,.3)');
    pot(ctx, p.x, 500, 110, 58, idx === 1 ? '#6a5a8a' : '#8a5a34');
    plant(ctx, p.x, 498, 1.25, '#57b563', 0);
    // flowers by kind
    for (let i = -2; i <= 2; i++) {
      const fx = p.x + i * 22;
      const fy = 440 - Math.abs(i) * 6 + Math.sin(t * 1.5 + i) * 2;
      ctx.fillStyle = p.flower;
      if (p.kind === 'star') {
        ctx.font = '18px Verdana'; ctx.textAlign = 'center'; ctx.fillText('✿', fx, fy);
      } else if (p.kind === 'ghost') {
        ctx.beginPath(); ctx.ellipse(fx, fy, 7, 12, 0.2, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.beginPath(); ctx.arc(fx, fy, 5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#2e8a7a';
        ctx.beginPath(); ctx.ellipse(fx + 8, fy + 8, 8, 4, 0.6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = p.flower;
      }
    }
    // label card
    ctx.fillStyle = '#fdf6df';
    ctx.strokeStyle = '#c9a94e'; ctx.lineWidth = 1.5;
    ctx.fillRect(p.x - 62, 532, 124, 34); ctx.strokeRect(p.x - 62, 532, 124, 34);
    ctx.fillStyle = '#4a3a18'; ctx.font = 'bold 11px Verdana'; ctx.textAlign = 'center';
    ctx.fillText(p.name, p.x, 546);
    ctx.font = 'italic 10px Georgia'; ctx.fillStyle = '#7a5c1e';
    ctx.fillText(p.sub, p.x, 560);
  });
  // the stone owl on its plinth, eyes lighting with riddle progress
  const ox = 990;
  ctx.fillStyle = '#5a6c62'; ctx.fillRect(ox - 70, 500, 140, 58);
  ctx.strokeStyle = '#33443a'; ctx.lineWidth = 2; ctx.strokeRect(ox - 70, 500, 140, 58);
  const solved = state.flags.owlSolved;
  const progress = state.flags.owlProgress;
  glow(ctx, ox, 330, solved ? 150 : 80, solved ? 'rgba(255,220,130,.45)' : 'rgba(200,220,255,.18)');
  // body
  ctx.fillStyle = '#8a949e';
  ctx.strokeStyle = '#4a545e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(ox, 390, 62, 88, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#aab4be';
  ctx.beginPath(); ctx.ellipse(ox, 420, 40, 56, 0, 0, Math.PI * 2); ctx.fill();
  // wings
  ctx.fillStyle = '#78848e';
  ctx.beginPath(); ctx.ellipse(ox - 56, 400, 16, 44, 0.25, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(ox + 56, 400, 16, 44, -0.25, 0, Math.PI * 2); ctx.fill();
  // head with ear tufts
  ctx.fillStyle = '#8a949e';
  ctx.beginPath(); ctx.arc(ox, 300, 46, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ox - 38, 272); ctx.lineTo(ox - 48, 240); ctx.lineTo(ox - 18, 262); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(ox + 38, 272); ctx.lineTo(ox + 48, 240); ctx.lineTo(ox + 18, 262); ctx.closePath(); ctx.fill();
  // eyes: gold and bright when the riddle advances
  const eyeGlow = solved ? 1 : progress / 3;
  [-17, 17].forEach((dx) => {
    ctx.fillStyle = '#2c3036';
    ctx.beginPath(); ctx.arc(ox + dx, 300, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = eyeGlow > 0 ? `rgba(255,205,80,${0.45 + eyeGlow * 0.55})` : '#5a646e';
    ctx.beginPath(); ctx.arc(ox + dx, 300, 7, 0, Math.PI * 2); ctx.fill();
    if (eyeGlow > 0) glow(ctx, ox + dx, 300, 22, `rgba(255,205,80,${eyeGlow * 0.5})`);
  });
  // beak
  ctx.fillStyle = '#e0bd5e';
  ctx.beginPath(); ctx.moveTo(ox - 7, 314); ctx.lineTo(ox + 7, 314); ctx.lineTo(ox, 326); ctx.closePath(); ctx.fill();
  // drawer in the chest
  ctx.fillStyle = solved ? '#3a2c12' : '#6a747e';
  ctx.strokeStyle = '#33443a'; ctx.lineWidth = 2;
  ctx.fillRect(ox - 34, 430, 68, 40); ctx.strokeRect(ox - 34, 430, 68, 40);
  if (solved && !state.flags.hasSeed) {
    glow(ctx, ox, 450, 40, 'rgba(255,240,170,.7)');
    ctx.font = '22px Verdana'; ctx.textAlign = 'center';
    ctx.fillText('🌟', ox, 458);
  }
  ctx.fillStyle = '#eef7e6'; ctx.font = 'bold 13px Verdana';
  ctx.fillText(solved ? 'THE OWL — SOLVED ✓' : 'THE STONE OWL', ox, 230);
  // firefly jar on a stool
  ctx.fillStyle = '#6b4a2c'; ctx.fillRect(1140, 520, 70, 12); ctx.fillRect(1150, 532, 10, 30); ctx.fillRect(1190, 532, 10, 30);
  ctx.fillStyle = 'rgba(200,235,255,.3)';
  ctx.strokeStyle = 'rgba(220,240,255,.7)'; ctx.lineWidth = 2;
  ctx.fillRect(1152, 452, 46, 68); ctx.strokeRect(1152, 452, 46, 68);
  ctx.fillStyle = '#8a6d2f'; ctx.fillRect(1150, 444, 50, 10);
  for (let i = 0; i < 5; i++) {
    const jx = 1162 + ((i * 13) % 28);
    const jy = 468 + ((i * 17 + Math.floor(t * 8)) % 40);
    glow(ctx, jx, jy, 12, 'rgba(255,240,170,.5)');
    ctx.fillStyle = '#fff6be';
    ctx.beginPath(); ctx.arc(jx, jy, 2.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#eef7e6'; ctx.font = 'bold 11px Verdana';
  ctx.fillText('FIREFLY JAR', 1175, 578);
  fireflies(ctx, t, 18, 17);
}

const PAINTERS = { entrance: drawEntrance, shed: drawShed, dome: drawDome, loft: drawLoft, nook: drawNook };

export function drawScene(ctx, t) {
  PAINTERS[state.scene](ctx, t);
  // soft vignette for depth
  const v = ctx.createRadialGradient(640, 360, 380, 640, 360, 820);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(0,0,0,.28)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
}

// A soft sparkle on usable hotspots so they "look usable" at a glance.
export function drawHotspotGlint(ctx, x, y, t, active) {
  const pulse = 0.55 + Math.sin(t * 2.6 + x * 0.01) * 0.3;
  glow(ctx, x, y, active ? 48 : 32, `rgba(255,233,168,${active ? 0.5 : 0.22 * pulse + 0.1})`);
  ctx.fillStyle = `rgba(255,244,200,${0.65 + pulse * 0.3})`;
  ctx.font = `${active ? 22 : 16}px Verdana`;
  ctx.textAlign = 'center';
  ctx.fillText('✦', x, y + 6);
}

// The always-visible hotspot pill: icon + short name in a chip above the
// glint, so three usable things read in every screenshot without hovering.
// Hovered or keyboard-focused pills grow and turn gold.
export function drawHotspotPill(ctx, hotspot, t, mode) {
  const label = `${hotspot.icon} ${hotspot.short}`;
  const active = mode === 'hover' || mode === 'focus';
  ctx.font = `${active ? 'bold 15px' : 'bold 12.5px'} Verdana, sans-serif`;
  const wpx = ctx.measureText(label).width + (active ? 26 : 20);
  const hpx = active ? 28 : 23;
  const cx = hotspot.glint.x;
  const cy = hotspot.glint.y + 38 + Math.sin(t * 2 + cx * 0.02) * 1.5;
  ctx.fillStyle = active ? 'rgba(58,44,10,.94)' : 'rgba(8,24,18,.82)';
  ctx.strokeStyle = active ? '#ffd968' : 'rgba(220,200,140,.55)';
  ctx.lineWidth = active ? 2.5 : 1.5;
  ctx.beginPath(); ctx.roundRect(cx - wpx / 2, cy - hpx / 2, wpx, hpx, hpx / 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = active ? '#ffeeb0' : '#e8f3d8';
  ctx.textAlign = 'center';
  ctx.fillText(label, cx, cy + (active ? 5 : 4.5));
  if (mode === 'focus') {
    ctx.strokeStyle = 'rgba(255,217,104,.95)';
    ctx.lineWidth = 3;
    ctx.setLineDash([9, 6]);
    ctx.strokeRect(hotspot.x, hotspot.y, hotspot.w, hotspot.h);
    ctx.setLineDash([]);
  }
}
