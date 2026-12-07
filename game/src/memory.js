// Professor Alder's memory: the ghost notices what the player actually did
// — watering before saying hello, fumbling with the wrong tool, leaning on
// hints, solving the owl riddle — and says so, by name, in dialogue and in
// the journal. Memories are recorded once, in the order they happen.

import { state } from './state.js';

export function remember(text) {
  if (!state.memories.includes(text)) state.memories.push(text);
}

export function noteWrongUse() {
  state.flags.wrongUses += 1;
  if (state.flags.wrongUses === 3) {
    remember('You tried three tools on the wrong things before the right one. Persistence, Wren. I approve.');
  }
  if (state.flags.wrongUses === 6) {
    remember('Six wrong-tool experiments. The conservatory has seen worse. I once oiled a fern.');
  }
}

export function noteHintUse() {
  state.flags.hintUses += 1;
  if (state.flags.hintUses === 4) {
    remember('You have asked for four hints. No shame — I wrote the bench note for exactly this.');
  }
  if (state.flags.hintUses === 8) {
    remember('Eight hints. Very well: I shall consider myself consulted, not bypassed.');
  }
}

// One callback line for Alder's greeting: the freshest notable memory, so
// returning to him after each story beat feels like being remembered.
export function memoryCallback() {
  const f = state.flags;
  if (state.won && f.hasSeed) {
    return 'You solved my owl and carried the starlight seed to midnight. I shall tell the bees.';
  }
  if (f.owlSolved && !f.hasSeed) {
    return 'The owl drawer is open, Wren. Take the starlight seed before the chime — it is yours by riddle-right.';
  }
  if (f.hasSeed) {
    return 'A starlight seed in your pocket. Plant it at the bloom, and this garden gets a second moon.';
  }
  if (f.wrongChime) {
    return 'That chime… the lily flinched. Five shy of twelve, Wren. 11:55. Let the clock walk the last five minutes.';
  }
  if (f.wateredBeforeTalk) {
    return 'You watered my fern before you had even said hello. Decisive. The fern has forgiven you; so have I.';
  }
  if (f.triedMagnetAlone) {
    return 'The magnet alone, straight into the pond — bold. Twine, Wren. Even ghosts need string.';
  }
  if (f.readNote && f.talkedCount <= 1) {
    return 'You read my bench note before asking me the time. A reader. The note says 11:55, as I would have.';
  }
  if (f.hintUses >= 4) {
    return 'Still consulting the hints, I see. Good. Pride has drowned more gardens than drought.';
  }
  if (f.wrongUses >= 3) {
    return 'The tools are still gossiping about your experiments. The right one is rarely the first, Wren.';
  }
  return null;
}

// The "What do you remember?" topic: every recorded memory, in order.
export function memoryLines() {
  if (state.memories.length === 0) {
    return [{ who: 'Professor Alder', text: 'So far? A stopped clock and an apprentice with thirteen minutes. Do something memorable, Wren.' }];
  }
  const lines = [{ who: 'Professor Alder', text: 'Everything, Wren. A ghost has little else to carry. Listen:' }];
  for (const memory of state.memories) {
    lines.push({ who: 'Professor Alder', text: memory });
  }
  lines.push({ who: 'Wren', text: 'You really do watch everything.' });
  lines.push({ who: 'Professor Alder', text: 'It is called gardening. One notices.' });
  return lines;
}
