// scene-garden.js — Level 3: "The Moon Garden".
// A firefly garden under a rose arch; 12 small things disagree.

import {
  PANEL_W, PANEL_H, circle, ellipse, line, poly, verticalGradient, glow,
  starField, cloud, lantern, seededRandom, roundedRect,
} from './paint.js';

function flower(c, x, y, r, petal, centre = '#ffd97a') {
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ellipse(c, x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, r * 0.62, r * 0.42, petal, a);
  }
  circle(c, x, y, r * 0.42, centre);
}

function leafCluster(c, x, y, seed, count = 9, spread = 30) {
  const rnd = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const a = rnd() * Math.PI * 2, d = rnd() * spread;
    ellipse(c, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.7, 11, 6,
      i % 3 ? '#2e6e4d' : '#3f8a5d', a);
  }
}

function paintSky(c, on) {
  c.fillStyle = verticalGradient(c, 0, 350, [
    [0, '#16264d'], [0.55, '#274a63'], [1, '#3f7a72'],
  ]);
  c.fillRect(0, 0, PANEL_W, 352);
  starField(c, 71, 110, PANEL_W, 240, '#e8f4ff');
  glow(c, 522, 64, 78, 'rgba(220,240,255,0.32)');
  circle(c, 522, 64, 30, '#f4f0dc');
  circle(c, 512, 54, 6, '#ddd6ba');
  circle(c, 532, 76, 4.5, '#ddd6ba');
  cloud(c, 330, 70, 0.8, 'rgba(30,52,84,0.75)');
  cloud(c, 150, 52, 0.65, 'rgba(30,52,84,0.65)');
  // distant hedge
  c.fillStyle = '#1d4238';
  for (let x = -10; x < PANEL_W + 30; x += 44) circle(c, x, 322, 34, '#1d4238');
  c.fillRect(0, 322, PANEL_W, 34);
}

function paintFenceAndTrees(c, on) {
  // picket fence
  for (let x = 8; x < PANEL_W - 10; x += 34) {
    if (on('fence-picket') && x === 452) continue;
    c.fillStyle = '#7a8a94';
    poly(c, [[x, 292], [x + 9, 280], [x + 18, 292], [x + 18, 348], [x, 348]], '#7a8a94');
    c.fillStyle = 'rgba(255,255,255,0.14)';
    c.fillRect(x + 2, 292, 4, 56);
  }
  c.fillStyle = '#647680';
  c.fillRect(0, 306, PANEL_W, 7);
  c.fillRect(0, 332, PANEL_W, 7);
  // owl tree, left
  poly(c, [[44, 352], [58, 200], [74, 200], [86, 352]], '#3a2c34');
  line(c, 66, 214, 150, 168, '#3a2c34', 13);
  line(c, 62, 240, 14, 206, '#3a2c34', 10);
  leafCluster(c, 62, 150, 5, 16, 52);
  leafCluster(c, 120, 118, 9, 12, 42);
  leafCluster(c, 24, 196, 13, 10, 36);
  // the owl on its branch
  ellipse(c, 128, 146, 17, 22, '#8a6a52');
  ellipse(c, 128, 154, 11, 14, '#c9a87e');
  circle(c, 128, 126, 15, '#9a7a5c');
  poly(c, [[115, 116], [118, 104], [124, 114]], '#8a6a52');
  poly(c, [[132, 114], [138, 104], [141, 116]], '#8a6a52');
  if (on('owl-eyes')) {
    line(c, 118, 126, 126, 126, '#33241a', 2.6);
    line(c, 131, 126, 139, 126, '#33241a', 2.6);
  } else {
    circle(c, 122, 126, 5.5, '#fff4d6');
    circle(c, 135, 126, 5.5, '#fff4d6');
    circle(c, 122, 126, 2.8, '#241a2e');
    circle(c, 135, 126, 2.8, '#241a2e');
  }
  poly(c, [[124, 133], [132, 133], [128, 139]], '#e8a84d');
  // apple tree, right
  poly(c, [[496, 352], [506, 226], [522, 226], [532, 352]], '#3a2c34');
  line(c, 514, 244, 462, 196, '#3a2c34', 11);
  line(c, 516, 232, 562, 190, '#3a2c34', 10);
  leafCluster(c, 514, 158, 21, 20, 62);
  leafCluster(c, 458, 192, 25, 11, 38);
  leafCluster(c, 564, 196, 29, 11, 36);
  const apples = [[470, 150], [492, 128], [522, 116], [548, 142], [506, 176], [540, 186], [462, 196]];
  apples.forEach(([x, y], i) => {
    const gold = i === 1 && on('apple-color');
    circle(c, x, y, 8, gold ? '#e8c94d' : '#c94f4f');
    circle(c, x - 2.5, y - 2.5, 2.4, 'rgba(255,255,255,0.65)');
    line(c, x, y - 8, x + 2, y - 13, '#4c3423', 2);
  });
}

