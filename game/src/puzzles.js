// Puzzle logic: what happens when Wren uses a hotspot, with or without a
// selected item, and how items combine. Every solution follows the story —
// Alder's dropped crank, the pond's spare key, the five-shy-of-twelve
// chime, and the stone owl's planter riddle in the herb nook. Wrong-tool
// attempts are counted, because Professor Alder notices them.

import { state, has, give, take, itemLabel } from './state.js';
import { examineText } from './scenes.js';
import { alderGreeting, alderChoices, wrongTimeLines, winLines, endingLines } from './dialogue.js';
import { remember, noteWrongUse } from './memory.js';
import { addClue } from './journal.js';

function say(who, text) { return [{ who, text }]; }
function wren(text) { return say('Wren', text); }

function deny(text) {
  noteWrongUse();
  return { lines: wren(text), sfx: 'deny' };
}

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
    remember('You tied the twine to the magnet without being told twice. A fisher after my own heart.');
    return { lines: wren('Twine, meet magnet. A fishing lure for one very smug brass key.'), sfx: 'combine' };
  }
  return deny(`The ${itemLabel(a).toLowerCase()} and the ${itemLabel(b).toLowerCase()} refuse to become anything. Fair enough.`);
}

const EXITS = {
  shedDoor: 'shed', domeDoor: 'dome', stairs: 'loft', nookDoor: 'nook',
  shedExit: 'entrance', domeExit: 'entrance', loftExit: 'entrance', nookExit: 'dome',
};

// The owl riddle: sleeper (jasmine), ghost (orchid), star (mint).
const OWL_ORDER = ['jasmine', 'orchid', 'mint'];
const OWL_NAMES = { jasmine: 'the sleeper', orchid: 'the ghost', mint: 'the star' };

function touchPlanter(id) {
  const f = state.flags;
  // Reading the label always records its journal clue, whether the touch
  // is a first look or a riddle press in the owl's order.
  const labelText = examineText(id);
  if (f.owlSolved) {
    return { lines: wren(labelText), sfx: 'click' };
  }
  if (!f.readOwlPlaque) {
    return { lines: wren(labelText), sfx: 'click' };
  }
  const expected = OWL_ORDER[f.owlProgress];
  if (id === expected) {
    f.owlProgress += 1;
    if (f.owlProgress >= OWL_ORDER.length) {
      f.owlSolved = true;
      f.owlProgress = 0;
      remember('You read the planters in the owl\'s order — sleeper, ghost, star — and the drawer opened.');
      return {
        lines: [
          { who: 'Wren', text: 'Sleeper, ghost, star… The owl\'s eyes flare gold — and a drawer slides open in its chest!' },
          { who: 'Wren', text: 'Inside: a seed that glows like a held star. The starlight seed. (Click the owl to take it.)' },
        ],
        sfx: 'drawer',
      };
    }
    return { lines: wren(`${OWL_NAMES[id]} — the owl's eyes flicker. ${f.owlProgress} of 3. The plaque knows the rest.`), sfx: 'owl' };
  }
  f.owlProgress = 0;
  return { lines: wren(`The owl hoots, unimpressed, and its eyes go dark. Wrong order — the riddle starts again. “First the sleeper…”`), sfx: 'owl' };
}

