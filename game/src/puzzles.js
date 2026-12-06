// Puzzle logic: what happens when Wren uses a hotspot (with or without a
// selected item), and how items combine. Every solution follows the story —
// Alder's dropped crank, the pond's spare key, the five-shy-of-twelve chime.

import { state, has, give, take, itemLabel } from './state.js';
import { examineText } from './scenes.js';
import { alderGreeting, alderChoices, wrongTimeLines, winLines } from './dialogue.js';

function say(who, text) { return [{ who, text }]; }
function wren(text) { return say('Wren', text); }

// Hover label: with an item selected, the verb becomes "Use X on Y".
export function verbLabel(hotspot) {
  const base = hotspot.verb();
  if (!state.selected) return base;
  const target = base.replace(/^(Examine|Look at|Read|Open|Take|Pull|Go to|Climb to|Back to|Down to|Up to|Talk to|Fill|Set|Look through|Look down at) /, '').toLowerCase();
  return `Use ${itemLabel(state.selected).toLowerCase()} on ${target}`;
}

export function combineItems(a, b) {
  const pair = [a, b].sort().join('+');
  if (pair === 'magnet+twine') {
    take('magnet'); take('twine'); give('lure');
    state.selected = 'lure';
    return { lines: wren('Twine, meet magnet. A fishing lure for one very smug brass key.'), sfx: 'combine' };
  }
  return { lines: wren(`The ${itemLabel(a).toLowerCase()} and the ${itemLabel(b).toLowerCase()} refuse to become anything. Fair enough.`), sfx: 'deny' };
}

const EXITS = {
  shedDoor: 'shed', domeDoor: 'dome', stairs: 'loft',
  shedExit: 'entrance', domeExit: 'entrance', loftExit: 'entrance',
};

