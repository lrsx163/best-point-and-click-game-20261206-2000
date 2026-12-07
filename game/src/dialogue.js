// Dialogue: Wren's narration and Professor Alder, the ghost who remembers.
// His greeting opens with a memory callback (memory.js), his topics grow
// with the story — the key, the owl, his own memories — and the midnight
// bloom branches into two endings: plant the seeds, or let the gardener rest.

import { state, has } from './state.js';
import { memoryCallback, memoryLines, remember } from './memory.js';

export function alderGreeting() {
  const f = state.flags;
  f.talkedCount += 1;
  if (!f.metAlder) {
    f.metAlder = true;
    const lines = [
      { who: 'Professor Alder', text: 'Wren! Thank the moon you came. The clock stopped at 11:47 — thirteen minutes before the lily\'s one hour.' },
      { who: 'Wren', text: 'Professor… you\'re translucent. Again.' },
      { who: 'Professor Alder', text: 'Death is no excuse to abandon a garden. Listen: the clock needs three things — its crank handle, oil for the gears, and the right time. In that order of stubbornness.' },
      { who: 'Wren', text: 'Where\'s the crank?' },
      { who: 'Professor Alder', text: 'Buried in the great fern\'s roots, where I dropped it in 1897. The soil has baked to brick since. Soften it, and the crank is yours.' },
    ];
    if (f.wateredBeforeTalk) {
      lines.splice(1, 0, { who: 'Professor Alder', text: 'And — you have already watered my fern, before a word of hello. Decisive. I approve of you already.' });
    }
    return lines;
  }
  if (state.won) {
    return [{ who: 'Professor Alder', text: 'A hundred years of seeds, saved by thirteen minutes of courage. The conservatory is yours now, Wren.' }];
  }
  const lines = [];
  const callback = memoryCallback();
  if (callback) lines.push({ who: 'Professor Alder', text: callback });
  if (f.gearsOiled && !f.clockWound) {
    lines.push({ who: 'Professor Alder', text: 'I can smell the oil from here — splendid. Now wind her with the crank, up in the loft.' });
  } else if (f.hasCrank && !f.gearsOiled) {
    lines.push({ who: 'Professor Alder', text: 'The crank! Now: oil. The cabinet in the shed holds the drum.' });
    lines.push({ who: 'Wren', text: 'It\'s locked.' });
    lines.push({ who: 'Professor Alder', text: 'The spare brass key sleeps in the pond, where I dropped it in 1903. I drop things. It is my one flaw. Something magnetic on a string would fetch it.' });
  } else if (f.fernWatered && !f.hasCrank) {
    lines.push({ who: 'Professor Alder', text: 'The fern drinks! Now — pull, Wren. The crank is right there in the softened roots.' });
  } else if (!callback) {
    lines.push({ who: 'Professor Alder', text: 'Thirteen minutes, Wren. The fern, the water, the crank — in that order. The shed keeps a watering can.' });
  }
  return lines;
}

