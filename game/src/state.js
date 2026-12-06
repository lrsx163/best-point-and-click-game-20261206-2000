// Game state: flags, inventory, objectives. One object, reset by newGame().

export const ITEMS = {
  wateringCan: { icon: '🫗', name: 'Watering can', fullName: 'Watering can (full)' },
  magnet: { icon: '🧲', name: 'Magnet' },
  twine: { icon: '🧵', name: 'Twine' },
  lure: { icon: '🎣', name: 'Magnet lure' },
  brassKey: { icon: '🗝️', name: 'Brass key' },
  oilCan: { icon: '🛢️', name: 'Oil can', fullName: 'Oil can (full)' },
  crank: { icon: '🕹️', name: 'Crank handle' },
};

export const state = {
  started: false,
  won: false,
  scene: 'entrance',
  inventory: [],
  selected: null,
  flags: {},
  hintTier: 0,
  moves: 0,
  startedAt: 0,
  clockMinutes: 11 * 60 + 47,
  wren: { x: 640, targetX: 640, facing: 1, walking: false, walkPhase: 0, pending: null },
  alder: { x: 920, bob: 0 },
  hoverId: null,
  dialogue: null,
};

export function newGame() {
  state.started = true;
  state.won = false;
  state.scene = 'entrance';
  state.inventory = [];
  state.selected = null;
  state.flags = {
    metAlder: false, fernWatered: false, hasCrank: false, canFull: false,
    keyFished: false, cabinetOpen: false, oilFull: false, gearsOiled: false,
    clockWound: false, wrongChime: false, askedClock: false, askedLily: false,
    readNote: false, readSeeds: false, sawGlint: false,
  };
  state.hintTier = 0;
  state.moves = 0;
  state.startedAt = performance.now();
  state.clockMinutes = 11 * 60 + 47;
  state.wren = { x: 420, targetX: 420, facing: 1, walking: false, walkPhase: 0, pending: null };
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
  if (item === 'wateringCan' && state.flags.canFull) return def.fullName;
  if (item === 'oilCan' && state.flags.oilFull) return def.fullName;
  return def.name;
}

// The story's current objective, derived from flags so hints and the goal bar
// always agree with what the player has actually done.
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
  done: 'The moon-lily blooms. The conservatory breathes again.',
};
