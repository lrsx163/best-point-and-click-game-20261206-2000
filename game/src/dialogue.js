// Dialogue: Wren's narration lines and Professor Alder, who remembers what
// the player has done — his topics and asides change with every puzzle step.

import { state, has } from './state.js';

// A dialogue is a queue of {who, text} lines; choices branch into more lines.
export function alderGreeting() {
  const f = state.flags;
  if (!f.metAlder) {
    f.metAlder = true;
    return [
      { who: 'Professor Alder', text: 'Wren! Thank the moon you came. The clock stopped at 11:47 — thirteen minutes before the lily\'s one hour.' },
      { who: 'Wren', text: 'Professor… you\'re translucent. Again.' },
      { who: 'Professor Alder', text: 'Death is no excuse to abandon a garden. Listen: the clock needs three things — its crank handle, oil for the gears, and the right time. In that order of stubbornness.' },
      { who: 'Wren', text: 'Where\'s the crank?' },
      { who: 'Professor Alder', text: 'Buried in the great fern\'s roots, where I dropped it in 1897. The soil has baked to brick since. Soften it, and the crank is yours.' },
    ];
  }
  if (state.won) {
    return [{ who: 'Professor Alder', text: 'A hundred years of seeds, saved by thirteen minutes of courage. The conservatory is yours now, Wren.' }];
  }
  if (f.wrongChime && !f.clockWound) {
    return [{ who: 'Professor Alder', text: 'That chime was… enthusiastic. Remember: five shy of twelve. 11:55, and not a tick more.' }];
  }
  if (f.gearsOiled && !f.clockWound) {
    return [{ who: 'Professor Alder', text: 'I can smell the oil from here — splendid. Now wind her with the crank, up in the loft.' }];
  }
  if (f.hasCrank && !f.gearsOiled) {
    return [
      { who: 'Professor Alder', text: 'The crank! You watered my fern, I see — she looks ten years younger. Now: oil. The cabinet in the shed holds the drum.' },
      { who: 'Wren', text: 'It\'s locked.' },
      { who: 'Professor Alder', text: 'The spare brass key sleeps in the pond, where I dropped it in 1903. I drop things. It is my one flaw. Something magnetic on a string would fetch it.' },
    ];
  }
  if (f.fernWatered && !f.hasCrank) {
    return [{ who: 'Professor Alder', text: 'The fern drinks! Now — pull, Wren. The crank is right there in the softened roots.' }];
  }
  return [{ who: 'Professor Alder', text: 'Thirteen minutes, Wren. The fern, the water, the crank — in that order. The shed keeps a watering can.' }];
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
  ];
  if (f.hasCrank && !has('brassKey') && !f.keyFished) {
    choices.push({ label: '“About that key in the pond…”', lines: [
      { who: 'Professor Alder', text: 'Brass, magnetic, and mocking me from the pond floor since 1903. A magnet on twine makes a fine fishing lure. The toolbox and the seed packets, Wren.' },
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
    { who: 'Professor Alder', text: 'Three silver seeds. A century, saved. Wren — the conservatory is yours now.' },
  ];
}
