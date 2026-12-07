// Tiered hints with a visible ladder: tier 1 nudges, tier 2 directs,
// tier 3 answers plainly. The tier resets when the objective changes, the
// hint box shows tier dots, and every hint used is counted — Alder notices.
// Standing in the herb nook before the owl is solved, hints turn to the owl.

import { state, currentObjective } from './state.js';
import { noteHintUse } from './memory.js';

const HINTS = {
  meet: [
    'Someone translucent is waiting by the clock in the entrance.',
    'Click Professor Alder (right side of the entrance) to talk. Tab also cycles hotspots.',
    'Talk to Professor Alder: he explains the crank, the oil and the time.',
  ],
  getCan: [
    'The fern\'s soil is baked hard. What softens soil?',
    'The potting shed (left door) keeps gardening tools.',
    'Take the watering can from the shed floor, right of the workbench.',
  ],
  fillCan: [
    'An empty can helps no fern. Where is the water?',
    'The glass dome (right door) holds a lily pond.',
    'Select the watering can, then click the pond in the dome.',
  ],
  waterFern: [
    'The can is full and the fern is thirsty.',
    'Back in the entrance, use the can on the great fern by the bench.',
    'Select the full watering can, then click the fern.',
  ],
  pullCrank: [
    'The soil is soft and something brass glints in the roots.',
    'Just click the fern now — no item needed.',
    'Click the fern to pull the crank handle free.',
  ],
  findMagnetTwine: [
    'The spare key sleeps in the pond, out of arm\'s reach. What reaches, and what sticks?',
    'The shed: a toolbox and seed packets tied with twine.',
    'Open the toolbox for the magnet; look through the seed packets for twine.',
  ],
  makeLure: [
    'A magnet that cannot reach the pond floor is just a paperweight.',
    'Tie the twine to the magnet.',
    'Select the magnet, then click the twine in your inventory (or the reverse).',
  ],
  fishKey: [
    'The key glints on the pond floor in the dome.',
    'Use the magnet lure on the pond.',
    'Select the magnet lure, then click the pond.',
  ],
  getOilCan: [
    'Dry gears need oil, and oil needs a carrier.',
    'The shed floor, right of the workbench.',
    'Take the oil can from the shed.',
  ],
  openCabinet: [
    'The cabinet label says “brass key only.”',
    'You are carrying a brass key.',
    'Select the brass key, then click the oil cabinet in the shed.',
  ],
  fillOil: [
    'The cabinet is open and the drum is full.',
    'Use the oil can on the open cabinet.',
    'Select the oil can, then click the cabinet (or just click the cabinet).',
  ],
  oilGears: [
    'The gears are in the clock loft, up the stairs by the bench.',
    'Use the full oil can on the gears.',
    'Select the oil can (full), then click the gears in the loft.',
  ],
  windClock: [
    'Oiled gears, a crank in hand, a socket waiting.',
    'Use the crank handle on the crank socket in the loft.',
    'Select the crank handle, then click the socket (or just click the socket).',
  ],
  setClock: [
    '“Wind her five shy of twelve.” The bench note and Alder agree.',
    'Click the clock face in the loft and set 11:55, then ring the chime.',
    'Set the clock to 11:55 exactly — five minutes before midnight — and ring.',
  ],
  done: ['The lily blooms. Choose what the seeds become.'],
};

const OWL_HINTS = [
  'The stone owl guards something glowing. Its plaque is a riddle; the planters are labelled.',
  'Read the plaque and all three labels (they are in your journal, J). Sleeper, ghost, star.',
  'Click the planters in this order: night jasmine, ghost orchid, star mint. Then click the owl for the starlight seed.',
];

let lastKey = null;
let tier = 0;

export function nextHint() {
  noteHintUse();
  const inNook = state.scene === 'nook' && !state.flags.owlSolved;
  const key = inNook ? 'owl' : currentObjective();
  if (key !== lastKey) { lastKey = key; tier = 0; }
  const ladder = inNook ? OWL_HINTS : (HINTS[key] || HINTS.done);
  const shownTier = Math.min(tier, ladder.length - 1);
  const text = ladder[shownTier];
  tier = Math.min(tier + 1, ladder.length - 1);
  const titles = ['Hint 1 of 3 · a nudge', 'Hint 2 of 3 · a direction', 'Hint 3 of 3 · the answer'];
  return { title: titles[shownTier], text, tier: shownTier + 1, tiers: ladder.length };
}

export function hintTierLabel(tierNumber, tiers) {
  let dots = '';
  for (let i = 1; i <= tiers; i++) dots += i <= tierNumber ? '●' : '○';
  return dots;
}
