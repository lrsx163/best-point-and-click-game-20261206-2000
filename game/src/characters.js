// Characters drawn to read by silhouette at a glance, even shrunk into a
// contact sheet: Wren in a teal coat with a flying orange scarf and the
// selected item floating by her hand; Professor Alder a bright, rim-lit
// ghost-gardener who floats by the clock — and who drifts to the dome at
// midnight to witness the bloom. Both are larger and outlined in this
// edition so screenshots never lose them behind the dialogue box.

import { state, itemIcon } from './state.js';
import { FLOOR_Y } from './art.js';

function shadow(ctx, x, w) {
  ctx.fillStyle = 'rgba(0,0,0,.4)';
  ctx.beginPath(); ctx.ellipse(x, FLOOR_Y + 10, w, 10, 0, 0, Math.PI * 2); ctx.fill();
}

function nameTag(ctx, x, y, label, color) {
  ctx.font = 'bold 13px Verdana, sans-serif';
  ctx.textAlign = 'center';
  const wpx = ctx.measureText(label).width + 18;
  ctx.fillStyle = 'rgba(6,20,15,.88)';
  ctx.strokeStyle = 'rgba(255,233,168,.65)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x - wpx / 2, y, wpx, 22, 10); ctx.fill(); ctx.stroke();
  ctx.fillStyle = color;
  ctx.fillText(label, x, y + 15);
}

