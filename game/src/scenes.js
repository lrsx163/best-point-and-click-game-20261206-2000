// Scene definitions for five painted rooms: hotspot boxes, stand points,
// short labels for the always-visible hotspot pills, hover verbs, and what
// Wren says when she looks. Puzzle effects live in puzzles.js; this file
// only says what is where. Examine text changes with the story, so every
// scene is worth re-reading after each step.

import { state, has } from './state.js';
import { addClue } from './journal.js';
import { remember } from './memory.js';

function hs(id, x, y, w, h, standX, glintX, glintY, short, icon, verb) {
  return { id, x, y, w, h, standX, glint: { x: glintX, y: glintY }, short, icon, verb };
}

export const SCENES = {
  entrance: {
    name: 'Conservatory Entrance',
    hotspots: [
      hs('shedDoor', 24, 300, 96, 250, 150, 72, 400, 'Potting shed', '🚪', () => 'Go to the potting shed'),
      hs('benchNote', 150, 420, 190, 60, 245, 248, 440, 'Bench note', '📝', () => 'Read the note on the bench'),
      hs('fern', 380, 380, 130, 180, 440, 478, 428, 'Great fern', '🌿', () => state.flags.fernWatered && !state.flags.hasCrank ? 'Pull the crank handle free' : 'Examine the great fern'),
      hs('stairs', 548, 330, 116, 220, 606, 606, 400, 'Clock loft', '🪜', () => 'Climb to the clock loft'),
      hs('clock', 700, 150, 150, 190, 775, 775, 222, 'Stopped clock', '🕚', () => 'Examine the stopped clock'),
      hs('alder', 862, 380, 120, 200, 860, 968, 428, 'Prof. Alder', '👻', () => 'Talk to Professor Alder'),
      hs('domeDoor', 1052, 280, 140, 270, 1020, 1122, 400, 'Glass dome', '🚪', () => 'Go to the glass dome'),
      hs('lamp', 600, 60, 80, 70, 640, 640, 105, 'Lamp', '💡', () => 'Examine the lamp'),
    ],
  },
  shed: {
    name: 'Potting Shed',
    hotspots: [
      hs('seeds', 130, 200, 270, 120, 265, 265, 270, 'Seed packets', '🌱', () => 'Look through the seed packets'),
      hs('toolbox', 460, 410, 130, 70, 525, 525, 440, 'Toolbox', '🧰', () => 'Open the toolbox'),
      hs('canSpot', 640, 500, 90, 60, 680, 690, 530, 'Watering can', '🫗', () => 'Take the watering can'),
      hs('oilCanSpot', 730, 500, 50, 60, 758, 758, 530, 'Oil can', '🛢️', () => 'Take the oil can'),
      hs('cabinet', 880, 320, 190, 230, 975, 975, 420, 'Oil cabinet', '🔒', () => state.flags.cabinetOpen ? 'Fill the oil can at the drum' : 'Examine the locked oil cabinet'),
      hs('shedExit', 1140, 300, 110, 250, 1120, 1195, 400, 'Entrance', '🚪', () => 'Back to the entrance'),
    ],
  },
  dome: {
    name: 'Glass Dome — Lily Pond',
    hotspots: [
      hs('domeExit', 24, 300, 96, 250, 150, 72, 400, 'Entrance', '🚪', () => 'Back to the entrance'),
      hs('sundial', 140, 410, 130, 150, 206, 206, 455, 'Sundial', '🌙', () => 'Read the sundial'),
      hs('hive', 292, 140, 96, 130, 340, 340, 195, 'Beehive', '🐝', () => 'Examine the beehive'),
      hs('pond', 340, 470, 560, 150, 640, 700, 532, 'Lily pond', '💧', () => 'Examine the lily pond'),
      hs('lily', 960, 300, 140, 250, 1000, 1030, 360, 'Moon-lily', '🌸', () => 'Examine the moon-lily'),
      hs('nookDoor', 1140, 300, 116, 250, 1120, 1198, 400, 'Herb nook', '🌿', () => 'Go to the herb nook'),
    ],
  },
  loft: {
    name: 'Clock Loft',
    hotspots: [
      hs('loftExit', 24, 330, 96, 220, 150, 72, 430, 'Entrance', '🚪', () => 'Down to the entrance'),
      hs('gears', 90, 120, 360, 330, 270, 270, 290, 'Gears', '⚙️', () => 'Examine the gears'),
      hs('socket', 468, 350, 76, 80, 505, 505, 387, 'Crank socket', '🕹️', () => 'Examine the crank socket'),
      hs('clockFace', 576, 130, 200, 240, 676, 676, 232, 'Set the time', '🕛', () => 'Set the clock'),
      hs('bells', 890, 120, 270, 190, 1025, 1025, 215, 'Chime bells', '🔔', () => 'Examine the chime bells'),
      hs('window', 1150, 320, 116, 150, 1140, 1208, 395, 'Dome view', '🪟', () => 'Look down at the dome'),
    ],
  },
  nook: {
    name: 'Herb Nook — the Stone Owl',
    hotspots: [
      hs('nookExit', 24, 300, 96, 250, 150, 72, 400, 'Glass dome', '🚪', () => 'Back to the glass dome'),
      hs('jasmine', 170, 380, 170, 170, 255, 255, 450, 'Night jasmine', '🤍', () => 'Read the jasmine label'),
      hs('orchid', 400, 380, 170, 170, 485, 485, 450, 'Ghost orchid', '👻', () => 'Read the orchid label'),
      hs('mint', 630, 380, 170, 170, 715, 715, 450, 'Star mint', '⭐', () => 'Read the mint label'),
      hs('owl', 880, 220, 220, 330, 990, 990, 320, 'Stone owl', '🦉', () => state.flags.owlSolved && !state.flags.hasSeed ? 'Open the owl drawer' : 'Read the owl plaque'),
      hs('fireflies', 1120, 420, 110, 130, 1150, 1175, 470, 'Firefly jar', '✨', () => 'Examine the firefly jar'),
    ],
  },
};

