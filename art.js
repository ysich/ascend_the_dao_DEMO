import { CONTACT, clamp, contactPhase, otherSide } from './playback.js';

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
  snailLamp: '<path d="M168 107q36-8 74-4t86 5" fill="none" stroke="#f2d79b" stroke-width="3"/><path d="M222 95q-8-34 16-49 21-13 42 6 15 12 9 40l25 10q5 6-7 9h-85q-22-5-9-14Z" fill="#6d7554" stroke="#e1bd79" stroke-width="3"/><path d="M235 83q-12-13 3-27 14-13 29 1 11 12-1 23-13 8-17-2-4-8 5-11" fill="none" stroke="#e7bd72" stroke-width="3"/><path d="m286 92 14-14 12-1m-12 15 15-5 11 5" fill="none" stroke="#4d6852" stroke-width="3"/><circle cx="255" cy="69" r="4" fill="#fff0b6"/>',
  iceLedger: '<path d="M134 113 212 80 315 86l49 35H138Z" fill="#6f9d96"/><path d="m206 50 78-12 35 53-88 19Z" fill="#b6d0bc" stroke="#f0efcc" stroke-width="2"/><path d="m226 64 63-9m-54 23 59-9m-48 20 53-10M280 75l18-4 8 12-20 7-6-7" fill="none" stroke="#74857b" stroke-width="3"/><path d="m173 115 33-18m117 22-17-19m10 11 31-3" fill="none" stroke="#e2edd5" stroke-width="2"/>',
  bridgeCrab: '<path d="M137 91q104-87 228 2l-13 11q-107-67-201 1Z" fill="#637866" stroke="#dec68c" stroke-width="3"/><path d="m174 62 12 16m21-36 9 18m20-25 2 17m28-19-3 17m27-15-4 18m29-9-9 17m28-1-7 14M157 102v21m183-21v21" stroke="#495e4d" stroke-width="3"/><path d="M228 112q18-18 36 0l9 10h-54Zm-6 1-10-8-8 7m62 2 11-13 10 5m-60 12-15 6m55-6 14 6" fill="#968153" stroke="#e7c780" stroke-width="3"/>',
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

