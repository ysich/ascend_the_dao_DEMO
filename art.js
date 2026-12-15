// Painted scenery, silhouette sprites and effects are authored for this game.
const W = 1200;
const H = 650;
const paths = new Map();
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const TAU = Math.PI * 2;

function path(ctx, data, fill, stroke, width = 1) {
  if (!paths.has(data)) {
    if (paths.size >= 4096) paths.delete(paths.keys().next().value);
    paths.set(data, new Path2D(data));
  }
  const shape = paths.get(data);
  if (fill) { ctx.fillStyle = fill; ctx.fill(shape); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(shape); }
}

function oval(ctx, x, y, rx, ry, fill, angle = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angle, 0, TAU);
  ctx.fillStyle = fill;
  ctx.fill();
}

function gradient(ctx, y1, y2, stops) {
  const paint = ctx.createLinearGradient(0, y1, 0, y2);
  stops.forEach(([at, color]) => paint.addColorStop(at, color));
  return paint;
}

function rng(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

function mountain(ctx, random, y, color, light, points) {
  const coordinates = points.map(([x, top]) => [x, top]);
  ctx.beginPath();
  ctx.moveTo(coordinates[0][0], y);
  ctx.lineTo(...coordinates[0]);
  for (let i = 1; i < coordinates.length; i++) {
    const [x, top] = coordinates[i];
    const [previousX, previousTop] = coordinates[i - 1];
    ctx.bezierCurveTo(previousX + (x - previousX) * .43, previousTop + (top - previousTop) * .12, x - (x - previousX) * .19, top, x, top);
  }
  ctx.lineTo(coordinates.at(-1)[0], y);
  ctx.closePath();
  ctx.save();
  const summit = Math.min(...coordinates.map(point => point[1]));
  ctx.fillStyle = gradient(ctx, summit, y, [[0, color], [.54, light], [.81, light + '9a'], [1, light + '00']]);
  ctx.fill();
  ctx.clip();
  for (let j = 0; j < 660; j++) {
    const x = random() * W;
    const i = coordinates.findIndex(point => point[0] > x);
    if (i < 1) continue;
    const [a, b] = [coordinates[i - 1], coordinates[i]];
    const height = a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);
    const top = height + (y - height) * random() ** 1.5;
    const length = 7 + random() * 50;
    ctx.globalAlpha = Math.max(0, (1 - (top - summit) / (y - summit)) * (.3 + random() * .6));
    ctx.strokeStyle = j % 4 ? 'rgba(17,58,48,.24)' : 'rgba(241,229,177,.38)';
    ctx.lineWidth = .4 + random() * 2.3;
    ctx.beginPath();
    ctx.moveTo(x, top);
    ctx.bezierCurveTo(x + length * .14, top + length * .26, x - length * .45, top + length * .57, x - length * .61, top + length);
    ctx.stroke();
    if (j % 6 === 0) oval(ctx, x, top, 2 + random() * 5, 1 + random() * 2, 'rgba(35,70,51,.36)', -.18);
  }
  ctx.globalAlpha = 1;
  for (let index = 1; index < coordinates.length - 1; index++) {
    const [x, top] = coordinates[index];
    const height = Math.min(y - top, 119);
    ctx.strokeStyle = 'rgba(21,57,50,.13)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + 6, top);
    ctx.bezierCurveTo(x + 1, top + height * .23, x - 29, top + height * .51, x - 54, top + height * .84);
    ctx.stroke();
  }
  ctx.restore();
}

// The vignettes reuse the ferry landscape and give each event its own ink foreground.
const VIGNETTES = {
  first: '<path d="M129 102 168 71 234 61 337 84 388 121 130 123Z" fill="#486d5d"/><path d="M165 104 198 78 238 72 309 85 355 107 302 111 268 104 230 115Z" fill="#76917a"/><path d="M202 96 236 83 271 85 M271 95l48 10" fill="none" stroke="#aabc90"/><path d="M171 78 337 40l17-1-11 7-166 38-10 10-14-2Z" fill="#e8d79d" stroke="#494c37"/><path d="m179 78 19 13m-27-8-17 8" stroke="#c49658" stroke-width="3"/>',
  reed: '<path d="M179 120c29-9 122-20 153-3" fill="none" stroke="#b8a879" stroke-width="3"/><path d="M226 116q-9-20 9-32 2-17 25-18 31 2 33 21 13 15 2 27Z" fill="#ae8954" stroke="#e0bf77" stroke-width="2"/><path d="M223 104h77m-75-9h74m-69-9h61m-43 27q8-13 18 0" fill="none" stroke="#765c46"/>',
  ferryman: '<path d="m300 71-90 36-9-2 5-6 84-33 11-9 12 1Z" fill="#e9d3a0"/><path d="m365 68-73-38-113 38 121-11Z" fill="#536b58" stroke="#c8bc86"/><path d="m291 33 10 72" stroke="#765337" stroke-width="5"/>',
  kilnAsh: '<path d="m189 116 6-63 15-13 70-4 35 25 7 55Z" fill="#536d5b" stroke="#ab9c70" stroke-width="3"/><path d="M226 115V75q24-39 53 0v40" fill="#293f36"/><path d="m242 112 6-24 15-2 7 26m-26-25-1-11 8-7 10 2 5 10-6 6" fill="#a6956c"/><path d="M196 97h24m60-29h24m-89-13 30-2m40 50 32-2" stroke="#8a9473"/>',
  watch: '<path d="M263 39v62m-13-50q13-18 26 0v32q-13 13-26 0Z" stroke="#a89061" stroke-width="2" fill="#d4a263"/><path d="M253 55h19m-19 25h19m-9 11v13" stroke="#efcf8a"/><path d="M209 114q40-11 74-3 36 5 81-4" stroke="#8e9c78" fill="none"/>',
  craneFeather: '<path d="M183 100Q207 78 234 58q28-25 73-29-9 20-42 43l24-8q-14 16-52 25l-19 15Z" fill="#eee1af" stroke="#738b75"/><path d="M179 113q23-24 87-67m-50 40-2-16m20 7 29-7m-10-8 10-17" stroke="#9f9774" fill="none"/>',
  lantern: '<path d="M211 95q38 15 76-6-5 26-39 25-30-2-37-19Zm29 18-7 10h32l-10-10Z" fill="#ae8454" stroke="#e1c189" stroke-width="2"/><path d="M239 96q-20-21 9-38 4-6 6-16 22 27 6 51-8 9-21 3Z" fill="#e6b874"/><path d="M248 99q-7-12 5-23 10 14 1 24Z" fill="#f8e2a2"/>',
  incense: '<path d="M230 104h60l-12 14h-37Z" fill="#8e774f" stroke="#d5b982"/><path d="m254 103-3-21m12 21 4-28m-18 4q-21-10-7-19 11-7 4-24m21 38q13-14 2-20" stroke="#e1d29e" stroke-width="2" fill="none"/><path d="M290 51q12-10 24 1 4-12 17-15-12 11-15 20l4 6-13-5Z" fill="#496b5b"/>',
  flag: '<path d="M226 119V35m0 3q38-13 86 1-14 13 0 33-45-10-86 3" fill="#687d61" stroke="#bda570" stroke-width="3"/><path d="m273 39-15 16h12l-13 14 27-18h-12l6-12" fill="#e5c88c"/><path d="M184 120q32-22 62 0m35 0 30-13 40 13" fill="#557868"/>',
  echo: '<path d="M266 31v18m-12-1q14-9 24 0 9 12 10 32l9 14q-29 13-62 0l10-13q-1-22 9-33Zm3 52q6 19 14 0" fill="#b48a53" stroke="#e3c489" stroke-width="2"/><path d="m264 60 6-4 7 4v8l-7 4-6-4Zm-13 9 6-4 6 4v8l-6 4-6-4Z" fill="none" stroke="#ead19b"/>',
};

export function encounterArt(id) {
  return '<svg viewBox="0 0 500 134" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">' +
    '<defs><linearGradient id="paper-dawn" x2="0" y2="1"><stop stop-color="#8ca094"/><stop offset=".72" stop-color="#d6c899"/><stop offset="1" stop-color="#80927a"/></linearGradient>' +
    '<linearGradient id="paper-hill" x2="0" y2="1"><stop stop-color="#5c7e6d"/><stop offset="1" stop-color="#a1ae86" stop-opacity=".24"/></linearGradient></defs>' +
    '<path d="M0 0h500v134H0Z" fill="url(#paper-dawn)"/><circle cx="363" cy="36" r="21" fill="#e6d5a2"/>' +
    '<path d="M0 64Q46 43 69 54T133 38T194 65Q214 49 249 71T306 75Q352 97 391 53T443 51Q467 29 500 33v71H0Z" fill="url(#paper-hill)"/>' +
    '<path d="M0 74Q80 66 180 86T377 92Q453 80 500 83M0 93q96-4 186 8m234-2 80-5m-101 20h-75" fill="none" stroke="#e4d9ac" stroke-opacity=".6"/>' +
    '<path d="M0 134V103l40-12 68 26 36-4 29 21Zm500 0v-35l-42-2-76 28-43 9Z" fill="#4b6a57"/>' +
    '<path d="M17 115q0-22-9-33m20 30q5-26 15-38m-6 37q10-14 20-18m399 23q-9-16-17-21m23 20 4-35m5 32q4-15 18-24" fill="none" stroke="#c1af79" stroke-width="2"/>' +
    (VIGNETTES[id] ?? VIGNETTES.first) + '</svg>';
}

function pine(ctx, x, y, scale, lean, random, ink = '#183432') {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  path(ctx, 'M-6 2Q10 -29 1 -77L5 -104 3 -144Q16 -103 10 -76Q21 -35 12 1Z', ink, '#8a9160', .7);
  for (let layer = 0; layer < 5; layer++) {
    const height = -123 + layer * 20;
    const direction = layer % 2 ? -lean : lean;
    const extent = 25 + layer * 10;
    ctx.save(); ctx.translate(5, height); ctx.scale(direction, 1);
    ctx.beginPath(); ctx.moveTo(0, 10); ctx.quadraticCurveTo(extent * .38, -5, extent * .9, -4);
    ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.1, layer * .7); ctx.stroke();
    for (let twig = 0; twig < 11; twig++) {
      const xx = extent * (.26 + .72 * random());
      const yy = -3 - random() * 11 + Math.sin(xx * .26) * 3;
      oval(ctx, xx, yy, 8 + random() * 13, 2 + random() * 4.4, twig % 4 ? ink : '#496654', -.1);
    }
    ctx.restore();
  }
  ctx.restore();
}

function boat(ctx, x, y, scale, sail = true) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  path(ctx, 'M-88 -6Q-48 2 5 -2L74 -11 93 -24 82 -3 58 11Q8 19 -60 13L-75 10Z', '#20372f', '#bab282', 1.8);
  path(ctx, 'M-73 4Q-7 14 72 0 M-62 10Q2 19 58 7 M-34 -3L-30 13 M34 -6L39 11', null, '#81815e', 2);
  path(ctx, 'M-7 -10Q-17 -34 -8 -53L-13 -60 1 -61 5 -51 5 -17 16 -7Z', '#293b34');
  path(ctx, 'M-26 -55L1 -73 25 -54Q4 -49 -26 -55Z', '#40443a');
  path(ctx, 'M67 2L93 -72', null, '#3c4c3e', 2.5);
  if (sail) {
    path(ctx, 'M32 -4L29 -112 33 -117 36 -4Z', '#424a38');
    path(ctx, 'M29 -105Q0 -92 -29 -75Q-38 -58 -32 -39Q-5 -51 32 -50Z', '#9a9a73', '#d1c595', 1);
    path(ctx, 'M28 -97Q-18 -76 -33 -67 M29 -82Q-13 -63 -34 -54 M30 -64Q-4 -50 -33 -44', null, '#626c56', .8);
  }
  path(ctx, 'M-91 20Q-24 26 103 14 M-60 26Q-24 28 60 23', null, 'rgba(218,214,164,.53)', 2);
  ctx.restore();
}

const heavenlyScenes = {
  union: ['#466259', '#b4c0a1', '#526e58', 985],
  grand: ['#45625b', '#d7c68e', '#445b54', 739],
  boltSky: ['#1b303a', '#6d8d80', '#344e53', 214],
  windSky: ['#2b524a', '#a5c7ab', '#3b6b5a', 183],
  heartSky: ['#2b3946', '#788e96', '#4c626e', 557],
  heavenGate: ['#3f6e6a', '#f0e1ae', '#579083', 931],
  upperSky: ['#4a777b', '#d8edcc', '#5f9b81', 367],
};

function cloudBank(ctx, x, y, scale, fill, line) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  path(ctx, 'M-180 18Q-159-8-109 1Q-94-32-43-22Q-22-58 35-44Q73-51 92-21Q147-23 163-2Q202 0 209 19Q119 29 42 25T-180 18Z',
    fill, line, 1.6);
  path(ctx, 'M-124 13Q-81 0-42 7T62 2M5 19Q70 12 117 14T181 9', null, line, 2.3);
  ctx.restore();
}

function skyLantern(ctx, x, y, scale, lit = true) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (lit) {
    oval(ctx, 0, -29, 30, 34, '#edc98235');
    oval(ctx, 0, -29, 18, 22, '#edc98255');
  }
  const light = lit ? '#f5dba1' : '#75796a';
  path(ctx, 'M-16-52H16L10-45H-10ZM-12-45H12L17-16-11-16ZM-15-12H17M0-11V3', lit ? '#bd9861' : '#465850', light, 2.7);
  path(ctx, 'M0-36Q10-21 0-21Q-9-24 0-36ZM-5-56Q-8-64 0-65Q8-64 5-56', lit ? '#fff2b0' : null, light, 1.7);
  ctx.restore();
}

