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

function person(ctx, x, y, scale, flip, variant, pose, time, recoil = 0) {
  const gold = variant === 'rival';
  const wind = variant === 'wind';
  const moving = reducedMotion.matches ? 0 : Math.sin(time * 4 + (gold ? 2 : 0));
  const cloth = wind ? '#77969a' : gold ? '#926747' : '#92bea2';
  const light = wind ? '#b4cfc1' : gold ? '#c89866' : '#c4d6a9';
  const shade = wind ? '#355a59' : gold ? '#403c30' : '#457d70';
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
    const time = reducedMotion.matches ? 0 : (state.paused ? state.time : now) / 1000;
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
    const showGuard = (state.encounter === 'reedscreen' || state.rivalGuard) && (!battle || guard?.hp || recently('hit', guard?.id));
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
    person(ctx,left,front+27,state.opening?1.52:1.24,1,'you',poses.you,time,struck.you);
    ctx.globalAlpha = 1;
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
      else if (state.encounter !== 'toad') person(ctx,right,front+24,1.19,-1,'rival',poses.foe,time,struck.foe);
      ctx.globalAlpha = 1;
    } else if (mode !== 'home') {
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