function paintArch(c, on) {
  // rose arch, centre
  c.strokeStyle = '#5d6e5a';
  c.lineWidth = 9;
  c.beginPath();
  c.moveTo(226, 356);
  c.lineTo(226, 210);
  c.quadraticCurveTo(226, 108, 296, 104);
  c.quadraticCurveTo(366, 108, 366, 210);
  c.lineTo(366, 356);
  c.stroke();
  c.lineWidth = 4;
  for (let y = 150; y < 350; y += 34) {
    line(c, 214, y, 238, y - 16, '#4c5e4a', 4);
    line(c, 354, y - 16, 378, y, '#4c5e4a', 4);
  }
  leafCluster(c, 226, 190, 33, 13, 30);
  leafCluster(c, 366, 190, 37, 13, 30);
  leafCluster(c, 296, 104, 41, 15, 44);
  leafCluster(c, 240, 128, 43, 9, 26);
  leafCluster(c, 352, 128, 47, 9, 26);
  const roses = [[218, 168], [238, 216], [296, 92], [262, 112], [332, 112], [356, 168], [374, 222], [226, 268], [366, 268]];
  for (const [x, y] of roses) flower(c, x, y, 9, '#e87a9a', '#ffd97a');
  // hanging lanterns
  lantern(c, 252, 162, 0.85, true, '#ffd97a');
  lantern(c, 296, 140, 0.95, !on('arch-lantern'), '#ffb84d');
  lantern(c, 340, 162, 0.85, true, '#ffd97a');
  // brass star ornament on the left post
  if (!on('star-ornament')) {
    line(c, 226, 196, 226, 214, '#c9a24d', 2);
    c.fillStyle = '#e8c94d';
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const r = i % 2 ? 6 : 14;
      const x = 226 + Math.cos(a) * r, y = 228 + Math.sin(a) * r;
      i ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.closePath();
    c.fill();
  }
  // the great moth, drifting through the arch
  glow(c, 268, 258, 40, 'rgba(200,220,255,0.25)');
  ellipse(c, 250, 250, 19, 11, '#b8c9e8', -0.55);
  ellipse(c, 286, 250, 19, 11, '#b8c9e8', 0.55);
  ellipse(c, 254, 268, 13, 8, '#9ab0d8', 0.5);
  ellipse(c, 282, 268, 13, 8, '#9ab0d8', -0.5);
  if (!on('moth-spots')) {
    circle(c, 246, 246, 4.5, '#e87a9a');
    circle(c, 290, 246, 4.5, '#e87a9a');
  }
  ellipse(c, 268, 260, 5, 15, '#5d6e94');
  circle(c, 268, 243, 5.5, '#5d6e94');
  c.strokeStyle = '#5d6e94';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(265, 239); c.quadraticCurveTo(254, 226, 246, 228);
  c.moveTo(271, 239); c.quadraticCurveTo(282, 226, 290, 228);
  c.stroke();
}