function upperGate(ctx, open) {
  ctx.save();
  ctx.translate(620, 428);
  path(ctx, 'M-164 36H164L209 73H-210Z', '#558476', '#d0c49a', 3);
  path(ctx, 'M-134 29V-126L-106-157H107L136-126V29H101V-112H-103V29Z', '#396761', '#bfcca1', 4);
  path(ctx, 'M-148-151Q-129-173-155-194Q-87-157 0-205Q87-157 155-194Q129-173 148-151Q80-133 0-157Q-80-133-148-151Z',
    '#2a5654', '#ebd39d', 3);
  path(ctx, 'M-94-105H-23V29H-94ZM25-105H94V29H25Z', open ? '#4c807280' : '#345d5b', '#c9bb89', 2);
  if (open) {
    path(ctx, 'M-25-111H27V39L116 70H-107L-25 39Z', '#efde9c90');
    path(ctx, 'M1-118V47', null, '#fff3c3', 7);
  } else path(ctx, 'M-25-106H25V29H-25Z', '#436963', '#baae7c', 1.5);
  for (let i = 0; i < 4; i++) path(ctx, 'M' + (-147 - i * 12) + ' ' + (43 + i * 8) + 'h' + (294 + i * 24), null, '#b5c6a0', 2);
  ctx.restore();
}

function heavenlyLandscape(ctx, mode, gateOpen) {
  const [ink, light, ground, seed] = heavenlyScenes[mode];
  const random = rng(seed);
  ctx.fillStyle = gradient(ctx, 0, H, [[0, ink], [.53, light], [1, ground]]);
  ctx.fillRect(0, 0, W, H);
  if (mode !== 'boltSky') oval(ctx, 755, 186, 46, 46, mode === 'heartSky' ? '#d2e1d6' : '#f3dfa5');
  for (let layer = 0; layer < 4; layer++) {
    const peaks = Array.from({ length: 18 }, (_, i) => [i * 80 - 60, (172 + layer * 42) + random() * 91 + 85 * Math.sin(i * .22) ** 2]);
    mountain(ctx, random, 438 + layer * 35, [light, '#759d8c', ground, ink][layer], '#c1cfab', peaks);
  }
  for (let i = 0; i < 11; i++) cloudBank(ctx, 58 + i * 120, 362 + random() * 111, .75 + random() * .55,
    i % 2 === 0 ? '#c9ddbf94' : '#dce9ce9b', '#ebefd28c');
  path(ctx, 'M0 517Q128 456 302 495Q495 528 620 500Q877 453 1200 516V650H0Z',
    gradient(ctx, 490, H, [[0, ground], [1, '#1d3633']]), '#a1b29b', 3);
  if (mode === 'union') {
    for (const [x, scale] of [[208,.94], [975,1.34]]) pine(ctx, x, 506, scale, x < 400 ? 1 : -1, random, ink);
    boat(ctx, 581, 495, .98, false);
    path(ctx, 'M549 482L654 450M560 489L455 462', null, '#c9c291', 4);
  }
  if (mode === 'grand' || mode === 'heartSky') {
    for (let i = 0; i < 9; i++) skyLantern(ctx, 145 + i * 115, 482 - Math.sin(i / 8 * Math.PI) * 96, .7 + (i % 3) * .18);
  }
  if (mode === 'boltSky') {
    for (let i = 0; i < 8; i++) cloudBank(ctx, 95 + i * 155, 147 + random() * 110, 1.17, '#243a49e6', '#74928f88');
    path(ctx, 'M658 186L610 256 652 247 605 317 689 229 653 238 700 184', '#d3e5b18f');
  }
  if (mode === 'windSky') {
    for (let i = 0; i < 8; i++) {
      const y = 190 + i * 35;
      path(ctx, 'M60 ' + y + 'Q360 ' + (y - 83) + ' 705 ' + (y + 2) + 'T1163 ' + (y - 20), null, '#bce7c178', 3);
    }
    for (const [x, y] of [[460, 530], [681, 486], [889, 524]]) path(ctx, 'M' + x + ' ' + y + 'l35-149 27 108 52 32Z', '#365e55', '#95ac89', 2);
  }
  if (mode === 'heavenGate') upperGate(ctx, gateOpen);
  if (mode === 'upperSky') {
    for (const [x, y, scale] of [[255,335,.81], [607,299,1.12], [920,367,.72]]) {
      path(ctx, 'M' + (x - 74) + ' ' + y + 'q72-48 148 0l-47 86-28 14-25-28Z', '#588e79', '#bfd1a2', 2.4);
      pine(ctx, x, y-12, scale, -1, random, '#3c705b');
      cloudBank(ctx, x, y + 57, .58, '#d9e6d0b0', '#edf0dcb0');
    }
  }
  for (let i = 0; i < 45; i++) {
    const x = random() * W;
    const y = 532 + random() * 93;
    path(ctx, 'M' + x + ' ' + y + 'q-3-13 8-27m-8 27q3-15-9-22', null, i % 3 ? '#55796a' : '#a2a17a', 1.4);
  }
}

function heavenlyFoe(ctx, mode, x, y, pose, time) {
  if (mode === 'heavenGate') return;
  if (mode === 'union' || mode === 'grand' || mode === 'heartSky') {
    person(ctx, x, y, 1.35, -1, mode === 'heartSky' ? 'wind' : 'rival', pose, time);
    skyLantern(ctx, x - 59, y - 69, .81, mode !== 'heartSky');
    return;
  }
  ctx.save();
  ctx.translate(x, y - 114);
  if (mode === 'upperSky') {
    path(ctx, 'M-84 3Q-32-41 2-22L81-48Q52 11 7 17Q-45 27-84 3ZM-16 10L14 44 49 30', '#447875', '#d3e4bc', 3);
    path(ctx, 'M-24-20Q-49-67-25-90L-14-60 4-79 17-36M-27-43L-56-43-39-29', '#416858', '#d7ddac', 3);
    oval(ctx, -26, -44, 4, 3, '#f2cc87');
  } else {
    for (let i = 0; i < 4; i++) strokeArc(ctx, 0, 0, 39 + 17*i, 25 + 8*i, i*.35, TAU-.4, '#d8e0b8ad', 2.6);
    path(ctx, 'M-9-51L39-4 5 48-42 4Z', '#376e65', '#c1dca5', 4);
    if (mode === 'boltSky') path(ctx, 'M8-43L-24 6 4-4-13 39 36-17 7-8Z', '#f1e2a0');
    else path(ctx, 'M-30-12Q14-32 22-11T-27 20M-14 2Q1-9 11-2', null, '#c2ead0', 4);
  }
  ctx.restore();
}

function heavenlyEffect(ctx, event, from, to, ground, progress) {
  if (event.power === 'union') {
    const phase = reducedMotion.matches ? 1 : clamp(progress / CONTACT);
    if (phase < 1) person(ctx, mix(from + 115, from, phase), ground, 1.3, 1, 'wind', 0, 0);
    for (let i = 0; i < 3; i++) {
      const x = mix(from + 58 - i*10, from, phase);
      strokeArc(ctx, x, ground - 76, 37 + i*11, 67 + i*9, .15*i, TAU - .15*i, '#c3eed1', 3);
    }
    if (event.timing === 'strike') path(ctx, 'M' + from + ' ' + (ground - 87) + 'Q594 ' + (ground-182) + ' ' + to + ' ' + (ground-92), null, '#e4e6ae', 5);
  } else {
    for (let i = 0; i < 4; i++) {
      const center = event.timing === 'strike' ? mix(from, to, .22 * i + .2) : from;
      oval(ctx, center - 28 + i*17, ground - 135 - i*12, 4, 6, '#fff0ad');
      strokeArc(ctx, center, ground - 89, 39 + i*11, 45 + i*12, .3*i, TAU-.15, '#ead699', 2.7);
    }
  }
}

function scenery(ctx, mode, evening, reflection, gateOpen) {
  if (Object.hasOwn(heavenlyScenes, mode)) { heavenlyLandscape(ctx, mode, gateOpen); return; }
  if (Object.hasOwn(frontierScenes, mode)) {
    frontierLandscape(ctx, mode);
    return;
  }
  if (['steles', 'pass', 'hollowSky', 'lantern'].includes(mode)) {
    journeyLandscape(ctx, mode);
    return;
  }
  const random = rng(mode === 'valley' ? 422 : 309);
  const valley = mode === 'valley';
  ctx.fillStyle = gradient(ctx, 0, H, [[0, '#607b73'], [.31, '#c8c29b'], [.57, '#b2b58c'], [1, '#395748']]);
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(764, 188, 15, 764, 188, 312);
  glow.addColorStop(0, evening ? '#efca88' : '#eee1ab');
  glow.addColorStop(1, 'rgba(240,223,157,0)');
  ctx.fillStyle = glow; ctx.fillRect(0, 0, W, 450);
  oval(ctx, 773, 164, 44, 44, evening ? '#d7a264' : '#ead7a0');
  oval(ctx, 773, 164, 41, 41, evening ? '#e9ba7a' : '#f0dfac');
  mountain(ctx, random, 349, '#758e83', '#b7b99a', [[-50, 188], [39, 162], [111, 176], [184, 128], [239, 187], [294, 161], [378, 239], [485, 147], [538, 134], [578, 170], [634, 224], [705, 232], [752, 212], [836, 267], [889, 209], [912, 222], [971, 162], [1041, 202], [1102, 103], [1176, 124], [1230, 148]]);
  mountain(ctx, random, 389, '#486f67', '#8f9f80', [[-70, 126], [2, 91], [55, 92], [97, 142], [131, 111], [154, 114], [187, 182], [224, 165], [282, 227], [352, 247], [438, 285], [484, 281], [540, 309], [620, 321], [755, 339], [830, 307], [899, 284], [947, 211], [978, 217], [1034, 155], [1066, 182], [1113, 120], [1166, 167], [1240, 134]]);
  mountain(ctx, random, 426, '#315950', '#6a896c', [[-80, 122], [2, 151], [44, 166], [97, 221], [137, 207], [188, 243], [247, 302], [300, 308], [404, 369], [434, 354], [490, 367], [575, 401], [651, 389], [700, 414], [814, 406], [906, 365], [934, 375], [1011, 308], [1060, 310], [1129, 248], [1170, 234], [1220, 157]]);
  if (valley) {
    mountain(ctx, random, 484, '#254d44', '#638565', [[-10, 280], [73, 247], [135, 250], [194, 318], [263, 344], [367, 411], [559, 474], [780, 473], [865, 420], [908, 427], [995, 343], [1060, 324], [1125, 266], [1220, 247]]);
    path(ctx, 'M1088 300Q1068 345 1091 360Q1108 378 1081 399L1053 422Q1077 396 1082 376Q1073 354 1076 332Z', '#b7cbb1');
    path(ctx, 'M1082 348 Q1067 392 1042 412 M1091 361Q1107 390 1076 413', null, '#e2dcad', 1.5);
  }
  for (let i = 0; i < 9; i++) {
    const x = random() * W;
    const y = 239 + random() * 203;
    const fog = ctx.createRadialGradient(x, y, 1, x, y, 86);
    fog.addColorStop(0, 'rgba(223,222,179,.33)'); fog.addColorStop(1, 'rgba(223,222,179,0)');
    ctx.save(); ctx.translate(x, y); ctx.scale(4, .56); ctx.translate(-x, -y);
    ctx.fillStyle = fog; ctx.fillRect(x - 100, y - 100, 200, 200); ctx.restore();
  }
  const reflected = reflection.getContext('2d');
  reflected.clearRect(0, 0, W, H);
  for (let offset = 0; offset < 117; offset += 2) {
    const shift = Math.sin(offset * .28) * (1 + offset * .048);
    reflected.drawImage(ctx.canvas, 0, Math.max(0, 415 - offset * 3), W, 4, shift, offset, W, 2);
  }
  path(ctx, 'M0 425Q222 413 450 417Q560 410 709 422Q948 421 1200 414V597H0Z',
    gradient(ctx, 410, 590, [[0, 'rgba(204,204,154,.49)'], [.35, '#9da886'], [1, '#426658']]));
  ctx.save();
  ctx.globalAlpha = .42;
  ctx.drawImage(reflection, 0, 416);
  ctx.restore();
  ctx.fillStyle = gradient(ctx, 418, 538, [[0, '#bdc5a124'], [.42, '#bbbe963a'], [1, '#749076a8']]);
  ctx.fillRect(0, 418, W, 120);
  path(ctx, 'M-10 442Q101 434 218 439T459 441Q565 436 625 443 M771 458q151-8 354-4 M191 472q110-6 253-2',
    null, '#d7d5a58a', 1.2);
  for (let i = 0; i < 420; i++) {
    const y = 421 + Math.pow(random(), 1.6) * 158;
    const x = random() * W;
    const length = 3 + random() * (13 + (y - 421) * .9);
    ctx.fillStyle = i % 4 ? 'rgba(229,221,167,.16)' : 'rgba(42,80,65,.20)';
    ctx.fillRect(x, y, length, .4 + random() * 1.5);
  }
  if (!valley) {
    boat(ctx, 1038, 421, .63, true);
    boat(ctx, 620, 425, .29, true);
    boat(ctx, 458, 440, .24, false);
  }
  path(ctx, 'M0 532L84 505 161 527 235 513 326 544 394 529 485 549 577 536 674 552 768 526 825 543 958 518 1045 523 1200 472V650H0Z', '#3b5848');
  path(ctx, 'M0 566L108 536 174 561 277 539 352 567 484 556 551 572 677 557 751 571 824 558 927 534 1023 542 1121 509 1200 526V650H0Z', gradient(ctx, 525, H, [[0, '#746e51'], [.46, '#4a5746'], [1, '#1b332f']]));
  path(ctx, 'M0 565L112 551 174 567 279 548 357 575 488 563 546 579 678 565 753 580 927 544 1032 553 1124 521 1200 529', null, 'rgba(223,195,116,.48)', 2.4);
  for (let i = 0; i < 340; i++) {
    const x = random() * W;
    const y = 561 + random() * 89;
    const radius = 1 + random() * 5;
    oval(ctx, x, y, radius * (1 + random() * 2), radius * .34, i % 5 ? 'rgba(163,162,105,.21)' : 'rgba(18,42,37,.47)', -.1);
  }
  for (let i = 0; i < 75; i++) {
    const x = i < 35 ? random() * 178 : i < 60 ? 990 + random() * 223 : random() * W;
    const y = 587 + random() * 69;
    const height = 12 + random() * 51;
    ctx.strokeStyle = i % 3 ? '#536b4e' : '#a2a36b'; ctx.lineWidth = .5 + random() * 1.5;
    ctx.beginPath();ctx.moveTo(x, y);ctx.quadraticCurveTo(x + 5, y - height * .6, x - 9 + random() * 29, y - height);ctx.stroke();
  }
  if (mode === 'trial') {
    path(ctx, 'M147 566 310 500H922L1075 568 977 611H245Z', '#637c6e', '#354f47', 4);
    path(ctx, 'M147 566 245 611H977L1075 568 1065 591 982 634H241L158 586Z', '#3c554b', '#253e35', 3);
    path(ctx, 'M147 566H1075M195 546H1035M250 524H984M345 501 267 604M531 501 502 610M713 501 744 610M868 501 960 604',
      null, '#83947b', 2);
    oval(ctx, 605, 552, 142, 39, 'rgba(223,204,145,.14)');
    ctx.beginPath(); ctx.ellipse(605, 551, 128, 34, 0, 0, TAU);
    ctx.strokeStyle = '#a5ab80'; ctx.lineWidth = 2; ctx.stroke();
    path(ctx, 'M548 550 606 529 664 550 606 573Z M567 550H645M606 536V566', null, '#b5b38e', 2);
    for (const x of [232, 951]) {
      ctx.save(); ctx.translate(x, 509);
      path(ctx, 'M-23 0 -16 -85 14 -96 24 0Z', '#496557', '#2a473d', 3);
      path(ctx, 'M-17 -84 -27 -92 -17 -102 17 -109 31 -98 14 -91Z', '#819481', '#38574a', 3);
      path(ctx, 'M0 -77 9 -62 1 -47 -7 -62Z M1 -47V-25', null, '#b8ad76', 2);
      ctx.restore();
    }
  }
  for (const [x, y, scale] of [[43, 621, 1.2], [174, 608, .7], [400, 605, .55], [952, 606, .62], [1145, 612, 1.35]]) {
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    path(ctx, 'M-62 8Q-35-10-17-7L-3-12 42-7 53 4 17 14-33 12Z', '#40584a', '#909472', 1);
    path(ctx, 'M-53 6-19 0-8-6 12-7 39-3M-32 10 23 7 48 3', null, '#829476', 1.1);
    for (let blade = 0; blade < 12; blade++) {
      const root = -32 + random() * 65;
      const height = 18 + random() * 48;
      const lean = -34 + random() * 72;
      ctx.strokeStyle = blade % 3 ? '#7f996b' : '#b2ae72';
      ctx.lineWidth = .9 + random() * 1.4;
      ctx.beginPath(); ctx.moveTo(root, 5); ctx.quadraticCurveTo(root + lean * .12, -height * .65, root + lean, -height); ctx.stroke();
      if (blade % 4 === 0) oval(ctx, root + lean - 1, -height - 3, 2.3, 7.8, '#b7a775', lean * .021);
    }
    ctx.restore();
  }
  pine(ctx, 68, 586, 1.52, 1, random);
  pine(ctx, 1144, 557, 1.42, -1, random, '#193731');
  pine(ctx, 1086, 510, .67, -1, random);
  if (mode === 'home') {
    path(ctx, 'M0 0H210L171 24 145 54 73 84 0 96Z M0 0H1200V29Q932 51 671 15L367 18Q168 58 0 169Z', '#223c34');
    path(ctx, 'M0 0H1200V12Q1005 35 822 17Q788 13 672 8L365 10Q242 21 150 49L0 96Z', '#3b5544');
    path(ctx, 'M89 54L127 53 118 534 91 540Z M1044 26L1074 24 1076 526 1050 521Z', '#30483b', '#798062', 2);
    path(ctx, 'M108 55L104 527 M1062 31L1064 513', null, '#9d9162', 1.4);
    path(ctx, 'M0 524Q318 516 395 558L528 590H1190V650H0Z', '#243c35');
    path(ctx, 'M0 550Q243 542 393 579L528 608H1200 M0 595Q266 580 381 611L562 643H1200', null, '#586a50', 2);
    path(ctx, 'M169 164V85 M153 164Q168 145 185 164L186 205Q170 223 152 205Z', '#a87b43', '#d6bd79', 2);
    path(ctx, 'M158 170H180 M158 199H180 M169 213V230', null, '#e0b16c', 2);
  }
}

