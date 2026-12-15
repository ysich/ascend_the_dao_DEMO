export function createSound() {
  let context;
  let muted = false;
  let hostMuted = false;
  let timer;
  let note = 0;
  const melody = [196, 0, 293.66, 329.63, 0, 261.63, 0, 220, 196, 146.83, 0, 220, 261.63, 0, 329.63, 293.66];
  function tone(frequency, duration, volume, shape = 'sine', slide = 1) {
    if (muted || hostMuted || context?.state !== 'running') return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime;
    oscillator.type = shape;
    oscillator.frequency.setValueAtTime(frequency, now);
    if (slide !== 1) oscillator.frequency.exponentialRampToValueAtTime(frequency * slide, now + duration);
    gain.gain.setValueAtTime(.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + Math.min(.06, duration * .25));
    gain.gain.exponentialRampToValueAtTime(.001, now + duration);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(now);
    oscillator.stop(now + duration + .01);
  }
  function play() {
    if (!muted && !hostMuted) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!context && Audio) context = new Audio();
      if (context?.state === 'suspended') context.resume().catch(() => {});
    }
    if (!timer && context) timer = window.setInterval(() => {
      if (document.hidden || muted || hostMuted) return;
      const frequency = melody[note % melody.length];
      if (note++ % 8 === 0) tone(98, 2.7, .025);
      if (frequency) { tone(frequency, 1.75, .033, 'triangle'); tone(frequency * 2, .7, .009); }
    }, 640);
  }
  function react(events) {
    const combo = events.find(event => event.type === 'link');
    if (combo?.link === 'sword') { tone(680, .25, .042, 'triangle', 1.48); tone(994, .24, .016); }
    if (combo?.link === 'swarm') { tone(396, .34, .034, 'triangle', 1.33); tone(561, .38, .026, 'sine', 1.5); }
    if (combo?.link === 'stone') { tone(122, .48, .075, 'triangle', .48); tone(196, .32, .041, 'sine', .54); }
    if (events.some(event => event.type === 'shatter')) tone(924, .21, .028, 'triangle', .56);
    if (events.some(event => event.type === 'intent' && event.item === 'surge')) tone(111, .57, .036, 'sine', 1.55);
    if (events.some(event => event.type === 'gale')) { tone(150, .62, .075, 'triangle', .32); tone(117, .47, .032, 'sawtooth', .49); }
    if (events.some(event => event.type === 'recall')) { tone(768, .57, .07); tone(1190, .31, .035); }
    if (events.some(event => event.type === 'return' || event.type === 'summon')) tone(170, .48, .04, 'triangle', 1.37);
    if (events.some(event => event.effect === 'sword')) tone(700, .2, .075, 'triangle', .36);
    if (events.some(event => event.effect === 'lightning')) { tone(94, .38, .09, 'triangle', .35); tone(251, .2, .036, 'square', .72); }
    if (events.some(event => event.type === 'block')) tone(502, .27, .035, 'triangle', 1.17);
  }
  return {
    play, react, muted: () => muted,
    setMuted(value) { muted = Boolean(value); if (muted) context?.suspend().catch(() => {}); else play(); },
    hostEnabled(value) { hostMuted = !value; },
    note(frequency) { tone(frequency, .16, .045, 'triangle', .79); },
  };
}
