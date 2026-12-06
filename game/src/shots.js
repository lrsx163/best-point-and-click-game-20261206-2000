// Screenshot staging: ?shot=1..4 places the game in a real mid-story moment
// (same state a player reaches by playing) so screenshots show the game
// itself — scene, character, hotspots, dialogue and inventory together.

import { state, give } from './state.js';

export function shotParam() {
  const m = new URLSearchParams(location.search).get('shot');
  return m ? Number(m) : 0;
}

export function stageShot(n, api) {
  const f = state.flags;
  if (n === 1) {
    // Entrance: fern watered, crank won, Alder mid-conversation.
    f.metAlder = true; f.fernWatered = true; f.hasCrank = true;
    give('wateringCan'); give('crank');
    state.scene = 'entrance';
    state.wren.x = 215; state.wren.targetX = 215; state.wren.facing = 1;
    api.refresh();
    api.say([
      { who: 'Professor Alder', text: 'The crank! You watered my fern — she looks ten years younger. Now: oil, from the shed cabinet.' },
    ]);
    api.forceHover('clock');
  } else if (n === 2) {
    // Dome: magnet lure selected, about to fish the brass key.
    f.metAlder = true; f.fernWatered = true; f.hasCrank = true; f.canFull = true; f.sawGlint = true;
    give('wateringCan'); give('lure');
    state.selected = 'lure';
    state.scene = 'dome';
    state.wren.x = 640; state.wren.targetX = 640; state.wren.facing = 1;
    api.refresh();
    api.say([{ who: 'Wren', text: 'Something brass glints down there. Time to go fishing.' }]);
    api.forceHover('pond');
  } else if (n === 3) {
    // Loft: gears oiled, clock wound, setting the time.
    f.metAlder = true; f.fernWatered = true; f.hasCrank = true;
    f.keyFished = true; f.cabinetOpen = true; f.gearsOiled = true; f.clockWound = true;
    give('crank'); give('brassKey');
    state.scene = 'loft';
    state.wren.x = 676; state.wren.targetX = 676; state.wren.facing = 1;
    state.clockMinutes = 11 * 60 + 52;
    api.refresh();
    api.openClock();
  } else if (n === 4) {
    // Midnight: the lily blooms.
    f.metAlder = true; f.fernWatered = true; f.hasCrank = true;
    f.keyFished = true; f.cabinetOpen = true; f.gearsOiled = true; f.clockWound = true;
    give('crank'); give('brassKey');
    state.won = true;
    state.clockMinutes = 12 * 60;
    state.scene = 'dome';
    state.wren.x = 900; state.wren.targetX = 900; state.wren.facing = 1;
    api.refresh();
    api.showWin('Solved in 13 moves · 6:42 · three silver seeds saved');
  }
}
