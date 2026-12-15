// Painted scenery, silhouette sprites and effects are authored for this game.
const W = 1200;
const H = 650;
const paths = new Map();
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const TAU = Math.PI * 2;

function path(ctx, data, fill, stroke, width = 1) {
  if (!paths.has(data)) paths.set(data, new Path2D(data));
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
  ctx.fillStyle = gradient(ctx, Math.min(...coordinates.map(point => point[1])), y, [[0, color], [1, light]]);
  ctx.fill();
  ctx.clip();
  for (let j = 0; j < 230; j++) {
    const x = random() * W;
    const i = coordinates.findIndex(point => point[0] > x);
    if (i < 1) continue;
    const [a, b] = [coordinates[i - 1], coordinates[i]];
    const height = a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]);
    const top = height + (y - height) * random();
    const length = 12 + random() * 88;
    ctx.strokeStyle = j % 3 ? 'rgba(231,222,166,.072)' : 'rgba(6,35,37,.14)';
    ctx.lineWidth = .5 + random() * 3;
    ctx.beginPath(); ctx.moveTo(x, top); ctx.quadraticCurveTo(x - length * .24, top + length * .36, x - length * .67, top + length); ctx.stroke();
  }
  ctx.restore();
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

function scenery(ctx, mode, evening) {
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
  path(ctx, 'M0 426Q222 405 450 415Q560 398 709 419Q948 418 1200 405V597H0Z', gradient(ctx, 405, 590, [[0, 'rgba(169,182,141,.66)'], [.29, '#a0aa84'], [1, '#506b59']]));
  for (let i = 0; i < 420; i++) {
    const y = 421 + Math.pow(random(), 1.6) * 158;
    const x = random() * W;
    const length = 3 + random() * (13 + (y - 421) * .9);
    ctx.fillStyle = i % 4 ? 'rgba(229,221,167,.16)' : 'rgba(42,80,65,.20)';
    ctx.fillRect(x, y, length, .4 + random() * 1.5);
  }
  if (!valley) {
    boat(ctx, 824, 461, .88, true);
    boat(ctx, 661, 424, .27, true);
    boat(ctx, 1054, 439, .29, false);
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

function person(ctx, x, y, scale, flip, variant, pose, time) {
  const gold = variant === 'rival';
  const moving = reducedMotion.matches ? 0 : Math.sin(time * 4 + (gold ? 2 : 0));
  const cloth = gold ? '#926747' : '#92bea2';
  const light = gold ? '#c89866' : '#c4d6a9';
  const shade = gold ? '#403c30' : '#457d70';
  ctx.save(); ctx.translate(x, y); ctx.scale(scale * flip, scale);
  oval(ctx, 0, -1, 46, 9, 'rgba(18,38,30,.43)');
  ctx.translate(pose * 21, moving * 1.2);
  ctx.rotate(pose * .13);
  path(ctx, 'M-11 -111Q-45 -61 -54 -32L-79 -16Q-56 -20 -42 -32L-16 -56 4 -99Z', shade, '#233d36', 2.5);
  path(ctx, 'M-9 -95Q-31 -72 -47 -66L-74 -62Q-42 -51 -23 -66L8 -83Z', light, '#264942', 2);
  path(ctx, 'M-25 -46Q-28 -22 -36 -6L-51 -1Q-53 4 -42 6L-20 1 -7 -31 9 -24 18 -6 38 -2Q43 0 40 5L14 5 -5 -12Z', '#253d34', '#182e29', 2.7);
  path(ctx, 'M-18 -82Q-32 -60 -31 -45L-49 -14Q-27 -12 -12 -21L-1 -39 5 -14Q24 -9 41 -19L24 -58 20 -84Z', cloth, '#2b4b40', 2.2);
  path(ctx, 'M-17 -53L-28 -24 -39 -15 M-8 -52L-15 -25 M11 -47L23 -18 M18 -60L34 -24', null, shade, 2.7);
  path(ctx, 'M-23 -58Q-3 -52 23 -57L23 -50Q3 -45 -25 -52Z', gold ? '#474639' : '#304d43', '#e1c182', 1.6);
  path(ctx, 'M-17 -106Q-1 -113 10 -104L24 -94 19 -68Q3 -58 -18 -68L-27 -88Z', cloth, '#27443a', 2.2);
  path(ctx, 'M-11 -108Q2 -100 15 -97L2 -73 -7 -60 M-2 -111L10 -98 -11 -82', null, light, 3);
  path(ctx, 'M10 -101Q21 -102 29 -92L43 -78 38 -63Q31 -62 27 -71L12 -81 8 -94Z', cloth, '#345c4d', 2);
  path(ctx, 'M42 -78L52 -78 58 -74 55 -68 46 -67 39 -71Z', '#d8b884', '#534e40', 1.3);
  path(ctx, 'M-20 -102Q-37 -98 -39 -82L-34 -72 -23 -73 -15 -88Z', shade, '#29493f', 2);
  path(ctx, 'M-12 -117Q-17 -134 -6 -140Q11 -145 19 -134L20 -128 25 -123 19 -120 16 -113Q7 -109 1 -117L-3 -108Z', '#d6b889', '#303e33', 1.6);
  path(ctx, 'M-12 -116Q-22 -132 -12 -142Q-4 -151 8 -145Q20 -143 23 -133L13 -135 9 -125 4 -132Q0 -120 -12 -116Z', '#213832');
  path(ctx, 'M-12 -138Q-27 -156 -16 -158Q-4 -161 -2 -148L-2 -144Z', '#203730');
  path(ctx, 'M-24 -151L10 -154 M-19 -147L-7 -147', null, '#c6b174', 1.6);
  path(ctx, 'M15 -127L19 -128', null, '#44392f', 1.3);
  path(ctx, 'M43 -73L62 -68 M48 -69L70 -76', null, '#504b37', 4.5);
  path(ctx, 'M60 -70L115 -108 122 -108 116 -100 65 -67Z', '#c1ceae', '#526d5d', 1.2);
  path(ctx, 'M63 -70L115 -105', null, '#f6e6b5', 1.5);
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

function toad(ctx, x, y, scale) {
  ctx.save();ctx.translate(x, y);ctx.scale(scale, scale);
  oval(ctx, 0, 3, 75, 10, 'rgba(29,48,31,.54)');
  path(ctx, 'M-68 -17Q-65 -35 -46 -43Q-41 -71 -17 -69Q-4 -79 19 -65Q41 -73 57 -53L58 -32 79 -17 75 -5Q9 5 -60 -3Z', '#708160', '#31473a', 3);
  path(ctx, 'M-46 -32Q-30 -13 11 -15Q36 -14 56 -27Q45 -7 -5 -3Q-34 -3 -51 -12Z', '#a0a777');
  path(ctx, 'M-49 -24Q-17 -15 22 -19Q40 -20 56 -28 M-65 -9L-46 -11 M34 -8L67 -8', null, '#344a39', 2.6);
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

function castEffect(ctx, event, progress, fromX, toX, ground, unitPositions) {
  const alpha = Math.max(0, 1 - progress);
  if (!alpha) return;
  const touch = event.target === 'body' ? null : unitPositions[event.target];
  if (touch) toX = touch.x;
  const start = unitPositions[event.from];
  if (start) fromX = start.x;
  if (event.type === 'gale') {
    ctx.save(); ctx.globalAlpha = alpha * .8;ctx.lineWidth=3.4;
    for (let i=0;i<10;i++) {
      const x = 875 - progress * 600 - i * 17;
      const y = ground - 210 + i*20;
      ctx.strokeStyle = i%2 ? '#d3e3c2' : '#8fb9a5';
      ctx.beginPath();ctx.moveTo(x+150,y-24);ctx.quadraticCurveTo(x-290,y-49,x-20,y+31);ctx.quadraticCurveTo(x+70,y+53,x+84,y+19);ctx.stroke();
    }
    ctx.restore();
  }
  if (['shield','block'].includes(event.type)) {
    ctx.save();ctx.globalAlpha=alpha;
    path(ctx,'M0 0',null,null);
    ctx.beginPath();ctx.ellipse(fromX,ground-75,63+progress*10,87+progress*10,0,0,TAU);
    ctx.strokeStyle='#edcc82';ctx.lineWidth=4;ctx.stroke();
    ctx.strokeStyle='#9ec3a3';ctx.lineWidth=1.6;ctx.stroke();
    ctx.restore();
  }
  if (event.type !== 'hit' || event.amount <= 0) return;
  ctx.save();ctx.globalAlpha=alpha;
  const cy=touch ? touch.y : ground-93;
  const offset=event.effect==='bee' ? (event.from%4-1.5)*14 : 0;
  if (event.effect==='sword') {
    const point=fromX+(toX-fromX)*Math.min(1, progress*2.7);
    const direction=Math.sign(toX-fromX);
    ctx.beginPath();ctx.moveTo(point-direction*144,cy+53);ctx.quadraticCurveTo(point-direction*86,cy-54,point+direction*84,cy-37);ctx.quadraticCurveTo(point-direction*45,cy-10,point-direction*144,cy+53);
    ctx.fillStyle='#e7ecc6';ctx.fill();
  }
  if (event.effect==='lightning') {
    const trace='M'+(toX+42)+' 84 l-38 92 24 2 -60 111 38 -2 -22 102 74 -140 -40 12 47 -101Z';
    path(ctx,trace,'#f9d77f','#fff2b6',2);
  }
  for (let i=0;i<8;i++) {
    const rad=i*TAU/8+event.turn;
    oval(ctx, toX+offset+Math.cos(rad)*progress*37,cy+Math.sin(rad)*progress*37,3.4,1.6,'#efcb79',rad);
  }
  ctx.restore();
}

export function createScenery(canvas, getFrame) {
  const context = canvas.getContext('2d');
  const backdrop = document.createElement('canvas');
  backdrop.width = canvas.width = W;
  backdrop.height = canvas.height = H;
  const painted = backdrop.getContext('2d');
  let key = '';
  let last = 0;
  let fps = 60;
  function frame(now) {
    const state = getFrame(now);
    const battle = state.battle;
    const mode = state.place;
    const evening = state.year >= 56;
    const time = reducedMotion.matches ? 0 : now / 1000;
    if (now - last > 0 && now - last < 150) fps = fps * .96 + 1000 / (now-last) * .04;
    last = now;
    const next = mode + evening;
    if (next !== key) {
      scenery(painted, mode, evening);
      key = next;
    }
    const ctx = context;
    ctx.drawImage(backdrop, 0, 0);
    const front = state.opening ? 546 : 523;
    const left = state.opening ? 839 : 322;
    const right = 853;
    const events = state.events ?? [];
    const progress = state.progress ?? 1;
    const gust = events.some(event=>event.type==='gale') ? 1-progress : 0;
    const leave = battle?.reason === 'fled' ? .4 + progress * .6 : 0;
    const roar = events.some(event=>event.type==='return') ? Math.sin(progress * 55) * (1-progress) * 5 : 0;
    const poses = { you: 0, foe: 0 };
    for (const event of events) if (event.effect === 'sword') poses[event.side] = Math.sin(progress*Math.PI);
    const random = rng(35);
    for (let i=0;i<31;i++) {
      const x=(random()*W+time*(5+i%3)*1.8)%W;
      const y=178+random()*435+Math.sin(time+i)*6;
      oval(ctx,x,y,.75+random()*1.2,.7+random(),'rgba(236,221,155,.42)');
    }
    if (mode==='valley') orchid(ctx, 626, front+14, 1.1);
    if (mode==='home') {
      relicBox(ctx, 513, front+34, 1.28, 0);
      path(ctx,'M602 525L750 523 775 557 617 561Z','#4c6250','#96926a',2);
      path(ctx,'M616 536L735 533 753 550 626 553Z',null,'#b9a371',1);
      path(ctx,'M668 523Q663 514 672 505L689 505Q701 515 693 523Z','#a89462','#d1b979',2);
    }
    ctx.globalAlpha = battle?.you.hp === 0 ? .35 : 1;
    person(ctx,left,front+27,state.opening?1.52:1.24,1,'you',poses.you,time);
    ctx.globalAlpha = 1;
    if (state.opening) {
      relicBox(ctx, 939, front+28, 1.17, Math.sin(time*3)*.6);
      for (let i=0;i<3;i++) bee(ctx, 915+i*27+Math.sin(time*1.9+i)*8, front-69+Math.cos(time*2+i)*16, time,i);
      crane(ctx, 1045, 304, .67, time, 0, 0);
    } else if (state.encounter) {
      ctx.globalAlpha = battle?.foe.hp === 0 ? .38 : 1;
      if (state.encounter === 'crane') crane(ctx, right,front+10,1.36,time,gust,leave);
      else if (state.encounter === 'toad') toad(ctx,right,front+24,1.45);
      else if (state.encounter === 'kiln') golem(ctx,right,front+20,-1,poses.foe);
      else person(ctx,right,front+24,1.19,-1,'rival',poses.foe,time);
      ctx.globalAlpha = 1;
    } else if (mode !== 'home') {
      person(ctx, 902, front+22, .88, -1, 'rival', 0, time);
    }
    const unitPositions = {};
    if (battle) {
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
          if (unit.kind==='stone') {
            const x=home+105*direction;
            const y=front+25;
            unitPositions[unit.id]={x,y:y-52};
            golem(ctx,x,y,direction,Math.sin(progress*Math.PI));
            return;
          }
          const hit=events.some(event=>event.from===unit.id);
          const charge=hit?Math.sin(Math.min(1,progress*1.1)*Math.PI)*.63:0;
          const perch=events.some(event=>event.type==='recall'&&event.side===side)?Math.min(1,progress*3):0;
          const x=home+(target-home)*(.32+index*.083+charge)+Math.sin(time*6+index*2)*20 - perch*360*direction;
          const y=front-128+index*32+Math.cos(time*7+index*2)*12+perch*120;
          unitPositions[unit.id]={x,y};
          ctx.globalAlpha=unit.hp>0?1:1-progress;
          bee(ctx,x,y,time,index);
          ctx.globalAlpha=1;
        });
      }
      const totals={you:0,foe:0};
      for (const event of events) {
        castEffect(ctx,event,progress,event.side==='you'?left:right,event.side==='you'?right:left,front+23,unitPositions);
        if (event.target==='body' && event.type==='hit') totals[event.side]+=event.amount;
      }
      for (const side of ['you','foe']) {
        if (!totals[side] || progress >= 1) continue;
        ctx.globalAlpha=1-progress*.9;ctx.fillStyle='#ffde91';ctx.font='bold 32px Georgia';ctx.textAlign='center';
        ctx.fillText('−'+totals[side],side==='you'?right:left,front-179-progress*38);
        ctx.globalAlpha=1;
      }
    }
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
