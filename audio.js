export function createSound() {
  let context;
  let muted = false;
  let hostMuted = false;
  let timer;
  let note = 0;
  let effects;
  let music;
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
    if (muted || hostMuted || context?.state !== 'running' || document.hidden || (bus === effects && effectsPaused)) return;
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
    track(oscillator);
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
        music = context.createGain();
        music.gain.value = .68;
        const limiter = context.createDynamicsCompressor();
        limiter.threshold.value = -17;
        limiter.knee.value = 10;
        limiter.ratio.value = 5;
        limiter.attack.value = .004;
        limiter.release.value = .16;
        effects.connect(limiter);
        music.connect(limiter);
        limiter.connect(context.destination);
        noise = context.createBuffer(1, context.sampleRate / 2, context.sampleRate);
        const samples = noise.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      }
      if (context?.state === 'suspended') context.resume().catch(() => {});
    }
    if (!timer && context) timer = window.setInterval(() => {
      if (document.hidden || muted || hostMuted || effectsPaused) return;
      const frequency = melody[note % melody.length];
      if (note++ % 8 === 0) tone(98, 2.7, .025, 'sine', 1, music);
      if (frequency) { tone(frequency, 1.75, .033, 'triangle', 1, music); tone(frequency * 2, .7, .009, 'sine', 1, music); }
    }, 640);
  }
  function rush(frequency, duration, volume, kind = 'bandpass') {
    if (muted || hostMuted || effectsPaused || document.hidden || context?.state !== 'running') return;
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

  function cue(cue, speed) {
    const time = length => length / speed ** .75;
    if (cue.kind === 'support') {
      const has = type => cue.events.some(event => event.type === type);
      if (has('shield')) {
        tone(534, time(.25), .055, 'sine', 1.23);
        tone(812, time(.17), .033, 'triangle', .99);
      } else if (has('sigil')) {
        rush(1080, time(.22), .095);
        tone(316, time(.21), .058, 'sine', 1.23);
      } else if (has('recoilReady')) {
        tone(191, time(.17), .075, 'triangle', .68);
      } else if (has('volts') || has('charge') || has('intent')) {
        tone(has('volts') ? 82 : 126, time(.25), .064, 'triangle', 1.47);
      } else if (has('recall') || has('return') || has('summon')) {
        tone(570, time(.2), .051, 'sine', 1.51);
      } else if (has('dry') || has('sealed') || has('skip')) {
        tone(186, time(.094), .037, 'triangle', .73);
      } else if (cue.events.some(event => event.type === 'qi' && event.amount > 0)) {
        tone(277, time(.18), .046, 'sine', 1.29);
      }
      if (has('gale')) rush(650, time(.31), .11);
      return;
    }
    const { strike } = cue;
    const hit = strike.hits[0];
    const effect = hit?.effect;
    const pet = strike.assist?.treasureId;
    const block = strike.wards.find(event => event.type === 'block');
    const shatter = strike.wards.some(event => event.type === 'shatter');
    const thunder = ['lightning', 'skyBolt'].includes(effect) || pet === 'swarmBell';
    const stone = ['stone', 'hammer', 'quake'].includes(effect);
    if (cue.kind === 'windup') {
      if (effect === 'pet') rush(pet === 'hawk' ? 2140 : 1060, time(.14), .108);
      else if (thunder) tone(58, time(.17), .071, 'triangle', 2.2);
      else if (effect === 'poisonBurst') tone(141, time(.22), .11, 'sine', 2.02);
      else if (effect === 'ember') {
        rush(575, time(.21), .18, 'lowpass');
        tone(174, time(.19), .078, 'triangle', 1.91);
      } else if (effect === 'frost') {
        rush(2480, time(.13), .105);
        tone(1050, time(.16), .073, 'sine', 1.47);
      }
      else if (effect === 'sigil') rush(1280, time(.19), .1);
      else if (effect === 'bee' || effect === 'split') tone(175, time(.12), .044, 'sawtooth', 2.5);
      else if (stone || strike.event?.type === 'crop') rush(460, time(.14), .12, 'lowpass');
      else if (effect === 'sword' || effect === 'needle' || effect === 'trinket') {
        rush(effect === 'trinket' ? 2260 : 1510, time(.105), .108);
      }
      return;
    }
    if (block?.text.startsWith('回澜盾')) {
      tone(165, time(.18), .15, 'square', .58);
      rush(870, time(.15), .14);
    } else if (block) {
      tone(block.precise ? 1420 : 960, time(.15), .10, 'sine', .89);
      tone(2137, time(.10), .055, 'triangle', .78);
      rush(3150, time(.064), .10);
    }
    if (shatter) {
      rush(3970, time(.18), .19);
      tone(1267, time(.13), .074, 'triangle', .47);
    }
    if (strike.event?.type === 'crop') {
      rush(980, time(.21), .20);
      tone(94, time(.24), .12, 'triangle', .53);
    } else if (strike.event?.timing === 'heal' || strike.event?.metric === 'heal') {
      tone(388, time(.25), .066, 'sine', 1.5);
      tone(578, time(.22), .042, 'triangle', 1.25);
    }
    if (strike.event?.type === 'poisonMark') {
      tone(203, time(.24), .095, 'sine', .52);
      rush(690, time(.31), .107, 'lowpass');
    } else if (strike.event?.type === 'cleanse') {
      tone(607, time(.23), .097, 'sine', 1.37);
      tone(881, time(.16), .048, 'triangle', 1.09);
    } else if (strike.event?.type === 'frostStop') {
      tone(248, time(.2), .103, 'triangle', .57);
      tone(1640, time(.17), .06, 'sine', .51);
    }
    const fracture = strike.elements?.find(event => event.type === 'frostBreak');
    if (fracture) {
      rush(4520, time(.23), .16);
      tone(fracture.kind === 'sword' ? 1910 : 920, time(.19), .093, 'triangle', 1.72);
    }
    if (!strike.amount && !['poisonBurst','poisonBloom'].includes(effect)) return;
    if (effect === 'ember' || effect === 'burnTick') {
      const ignited = strike.elements?.some(event => event.type === 'burnMark');
      rush(ignited ? 1100 : 725, time(.27), .19, 'lowpass');
      tone(ignited ? 108 : effect === 'burnTick' ? 155 : 235, time(.23), .115, 'triangle', ignited ? 2.13 : .56);
      if (ignited) tone(512, time(.145), .061, 'sine', .48);
    } else if (effect === 'frost') {
      tone(1832, time(.17), .081, 'triangle', .62);
      tone(1093, time(.25), .075, 'sine', 1.04);
      rush(3190, time(.1), .08);
    } else if (effect === 'poisonBurst' || effect === 'poisonBloom') {
      tone(119, time(.29), .125, 'sine', .36);
      tone(221, time(.16), .072, 'triangle', .59);
      rush(715, time(.24), .15, 'lowpass');
    } else if (effect === 'poisonTick' || effect === 'thorn') {
      tone(effect === 'thorn' ? 409 : 219, time(.14), .083, 'sine', .57);
      rush(895, time(.12), .08);
    } else if (effect === 'recoil') {
      tone(256, time(.2), .12, 'triangle', 1.93);
      tone(117, time(.22), .079, 'square', .44);
    } else if (effect === 'sigil') {
      tone(312, time(.2), .093, 'sine', .64);
      tone(710, time(.145), .053, 'triangle', 1.44);
      rush(1800, time(.1), .088);
    } else if (thunder) {
      rush(2470, time(.17), .18);
      tone(86, time(.30), .17, 'triangle', .40);
      tone(163, time(.18), .062, 'sine', .58);
    } else if (effect === 'bee' || effect === 'split') {
      tone(432 + 31 * strike.hits.length, time(.104), .077, 'triangle', 1.45);
      tone(224, time(.077), .038, 'sawtooth', .87);
    } else if (stone || strike.heavy) {
      tone(stone ? 102 : 123, time(.27), block ? .095 : .16, 'triangle', .43);
      rush(stone ? 355 : 1920, time(.15), .155, stone ? 'lowpass' : 'bandpass');
    } else if (effect === 'pet') {
      rush(1640, time(.095), .135);
      tone(pet === 'hawk' ? 782 : 305, time(.14), .11, 'triangle', .67);
    } else if (effect === 'trinket') {
      rush(2525, time(.073), .096);
      tone(682, time(.14), .075, 'triangle', .72);
    } else {
      tone(163, time(.132), block ? .070 : .123, 'triangle', .48);
      tone(1170, time(.082), .059, 'triangle', .61);
      rush(2220, time(.079), .14);
    }
    if (strike.lethal) tone(65, time(.36), .11, 'sine', .53);
  }
  function tideVictory() {
    rush(920,.42,.10,'lowpass');
    tone(392,.40,.075,'sine',1.13);
    tone(587,.51,.055,'triangle');
    tone(784,.64,.048,'sine',1.04);
  }

  return { chest, tideVictory,
    play, cue, silence, muted: () => muted,
    setPaused(value) {
      effectsPaused = value;
      if (value) silence();
      if (effects) effects.gain.value = value || hostMuted ? 0 : 1;
    },
    setMuted(value) { muted = Boolean(value); if (muted) { silence(); context?.suspend().catch(() => {}); } else play(); },
    hostEnabled(value) { hostMuted = !value; if (!value) silence(); if (music) music.gain.value = value ? .68 : 0; if (effects) effects.gain.value = value && !effectsPaused ? 1 : 0; },
    keepsake() {
      tone(523,.32,.045,'triangle',.99);
      tone(659,.45,.024,'sine',.995);
      tone(784,.63,.018,'sine');
    },
    note(frequency) { tone(frequency, .16, .045, 'triangle', .79); },
  };
}
