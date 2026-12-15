export function createSound() {
  let context;
  let muted = false;
  let hostMuted = false;
  let timer;
  let note = 0;
  let effects;
  let noise;
  let effectsPaused = false;
  const transient = new Set();
  const melody = [196, 0, 293.66, 329.63, 0, 261.63, 0, 220, 196, 146.83, 0, 220, 261.63, 0, 329.63, 293.66];
  function track(node) {
    transient.add(node);
    node.addEventListener('ended', () => transient.delete(node), { once: true });
  }
  function silence() {
    for (const node of transient) node.stop();
    transient.clear();
  }
  function tone(frequency, duration, volume, shape = 'sine', slide = 1, bus = effects) {
    if (muted || hostMuted || context?.state !== 'running' || (bus === effects && effectsPaused)) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const now = context.currentTime;
    oscillator.type = shape;
    oscillator.frequency.setValueAtTime(frequency, now);
    if (slide !== 1) oscillator.frequency.exponentialRampToValueAtTime(frequency * slide, now + duration);
    gain.gain.setValueAtTime(.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + Math.min(.06, duration * .25));
    gain.gain.exponentialRampToValueAtTime(.001, now + duration);
    oscillator.connect(gain).connect(bus);
    if (bus === effects) track(oscillator);
    oscillator.start(now);
    oscillator.stop(now + duration + .01);
  }
  function play() {
    if (!muted && !hostMuted) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!context && Audio) {
        context = new Audio();
        effects = context.createGain();
        effects.gain.value = effectsPaused ? 0 : 1;
        effects.connect(context.destination);
        noise = context.createBuffer(1, context.sampleRate / 2, context.sampleRate);
        const samples = noise.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      }
      if (context?.state === 'suspended') context.resume().catch(() => {});
    }
    if (!timer && context) timer = window.setInterval(() => {
      if (document.hidden || muted || hostMuted) return;
      const frequency = melody[note % melody.length];
      if (note++ % 8 === 0) tone(98, 2.7, .025, 'sine', 1, context.destination);
      if (frequency) { tone(frequency, 1.75, .033, 'triangle', 1, context.destination); tone(frequency * 2, .7, .009, 'sine', 1, context.destination); }
    }, 640);
  }
  function rush(frequency, duration, volume, kind = 'bandpass') {
    if (muted || hostMuted || effectsPaused || context?.state !== 'running') return;
    const source = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    const now = context.currentTime;
    source.buffer = noise;
    filter.type = kind;
    filter.frequency.value = frequency;
    filter.Q.value = .7;
    gain.gain.setValueAtTime(.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + Math.min(.018, duration * .3));
    gain.gain.exponentialRampToValueAtTime(.001, now + duration);
    source.connect(filter).connect(gain).connect(effects);
    track(source);
    source.start(now);
    source.stop(now + duration);
  }

  function prepare(events, speed) {
    if (events.some(event => event.effect === 'sword')) {
      rush(1350, .23 / speed, .12);
      tone(470, .19 / speed, .035, 'triangle', 1.8);
    }
    if (events.some(event => event.type === 'crop' || event.effect === 'gulp')) {
      tone(138, .26 / speed, .064, 'triangle', .64);
      rush(390, .24 / speed, .13, 'lowpass');
    }
    if (events.some(event => event.type === 'intent' && event.item === 'surge')) tone(109, .46 / speed, .045, 'sine', 1.48);
    if (events.some(event => event.type === 'charge')) tone(185, .31 / speed, .036, 'triangle', 1.4);
    if (events.some(event => event.type === 'recall')) { tone(768, .31 / speed, .05); tone(1190, .22 / speed, .024); }
  }

  function chest(stage) {
    if (stage === 'unlock') {
      rush(860, .10, .13);
      tone(262, .15, .075, 'triangle', .85);
    } else if (stage === 'rising') {
      tone(330, .31, .063, 'triangle', 1.9);
      tone(495, .36, .042, 'sine', 1.65);
    } else if (stage === 'revealed') {
      tone(165, .27, .1, 'triangle', .78);
      tone(660, .38, .08, 'sine', 1.16);
      tone(990, .29, .05);
      rush(1760, .23, .086);
    } else {
      tone(784, .26, .065);
      tone(1180, .36, .033);
    }
  }

  function contact(events, phase, speed) {
    const has = effect => events.some(event => event.effect === effect && (event.lost ?? event.amount) > 0);
    const did = type => events.some(event => event.type === type);
    const time = duration => duration / Math.sqrt(speed);
    const finisher = events.some(event => event.side === 'you' && event.effect === 'sword' && event.target === 'body' && event.defeated);
    const precise = events.some(event => event.side === 'you' && event.type === 'block' && event.item === 'reeds' && event.precise);
    if (has('sword')) {
      tone(finisher ? 98 : 155, time(finisher ? .31 : .16), .14, 'triangle', .47);
      tone(finisher ? 1730 : 1260, time(finisher ? .23 : .11), .086, 'triangle', .58);
      rush(2300, time(.11), finisher ? .24 : .17);
    }
    if (has('lightning') || events.some(event => event.effect === 'skyBolt' && event.type === 'hit')) {
      tone(103, time(.28), .1, 'triangle', .37);
      rush(2400, time(.17), .19);
    }
    if (events.some(event => event.power === 'union' && !event.missed)) {
      tone(494, time(.31), .052, 'sine', 1.2);
      tone(660, time(.24), .046, 'triangle', .88);
    }
    if (events.some(event => event.power === 'mandate' && !event.missed)) tone(392, time(.38), .068, 'sine', 2);
    if (has('stone') || has('hammer') || has('quake')) {
      tone(has('stone') ? 118 : 83, time(.33), .15, 'triangle', .52);
      rush(325, time(.25), .19, 'lowpass');
    }
    if (has('bee') || has('split')) tone(288, time(.16), .072, 'triangle', 1.57);
    if (has('needle') || has('guard')) rush(760, time(.15), .12);
    if (did('gale')) { rush(670, time(.36), .15); tone(133, time(.29), .06, 'sine', .49); }
    for (const event of events.filter(row => row.power === 'pet')) {
      const pitch = { fox:697, turtle:196, hawk:882, deer:523 }[event.treasureId];
      tone(pitch, time(.24), .078, event.treasureId === 'turtle' ? 'triangle' : 'sine', event.timing === 'strike' ? 1.42 : .85);
      tone(pitch * 1.5, time(.29), .042);
    }
    if (did('block')) {
      tone(precise ? 1047 : 845, time(precise ? .41 : .26), .073, 'sine', 1.17);
      tone(precise ? 1568 : 1337, time(.17), .036);
      if (precise) tone(2093, time(.21), .042, 'triangle', 1.12);
    }
    if (did('crop')) {
      rush(1040, time(.21), .23);
      tone(90, time(.28), .13, 'triangle', .56);
    } else if (has('gulp')) {
      const stone = events.some(event => event.intercept && event.effect === 'gulp');
      rush(stone ? 415 : 2080, time(.16), .18);
      tone(stone ? 117 : 328, time(.21), .11, 'triangle', .64);
    }
    if (did('shatter')) { rush(3400, time(.19), .23); tone(1190, time(.16), .055, 'triangle', .46); }
    if (did('interrupt')) { rush(480, time(.21), .23); tone(151, time(.25), .1, 'triangle', .41); }
    if (did('phase')) tone(132, time(.34), .075, 'sine', 1.76);
    const combo = events.find(event => event.type === 'link');
    if (combo?.link === 'sword') tone(998, time(.22), .062, 'triangle', 1.5);
    if (combo?.link === 'swarm') { tone(396, time(.28), .062, 'triangle', 1.46); tone(571, time(.29), .031); }
    if (combo?.link === 'stone') tone(89, time(.36), .09, 'sine', .52);
    if (did('return') || did('summon')) tone(197, time(.22), .04, 'triangle', 1.57);
    if (phase === 'win' || phase === 'loss') tone(phase === 'win' ? 72 : 102, time(.41), .14, 'sine', .64);
  }
  return { chest,
    play, prepare, contact, silence, muted: () => muted,
    setPaused(value) {
      effectsPaused = value;
      if (value) silence();
      if (effects) effects.gain.value = value || hostMuted ? 0 : 1;
    },
    setMuted(value) { muted = Boolean(value); if (muted) context?.suspend().catch(() => {}); else play(); },
    hostEnabled(value) { hostMuted = !value; if (effects) effects.gain.value = value && !effectsPaused ? 1 : 0; },
    note(frequency) { tone(frequency, .16, .045, 'triangle', .79); },
  };
}
