// DOM user interface: objective bar, inventory strip, speech box, dialogue
// choices, hints, the clock-setting overlay, title and win screens.

import { state, ITEMS, itemLabel } from './state.js';

const el = (id) => document.getElementById(id);

export function setObjective(text) { el('objective-text').textContent = text; }

export function setClockChip(minutes) {
  const hh = Math.floor(minutes / 60) % 12 || 12;
  const mm = String(minutes % 60).padStart(2, '0');
  el('clock-chip').textContent = `🕚 ${hh}:${mm}`;
}

export function announce(text) { el('status').textContent = text; }

export function renderInventory(onPick) {
  const box = el('inventory-items');
  box.innerHTML = '';
  if (state.inventory.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'inv-empty';
    empty.textContent = 'Your pockets are empty — for now.';
    box.appendChild(empty);
  }
  for (const item of state.inventory) {
    const slot = document.createElement('button');
    slot.type = 'button';
    slot.className = 'inv-slot' + (state.selected === item ? ' selected' : '');
    slot.dataset.item = item;
    slot.innerHTML = `<span class="icon">${ITEMS[item].icon}</span><span class="name">${itemLabel(item)}</span>`;
    slot.title = itemLabel(item);
    slot.addEventListener('click', () => onPick(item));
    box.appendChild(slot);
  }
  el('selected-label').textContent = state.selected
    ? `Using: ${itemLabel(state.selected)} — click a hotspot, or another item to combine. Esc puts it down.`
    : 'Click a glowing thing to use it. Click an item, then a thing, to combine.';
}

export function showHover(text, screenX, screenY) {
  const label = el('hover-label');
  if (!text) { label.hidden = true; return; }
  label.textContent = text;
  label.style.left = `${screenX}px`;
  label.style.top = `${screenY}px`;
  label.hidden = false;
}

// Speech: one line at a time, click (or Space) to advance.
let speechState = null;

export function showSpeech(lines, onDone) {
  speechState = { lines, index: 0, onDone };
  renderSpeechLine();
}

function renderSpeechLine() {
  const box = el('speech');
  if (!speechState || speechState.index >= speechState.lines.length) {
    box.hidden = true;
    const done = speechState?.onDone;
    speechState = null;
    if (done) done();
    return;
  }
  const line = speechState.lines[speechState.index];
  el('speech-name').textContent = line.who;
  el('speech-text').textContent = line.text;
  el('speech-more').textContent = speechState.index < speechState.lines.length - 1 ? 'click ▸' : 'click to close ▸';
  box.hidden = false;
  announce(`${line.who}: ${line.text}`);
}

export function advanceSpeech() {
  if (!speechState) return false;
  speechState.index++;
  renderSpeechLine();
  return true;
}

export function speechActive() { return speechState !== null; }

export function showChoices(choices, onPick) {
  const box = el('choices');
  box.innerHTML = '';
  choices.forEach((choice, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = `${i + 1}. ${choice.label}`;
    btn.addEventListener('click', () => { hideChoices(); onPick(choice); });
    box.appendChild(btn);
  });
  box.hidden = false;
}

export function hideChoices() { el('choices').hidden = true; }
export function choicesActive() { return !el('choices').hidden; }

export function showHint(title, text) {
  el('hint-title').textContent = title;
  el('hint-text').textContent = text;
  el('hint-box').hidden = false;
}

export function hideHint() { el('hint-box').hidden = true; }

// Clock-setting overlay: draws the face and reports button presses.
export function drawClockOverlay(minutes) {
  const canvas = el('clock-face');
  const ctx = canvas.getContext('2d');
  const cx = 150, cy = 150, r = 128;
  ctx.clearRect(0, 0, 300, 300);
  ctx.fillStyle = '#f7ecd0';
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a6d2f'; ctx.lineWidth = 7; ctx.stroke();
  ctx.fillStyle = '#4a3a18'; ctx.font = 'bold 20px Georgia'; ctx.textAlign = 'center';
  for (let i = 1; i <= 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.fillText(String(i), cx + Math.sin(a) * r * 0.8, cy - Math.cos(a) * r * 0.8 + 7);
  }
  // midnight marker
  ctx.fillStyle = '#c45a3a';
  ctx.beginPath(); ctx.arc(cx, cy - r * 0.95, 6, 0, Math.PI * 2); ctx.fill();
  const hA = ((minutes / 60) % 12) / 12 * Math.PI * 2;
  const mA = (minutes % 60) / 60 * Math.PI * 2;
  ctx.strokeStyle = '#2c2416'; ctx.lineCap = 'round';
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(hA) * r * 0.5, cy - Math.cos(hA) * r * 0.5); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.sin(mA) * r * 0.76, cy - Math.cos(mA) * r * 0.76); ctx.stroke();
  ctx.fillStyle = '#8a6d2f';
  ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.fill();
  const hh = Math.floor(minutes / 60) % 12 || 12;
  const mm = String(minutes % 60).padStart(2, '0');
  el('clock-readout').textContent = `${hh}:${mm}`;
}

export function showClockOverlay(minutes) {
  el('clock-overlay').hidden = false;
  drawClockOverlay(minutes);
}
export function hideClockOverlay() { el('clock-overlay').hidden = true; }
export function clockOverlayActive() { return !el('clock-overlay').hidden; }

export function showTitle() { el('title-screen').style.display = 'flex'; }
export function hideTitle() { el('title-screen').style.display = 'none'; }

export function showWin(statsText) {
  el('win-stats').textContent = statsText;
  el('win-screen').hidden = false;
}
export function hideWin() { el('win-screen').hidden = true; }