// Called after Wren has walked to the hotspot. Returns an effect object:
// {lines, choices, goto, openClock, sfx, win}
export function applyHotspot(id) {
  const f = state.flags;
  const item = state.selected;
  state.moves++;

  if (EXITS[id] && !item) {
    return { goto: EXITS[id], sfx: 'click' };
  }

  switch (id) {
    case 'alder': {
      if (item) return { lines: wren('Professor Alder is a ghost. He cannot hold things, though he appreciates the thought.'), sfx: 'deny' };
      const lines = alderGreeting();
      return { lines, choices: state.won ? null : alderChoices(), sfx: 'click' };
    }
    case 'fern': {
      if (item === 'wateringCan') {
        if (!f.canFull) return { lines: wren('The can is empty. The lily pond in the dome will fill it.'), sfx: 'deny' };
        f.canFull = false; f.fernWatered = true; state.selected = null;
        return { lines: wren('Drink deep, old girl… Look — the soil is softening around something brass!'), sfx: 'water' };
      }
      if (f.fernWatered && !f.hasCrank && !item) {
        f.hasCrank = true; give('crank');
        return { lines: wren('Got it! The crank handle, free at last. One down, two to go.'), sfx: 'pickup' };
      }
      return { lines: wren(examineText('fern')), sfx: 'click' };
    }
    case 'pond': {
      if (item === 'wateringCan') {
        if (f.canFull) return { lines: wren('Already full to the brim.'), sfx: 'deny' };
        f.canFull = true; state.selected = null;
        return { lines: wren('Filled at the pond. Now, back to that thirsty fern.'), sfx: 'splash' };
      }
      if (item === 'lure') {
        if (f.keyFished) return { lines: wren('The pond has given up its only key. The frog judges me for trying again.'), sfx: 'deny' };
        f.keyFished = true; give('brassKey'); state.selected = null;
        return { lines: wren('The magnet kisses the key… and up it comes! One brass key, slightly pond-flavoured.'), sfx: 'key' };
      }
      if (item === 'magnet') return { lines: wren('The magnet alone won\'t reach the bottom. It needs a string — twine, say. Select one, then click the other.'), sfx: 'deny' };
      return { lines: wren(examineText('pond')), sfx: 'click' };
    }
    case 'seeds': {
      if (!has('twine') && !has('lure') && !f.keyFished) {
        give('twine');
        return { lines: wren(examineText('seeds')), sfx: 'pickup' };
      }
      return { lines: wren(examineText('seeds')), sfx: 'click' };
    }
    case 'toolbox': {
      if (!has('magnet') && !has('lure') && !f.keyFished) {
        give('magnet');
        return { lines: wren(examineText('toolbox')), sfx: 'pickup' };
      }
      return { lines: wren(examineText('toolbox')), sfx: 'click' };
    }
    case 'canSpot':
      give('wateringCan');
      return { lines: wren('A watering can, empty and hopeful. The pond will fix that.'), sfx: 'pickup' };
    case 'oilCanSpot':
      give('oilCan');
      return { lines: wren('An oil can — empty, with a label: “fill at cabinet drum.”'), sfx: 'pickup' };
    case 'cabinet': {
      if (item === 'brassKey' && !f.cabinetOpen) {
        f.cabinetOpen = true; state.selected = null;
        return { lines: wren('The key turns like it was never lost. The oil drum, at last.'), sfx: 'unlock' };
      }
      if (f.cabinetOpen && (item === 'oilCan' || !item)) {
        if (!has('oilCan')) return { lines: wren('I need an oil can to carry this. There was one by the bench.'), sfx: 'deny' };
        if (f.oilFull) return { lines: wren('Already full. Any more and I\'d be carrying soup.'), sfx: 'deny' };
        f.oilFull = true; state.selected = null;
        return { lines: wren('Filled to the brim with golden clock oil. To the loft!'), sfx: 'oil' };
      }
      return { lines: wren(examineText('cabinet')), sfx: 'click' };
    }
    case 'gears': {
      if (item === 'oilCan') {
        if (!f.oilFull) return { lines: wren('Empty. The shed cabinet drum will fill it — once it\'s unlocked.'), sfx: 'deny' };
        f.oilFull = false; f.gearsOiled = true; state.selected = null;
        return { lines: wren('Oil on every tooth… they gleam. Now they can be wound without screaming.'), sfx: 'oil' };
      }
      if (item === 'crank') return { lines: wren('The crank goes in the socket, not the gears. And oil comes first — Alder was very clear.'), sfx: 'deny' };
      return { lines: wren(examineText('gears')), sfx: 'click' };
    }
    case 'socket': {
      if (item === 'crank' || (!item && has('crank'))) {
        if (!f.gearsOiled) return { lines: wren('Not yet — winding dry gears would strip them. Oil first, muscle second.'), sfx: 'deny' };
        if (f.clockWound) return { lines: wren('Already wound tight. She ticks like a heartbeat now.'), sfx: 'deny' };
        f.clockWound = true; state.selected = null;
        return { lines: wren('Turn… turn… turn. The pendulum wakes! The clock lives. Now — the time. Five shy of twelve.'), sfx: 'wind' };
      }
      return { lines: wren(examineText('socket')), sfx: 'click' };
    }
    case 'clockFace': {
      if (!f.clockWound) return { lines: wren(examineText('clockFace')), sfx: 'deny' };
      return { openClock: true, sfx: 'click' };
    }
    case 'clock': {
      if (f.clockWound) return { lines: wren('It ticks! Up in the loft I can set the time. Five shy of twelve: 11:55.'), sfx: 'click' };
      return { lines: wren(examineText('clock')), sfx: 'click' };
    }
    case 'lily': {
      if (item) return { lines: wren('The lily needs no tools — only true chimes at midnight.'), sfx: 'deny' };
      return { lines: wren(examineText('lily')), sfx: 'click' };
    }
    default: {
      if (item) return { lines: wren(`Using the ${itemLabel(item).toLowerCase()} here does nothing. The story points elsewhere.`), sfx: 'deny' };
      return { lines: wren(examineText(id)), sfx: 'click' };
    }
  }
}

// The clock-setting mini-puzzle: only 11:55 lets the chime strike at midnight.
export function ringChime(minutes) {
  state.clockMinutes = minutes;
  if (minutes === 11 * 60 + 55) {
    state.won = true;
    return { win: true, lines: winLines(), sfx: 'chime' };
  }
  state.flags.wrongChime = true;
  return { lines: wrongTimeLines(minutes), sfx: 'chimeWrong' };
}