function paintGround(c, on) {
  c.fillStyle = verticalGradient(c, 348, PANEL_H, [[0, '#2e6e52'], [1, '#1a4234']]);
  c.fillRect(0, 348, PANEL_W, PANEL_H - 348);
  const rnd = seededRandom(53);
  for (let i = 0; i < 240; i++) {
    const x = rnd() * PANEL_W, y = 356 + rnd() * 148;
    line(c, x, y, x + (rnd() - 0.5) * 6, y - 6 - rnd() * 7,
      rnd() > 0.5 ? 'rgba(90,190,130,0.5)' : 'rgba(40,120,84,0.6)', 1.8);
  }
  // stepping-stone path through the arch
  const stones = [[296, 368, 30], [288, 398, 38], [304, 432, 47], [290, 472, 58]];
  for (const [x, y, w] of stones) {
    ellipse(c, x, y, w, w * 0.34, '#8a94a4');
    ellipse(c, x - 4, y - 3, w * 0.82, w * 0.26, '#a4aebc');
  }
  // snail crossing the path
  ellipse(c, 252, 478, 20, 8, '#c9b896');
  circle(c, 270, 470, 5, '#c9b896');
  circle(c, 244, 464, 14, on('snail-shell') ? '#5da8c9' : '#e8875a');
  c.strokeStyle = 'rgba(90,50,30,0.65)';
  c.lineWidth = 2.4;
  c.beginPath();
  c.arc(244, 464, 9, 0.4, Math.PI * 1.9);
  c.stroke();
  c.beginPath();
  c.arc(244, 464, 4.5, 0.4, Math.PI * 1.9);
  c.stroke();
  line(c, 268, 466, 264, 454, '#c9b896', 2.4);
  line(c, 273, 466, 274, 454, '#c9b896', 2.4);
  circle(c, 264, 453, 2.4, '#33241a');
  circle(c, 274, 453, 2.4, '#33241a');
}

function paintBedsAndPond(c, on) {
  // flower beds
  ellipse(c, 138, 428, 118, 42, '#3a2c34');
  ellipse(c, 456, 428, 118, 42, '#3a2c34');
  leafCluster(c, 138, 420, 61, 16, 78);
  leafCluster(c, 456, 420, 67, 16, 78);
  const rnd = seededRandom(83);
  const petals = ['#e87a9a', '#b8a8e8', '#ffd97a', '#f2f0e4', '#e89a6a'];
  for (let i = 0; i < 26; i++) {
    const left = i < 13;
    const x = (left ? 138 : 456) + (rnd() - 0.5) * 190;
    const y = 420 + (rnd() - 0.5) * 52;
    flower(c, x, y, 7 + rnd() * 4, petals[i % petals.length]);
  }
  // the prize rose, front of the left bed
  line(c, 150, 438, 150, 414, '#2e6e4d', 4);
  flower(c, 150, 404, 17, on('prize-rose') ? '#ffd94d' : '#e84d7a', '#fff0c0');
  // pond, bottom left, with its frog
  ellipse(c, 104, 486, 96, 27, '#274a63');
  ellipse(c, 104, 483, 86, 22, '#356a8a');
  for (let i = 0; i < 8; i++) {
    c.globalAlpha = 0.35;
    line(c, 44 + i * 15, 478 + (i % 3) * 7, 58 + i * 15, 478 + (i % 3) * 7, '#bfe0f2', 2);
  }
  c.globalAlpha = 1;
  ellipse(c, 128, 480, 24, 9, '#3f8a5d');
  poly(c, [[128, 480], [150, 474], [150, 486]], '#356a8a');
  flower(c, 66, 478, 8, '#f2b8d0');
  if (!on('pond-frog')) {
    ellipse(c, 128, 468, 13, 10, '#5da868');
    circle(c, 120, 458, 5, '#5da868');
    circle(c, 136, 458, 5, '#5da868');
    circle(c, 120, 457, 2.4, '#241a2e');
    circle(c, 136, 457, 2.4, '#241a2e');
    c.beginPath();
    c.arc(128, 466, 7, Math.PI * 0.15, Math.PI * 0.85);
    c.strokeStyle = '#2e5e3a';
    c.lineWidth = 2;
    c.stroke();
  }
  // mushrooms, right foreground
  for (const [x, y, s] of [[508, 470, 1], [540, 482, 0.7], [482, 486, 0.55]]) {
    c.fillStyle = '#f2e4c8';
    c.fillRect(x - 6 * s, y - 16 * s, 12 * s, 18 * s);
    c.beginPath();
    c.arc(x, y - 14 * s, 20 * s, Math.PI, 0);
    c.closePath();
    c.fillStyle = '#c94f4f';
    c.fill();
    const spots = on('mushroom-spots') && s === 1 ? 2 : 5;
    const srnd = seededRandom(x);
    for (let i = 0; i < spots; i++) {
      circle(c, x + (srnd() - 0.5) * 26 * s, y - 20 * s - srnd() * 10 * s, 3.2 * s, '#fff4d6');
    }
  }
  // watering can by the path
  const can = on('watering-can') ? '#b45a41' : '#3f8a8a';
  roundedRect(c, 384, 446, 46, 36, 8);
  c.fillStyle = can;
  c.fill();
  poly(c, [[384, 456], [356, 438], [352, 448], [384, 470]], can);
  circle(c, 352, 443, 7, can);
  c.beginPath();
  c.arc(407, 444, 17, Math.PI, 0);
  c.strokeStyle = can;
  c.lineWidth = 6;
  c.stroke();
  glow(c, 407, 462, 26, 'rgba(255,255,255,0.12)');
}