export function drawWren(ctx, t) {
  const w = state.wren;
  const x = w.x;
  const bob = w.walking ? Math.abs(Math.sin(w.walkPhase * 9)) * 6 : Math.sin(t * 1.6) * 2;
  const y = FLOOR_Y - bob;
  shadow(ctx, x, 42);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(w.facing * 1.22, 1.22);
  const swing = w.walking ? Math.sin(w.walkPhase * 9) * 13 : 0;
  // legs with walk swing, dark outline boots
  ctx.strokeStyle = '#232c46'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-3, -52); ctx.lineTo(-3 + swing, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(5, -52); ctx.lineTo(5 - swing, -4); ctx.stroke();
  ctx.fillStyle = '#3a2110';
  ctx.fillRect(-10 + swing, -8, 16, 7);
  ctx.fillRect(-2 - swing, -8, 16, 7);
  // teal coat with outline and belt — the silhouette anchor
  ctx.fillStyle = '#1e8a7a';
  ctx.strokeStyle = '#0d3d34'; ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-16, -106); ctx.lineTo(16, -106); ctx.lineTo(21, -46); ctx.lineTo(-21, -46);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#146356'; ctx.fillRect(-20, -58, 40, 9);
  ctx.fillStyle = '#ffd968'; ctx.fillRect(-4, -57, 9, 7);
  // pocket and coat shine
  ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(-14, -100, 6, 40);
  ctx.strokeStyle = '#0d3d34'; ctx.lineWidth = 1.5; ctx.strokeRect(6, -72, 10, 10);
  // arm swings opposite the legs
  ctx.strokeStyle = '#1e8a7a'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(13, -100); ctx.lineTo(22 - swing * 0.7, -64); ctx.stroke();
  ctx.fillStyle = '#f2c79b';
  ctx.beginPath(); ctx.arc(22 - swing * 0.7, -62, 5.5, 0, Math.PI * 2); ctx.fill();
  // the selected item floats by her hand: the cursor's promise, kept
  if (state.selected) {
    const ix = 30 - swing * 0.7;
    const iy = -78 + Math.sin(t * 3) * 2;
    ctx.fillStyle = 'rgba(255,246,200,.92)';
    ctx.beginPath(); ctx.arc(ix, iy, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c9a94e'; ctx.lineWidth = 2; ctx.stroke();
    ctx.font = '15px Verdana'; ctx.textAlign = 'center';
    ctx.fillText(itemIcon(state.selected), ix, iy + 5);
  }
  // head, hair bun with shine, cheek, eye
  ctx.fillStyle = '#f2c79b';
  ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(2, -120, 15, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#5a3420';
  ctx.beginPath(); ctx.arc(-2, -130, 14, Math.PI * 0.9, Math.PI * 2.05); ctx.fill();
  ctx.beginPath(); ctx.arc(-13, -134, 7.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,220,170,.55)';
  ctx.beginPath(); ctx.arc(-6, -136, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(232,120,90,.5)';
  ctx.beginPath(); ctx.arc(10, -114, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2c2416';
  ctx.beginPath(); ctx.arc(9, -120, 2.4, 0, Math.PI * 2); ctx.fill();
  // orange scarf, tail flying with the walk
  const scarfWave = Math.sin(t * 4 + w.walkPhase * 6) * 3;
  ctx.fillStyle = '#f08c2e';
  ctx.strokeStyle = '#9a5510'; ctx.lineWidth = 1.5;
  ctx.fillRect(-12, -110, 26, 9); ctx.strokeRect(-12, -110, 26, 9);
  ctx.beginPath();
  ctx.moveTo(-9, -101); ctx.lineTo(-19 - swing * 0.4, -76 + scarfWave); ctx.lineTo(-6, -74); ctx.closePath(); ctx.fill();
  ctx.restore();
  nameTag(ctx, x, y - 198, 'WREN (you)', '#ffe9a8');
}

export function drawAlder(ctx, t) {
  // Alder keeps to the entrance — until midnight, when he drifts to the
  // dome to stand beside the lily he waited a century to see.
  let x = state.alder.x;
  if (state.scene === 'dome' && state.won) x = 790;
  else if (state.scene !== 'entrance') return;
  const y = FLOOR_Y - 16 + Math.sin(t * 1.1) * 6;
  const g = ctx.createRadialGradient(x, y - 80, 8, x, y - 80, 120);
  g.addColorStop(0, 'rgba(210,250,200,.42)');
  g.addColorStop(1, 'rgba(210,250,200,0)');
  ctx.fillStyle = g; ctx.fillRect(x - 120, y - 200, 240, 240);
  // drifting ghost sparkles
  ctx.fillStyle = 'rgba(220,255,210,.8)';
  for (let i = 0; i < 6; i++) {
    const sx = x + Math.sin(t * 0.9 + i * 1.7) * 46;
    const sy = y - 40 - ((t * 14 + i * 23) % 90);
    ctx.beginPath(); ctx.arc(sx, sy, 2, 0, Math.PI * 2); ctx.fill();
  }
  shadow(ctx, x, 30);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.18, 1.18);
  ctx.globalAlpha = 0.96;
  // long gardener's coat fading to mist, rim-lit edge
  const coat = ctx.createLinearGradient(0, -122, 0, 0);
  coat.addColorStop(0, '#e2f4d2'); coat.addColorStop(0.75, '#a8cc9e'); coat.addColorStop(1, 'rgba(168,204,158,0)');
  ctx.fillStyle = coat;
  ctx.strokeStyle = 'rgba(240,255,225,.85)'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-18, -120); ctx.lineTo(18, -120); ctx.lineTo(24, -6); ctx.lineTo(11, -15); ctx.lineTo(0, -4); ctx.lineTo(-11, -15); ctx.lineTo(-24, -6);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  // buttons and a flower in the lapel
  ctx.fillStyle = '#7a9e6a';
  [-96, -78, -60].forEach((by) => { ctx.beginPath(); ctx.arc(0, by, 2.4, 0, Math.PI * 2); ctx.fill(); });
  ctx.fillStyle = '#f4ecff';
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath(); ctx.arc(-11 + Math.cos(a) * 4, -104 + Math.sin(a) * 4, 3, 0, Math.PI * 2); ctx.fill();
  }
  // arm holding a ghostly watering can
  ctx.strokeStyle = '#cfe8c0'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(15, -110); ctx.lineTo(32, -78); ctx.stroke();
  ctx.fillStyle = '#cfe8c0';
  ctx.fillRect(27, -82, 26, 22);
  ctx.beginPath(); ctx.moveTo(27, -74); ctx.lineTo(14, -86); ctx.lineTo(21, -91); ctx.lineTo(29, -80); ctx.closePath(); ctx.fill();
  // head, beard, wide hat with band
  ctx.fillStyle = '#f4fae8';
  ctx.beginPath(); ctx.arc(0, -134, 16, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -120, 11, 15, 0, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#86b06f';
  ctx.beginPath(); ctx.ellipse(0, -146, 33, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-15, -163, 30, 17);
  ctx.fillStyle = '#5a7a46'; ctx.fillRect(-15, -150, 30, 5);
  ctx.fillStyle = '#2c4a30';
  ctx.beginPath(); ctx.arc(-5, -136, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(6, -136, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  nameTag(ctx, x, y - 228, 'PROF. ALDER', '#d8f4c8');
}
