// DOM user interface: objective bar, inventory strip with numbered slots,
// speech box with speaker portraits, dialogue choices, tiered hints with
// ladder dots, Wren's journal (checklist, clues, Alder's memories), scene
// transition cards, the clock-setting overlay, and title / ending screens.

import { state, ITEMS, itemLabel } from './state.js';
import { journalEntries } from './journal.js';
import { hintTierLabel } from './hints.js';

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
  state.inventory.forEach((item, i) => {
    const slot = document.createElement('button');
    slot.type = 'button';
    slot.className = 'inv-slot' + (state.selected === item ? ' selected' : '');
    slot.dataset.item = item;
    slot.setAttribute('aria-label', `${itemLabel(item)} (key ${i + 1})`);
    slot.innerHTML = `<span class="slot-key">${i + 1}</span><span class="icon">${ITEMS[item].icon}</span><span class="name">${itemLabel(item)}</span>`;
    slot.title = `${itemLabel(item)} — press ${i + 1}`;
    slot.addEventListener('click', () => onPick(item));
    box.appendChild(slot);
  });
  el('selected-label').textContent = state.selected
    ? `Using: ${itemLabel(state.selected)} — click a labelled hotspot, or another item to combine. Esc puts it down.`
    : 'Click a labelled hotspot to use it. Tab cycles hotspots, Enter uses one, 1–7 pick items, J opens the journal.';
}

export function showHover(text, screenX, screenY) {
  const label = el('hover-label');
  if (!text) { label.hidden = true; return; }
  label.textContent = text;
  label.style.left = `${screenX}px`;
  label.style.top = `${screenY}px`;
  label.hidden = false;
}

// Speech: one line at a time with a portrait chip; click, Space or Enter
// advances. The speaker's portrait makes dialogue read in screenshots.
const PORTRAITS = { Wren: '🧣', 'Professor Alder': '👻' };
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
  el('speech-portrait').textContent = PORTRAITS[line.who] || '💬';
  el('speech-name').textContent = line.who;
  el('speech-text').textContent = line.text;
  el('speech-more').textContent = speechState.index < speechState.lines.length - 1 ? 'click ▸' : 'click to close ▸';
  box.hidden = false;
  announce(`${line.who}: ${line.text}`);
}

export function advanceSpeech() {
  if (!speechState) return false;
  speechState.index += 1;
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
  const first = box.querySelector('button');
  if (first) first.focus();
}

export function hideChoices() { el('choices').hidden = true; }
export function choicesActive() { return !el('choices').hidden; }

// Tiered hints: the box shows which rung of the ladder you are on and
// offers the next rung without closing.
let hintState = null;

export function showHint(hint, onNext) {
  hintState = { hint, onNext };
  el('hint-title').textContent = hint.title;
  el('hint-dots').textContent = hintTierLabel(hint.tier, hint.tiers);
  el('hint-text').textContent = hint.text;
  el('hint-next').hidden = hint.tier >= hint.tiers;
  el('hint-box').hidden = false;
}

export function nextHintFromBox() {
  if (hintState && hintState.onNext) hintState.onNext();
}

export function hideHint() { el('hint-box').hidden = true; hintState = null; }
export function hintActive() { return !el('hint-box').hidden; }

// Wren's journal: checklist, clues, memories — rendered fresh on open so
// it always reflects the story so far.
export function renderJournal() {
  const data = journalEntries();
  const list = el('journal-checklist');
  list.innerHTML = '';
  for (const step of data.checklist) {
    const li = document.createElement('li');
    li.className = step.done ? 'done' : 'todo';
    li.textContent = `${step.done ? '✓' : '○'} ${step.label}`;
    list.appendChild(li);
  }
  const clues = el('journal-clues');
  clues.innerHTML = '';
  if (data.clues.length === 0) {
    const li = document.createElement('li');
    li.textContent = 'No clues yet — read the bench note, the seed packets, the labels.';
    clues.appendChild(li);
  }
  for (const clue of data.clues) {
    const li = document.createElement('li');
    li.textContent = clue;
    clues.appendChild(li);
  }
  const memories = el('journal-memories');
  memories.innerHTML = '';
  if (data.memories.length === 0) {
    const li = document.createElement('li');
    li.textContent = 'Professor Alder is watching. Do something memorable.';
    memories.appendChild(li);
  }
  for (const memory of data.memories) {
    const li = document.createElement('li');
    li.textContent = memory;
    memories.appendChild(li);
  }
}

export function toggleJournal(force) {
  const box = el('journal-box');
  const show = force !== undefined ? force : box.hidden;
  if (show) renderJournal();
  box.hidden = !show;
  return show;
}

export function journalActive() { return !el('journal-box').hidden; }

// Scene transition card: the room's name fades in over the new scene.
let sceneCardTimer = null;
export function showSceneCard(name) {
  const card = el('scene-card');
  el('scene-card-name').textContent = name;
  card.hidden = false;
  card.classList.remove('fade');
  void card.offsetWidth;
  card.classList.add('fade');
  if (sceneCardTimer) clearTimeout(sceneCardTimer);
  sceneCardTimer = setTimeout(() => { card.hidden = true; }, 1400);
}

// Clock-setting overlay: draws the face and reports button presses. The
// panel sits to the right so Wren and the gears stay visible beside it.
export function drawClockOverlay(minutes) {
  const canvas = el('clock-face');
  const ctx = canvas.getContext('2d');
  const cx = 150, cy = 150, r = 128;
  ctx.clearRect(0, 0, 300, 300);
  ctx.fillStyle = '#fdf3d4';
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a6d2f'; ctx.lineWidth = 7; ctx.stroke();
  ctx.fillStyle = '#4a3a18'; ctx.font = 'bold 20px Georgia'; ctx.textAlign = 'center';
  for (let i = 1; i <= 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.fillText(String(i), cx + Math.sin(a) * r * 0.8, cy - Math.cos(a) * r * 0.8 + 7);
  }
  ctx.fillStyle = '#c45a3a';
  ctx.beginPath(); ctx.arc(cx, cy - r * 0.95, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a5c1e'; ctx.font = 'bold 11px Verdana';
  ctx.fillText('MIDNIGHT', cx, cy - r * 0.95 - 12);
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
  const shy = (720 - minutes) % 720;
  el('clock-shy').textContent = shy === 0 ? 'midnight itself' : `${shy} minute${shy === 1 ? '' : 's'} shy of twelve`;
}

export function showClockOverlay(minutes) {
  el('clock-overlay').hidden = false;
  drawClockOverlay(minutes);
  el('clock-set').focus();
}
export function hideClockOverlay() { el('clock-overlay').hidden = true; }
export function clockOverlayActive() { return !el('clock-overlay').hidden; }

export function showTitle() { el('title-screen').style.display = 'flex'; }
export function hideTitle() { el('title-screen').style.display = 'none'; }

export function showWin(statsText, endingTitleText, endingText) {
  el('win-stats').textContent = statsText;
  if (endingTitleText) el('win-ending').textContent = endingTitleText;
  if (endingText) el('win-text').textContent = endingText;
  el('win-screen').hidden = false;
  el('again-btn').focus();
}
export function hideWin() { el('win-screen').hidden = true; }
