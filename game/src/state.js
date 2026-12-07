// Game state for The Clockwork Conservatory (improved edition).
// One state object holds the story flags, the inventory, Wren's position,
// Professor Alder's memories of the player, and the journal's clue list.
// currentObjective() derives the goal from flags, so the goal bar, the
// hints and the journal checklist can never disagree with the story.

export const ITEMS = {
  wateringCan: { icon: '🫗', name: 'Watering can', fullName: 'Watering can (full)' },
  magnet: { icon: '🧲', name: 'Magnet' },
  twine: { icon: '🧵', name: 'Twine' },
  lure: { icon: '🎣', name: 'Magnet lure' },
  brassKey: { icon: '🗝️', name: 'Brass key' },
  oilCan: { icon: '🛢️', name: 'Oil can', fullName: 'Oil can (full)' },
  crank: { icon: '🕹️', name: 'Crank handle' },
  starlightSeed: { icon: '🌟', name: 'Starlight seed' },
};

export const state = {
  started: false,
  won: false,
  ending: null,
  scene: 'entrance',
  inventory: [],
  selected: null,
  flags: {},
  memories: [],
  clues: [],
  hintTier: 0,
  moves: 0,
  startedAt: 0,
  clockMinutes: 11 * 60 + 47,
  wren: { x: 420, targetX: 420, facing: 1, walking: false, walkPhase: 0, pending: null },
  alder: { x: 920, bob: 0 },
  focusIndex: -1,
  dialogue: null,
};

export function newGame() {
  state.started = true;
  state.won = false;
  state.ending = null;
  state.scene = 'entrance';
  state.inventory = [];
  state.selected = null;
  state.flags = {
    metAlder: false, fernWatered: false, hasCrank: false, canFull: false,
    keyFished: false, cabinetOpen: false, oilFull: false, gearsOiled: false,
    clockWound: false, wrongChime: false, readNote: false, readSeeds: false,
    sawGlint: false, triedMagnetAlone: false,
    wateredBeforeTalk: false, talkedCount: 0, wrongUses: 0, hintUses: 0,
    visitedNook: false, sawOwl: false, readOwlPlaque: false,
    readJasmine: false, readOrchid: false, readMint: false,
    owlProgress: 0, owlSolved: false, hasSeed: false,
  };
  state.memories = [];
  state.clues = [];
  state.hintTier = 0;
  state.moves = 0;
  state.startedAt = performance.now();
  state.clockMinutes = 11 * 60 + 47;
  state.wren = { x: 420, targetX: 420, facing: 1, walking: false, walkPhase: 0, pending: null };
  state.focusIndex = -1;
  state.dialogue = null;
}

export function has(item) { return state.inventory.includes(item); }

export function give(item) {
  if (!has(item)) state.inventory.push(item);
}

export function take(item) {
  state.inventory = state.inventory.filter((i) => i !== item);
  if (state.selected === item) state.selected = null;
}

export function itemLabel(item) {
  const def = ITEMS[item];
  if (!def) return item;
  if (item === 'wateringCan' && state.flags.canFull) return def.fullName;
  if (item === 'oilCan' && state.flags.oilFull) return def.fullName;
  return def.name;
}

export function itemIcon(item) {
  return ITEMS[item] ? ITEMS[item].icon : '•';
}

// The main story objective. The herb-nook seed is optional depth, so it
// never blocks this chain: mend the clock, then choose an ending.
export function currentObjective() {
  const f = state.flags;
  if (state.won) return 'done';
  if (!f.metAlder) return 'meet';
  if (!has('wateringCan') && !f.hasCrank) return 'getCan';
  if (!f.fernWatered && !f.hasCrank) return f.canFull ? 'waterFern' : 'fillCan';
  if (!f.hasCrank) return 'pullCrank';
  if (!f.keyFished && !has('brassKey')) {
    if (!has('magnet') || !has('twine')) return 'findMagnetTwine';
    if (!has('lure')) return 'makeLure';
    return 'fishKey';
  }
  if (!f.oilFull && !f.gearsOiled) {
    if (!has('oilCan')) return 'getOilCan';
    return f.cabinetOpen ? 'fillOil' : 'openCabinet';
  }
  if (!f.gearsOiled) return 'oilGears';
  if (!f.clockWound) return 'windClock';
  return 'setClock';
}

export const OBJECTIVE_TEXT = {
  meet: 'Find Professor Alder and learn why the clock stopped.',
  getCan: 'The crank is stuck in dry fern soil. Find something to carry water.',
  fillCan: 'Fill the watering can at the lily pond in the glass dome.',
  waterFern: 'Water the dry fern by the entrance bench.',
  pullCrank: 'The soil is soft now — pull the crank handle free.',
  findMagnetTwine: 'Something brass glints in the pond. The shed may hold a way to reach it.',
  makeLure: 'Tie the twine to the magnet: select one, then click the other.',
  fishKey: 'Fish the brass key out of the pond with the magnet lure.',
  getOilCan: 'The gears need oil. Find an oil can in the potting shed.',
  openCabinet: 'Unlock the oil cabinet in the shed with the brass key.',
  fillOil: 'Fill the oil can from the cabinet drum.',
  oilGears: 'Oil the dry gears in the clock loft (stairs by the bench).',
  windClock: 'Wind the clock with the crank handle in the loft.',
  setClock: 'Set the clock five shy of twelve, then ring the chime.',
  done: 'The moon-lily blooms. Choose what the seeds become.',
};