const frontierScenes = {
  weave:'weave', tideGate:'weave', finalTide:'weave',
  seamGate:'lastFerry', lastFerry:'lastFerry', finalSky:'lastFerry',
  marsh:'marsh', marshGuard:'marsh', marshLord:'marsh',
  stars:'stars', starsGuard:'stars', starsLord:'stars',
  fen:'fen', ridge:'ridge', star:'star',
};

function paintedGate(ctx, mode, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const style = mode === 'fen' ? { roof: '#356e61', beam: '#c3b17f', glyph: 'M-15-157 0-164 15-175M-7-159-1-173M4-166 9-181' } :
    mode === 'ridge' ? { roof: '#536551', beam: '#bf9d69', glyph: 'M-17-155-6-174 1-165 8-179 18-155Z' } :
    { roof: '#335f67', beam: '#c1c3a0', glyph: 'M0-179 5-168 17-164 5-159 0-148-5-159-17-164-5-168Z' };
  path(ctx,'M-145 5H145L110-15H-110ZM-124-16H124L90-31H-90Z','#50766a','#b1bc9c',2);
  path(ctx,'M-96-29V-125H-77V-29ZM77-29V-125H96V-29ZM-32-29V-110H-20V-29ZM20-29V-110H32V-29Z',
    '#253e38',style.beam,3);
  path(ctx,'M-149-122Q-94-147-60-151Q0-159 0-195Q18-156 66-150Q113-142 149-122L107-116H-108Z',
    style.roof,style.beam,4);
  path(ctx,'M-126-126Q-64-134 0-178Q60-136 126-126M-116-116H117M-74-112H74M-50-79H50',
    null,style.beam,2);
  path(ctx,'M-24-181H24V-146H-24Z','#28463e',style.beam,2);
  path(ctx,style.glyph,null,'#efe5b1',2);
  for (const offset of [-63, 63]) {
    path(ctx,'M'+offset+'-114v28',null,style.beam,2);
    oval(ctx,offset,-81,9,14,'#d7b573');
    oval(ctx,offset,-84,4,6,'#f0d89d');
  }
  ctx.restore();
}

function frontierLandscape(ctx, mode) {
  const place = frontierScenes[mode];
  const stars = ['lastFerry','stars','star'].includes(place);
  const water = ['marsh','weave','fen'].includes(place);
  const random = rng({ weave:482, lastFerry:819, marsh:593, stars:421, fen:91, ridge:318, star:709 }[place]);
  ctx.fillStyle = gradient(ctx, 0, H, stars ?
    [[0,'#162f40'],[.4,'#507c7f'],[.72,'#8eaa90'],[1,'#264f4d']] :
    [[0,'#45695d'],[.42,'#aec09a'],[.72,'#8ea88a'],[1,'#224840']]);
  ctx.fillRect(0,0,W,H);
  const sun = stars ? [589,212] : [736,197];
  for (let size = 95; size > 35; size -= 11) oval(ctx,...sun,size,size,stars ? '#bfecd414' : '#f2e5af19');
  oval(ctx,...sun,37,37,stars ? '#cadaaf' : '#efe0a2');
  if (stars) for (let i = 0; i < 76; i++) oval(ctx,random()*W,62+random()*224,1 + random(),1,'#badcc2b0');
  for (let layer = 0; layer < 4; layer++) {
    const peaks = Array.from({ length: 21 }, (_, index) => [index * 64 - 48,
      151 + layer * 26 + random() * 84 + 110 * Math.sin(index / 20 * Math.PI) ** 2]);
    mountain(ctx,random,434 + 16*layer,['#84a08a','#5f8c7a','#3f7063','#275246'][layer], '#b1c1a5', peaks);
  }
  path(ctx,'M0 420Q302 404 591 448T1200 423V650H0Z', gradient(ctx,421,H,[[0,'#8aa593'],[1,'#274e41']]));
  for (let i = 0; i < 155; i++) {
    const x = random() * W;
    const y = 432 + random() * 125;
    ctx.fillStyle = i % 5 ? '#d5dfb63d' : '#83b8a684';
    ctx.fillRect(x,y,5 + random() * 68,1 + random());
  }
  if (place === 'marsh') {
    for (const [x,y,scale] of [[182,505,.64],[609,480,1.5],[1045,504,.82]]) {
      oval(ctx,x,y,95*scale,26*scale,'#21463f');
      oval(ctx,x,y+5,67*scale,17*scale,'#183832');
      strokeArc(ctx,x,y-11,86*scale,29*scale,.14,Math.PI-0.14,'#b1c3a2',2.7);
    }
    for (let i=0;i<86;i++) {
      const x = 18 + random()*1150;
      if (x > 439 && x < 755) continue;
      const y = 492 + random()*85;
      const h = 22 + random()*80;
      path(ctx,'M'+x+' '+y+'q-5 '+(-h*.7)+' '+(i%2 ? 13 : -16)+' '+(-h),null,
        i%3 ? '#497664' : '#c8c393',1.2);
    }
  } else if (place === 'stars' || place === 'lastFerry') {
    for (let i=0;i<10;i++) {
      const x = 273 + i*68;
      const y = 479 - Math.sin(i / 10 * Math.PI) * (place === 'stars' ? 150 : 105);
      path(ctx,'M'+x+' '+y+'l48-10 41 13-61 10-32-8Z','#517c71','#b0c2a1',2.4);
      path(ctx,'M'+(x+20)+' '+(y+8)+'v34l12 18 17-46', '#345d55', '#81a698', 1);
    }
    if (place === 'lastFerry') paintedGate(ctx,'star',630,404,.71);
    else for (let i = 0; i < 3; i++) strokeArc(ctx,589,243,111+i*36,52+i*23,.16*i,TAU-.2*i,'#c7d9ab8c',2);
  } else if (place === 'weave') {
    for (let i=0;i<12;i++) {
      const x=104+i*90;
      const y=456 + Math.sin(i*.5)*19;
      path(ctx,'M'+x+' '+y+'v-87l19-29 19 26v87Z','#335e53','#acd0aa',2);
      oval(ctx,x+19,y-63,6,7,'#ead58d');
    }
    path(ctx,'M96 424Q555 349 1133 429M140 450Q553 370 1090 450',null,'#bba973',4);
  } else {
    if (water) {
      boat(ctx,857,488,1.05,false);
      paintedGate(ctx,place,636,474,1.22);
      paintedGate(ctx,place,413,449,.52);
    } else {
      paintedGate(ctx,place,618,483,1.38);
      paintedGate(ctx,place,935,466,.52);
      path(ctx,'M537 493H701L812 553H421Z','#6c8f7a','#9caa89',2);
      for (let i=0;i<8;i++) path(ctx,'M'+(530-i*13)+' '+(497+i*7)+'h'+(175+26*i),null,'#a0b093',2);
    }
  }
  path(ctx,'M0 572Q170 534 337 553T640 553Q969 523 1200 558V650H0Z',
    gradient(ctx,529,H,[[0,'#4a745d'],[1,'#1d4037']]),'#72977d',2);
  for (let i=0;i<120;i++) oval(ctx,random()*W,566+random()*82,3+random()*16,1+random()*3,
    i%3 ? '#9db39545' : '#1c4638a0',.06);
  pine(ctx,102,565,1.11,1,random);
  pine(ctx,1134,564,1.12,-1,random);
}

function frontierEnemy(ctx, mode, x, y, pose) {
  const boss = mode.endsWith('Lord');
  ctx.save();
  ctx.translate(x - 19*pose,y);
  oval(ctx,0,0,boss ? 98 : 71,12,'#142e2ca8');
  if (mode === 'marshLord' || mode === 'tideGate') {
    path(ctx,'M-94-23Q-122-67-77-92-33-115-28-161-64-174-71-142L-89-174-55-213-19-204-3-153Q40-116 55-144L54-177 89-209 115-178 92-150Q109-83 63-51L28-4Z',
      '#29584d','#a4c6a0',4);
    path(ctx,'M-82-29Q-61-71-17-71T53-134M-89-51Q-43-48-14-98M52-178 83-194 100-184M-72-177-51-195-29-187',
      null,'#70a998',4);
    for (const [ox,oy] of [[-56,-182],[83,-179]]) oval(ctx,ox,oy,7,4,'#eed495');
  } else if (mode === 'starsLord') {
    path(ctx,'M-102-61-75-130-27-174 49-178 89-129 108-72 79-33 43-25 24-1-21-1-36-27-80-28Z','#294950','#b1c5a1',4);
    path(ctx,'M-73-123-23-135 6-171 39-131 82-115 52-63 10-49-51-65ZM-51-65-75-33M52-63 79-36',
      '#547c71','#9ab69e',3);
    for (let i=0;i<6;i++) {
      const angle = i*TAU/6;
      const ox = Math.cos(angle)*85;
      const oy = -112+Math.sin(angle)*73;
      oval(ctx,ox,oy,9,9,'#a9c8af');
      oval(ctx,ox,oy,4,4,'#f1d98c');
    }
    oval(ctx,-9,-40,8,4,'#ead792');
  } else if (mode === 'marshGuard' || mode === 'starsGuard') {
    path(ctx,'M-79-11-89-70-60-145-15-159 41-148 68-110 87-83 68-26 24-8Z','#335c56','#afbf9e',3);
    path(ctx,'M-58-69C-94-128-20-174 12-121 40-85-9-52-30-89-43-115-9-127-5-102M29-126 67-89 27-43M-32-30H39',
      null,'#9bb69d',4);
    oval(ctx,44,-84,8,5,'#f2d587');
  } else {
    const voidScene = frontierScenes[mode] === 'lastFerry';
    const shade = voidScene ? '#2c4e5b' : '#2d5b50';
    path(ctx,'M-61-16-80-60-58-106-33-128-39-165-25-202 26-206 46-170 36-130 71-105 76-58 62-10 30-22 10-6-13-19-37-5Z',
      shade,'#a5c2a3',3);
    path(ctx,'M-48-164-31-188-11-213 22-217 55-173 17-163ZM-48-104 3-89 62-106M-38-29 2-86 28-28',
      '#567e72','#a3b49a',2.2);
    oval(ctx,16,-150,13,5,'#eada9d');
    if (voidScene) for (let i=0;i<3;i++) strokeArc(ctx,0,-110,79+17*i,61+12*i,.18*i,TAU-.32,'#bed2a9aa',2.5);
    else for (let i=0;i<6;i++) path(ctx,'M'+(-100+i*13)+'-147q30-69 173-22',null,'#c9ba89b0',2);
  }
  ctx.restore();
}