// Called after Wren has walked to the hotspot. Returns an effect object:
// {lines, choices, goto, openClock, sfx, win, endingChoice}
export function applyHotspot(id) {
  const f = state.flags;
  const item = state.selected;
  state.moves += 1;

  if (EXITS[id] && !item) {
    if (EXITS[id] === 'nook' && !f.visitedNook) {
      f.visitedNook = true;
      remember('You found my herb nook past the lily. The owl has been waiting for a reader.');
    }
    return { goto: EXITS[id], sfx: 'transition' };
  }

  switch (id) {
    case 'alder': {
      if (item) return deny('Professor Alder is a ghost. He cannot hold things, though he appreciates the thought.');
      return { lines: alderGreeting(), choices: state.won ? null : alderChoices(), sfx: 'click' };
    }
    case 'fern': {
      if (item === 'wateringCan') {
        if (!f.canFull) return deny('The can is empty. The lily pond in the dome will fill it.');
        f.canFull = false; f.fernWatered = true; state.selected = null;
        if (!f.metAlder) {
          f.wateredBeforeTalk = true;
          remember('You watered the fern before saying hello to its gardener. Decisive, Wren.');
        } else {
          remember('You watered the great fern, and the soil softened around my lost crank.');
        }
        return { lines: wren('Drink deep, old girl… Look — the soil is softening around something brass!'), sfx: 'water' };
      }
      if (f.fernWatered && !f.hasCrank && !item) {
        f.hasCrank = true; give('crank');
        remember('You pulled the crank handle free of the fern roots, where I dropped it in 1897.');
        return { lines: wren('Got it! The crank handle, free at last. One down, two to go.'), sfx: 'pickup' };
      }
      if (item) return deny(`The ${itemLabel(item).toLowerCase()} does nothing for a fern. Water, Wren. The story is thirsty.`);
      return { lines: wren(examineText('fern')), sfx: 'click' };
    }
    case 'pond': {
      if (item === 'wateringCan') {
        if (f.canFull) return deny('Already full to the brim.');
        f.canFull = true; state.selected = null;
        f.sawGlint = true; addClue('pondGlint');
        return { lines: wren('Filled at the pond. Now, back to that thirsty fern.'), sfx: 'splash' };
      }
      if (item === 'lure') {
        if (f.keyFished) return deny('The pond has given up its only key. The frog judges me for trying again.');
        f.keyFished = true; give('brassKey'); state.selected = null;
        remember('You fished my brass key out of the pond, where it mocked me since 1903.');
        return { lines: wren('The magnet kisses the key… and up it comes! One brass key, slightly pond-flavoured.'), sfx: 'key' };
      }
      if (item === 'magnet') {
        f.triedMagnetAlone = true;
        return deny('The magnet alone won\'t reach the bottom. It needs a string — twine, say. Select one, then click the other.');
      }
      if (item) return deny(`Dipping the ${itemLabel(item).toLowerCase()} in the pond helps no one. The key is brass, magnetic, and deep.`);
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
        remember('You unlocked the oil cabinet with the pond key. A century of habit, undone in a click.');
        return { lines: wren('The key turns like it was never lost. The oil drum, at last.'), sfx: 'unlock' };
      }
      if (f.cabinetOpen && (item === 'oilCan' || !item)) {
        if (!has('oilCan')) return deny('I need an oil can to carry this. There was one by the bench.');
        if (f.oilFull) return deny('Already full. Any more and I\'d be carrying soup.');
        f.oilFull = true; state.selected = null;
        return { lines: wren('Filled to the brim with golden clock oil. To the loft!'), sfx: 'oil' };
      }
      if (item) return deny(`The ${itemLabel(item).toLowerCase()} will not open this. The label says “brass key only.”`);
      return { lines: wren(examineText('cabinet')), sfx: 'click' };
    }
    case 'gears': {
      if (item === 'oilCan') {
        if (!f.oilFull) return deny('Empty. The shed cabinet drum will fill it — once it\'s unlocked.');
        f.oilFull = false; f.gearsOiled = true; state.selected = null;
        remember('You oiled every gear tooth before winding. Muscle second, Wren. You remembered.');
        return { lines: wren('Oil on every tooth… they gleam. Now they can be wound without screaming.'), sfx: 'oil' };
      }
      if (item === 'crank') return deny('The crank goes in the socket, not the gears. And oil comes first — Alder was very clear.');
      if (item) return deny(`The ${itemLabel(item).toLowerCase()} on dry gears? Oil, Wren. Only oil.`);
      return { lines: wren(examineText('gears')), sfx: 'click' };
    }
    case 'socket': {
      if (item === 'crank' || (!item && has('crank'))) {
        if (!f.gearsOiled) return deny('Not yet — winding dry gears would strip them. Oil first, muscle second.');
        if (f.clockWound) return deny('Already wound tight. She ticks like a heartbeat now.');
        f.clockWound = true; state.selected = null;
        remember('You wound the clock, and the pendulum woke. I felt that in my ribs, and I have none.');
        return { lines: wren('Turn… turn… turn. The pendulum wakes! The clock lives. Now — the time. Five shy of twelve.'), sfx: 'wind' };
      }
      if (item) return deny(`The socket is crank-shaped. The ${itemLabel(item).toLowerCase()} is not.`);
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
      if (item === 'starlightSeed') return deny('Not yet — the starlight seed is planted at the bloom, beside the open lily. First, the chime.');
      if (item) return deny('The lily needs no tools — only true chimes at midnight.');
      return { lines: wren(examineText('lily')), sfx: 'click' };
    }
    case 'jasmine':
    case 'orchid':
    case 'mint': {
      if (item) return deny(`The ${itemLabel(item).toLowerCase()} means nothing to a planter. Read the labels; the owl is listening.`);
      return touchPlanter(id);
    }
    case 'owl': {
      if (item) return deny('The stone owl accepts no tools. It accepts answers, in order.');
      if (f.owlSolved && !f.hasSeed) {
        f.hasSeed = true;
        give('starlightSeed');
        remember('You took the starlight seed from the owl drawer. Midnight will know what to do with it.');
        return { lines: wren('The starlight seed — warm, glowing, humming faintly. At the bloom, I can plant it beside the lily.'), sfx: 'seed' };
      }
      return { lines: wren(examineText('owl')), sfx: 'owl' };
    }
    default: {
      if (item) return deny(`Using the ${itemLabel(item).toLowerCase()} here does nothing. The story points elsewhere.`);
      return { lines: wren(examineText(id)), sfx: 'click' };
    }
  }
}

// The clock-setting mini-puzzle: only 11:55 lets the chime strike at
// midnight. Winning opens the ending choice, not just a win screen.
export function ringChime(minutes) {
  state.clockMinutes = minutes;
  if (minutes === 11 * 60 + 55) {
    state.won = true;
    state.clockMinutes = 12 * 60;
    return { win: true, endingChoice: true, lines: winLines(), sfx: 'chime' };
  }
  state.flags.wrongChime = true;
  remember('You rang the chime at the wrong hour, and the lily flinched. Even mistakes are memorable, Wren.');
  return { lines: wrongTimeLines(minutes), sfx: 'chimeWrong' };
}

export function endingChoices() {
  const choices = [
    {
      label: state.flags.hasSeed
        ? '🌟 Plant the starlight seed beside the lily'
        : '🌱 Plant the three silver seeds in the garden',
      kind: 'garden',
    },
    { label: '👻 Give the silver seeds to Professor Alder', kind: 'rest' },
  ];
  return choices;
}

export function chooseEnding(kind) {
  state.ending = kind;
  return { lines: endingLines(kind), sfx: kind === 'garden' ? 'bloom' : 'chime', ending: kind };
}
