// Painted backgrounds for the four scenes. Canvas 2D, layered shapes and
// gradients — no image assets. Dynamic details read game state (watered fern,
// turning gears, the blooming lily) so the world visibly answers the player.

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

function glasshouse(ctx, tint) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, H, [[0, '#0e2438'], [0.55, '#173d33'], [1, '#0d2018']]);
  ctx.fillRect(0, 0, W, H);
  // moon + stars through the glass
  ctx.fillStyle = '#e9f2d8';
  ctx.beginPath(); ctx.arc(1120, 92, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(233,242,216,.25)';
  ctx.beginPath(); ctx.arc(1120, 92, 58, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.8)';
  for (let i = 0; i < 40; i++) {
    const x = (i * 173) % W, y = (i * 97) % 260;
    ctx.fillRect(x, y, 2, 2);
  }
  // arched ribs
  ctx.strokeStyle = 'rgba(190,225,190,.28)';
  ctx.lineWidth = 5;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.arc(640, 620, 300 + i * 130, Math.PI, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(190,225,190,.16)';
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
  ctx.fillStyle = grad(ctx, 0, 540, 0, H, [[0, base], [1, '#0a1710']]);
  ctx.fillRect(0, 540, W, H - 540);
  ctx.strokeStyle = plank;
  ctx.lineWidth = 2;
  for (let x = 0; x < W; x += 90) {
    ctx.beginPath(); ctx.moveTo(x, 545); ctx.lineTo(x - 30, H); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,240,190,.06)';
  ctx.fillRect(0, 540, W, 10);
}

function plant(ctx, x, y, s, color, droop) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 4 * s;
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
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y);
  ctx.lineTo(x + w / 3, y + h); ctx.lineTo(x - w / 3, y + h);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.14)';
  ctx.fillRect(x - w / 2, y, w, 7);
}