function highRealmEffect(ctx, event, fromX, toX, ground, progress) {
  const y = ground - 95;
  if (event.power === 'field') {
    const tone = event.timing === 'breath' ? '#c3edb0' : '#a4ddd9';
    for (let i=0;i<3;i++) strokeArc(ctx,fromX,ground + 12,81+i*18+progress*19,17+i*4,0,TAU,tone,3);
    path(ctx,'M'+(fromX-52)+' '+(y+35)+'q52-110 104 0',null,tone,4);
  } else if (event.power === 'imprint') {
    const x = event.timing === 'strike' ? mix(fromX+69,toX-45,clamp(progress/CONTACT)) : fromX+76;
    const tone = '#e6db9d';
    path(ctx,'M'+(x-37)+' '+(y-35)+'h57v57h-57ZM'+(x-19)+' '+(y-16)+'h57v57h-57Z',null,tone,4);
    strokeArc(ctx,x,y,49,55,0,TAU,'#c0e3cc',2);
  } else {
    strokeArc(ctx,fromX,y,48,48,0,TAU,'#f2dea8',3);
    path(ctx,'M'+(fromX-24)+' '+y+'h48m-24-24v48',null,'#d4e3b6',3);
  }
}

function journeyLandscape(ctx, mode) {
  const moon = mode === 'hollowSky' || mode === 'lantern';
  const random = rng({ steles: 414, pass: 921, hollowSky: 1603, lantern: 2747 }[mode]);
  ctx.fillStyle = gradient(ctx, 0, H, moon ?
    [[0, '#172d3b'], [.46, '#4a7775'], [.72, '#7d9d89'], [1, '#1b3c3d']] :
    [[0, '#465e52'], [.36, '#b7ba8f'], [.65, '#8ea087'], [1, '#21473d']]);
  ctx.fillRect(0, 0, W, H);
  const sunX = moon ? 690 : 542;
  const sunY = moon ? 229 : 231;
  for (let ring = 8; ring >= 1; ring--) oval(ctx, sunX, sunY, 43 + ring * 8, 43 + ring * 8, moon ? '#b9e6cf09' : '#f4e3aa0d');
  oval(ctx, sunX, sunY, 40, 40, moon ? '#c5e7cb' : '#f3d78d');
  if (moon) {
    for (let i = 0; i < 58; i++) oval(ctx, random() * W, 54 + random() * 231, .6 + random(), .8, '#d6e8c696');
  }
  for (let layer = 0; layer < 4; layer++) {
    const points = [[-70, 112 + layer * 18], [32, 100 + layer * 29], [165, 151 + layer * 19],
      [214, 85 + layer * 52], [274, 157 + layer * 52], [343, 171 + layer * 46], [445, 285 + layer * 21],
      [515, 309 + layer * 17], [609, 346 + layer * 13], [779, 309 + layer * 20], [887, 205 + layer * 32],
      [937, 118 + layer * 29], [1001, 158 + layer * 13], [1074, 74 + layer * 28], [1230, 150 + layer * 38]];
    mountain(ctx, random, 417 + layer * 14, ['#7b9b89', '#527c70', '#355f58', '#214a45'][layer],
      moon ? '#99bba2' : '#98ac8a', points.map(([x, y]) => [x, y + random() * 31]));
  }
  ctx.fillStyle = gradient(ctx, 420, 588, [[0, '#93a78e88'], [.36, '#78a18c88'], [1, '#28554d']]);
  ctx.fillRect(0, 420, W, 169);
  for (let line = 0; line < 140; line++) {
    const x = random() * W;
    const y = 426 + random() * 140;
    ctx.fillStyle = Math.abs(x - sunX) < 90 ? (moon ? '#dbefd454' : '#f9df935c') : '#b7d4ab25';
    ctx.fillRect(x, y, 4 + random() * 68, 1 + random());
  }
  if (mode === 'steles') {
    for (const [x, y, size] of [[150, 560, 1.6], [471, 472, .6], [578, 490, .55], [701, 458, .42], [1048, 538, 1.2]]) {
      ctx.save(); ctx.translate(x, y); ctx.scale(size, size);
      path(ctx, 'M-26 2 -19-105 -10-116 21-111 28 2Z', '#365b53', '#acc2a7', 2);
      path(ctx, 'M-14-89H14M-12-71H8M-8-57H16M-13-46H-2M3-36H15M-10-24H13', null, '#e5c280', 3);
      ctx.restore();
    }
  } else if (mode === 'pass') {
    path(ctx, 'M0 527Q173 517 329 450Q608 308 882 452Q1009 514 1200 501L1200 521Q959 534 820 471Q607 370 389 472Q205 551 0 554Z',
      '#436a5d', '#a7b597', 4);
    path(ctx, 'M0 511Q166 511 324 438Q609 292 888 438Q1026 502 1200 486', null, '#c9c39a', 5);
    for (let i = 0; i < 19; i++) {
      const x = 116 + i * 55;
      const y = 514 - Math.sin(i / 18 * Math.PI) ** 1.6 * 141;
      path(ctx, 'M' + x + ' ' + y + 'v-25', null, '#a4aa88', 4);
    }
  } else if (mode === 'hollowSky') {
    path(ctx, 'M478 449Q605 425 745 451Q608 478 478 449Z M414 476Q629 446 841 479Q628 513 414 476Z', null, '#b8dcafaa', 2);
    path(ctx, 'M499 409 571 197 582 192 586 189 606 186 618 196 694 408 M562 251H645', null, '#6b9d88', 4);
    path(ctx, 'M522 447 591 543 612 557 673 447 M565 506H636', null, '#a8cdaf77', 2);
  } else {
    for (let i = 0; i < 17; i++) {
      const x = 65 + i * 65 + random() * 24;
      const y = 442 + random() * 65;
      oval(ctx, x, y, 22, 13, '#e9ba5d31');
      oval(ctx, x, y, 6, 4, '#f5d08c');
      path(ctx, 'M' + (x - 13) + ' ' + (y + 4) + 'q13 9 26-1Z', '#34554f');
      oval(ctx, x + 2, y + 16, 9, 2, '#eac47358');
    }
  }
  path(ctx, 'M0 571Q164 528 333 548T615 548Q827 530 962 552T1200 539V650H0Z',
    gradient(ctx, 525, H, [[0, '#486952'], [1, '#1d3834']]), '#6d9078', 2);
  for (let i = 0; i < 170; i++) {
    const x = random() * W;
    const y = 574 + random() * 72;
    oval(ctx, x, y, 3 + random() * 15, 1 + random() * 3, i % 3 ? '#94a68136' : '#1b3533ae', .06);
  }
  pine(ctx, 92, 578, 1.18, 1, random, '#223f36');
  pine(ctx, 1159, 573, 1.13, -1, random, '#234641');
}

function journeyEnemy(ctx, mode, x, y, pose) {
  ctx.save();
  ctx.translate(x - pose * 18, y);
  oval(ctx, 0, 1, 80, 12, '#142e2c92');
  if (mode === 'hollowSky') {
    path(ctx, 'M-6-107C-41-189-101-222-137-194-132-144-107-95-28-66L-4-79 25-67C111-96 133-143 139-200 112-227 43-187 6-105Z',
      '#224a4e', '#a1c6a9', 3);
    path(ctx, 'M-133-194Q-70-190-20-84M-119-159Q-66-153-33-94M134-199Q67-187 19-86M119-157Q62-150 31-93',
      null, '#71a095', 4);
    path(ctx, 'M0-175 22-132 17-62 5-6-10-19-20-69-27-132Z', '#345f58', '#c8d9a7', 3);
    oval(ctx, -5, -137, 8, 8, '#dfeaa9');
  } else if (mode === 'lantern') {
    path(ctx, 'M-8-208 36-164 28-139 75-109 52 1 11-14-64 0-51-67-96-104-33-136-45-164Z',
      '#213c45', '#91baa7', 3);
    path(ctx, 'M-49-154Q0-219 49-153L29-145H-27ZM37-128 82-164 115-159 65-112Z', '#3a5f62', '#b4c4a2', 3);
    oval(ctx, 98, -134, 18, 25, '#e0ba72');
    path(ctx, 'M92-159 89-113M103-159 108-113', null, '#fae5a5', 2);
    path(ctx, 'M-27-150 9-152 27-139M-28-110Q0-100 36-110L17-16M-28-90-48-11', null, '#89b3ae', 3);
  } else {
    path(ctx, 'M-82-93-67-161-45-174-36-212 41-227 59-197 58-117 93-102 65-69 45-62 58-8 14-3-2-46-21-4-72 0-51-70Z',
      '#304b45', '#b5bd92', 4);
    path(ctx, 'M-36-209 37-222 49-198 46-137-27-119Z', '#547065', '#a8b99d', 2);
    path(ctx, 'M-16-194 32-201M-3-173H28M-16-147 16-155M-64-135 13-112 51-131M-69-78-37-61M59-94 32-65', null, '#dac38b', 3);
    oval(ctx, -34, -113, 6, 4, '#ffdf89');
    oval(ctx, -13, -108, 5, 3, '#ffdf89');
  }
  ctx.restore();
}

function person(ctx, x, y, scale, flip, variant, pose, time, recoil = 0) {
  const gold = variant === 'rival';
  const wind = variant === 'wind';
  const moving = reducedMotion.matches ? 0 : Math.sin(time * 4 + (gold ? 2 : 0));
  const cloth = wind ? '#77969a' : gold ? '#a07250' : '#59a18c';
  const light = wind ? '#b4cfc1' : gold ? '#e1b479' : '#e2dfb2';
  const shade = wind ? '#355a59' : gold ? '#563b34' : '#28675c';
  ctx.save(); ctx.translate(x, y); ctx.scale(scale * flip, scale);
  oval(ctx, 0, -1, 46, 9, 'rgba(18,38,30,.43)');
  const reach = Math.max(0, pose);
  ctx.translate(reach * 33 - recoil * 29, moving * 1.2 + reach * 14 + Math.max(0, -pose) * 7);
  ctx.rotate(pose * .23 - recoil * .24);
  path(ctx, 'M-11 -111Q-45 -61 -54 -32L-79 -16Q-56 -20 -42 -32L-16 -56 4 -99Z', shade, '#233d36', 2.5);
  path(ctx, 'M-9 -95Q-31 -72 -47 -66L-74 -62Q-42 -51 -23 -66L8 -83Z', light, '#264942', 2);
  if (reach > .28) {
    path(ctx, 'M-16 -45Q-29 -28 -46 -15L-69 -10 -73 -3 -38 -3 -13 -19 6 -31 26 -19 42 -3 64 -4 65 3 35 8 13 -6 -3 -15Z',
      '#253d34', '#182e29', 2.7);
  } else path(ctx, 'M-25 -46Q-28 -22 -36 -6L-51 -1Q-53 4 -42 6L-20 1 -7 -31 9 -24 18 -6 38 -2Q43 0 40 5L14 5 -5 -12Z', '#253d34', '#182e29', 2.7);
  path(ctx, 'M-18 -82Q-32 -60 -31 -45L-49 -14Q-27 -12 -12 -21L-1 -39 5 -14Q24 -9 41 -19L24 -58 20 -84Z', cloth, '#2b4b40', 2.2);
  path(ctx, 'M-17 -53L-28 -24 -39 -15 M-8 -52L-15 -25 M11 -47L23 -18 M18 -60L34 -24', null, shade, 2.7);
  path(ctx, 'M-23-55Q-21-38-36-18L-47-16M-10-53Q-18-28-20-24M15-54Q28-29 38-20', null, light, 1.5);
  path(ctx, 'M-18-60Q-17-24-46-1L-19-8Q1-24-1-51Z', shade, '#243d34', 1.2);
  path(ctx, 'M-9-49Q-17-24-36-11', null, '#d6bd81', 1.1);
  path(ctx, 'M-23 -58Q-3 -52 23 -57L23 -50Q3 -45 -25 -52Z', gold ? '#474639' : '#304d43', '#e1c182', 1.6);
  path(ctx, 'M-17 -106Q-1 -113 10 -104L24 -94 19 -68Q3 -58 -18 -68L-27 -88Z', cloth, '#27443a', 2.2);
  path(ctx, 'M-11 -108Q2 -100 15 -97L2 -73 -7 -60 M-2 -111L10 -98 -11 -82', null, light, 3);
  path(ctx, 'M10 -101Q21 -102 29 -92L43 -78 38 -63Q31 -62 27 -71L12 -81 8 -94Z', cloth, '#345c4d', 2);
  path(ctx, 'M17-97q7 14 23 18l-4 12q-15-9-24-20Z', light, shade, 1.4);
  path(ctx, 'M36-80l-6 9m10-7-5 11M15-94l11 8', null, '#a48c60', 1.2);
  path(ctx, 'M-13-104 0-97-8-78-19-83Z', '#254a40', '#bca46e', 1);
  path(ctx, 'M-6-103 4-110 13-102 6-90Z', light, shade, 1.2);
  oval(ctx, 1, -53, 4, 3.5, '#d6bd81');
  path(ctx, 'M42 -78L52 -78 58 -74 55 -68 46 -67 39 -71Z', '#d8b884', '#534e40', 1.3);
  path(ctx, 'M-20 -102Q-37 -98 -39 -82L-34 -72 -23 -73 -15 -88Z', shade, '#29493f', 2);
  path(ctx, 'M-12 -117Q-17 -134 -6 -140Q11 -145 19 -134L20 -128 25 -123 19 -120 16 -113Q7 -109 1 -117L-3 -108Z', '#d6b889', '#303e33', 1.6);
  path(ctx, 'M-12 -116Q-22 -132 -12 -142Q-4 -151 8 -145Q20 -143 23 -133L13 -135 9 -125 4 -132Q0 -120 -12 -116Z', '#213832');
  path(ctx, 'M-12 -138Q-27 -156 -16 -158Q-4 -161 -2 -148L-2 -144Z', '#203730');
  path(ctx, 'M-24 -151L10 -154 M-19 -147L-7 -147', null, '#c6b174', 1.6);
  path(ctx, 'M15 -127L19 -128', null, '#44392f', 1.3);
  if (wind) {
    path(ctx, 'M-43 -137Q-31 -147 -10 -158L11 -164 39 -138 28 -132 -35 -130Z', '#b1ab75', '#3c5749', 2.2);
    path(ctx, 'M-34 -136L12 -156 M-12 -134L14 -153 M14 -134L16 -151 M51 -46L51 -122', null, '#c3bd85', 2.6);
    path(ctx, 'M51 -94Q92 -137 113 -111Q96 -79 51 -83Z', '#bdd0a8', '#395e56', 2.3);
    path(ctx, 'M52 -88 104 -110 M71 -96 80 -114 M84 -103 97 -118', null, '#668f7e', 1.6);
  } else {
    ctx.save();
    ctx.translate(48, -74);
    ctx.rotate(-Math.max(0, -pose) * .9 + reach * .36);
    ctx.translate(-48, 74);
    path(ctx, 'M43 -73L62 -68 M48 -69L70 -76', null, '#504b37', 4.5);
    path(ctx, 'M60 -70L115 -108 122 -108 116 -100 65 -67Z', '#c1ceae', '#526d5d', 1.2);
    path(ctx, 'M63 -70L115 -105', null, '#f6e6b5', 1.5);
    ctx.restore();
  }
  ctx.restore();
}