function boat(ctx, x, y, scale, sail = true, captain = 'alu', patched = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  path(ctx, 'M-88 -6Q-48 2 5 -2L74 -11 93 -24 82 -3 58 11Q8 19 -60 13L-75 10Z', '#20372f', '#bab282', 1.8);
  path(ctx, 'M-73 4Q-7 14 72 0 M-62 10Q2 19 58 7 M-34 -3L-30 13 M34 -6L39 11', null, '#81815e', 2);
  if (patched) {
    path(ctx, 'M-54 4L-35 7 -34 13 -55 11Z M14 3L31 2 29 10 13 11Z', '#b89c66', '#716248', 1.5);
  }
  if (captain !== 'empty') {
    path(ctx, 'M-7 -10Q-17 -34 -8 -53L-13 -60 1 -61 5 -51 5 -17 16 -7Z', captain === 'ating' ? '#604d38' : '#293b34');
    path(ctx, 'M-26 -55L1 -73 25 -54Q4 -49 -26 -55Z', '#40443a');
    path(ctx, 'M67 2L93 -72', null, '#3c4c3e', 2.5);
  }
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

function waterLight(ctx, time) {
  ctx.save();
  for (let index = 0; index < 14; index++) {
    const y = 426 + index * 5.1;
    const center = 761 + Math.sin(index * 2.7 + time * .56) * (13 + index * 7);
    const width = 12 + index * 7;
    const gleam = ctx.createLinearGradient(center - width, y, center + width, y);
    gleam.addColorStop(0, '#f9e4ad00');
    gleam.addColorStop(.45, index % 3 ? '#f9e4ad42' : '#f9e4ad7c');
    gleam.addColorStop(1, '#f9e4ad00');
    ctx.fillStyle = gleam;
    ctx.fillRect(center - width, y, width * 2, index % 3 ? 1 : 2);
  }
  ctx.restore();
}

function reedBank(ctx, x, y, size, seed) {
  const random = rng(seed);
  ctx.save(); ctx.translate(x,y); ctx.scale(size,size);
  const stone = gradient(ctx,-26,13,[[0,'#989e7b'],[.4,'#566c5b'],[1,'#2c4740']]);
  path(ctx,'M-71 9Q-62-11-42-11L-25-23-3-19 7-11 32-15 50-6 58 9Q-8 30-71 9Z',stone,'#2c493e',1.8);
  path(ctx,'M-68 5-40-1-25-16-5-12 4-4M4-3 30-10 48-3M-47 9-18 5-5 9 19 5',null,'#a4a581',1.2);
  for (let i = 0; i < 11; i++) {
    const base = random() * 95 - 48;
    const drift = random() * 72 - 41;
    const height = 20 + random() ** 1.3 * 73;
    const color = ['#76917a','#4f7264','#b1aa78'][i % 3];
    ctx.beginPath(); ctx.moveTo(base, 10);
    ctx.quadraticCurveTo(base + drift * .42, -height * .7, base + drift, -height);
    ctx.strokeStyle = color; ctx.lineWidth = 1 + random() * 2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(base + drift * .18, -height * .31);
    ctx.quadraticCurveTo(base + drift * .7 - 16, -height * .63, base + drift * .72 - 28, -height * .74);
    ctx.quadraticCurveTo(base + drift * .59 - 9, -height * .52, base + drift * .18, -height * .31);
    ctx.fillStyle = color; ctx.fill();
    if (i % 3 === 0) {
      oval(ctx, base + drift - 1, -height - 7, 3.5, 9, '#dec294', drift * .014);
      oval(ctx, base + drift, -height - 11, 2.5, 5, '#f3ddb2', drift * .014);
    }
  }
  ctx.restore();
}

function trialStone(ctx) {
  path(ctx,'M140 572 268 514 384 494 849 497 948 509 1075 566 1033 585 983 612 248 614Z',
    gradient(ctx,491,614,[[0,'#8a9b82'],[.33,'#718978'],[.7,'#596f62'],[1,'#435e56']]),'#3c584d',2);
  path(ctx,'M140 572 248 614 983 612 1075 566 1063 588 982 634 236 632 150 593Z',
    gradient(ctx,564,636,[[0,'#577165'],[.66,'#324c42'],[1,'#27423b']]),'#253f37',2.4);
  path(ctx,'M147 573 247 607 982 607 1065 567M269 515 384 501 850 502 948 515',null,'#b1bc94',1.6);
  for (const cell of [
    ['M245 534 369 518 434 532 411 555 289 560 211 551Z','#afbc922f'],
    ['M289 561 409 556 432 585 389 607 249 607 153 572Z','#294f4937'],
    ['M436 531 599 511 694 529 647 545 522 550 411 555Z','#c6cc9d25'],
    ['M432 587 522 559 617 571 670 608 390 608Z','#b8bc9633'],
    ['M651 547 697 531 842 516 906 539 864 561 741 560Z','#c8c39a22'],
    ['M742 562 864 561 939 586 980 605 673 608 619 571Z','#314f4a3f'],
    ['M909 538 948 516 1058 564 987 598 942 582 868 560Z','#c2c3992e'],
  ]) path(ctx, cell[0], cell[1], '#98a18768', 1);
  path(ctx,'M211 551 290 561 409 555 433 568 432 585 390 607M522 550 523 559 617 571 634 588 671 607M697 531 651 547 742 561 763 566M865 561 901 574 923 572 941 586M532 551l11-8 21 1 12-6M310 558l16 8-3 11 21 8M929 615l-23 6-43-2-21 6',
    null, '#304e4598', 1.65);
  ctx.save(); ctx.globalAlpha = .58;
  strokeArc(ctx,606,553,127,33,0,TAU,'#c4bf8e',1.8);
  strokeArc(ctx,606,553,110,28,0,TAU,'#bcc099',1);
  path(ctx,'M547 552 606 530 665 552 606 576Z M572 553H640M606 538V568',null,'#c7c39e',1.35);
  ctx.restore();
  const random = rng(7214);
  for (let i = 0; i < 180; i++) {
    const y = 516 + 88 * random();
    const spread = 238 + (y - 511) * 2.8;
    const x = 610 + (random() - .5) * 2 * spread;
    oval(ctx,x,y,1 + random() * 4,.45 + random() * 1.1,
      i % 4 ? '#d5d1a32b' : '#24433c41',-.09);
  }
}

function scenery(ctx, mode, evening, reflection, gateOpen, era) {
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
  ctx.fillStyle = gradient(ctx, 0, H, [[0, '#638886'], [.32, '#b4c6ac'], [.60, '#d3cba2'], [1, '#3a6255']]);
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
  for (const [y, thickness] of [[270, 54], [326, 59], [395, 35]]) {
    ctx.fillStyle = gradient(ctx, y - thickness, y + thickness,
      [[0,'#dae3c000'],[.57,'#e4e5c543'],[1,'#dae3c000']]);
    ctx.fillRect(0, y - thickness, W, thickness * 2);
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
  ctx.globalAlpha = .61;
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
    boat(ctx, era?.captain === 'empty' ? 944 : 1038, 421, .63, era?.captain !== 'empty', era?.captain, era?.repaired);
    boat(ctx, 620, 425, .29, true);
    boat(ctx, 458, 440, .24, false);
    if (era && era.shore !== 'landing') {
      const lived = era.shore === 'market' || era.shore === 'sect';
      path(ctx, 'M698 423L768 416 857 432 746 437Z', '#566c54');
      for (let x = 716; x < 840; x += 26) {
        if (lived) {
          const roof = 398 + x % 9;
          path(ctx, `M${x} 423V${roof}h19v${423-roof}Z`, '#93825b');
          path(ctx, `M${x-5} ${roof+2}l14 -12 15 12Z`, era.shore === 'sect' ? '#634f38' : '#405346');
        } else path(ctx, `M${x} 421v-21h6v20`, '#5d6556', '#8b9070', 1.2);
      }
      for (let n = 0; n < (lived ? 10 : 28); n++) {
        const x = 842 + n * 4;
        const y = 442 + n % 5;
        path(ctx, `M${x} ${y}q-4 -9 -6 -15m6 15q3 -8 6 -12`,null,'#6f8055',1.6);
      }
    }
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
    trialStone(ctx);
    reedBank(ctx, 174, 559, .83, 182);
    reedBank(ctx, 1027, 556, .75, 554);
    for (const x of [232, 951]) {
      ctx.save(); ctx.translate(x, 509);
      path(ctx, 'M-23 0 -16 -85 14 -96 24 0Z', '#496557', '#2a473d', 3);
      path(ctx, 'M-17 -84 -27 -92 -17 -102 17 -109 31 -98 14 -91Z', '#819481', '#38574a', 3);
      path(ctx, 'M0 -77 9 -62 1 -47 -7 -62Z M1 -47V-25', null, '#b8ad76', 2);
      ctx.restore();
    }
  }
  for (const [x, y, scale] of [[43,621,1.2],[174,608,.7],[400,625,.58],[952,627,.65],[1145,612,1.35]]) {
    reedBank(ctx,x,y,scale,Math.floor(x * 18));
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

function person(ctx, x, y, scale, flip, variant, pose, time, recoil = 0, gesture = null, palette = null) {
  const rival = variant === 'rival';
  const wind = variant === 'wind';
  const silk = palette ?? (wind ? ['#9fbab1','#537e80','#2b4c4c'] : rival ?
    ['#bc845b','#793d35','#3c292d'] : ['#b3dcc5','#548f83','#2a5455']);
  const light = rival ? '#e2b77d' : '#e2ebc5';
  const ink = '#182b29';
  const step = Math.max(0, pose);
  const windup = Math.max(0, -pose);
  const idle = reducedMotion.matches ? 0 : Math.sin(time * 2.4 + (rival ? 2 : 0));
  const hip = step * 21 - windup * 13 - recoil * 12;
  const sink = 2 * idle + step * 12 + windup * 12 + recoil * 5;
  const tilt = step * .22 - windup * .24 - recoil * .46;
  const back = -33 - step * 18 - recoil * 8;
  const forward = 23 + step * 38 + recoil * 17;
  const hem = step * 13 - windup * 22 + recoil * 20 + idle * 4;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * flip, scale);
  oval(ctx, 7, 1, 56 + step * 8, 10, '#172c2990');
  oval(ctx, back, 1, 18, 5, '#1227259c');
  oval(ctx, forward, 1, 21, 5, '#122725b3');
  if (step > .64 || recoil > .46) {
    ctx.globalAlpha *= .34 * Math.max(step, recoil);
    for (let i = 0; i < 4; i++) oval(ctx, back - 14 - i * 9, -3 - i * 3, 13 - i, 2 + i * .24, '#e8d3a3', -.12);
    ctx.globalAlpha /= .34 * Math.max(step, recoil);
  }

  function leg(foot, knee, near) {
    const panel = near ? '#30484a' : '#243339';
    ctx.beginPath();
    ctx.moveTo(hip + (near ? 9 : -9), -69 + sink);
    ctx.quadraticCurveTo(knee + 8, -41, foot + 5, -13);
    ctx.lineTo(foot - 10, -8);
    ctx.quadraticCurveTo(knee - 15, -36, hip - (near ? -1 : 21), -66 + sink);
    ctx.closePath();
    ctx.fillStyle = panel; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.stroke();
    ctx.save(); ctx.translate(foot, 0);
    path(ctx, 'M-9-23Q-1-28 8-24L8-9 21-4Q24 1 18 3L-10 3Q-16 1-13-6Z',
      gradient(ctx, -25, 0, [[0,'#3c4947'],[.67,'#263535'],[1,'#192a29']]), ink, 1.7);
    path(ctx, 'M-9-18L7-20M-9-13 7-14M-9 0Q5 1 18-1', null, near ? '#a99565' : '#6b7664', 1.3);
    ctx.restore();
  }
  leg(back, mix(hip, back, .3) - 9, false);
  leg(forward, mix(hip, forward, .61) + 6, true);

  ctx.translate(hip, -70 + sink);
  ctx.save();
  ctx.rotate(-hem * .015);
  path(ctx, rival ? 'M-20-9Q-37 23-49 54Q-24 58-9 48L3 2Z' :
    'M-15-12Q-26 17-62 42L-77 56Q-45 66-18 52Q-6 27 1-3Z', silk[2], ink, 2);
  path(ctx, 'M-15-7Q-31 34-58 51M-8 1Q-16 32-30 48', null, silk[1], 2);
  ctx.restore();
  ctx.save(); ctx.rotate(hem * .011);
  path(ctx, 'M-11-5Q-20 22-29 48Q-15 55-1 51L7 21 18 52Q34 54 44 40Q26 20 23-9Z',
    gradient(ctx,-9,52,[[0,silk[2]],[.66,silk[1]],[1,silk[2]]]), ink, 2);
  path(ctx, 'M-8 7-21 46Q-12 49-5 46M4 6 0 37M17 7Q22 31 35 43', null, silk[0], 2);
  if (rival) path(ctx, 'M-18 25 1 27M-23 35-3 37M17 29 32 25M20 40 38 34', null, light, 1.3);
  ctx.restore();

  ctx.rotate(tilt);
  const shoulder = rival ? 15 : 10;
  const armIdle = -.39 - windup * 1.78 + step * .31 + recoil * .86;
  const arm = gesture ? mix(armIdle, gesture.angle, gesture.amount) : armIdle;
  const wrist = { x: shoulder + Math.cos(arm) * 47, y: -35 + Math.sin(arm) * 47 };
  const bladeAngle = arm - .39 + step * .53 - windup * .22;
  const swordLength = rival ? 86 : 80;
  const tipLocal = { x: wrist.x + Math.cos(bladeAngle) * swordLength, y: wrist.y + Math.sin(bladeAngle) * swordLength };
  const tip = {
    x: x + flip * scale * (hip + tipLocal.x * Math.cos(tilt) - tipLocal.y * Math.sin(tilt)),
    y: y + scale * (-70 + sink + tipLocal.y * Math.cos(tilt) + tipLocal.x * Math.sin(tilt)),
  };

  ctx.save(); ctx.translate(-20, -35); ctx.rotate(-.21 - step * .44 + recoil * .48);
  path(ctx, 'M10-10Q-14-15-25 0L-34 25Q-29 33-17 31L0 14 11 7Z', silk[2], ink, 2);
  path(ctx, 'M-28 13-13 20-17 31Q-27 35-34 25Z', silk[0], ink, 1.5);
  path(ctx, 'M-29 29Q-34 41-40 38L-43 31-38 25Z', '#b88b73', ink, 1.2);
  ctx.restore();
  ctx.save(); ctx.rotate((hem + idle * 7) * .016);
  path(ctx, 'M-12-40Q-38-34-53-42T-95-32Q-73-38-63-27Q-41-15-9-31Z',
    rival ? '#a2503e' : '#e3bf83', ink, 1.4);
  path(ctx, 'M-15-36Q-40-23-59-35T-91-32', null, light, 1.3);
  ctx.restore();

  path(ctx, 'M-18-50Q-3-59 20-47Q34-40 26-24L19 1Q-1 11-27 0L-22-25Q-34-41-18-50Z',
    gradient(ctx,-55,4,[[0,silk[0]],[.41,silk[1]],[1,silk[2]]]), ink, 2.3);
  path(ctx, 'M-16-50Q-11-38 10-32L-13-9Q1-13 18-32L4-48Z', '#e3d0ab', silk[2], 1.5);
  path(ctx, 'M-13-26-19-9Q-9-13 5-21M20-22 15-8', null, silk[0], 2);
  if (rival) {
    path(ctx, 'M-31-39Q-17-56 2-46L-7-32-28-28Z M8-42Q26-53 38-31L34-21 15-28Z', '#43363a', light, 1.7);
    path(ctx, 'M-25-37Q-18-44-8-43M16-39q10-3 17 7M-16-22 12-24M-16-16 11-18', null, '#b7895a', 1.6);
  } else {
    path(ctx, 'M-22-42Q-17-47-11-47L-13-36-23-33Z', '#386562', light, 1.2);
    path(ctx, 'M-23-18Q-18-22-14-18M-22-15Q-17-20-12-16', null, '#b4c998', 1.2);
  }
  path(ctx, 'M-26-6Q-3-2 22-8L23 1Q1 10-27 3Z', '#263b3a', light, 1.5);
  oval(ctx, 5, 0, 4.8, 3.6, light); oval(ctx, 5, 0, 2.3, 1.8, silk[2]);

  ctx.save(); ctx.translate(shoulder, -35); ctx.rotate(arm);
  path(ctx, 'M-8-11Q6-16 16-8Q27-3 40-7L44 5Q24 14 10 9L-5 6Z',
    gradient(ctx,-13,12,[[0,silk[0]],[.45,silk[1]],[1,silk[2]]]), ink, 2);
  path(ctx, 'M10-7Q19 2 29 2M14 6Q23 9 33 4', null, silk[0], 1.6);
  path(ctx, 'M34-7 43-8 46 4 36 7Z', '#344b49', light, 1.5);
  ctx.restore();

  ctx.save(); ctx.translate(wrist.x, wrist.y); ctx.rotate(bladeAngle);
  if (gesture?.amount > .27) {
    if (gesture.kind === 'paper') {
      path(ctx, 'M3-16 23-17 25 12 6 12Z M8-9 18-10M10-5 16-7 13 8', '#e6c288', '#a54434', 2.1);
    } else if (gesture.kind === 'frost') {
      path(ctx, 'M1 2 32-8 41-6 35-1 4 6Z', '#dff4ee', '#234c68', 2.8);
    } else if (gesture.kind === 'venom') {
      path(ctx, 'M10-17H21L19-7Q33 9 19 15 3 14 8 3L14-7Z M10 5 22 6', '#44705b', '#243b34', 2.4);
    } else if (gesture.kind === 'thunder') {
      path(ctx, 'M1 1 11-7 14-3 25-9 20 2 29 2 15 11Z', '#b8e4df', '#486f82', 2);
    } else if (gesture.kind === 'summon') {
      path(ctx, 'M2-4 12-7 20-16 23-12 16-4 24-6 26 0 14 8 5 5Z', '#d6a485', '#685142', 1.8);
    } else {
      path(ctx, 'M1-7 15-10 21-3 18 6 9 9 1 3Z', '#937a59', '#433c30', 2.1);
    }
  } else if (wind) {
    ctx.rotate(-.97);
    path(ctx, 'M-13 0H73M20-1Q47-32 72-23Q61 0 20 4Z', '#b9ceac', '#42635a', 2.2);
    path(ctx, 'M22 1 68-21M36-6 39-17M49-12 54-23', null, '#648f82', 1.2);
  } else {
    path(ctx, 'M-18-2H12V3H-18Z', '#394444', '#b09762', 1.8);
    path(ctx, 'M8-7Q15-6 20-2L20 3Q14 6 8 8L11 0Z', light, '#554b3a', 1.3);
    path(ctx, 'M19-3L' + (swordLength - 13) + ' -5 ' + swordLength + ' 0 ' +
      (swordLength - 11) + ' 4 19 5Z', '#adc7bd', '#3c5a56', 1.3);
    path(ctx, 'M20 1L' + (swordLength - 10) + ' -2 ' + swordLength + ' 0 ' +
      (swordLength - 11) + ' 4 19 5Z', '#e7efce');
    path(ctx, 'M21-1H' + (swordLength - 16), null, '#f8f4dd', 1.1);
  }
  path(ctx, 'M-8-4Q-4-7 3-4L6-1 3 4Q-3 8-8 5Z M-3-3 1 1M0-4 4-1', '#d9a381', '#634a40', 1.15);
  ctx.restore();

  ctx.save(); ctx.translate(3, -52); ctx.rotate(-tilt * .47 - recoil * .19);
  path(ctx, 'M-10-10 6-11 9 1-3 8-12 3Z', '#ab7864', ink, 1.2);
  path(ctx, 'M-18-26Q-20-44 1-44Q16-44 19-32L19-25 24-19Q24-17 19-16L18-12Q15-5 8-7L0-9-6-14-13-13Z',
    gradient(ctx,-43,-6,[[0,'#f0d7ab'],[.58,'#dcac85'],[1,'#b87e69']]), '#59443b', 1.6);
  path(ctx, 'M12-25Q16-28 20-25M15-24 18-24M15-12Q18-13 19-12', null, '#4c3a34', 1.3);
  path(ctx, 'M-16-32Q-28-35-23-46Q-12-56-3-47Q12-51 20-39L22-30Q13-36 10-39Q7-27-2-23L-1-30Q-8-21-13-15-20-22-16-32Z',
    gradient(ctx,-53,-14,[[0,'#435c56'],[.51,'#243938'],[1,'#172d2d']]), ink, 1.7);
  path(ctx, 'M-19-42Q-16-50-8-47M-12-31Q-5-43 5-43M-10-22Q-2-32 0-37', null, '#71877a', 1.2);
  path(ctx, 'M-8-23Q-13-27-13-20Q-11-15-7-17', '#cf9375', '#825146', 1.1);
  if (rival) {
    path(ctx, 'M-24-32Q-22-47-10-50L1-56 12-48Q24-45 27-34L18-28 12-35-4-37-17-28Z',
      '#3a4140', '#d5a96c', 1.65);
    path(ctx, 'M-17-36Q-7-43 5-42L17-38M0-50 5-45 0-42-4-45Z', '#ab7a50', '#d9b179', 1.2);
  } else if (wind) {
    path(ctx, 'M-38-38Q-28-44-7-58L7-62 35-38Q4-29-38-38Z', '#a5a36d', '#466758', 2);
    path(ctx, 'M-27-39 3-56M-6-37 9-54M17-37 11-53', null, '#d0c991', 1.2);
  } else {
    path(ctx, 'M-19-47-2-50M-26-47 3-53', null, '#e6c792', 1.8);
    oval(ctx, -26, -47, 2.1, 2.1, '#e7ebcd');
  }
  ctx.restore();
  ctx.restore();
  return gesture?.amount > .27 ? {
    x: x + flip * scale * (hip + wrist.x * Math.cos(tilt) - wrist.y * Math.sin(tilt)),
    y: y + scale * (-70 + sink + wrist.y * Math.cos(tilt) + wrist.x * Math.sin(tilt)),
  } : tip;
}

const partySilks = {
  boat:['#c6b878','#827644','#364f44'], steel:['#e5bb85','#a85144','#4b3643'],
  herb:['#b9d48b','#58835e','#305851'], storm:['#b0bce5','#6772a2','#373654'],
  snow:['#ecf1e7','#82acb2','#426475'], flame:['#f0bc77','#ac613d','#653c3c'],
  raider:['#dcae8b','#8a5049','#4f3039'], spark:['#d0b5e1','#756082','#442f58'],
  needle:['#d6ad8c','#7a4c3c','#422c3b'], medic:['#dfd3a8','#8c825c','#5d4d49'], veil:['#e6b58a','#9d583d','#583a41'], marsh:['#b6bd78','#77784a','#424b3b'],
  iron:['#cab386','#696660','#3d403f'], boss:['#e9c49c','#9e465c','#4b2c46'],
};
const partyTools = {
  herb:'venom', storm:'thunder', snow:'frost', flame:'paper', iron:'guard', marsh:'venom', boss:'guard', spark:'thunder', needle:'frost', medic:'venom', veil:'paper',
};

export function paintPartyActor(canvas, unit, pose, recoil, time, effect) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.save();
  const flip = unit.team === 'ally' ? 1 : -1;
  const x = canvas.width / 2 + 14 * pose * flip;
  if (!unit.hp) {
    ctx.translate(x,canvas.height-11);
    ctx.rotate(-.47*flip);
    ctx.translate(-x,-canvas.height+11);
    ctx.globalAlpha = .42;
  }
  const variant = ['boat','herb','snow','marsh','medic','veil'].includes(unit.skin) ? 'wind' :
    ['steel','iron','raider','boss'].includes(unit.skin) ? 'rival' : 'you';
  const kind = ({ thunder:'thunder', frost:'frost', ember:'paper', poison:'venom', heal:'venom', guard:'guard', sigil:'paper' })[effect] ??
    partyTools[unit.skin];
  const gesture = kind ? { kind, amount:.72, angle:pose > 0 ? -.22 : -.67 } : null;
  person(ctx,x,canvas.height-11,.82,flip,variant,pose,time,recoil,gesture,partySilks[unit.skin]);
  if (unit.skin === 'boat') {
    ctx.translate(x,canvas.height-11);
    ctx.scale(flip,1);
    path(ctx,'M-48-4L39-86M-48-6l-8 9-4-3 9-9Z',null,'#e2cc89',3);
  }
  if (['storm','spark','flame','veil'].includes(unit.skin)) {
    const y = canvas.height-68;
    const mark = x+flip*47;
    if (['spark','storm'].includes(unit.skin))
      path(ctx,'M' + (mark+7) + ' ' + (y-14) + 'l-15 16h9l-6 13 16-18h-8Z','#ded1f6','#563f76',1.7);
    else {
      oval(ctx,mark,y,10,16,'#4b333b');
      oval(ctx,mark,y,7,11,'#efb96b');
    }
  }
  if (unit.skin === 'medic') {
    path(ctx,'M' + (x-29*flip) + ' ' + (canvas.height-90) + 'v-46m-5 13 5-6 6 6-6 7Z',null,'#e7d897',3);
  }
  if (unit.skin === 'boss' && unit.hp * 2 <= unit.maxHp) {
    strokeArc(ctx,x,canvas.height-80,44,54,-1.3,4.3,'#e3a1a0',2.5);
  }
  ctx.restore();
}

export function paintPartyContact(ctx, from, to, type, progress, reduced) {
  const contact = progress >= .43;
  const charge = Math.min(1,progress/.43);
  const life = contact ? Math.max(0,1-(progress-.43)/.57) : 1;
  const tint = ({ sword:'#ffe6b1', frost:'#e0faff', thunder:'#d0dcff', heal:'#beeaae',
    poison:'#b4d48f', ember:'#ffad6c', guard:'#f2d596', pulse:'#dc9aa5', hammer:'#ffb18c' })[type] ?? '#f0dfae';
  if (reduced && (!contact || progress > .72)) return;
  ctx.save();
  ctx.strokeStyle = tint;
  ctx.fillStyle = tint;
  ctx.lineCap = 'round';
  ctx.globalAlpha = life*.8;
  if (contact || type === 'guard' || type === 'heal') {
    const radius = reduced ? 16 : 9 + 23*(1-life);
    ctx.beginPath(); ctx.ellipse(to.x,to.y,radius,radius*.77,0,0,Math.PI*2);
    ctx.lineWidth = type === 'guard' ? 3 : 1.8;
    ctx.stroke();
    if (type === 'heal') {
      ctx.fillRect(to.x-1.5,to.y-9,3,18);
      ctx.fillRect(to.x-9,to.y-1.5,18,3);
    }
  }
  if (!reduced && !['pulse','guard','frostStop','limit'].includes(type) && from !== to) {
    ctx.lineWidth = contact ? (type === 'hammer' ? 5 : 3) : 1.3;
    const x = mix(from.x,to.x,charge), y = mix(from.y,to.y,charge);
    ctx.beginPath(); ctx.moveTo(from.x,from.y);
    if (type === 'thunder') {
      ctx.lineTo(mix(from.x,x,.37),mix(from.y,y,.37)-18);
      ctx.lineTo(mix(from.x,x,.61),mix(from.y,y,.61)+6);
    }
    ctx.quadraticCurveTo(mix(from.x,x,.74),mix(from.y,y,.74)-18,x,y);
    ctx.stroke();
    if (!contact) oval(ctx,x,y,3.4,3.4,tint);
  }
  if (contact && ['sword','thunder','ember','hammer','frost'].includes(type)) {
    for (let i=0;i<6;i++) {
      const angle = i*Math.PI/3;
      const length = reduced ? 13 : 9+21*(1-life);
      ctx.beginPath(); ctx.moveTo(to.x+Math.cos(angle)*length,to.y+Math.sin(angle)*length);
      ctx.lineTo(to.x+Math.cos(angle)*(length+5),to.y+Math.sin(angle)*(length+5)); ctx.stroke();
    }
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
  path(ctx, 'M-53 -61L-32 -77 -19 -63 -24 -41 -47 -39 -58 -46Z', '#65755e', '#344738', 3);
  ctx.save();
  ctx.translate(22, -65);
  ctx.rotate(pose < 0 ? pose * 2.6 : pose * .96);
  path(ctx, 'M-5-3 15-12 34 3 46 28 35 41 11 33 4 19Z M10 18 28 16 35 34', '#65755e', '#344738', 3);
  path(ctx, 'M8 1 22 4 29 18', null, '#b4af88', 2);
  ctx.restore();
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

const mix = (a, b, ratio) => a + (b - a) * ratio;
const actionArc = progress => Math.sin(Math.PI * clamp(progress));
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
    } else if (event.power === 'tide') {
      const x = event.timing === 'ward' ? fromX + 40 : mix(fromX + 64,toX - 48,clamp(progress / CONTACT));
      const color = event.item === 'ember' ? '#ffd391' : '#caf0df';
      person(ctx,fromX + 52,ground + 19,1.05,1,'wind',0,0);
      strokeArc(ctx,x,ground - 54,42 + progress * 56,23 + progress * 24,.22,TAU-.26,color,4);
      strokeArc(ctx,x + 14,ground - 84,61 + progress * 43,38 + progress * 28,.45,TAU-.38,color,2);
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
  snailLamp: { tone:'#f3c982', dark:'#7e493e', lines:'M44 93Q43 68 66 73Q58 40 80 22Q116 5 145 33Q162 48 153 72L174 76 188 96Q188 106 167 106H57Z', trim:'M73 75Q60 57 79 37Q101 17 129 32Q155 55 134 75Q115 90 99 69Q89 55 104 45Q117 39 123 54Q126 61 118 64M154 75l15-12 12 3m-121 29q29 9 63 4', light:'M102 74q-12-6-6-24l11 10 6-22q14 24 4 37Z' },
  iceLedger: { tone:'#bde5e5', dark:'#527f8e', lines:'M57 37l103-15 17 17-3 59-113 13-14-16 4-49Z', trim:'M56 45l106-14m-98 69 97-12 5-50m-89 19 67-10m-64 22 58-8m-52 21 30-4m29-5-14 2 2 11 18-2-3-10m-28-52 6 15-9 18 12 18', light:'M51 46l19 0-5 47-13 2ZM142 31l15 18 6-2 3-13-7-10Z' },
  bridgeCrab: { tone:'#e0d4a6', dark:'#687657', lines:'M51 80 32 57 42 29 61 24 56 48 74 41 81 59 97 74 125 79 146 54 152 30 177 24 170 49 189 37 190 62 170 83 145 96 83 104Z', trim:'M50 80q20-10 35-7m68-6 15 5m-86 18 27-5 15 6 22-7m-62 10-22 21m26-16-7 18m64-21 19 14m-11-23 24 7', light:'M44 53l11-6-4 12m112-9 10-7-6 15m-72 32 14-3 8 6-7 6Z' },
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

function whiteFox(ctx, x, y, launch, landing, crouch, time) {
  const bone = '#f3e6cb';
  const ink = '#253d3c';
  const reach = launch * 20;
  const lift = launch * 15;
  ctx.save(); ctx.translate(x, y);
  ctx.rotate(-launch * .17 + landing * .20);
  ctx.save(); ctx.translate(-23, -22); ctx.rotate(.20 + launch * .46 - crouch * .44 + Math.sin(time * 3) * .07);
  path(ctx, 'M5 3Q-24 11-47-10Q-63-24-67-31Q-47-21-36-27Q-16-29 2-10Z',
    gradient(ctx,-33,12,[[0,'#fff4d9'],[.58,'#dcdfca'],[1,'#7eaaa6']]), ink, 2);
  path(ctx, 'M-66-30Q-53-19-44-24L-47-15Q-55-17-66-30Z', '#fff9e5');
  path(ctx, 'M-52-14Q-31-1-16-4M-38-10Q-25-2-11-6', null, '#a6b9ad', 1.3);
  ctx.restore();
  ctx.save(); ctx.translate(-19,-14 + crouch * 4); ctx.rotate(-launch * 1.02 + landing * .72);
  path(ctx, 'M-8-9Q-19-5-12 6L-14 16-4 17-1 8 6 1 5-7Z', '#93ada7', ink, 1.5);
  path(ctx, 'M-4-7Q-12-1-5 7L-7 14Q-7 19 4 16L4 11 13 0 6-8Z', bone, ink, 1.4);
  ctx.restore();
  ctx.save(); ctx.translate(16,-13 + crouch * 4); ctx.rotate(-launch * 1.08 + landing * .39);
  path(ctx, 'M-4-8Q-12 1-7 8L-5 16 3 16 4 7 10 0Z', '#a9c1b8', ink, 1.4);
  path(ctx, 'M1-9Q-3 2 1 6L4 16Q9 20 15 14L11 9 12-4Z', bone, ink, 1.4);
  ctx.restore();
  ctx.translate(0, crouch * 6);
  path(ctx, 'M-29-12Q-39-24-25-31Q-5-42 12-32L23-28 19-13Q5-6-9-8Q-20-5-29-12Z',
    gradient(ctx,-38,-6,[[0,'#fff6dd'],[.58,'#dfdfc9'],[1,'#94b3af']]), ink, 1.9);
  path(ctx, 'M-28-23Q-17-34 6-33M-19-14l6-3m16 7 7-4', null, '#fdf6dd', 1.7);
  ctx.translate(reach * .20, -lift * .12);
  path(ctx, 'M11-24Q3-37 10-48L18-36 22-56Q28-57 34-38L36-31 48-23 44-18 33-17Q22-8 12-17Z',
    gradient(ctx,-55,-13,[[0,'#fbefd3'],[.65,'#fff5db'],[1,'#b5ccc0']]), ink, 1.75);
  path(ctx, 'M23-51 25-38 30-40Z M11-44 11-36 16-36Z', '#bf856f');
  path(ctx, 'M16-25 8-22 14-22 9-17 21-18M32-26 38-27 39-24', null, '#647d70', 1.4);
  oval(ctx, 36, -28, 1.8, 1.9, '#192d2c'); oval(ctx, 46, -23, 2.6, 2.1, '#192d2c');
  ctx.restore();
}

function mirroredWard(ctx, body, direction) {
  ctx.save(); ctx.translate(body.x - direction * 57, body.y + 2); ctx.scale(direction, 1);
  path(ctx, 'M4-62Q-37-39-32 5Q-29 42-5 57L2 48Q-18 20-13-8Q-12-33 4-62Z',
    gradient(ctx,-62,57,[[0,'#a0d7bb96'],[.48,'#5da89e84'],[1,'#ddcf8a43']]), '#b8d8bd', 2.2);
  path(ctx, 'M-13-32Q-32-3-14 36M-17-10-11-3-18 5-24-3Z', null, '#f1dfa5', 1.7);
  ctx.restore();
}

function dust(ctx, x, y, phase, direction) {
  if (reducedMotion.matches || phase < CONTACT || phase > .82) return;
  const spread = (phase - CONTACT) / .44;
  ctx.save(); ctx.globalAlpha = (1 - spread) * .45;
  for (let i = 0; i < 5; i++) {
    oval(ctx, x - direction * (i * 9 + spread * 37), y - i * 2 - spread * 10, 8 + spread * 12, 2 + i * .33, '#e0d0a2', -.15);
  }
  ctx.restore();
}

function bladeTravel(ctx, from, target, phase, folded, needle, follow) {
  const t = clamp((phase - .11) / (CONTACT - .11));
  const decay = phase < CONTACT ? t : impact(phase);
  if (!decay || (reducedMotion.matches && phase < CONTACT)) return;
  const dir = Math.sign(target.x - from.x) || 1;
  const dx = mix(from.x, target.x, t ** .87);
  const dy = mix(from.y, target.y, t) + Math.sin(t * Math.PI) * (follow ? 29 : -53);
  const blade = needle ? .43 : follow ? .63 : 1;
  ctx.save(); ctx.translate(dx, dy); ctx.scale(dir * blade, blade);
  ctx.globalAlpha = decay;
  path(ctx, follow ? 'M-95 27Q-53 4-12-10L0 0Q-30 16-95 27Z' :
    'M-141 21Q-77-58-19-23Q-5-13 0 0Q-45-28-141 21Z',
    follow ? '#b9dacc' : folded ? '#b5e9cb' : '#e6c584');
  path(ctx, follow ? 'M-87 24Q-51 11 0 0' : 'M-126 14Q-40-51 0 0', null, '#fff0c5', 2.5);
  if (!follow) {
    path(ctx, 'M-186 35Q-106-65-22-25L8 0Q-61-31-186 35Z', '#446653c9', '#253e3e', 5);
    path(ctx, 'M-173 31Q-103-56-21-22L1-1Q-60-33-173 31Z', '#ebdf9dbb', '#f3f0c2', 2.8);
    path(ctx, 'M-94 8-15-7 10 0-15 10Z', '#e8e7bf', '#55726a', 2.8);
  }
  path(ctx, 'M-49 5Q-15-5 0 0L-18 5Z', '#fff6dc');
  ctx.restore();
}

function mirrorContact(ctx, point, phase, direction, broken) {
  if (phase < CONTACT || !impact(phase)) return;
  const t = clamp((phase - CONTACT) / .34);
  ctx.save();
  ctx.translate(point.x, point.y);
  ctx.scale(direction || 1, 1);
  ctx.globalAlpha = 1 - t;
  if (broken) {
    for (let index = 0; index < 7; index++) {
      const y = (index - 3) * (13 + t * 15);
      ctx.save(); ctx.translate(4 + t * (24 + index % 3 * 28), y); ctx.rotate(t * 1.6 + index * .75);
      path(ctx, 'M-9-8 10-4 5 9-2 4Z', index % 2 ? '#a9dbca' : '#f7e5ab', '#42665c', 1.3);
      ctx.restore();
    }
  } else {
    path(ctx, 'M4-65Q-52-17-11 55Q-18 22 1 2Q-28-33 4-65Z', '#9ed4c69c', '#e2f0c8', 2.6);
    for (let i = 0; i < 3; i++) strokeArc(ctx, 3 + t * (14 + i * 9), 0,
      9 + i * 5 + t * 18, 18 + i * 16 + t * 16, 1.59, 4.70, i ? '#b4e0ca' : '#fff0c5', 3 - i * .6);
  }
  ctx.restore();
}

function lightningContact(ctx, origin, target, phase) {
  if (phase < CONTACT) {
    if (phase <= 0) return;
    ctx.save(); ctx.globalAlpha = .6 * phase / CONTACT;
    strokeArc(ctx, origin.x, origin.y, 17 + phase * 25, 15, .13, 5.82, '#b5dfdf', 3);
    ctx.restore();
    return;
  }
  const fade = Math.max(0, 1 - (phase - CONTACT) / .44);
  if (!fade) return;
  ctx.save(); ctx.translate(target.x, target.y); ctx.globalAlpha = fade;
  const bolt = 'M38-195 16-145 32-144-6-92 12-100-16-45 0-52 0 0';
  path(ctx, bolt, null, '#2b627a', 25 * fade + 5);
  path(ctx, bolt, null, '#ace4eb', 6 * fade + 2);
  const fork = 'M16-145-51-126-33-113-84-92M12-100 69-123 94-99 129-107M-16-45-70-31-86-9';
  path(ctx, fork, null, '#376a88', 8);
  path(ctx, fork, null, '#9fdde4', 3.2);
  ctx.restore();
}

function inkStamp(ctx, x, y, angle, scale, written) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  path(ctx, 'M-23-32 17-36 23-24 19 27 8 34-21 29Z', '#e8c48b', '#8e2e27', 2);
  path(ctx, 'M-16-26 12-29 16-20 13 21 7 27-15 23Z', null, '#bd593e', 1.6);
  if (written > .2) path(ctx, 'M-9-14 11-18M-3-16-7 4 12-3M2-8 7 9-7 16', null, '#9c261e', 3.8);
  if (written > .65) path(ctx, 'M-13 9-4 6 2 19 11 14', null, '#bf372d', 2.6);
  ctx.restore();
}

function talismanArt(ctx, origin, target, phase, falls) {
  if (phase <= 0 || phase >= 1) return;
  const t = clamp(phase / CONTACT);
  const decay = phase < CONTACT ? Math.min(1, t * 3) : impact(phase);
  const direction = Math.sign(target.x - origin.x) || 1;
  ctx.save();
  ctx.globalAlpha = decay;
  for (let i = 0; i < 3; i++) {
    const move = clamp((t - i * .16) / (1 - i * .16));
    if (falls) {
      const x = target.x + (i - 1) * (55 - move * 41);
      const y = target.y - (161 + i * 17) * (1 - move ** 2);
      path(ctx, 'M' + x + ' ' + (y - 54) + 'Q' + (x - 12 * direction) + ' ' + (y - 23) + ' ' + x + ' ' + y,
        null, '#b7352a', 6 - i);
      inkStamp(ctx, x, y, (i - 1) * .17, .83, 1);
    } else {
      const x = origin.x + direction * (62 + 57 * i);
      const y = origin.y - 111 + Math.abs(i - 1) * 29;
      if (move > 0) inkStamp(ctx, x, y, (i - 1) * .22, .88 + .14 * move, move);
    }
  }
  if (falls && phase >= CONTACT) {
    ctx.translate(target.x, target.y + 25);
    path(ctx, 'M-74 0-39-30 41-31 74 0 38 34-43 33Z M-46 0 0-19 47 0 0 19Z', null, '#92291f', 6);
    path(ctx, 'M-74 0-39-30 41-31 74 0 38 34-43 33Z', null, '#ed9e64', 2);
  }
  ctx.restore();
}

function stoneArt(ctx, source, target, ground, phase, quake, blocking) {
  if (phase < CONTACT || phase >= .85) return;
  const t = clamp((phase - CONTACT) / .47);
  const direction = Math.sign(target.x - source.x) || 1;
  ctx.save();
  ctx.translate(blocking ? target.x : quake ? source.x + direction * 78 : target.x, ground);
  ctx.scale(direction, 1);
  ctx.globalAlpha = 1 - t;
  if (blocking) {
    path(ctx, 'M17 5-20-3-39-33-28-102-7-124 16-115 33-74 28-26Z', '#6f8068', '#233c33', 5);
    path(ctx, 'M-29-53-5-73 21-67M-5-73 0-106M-5-73 5-34 29-27', null, '#c6bb84', 4);
    for (let i = 0; i < 5; i++) {
      oval(ctx, 30 + t * (20 + i * 14), -81 + 14 * i, 5, 3, '#e4cf99', i);
    }
  } else {
    const reach = quake ? Math.abs(target.x - source.x) + 45 : 228;
    const x = reach * (quake ? .98 : .36 + t * .62);
    path(ctx, 'M-99 15-52-5-34-1-8-36 15-18 41-49 78-31 ' + x + ' -21M15-18 46 1 64-8M-52-5-61-28-103-31',
      null, '#263c32', 12);
    path(ctx, 'M-99 14-52-7-34-2-8-39 15-20 41-52 78-32 ' + x + ' -22', null, '#e0c48b', 5);
    strokeArc(ctx, 0, -16, 78 + t * 38, 27 + t * 12, .08, 3.2, '#c5ad73', 5);
    if (quake) {
      ctx.translate(reach - 114, 0);
      path(ctx, 'M-39 17 0-16 24-36 60-14 88-16 77 14 43 25 15 12Z M24-36 40 0 75 8 M40 0 29 24', '#797757', '#3a4733', 5);
      path(ctx, 'M-12 12 21-24 41-7 75 7M41-7 48 14', null, '#e6c68d', 4);
    }
    for (let i = 0; i < 8; i++) {
      const spread = t * (45 + i * 9);
      const height = 24 + Math.sin(t * Math.PI) * (69 - i * 4);
      ctx.save();
      ctx.translate((i - 3.5) * 16 + spread * (i % 2 ? 1 : -.6), -height);
      ctx.rotate(t * (i - 3));
      path(ctx, 'M-13 6-9-9 8-15 16-3 7 13Z', i % 2 ? '#879375' : '#b2a475', '#41503b', 2);
      ctx.restore();
    }
  }
  ctx.restore();
}

function venomArt(ctx, origin, target, phase, effect, layers = 2) {
  if (phase <= 0 || phase >= 1) return;
  const t = clamp(phase / CONTACT);
  const decay = phase < CONTACT ? Math.min(1, 2 * t) : Math.max(0, 1 - (phase - CONTACT) / .5);
  const burst = effect === 'poisonBurst';
  const bloom = effect === 'poisonBloom';
  const clean = effect === 'cleanse';
  const cast = effect === 'poisonMark';
  const needle = effect === 'thorn';
  ctx.save();
  ctx.globalAlpha = decay;
  for (let i = 0; i < (burst || bloom ? 9 : 5); i++) {
    const delay = 1 - i * .045;
    const travel = t ** (2 - delay);
    const wave = (i - 2) * 18;
    const angle = i * TAU / (burst || bloom ? 9 : 5);
    const spread = Math.max(0, phase - CONTACT);
    const radius = (burst || bloom) ? (phase < CONTACT ? 104 * (1 - t) + 18 : 22 + spread * 265) :
      clean ? 17 + t * 55 : 26 + spread * 140;
    const x = (cast || needle ? mix(origin.x, target.x, travel) : target.x) + Math.cos(angle) * radius;
    const y = (cast || needle ? mix(origin.y, target.y, travel) - Math.sin(travel * Math.PI) * (82 + wave) : target.y) + Math.sin(angle) * radius * .71;
    if (clean) {
      strokeArc(ctx, x, y, 9 + i * 2, 16 + i * 2, 1.4, 5.2, '#c4efe2', 4);
    } else {
      oval(ctx, x, y, needle ? 28 : 28 + spread * 52, needle ? 5 : 15 + spread * 14, i % 2 ? '#642b65d9' : '#1e513dde', angle);
      oval(ctx, x + 4, y - 5, needle ? 3 : 5 + i * .7, 5, i % 2 ? '#d28ac9' : '#a9c98c', angle);
    }
  }
  if (phase >= CONTACT && !clean) {
    ctx.translate(target.x, target.y + 15);
    for (let i = 0; i < layers; i++) {
      ctx.rotate(TAU / layers);
      path(ctx, 'M0 0Q-31-19 0-61Q31-19 0 0Z', '#46274bc7', '#e099ca', 4);
    }
    strokeArc(ctx, 0, 0, 17, 17, .08, 6.13, '#b6d99f', 3);
  }
  ctx.restore();
}

function emberArt(ctx, origin, target, phase, kind) {
  const travel = clamp(phase / CONTACT);
  const after = clamp((phase - CONTACT) / (1 - CONTACT));
  const impactOnly = kind === 'burnTick';
  const burning = kind !== 'ember';
  const direction = Math.sign(target.x - origin.x) || 1;
  ctx.save();
  ctx.translate(impactOnly ? target.x : mix(origin.x, target.x, travel ** 1.35),
    (impactOnly ? target.y + 55 : mix(origin.y, target.y + 29, travel) - 47 * Math.sin(Math.PI * travel)) - after * 32);
  ctx.scale(direction, 1);
  ctx.globalAlpha = phase < CONTACT ? .55 + travel * .43 : 1 - after;
  if (burning) {
    ctx.rotate(after * 1.1);
    path(ctx, 'M-69 23Q-87-14-38-52Q13-83 69-35Q49-55 21-38Q-30-19-15 15Q7 40 45 18Q20 63-32 53Z',
      '#53294f', '#ca8099', 4);
  }
  for (let i = 0; i < 3; i++) {
    ctx.save();
    ctx.rotate((i - 1) * .38 + after * .16);
    ctx.translate((i - 1) * 20 - 8, (i % 2) * 17);
    path(ctx, 'M-68 17Q-32 25-18-23Q-5-52 38-31Q15-32 17-15Q39-38 63-13Q46-14 38 3Q8 41-68 17Z',
      '#d45d35', '#693044', 5);
    path(ctx, 'M-33 18Q-8 9-4-11Q2 4 31-13Q19 18-33 18Z', '#ffc879', '#fb9660', 2.5);
    ctx.restore();
  }
  if (phase >= CONTACT) for (let i = 0; i < 11; i++) {
    const angle = i * 2.4;
    const spread = (40 + 116 * after) * (.64 + (i % 3) * .18);
    oval(ctx, spread * Math.cos(angle), spread * Math.sin(angle) * .65, 9 - 4 * after, 3.5, i % 3 ? '#ed8d52' : '#ac6b94', angle);
  }
  ctx.restore();
}

function iceShard(ctx, x, y, scale, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  path(ctx, 'M0-52 14-18 10 19-5 31-16 3Z', '#9bcad9', '#234c68', 4.5);
  path(ctx, 'M0-44-5 11-5 26 6-14Z', '#ebf2df', null);
  ctx.restore();
}

function frostShell(ctx, target, opening, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  strokeArc(ctx, target.x, target.y + 87, 71 * opening, 14, .1, 6.1, '#4d7391', 4);
  for (let i = 0; i < 7; i++) {
    const lane = i - 3;
    const x = lane * (16 + 5 * opening);
    const height = (Math.abs(lane) > 1 ? 38 : 9) * opening;
    iceShard(ctx, target.x + x, target.y + 79 - height, (.66 + i % 3 * .15) * opening, lane * .19);
  }
  ctx.restore();
}

function frostArt(ctx, origin, target, phase, kind) {
  const travel = clamp(phase / CONTACT);
  const after = clamp((phase - CONTACT) / (1 - CONTACT));
  if (kind === 'frostBreak' || kind === 'burnGone') {
    if (phase < CONTACT) return;
    ctx.save();
    ctx.globalAlpha = 1 - after;
    for (let i = 0; i < 12; i++) {
      const angle = i * 2.399;
      const reach = (30 + after * 218) * (.64 + i % 4 * .12);
      iceShard(ctx, target.x + Math.cos(angle) * reach, target.y + 31 + Math.sin(angle) * reach + after ** 2 * 32,
        .46 + i % 3 * .18, angle + after * 4);
    }
    ctx.restore();
  } else if (kind === 'frostStop') {
    frostShell(ctx, { x:target.x, y:target.y - 12 }, .6 + .4 * travel, 1 - .72 * after);
  } else if (phase < CONTACT) {
    const x = mix(origin.x, target.x, travel);
    const y = mix(origin.y, target.y + 15, travel);
    const ribbon = 'M' + origin.x + ' ' + origin.y + ' Q' + mix(origin.x, x, .6) + ' ' + (y - 112 * travel) +
      ' ' + x + ' ' + (y - 66 * Math.sin(Math.PI * travel));
    ctx.save();
    ctx.globalAlpha = .8;
    path(ctx, ribbon, null, '#294d69', 12 * travel);
    path(ctx, ribbon, null, '#d1f0ec', 5.5 * travel);
    ctx.restore();
    for (let i = 0; i < 4; i++) {
      const t = clamp(travel - i * .09);
      iceShard(ctx, mix(origin.x, target.x, t), mix(origin.y, target.y + 15, t) - 66 * Math.sin(Math.PI * t),
        .43 + .30 * t - i * .065, Math.sign(target.x - origin.x) * 1.22);
    }
  } else if (kind === 'frostMark') {
    frostShell(ctx, target, .45 + .55 * clamp(after * 4), 1 - after);
  } else {
    ctx.save();
    ctx.globalAlpha = 1 - after;
    iceShard(ctx, target.x, target.y, .8 - after * .5, 1.2);
    ctx.restore();
  }
}

function recoilArt(ctx, origin, target, phase) {
  if (phase <= 0 || phase >= 1) return;
  const t = clamp(phase / CONTACT);
  const direction = Math.sign(target.x - origin.x) || 1;
  const decay = phase < CONTACT ? .54 + .46 * t : impact(phase);
  ctx.save();
  ctx.translate(mix(origin.x, target.x, t), mix(origin.y, target.y, t));
  ctx.scale(direction, 1);
  ctx.globalAlpha = decay;
  path(ctx, 'M-146-62-65-62 8 0-65 62-146 62-70 0Z M-110-30-37-30-2 0-37 30-110 30-73 0Z', '#b4874d6b', '#f3cd84', 5);
  ctx.restore();
}

function chargeBraid(ctx, point, phase, direction) {
  if (phase >= CONTACT || phase <= 0) return;
  const t = phase / CONTACT;
  ctx.save();
  ctx.globalAlpha = .9 * t;
  for (let i = 0; i < 3; i++) {
    const angle = t * TAU * .77 + i * TAU / 3;
    const x = point.x + direction * (48 + Math.cos(angle) * 37);
    const y = point.y + Math.sin(angle) * 34 - 20;
    path(ctx, 'M' + x + ' ' + y + 'l13-9-4 15 17-6', null, '#91d7e1', 4);
    strokeArc(ctx, point.x + direction * 45, point.y - 19, 43 - i * 7, 31 - i * 4, angle - 1.1, angle - .23, '#437a8c', 3);
  }
  ctx.restore();
}

function contactLabel(ctx, strike, point, elapsed, slot, count, label, color) {
  const fade = clamp((.43 - elapsed) / .15);
  if (!fade) return;
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = (strike.lethal ? '800 45px' : '750 37px') + ' system-ui, sans-serif';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 7;
  ctx.strokeStyle = '#203a33';
  ctx.fillStyle = color;
  const x = clamp((point.x + (slot - (count - 1) / 2) * 97 - 250) / 700) * 700 + 250;
  const y = Math.max(228, point.y - 99 - (reducedMotion.matches ? 0 : Math.min(.3, elapsed) * 55) - slot % 2 * 27);
  ctx.strokeText(label, x, y);
  ctx.fillText(label, x, y);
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
    const era = state.ferryEra;
    const next = mode + evening + gateOpen + (era ? era.shore + era.repaired + era.captain : '');
    if (next !== key) {
      scenery(painted, mode, evening, reflection, gateOpen, era);
      key = next;
    }
    const ctx = context;
    ctx.drawImage(backdrop, 0, 0);
    if (state.party) {
      waterLight(ctx, time);
      requestAnimationFrame(frame);
      return;
    }
    const front = state.opening ? 546 : 523;
    const left = state.opening ? 839 : 322;
    const right = 853;
    const events = state.events ?? [];
    const progress = state.progress ?? 1;
    const strikes = state.score?.strikes ?? [];
    const activeStrikes = strikes.filter(strike => progress >= strike.start && progress < 1).map(strike => ({
      ...strike, phase: contactPhase(strike, progress, reducedMotion.matches),
    }));
    const nextStrike = (side, effects) => [...activeStrikes].reverse().find(strike =>
      strike.side === side && strike.phase < 1 && effects.includes(strike.hits[0]?.effect));
    const supportProgress = reducedMotion.matches ? (progress >= .12 && progress < .37 ? .47 : 1) : progress;
    const gust = events.some(event => event.type === 'gale') ? 1 - progress : 0;
    const cropAction = activeStrikes.find(strike => strike.event?.type === 'crop');
    const gulpAction = nextStrike('foe', ['gulp']);
    const bitePhase = cropAction?.phase ?? gulpAction?.phase ?? 0;
    const gulpHit = gulpAction?.hits[0];
    const crop = state.encounter === 'toad' ? battle?.crop ?? 2 : null;
    const cropPoints = [{ x: 548, y: front + 28 }, { x: 637, y: front + 37 }];
    const leave = battle?.reason === 'fled' ? .4 + progress * .6 : 0;
    const roar = events.some(event => event.type === 'return') ? actionArc(supportProgress) * 3 : 0;
    const poses = { you: 0, foe: 0 };
    const struck = { you: 0, foe: 0 };
    const fallen = { you: null, foe: null };
    const unitHits = new Map();
    for (const strike of activeStrikes) {
      const hit = strike.hits[0];
      if (!hit) continue;
      const side = otherSide(hit.side);
      if (hit.target === 'body') {
        if (strike.lethal && strike.phase >= CONTACT) fallen[side] = strike.at;
        if (strike.amount && !reducedMotion.matches) {
          struck[side] = Math.max(struck[side], (strike.heavy ? 1 : .57) * impact(strike.phase));
        }
      } else if (strike.amount && strike.phase >= CONTACT) {
        unitHits.set(hit.target, strike);
      }
    }
    if (!reducedMotion.matches) {
      for (const side of ['you', 'foe']) {
        const attack = nextStrike(side, ['sword', 'needle', 'hammer']);
        if (attack) poses[side] = attackPose(attack.phase);
      }
    }
    const guard = battle?.foe.units.find(unit => unit.kind === 'guard');
    const charged = battle && battle.foe.intent?.due === battle.turn + 1 && !battle.foe.intent.broken;
    const recently = (type, id) => id != null && events.some(event => event.type === type && (event.unit === id || event.target === id));
    const showGuard = (state.encounter === 'reedscreen' || state.rivalGuard || state.journeyGuard) && (!battle || guard?.hp || recently('hit', guard?.id));
    const guardMoves = recently('intercept', guard?.id) || events.some(event => event.effect === 'guard');
    const guardRecoil = reducedMotion.matches ? 0 : 24 * impact(unitHits.get(guard?.id)?.phase ?? 0);
    const guardAction = activeStrikes.find(strike => strike.hits.some(hit =>
      hit.from === guard?.id || hit.target === guard?.id));
    const guardPose = guardMoves && !reducedMotion.matches ? actionArc(guardAction?.phase ?? 0) : 0;
    const guardX = right - 139 - guardPose * 35 + guardRecoil;
    if (['ferry','trial','valley'].includes(mode)) waterLight(ctx, time);
    const random = rng(35);
    for (let i=0;i<15;i++) {
      const x=(random()*W+time*(5+i%3)*1.8)%W;
      const y=178+random()*435+Math.sin(time+i)*6;
      oval(ctx,x,y,.75+random()*1.2,.7+random(),'rgba(236,221,155,.42)');
    }
    if (mode==='valley' && crop === null) orchid(ctx, 626, front+14, 1.1);
    if (crop !== null) {
      cropPoints.forEach(({ x, y }, index) => {
        const struck = events.some(event => event.type === 'crop' && index === event.remaining);
        seedling(ctx, x, y, index < crop || (struck && bitePhase < CONTACT),
          !reducedMotion.matches && struck && bitePhase >= CONTACT ? -.3 * impact(bitePhase) : 0);
      });
    }
    if (mode==='home') {
      relicBox(ctx, 513, front+34, 1.28, 0);
      path(ctx,'M602 525L750 523 775 557 617 561Z','#4c6250','#96926a',2);
      path(ctx,'M616 536L735 533 753 550 626 553Z',null,'#b9a371',1);
      path(ctx,'M668 523Q663 514 672 505L689 505Q701 515 693 523Z','#a89462','#d1b979',2);
    }
    const emphasis = activeStrikes.findLast(strike => (strike.lethal || strike.hits[0]?.effect === 'hammer' ||
      strike.hits[0]?.effect === 'skyBolt' || strike.hits[0]?.effect === 'quake') && strike.phase >= CONTACT);
    const shake = reducedMotion.matches || !emphasis ? 0 :
      Math.sin((progress - emphasis.at) * 66) * impact(emphasis.phase) * 4;
    const opacity = side => {
      if (battle?.[side].hp !== 0) return 1;
      if (fallen[side] === null) return progress >= 1 ? .39 : 1;
      return 1 - .61 * clamp((progress - fallen[side] - .035) * 3.1);
    };
    ctx.save();
    ctx.translate(shake, 0);
    ctx.globalAlpha = opacity('you');
    const weapon = {};
    const gestures = {};
    if (!reducedMotion.matches) for (const side of ['you','foe']) {
      const strike = nextStrike(side, ['sigil', 'lightning', 'thorn', 'poisonBurst', 'recoil', 'ember', 'frost']);
      const support = events.find(event => event.side === side && ['summon', 'recall', 'return', 'volts', 'sigil', 'poisonMark', 'cleanse', 'recoilReady'].includes(event.type));
      const active = strike?.hits[0]?.effect ?? support?.type;
      const kind = ({ sigil:'paper', lightning:'thunder', volts:'thunder', thorn:'venom', poisonMark:'venom', poisonBurst:'venom',
        cleanse:'venom', ember:'venom', frost:'frost', summon:'summon', recall:'summon', return:'summon', recoil:'guard', recoilReady:'guard' })[active];
      const amount = strike ? actionArc(strike.phase) : actionArc(supportProgress);
      if (kind && amount > .1) {
        const effectPhase = strike?.phase ?? supportProgress;
        const angle = ({ paper:-1.24, thunder:-1.81, venom:-.37, frost:-.15, summon:-.79, guard:.05 })[kind] +
          (effectPhase >= CONTACT ? .27 : -.19);
        gestures[side] = { kind, angle, amount };
      }
      if (strikes.some(strike => strike.event?.type === 'frostStop' && strike.side === side)) {
        gestures[side] = { kind:'locked', angle:-.98, amount:1 };
      }
    }
    const body = {
      you: { x:left + 19 * Math.max(0, poses.you) - 22 * struck.you, y:front - 108 },
      foe: { x:right - 17 * Math.max(0, poses.foe) + 21 * struck.foe, y:front - 103 },
    };
    const ascending = state.promotion === 'carryLamp' || state.promotion === 'openGate';
    const rise = ascending ? 72 * (reducedMotion.matches ? 1 : state.ceremony) : 0;
    if (ascending) {
      for (let i = 0; i < 3; i++) strokeArc(ctx, left+22, front+13-i*21, 62+i*13, 14+i*6, 0, TAU,'#e5edc7ca',3);
    }
    weapon.you = person(ctx,left,front+27-rise,state.opening?1.52:1.37,1,'you',poses.you,time,struck.you,gestures.you);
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
    if (state.tideVictory) {
      const lift = reducedMotion.matches ? 0 : (1 - state.ceremony) * 24;
      skyLantern(ctx,left + 82,front - 22 + lift,1.14,true);
      for (let ring = 0; ring < 3; ring++) {
        strokeArc(ctx,left + 82,front + 34,56 + ring * 31,9 + ring * 6,0,TAU,'#ecdda89a',2);
      }
    }
    if (state.opening) {
      relicBox(ctx, 939, front+28, 1.17, Math.sin(time*3)*.6);
      for (let i=0;i<3;i++) bee(ctx, 915+i*27+Math.sin(time*1.9+i)*8, front-69+Math.cos(time*2+i)*16, time,i);
      crane(ctx, 1045, 304, .67, time, 0, 0);
    } else if (state.encounter) {
      ctx.globalAlpha = opacity('foe');
      if (['moss', 'schoolMoss'].includes(state.encounter)) golem(ctx, right, front + 24, -1, poses.foe);
      else if (state.encounter === 'crane') crane(ctx, right + struck.foe * 21,front+10+struck.foe*8,1.36,time,gust,leave);
      else if (state.encounter === 'reedscreen') weapon.foe = person(ctx,right,front+24,1.2,-1,'wind',poses.foe,time,struck.foe,gestures.foe);
      else if (state.encounter === 'furnace') furnace(ctx,right + struck.foe * 12,front+27,poses.foe,charged ? 1 : 0,battle?.foe.enraged);
      else if (state.encounter === 'kiln') golem(ctx,right,front+20,-1,poses.foe);
      else if (Object.hasOwn(frontierScenes,state.journeyEnemy)) frontierEnemy(ctx,state.journeyEnemy,right + struck.foe*17,front+24,poses.foe);
      else if (Object.hasOwn(heavenlyScenes,mode)) heavenlyFoe(ctx,mode,right,front+24,poses.foe,time);
      else if (state.journeyEnemy) journeyEnemy(ctx, state.journeyEnemy, right + struck.foe * 17, front + 24, poses.foe);
      else if (state.encounter !== 'toad') weapon.foe = person(ctx,right,front+24,1.31,-1,'rival',poses.foe,time,struck.foe,gestures.foe);
      ctx.globalAlpha = 1;
    } else if (!['home','fen','ridge','star','marsh','stars'].includes(mode)) {
      person(ctx, 902, front+22, .88, -1, 'rival', 0, time);
    }
    const unitPositions = {};
    if (showGuard) {
      ctx.globalAlpha = guard?.hp === 0 && unitHits.has(guard.id) ? 1 - clamp((progress - unitHits.get(guard.id).at) * 3) : 1;
      reedGuard(ctx, guardX, front + 28, guardPose,
        Boolean(guard && (guard.openUntil >= battle.turn || guard.stunUntil === battle.turn)));
      ctx.globalAlpha = 1;
      if (guard) unitPositions[guard.id] = { x: guardX, y: front - 37 };
    }
    if (battle) {
      if (battle.objective?.lamp != null) skyLantern(ctx, 569, front + 7, 1.25, battle.objective.lamp > 0);
      for (const side of ['you','foe']) {
        if (battle.rules >= 11) {
          const snapshot = battle.history?.at(-1)?.before?.[side];
          const landed = strikes.filter(strike => strike.hits[0]?.side !== side && progress >= strike.at);
          const mark = landed.find(strike => strike.elements?.some(event => event.type === 'frostMark'));
          const broke = landed.some(strike => strike.elements?.some(event => ['frostBreak', 'frostThaw'].includes(event.type)));
          if (!broke && (snapshot?.frost?.shell >= battle.turn || mark || progress === 1 && battle[side].frost?.shell >= battle.turn)) {
            frostShell(ctx, body[side], mark && !reducedMotion.matches ? .45 + .55 * clamp((progress - mark.at) * 6) : 1, .92);
          }
          const heat = landed.some(strike => strike.elements?.some(event => event.type === 'burnMark'));
          const quenched = landed.some(strike => strike.elements?.some(event => event.type === 'burnGone') ||
            strike.milestone?.type === 'burnTick' && !strike.milestone.status.burn);
          if (!quenched && (snapshot?.burn || heat || progress === 1 && battle[side].burn)) {
            for (let i = 0; i < 5; i++) {
              const rise = reducedMotion.matches ? i * 9 : (time * 24 + i * 13) % 59;
              oval(ctx, body[side].x + (i - 2) * 15, front + 20 - rise, 4.1, 2.5, i % 2 ? '#ed8d52' : '#9a5a7a', -.5);
            }
          }
        }
        const toxin = battle[side].poison;
        if (toxin && (!strikes.some(strike => strike.event?.type === 'poisonMark' && strike.side !== side && progress < strike.at))) {
          ctx.save();
          ctx.translate(body[side].x, front + 25);
          for (let i = 0; i < toxin.layers; i++) {
            const x = 24 * (i - (toxin.layers - 1) * .5);
            path(ctx, 'M' + x + ' -9q-9 8 0 15q9-7 0-15Z', '#612e58', '#9aca92', 2.8);
          }
          ctx.restore();
        }
        const breaking = strikes.find(strike => strike.wards.some(row => row.type === 'shatter' && row.side === side));
        if (battle[side].shield || (breaking && progress < breaking.at)) {
          mirroredWard(ctx, body[side], side === 'you' ? -1 : 1);
        }
      }
      if (battle.you.units.some(unit=>unit.kind==='bee')) relicBox(ctx,left-115,front+11,1,roar);
      for (const side of ['you','foe']) {
        const units=battle[side].units;
        const home=side==='you'?left:right;
        const target=side==='you'?right:left;
        const direction=Math.sign(target-home);
        units.forEach((unit,index)=>{
          const dealt = unitHits.get(unit.id);
          const recentlyHit = strikes.some(strike => strike.hits[0]?.target === unit.id);
          if (unit.hp<=0 && (!recentlyHit || progress>=1)) return;
          if (unit.returnAt>battle.turn && !events.some(event=>event.type==='recall'&&event.side===side&&progress<.3)) return;
          if (unit.kind === 'guard') return;
          if (unit.kind==='stone') {
            const advance = !reducedMotion.matches && recently('intercept', unit.id) ? actionArc((activeStrikes.find(strike => strike.hits[0]?.target === unit.id)?.phase ?? 1)) * 53 : 0;
            const x=home+(105 + advance - (dealt && !reducedMotion.matches ? 26 * impact(dealt.phase) : 0))*direction;
            const y=front+25;
            unitPositions[unit.id]={x,y:y-52};
            const swing = activeStrikes.find(strike => strike.hits.some(hit => hit.from === unit.id));
            golem(ctx,x,y,direction,reducedMotion.matches ? 0 : attackPose(swing?.phase ?? 1));
            if (advance) strokeArc(ctx, x + direction * 24, y - 48, 27, 51, -Math.PI / 2, Math.PI / 2, '#d2d0a3', 3);
            return;
          }
          const attack = activeStrikes.find(strike => strike.hits.some(hit => hit.from === unit.id));
          const hit = attack?.hits.find(row => row.from === unit.id);
          const destination = unitPositions[hit?.target] ?? body[otherSide(side)];
          const orbit = .29 + index * .077;
          const phase = attack?.phase ?? 0;
          const approach = reducedMotion.matches ? 0 : phase < CONTACT ? clamp(phase / CONTACT) ** 1.9 : impact(phase);
          const caught = gulpHit?.target === unit.id;
          const plunge = hit && !caught && progress < 1 ? approach * (1 - orbit) : 0;
          const perch = events.some(event=>event.type==='recall'&&event.side===side) ? clamp(progress*3) :
            recently('return', unit.id) ? clamp(1-progress*4) : 0;
          const idleX = home + (target - home) * orbit + Math.sin(time * 6 + index * 2) * 12 - perch * 300 * direction;
          const idleY = front - 128 + index * 31 + Math.cos(time * 7 + index * 2) * 10 + perch * 108;
          const chase = plunge / (1 - orbit);
          const x = mix(idleX, destination.x - direction * (9 + index * 4), chase) -
            (!reducedMotion.matches && caught ? 21 * impact(bitePhase) : 0);
          const y = mix(idleY, destination.y + (index - 1) * 15, chase) -
            (hit?.effect === 'split' ? Math.sin(chase * Math.PI) * 53 : 0);
          unitPositions[unit.id]={x,y};
          ctx.globalAlpha = unit.hp > 0 || !dealt ? 1 : 1 - clamp((progress - dealt.at) * 3);
          if ((perch || attack) && !reducedMotion.matches && (perch || phase < CONTACT)) {
            ctx.save();
            ctx.globalAlpha = Math.max(chase, perch) * .88;
            const arc = index % 2 ? 27 : -28;
            path(ctx, 'M' + (x - direction * (45 + index * 8)) + ' ' + (y + arc) + 'Q' +
              (x - direction * 12) + ' ' + (y + arc * .8) + ' ' + x + ' ' + y, null, '#a7692e', 6);
            strokeArc(ctx, x - direction * 16, y + arc * .22, 21, 11, .28, 4.6, '#f1cb73', 3.3);
            ctx.restore();
          }
          bee(ctx,x,y,time,index);
          ctx.globalAlpha=1;
        });
      }
    }
    let toadX = right;
    if (crop !== null) {
      const plant = cropAction && cropPoints[crop];
      const target = plant ? { x: plant.x, y: plant.y - 32 } : unitPositions[gulpHit?.target];
      const moving = target && !reducedMotion.matches;
      const crouch = moving && bitePhase < CONTACT ? actionArc(bitePhase / CONTACT) : 0;
      const leap = moving ? bitePhase < CONTACT ? clamp((bitePhase - .15) / (CONTACT - .15)) : impact(bitePhase) : 0;
      toadX = right + struck.foe * 18 + (target ? (target.x + 115 - right) * leap : 0) + crouch * 14;
      const y = front + 24 - leap * 23 - struck.foe * 8;
      ctx.globalAlpha = opacity('foe');
      body.foe = { x:toadX - 37, y:y - 41 };
      toad(ctx, toadX, y, 1.45, crouch, leap);
      ctx.globalAlpha = 1;
      if (target) toadAttack(ctx, bitePhase, { x: toadX - 73, y: y - 33 }, target, plant ? 'crop' : 'unit');
    }
    if (battle) {
      const targetFor = hit => hit.target === 'body' ? body[otherSide(hit.side)] :
        unitPositions[hit.target] ?? body[otherSide(hit.side)];
      const pet = battle.treasure?.pet;
      if (pet) {
        const leap = nextStrike('you', ['pet']);
        const hit = leap?.hits[0];
        const target = hit ? targetFor(hit) : null;
        const phase = leap?.phase ?? 0;
        const launch = !target || reducedMotion.matches ? 0 : phase < CONTACT ?
          clamp((phase - .084) / (CONTACT - .084)) ** 1.12 : 1 - (3 - 2 * clamp((phase - CONTACT) / .58)) *
          clamp((phase - CONTACT) / .58) ** 2;
        const ground = front + 21;
        const home = { x:left - 108, y:ground - (pet === 'hawk' ? 146 : 0) };
        const x = mix(home.x, (target?.x ?? home.x) - (pet === 'fox' ? 46 : 21), launch);
        const y = mix(home.y, (target?.y ?? home.y) + (pet === 'fox' ? 41 : 22), launch) - Math.sin(launch * Math.PI) * 96;
        const crouch = phase > 0 && phase < .118 ? Math.sin(Math.PI * phase / .118) : 0;
        if (pet === 'fox') {
          oval(ctx, x - 3, ground + 3, 43 - launch * 23, 7 - launch * 3, '#162e2a66');
          whiteFox(ctx, x, y - 11, launch, phase >= CONTACT ? actionArc((phase - CONTACT) / .55) : 0, crouch, time);
          dust(ctx, home.x, ground, phase - .21, 1);
        } else {
          battlePet(ctx, pet, x, y, .51, Boolean(leap) && phase < 1);
        }
      }

      for (const event of state.score?.support ?? []) {
        const facing = event.side === 'you' ? 1 : -1;
        const fromX = body[event.side]?.x ?? left;
        if (event.type === 'sigil' && event.amount === undefined) {
          talismanArt(ctx, body[event.side], body[otherSide(event.side)], supportProgress, false);
        } else if (event.type === 'volts') {
          chargeBraid(ctx, body[event.side], Math.min(supportProgress * .74, .379), facing);
        } else if (event.type === 'recoilReady' && supportProgress > .1 && supportProgress < .72) {
          stoneArt(ctx, body[otherSide(event.side)], { x:fromX + facing * 47 }, front + 15, CONTACT + supportProgress * .32, false, true);
        } else if (!['sigil'].includes(event.type)) {
          castEffect(ctx, event, supportProgress, fromX, body[otherSide(event.side)].x, front + 23, unitPositions);
        }
        if (supportProgress > .10 && supportProgress < .46 &&
            ((event.type === 'qi' && event.amount > 0) || event.type === 'dry' || event.type === 'sealed')) {
          ctx.save();
          ctx.globalAlpha = Math.sin((supportProgress - .10) / .36 * Math.PI) * .83;
          const breath = event.type === 'qi';
          strokeArc(ctx, fromX, front + 21, breath ? 55 : 27, 12, .1, TAU-.1, breath ? '#bbe4bc' : '#d6b084', 2.5);
          if (breath) {
            for (let i = 0; i < 3; i++) strokeArc(ctx, fromX + facing * i * 9,
              front - 29 - i * 21 - supportProgress * 40, 31 + i * 4, 10, Math.PI, TAU-.24, '#cee9c0', 2.5);
          } else {
            oval(ctx, fromX, front - 87, 6, 6, '#947a61');
            strokeArc(ctx, fromX, front - 87, 12, 12, .34, TAU-.85, '#efd9ac', 2);
          }
          ctx.restore();
        }
      }

      const descriptions = { you: [], foe: [] };
      for (const strike of strikes) {
        if (!strike.side) continue;
        if (strike.amount || strike.wards.length || strike.event?.timing === 'heal' || strike.event?.metric === 'heal') {
          descriptions[strike.side].push(strike);
        }
      }
      for (const strike of activeStrikes) {
        const { phase } = strike;
        if (!strike.side || phase <= 0) continue;
        const hit = strike.hits[0];
        const side = strike.side;
        const defender = otherSide(side);
        const direction = side === 'you' ? 1 : -1;
        const target = hit ? targetFor(hit) : body[strike.wards.length || strike.event?.type === 'poisonMark' ? defender : side];
        const from = (hit?.from != null ? unitPositions[hit.from] : weapon[side]) ?? body[side];
        const wall = { x:target.x - direction * 63, y:target.y + 3 };
        const touch = strike.wards.length ? wall : target;
        const effect = hit?.effect ?? strike.event?.type;
        const type = strike.assist?.treasureId;
        const blade = effect === 'sword' || effect === 'needle' || ['swordKnot','swordShard','inkTwin'].includes(type);
        const thunder = ['lightning','skyBolt'].includes(effect) || type === 'swarmBell' || type === 'hawk';
        if (phase < 1) {
          const interceptor = hit?.intercept && battle[defender].units.find(unit => unit.id === hit.target)?.kind === 'stone';
          if (interceptor) stoneArt(ctx, body[side], touch, front + 14, phase, false, true);
          if (['echo','union','mandate','field','imprint','lineage'].includes(strike.assist?.power)) {
            castEffect(ctx, strike.assist, phase, body[side].x, target.x, target.y + 91, unitPositions);
          }
          if (blade) {
            const follows = effect === 'trinket';
            const origin = follows && strike.index > 0 ? { x:touch.x - direction * 137, y:touch.y + 21 } : from;
            bladeTravel(ctx, origin, touch, phase, hit.folded, effect === 'needle', follows);
          } else if (thunder) {
            if (effect !== 'skyBolt') chargeBraid(ctx, body[side], phase, direction);
            lightningContact(ctx, body[side], touch, phase);
          } else if (effect === 'sigil') {
            talismanArt(ctx, body[side], touch, phase, true);
          } else if (effect === 'recoil') {
            recoilArt(ctx, body[side], touch, phase);
          } else if (effect === 'ember' || effect === 'burnTick') {
            emberArt(ctx, from, touch, phase, strike.elements?.some(event => event.type === 'burnMark') ? 'burnMark' : effect);
          } else if (['frost', 'frostStop'].includes(effect)) {
            frostArt(ctx, from, touch, phase, strike.elements?.some(event => event.type === 'frostMark') ? 'frostMark' : effect);
          } else if (['poisonMark', 'poisonTick', 'poisonBloom', 'poisonBurst', 'thorn', 'cleanse'].includes(effect)) {
            venomArt(ctx, body[side], touch, phase, effect, strike.milestone?.layers ?? strike.event?.layers ?? 2);
          } else if (['stone', 'quake', 'hammer'].includes(effect)) {
            if (!interceptor) stoneArt(ctx, body[side], touch, front + 22, phase, effect === 'quake', false);
            if (effect === 'stone' && phase < CONTACT) {
              const t = phase / CONTACT;
              ctx.save();
              ctx.globalAlpha = t * .88;
              for (let i = 0; i < 3; i++) {
                const x = mix(from.x, touch.x, Math.max(0, t - i * .13));
                const y = mix(from.y, touch.y + 64, t) - Math.sin(t * Math.PI) * (41 + i * 13);
                ctx.save(); ctx.translate(x, y); ctx.rotate(t * 2 - i);
                path(ctx, 'M-17 5-9-12 11-9 18 4 9 15Z', '#687d63', '#d7bd89', 3.3);
                ctx.restore();
              }
              ctx.restore();
            }
          } else if (['bee', 'split'].includes(effect)) {
            if (phase >= CONTACT && impact(phase)) {
              ctx.save();
              ctx.globalAlpha = impact(phase);
              for (const row of strike.hits) {
                const point = unitPositions[row.from] ?? touch;
                path(ctx, 'M' + (point.x - 11) + ' ' + (point.y + 7) + 'l20-13-5 22Z', '#f2c25d', '#a47138', 2);
                strokeArc(ctx, point.x, point.y, 22, 16, .4, 4.9, '#d99a42', 4.8);
                strokeArc(ctx, point.x, point.y, 18, 14, .4, 4.9, '#f3e0a3', 2.2);
              }
              ctx.restore();
            }
          } else if (effect === 'pet' && type === 'fox') {
            if (phase >= CONTACT && impact(phase)) {
              ctx.save(); ctx.translate(touch.x, touch.y); ctx.scale(direction, 1);
              ctx.globalAlpha = impact(phase);
              path(ctx, 'M-32 20Q-8-2 21-24M-24 27Q-2 4 30-15M-13 31Q6 8 34-3',
                null, '#e6f4d6', 3.1);
              ctx.restore();
            }
          } else if (hit && effect !== 'gulp' && strike.amount) {
            castEffect(ctx, hit, phase, from.x, target.x, hit.target === 'body' ? target.y + 92 : front + 23, unitPositions);
          }

          const fracture = strike.elements?.find(event => event.type === 'frostBreak' || event.type === 'burnGone');
          if (fracture) frostArt(ctx, from, target, phase, fracture.type);
          if (strike.wards.length) {
            const braced = strike.wards.some(row => row.type === 'block' && row.text.startsWith('回澜盾'));
            if (braced) stoneArt(ctx, body[side], wall, front + 14, phase, false, true);
            else mirrorContact(ctx, wall, phase, direction, strike.wards.some(row => row.type === 'shatter'));
          }
          if (strike.amount && phase >= CONTACT && (blade || thunder || type === 'fox')) {
            if (!reducedMotion.matches) {
              burst(ctx, target.x, target.y, phase, direction,
                effect === 'pet' ? '#c0efd5' : effect === 'trinket' ? '#a5d7ca' : '#ead190', strike.heavy);
            } else if (impact(phase)) {
              strokeArc(ctx, target.x, target.y, 22, 27, .3, 5.9, '#e9dfad', 3.6);
            }
            dust(ctx, target.x, front + 20, phase, direction);
          }
          if (strike.event?.timing === 'heal' || strike.event?.metric === 'heal') {
            ctx.save(); ctx.globalAlpha = impact(phase);
            strokeArc(ctx, target.x, target.y + 87, 44, 11, 0, TAU, '#c8edaf', 3);
            path(ctx, 'M' + (target.x - 10) + ' ' + (target.y + 26) + 'h20m-10-10v20', null, '#d2f1b2', 3.8);
            ctx.restore();
          }
        }
        const elapsed = progress - strike.at;
        if (elapsed < 0) continue;
        const healed = strike.event?.timing === 'heal' || strike.event?.metric === 'heal';
        const labels = descriptions[side];
        const slot = labels.findIndex(entry => entry.index === strike.index);
        const newest = labels.findLastIndex(entry => progress >= entry.at);
        if (slot < 0 || newest - slot >= 3) continue;
        const count = Math.min(labels.length, 3);
        const label = strike.amount ? '−' + strike.amount : healed ? '+' + strike.event.amount :
          strike.wards.some(row => row.type === 'shatter') ? '破' : '挡';
        const color = strike.amount ? (type === 'fox' ? '#e0f3d3' : effect === 'trinket' ? '#b6ebdb' : '#ffdfa4') : '#d2efbd';
        contactLabel(ctx, strike, target, elapsed, slot % 3, count, label, color);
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