function clockFace(ctx, cx, cy, r, minutes) {
  ctx.fillStyle = '#f7ecd0';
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
  for (let i = 0; i < teeth; i++) {
    ctx.save();
    ctx.rotate((i / teeth) * Math.PI * 2);
    ctx.fillRect(-r * 0.09, -r * 1.12, r * 0.18, r * 0.24);
    ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#12241a';
  ctx.beginPath(); ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(0, 0, r * 0.14, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function door(ctx, x, y, w, h, label, glass) {
  ctx.fillStyle = '#20392a';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#c9a94e'; ctx.lineWidth = 4;
  ctx.strokeRect(x, y, w, h);
  if (glass) {
    ctx.fillStyle = 'rgba(170,220,200,.25)';
    ctx.fillRect(x + 12, y + 12, w - 24, h * 0.5);
    ctx.strokeStyle = 'rgba(201,169,78,.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + w / 2, y + 12); ctx.lineTo(x + w / 2, y + 12 + h * 0.5); ctx.stroke();
  }
  ctx.fillStyle = '#ffd968';
  ctx.beginPath(); ctx.arc(x + w - 16, y + h * 0.55, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8f3e4';
  ctx.font = 'bold 15px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y - 10);
}

function drawEntrance(ctx, t) {
  glasshouse(ctx);
  floor(ctx, '#1d3a28', 'rgba(0,0,0,.25)');
  // hanging lamp
  ctx.strokeStyle = '#3a2c12'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(640, 0); ctx.lineTo(640, 70); ctx.stroke();
  glow(ctx, 640, 110, 190, 'rgba(255,205,110,.35)');
  ctx.fillStyle = '#ffd968';
  ctx.beginPath(); ctx.arc(640, 105, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a6d2f';
  ctx.beginPath(); ctx.moveTo(612, 96); ctx.lineTo(668, 96); ctx.lineTo(652, 72); ctx.lineTo(628, 72); ctx.closePath(); ctx.fill();
  // shed door (left), dome door (right)
  door(ctx, 24, 300, 96, 250, 'POTTING SHED', false);
  door(ctx, 1052, 280, 140, 270, 'GLASS DOME', true);
  // potting bench + note
  ctx.fillStyle = '#5a4026';
  ctx.fillRect(150, 470, 190, 18);
  ctx.fillRect(162, 488, 14, 62); ctx.fillRect(314, 488, 14, 62);
  ctx.fillStyle = '#7a5a34'; ctx.fillRect(150, 470, 190, 6);
  pot(ctx, 190, 438, 44, 34, '#a85f38');
  plant(ctx, 190, 438, 0.7, '#4f9e57', 0);
  pot(ctx, 300, 442, 36, 28, '#8a6d3f');
  ctx.fillStyle = '#fdf6df';
  ctx.save(); ctx.translate(248, 458); ctx.rotate(-0.12); ctx.fillRect(-22, -14, 44, 28); ctx.restore();
  ctx.fillStyle = '#7a5c1e'; ctx.font = '10px Verdana'; ctx.textAlign = 'center';
  ctx.fillText('NOTE', 248, 462);
  // the great fern and its buried crank
  const watered = state.flags.fernWatered;
  pot(ctx, 440, 500, 110, 62, '#96502e');
  ctx.fillStyle = watered ? '#3a2a18' : '#6b543a';
  ctx.fillRect(392, 492, 96, 12);
  plant(ctx, 440, 496, 1.5, watered ? '#57c46a' : '#7a9e6a', watered ? 0 : 16);
  if (!state.flags.hasCrank) {
    ctx.save();
    ctx.translate(478, 470); ctx.rotate(0.7);
    ctx.fillStyle = '#b8c4cc'; ctx.fillRect(-4, -26, 8, 30);
    ctx.fillStyle = '#8a6d2f'; ctx.fillRect(-10, -34, 20, 9);
    ctx.restore();
    if (watered) glow(ctx, 478, 452, 44, 'rgba(255,233,168,.5)');
  }
  // stairs arch to the loft
  ctx.fillStyle = '#16281d';
  ctx.fillRect(548, 330, 116, 220);
  ctx.strokeStyle = '#c9a94e'; ctx.lineWidth = 4; ctx.strokeRect(548, 330, 116, 220);
  ctx.fillStyle = '#e8f3e4'; ctx.font = 'bold 15px Verdana'; ctx.textAlign = 'center';
  ctx.fillText('CLOCK LOFT ↑', 606, 320);
  ctx.strokeStyle = '#5a4026'; ctx.lineWidth = 7;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(560, 530 - i * 34); ctx.lineTo(652, 530 - i * 34); ctx.stroke();
  }
  // the great clock, stopped at 11:47
  ctx.fillStyle = '#3a2c12'; ctx.fillRect(700, 150, 150, 190);
  ctx.strokeStyle = '#c9a94e'; ctx.lineWidth = 4; ctx.strokeRect(700, 150, 150, 190);
  clockFace(ctx, 775, 222, 56, state.clockMinutes);
  ctx.fillStyle = '#c9a94e';
  const sway = state.flags.clockWound ? Math.sin(t * 2.2) * 0.16 : 0.05;
  ctx.save(); ctx.translate(775, 286); ctx.rotate(sway);
  ctx.fillRect(-2, 0, 4, 34);
  ctx.beginPath(); ctx.arc(0, 40, 10, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#e8f3e4'; ctx.font = 'bold 14px Verdana';
  ctx.fillText(state.flags.clockWound ? 'the clock ticks…' : 'stopped at 11:47', 775, 366);
  // side plants for depth
  plant(ctx, 90, 560, 1.1, '#2f7a44', 0);
  plant(ctx, 1210, 562, 1.2, '#2f7a44', 0);
  plant(ctx, 880, 556, 0.9, '#3c8a52', 0);
}

function drawShed(ctx, t) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, H, [[0, '#2a1f14'], [1, '#171008']]);
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 3;
  for (let x = 0; x < W; x += 110) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 540); ctx.stroke(); }
  floor(ctx, '#3a2a18', 'rgba(0,0,0,.4)');
  glow(ctx, 640, 120, 260, 'rgba(255,190,90,.28)');
  ctx.fillStyle = '#ffd968'; ctx.beginPath(); ctx.arc(640, 105, 13, 0, Math.PI * 2); ctx.fill();
  // shelf with seed packets
  ctx.fillStyle = '#5a4026'; ctx.fillRect(130, 300, 270, 14); ctx.fillRect(130, 210, 270, 14);
  const packetColors = ['#c45a3a', '#d8a03c', '#5a9e57', '#7a6ac4', '#c45a8a', '#4a8ab0'];
  packetColors.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(146 + i * 42, 252, 32, 48);
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    ctx.fillRect(152 + i * 42, 262, 20, 16);
  });
  pot(ctx, 200, 178, 40, 32, '#a85f38'); plant(ctx, 200, 178, 0.6, '#4f9e57', 0);
  pot(ctx, 320, 182, 34, 28, '#8a6d3f'); plant(ctx, 320, 182, 0.5, '#57c46a', 0);
  ctx.fillStyle = '#e8dcc0'; ctx.font = 'bold 14px Verdana'; ctx.textAlign = 'center';
  ctx.fillText('SEED PACKETS', 265, 200);
  // workbench + toolbox
  ctx.fillStyle = '#5a4026'; ctx.fillRect(430, 470, 220, 16);
  ctx.fillRect(444, 486, 14, 64); ctx.fillRect(622, 486, 14, 64);
  ctx.fillStyle = '#a83a2e'; ctx.fillRect(470, 424, 110, 46);
  ctx.fillStyle = '#7e2a20'; ctx.fillRect(470, 424, 110, 10);
  ctx.strokeStyle = '#d8d8d8'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(525, 424, 20, Math.PI, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#e8dcc0'; ctx.font = 'bold 13px Verdana';
  ctx.fillText('TOOLBOX', 525, 412);
  // watering can on the floor (until taken)
  if (!state.inventory.includes('wateringCan') && !state.flags.hasCrank) {
    ctx.fillStyle = '#4a8ab0';
    ctx.fillRect(676, 516, 44, 38);
    ctx.beginPath(); ctx.moveTo(676, 530); ctx.lineTo(652, 512); ctx.lineTo(660, 504); ctx.lineTo(678, 520); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#4a8ab0'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(700, 514, 16, Math.PI, Math.PI * 2); ctx.stroke();
  }
  // oil can (until taken)
  if (!state.inventory.includes('oilCan')) {
    ctx.fillStyle = '#c47a2e'; ctx.fillRect(742, 522, 34, 32);
    ctx.fillStyle = '#8a5a1e'; ctx.fillRect(752, 508, 14, 14);
    ctx.fillStyle = '#e8dcc0'; ctx.font = 'bold 11px Verdana';
    ctx.fillText('OIL', 759, 544);
  }
  // oil cabinet
  ctx.fillStyle = '#31473a'; ctx.fillRect(880, 320, 190, 230);
  ctx.strokeStyle = '#c9a94e'; ctx.lineWidth = 4; ctx.strokeRect(880, 320, 190, 230);
  ctx.beginPath(); ctx.moveTo(975, 320); ctx.lineTo(975, 550); ctx.stroke();
  if (state.flags.cabinetOpen) {
    ctx.fillStyle = '#101c14'; ctx.fillRect(888, 328, 82, 214);
    ctx.fillStyle = '#5a4026'; ctx.fillRect(900, 400, 58, 90);
    ctx.fillStyle = '#c9a94e'; ctx.font = 'bold 12px Verdana';
    ctx.fillText('OIL DRUM', 929, 390);
    ctx.fillStyle = '#31473a'; ctx.fillRect(1006, 328, 56, 214);
  } else {
    ctx.fillStyle = '#ffd968'; ctx.beginPath(); ctx.arc(962, 440, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8dcc0'; ctx.font = 'bold 13px Verdana';
    ctx.fillText('🔒 OIL CABINET', 975, 310);
  }
  door(ctx, 1140, 300, 110, 250, '← ENTRANCE', false);
  // hanging tools silhouettes
  ctx.strokeStyle = '#9aa4ac'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(720, 200); ctx.lineTo(720, 250); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(770, 200); ctx.lineTo(786, 246); ctx.stroke();
}

function drawDome(ctx, t) {
  glasshouse(ctx, 'rgba(20,60,80,.12)');
  floor(ctx, '#1d3a28', 'rgba(0,0,0,.25)');
  // pond
  const pond = ctx.createRadialGradient(640, 540, 60, 640, 540, 330);
  pond.addColorStop(0, '#2e6b8a'); pond.addColorStop(1, '#123a4e');
  ctx.fillStyle = pond;
  ctx.beginPath(); ctx.ellipse(640, 545, 330, 78, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(190,230,240,.5)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.18)';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(640, 545, 90 + i * 70 + Math.sin(t * 1.4 + i) * 6, 20 + i * 14, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // lily pads + the glinting brass key
  ctx.fillStyle = '#3c8a52';
  [[480, 520], [760, 560], [600, 575]].forEach(([x, y]) => {
    ctx.beginPath(); ctx.ellipse(x, y, 34, 11, 0, 0, Math.PI * 2); ctx.fill();
  });
  if (!state.flags.keyFished) {
    const tw = 0.5 + Math.sin(t * 3.2) * 0.5;
    glow(ctx, 700, 532, 30 + tw * 16, `rgba(255,217,104,${0.35 + tw * 0.3})`);
    ctx.fillStyle = '#ffd968'; ctx.font = '20px Verdana'; ctx.textAlign = 'center';
    ctx.fillText('✦', 700, 540);
  }
  // sundial
  ctx.fillStyle = '#8a8f96'; ctx.fillRect(176, 470, 60, 80);
  ctx.fillStyle = '#c9ced4';
  ctx.beginPath(); ctx.ellipse(206, 468, 52, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a5f66';
  ctx.beginPath(); ctx.moveTo(206, 468); ctx.lineTo(206, 424); ctx.lineTo(232, 468); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8f3e4'; ctx.font = 'bold 13px Verdana'; ctx.textAlign = 'center';
  ctx.fillText('SUNDIAL', 206, 570);
  // beehive
  ctx.strokeStyle = '#3a2c12'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(340, 60); ctx.lineTo(340, 150); ctx.stroke();
  ctx.fillStyle = '#d8a03c';
  ctx.beginPath(); ctx.ellipse(340, 190, 42, 48, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#a8761e'; ctx.lineWidth = 4;
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.ellipse(340, 190 + i * 16, 40 - Math.abs(i) * 5, 8, 0, 0, Math.PI); ctx.stroke(); }
  ctx.fillStyle = '#e8f3e4'; ctx.font = 'bold 12px Verdana';
  ctx.fillText('bees asleep 💤', 340, 262);
  // the moon-lily on its pedestal
  ctx.fillStyle = '#4a5a52'; ctx.fillRect(1010, 470, 90, 84);
  pot(ctx, 1055, 440, 70, 34, '#7a5aa8');
  const bloomed = state.won;
  ctx.strokeStyle = '#57c46a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(1055, 442); ctx.quadraticCurveTo(1048, 400, 1055, 372); ctx.stroke();
  plant(ctx, 1055, 444, 1.0, '#57c46a', 0);
  if (bloomed) {
    glow(ctx, 1055, 350, 150, 'rgba(220,200,255,.55)');
    ctx.fillStyle = '#f4ecff';
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.save(); ctx.translate(1055, 352); ctx.rotate(a);
      ctx.beginPath(); ctx.ellipse(0, -30, 13, 32, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#ffd968';
    ctx.beginPath(); ctx.arc(1055, 352, 13, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#b8a8d8';
    ctx.beginPath(); ctx.ellipse(1055, 360, 15, 24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e8f3e4'; ctx.font = 'bold 13px Verdana';
    ctx.fillText('MOON-LILY (closed)', 1055, 318);
  }
  door(ctx, 24, 300, 96, 250, '← ENTRANCE', true);
  plant(ctx, 1180, 560, 1.2, '#2f7a44', 0);
  plant(ctx, 420, 556, 0.9, '#3c8a52', 0);
}

function drawLoft(ctx, t) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, H, [[0, '#241a10'], [1, '#120c06']]);
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 3;
  for (let y = 60; y < 540; y += 70) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  floor(ctx, '#3a2a18', 'rgba(0,0,0,.45)');
  glow(ctx, 660, 200, 320, 'rgba(255,205,110,.16)');
  // gears: still and dry until oiled, turning once wound
  const turning = state.flags.clockWound;
  const a = turning ? t * 0.7 : 0.4;
  const gearColor = state.flags.gearsOiled ? '#d8a03c' : '#8a7a52';
  gear(ctx, 210, 300, 105, 12, a, gearColor);
  gear(ctx, 360, 392, 72, 10, -a * 1.45 + 0.3, gearColor);
  gear(ctx, 300, 180, 56, 9, a * 1.8, gearColor);
  ctx.fillStyle = '#e8dcc0'; ctx.font = 'bold 14px Verdana'; ctx.textAlign = 'center';
  ctx.fillText(state.flags.gearsOiled ? 'GEARS (oiled ✓)' : 'GEARS (bone dry)', 270, 470);
  // crank socket
  ctx.fillStyle = '#5a5f66'; ctx.fillRect(478, 360, 54, 54);
  ctx.fillStyle = '#22262b'; ctx.beginPath(); ctx.arc(505, 387, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8dcc0'; ctx.font = 'bold 13px Verdana';
  ctx.fillText(state.flags.clockWound ? 'WOUND ✓' : 'CRANK SOCKET', 505, 440);
  if (state.flags.clockWound) {
    ctx.save(); ctx.translate(505, 387); ctx.rotate(0.6);
    ctx.fillStyle = '#b8c4cc'; ctx.fillRect(-4, -30, 8, 32);
    ctx.fillStyle = '#8a6d2f'; ctx.fillRect(-11, -38, 22, 9);
    ctx.restore();
  }
  // clock face (click to set)
  ctx.fillStyle = '#3a2c12'; ctx.fillRect(576, 130, 200, 240);
  ctx.strokeStyle = '#c9a94e'; ctx.lineWidth = 4; ctx.strokeRect(576, 130, 200, 240);
  clockFace(ctx, 676, 232, 76, state.clockMinutes);
  ctx.fillStyle = '#e8dcc0'; ctx.font = 'bold 14px Verdana';
  ctx.fillText('CLICK TO SET THE TIME', 676, 396);
  // bells
  ctx.fillStyle = '#c9a94e';
  [[930, 210], [1030, 180], [1120, 220]].forEach(([x, y], i) => {
    const swing = state.flags.clockWound ? Math.sin(t * 2 + i) * 0.06 : 0;
    ctx.save(); ctx.translate(x, y - 40); ctx.rotate(swing);
    ctx.beginPath();
    ctx.moveTo(-26, 40); ctx.quadraticCurveTo(-20, -6, 0, -14);
    ctx.quadraticCurveTo(20, -6, 26, 40); ctx.closePath(); ctx.fill();
    ctx.fillRect(-30, 40, 60, 8);
    ctx.restore();
  });
  ctx.fillStyle = '#e8dcc0'; ctx.font = 'bold 14px Verdana';
  ctx.fillText('CHIME BELLS', 1025, 300);
  // window overlooking the dome lily
  ctx.fillStyle = '#173d33'; ctx.fillRect(1160, 330, 96, 130);
  ctx.strokeStyle = '#c9a94e'; ctx.lineWidth = 3; ctx.strokeRect(1160, 330, 96, 130);
  ctx.fillStyle = state.won ? '#f4ecff' : '#b8a8d8';
  ctx.beginPath(); ctx.arc(1208, 400, state.won ? 14 : 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8dcc0'; ctx.font = 'bold 11px Verdana';
  ctx.fillText('DOME VIEW', 1208, 322);
  door(ctx, 24, 330, 96, 220, '↓ ENTRANCE', false);
}

const PAINTERS = { entrance: drawEntrance, shed: drawShed, dome: drawDome, loft: drawLoft };

export function drawScene(ctx, t) {
  PAINTERS[state.scene](ctx, t);
}

// A soft sparkle on usable hotspots so they "look usable" at a glance.
export function drawHotspotGlint(ctx, x, y, t, active) {
  const pulse = 0.55 + Math.sin(t * 2.6 + x * 0.01) * 0.3;
  glow(ctx, x, y, active ? 46 : 30, `rgba(255,233,168,${active ? 0.5 : 0.22 * pulse + 0.1})`);
  ctx.fillStyle = `rgba(255,244,200,${0.65 + pulse * 0.3})`;
  ctx.font = `${active ? 22 : 16}px Verdana`;
  ctx.textAlign = 'center';
  ctx.fillText('✦', x, y + 6);
}