function crane(ctx, x, y, scale, time, gust, leave) {
  ctx.save(); ctx.translate(x + leave * 115, y - leave * 122); ctx.scale(scale, scale);
  const flap = Math.sin(time * (gust ? 11 : 3.5)) * (gust ? .3 : .075);
  oval(ctx, 0, 6 + leave * 70, 79, 10, 'rgba(21,46,42,.23)');
  path(ctx, 'M43 -86L31 -42 18 -9 5 3 M30 -85L13 -47 17 -23 -1 -8 M5 3L-9 4 M5 3L16 5 M-1 -8L-12 -6', null, '#796847', 3.1);
  ctx.save();ctx.translate(34, -107);ctx.rotate(flap + gust * .19);ctx.translate(-34, 107);
  path(ctx, 'M10 -112Q66 -155 106 -175Q129 -184 153 -185Q121 -163 146 -171Q126 -145 102 -128Q136 -147 127 -128Q103 -99 71 -85L31 -87Z', '#a8bdb1', '#354d47', 1.9);
  path(ctx, 'M89 -145Q125 -172 152 -185L135 -169 114 -146 140 -163 126 -145 105 -126 125 -134 99 -104 78 -99Z', '#3c5a55');
  path(ctx, 'M26 -109Q62 -124 106 -155 M37 -100Q76 -119 109 -130 M53 -92Q75 -104 106 -116', null, '#d7ded0', 1.8);
  ctx.restore();
  path(ctx, 'M-16 -104Q10 -124 48 -117Q71 -113 95 -119L71 -100 108 -106Q85 -81 38 -76Q5 -76 -9 -88Z', '#d6ddd0', '#355b55', 2);
  path(ctx, 'M77 -112L99 -122 86 -109 112 -110Q94 -96 80 -91L67 -91Z', '#45645d');
  path(ctx, 'M-13 -89Q-31 -96 -46 -122Q-66 -158 -76 -157L-95 -154 -120 -146 -102 -158 -88 -167Q-76 -173 -66 -164Q-54 -154 -42 -135Q-29 -113 -12 -113Z', '#e4ddbb', '#355a53', 2.2);
  path(ctx, 'M-110 -151L-94 -163 -82 -166 -77 -163 -89 -157Z', '#985842');
  oval(ctx, -89, -159, 2.2, 2, '#182f2d');
  ctx.save();ctx.translate(18, -102);ctx.rotate(-flap - gust * .27);ctx.translate(-18, 102);
  path(ctx, 'M27 -112Q3 -128 -3 -156Q-7 -179 -26 -204Q-33 -209 -34 -223Q-57 -193 -46 -167Q-52 -175 -57 -180Q-68 -143 -29 -111Q-12 -96 18 -84Q45 -78 55 -98Z', '#dbe1ce', '#365953', 2.4);
  path(ctx, 'M-35 -221Q-58 -193 -46 -167L-57 -180Q-63 -157 -46 -136L-37 -147Q-43 -164 -34 -186L-33 -172 -23 -192Z', '#466660');
  path(ctx, 'M-31 -190Q-42 -145 1 -114 M-19 -169Q-21 -135 23 -105 M-1 -144Q4 -120 37 -101', null, '#9fb5a8', 2);
  ctx.restore();
  ctx.restore();
}

function relicBox(ctx, x, y, scale, shake) {
  ctx.save(); ctx.translate(x + shake, y); ctx.scale(scale, scale);
  oval(ctx, 0, 2, 33, 6, 'rgba(21,38,27,.48)');
  path(ctx, 'M-27 -27L14 -33 28 -24 21 1 -23 1Z', '#786044', '#c4aa72', 1.6);
  path(ctx, 'M-31 -29L-11 -40 20 -39 32 -30 22 -23 -25 -23Z', '#a68a54', '#d5bd77', 1.4);
  path(ctx, 'M-19 -22L-17 -1 M15 -23L12 1 M-23 -14L22 -14', null, '#4e4d35', 2);
  path(ctx, 'M-7 -20H7V-5H-7Z', '#4c4d34', '#d2ba6f', 1.5);
  ctx.restore();
}

function bee(ctx, x, y, time, index) {
  const flight = Math.sin(time * 34 + index) * 3;
  ctx.save();ctx.translate(x, y);ctx.rotate(-.18);
  oval(ctx, -4, -6 + flight, 11, 4, '#e2e7c5', -.46);
  oval(ctx, 5, -7 - flight, 10, 4, '#cbdabf', .59);
  oval(ctx, 0, 0, 10, 5.7, '#efbd5e');
  path(ctx, 'M-4 -4L-3 5 M2 -5L4 4 M8 -2L12 -1 M-7 -2L-11 -4 -13 -8', null, '#48402d', 2);
  oval(ctx, -7, 0, 4, 4, '#554738');
  ctx.restore();
}

function golem(ctx, x, y, flip, pose) {
  ctx.save();ctx.translate(x, y);ctx.scale(flip, 1);
  oval(ctx, 0, 2, 42, 7, 'rgba(22,41,32,.56)');
  path(ctx, 'M-30 -31L-33 -4 -17 3 -7 -18 7 -17 16 1 34 -2 29 -36 23 -66 11 -80 -13 -73 -31 -57Z', '#7b886d', '#293d34', 2.5);
  path(ctx, 'M-53 -61L-32 -77 -19 -63 -24 -41 -47 -39 -58 -46Z M18 -67L36 -75 57 -48 52 -33 33 -39 22 -54Z', '#65755e', '#344738', 3);
  ctx.save();ctx.translate(6 * pose, 0);
  path(ctx, 'M-15 -83L-7 -103 20 -103 29 -89 21 -73 1 -71Z', '#a2a383', '#3f5344', 2);
  path(ctx, 'M1 -87L23 -88 M-15 -50L3 -61 14 -54 7 -42 -2 -43 -7 -27', null, '#d9c980', 3);
  ctx.restore();
  path(ctx, 'M-33 -68L-30 -53 -48 -47 M22 -66L35 -55 35 -42 M-18 -16L-23 -4 M13 -13L18 -3', null, '#a1a28a', 1.7);
  ctx.restore();
}

function toad(ctx, x, y, scale, crouch, bite) {
  ctx.save();ctx.translate(x, y);ctx.scale(scale * (1 + crouch * .12), scale * (1 - crouch * .18));
  oval(ctx, 0, 3, 75, 10, 'rgba(29,48,31,.54)');
  path(ctx, 'M-68 -17Q-65 -35 -46 -43Q-41 -71 -17 -69Q-4 -79 19 -65Q41 -73 57 -53L58 -32 79 -17 75 -5Q9 5 -60 -3Z', '#708160', '#31473a', 3);
  path(ctx, 'M-46 -32Q-30 -13 11 -15Q36 -14 56 -27Q45 -7 -5 -3Q-34 -3 -51 -12Z', '#a0a777');
  path(ctx, 'M-49 -24Q-17 -15 22 -19Q40 -20 56 -28 M-65 -9L-46 -11 M34 -8L67 -8', null, '#344a39', 2.6);
  if (bite) oval(ctx, -51, -26, 18 + bite * 8, bite * 13, '#382f27', .1);
  oval(ctx,-19,-53,14,11,'#adad70');oval(ctx,27,-54,12,9,'#adad70');
  oval(ctx,-22,-52,3.6,8,'#2a4135');oval(ctx,23,-53,3.6,7.1,'#2a4135');
  for (let i=0;i<8;i++) oval(ctx, -40+i*12, -38+Math.sin(i*5)*8, 3.3+i%3, 2.3, '#4f6a52');
  ctx.restore();
}

function orchid(ctx, x, y, scale) {
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  const halo = ctx.createRadialGradient(0,-22,0,0,-22,32);
  halo.addColorStop(0,'rgba(245,215,132,.46)');halo.addColorStop(1,'rgba(245,215,132,0)');
  ctx.fillStyle=halo;ctx.fillRect(-35,-56,70,60);
  path(ctx, 'M0 -3Q10 -16 0 -32 M2 -7Q-3 -20 -20 -15Q-18 -8 2 -7 M2 -14Q8 -29 22 -24Q17 -15 2 -14', '#83915c', '#a8b874',2);
  path(ctx, 'M-2 -31Q-20 -35 -17 -44Q-7 -50 -1 -36Q-8 -60 2 -59Q13 -55 6 -36Q21 -54 25 -42Q24 -32 6 -30Q19 -26 14 -22Q7 -22 2 -28Q-1 -18 -9 -23Q-13 -26 -2 -31Z', '#e5c985','#f2dd9f',1.4);
  oval(ctx,2,-33,4,4,'#ba753f');
  ctx.restore();
}

function reedGuard(ctx, x, y, pose, open) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(open ? -.17 : pose * .11);
  oval(ctx, 0, 4, 39, 8, 'rgba(21,46,42,.34)');
  path(ctx, 'M-18 -49 -26 -3 -8 2 10 -19 13 -2 33 2 20 -53Z', '#3e5045', '#253f38', 3);
  path(ctx, 'M-14 -54 -17 -87 5 -110 28 -90 31 -50 12 -18Z', '#7d906b', '#3b5447', 3);
  path(ctx, 'M-22 -91 6 -116 33 -93 22 -91Z', '#c8b87b', '#6d7056', 2);
  path(ctx, 'M-22 -78Q-55 -79 -62 -57L-44 -18 -17 -28 -8 -59Z', '#8f9a6d', '#d3c790', 3);
  path(ctx, 'M-46 -67 -30 -30 M-37 -72 -26 -38 M-56 -58 -18 -51 M-49 -42 -21 -43', null, '#d9c793', 2);
  ctx.restore();
}

function furnace(ctx, x, y, pose, charged, cracked) {
  ctx.save(); ctx.translate(x, y);
  oval(ctx, 8, 3, 79, 13, 'rgba(21,40,34,.48)');
  path(ctx, 'M-49 -62 -54 1 -20 6 -10 -32 15 -32 30 7 63 0 48 -74Z', '#475952', '#273e36', 4);
  path(ctx, 'M-48 -139 -33 -169 -13 -160 24 -161 49 -141 50 -91 36 -58 -30 -56 -52 -91Z', '#577469', '#2a463e', 4);
  path(ctx, 'M-49 -139 -45 -106 -33 -89 M50 -145 42 -109 27 -94 M-32 -163H25', null, '#a3a487', 5);
  path(ctx, 'M-28 -159 -23 -192 7 -203 32 -187 34 -159 17 -146 -9 -146Z', '#7e8e76', '#354e42', 3);
  path(ctx, 'M-31 -198 -12 -208 18 -210 42 -194 26 -194 11 -187 -15 -187Z', '#a7ac87', '#516c5a', 3);
  path(ctx, 'M-20 -172 9 -175', null, cracked ? '#ffd590' : '#dac387', 4);
  path(ctx, 'M-33 -104 -23 -132 23 -134 38 -107 24 -82 -18 -80Z', '#263b35', '#b0a379', 3);
  oval(ctx, 3, -106, charged ? 26 : 18, charged ? 24 : 16, cracked ? '#d58a5d' : '#a18d60');
  oval(ctx, 3, -108, charged ? 15 : 9, charged ? 15 : 9, '#ebc789');
  path(ctx, 'M35 -141 61 -151 78 -133 75 -106 51 -94 39 -113Z', '#829079', '#385448', 4);
  if (cracked) path(ctx, 'M-26 -147 -14 -127 -20 -113 -8 -103 -22 -84 -13 -60 M28 -131 22 -115 34 -100 25 -86',
    null, '#e4a174', 3.5);
  ctx.save(); ctx.translate(-37, -132); ctx.rotate(-charged * .65 + pose * 1.14);
  path(ctx, 'M0 -21 -24 -12 -14 26 -37 40 -27 54 8 36 13 5Z', '#71846e', '#344d42', 4);
  path(ctx, 'M-29 45 -104 -43', null, '#574849', 7);
  path(ctx, 'M-131 -37 -109 -72 -74 -51 -77 -33 -96 -11Z', '#867b65', '#3f5044', 4);
  path(ctx, 'M-127 -37 -103 -60 -79 -47 M-114 -25 -92 -48', null, charged ? '#ffd18b' : '#b2ab86', 3);
  ctx.restore(); ctx.restore();
}

const clamp = value => Math.max(0, Math.min(1, value));
const mix = (a, b, ratio) => a + (b - a) * ratio;
const actionArc = progress => Math.sin(Math.PI * clamp(progress));
const CONTACT = .38;
const impact = progress => progress < CONTACT ? 0 : Math.max(0, 1 - (progress - CONTACT) / .34);
const attackPose = progress => progress < .13 ? -.58 * actionArc(progress / .26) :
  progress < CONTACT ? mix(-.58, 1, clamp((progress - .13) / (CONTACT - .13)) ** .72) :
  (1 - clamp((progress - CONTACT) / .47)) ** 2;
const heavy = event => event.defeated || event.effect === 'quake' || event.effect === 'hammer' || event.amount >= 38;

function shieldRing(ctx, x, y, opacity) {
  ctx.save(); ctx.globalAlpha = opacity;
  ctx.beginPath(); ctx.ellipse(x, y - 65, 61, 82, 0, 0, TAU);
  ctx.fillStyle = 'rgba(211,209,154,.14)'; ctx.fill();
  ctx.strokeStyle = '#f2d893'; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
}

