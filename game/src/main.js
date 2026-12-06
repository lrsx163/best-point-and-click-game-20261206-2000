// The Clockwork Conservatory — main loop, input and orchestration.
// Click a hotspot: Wren walks there and acts at once. Hover names the verb.
// Inventory clicks select/combine. Dialogue, hints and the clock overlay are
// DOM (ui.js); scenes are canvas paintings (art.js).

import { state, newGame, currentObjective, OBJECTIVE_TEXT } from './state.js';
import { drawScene, drawHotspotGlint, W, H } from './art.js';
import { drawWren, drawAlder } from './characters.js';
import { currentHotspots, hotspotAt } from './scenes.js';
import { applyHotspot, combineItems, ringChime, verbLabel } from './puzzles.js';
import { alderChoices } from './dialogue.js';
import { nextHint } from './hints.js';
import { sfx, startAmbient, setMuted, isMuted } from './audio.js';
import * as ui from './ui.js';
import { shotParam, stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let hover = null;
let forcedHoverId = null;
let clockMinutes = 11 * 60 + 47;
let winPending = false;

function refresh() {
  ui.renderInventory(onItemPick);
  ui.setObjective(OBJECTIVE_TEXT[currentObjective()]);
  ui.setClockChip(state.clockMinutes);
}

function say(lines, onDone) { ui.showSpeech(lines, onDone); }

function onItemPick(item) {
  if (ui.speechActive() || ui.choicesActive()) return;
  sfx.click();
  if (state.selected && state.selected !== item) {
    const effect = combineItems(state.selected, item);
    applyEffect(effect);
    return;
  }
  state.selected = state.selected === item ? null : item;
  refresh();
}

function walkTo(x, pendingId) {
  state.wren.targetX = Math.max(56, Math.min(W - 56, x));
  state.wren.pending = pendingId || null;
  state.wren.walking = Math.abs(state.wren.targetX - state.wren.x) > 4;
  if (!state.wren.walking && pendingId) {
    state.wren.pending = null;
    applyEffect(applyHotspot(pendingId));
  }
}

function applyEffect(effect) {
  if (!effect) return;
  if (effect.sfx && sfx[effect.sfx]) sfx[effect.sfx]();
  if (effect.goto) {
    state.scene = effect.goto;
    state.selected = null;
    // arrive on the side the exit came from
    state.wren.x = effect.goto === 'entrance' ? 200 : 180;
    state.wren.targetX = state.wren.x;
    state.wren.walking = false;
    state.wren.pending = null;
    refresh();
    return;
  }
  if (effect.openClock) {
    clockMinutes = state.clockMinutes;
    ui.showClockOverlay(clockMinutes);
    return;
  }
  if (effect.win) winPending = true;
  if (effect.lines) {
    say(effect.lines, () => {
      if (effect.choices) showAlderChoices(effect.choices);
      if (winPending) finishWin();
      refresh();
    });
  } else if (effect.choices) {
    showAlderChoices(effect.choices);
  }
  refresh();
}

function showAlderChoices(choices) {
  ui.showChoices(choices, (choice) => {
    sfx.click();
    const isGoodbye = choice.label.includes('Back to work');
    say(choice.lines, () => {
      if (!isGoodbye && !state.won) {
        // Alder remembers: re-offer topics (they grow as the story moves)
        const again = applyHotspotSilentChoices();
        if (again) showAlderChoices(again);
      }
      refresh();
    });
  });
}

function applyHotspotSilentChoices() { return alderChoices(); }

function finishWin() {
  winPending = false;
  sfx.bloom();
  state.scene = 'dome';
  state.wren.x = 900; state.wren.targetX = 900; state.wren.walking = false;
  const secs = Math.round((performance.now() - state.startedAt) / 1000);
  const mm = Math.floor(secs / 60), ss = String(secs % 60).padStart(2, '0');
  ui.showWin(`Solved in ${state.moves} moves · ${mm}:${ss} · three silver seeds saved`);
  refresh();
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width * W;
  const y = (event.clientY - rect.top) / rect.height * H;
  return { x, y, screenX: event.clientX, screenY: event.clientY };
}

function updateHover(point) {
  if (!state.started || ui.speechActive() || ui.choicesActive() || ui.clockOverlayActive()) {
    hover = null; ui.showHover(null); canvas.style.cursor = 'default'; return;
  }
  hover = hotspotAt(point.x, point.y);
  if (hover) {
    ui.showHover(verbLabel(hover), point.screenX, point.screenY);
    canvas.style.cursor = 'pointer';
  } else {
    ui.showHover(null);
    canvas.style.cursor = 'default';
  }
}

canvas.addEventListener('pointermove', (event) => {
  forcedHoverId = null;
  updateHover(canvasPoint(event));
});

canvas.addEventListener('pointerdown', (event) => {
  if (!state.started) return;
  startAmbient();
  if (ui.clockOverlayActive()) return;
  if (ui.speechActive()) { ui.advanceSpeech(); return; }
  if (ui.choicesActive()) return;
  const point = canvasPoint(event);
  const target = hotspotAt(point.x, point.y);
  sfx.click();
  if (target) {
    if (state.wren.walking && state.wren.pending === target.id) {
      // second click on the same target: hurry
      state.wren.x = state.wren.targetX;
      state.wren.walking = false;
      state.wren.pending = null;
      applyEffect(applyHotspot(target.id));
    } else {
      walkTo(target.standX, target.id);
    }
  } else {
    walkTo(point.x, null);
  }
});

document.getElementById('speech').addEventListener('click', () => ui.advanceSpeech());

document.getElementById('hint-btn').addEventListener('click', () => {
  const hint = nextHint();
  ui.showHint(hint.title, hint.text);
  sfx.click();
});
document.getElementById('hint-close').addEventListener('click', () => ui.hideHint());
document.getElementById('sound-btn').addEventListener('click', (e) => {
  setMuted(!isMuted());
  e.currentTarget.textContent = isMuted() ? '🔇 Sound' : '🔊 Sound';
});
document.getElementById('help-btn').addEventListener('click', () => {
  ui.showHint('How to play', 'Click a glowing hotspot and Wren walks there and uses it. Click an inventory item, then a hotspot to use it there — or click a second item to combine them. Talk to Professor Alder: he remembers everything. Press H for hints. Goal: mend the clock before midnight.');
});

function setClock(delta) {
  // minutes since midnight-ish on a 12h dial; 720 reads as 12:00
  clockMinutes = ((clockMinutes + delta - 1) % 720 + 720) % 720 + 1;
  ui.drawClockOverlay(clockMinutes);
  sfx.tick();
}
document.getElementById('min-back').addEventListener('click', () => setClock(-1));
document.getElementById('min-fwd').addEventListener('click', () => setClock(1));
document.getElementById('min-fwd5').addEventListener('click', () => setClock(5));
document.getElementById('clock-cancel').addEventListener('click', () => { ui.hideClockOverlay(); sfx.click(); });
document.getElementById('clock-set').addEventListener('click', () => {
  ui.hideClockOverlay();
  const minutes = clockMinutes;
  applyEffect(ringChime(minutes));
});

document.getElementById('start-btn').addEventListener('click', () => {
  ui.hideTitle();
  newGame();
  refresh();
  startAmbient();
  sfx.pickup();
  say([
    { who: 'Wren', text: 'Eleven forty-seven. Thirteen minutes to save a hundred years. Professor Alder — where are you?' },
  ]);
});
document.getElementById('again-btn').addEventListener('click', () => {
  ui.hideWin();
  newGame();
  refresh();
});

window.addEventListener('keydown', (event) => {
  if (!state.started) return;
  if (event.key === 'Escape') {
    state.selected = null;
    ui.hideHint();
    if (ui.clockOverlayActive()) ui.hideClockOverlay();
    refresh();
  } else if (event.key === 'h' || event.key === 'H') {
    const hint = nextHint();
    ui.showHint(hint.title, hint.text);
  } else if (event.key === ' ' || event.key === 'Enter') {
    if (ui.speechActive()) { event.preventDefault(); ui.advanceSpeech(); }
  } else if (/^[1-9]$/.test(event.key) && ui.choicesActive()) {
    const buttons = document.querySelectorAll('#choices button');
    const btn = buttons[Number(event.key) - 1];
    if (btn) btn.click();
  }
});

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  const t = now / 1000;

  // walking
  const w = state.wren;
  if (w.walking) {
    const dx = w.targetX - w.x;
    const speed = 470;
    const step = Math.sign(dx) * Math.min(Math.abs(dx), speed * dt);
    w.x += step;
    w.facing = dx >= 0 ? 1 : -1;
    w.walkPhase += dt;
    if (Math.abs(w.targetX - w.x) <= 2) {
      w.x = w.targetX;
      w.walking = false;
      if (w.pending) {
        const id = w.pending;
        w.pending = null;
        applyEffect(applyHotspot(id));
      }
    }
  }

  drawScene(ctx, t);
  // hotspot glints + hover outline
  const activeId = forcedHoverId || hover?.id;
  for (const h of currentHotspots()) {
    drawHotspotGlint(ctx, h.glint.x, h.glint.y, t, h.id === activeId);
    if (h.id === activeId) {
      ctx.strokeStyle = 'rgba(255,217,104,.9)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.strokeRect(h.x, h.y, h.w, h.h);
      ctx.setLineDash([]);
    }
  }
  drawAlder(ctx, t);
  drawWren(ctx, t);
  requestAnimationFrame(frame);
}

function forceHover(id) {
  forcedHoverId = id;
  const h = currentHotspots().find((s) => s.id === id);
  if (!h) return;
  const rect = canvas.getBoundingClientRect();
  ui.showHover(verbLabel(h), rect.left + (h.glint.x / W) * rect.width, rect.top + (h.glint.y / H) * rect.height);
}

refresh();
requestAnimationFrame(frame);

const shot = shotParam();
if (shot > 0) {
  ui.hideTitle();
  newGame();
  stageShot(shot, {
    refresh,
    say: (lines) => say(lines),
    forceHover,
    openClock: () => { clockMinutes = state.clockMinutes; ui.showClockOverlay(clockMinutes); },
    showWin: (text) => ui.showWin(text),
  });
}

// Small hook for automated play-testing (assertions read state; play is real clicks).
window.__pnc = { state, currentObjective, applyHotspot, combineItems, ringChime };
