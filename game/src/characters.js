// Characters: Wren (the player, walks with a leg-swing cycle) and Professor
// Alder (a translucent ghost-gardener who floats by the clock). Both are drawn
// to read by silhouette: teal coat + orange scarf vs. pale hat + watering can.

import { state } from './state.js';
import { FLOOR_Y } from './art.js';

function shadow(ctx, x, w) {
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ctx.beginPath(); ctx.ellipse(x, FLOOR_Y + 8, w, 9, 0, 0, Math.PI * 2); ctx.fill();
}

export function drawWren(ctx, t) {
  const w = state.wren;
  const x = w.x;
  const bob = w.walking ? Math.abs(Math.sin(w.walkPhase * 9)) * 5 : Math.sin(t * 1.6) * 1.5;
  const y = FLOOR_Y - bob;
  shadow(ctx, x, 34);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(w.facing, 1);
  // legs with walk swing
  const swing = w.walking ? Math.sin(w.walkPhase * 9) * 13 : 0;
  ctx.strokeStyle = '#2c3550'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-3, -52); ctx.lineTo(-3 + swing, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(5, -52); ctx.lineTo(5 - swing, -4); ctx.stroke();
  // boots
  ctx.fillStyle = '#4a2c18';
  ctx.fillRect(-9 + swing, -7, 14, 6);
  ctx.fillRect(-1 - swing, -7, 14, 6);
  // teal coat (the silhouette anchor)
  ctx.fillStyle = '#1f7a6d';
  ctx.beginPath();
  ctx.moveTo(-15, -104); ctx.lineTo(15, -104); ctx.lineTo(19, -48); ctx.lineTo(-19, -48);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#176356'; ctx.fillRect(-19, -56, 38, 8);
  // arm swings opposite the legs
  ctx.strokeStyle = '#1f7a6d'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(12, -98); ctx.lineTo(20 - swing * 0.7, -64); ctx.stroke();
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath(); ctx.arc(20 - swing * 0.7, -62, 5, 0, Math.PI * 2); ctx.fill();
  // head + hair bun
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath(); ctx.arc(2, -118, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a3420';
  ctx.beginPath(); ctx.arc(-2, -128, 13, Math.PI * 0.9, Math.PI * 2.05); ctx.fill();
  ctx.beginPath(); ctx.arc(-12, -132, 7, 0, Math.PI * 2); ctx.fill();
  // orange scarf
  ctx.fillStyle = '#e8842c';
  ctx.fillRect(-11, -108, 24, 8);
  ctx.beginPath();
  ctx.moveTo(-8, -100); ctx.lineTo(-16 - swing * 0.4, -78); ctx.lineTo(-6, -76); ctx.closePath(); ctx.fill();
  // eye
  ctx.fillStyle = '#2c2416';
  ctx.beginPath(); ctx.arc(9, -118, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // name tag so screenshots read "character" at a glance
  ctx.fillStyle = 'rgba(8,22,18,.75)';
  ctx.font = 'bold 12px Verdana';
  ctx.textAlign = 'center';
  const label = 'WREN (you)';
  const wpx = ctx.measureText(label).width + 14;
  ctx.beginPath(); ctx.roundRect(x - wpx / 2, y - 158, wpx, 20, 9); ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.fillText(label, x, y - 144);
}

export function drawAlder(ctx, t) {
  if (state.scene !== 'entrance') return;
  const x = state.alder.x;
  const y = FLOOR_Y - 14 + Math.sin(t * 1.1) * 6;
  // ghostly glow + faint shadow
  const g = ctx.createRadialGradient(x, y - 70, 8, x, y - 70, 95);
  g.addColorStop(0, 'rgba(200,240,190,.30)');
  g.addColorStop(1, 'rgba(200,240,190,0)');
  ctx.fillStyle = g; ctx.fillRect(x - 95, y - 165, 190, 190);
  shadow(ctx, x, 26);
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = 0.88;
  // long gardener's coat fading to mist
  const coat = ctx.createLinearGradient(0, -120, 0, 0);
  coat.addColorStop(0, '#cfe8c8'); coat.addColorStop(0.75, '#9fc4a0'); coat.addColorStop(1, 'rgba(159,196,160,0)');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-17, -118); ctx.lineTo(17, -118); ctx.lineTo(22, -6); ctx.lineTo(10, -14); ctx.lineTo(0, -4); ctx.lineTo(-10, -14); ctx.lineTo(-22, -6);
  ctx.closePath(); ctx.fill();
  // arm holding a ghostly watering can
  ctx.strokeStyle = '#b9d8b2'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(14, -108); ctx.lineTo(30, -78); ctx.stroke();
  ctx.fillStyle = '#b9d8b2';
  ctx.fillRect(26, -80, 24, 20);
  ctx.beginPath(); ctx.moveTo(26, -72); ctx.lineTo(14, -84); ctx.lineTo(20, -88); ctx.lineTo(28, -78); ctx.closePath(); ctx.fill();
  // head, beard, wide hat
  ctx.fillStyle = '#eef6e2';
  ctx.beginPath(); ctx.arc(0, -132, 15, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -118, 10, 14, 0, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#7a9e6a';
  ctx.beginPath(); ctx.ellipse(0, -144, 30, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-14, -160, 28, 16);
  ctx.fillStyle = '#2c4a30';
  ctx.beginPath(); ctx.arc(-5, -134, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(6, -134, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(8,22,18,.75)';
  ctx.font = 'bold 12px Verdana'; ctx.textAlign = 'center';
  const label = 'PROF. ALDER';
  const wpx = ctx.measureText(label).width + 14;
  ctx.beginPath(); ctx.roundRect(x - wpx / 2, y - 196, wpx, 20, 9); ctx.fill();
  ctx.fillStyle = '#cfe8c8';
  ctx.fillText(label, x, y - 182);
}