function strokeArc(ctx, x, y, rx, ry, from, to, color, width) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, from, to);
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.stroke();
}

function burst(ctx, x, y, progress, direction, color, strong = false) {
  const decay = impact(progress);
  if (!decay) return;
  const time = (progress - CONTACT) / .34;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(direction || 1, 1);
  ctx.globalAlpha = decay;
  for (let i = 0; i < (strong ? 13 : 8); i++) {
    const angle = -.98 + i * .26;
    const distance = (14 + i % 4 * 8) + time * (38 + i % 3 * 35);
    ctx.save();
    ctx.rotate(angle);
    path(ctx, 'M' + distance + ' -2l' + (12 + i % 3 * 7) + ' 2 -9 3Z', i % 3 ? color : '#fff5cc');
    ctx.restore();
  }
  if (strong) {
    ctx.lineWidth = 5 * decay + 1;
    ctx.strokeStyle = '#e7bd74';
    ctx.beginPath();
    ctx.ellipse(8 + time * 24, 0, 22 + time * 86, 52 + time * 41, -.17, 0, TAU);
    ctx.stroke();
    strokeArc(ctx, 15 + time * 30, 0, 26 + time * 100, 57 + time * 47, -1.2, 1.2, '#38443c', 7 * decay);
  }
  ctx.restore();
}

function castEffect(ctx, event, progress, fromX, toX, ground, unitPositions) {
  if (progress >= 1) return;
  const touch = unitPositions[event.target];
  const start = unitPositions[event.from];
  if (touch) toX = touch.x;
  if (start) fromX = start.x;
  if (event.type === 'realm' && !event.missed) {
    ctx.save();
    ctx.globalAlpha = actionArc(progress);
    if (event.power === 'echo') {
      const x = event.timing === 'guard' ? fromX + 98 : mix(fromX + 82, toX - 98, clamp(progress / CONTACT));
      person(ctx, x, ground - 9, 1.15, 1, 'wind', 0, 0);
      strokeArc(ctx, x, ground - 89, 51, 64, 0, TAU, '#c4eee1', 3);
    } else if (event.power === 'bond') {
      oval(ctx, fromX, ground - 118, 15, 15, '#ffdda1');
      strokeArc(ctx, fromX, ground - 118, 29 + progress * 35, 29 + progress * 35, 0, TAU, '#f9d888', 4);
    } else if (['union', 'mandate'].includes(event.power)) heavenlyEffect(ctx, event, fromX, toX, ground, progress);
    else if (['field','imprint','lineage'].includes(event.power)) highRealmEffect(ctx,event,fromX,toX,ground,progress);
    else if (event.power === 'pet' || event.power === 'trinket') {
      const x = event.timing === 'strike' ? toX : fromX;
      const radius = 27 + progress * 45;
      if (event.timing === 'strike') {
        path(ctx, 'M' + (fromX + 24) + ' ' + (ground - 52) + 'Q' + ((fromX + toX) / 2) + ' ' + (ground - 178) +
          ' ' + toX + ' ' + (ground - 86), null, '#e0eab4', 3.4);
      }
      strokeArc(ctx, x, ground - 62, radius, radius * .66, .28, TAU-.3, '#e9d68f', 3);
      strokeArc(ctx, x, ground - 62, radius + 12, radius * .7 + 10, .54, TAU-.54, '#9dddba', 2);
    } else shieldRing(ctx, fromX, ground, .72 * actionArc(progress));
    ctx.restore();
  }
  if (event.effect === 'skyBolt' && event.type === 'hit') {
    ctx.save();
    ctx.globalAlpha = actionArc(progress) * .85;
    const x = toX;
    const y = ground - 108;
    path(ctx, 'M' + (x + 151) + ' 148L' + (x + 61) + ' 262l39-7-59 77 24-7L' + x + ' ' + y,
      null, '#87c0b0', 14);
    path(ctx, 'M' + (x + 151) + ' 148L' + (x + 61) + ' 262l39-7-59 77 24-7L' + x + ' ' + y,
      null, '#f9e8af', 5);
    ctx.restore();
  }
  if (event.type === 'omen' && event.text.startsWith('偃息风')) {
    ctx.save();
    ctx.globalAlpha = actionArc(progress) * .8;
    for (let i = 0; i < 3; i++) strokeArc(ctx, fromX + 28, ground-88-i*22, 80 + i*12, 24+i*4, 3.28, TAU-.05, '#c6e7bb', 3);
    ctx.restore();
  }
  if (event.type === 'terrain') {
    ctx.save();
    ctx.globalAlpha = actionArc(progress) * .76;
    for (let i=0;i<4;i++) strokeArc(ctx,event.text.startsWith('苇') ? toX : fromX,ground - 33 - i*8,42+i*11,16+i*9,0,TAU,
      event.text.startsWith('苇') ? '#a9d2b0' : '#ecd897',2.5);
    ctx.restore();
  }
  if (event.type === 'sigil' || event.type === 'volts') {
    ctx.save();
    ctx.globalAlpha = .8 * actionArc(progress);
    const x = event.type === 'sigil' && event.amount ? toX : fromX;
    for (let i = 0; i < 3; i++) {
      ctx.save(); ctx.translate(x + (i - 1) * 42, ground - 141 + i * 9); ctx.rotate((i - 1) * .24);
      if (event.type === 'sigil') path(ctx, 'M-9-24H12L9 15 1 21-9 18Z M-4-11H7M-4-3H7M0-10V10', '#e3df94', '#6c492a', 2);
      else path(ctx, 'M2-20-10 4 2 1-2 20 13-7 3-3Z', '#d1e6fc', '#6d9fba', 2);
      ctx.restore();
    }
    ctx.restore();
  }
  if (event.type === 'gale') {
    ctx.save(); ctx.globalAlpha = actionArc(progress) * .82; ctx.lineWidth = 3;
    for (let i=0; i<6; i++) {
      const x = 945 - progress * 570 - i * 18;
      const y = ground - 175 + i * 21;
      ctx.strokeStyle = i % 2 ? '#d3e3c2' : '#8fb9a5';
      ctx.beginPath(); ctx.moveTo(x + 150, y - 24); ctx.quadraticCurveTo(x - 290, y - 49, x - 20, y + 31);
      ctx.quadraticCurveTo(x + 70, y + 53, x + 84, y + 19); ctx.stroke();
    }
    ctx.restore();
  }
  if (event.type === 'shield') shieldRing(ctx, fromX, ground, .65 * actionArc(progress));
  if (event.type === 'block' && impact(progress)) {
    ctx.save();
    ctx.globalAlpha = impact(progress);
    for (let i = 0; i < 2; i++) {
      const spread = (progress - CONTACT) * (90 + i * 35);
      strokeArc(ctx, fromX, ground - 65, 58 + spread + i * 12, 82 + spread + i * 10, 0, TAU,
        i ? '#bde5ce' : '#fff2c5', 4 - i);
    }
    if (event.precise) {
      burst(ctx, fromX + 38, ground - 75, progress, -1, '#fff2c5', true);
      strokeArc(ctx, fromX, ground - 65, 70, 94, -.76, .85, '#fff2c5', 6);
    }
    ctx.restore();
  }
  if (event.type === 'shatter' || event.type === 'interrupt') {
    ctx.save(); ctx.globalAlpha = impact(progress);
    const x = event.type === 'shatter' ? fromX : toX;
    for (let i = 0; i < 7; i++) {
      const angle = i * TAU / 7;
      const radius = 40 + progress * 47;
      ctx.save(); ctx.translate(x + Math.cos(angle) * radius, ground - 78 + Math.sin(angle) * radius);
      ctx.rotate(angle + progress); path(ctx, 'M-7 -3 9 -6 3 5Z', '#fae4a1'); ctx.restore();
    }
    ctx.restore();
  }
  if (event.type !== 'hit' || event.effect === 'gulp' || (event.lost ?? event.amount) <= 0 && event.effect !== 'sword') return;
  ctx.save(); ctx.globalAlpha = actionArc(progress);
  const cy = touch ? touch.y : ground - 91;
  const direction = Math.sign(toX - fromX);
  if (event.effect === 'sword' || event.effect === 'needle') {
    const outbound = clamp((progress - .12) / (CONTACT - .12));
    const returnTrip = clamp((progress - .56) / .42);
    const position = mix(fromX + direction * 59, toX, (1 - (1 - outbound) ** 2) - returnTrip);
    const y = cy - actionArc(outbound) * (event.folded ? 88 : 48) - actionArc(returnTrip) * 36;
    ctx.save(); ctx.translate(position, y); ctx.scale(direction * (progress > .57 ? -1 : 1), 1);
    if (event.effect === 'sword' && !reducedMotion.matches && progress >= .14 && progress < .62) {
      const fade = progress > CONTACT ? impact(progress) : outbound;
      ctx.globalAlpha = fade * .92;
      path(ctx, 'M-172 38Q-64 -59 32 -26Q64 -16 21 32Q37 0 8 -7Q-60 -38 -172 38Z',
        event.folded ? '#addec5' : '#e9da9a');
      path(ctx, 'M-167 42Q-65 -33 16 -16 M-149 51Q-68 -11 -17 -14', null, '#8bc4ae', 3);
      ctx.globalAlpha = actionArc(progress);
    }
    const width = event.effect === 'needle' ? .59 : 1;
    ctx.scale(width, width);
    path(ctx, 'M-90 10Q-28 -9 37 -5L52 0 35 5Q-31 4 -90 10Z', event.folded ? '#c5efdc' : '#f7e9b2');
    path(ctx, 'M-18 0H44 M-19 -8V8', null, '#fff4d4', 2);
    if (event.folded) {
      path(ctx, 'M-114 28Q-50 -14 14 -21 M-98 38Q-55 5 5 -8', null, '#a4dbc5', 3.2);
    }
    ctx.restore();
  }
  if (event.effect === 'lightning' && !touch) {
    ctx.globalAlpha = impact(progress) * .86;
    ctx.save(); ctx.translate(toX, cy);
    path(ctx, 'M47 -147 0 -65 24 -62 -31 32 52 -74 20 -77Z', '#f9d77f', '#fff2b6', 2);
    ctx.restore();
  }
  if (event.effect === 'quake' && !touch) {
    const x = mix(fromX, toX, clamp(progress * 1.7));
    for (let i = 0; i < 3; i++) {
      strokeArc(ctx, x - direction * i * 43, ground + 3, 33 + progress * 64, 12 + i * 3, 0, TAU,
        i === 0 ? '#f2d68a' : '#a3d2bd', 4 - i);
    }
    ctx.save(); ctx.translate(x, ground + 7);
    path(ctx, 'M-53 9 -33 -4 -17 2 6 -12 26 -6 65 -19', null, '#e7ba71', 3); ctx.restore();
  }
  if (event.effect === 'hammer') {
    ctx.globalAlpha = impact(progress) * .94;
    strokeArc(ctx, toX, ground - 29, 80, 75, Math.PI, TAU, '#edac76', 7);
    strokeArc(ctx, toX, ground + 5, 88, 15, 0, TAU, '#f8d997', 4);
  }
  if (event.effect === 'stone' && impact(progress)) {
    ctx.globalAlpha = impact(progress);
    const travel = (progress - CONTACT) * 200;
    strokeArc(ctx, toX, ground + 4, 42 + travel, 10 + travel * .12, 0, TAU, '#cfb37b', 4);
  }
  if (event.effect === 'split') {
    ctx.globalAlpha *= .79;
    const offset = (event.from % 3) * 16;
    ctx.beginPath(); ctx.moveTo(fromX - direction * 176, (start?.y ?? cy) - 31);
    ctx.quadraticCurveTo(toX + direction * 49, cy - 132 + offset, toX, cy - 3 + offset);
    ctx.strokeStyle = '#f6d68f'; ctx.lineWidth = 2.8; ctx.stroke();
  }
  if ((event.lost ?? event.amount) > 0 && !['wind', 'split'].includes(event.effect)) {
    ctx.globalAlpha = 1;
    if (event.effect === 'sword' && impact(progress)) {
      ctx.save();
      ctx.translate(toX, cy);
      ctx.globalAlpha = impact(progress);
      path(ctx, 'M0-13 3-3 16 0 3 3 0 13-3 3-16 0-3-3Z', '#ffedba', '#ba9059', 1);
      ctx.restore();
    }
    if (event.effect !== 'bee' || event.defeated) burst(ctx, toX, cy, progress, direction,
      event.effect === 'lightning' ? '#fff0a6' : '#f2cf82', heavy(event));
    else if (impact(progress)) {
      ctx.globalAlpha = impact(progress);
      oval(ctx, toX + (event.from % 3 - 1) * 15, cy + event.from % 4 * 6, 6, 3, '#f8d47c', -.4);
    }
  }
  ctx.restore();
}

function seedling(ctx, x, y, living, bend) {
  ctx.save();
  ctx.translate(x, y);
  oval(ctx, 0, 1, 33, 7, '#555340');
  path(ctx, 'M-24 1Q0 7 25 1', null, '#9f916b', 2);
  ctx.rotate(bend);
  if (living) {
    path(ctx, 'M0 0Q3 -18 0 -43 M0 -20Q-20 -19 -24 -39Q-6 -38 0 -24Q5 -45 28 -48Q21 -29 2 -24 M0 -10Q12 -22 18 -12L0 -7',
      '#9dbc79', '#d0d896', 2.8);
    path(ctx, 'M0 -19Q-9 -30 -19 -35 M2 -23Q13 -37 23 -43', null, '#577249', 1.5);
  } else path(ctx, 'M-11 -4L-3 -9L3 -5L12 -8 M-17 1L17 1', null, '#998366', 2.2);
  ctx.restore();
}

