// The Clockwork Conservatory — main loop, input and orchestration.
// Mouse, touch and full keyboard play: Tab cycles the labelled hotspots,
// Enter walks Wren there and acts, arrow keys walk, 1–7 pick inventory
// items, H asks for a tiered hint, J opens Wren's journal. Scene changes
// fade through a title card; footsteps tick while Wren walks; the ambience
// follows the room. Dialogue, hints and the clock overlay are DOM (ui.js);
// scenes are canvas paintings (art.js).

import { state, newGame, currentObjective, OBJECTIVE_TEXT } from './state.js';
import { drawScene, drawHotspotGlint, drawHotspotPill, W, H } from './art.js';
import { drawWren, drawAlder } from './characters.js';
import { SCENES, currentHotspots, hotspotAt } from './scenes.js';
import { applyHotspot, combineItems, ringChime, verbLabel, endingChoices, chooseEnding } from './puzzles.js';
import { alderChoices, endingTitle } from './dialogue.js';
import { nextHint } from './hints.js';
import { sfx, startAmbient, setAmbience, setMuted, isMuted } from './audio.js';
import * as ui from './ui.js';
import { shotParam, stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let hover = null;
let forcedHoverId = null;
let clockMinutes = 11 * 60 + 47;
let endingPending = false;
let fadeUntil = 0;
let lastStepAt = 0;

function refresh() {
  ui.renderInventory(onItemPick);
  ui.setObjective(OBJECTIVE_TEXT[currentObjective()]);
  ui.setClockChip(state.clockMinutes);
  setAmbience(state.scene, state.flags.clockWound);
}

function say(lines, onDone) { ui.showSpeech(lines, onDone); }

function onItemPick(item) {
  if (ui.speechActive() || ui.choicesActive()) return;
  sfx.click();
  if (state.selected && state.selected !== item) {
    applyEffect(combineItems(state.selected, item));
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
    state.focusIndex = -1;
    state.wren.x = effect.goto === 'entrance' ? 200 : 180;
    state.wren.targetX = state.wren.x;
    state.wren.walking = false;
    state.wren.pending = null;
    fadeUntil = performance.now() + 320;
    ui.showSceneCard(SCENES[effect.goto].name);
    refresh();
    return;
  }
  if (effect.openClock) {
    clockMinutes = state.clockMinutes;
    ui.showClockOverlay(clockMinutes);
    return;
  }
  if (effect.win) endingPending = true;
  if (effect.lines) {
    say(effect.lines, () => {
      if (effect.choices) showAlderChoices(effect.choices);
      if (endingPending) showEndingChoice();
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
        const again = alderChoices();
        if (again) showAlderChoices(again);
      }
      refresh();
    });
  });
}

function showEndingChoice() {
  endingPending = false;
  sfx.bloom();
  state.scene = 'dome';
  state.wren.x = 880; state.wren.targetX = 880; state.wren.walking = false;
  state.focusIndex = -1;
  refresh();
  ui.showChoices(endingChoices(), (choice) => {
    const effect = chooseEnding(choice.kind);
    if (effect.sfx && sfx[effect.sfx]) sfx[effect.sfx]();
    say(effect.lines, () => finishWin(choice.kind));
  });
}

function finishWin(kind) {
  const secs = Math.round((performance.now() - state.startedAt) / 1000);
  const mm = Math.floor(secs / 60), ss = String(secs % 60).padStart(2, '0');
  const seedNote = state.flags.hasSeed ? ' · starlight seed carried' : '';
  const endingText = kind === 'garden'
    ? (state.flags.hasSeed
      ? 'The starlight seed takes root beside the open lily, and a second, smaller moon rises out of the garden. Professor Alder stays to watch it grow.'
      : 'Three silver seeds in a hopeful row beside the open lily. In a hundred years, someone will thank an apprentice whose name the glass remembers.')
    : 'The silver seeds rest in Professor Alder\'s ghostly palm, and the old gardener\'s watch is done. Wren keeps the clock wound now.';
  ui.showWin(
    `Solved in ${state.moves} moves · ${mm}:${ss} · ${state.memories.length} memories kept${seedNote}`,
    endingTitle(kind),
    endingText,
  );
  refresh();
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width * W;
  const y = (event.clientY - rect.top) / rect.height * H;
  return { x, y, screenX: event.clientX, screenY: event.clientY };
}