function paintFireflies(c, on) {
  const rnd = seededRandom(101);
  for (let i = 0; i < 34; i++) {
    const x = 30 + rnd() * 530, y = 150 + rnd() * 300;
    glow(c, x, y, 10 + rnd() * 8, 'rgba(255,240,150,0.4)');
    circle(c, x, y, 2, '#fff6c0');
  }
  // one great firefly over the left bed
  if (!on('great-firefly')) {
    glow(c, 182, 300, 34, 'rgba(255,240,150,0.65)');
    ellipse(c, 182, 300, 7, 5, '#e8d98a');
    ellipse(c, 174, 293, 8, 4, 'rgba(230,240,255,0.75)', -0.6);
    ellipse(c, 190, 293, 8, 4, 'rgba(230,240,255,0.75)', 0.6);
    circle(c, 182, 301, 3.4, '#fff6c0');
  }
}

export const GARDEN = {
  id: 'garden',
  name: 'The Moon Garden',
  subtitle: 'Fireflies, roses and one patient frog',
  timeLimit: 270,
  diffs: [
    { id: 'owl-eyes', x: 128, y: 128, r: 29, label: 'the owl has closed its eyes' },
    { id: 'arch-lantern', x: 296, y: 140, r: 30, label: 'the arch lantern went out' },
    { id: 'apple-color', x: 492, y: 128, r: 28, label: 'one apple turned to gold' },
    { id: 'star-ornament', x: 226, y: 226, r: 28, label: 'the brass star is missing' },
    { id: 'moth-spots', x: 268, y: 252, r: 31, label: "the moth lost its pink wing spots" },
    { id: 'great-firefly', x: 182, y: 300, r: 29, label: 'the great firefly has flown off' },
    { id: 'fence-picket', x: 468, y: 314, r: 28, label: 'a fence picket is missing' },
    { id: 'prize-rose', x: 150, y: 404, r: 29, label: 'the prize rose changed colour' },
    { id: 'pond-frog', x: 128, y: 466, r: 29, label: 'the frog has hopped away' },
    { id: 'snail-shell', x: 248, y: 466, r: 29, label: "the snail's shell changed colour" },
    { id: 'watering-can', x: 398, y: 460, r: 30, label: 'the watering can changed colour' },
    { id: 'mushroom-spots', x: 508, y: 452, r: 29, label: 'the toadstool lost its spots' },
  ],
  paint(c, on) {
    paintSky(c, on);
    paintFenceAndTrees(c, on);
    paintArch(c, on);
    paintGround(c, on);
    paintBedsAndPond(c, on);
    paintFireflies(c, on);
  },
};