function toadAttack(ctx, progress, from, target, type) {
  const landed = progress >= CONTACT;
  const fade = landed ? impact(progress) : .85;
  if (!fade) return;
  const direction = Math.sign(target.x - from.x);
  const color = type === 'crop' ? '#f2c48f' : '#e2e3ac';
  ctx.save();
  ctx.globalAlpha = fade;
  const markerY = target.y + (type === 'crop' ? 32 : 13);
  strokeArc(ctx, target.x, markerY, landed ? 21 + (1 - fade) * 21 : 22, 6, 0, TAU, color, landed ? 3 : 2);
  if (!landed) {
    const x = target.x - direction * 32;
    path(ctx, 'M' + x + ' ' + (target.y - 26) + 'l' + (direction * 11) + ' 9 -12 1', null, color, 3);
  } else {
    const arc = Math.min(1, (progress - CONTACT) * 4);
    path(ctx, 'M' + from.x + ' ' + from.y + 'Q' + mix(from.x, target.x, .55) + ' ' + (target.y - 43) +
      ' ' + target.x + ' ' + target.y, null, color, 7 * fade);
    burst(ctx, target.x, target.y, progress, direction, color, true);
    if (type === 'crop') {
      for (let index = 0; index < 5; index++) {
        const x = target.x + (index - 2) * (8 + arc * 21);
        const y = target.y + 15 - arc * (27 + index % 2 * 12);
        oval(ctx, x, y, 6, 2.5, index % 2 ? '#a9bd79' : '#c4a274', index + arc * 2);
      }
    }
  }
  ctx.restore();
}

const curioSilhouettes = {
  swordKnot: { tone:'#85ccab', dark:'#2e6e65', lines:'M85 18Q151 6 136 52L104 72 94 63 120 43Q134 29 105 31Z', trim:'M103 59C145 92 78 75 106 105Q133 116 158 94M103 73 78 104 59 95M105 43 124 54', light:'M108 70l14 31 12-6-7-23M86 91l-14 17-12-8 15-14Z' },
  swordShard: { tone:'#d6dd9d', dark:'#4a7462', lines:'M34 75Q50 43 79 39L99 17 121 25 131 43Q169 42 195 67L156 84 134 78 120 106 94 102 79 78Z', trim:'M111 22 102 41 124 61 107 78 118 103M73 58l-20 10 22 4 14-12m59-7 25 11-21 10-13-10', light:'M87 38 100 24 109 45 104 52ZM133 57l16-9 20 11-17 6Z' },
  swarmBell: { tone:'#f2cd7c', dark:'#896942', lines:'M69 75Q79 65 78 45Q80 23 108 20Q136 23 138 45Q137 65 148 75L152 87H64Z', trim:'M108 17v-7m-14 10q-2-12 14-12t14 12M76 73h64M92 86q0 17 16 17t16-17m-33-36 7-10 14 10 13-10 7 10', light:'M107 27q17 5 19 18-10-9-25-8ZM102 91q6 5 12 0l-6 12Z' },
  honeyPot: { tone:'#dfbb78', dark:'#80593e', lines:'M76 33h70l-7 15q20 12 24 31-4 22-21 27H79q-20-15-18-28 2-17 21-30Z', trim:'M73 33q-2-14 37-14t39 14M81 51q28 10 58 0m-72 26q44 14 91 0M86 85q-6 9 3 16m15-14q-4 13 4 18', light:'M136 70q10 8 8 20 8-7 8-14ZM104 20l-5-12h22l-4 12Z' },
  stonePlate: { tone:'#c6d8a7', dark:'#566b59', lines:'M44 69 60 40 115 22 165 39 183 76 167 100 65 102Z', trim:'M44 69l50 13 85-5M62 41l20 21 55-20 25 18m-83 25 8 13m63-17-5 17', light:'M67 58q22-17 69-18-32 13-42 35ZM97 86l46-5-11 10Z' },
  stoneClock: { tone:'#a7c4a6', dark:'#3d6668', lines:'M67 21h86l-3 13-9 3q0 16-15 28 15 14 15 32h12v13H67V97h12q0-18 15-32-15-12-15-28l-9-3Z', trim:'M70 32h80m-64 5q0 20 24 29m25-29q0 20-25 29m0 0v21m-31 13h63', light:'M87 51h45l-22 14ZM87 96q24-22 46 0Z' },
  inkTwin: { tone:'#acc9be', dark:'#30505a', lines:'M61 19 158 23 176 93 70 103 47 64Z', trim:'M57 38 156 36m-88 52 92-6M68 58q33-25 63-3l-21 10q-27 15-42-7Zm73 9q-30 23-60 4l18-11q24-14 42 7m-72-8-12 7 12 7m73-6 16-10-3 13Z', light:'M48 66 70 82 75 100 63 94ZM124 45q12 0 19 4-12 2-15 7Z' },
  paperCurtain: { tone:'#ecd6a0', dark:'#917250', lines:'M48 31h124l-14 50-10 25-19-18-18 21-16-26-25 18Z', trim:'M37 29h145M54 37h109M67 48l15 36m26-35v44m40-43-10 33M84 49h11v17H84Zm45 3h11v15h-11Z', light:'M97 54h22v21H97ZM65 43h10l13 24-12-6Z' },
  thunderNeedle: { tone:'#9eedd9', dark:'#3d6f77', lines:'M43 94 132 28 167 15 159 38 143 46 125 79 105 82l-5 15-19 2 43-49-32 14-35 36Z', trim:'M55 91 126 39m-15 14 32-6m-5-23 17 15m-45 26 7 9m-39 5 29 2', light:'M144 28l18-10-10 19-17 7Z' },
  thunderGourd: { tone:'#b3df8e', dark:'#517249', lines:'M94 20h35l-3 11-9 8q24 8 20 26 26 14 19 36-9 15-46 15t-45-15q-7-20 18-36-2-19 22-26Z', trim:'M98 22h27m-40 48q20 9 52 0m-25 5 18 12-15 3-8 17-4-16-16-2Z', light:'M100 43q42 4 27 25-2-13-30-17ZM70 88q-2 10 8 16l14 3Z' },
  porcelain: { tone:'#bcdccb', dark:'#477879', lines:'M54 64h116q-7 27-44 33l6 12H91l5-12Q62 90 54 64Z', trim:'M55 63q3-15 57-15t57 15q-10 16-56 16T55 63Zm43 33q16 3 28 0m-43-42q12-15 26-22 16 12 29 22', light:'M81 59q36-13 62 2-44 1-62 10ZM110 22q16 13 3 24-13-10-3-24Z' },
  pawPact: { tone:'#b0d9a2', dark:'#4c715e', lines:'M111 15Q152 24 167 65Q161 96 111 113Q65 97 54 66Q67 29 111 15Z', trim:'M111 24Q142 32 154 66Q142 91 111 102Q81 91 68 66Q78 39 111 24ZM101 17q-5-12 10-12t10 12', light:'M87 69Q110 51 135 70Q137 89 110 85Q86 90 87 69ZM86 49q13-11 15 7-7 11-15-7m19-9q13-12 15 7-8 13-15-7m20 7q15-8 12 10-10 11-12-10' },
  fox: { tone:'#fff0d0', dark:'#708e85', lines:'M74 87 48 60 33 24 66 41 89 32 111 4 121 44 137 70Q195 49 190 83Q187 111 139 107L86 104Z', trim:'M48 26 62 49 81 42m28-27-9 31 16 7M64 64l16 5 12-7m18-4 14 6M84 80l12 6-10 8m48-20q29-12 44 5-14 22-40 19', light:'M48 53Q71 65 86 63L78 88 52 76Z' },
  turtle: { tone:'#b8ce88', dark:'#4b7259', lines:'M42 78Q46 39 86 35q53-12 85 33l21-16 14 7-4 25-17 9-30-4-8 18-14-3-8-13-46 2-9 16-12-2-7-19Z', trim:'M45 78q46 19 116-3M76 45l-12 22 36 14 30-20-22-24M74 47l33 6 45-1m-51 28 5 13m81-32 8 3', light:'M76 52l-8 13 27 9-1-14ZM142 69l18 1 14 11-20-2Z' },
  hawk: { tone:'#b8e4cf', dark:'#416a71', lines:'M15 51 59 29 94 45l16-27 18 8 19 4-6 9-14 4 12 14 53-22 21 4-35 29-27 17-22-8-19 30-14-5 8-30-32 0-32-14Z', trim:'M27 53 96 63l24-24m37 41-36-16 66-20M101 70l16 12-14 14m11-70 8 4', light:'M83 61l17-11 30-4-19 21ZM36 45l25-13 42 18-15 6Z' },
  deer: { tone:'#dbcb91', dark:'#6d8160', lines:'M42 91Q60 62 111 62l27-18 2-20 17 15 15-17 4 26 23 10-16 19-35 3-6 26h-12l-5-23-41 9-12 17H60l5-15-18 10Z', trim:'M142 39l-19-17-4-16m4 16-16 2m68 8 16-12 6-16m-6 16 14 2M168 55l12 6m-97 14 20-3m-9 10 17-4', light:'M108 78l18-6 15-19 14 9-23 18Z' },
};

let treasureArtSerial = 0;
export function treasureArt(id) {
  const figure = curioSilhouettes[id];
  if (!figure) return '';
  const gradientId = 'curio-' + ++treasureArtSerial;
  return '<svg class="curio-art" viewBox="0 0 220 128" aria-hidden="true"><defs><linearGradient id="' + gradientId +
    '" x2=".7" y2="1"><stop stop-color="' + figure.tone + '"/><stop offset="1" stop-color="' + figure.dark +
    '"/></linearGradient></defs><path d="M15 102Q56 56 106 96T216 81M-6 88Q62 36 104 88T238 68" fill="none" stroke="' +
    figure.tone + '" opacity=".22" stroke-width="1.3"/><ellipse cx="111" cy="112" rx="68" ry="10" fill="#081812" opacity=".45"/>' +
    '<path d="' + figure.lines + '" fill="url(#' + gradientId + ')" stroke="' + figure.tone + '" stroke-width="2.2" stroke-linejoin="round"/>' +
    '<path d="' + figure.light + '" fill="' + figure.tone + '" opacity=".77"/><path d="' + figure.trim + '" fill="none" stroke="#f5eccc" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round" opacity=".8"/>' +
    '<path d="M188 24l3 7 7 3-7 3-3 7-3-7-7-3 7-3ZM30 78l2 4 4 2-4 2-2 4-2-4-4-2 4-2Z" fill="' + figure.tone + '" opacity=".7"/></svg>';
}

export function cacheArt(tier, animated) {
  const tone = { welcome:'#b89964', reed:'#7daf8f', sky:'#add2bb' }[tier];
  return '<svg class="cache-art' + (animated ? ' cache-animation' : '') + '" viewBox="0 0 290 160" aria-hidden="true">' +
    '<ellipse cx="147" cy="140" rx="104" ry="12" fill="#10231b"/><g class="cache-light" fill="#f6df99"><path d="M95 100 131 3 151 91 185 5 183 101Z" opacity=".3"/>' +
    '<path d="M129 105 149 3 157 97 236 30 187 110Z" opacity=".54"/><path d="M66 47l5 13 13 5-13 5-5 13-5-13-13-5 13-5Zm158 28 3 8 9 3-9 3-3 8-3-8-9-3 9-3ZM112 17l3 9 10 3-10 3-3 9-3-9-10-3 10-3Z"/></g>' +
    '<path d="M59 74 110 52 240 63 241 115 188 140 58 125Z" fill="#33554a" stroke="' + tone + '" stroke-width="3"/>' +
    '<path d="M189 90 240 64 241 115 188 140Z" fill="#203d36"/><path d="M59 78 189 90v49L58 125Z" fill="#4c7060"/>' +
    '<path d="M63 94l121 12m-120 8 121 14m13-28 34-18m-34 41 34-17" fill="none" stroke="' + tone + '" stroke-width="2" opacity=".58"/>' +
    '<g class="cache-lid"><path d="M52 67 55 46 109 25 244 40 244 63 189 90 52 78Z" fill="#35594d" stroke="' + tone + '" stroke-width="3"/>' +
    '<path d="M55 46 109 25 244 40 189 67Z" fill="' + tone + '" opacity=".65"/><path d="M189 67l55-27v23l-55 27Z" fill="#3b6558"/>' +
    '<path d="M72 49l44-17 105 11-39 18ZM124 43l16-7 17 9-16 9Z" fill="none" stroke="#e6d2a1" stroke-width="2"/>' +
    '<path d="M48 65 191 77l54-25v9l-54 27L48 75Z" fill="' + tone + '"/></g>' +
    '<g class="cache-clasp"><path d="M106 75l30 3v30l-15 11-15-12Z" fill="#bd9759" stroke="#f7de9e" stroke-width="2.6"/>' +
    '<path d="M117 87h9l3 8-5 4v7h-5v-7l-4-4Z" fill="#473e33"/></g><path class="cache-rune" d="M151 113l9-10 10 13-11 9Zm-68-8 8-9 9 10-9 8Z" fill="none" stroke="#edda9c" stroke-width="2.6"/></svg>';
}

function battlePet(ctx, id, x, y, scale, pose) {
  const figure = curioSilhouettes[id];
  if (!figure) return;
  ctx.save();
  ctx.translate(x - 110 * scale, y - 105 * scale);
  ctx.scale(scale, scale);
  oval(ctx, 112, 106, 73, 9, '#132f2bb0');
  if (pose) strokeArc(ctx, 110, 62, 104, 51, .48, TAU-.4, '#f5df9e', 3);
  path(ctx, figure.lines, figure.dark, figure.tone, 2.5);
  path(ctx, figure.light, figure.tone);
  path(ctx, figure.trim, null, '#eaeccc', 2.4);
  ctx.restore();
}