export function alderChoices() {
  const f = state.flags;
  const choices = [
    { label: '“What stopped the clock?”', lines: [
      { who: 'Professor Alder', text: 'A dry gear, a dropped crank, and a century of habit. Nothing a good apprentice can\'t mend before midnight.' },
    ] },
    { label: '“How do I set the time?”', lines: [
      { who: 'Professor Alder', text: 'Once she is oiled and wound, use the setting dial in the loft. Set her five shy of twelve — 11:55 — so the chime itself strikes at midnight and calls the lily open.' },
      { who: 'Wren', text: 'Five shy of twelve. Got it.' },
    ] },
    { label: '“Tell me about the lily.”', lines: [
      { who: 'Professor Alder', text: 'She blooms for one hour, once a century, and only to the sound of true chimes. Miss tonight, and her seeds sleep another hundred years. No pressure.' },
    ] },
    { label: '“What do you remember?”', lines: memoryLines() },
  ];
  if (f.hasCrank && !has('brassKey') && !f.keyFished) {
    choices.push({ label: '“About that key in the pond…”', lines: [
      { who: 'Professor Alder', text: 'Brass, magnetic, and mocking me from the pond floor since 1903. A magnet on twine makes a fine fishing lure. The toolbox and the seed packets, Wren.' },
    ] });
  }
  if (f.visitedNook || f.sawOwl) {
    choices.push({ label: '“About the stone owl…”', lines: f.owlSolved ? [
      { who: 'Professor Alder', text: 'You read the planters like a story: sleeper, ghost, star. The starlight seed is earned, Wren. Plant it at the bloom and this garden gets a second moon.' },
    ] : [
      { who: 'Professor Alder', text: 'The owl guards a starlight seed — optional, but gardens remember such things. Its plaque is a riddle; the planters\' labels are the answer. Sleeper, ghost, star.' },
    ] });
  } else if (f.hasCrank) {
    choices.push({ label: '“What\'s beyond the dome?”', lines: [
      { who: 'Professor Alder', text: 'My herb nook, past the lily. A stone owl keeps a starlight seed there, for whoever reads the planters in the right order. Optional, Wren — but midnight rewards the curious.' },
    ] });
  }
  if (f.wrongChime) {
    choices.push({ label: '“The chime sounded wrong.”', lines: [
      { who: 'Professor Alder', text: 'Because the hour was wrong. The lily listens for midnight itself. 11:55, Wren — let the clock do the last five minutes.' },
    ] });
  }
  choices.push({ label: '“Back to work.”', lines: [
    { who: 'Professor Alder', text: 'Good. I shall be here, being translucent and encouraging.' },
  ] });
  return choices;
}

export function wrongTimeLines(minutes) {
  const hh = Math.floor(minutes / 60) % 12 || 12;
  const mm = String(minutes % 60).padStart(2, '0');
  return [
    { who: 'Wren', text: `The bells ring for ${hh}:${mm}… and the lily shudders, but stays shut.` },
    { who: 'Professor Alder', text: 'Not yet, Wren! The chime must strike AT midnight. Set her five shy of twelve — 11:55 — and let her walk the last five minutes herself.' },
  ];
}

export function winLines() {
  return [
    { who: 'Wren', text: '11:55… the pendulum swings, the gears sing —' },
    { who: 'Professor Alder', text: 'Hush. Listen. She\'s coming.' },
    { who: 'Wren', text: 'Midnight. The bells ring true, and the moon-lily opens like a held breath let go.' },
    { who: 'Professor Alder', text: 'Three silver seeds in my palm, Wren. A century, saved. Now — what shall they become?' },
  ];
}

// The two endings. With the starlight seed, the garden ending blooms into
// a second moon; without it, the silver seeds still plant a hopeful garden.
export function endingLines(kind) {
  if (kind === 'garden') {
    if (state.flags.hasSeed) {
      remember('At midnight you planted the starlight seed beside the lily. The garden will glow for a century.');
      return [
        { who: 'Wren', text: 'The starlight seed goes into the warm soil beside the lily — and the silver seeds with it.' },
        { who: 'Professor Alder', text: 'Look, Wren. Look. A second moon, rising out of my own garden. I gardened a century for this minute.' },
        { who: 'Wren', text: 'Then stay and watch it grow, Professor. The conservatory is ours.' },
      ];
    }
    return [
      { who: 'Wren', text: 'The three silver seeds go into the warm soil beside the lily, in a neat, hopeful row.' },
      { who: 'Professor Alder', text: 'A garden planted at midnight. In a hundred years, someone will thank an apprentice whose name the glass remembers.' },
    ];
  }
  remember('At midnight you gave the silver seeds to Professor Alder, and the old gardener finally rested.');
  return [
    { who: 'Wren', text: 'They\'re yours, Professor. A century of seeds, back in the gardener\'s hands.' },
    { who: 'Professor Alder', text: 'Then my watch is done. Keep the clock wound, Wren — and when the lily calls again, be here. As I was.' },
    { who: 'Wren', text: 'I will. Goodnight, Professor.' },
  ];
}

export function endingTitle(kind) {
  if (kind === 'garden') return state.flags.hasSeed ? 'Ending: A Second Moon' : 'Ending: The Midnight Garden';
  return 'Ending: The Gardener Rests';
}