export function currentHotspots() {
  return SCENES[state.scene].hotspots.filter((h) => {
    if (h.id === 'canSpot' && (has('wateringCan') || state.flags.hasCrank)) return false;
    if (h.id === 'oilCanSpot' && has('oilCan')) return false;
    return true;
  });
}

export function hotspotAt(x, y) {
  const list = currentHotspots();
  for (let i = list.length - 1; i >= 0; i--) {
    const h = list[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

// What Wren says when she simply looks. Reading things writes journal
// clues; noticing things gives Alder something to remember.
export function examineText(id) {
  const f = state.flags;
  switch (id) {
    case 'clock':
      return f.clockWound
        ? 'It ticks again, steady as a heartbeat. Now it only needs the right time.'
        : 'Stopped at 11:47, thirteen minutes shy of the bloom. The pendulum hangs like a held breath.';
    case 'lamp':
      return 'A brass lamp, warm and steady. Whatever stopped the clock, it wasn\'t the dark.';
    case 'benchNote':
      f.readNote = true;
      addClue('note');
      return 'Alder\'s handwriting: “Wind her five shy of twelve, so the chime calls the lily open. — A.” Five minutes to midnight: 11:55. (Journal updated.)';
    case 'fern':
      if (f.hasCrank) return 'The fern sighs happily in its damp soil. The crank came free like a tooth from a gum.';
      if (f.fernWatered) return 'The soil has softened. Something brass glints between the roots — the crank handle!';
      return 'A magnificent fern in soil baked hard as brick. Something metal is buried in the roots, and it will not budge. It needs water first.';
    case 'seeds':
      f.readSeeds = true;
      addClue('seedMargin');
      return has('twine')
        ? 'Moon-lily, night jasmine, ghost orchid… and a note in the margin: “spare key sleeps in the pond.”'
        : 'Seed packets tied with twine. A margin note reads: “spare key sleeps in the pond.” I\'ll take the twine — it may be useful.';
    case 'toolbox':
      return has('magnet')
        ? 'Screwdrivers, a wrench, and the ghost of a magnet-shaped space.'
        : 'Screwdrivers, a wrench… and a strong horseshoe magnet. That could fish something out of water.';
    case 'cabinet':
      if (f.cabinetOpen) return f.oilFull ? 'The drum gurgles, nearly full. My oil can is topped up.' : 'The cabinet stands open: a drum of clock oil, thick and golden.';
      return 'Locked tight. Through the glass: a drum of clock oil. The label says “brass key only.”';
    case 'pond':
      if (f.keyFished) return 'The pond settles, keyless and calm. A frog approves of my technique.';
      f.sawGlint = true;
      addClue('pondGlint');
      return 'Clear water over smooth stones. Something brass glints on the bottom — too deep to reach by hand. It looks magnetic, though…';
    case 'sundial':
      addClue('sundial');
      return 'By moonlight the gnomon\'s shadow falls just short of XII. Even the sundial is waiting for midnight.';
    case 'hive':
      remember('You left the sleeping bees alone. Kindness to small things — noted, Wren.');
      return 'The bees are asleep in a warm, humming ball. Waking them would help no one. I\'ll leave them be.';
    case 'lily':
      return state.won
        ? 'Open at last — white petals, a heart of gold, and the whole dome smells of rain and honey.'
        : 'The moon-lily, closed tight as a fist. It opens for one hour at midnight, when the chime calls it. If the chime never comes, a century of seeds is lost.';
    case 'gears':
      if (f.clockWound) return 'The gears turn in a slow, oiled dance. Beautiful.';
      if (f.gearsOiled) return 'Oiled and gleaming. They only need winding now.';
      return 'Bone dry. Winding these now would strip every tooth. They need oil before they need muscle.';
    case 'socket':
      if (f.clockWound) return 'The crank sits snug, its work done.';
      return 'A square socket, crank-shaped. The crank handle itself is missing.';
    case 'bells':
      return 'Three bells, tuned to the lily\'s opening chord. When they ring true at midnight, the flower answers.';
    case 'window':
      return state.won
        ? 'Below, the lily glows like a small moon of its own.'
        : 'From here the closed lily is a pale bud in the dark dome. Thirteen minutes, Wren.';
    case 'clockFace':
      return 'The setting dial. It will only hold a time once the clock is wound and oiled.';
    case 'jasmine':
      f.readJasmine = true;
      addClue('jasmineLabel');
      return 'Night jasmine: “the sleeper — opens at dusk, perfumes the dark.” White stars, opening now.';
    case 'orchid':
      f.readOrchid = true;
      addClue('orchidLabel');
      return 'Ghost orchid: “blooms unseen, white as breath on glass.” It is flowering where no one was looking.';
    case 'mint':
      f.readMint = true;
      addClue('mintLabel');
      return 'Star mint: “star-shaped leaves; scents the night air.” It smells like a clear sky tastes.';
    case 'owl':
      f.sawOwl = true;
      f.readOwlPlaque = true;
      addClue('owlPlaque');
      if (f.owlSolved) return 'The stone owl\'s eyes glow steady gold. Its drawer stands open.';
      return 'A stone owl, older than the glass. Its plaque reads: “First the sleeper who wakes at dusk, then the ghost who blooms unseen, last the star that scents the night.” Touch the planters in that order.';
    case 'fireflies':
      return 'A jar of fireflies, blinking slow Morse: we… are… awake… too. I\'ll leave the lid on; they seem content.';
    default:
      return 'Nothing unusual — but the night is young.';
  }
}