export function createScenery(canvas, getFrame) {
  const context = canvas.getContext('2d');
  const backdrop = document.createElement('canvas');
  backdrop.width = canvas.width = W;
  backdrop.height = canvas.height = H;
  const painted = backdrop.getContext('2d');
  const reflection = document.createElement('canvas');
  reflection.width = W;
  reflection.height = 117;
  let key = '';
  let last = 0;
  let fps = 60;
  function frame(now) {
    const state = getFrame(now);
    const battle = state.battle;
    const mode = state.place;
    const evening = state.year >= 56;
    const time = reducedMotion.matches ? 0 : (state.paused ? state.time : now) / 1000;
    if (now - last > 0 && now - last < 150) fps = fps * .96 + 1000 / (now-last) * .04;
    last = now;
    const gateOpen = mode === 'heavenGate' && (Boolean(state.promotion) ||
      battle?.id === 'openGate' && battle.turn > 0 && [3, 6, 8].includes((battle.turn - 1) % 8 + 1));
    const next = mode + evening + gateOpen;
    if (next !== key) {
      scenery(painted, mode, evening, reflection, gateOpen);
      key = next;
    }
    const ctx = context;
    ctx.drawImage(backdrop, 0, 0);
    const front = state.opening ? 546 : 523;
    const left = state.opening ? 839 : 322;
    const right = 853;
    const events = state.events ?? [];
    const progress = reducedMotion.matches && events.length
      ? (state.progress >= CONTACT && state.progress < .72 ? .48 : state.progress < CONTACT ? 0 : 1)
      : state.progress ?? 1;
    const gust = events.some(event=>event.type==='gale') ? 1-progress : 0;
    const cropHit = events.find(event => event.type === 'crop');
    const gulpHit = events.find(event => event.type === 'hit' && event.effect === 'gulp');
    const crop = state.encounter === 'toad' ? battle?.crop ?? 2 : null;
    const cropPoints = [{ x: 548, y: front + 28 }, { x: 637, y: front + 37 }];
    const leave = battle?.reason === 'fled' ? .4 + progress * .6 : 0;
    const roar = events.some(event=>event.type==='return') ? actionArc(progress) * 3 : 0;
    const poses = { you: 0, foe: 0 };
    const struck = { you: 0, foe: 0 };
    for (const event of events) {
      if (['sword', 'needle', 'hammer'].includes(event.effect) && !reducedMotion.matches) poses[event.side] = attackPose(progress);
      if (event.target === 'body' && event.type === 'hit' && (event.lost ?? event.amount) > 0) {
        const side = event.side === 'you' ? 'foe' : 'you';
        if (!reducedMotion.matches) struck[side] = Math.max(struck[side], (heavy(event) ? 1 : .63) * impact(progress));
      }
    }
    const guard = battle?.foe.units.find(unit => unit.kind === 'guard');
    const charged = battle && battle.foe.intent?.due === battle.turn + 1 && !battle.foe.intent.broken;
    const recently = (type, id) => id != null && events.some(event => event.type === type && (event.unit === id || event.target === id));
    const showGuard = (state.encounter === 'reedscreen' || state.rivalGuard || state.journeyGuard) && (!battle || guard?.hp || recently('hit', guard?.id));
    const guardMoves = recently('intercept', guard?.id) || events.some(event => event.effect === 'guard');
    const guardRecoil = reducedMotion.matches || !recently('hit', guard?.id) ? 0 : 24 * impact(progress);
    const guardPose = guardMoves && !reducedMotion.matches ? actionArc(progress) : 0;
    const guardX = right - 139 - guardPose * 35 + guardRecoil;
    const random = rng(35);
    for (let i=0;i<31;i++) {
      const x=(random()*W+time*(5+i%3)*1.8)%W;
      const y=178+random()*435+Math.sin(time+i)*6;
      oval(ctx,x,y,.75+random()*1.2,.7+random(),'rgba(236,221,155,.42)');
    }
    if (mode==='valley' && crop === null) orchid(ctx, 626, front+14, 1.1);
    if (crop !== null) {
      cropPoints.forEach(({ x, y }, index) => {
        const struck = cropHit && index === crop;
        seedling(ctx, x, y, index < crop || (struck && progress < CONTACT),
          !reducedMotion.matches && struck && progress >= CONTACT ? -.3 * impact(progress) : 0);
      });
    }
    if (mode==='home') {
      relicBox(ctx, 513, front+34, 1.28, 0);
      path(ctx,'M602 525L750 523 775 557 617 561Z','#4c6250','#96926a',2);
      path(ctx,'M616 536L735 533 753 550 626 553Z',null,'#b9a371',1);
      path(ctx,'M668 523Q663 514 672 505L689 505Q701 515 693 523Z','#a89462','#d1b979',2);
    }
    const shake = reducedMotion.matches ? 0 : events.some(event => event.type === 'hit' && heavy(event))
      ? Math.sin((progress - CONTACT) * 132) * impact(progress) * 4 : 0;
    ctx.save();
    ctx.translate(shake, 0);
    ctx.globalAlpha = battle?.you.hp === 0 && progress >= CONTACT ? 1 - .65 * clamp((progress - CONTACT) * 3) : 1;
    const ascending = state.promotion === 'carryLamp' || state.promotion === 'openGate';
    const rise = ascending ? 72 * (reducedMotion.matches ? 1 : state.ceremony) : 0;
    if (ascending) {
      for (let i = 0; i < 3; i++) strokeArc(ctx, left+22, front+13-i*21, 62+i*13, 14+i*6, 0, TAU,'#e5edc7ca',3);
    }
    person(ctx,left,front+27-rise,state.opening?1.52:1.37,1,'you',poses.you,time,struck.you);
    ctx.globalAlpha = 1;
    if (state.promotion) {
      const gold = state.promotion === 'steles';
      const center = { x:left + 102, y:front - 120 };
      for (let i = 0; i < 4; i++) {
        strokeArc(ctx, center.x, center.y, 29 + i * 23, 29 + i * 23, .27 * i, TAU - .27 * i, gold ? '#f5d591bd' : '#b0e8d1bd', 3 - i * .4);
      }
      if (gold) oval(ctx, center.x, center.y, 25, 25, '#f7db8e');
      else if (state.promotion === 'weave' || state.promotion === 'seamGate') {
        highRealmEffect(ctx,{power:state.promotion === 'weave' ? 'field' : 'imprint',timing:'ward'},left,right,front,.45);
        if (state.promotion === 'seamGate') strokeArc(ctx,center.x + 32,center.y,122,64,.2,TAU-.2,'#e9d9a3',3);
      } else if (state.promotion === 'joinSelf' || state.promotion === 'grandVow') {
        heavenlyEffect(ctx, { power:state.promotion === 'joinSelf' ? 'union' : 'mandate', timing:'ward' }, left, right, front+27,
          reducedMotion.matches ? 1 : state.ceremony);
      } else if (ascending) {
        skyLantern(ctx, left + 68, front - 22 - rise, 1.14, state.promotion === 'carryLamp');
        path(ctx,'M383 455Q505 426 610 325',null,'#f4dc9e',3);
      } else {
        ctx.globalAlpha = .72;
        person(ctx, center.x + 94, front + 11, 1.1, -1, 'wind', 0, time);
        ctx.globalAlpha = 1;
      }
    }
    if (state.opening) {
      relicBox(ctx, 939, front+28, 1.17, Math.sin(time*3)*.6);
      for (let i=0;i<3;i++) bee(ctx, 915+i*27+Math.sin(time*1.9+i)*8, front-69+Math.cos(time*2+i)*16, time,i);
      crane(ctx, 1045, 304, .67, time, 0, 0);
    } else if (state.encounter) {
      ctx.globalAlpha = battle?.foe.hp === 0 && progress >= CONTACT ? 1 - .62 * clamp((progress - CONTACT) * 3) : 1;
      if (state.encounter === 'crane') crane(ctx, right + struck.foe * 21,front+10+struck.foe*8,1.36,time,gust,leave);
      else if (state.encounter === 'reedscreen') person(ctx,right,front+24,1.2,-1,'wind',poses.foe,time,struck.foe);
      else if (state.encounter === 'furnace') furnace(ctx,right + struck.foe * 12,front+27,poses.foe,charged ? 1 : 0,battle?.foe.enraged);
      else if (state.encounter === 'kiln') golem(ctx,right,front+20,-1,poses.foe);
      else if (Object.hasOwn(frontierScenes,state.journeyEnemy)) frontierEnemy(ctx,state.journeyEnemy,right + struck.foe*17,front+24,poses.foe);
      else if (Object.hasOwn(heavenlyScenes,mode)) heavenlyFoe(ctx,mode,right,front+24,poses.foe,time);
      else if (state.journeyEnemy) journeyEnemy(ctx, state.journeyEnemy, right + struck.foe * 17, front + 24, poses.foe);
      else if (state.encounter !== 'toad') person(ctx,right,front+24,1.31,-1,'rival',poses.foe,time,struck.foe);
      ctx.globalAlpha = 1;
    } else if (!['home','fen','ridge','star','marsh','stars'].includes(mode)) {
      person(ctx, 902, front+22, .88, -1, 'rival', 0, time);
    }
    const unitPositions = {};
    if (showGuard) {
      ctx.globalAlpha = guard?.hp === 0 ? 1 - clamp((progress - CONTACT) * 2) : 1;
      reedGuard(ctx, guardX, front + 28, guardPose,
        Boolean(guard && (guard.openUntil >= battle.turn || guard.stunUntil === battle.turn)));
      ctx.globalAlpha = 1;
      if (guard) unitPositions[guard.id] = { x: guardX, y: front - 37 };
    }
    if (battle) {
      const pet = battle.treasure?.pet;
      if (pet) {
        const use = events.find(event => event.power === 'pet');
        const dart = use && !reducedMotion.matches ? actionArc(progress) : 0;
        const x = left - 66 + dart * (use?.timing === 'strike' ? 273 : 83);
        const lift = pet === 'hawk' ? 130 + (reducedMotion.matches ? 0 : 7 * Math.sin(time * 2.1)) : 0;
        battlePet(ctx, pet, x, front + 24 - lift - dart * 48, .43, Boolean(use) && progress < 1);
      }
      if (battle.objective?.lamp != null) skyLantern(ctx, 569, front + 7, 1.25, battle.objective.lamp > 0);
      if (battle.you.shield) shieldRing(ctx, left, front + 23, .42);
      if (battle.foe.shield) shieldRing(ctx, right, front + 23, .43);
      if (battle.you.units.some(unit=>unit.kind==='bee')) relicBox(ctx,left-115,front+11,1,roar);
      for (const side of ['you','foe']) {
        const units=battle[side].units;
        const home=side==='you'?left:right;
        const target=side==='you'?right:left;
        const direction=Math.sign(target-home);
        units.forEach((unit,index)=>{
          const recentlyHit=events.some(event=>event.target===unit.id);
          if (unit.hp<=0 && (!recentlyHit || progress>=1)) return;
          if (unit.returnAt>battle.turn && !events.some(event=>event.type==='recall'&&event.side===side&&progress<.3)) return;
          if (unit.kind === 'guard') return;
          if (unit.kind==='stone') {
            const advance = !reducedMotion.matches && recently('intercept', unit.id) ? actionArc(progress) * 53 : 0;
            const x=home+(105 + advance - (recentlyHit && !reducedMotion.matches ? 26 * impact(progress) : 0))*direction;
            const y=front+25;
            unitPositions[unit.id]={x,y:y-52};
            golem(ctx,x,y,direction,reducedMotion.matches ? 0 : actionArc(progress));
            if (advance) strokeArc(ctx, x + direction * 24, y - 48, 27, 51, -Math.PI / 2, Math.PI / 2, '#d2d0a3', 3);
            return;
          }
          const hit=events.find(event=>event.from===unit.id && event.effect === 'split') ??
            events.find(event=>event.from===unit.id && event.type === 'hit');
          const hitX = unitPositions[hit?.target]?.x ?? target;
          const orbit = .29 + index * .077;
          const approach = reducedMotion.matches ? 0 : progress < CONTACT ? clamp(progress / CONTACT) : impact(progress);
          const caught = gulpHit?.target === unit.id;
          const plunge = hit && !caught && progress < 1 ? approach * (1 - orbit) : 0;
          const perch = events.some(event=>event.type==='recall'&&event.side===side) ? clamp(progress*3) :
            recently('return', unit.id) ? clamp(1-progress*4) : 0;
          const x = home + (hitX - home) * (orbit + plunge) + Math.sin(time*6+index*2)*15 - perch*300*direction -
            (!reducedMotion.matches && caught ? 21 * impact(progress) : 0);
          const y = front - 128 + index*31 + Math.cos(time*7+index*2)*10 + perch*108 -
            (hit?.effect === 'split' ? approach * 58 : 0);
          unitPositions[unit.id]={x,y};
          ctx.globalAlpha = unit.hp > 0 || progress < CONTACT ? 1 : 1 - (progress - CONTACT) / (1 - CONTACT);
          bee(ctx,x,y,time,index);
          ctx.globalAlpha=1;
        });
      }
    }
    let toadX = right;
    if (crop !== null) {
      const plant = cropHit && cropPoints[crop];
      const target = plant ? { x: plant.x, y: plant.y - 32 } : unitPositions[gulpHit?.target];
      const moving = target && !reducedMotion.matches;
      const crouch = moving && progress < CONTACT ? actionArc(progress / CONTACT) : 0;
      const leap = moving ? progress < CONTACT ? clamp((progress - .15) / (CONTACT - .15)) : impact(progress) : 0;
      toadX = right + struck.foe * 18 + (target ? (target.x + 115 - right) * leap : 0) + crouch * 14;
      const y = front + 24 - leap * 23 - struck.foe * 8;
      ctx.globalAlpha = battle?.foe.hp === 0 && progress >= CONTACT ? 1 - .65 * clamp((progress - CONTACT) * 3) : 1;
      toad(ctx, toadX, y, 1.45, crouch, leap);
      ctx.globalAlpha = 1;
      if (target) toadAttack(ctx, progress, { x: toadX - 73, y: y - 33 }, target, plant ? 'crop' : 'unit');
    }
    if (battle) {
      const totals={you:0,foe:0};
      for (const event of events) {
        const quakeOrigin = event.effect === 'quake' && battle[event.side].units.find(unit => unit.kind === 'stone');
        castEffect(ctx, event, progress, unitPositions[quakeOrigin?.id]?.x ?? (event.side === 'you' ? left : toadX),
          event.side === 'you' ? toadX : left, front + 23, unitPositions);
        if (event.target==='body' && event.type==='hit') totals[event.side]+=event.lost ?? event.amount;
      }
      for (const side of ['you','foe']) {
        if (!totals[side] || progress < .44 || progress >= 1 || reducedMotion.matches) continue;
        ctx.globalAlpha = Math.min(1, (1 - progress) * 2.9);
        ctx.fillStyle = '#ffe1a0'; ctx.font = 'bold 30px Georgia'; ctx.textAlign = 'center';
        ctx.fillText('−' + totals[side], side === 'you' ? toadX : left, front - 186 - progress * 24);
        ctx.globalAlpha=1;
      }
    }
    ctx.restore();
    const shade=ctx.createLinearGradient(0,0,W,0);
    shade.addColorStop(0,state.opening?'rgba(12,34,30,.56)':'rgba(15,36,31,.14)');
    shade.addColorStop(.54,'rgba(16,36,30,0)');
    shade.addColorStop(1,'rgba(16,36,30,.11)');
    ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return { getFps: () => Math.round(fps) };
}
