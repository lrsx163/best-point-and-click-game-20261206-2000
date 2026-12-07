// Screenshot staging: ?shot=1..4 places the game in a real mid-story moment
// (the same state a player reaches by playing) so screenshots show the game
// itself — painted scene, both characters, labelled hotspots, a dialogue
// line, and an inventory strip with three objects. Shot 4 stages the
// ending choice at the bloom, with Alder beside the open lily.

import { state, give } from './state.js';
import { remember } from './memory.js';

export function shotParam() {
  const m = new URLSearchParams(location.search).get('shot');
  return m ? Number(m) : 0;
}

export function stageShot(n, api) {
  const f = state.flags;
  if (n === 1) {
    // Entrance: fern watered before hello, crank won, Alder remembering it.
    f.metAlder = true; f.fernWatered = true; f.hasCrank = true;
    f.wateredBeforeTalk = true; f.talkedCount = 2;
    remember('You watered the fern before saying hello to its gardener. Decisive, Wren.');
    remember('You pulled the crank handle free of the fern roots, where I dropped it in 1897.');
    give('wateringCan'); give('crank'); give('magnet');
    state.scene = 'entrance';
    state.wren.x = 155; state.wren.targetX = 155; state.wren.facing = 1;
    api.refresh();
    api.say([
      { who: 'Professor Alder', text: 'You watered my fern before you had even said hello — she looks ten years younger. Now: oil, from the shed cabinet.' },
    ]);
    api.forceHover('clock');
  } else if (n === 2) {
    // Dome: magnet lure selected, Wren visible beside the pond, key glinting.
    f.metAlder = true; f.fernWatered = true; f.hasCrank = true; f.canFull = true; f.sawGlint = true;
    give('wateringCan'); give('lure'); give('crank');
    state.selected = 'lure';
    state.scene = 'dome';
    state.wren.x = 450; state.wren.targetX = 450; state.wren.facing = 1;
    api.refresh();
    api.say([{ who: 'Wren', text: 'Something brass glints down there. Time to go fishing.' }]);
    api.forceHover('pond');
  } else if (n === 3) {
    // Loft: gears oiled, clock wound, setting 11:55 — panel to the right,
    // Wren and the turning gears visible beside it.
    f.metAlder = true; f.fernWatered = true; f.hasCrank = true;
    f.keyFished = true; f.cabinetOpen = true; f.gearsOiled = true; f.clockWound = true;
    f.owlSolved = true; f.hasSeed = true;
    give('crank'); give('brassKey'); give('starlightSeed');
    state.scene = 'loft';
    state.wren.x = 505; state.wren.targetX = 505; state.wren.facing = 1;
    state.clockMinutes = 11 * 60 + 52;
    api.refresh();
    api.openClock();
  } else if (n === 4) {
    // Midnight: the lily blooms, Alder drifts to the dome, and the player
    // chooses what the seeds become — the second ending, on screen.
    f.metAlder = true; f.fernWatered = true; f.hasCrank = true;
    f.keyFished = true; f.cabinetOpen = true; f.gearsOiled = true; f.clockWound = true;
    f.owlSolved = true; f.hasSeed = true;
    remember('You read the planters in the owl\'s order — sleeper, ghost, star — and the drawer opened.');
    give('crank'); give('brassKey'); give('starlightSeed');
    state.won = true;
    state.clockMinutes = 12 * 60;
    state.scene = 'dome';
    state.wren.x = 880; state.wren.targetX = 880; state.wren.facing = 1;
    api.refresh();
    // Stage the ending choice itself: Alder beside the open lily, both
    // endings on screen, starlight seed in the inventory strip.
    setTimeout(() => api.showEndingChoice(), 60);
  }
}