function focusedHotspot() {
  const list = currentHotspots();
  if (state.focusIndex < 0 || state.focusIndex >= list.length) return null;
  return list[state.focusIndex];
}

function updateHover(point) {
  if (!state.started || ui.speechActive() || ui.choicesActive() || ui.clockOverlayActive()) {
    hover = null; ui.showHover(null); canvas.style.cursor = 'default'; return;
  }
  hover = hotspotAt(point.x, point.y);
  if (hover) {
    ui.showHover(verbLabel(hover), point.screenX, point.screenY);
    canvas.style.cursor = state.selected ? 'copy' : 'pointer';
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
    state.focusIndex = currentHotspots().indexOf(target);
    if (state.wren.walking && state.wren.pending === target.id) {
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

function askHint() {
  const hint = nextHint();
  ui.showHint(hint, askHint);
  sfx.journal();
  refresh();
}
document.getElementById('hint-btn').addEventListener('click', askHint);
document.getElementById('hint-next').addEventListener('click', () => ui.nextHintFromBox());
document.getElementById('hint-close').addEventListener('click', () => ui.hideHint());
document.getElementById('journal-btn').addEventListener('click', () => {
  sfx.journal();
  ui.toggleJournal();
});
document.getElementById('journal-close').addEventListener('click', () => ui.toggleJournal(false));
document.getElementById('sound-btn').addEventListener('click', (e) => {
  setMuted(!isMuted());
  e.currentTarget.textContent = isMuted() ? '🔇 Sound' : '🔊 Sound';
});
document.getElementById('help-btn').addEventListener('click', () => {
  ui.showHint({
    title: 'How to play', tier: 1, tiers: 1,
    text: 'Click a labelled hotspot and Wren walks there and uses it. Click an item, then a hotspot — or a second item — to combine. Keyboard: Tab cycles hotspots, Enter uses one, ←/→ walk, 1–7 pick items, H hint, J journal, M sound, Esc closes. Talk to Professor Alder: he remembers everything. Optional: the herb nook past the lily hides a starlight seed and a second ending.',
  }, null);
});

function setClock(delta) {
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
  applyEffect(ringChime(clockMinutes));
});

document.getElementById('start-btn').addEventListener('click', () => {
  ui.hideTitle();
  newGame();
  refresh();
  startAmbient();
  sfx.pickup();
  ui.showSceneCard(SCENES.entrance.name);
  say([
    { who: 'Wren', text: 'Eleven forty-seven. Thirteen minutes to save a hundred years. Professor Alder — where are you?' },
  ]);
});
document.getElementById('again-btn').addEventListener('click', () => {
  ui.hideWin();
  newGame();
  refresh();
  ui.showSceneCard(SCENES.entrance.name);
});

function cycleFocus(dir) {
  const list = currentHotspots();
  if (list.length === 0) return;
  state.focusIndex = ((state.focusIndex + dir) % list.length + list.length) % list.length;
  const h = list[state.focusIndex];
  ui.announce(`${verbLabel(h)} — press Enter`);
  const rect = canvas.getBoundingClientRect();
  ui.showHover(verbLabel(h), rect.left + (h.glint.x / W) * rect.width, rect.top + (h.glint.y / H) * rect.height);
  sfx.click();
}

window.addEventListener('keydown', (event) => {
  if (!state.started) return;
  const key = event.key;
  if (key === 'Escape') {
    state.selected = null;
    state.focusIndex = -1;
    ui.hideHint();
    ui.toggleJournal(false);
    if (ui.clockOverlayActive()) ui.hideClockOverlay();
    ui.showHover(null);
    refresh();
    return;
  }
  if (ui.clockOverlayActive()) {
    if (key === 'ArrowLeft') { event.preventDefault(); setClock(-1); }
    if (key === 'ArrowRight') { event.preventDefault(); setClock(1); }
    return;
  }
  if (key === 'h' || key === 'H') { askHint(); return; }
  if (key === 'j' || key === 'J') { sfx.journal(); ui.toggleJournal(); return; }
  if (key === 'm' || key === 'M') {
    setMuted(!isMuted());
    document.getElementById('sound-btn').textContent = isMuted() ? '🔇 Sound' : '🔊 Sound';
    return;
  }
  if (ui.speechActive()) {
    if (key === ' ' || key === 'Enter') { event.preventDefault(); ui.advanceSpeech(); }
    return;
  }
  if (ui.choicesActive()) {
    if (/^[1-9]$/.test(key)) {
      const buttons = document.querySelectorAll('#choices button');
      const btn = buttons[Number(key) - 1];
      if (btn) btn.click();
    }
    return;
  }
  if (key === 'Tab') {
    event.preventDefault();
    cycleFocus(event.shiftKey ? -1 : 1);
  } else if (key === 'Enter' || key === ' ') {
    const h = focusedHotspot();
    if (h) {
      event.preventDefault();
      startAmbient();
      walkTo(h.standX, h.id);
    }
  } else if (key === 'ArrowLeft' || key === 'ArrowRight') {
    event.preventDefault();
    walkTo(state.wren.x + (key === 'ArrowLeft' ? -120 : 120), null);
  } else if (/^[1-7]$/.test(key)) {
    const item = state.inventory[Number(key) - 1];
    if (item) onItemPick(item);
  }
});

let lastTime = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  const t = now / 1000;

  const w = state.wren;
  if (w.walking) {
    const dx = w.targetX - w.x;
    const speed = 490;
    const step = Math.sign(dx) * Math.min(Math.abs(dx), speed * dt);
    w.x += step;
    w.facing = dx >= 0 ? 1 : -1;
    w.walkPhase += dt;
    if (now - lastStepAt > 270) { lastStepAt = now; sfx.step(); }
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
  const focus = focusedHotspot();
  const activeId = forcedHoverId || hover?.id;
  for (const h of currentHotspots()) {
    const mode = h.id === focus?.id ? 'focus' : h.id === activeId ? 'hover' : 'idle';
    drawHotspotGlint(ctx, h.glint.x, h.glint.y, t, mode !== 'idle');
    drawHotspotPill(ctx, h, t, mode);
  }
  drawAlder(ctx, t);
  drawWren(ctx, t);
  // scene-change fade
  if (now < fadeUntil) {
    const alpha = Math.max(0, (fadeUntil - now) / 320) * 0.85;
    ctx.fillStyle = `rgba(4,12,9,${alpha})`;
    ctx.fillRect(0, 0, W, H);
  }
  requestAnimationFrame(frame);
}

function forceHover(id) {
  forcedHoverId = id;
  const h = currentHotspots().find((s) => s.id === id);
  if (!h) return;
  const rect = canvas.getBoundingClientRect();
  ui.showHover(verbLabel(h), rect.left + (h.glint.x / W) * rect.width, rect.top + (h.glint.y / H) * rect.height);
}

function forceFocus(id) {
  const list = currentHotspots();
  state.focusIndex = list.findIndex((s) => s.id === id);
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
    forceFocus,
    openClock: () => { clockMinutes = state.clockMinutes; ui.showClockOverlay(clockMinutes); },
    showEndingChoice: () => showEndingChoice(),
    showWin: (text) => ui.showWin(text),
  });
}

// Small hook for automated play-testing (assertions read state; play is real clicks).
window.__pnc = { state, currentObjective, applyHotspot, combineItems, ringChime, chooseEnding, endingChoices };
