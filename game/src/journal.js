// Wren's journal: a checklist of the night's work, every clue she has read,
// and what Professor Alder remembers. The checklist is derived from flags,
// so it ticks itself the moment a puzzle step lands.

import { state, has } from './state.js';

const CLUE_TEXT = {
  note: 'Bench note: “Wind her five shy of twelve, so the chime calls the lily open.” → 11:55.',
  seedMargin: 'Seed-packet margin: “spare key sleeps in the pond.”',
  pondGlint: 'Pond floor: something brass and magnetic glints, too deep for a hand.',
  sundial: 'Sundial by moonlight: the shadow falls just short of XII.',
  owlPlaque: 'Owl plaque: “First the sleeper who wakes at dusk, then the ghost who blooms unseen, last the star that scents the night.”',
  jasmineLabel: 'Night jasmine: “the sleeper — opens at dusk, perfumes the dark.”',
  orchidLabel: 'Ghost orchid: “blooms unseen, white as breath on glass.”',
  mintLabel: 'Star mint: “star-shaped leaves; scents the night air.”',
};

export function addClue(id) {
  if (CLUE_TEXT[id] && !state.clues.includes(id)) state.clues.push(id);
}

export function clueText(id) {
  return CLUE_TEXT[id] || id;
}

export function journalChecklist() {
  const f = state.flags;
  return [
    { label: 'Meet Professor Alder', done: f.metAlder },
    { label: 'Water the fern and free the crank', done: f.hasCrank },
    { label: 'Fish the brass key from the pond', done: f.keyFished || has('brassKey') },
    { label: 'Oil the dry gears', done: f.gearsOiled },
    { label: 'Wind the clock', done: f.clockWound },
    { label: 'Set 11:55 and ring the chime', done: state.won },
    { label: 'Optional: solve the stone owl (herb nook)', done: f.owlSolved },
    { label: 'Optional: carry the starlight seed', done: f.hasSeed },
  ];
}

export function journalEntries() {
  return {
    checklist: journalChecklist(),
    clues: state.clues.map(clueText),
    memories: [...state.memories],
    ending: state.ending,
  };
}
