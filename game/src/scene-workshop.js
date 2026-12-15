// scene-workshop.js — Level 2: "The Clockmaker's Workshop".
// A warm interior of gears, jars and blueprints; 12 details disagree.

import {
  PANEL_W, PANEL_H, circle, ellipse, line, poly, verticalGradient, glow,
  starField, litWindow, text, seededRandom, roundedRect,
} from './paint.js';

function gear(c, x, y, r, teeth, fill, hole = '#3a2a1e', rot = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(rot);
  c.fillStyle = fill;
  for (let i = 0; i < teeth; i++) {
    c.save();
    c.rotate((i / teeth) * Math.PI * 2);
    c.fillRect(-r * 0.13, -r * 1.18, r * 0.26, r * 0.34);
    c.restore();
  }
  circle(c, 0, 0, r, fill);
  circle(c, 0, 0, r * 0.62, 'rgba(0,0,0,0.16)');
  circle(c, 0, 0, r * 0.3, hole);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    circle(c, Math.cos(a) * r * 0.46, Math.sin(a) * r * 0.46, r * 0.11, hole);
  }
  c.restore();
}

function jar(c, x, y, w, h, contents) {
  c.fillStyle = 'rgba(200,230,235,0.28)';
  roundedRect(c, x, y, w, h, 7);
  c.fill();
  c.strokeStyle = 'rgba(230,245,248,0.75)';
  c.lineWidth = 2;
  roundedRect(c, x, y, w, h, 7);
  c.stroke();
  c.fillStyle = '#8a5a33';
  c.fillRect(x + 3, y - 7, w - 6, 8);
  const rnd = seededRandom(x * 3 + y);
  for (let i = 0; i < 9; i++) {
    circle(c, x + 8 + rnd() * (w - 16), y + h - 9 - rnd() * (h - 24), 5.5,
      contents[i % contents.length]);
  }
}

function bookRow(c, x, y, colors, tall = 52) {
  let bx = x;
  colors.forEach((color, i) => {
    const w = 15 + (i % 3) * 4, h = tall - (i % 4) * 5;
    c.fillStyle = color;
    c.fillRect(bx, y - h, w, h);
    c.fillStyle = 'rgba(255,235,190,0.85)';
    c.fillRect(bx + 2, y - h + 7, w - 4, 3);
    c.fillRect(bx + 2, y - 12, w - 4, 3);
    bx += w + 3;
  });
  return bx;
}

function paintRoom(c, on) {
  c.fillStyle = verticalGradient(c, 0, 400, [[0, '#4a3a52'], [0.6, '#5d4250'], [1, '#6e4a44']]);
  c.fillRect(0, 0, PANEL_W, 402);
  // wall panels
  c.strokeStyle = 'rgba(30,18,34,0.35)';
  c.lineWidth = 2;
  for (let x = 40; x < PANEL_W; x += 84) line(c, x, 18, x, 386, 'rgba(30,18,34,0.28)', 2);
  c.fillStyle = '#3c2a3a';
  c.fillRect(0, 386, PANEL_W, 16);
  // floorboards
  c.fillStyle = verticalGradient(c, 402, PANEL_H, [[0, '#7a5238'], [1, '#54382a']]);
  c.fillRect(0, 402, PANEL_W, PANEL_H - 402);
  for (let i = 0; i < 9; i++) line(c, i * 74 - 30, PANEL_H, i * 62 + 30, 402, 'rgba(40,24,14,0.45)', 2);
  for (const y of [428, 458, 490]) line(c, 0, y, PANEL_W, y, 'rgba(40,24,14,0.35)', 2);
  // rug
  ellipse(c, 300, 474, 196, 34, '#8a3f4d');
  ellipse(c, 300, 474, 168, 26, '#a8545c');
  ellipse(c, 300, 474, 120, 17, '#c98a5a');
  for (let i = -5; i <= 5; i++) circle(c, 300 + i * 30, 474, 4, '#e8c98a');
}

function paintWindowAndPlant(c, on) {
  // round window with the night outside
  glow(c, 104, 128, 96, 'rgba(150,180,255,0.20)');
  circle(c, 104, 128, 64, '#1e2447');
  c.save();
  c.beginPath();
  c.arc(104, 128, 60, 0, Math.PI * 2);
  c.clip();
  starField(c, 23, 34, 180, 190);
  if (on('window-moon')) {
    circle(c, 126, 104, 17, '#ffe9b0');
    circle(c, 136, 98, 14, '#1e2447');       // crescent bite
  } else {
    circle(c, 126, 104, 17, '#ffe9b0');
    circle(c, 120, 98, 4, '#f2d488');
  }
  poly(c, [[40, 190], [84, 150], [128, 176], [170, 148], [170, 190]], '#141a38');
  c.restore();
  c.strokeStyle = '#8a5a33';
  c.lineWidth = 9;
  c.beginPath();
  c.arc(104, 128, 64, 0, Math.PI * 2);
  c.stroke();
  line(c, 104, 64, 104, 192, '#8a5a33', 5);
  line(c, 40, 128, 168, 128, '#8a5a33', 5);
  // sill + potted plant
  c.fillStyle = '#6e4526';
  c.fillRect(52, 198, 108, 10);
  poly(c, [[84, 198], [128, 198], [120, 166], [92, 166]], '#b45a41');
  c.fillStyle = '#c96a4d';
  c.fillRect(82, 160, 48, 10);
  const leaves = on('plant-leaf') ? 7 : 6;
  for (let i = 0; i < leaves; i++) {
    const a = -Math.PI / 2 + (i - (leaves - 1) / 2) * 0.42;
    const x2 = 106 + Math.cos(a) * 40, y2 = 160 + Math.sin(a) * 40;
    line(c, 106, 160, x2, y2, '#3f7a4d', 3);
    ellipse(c, x2, y2, 12, 6, i % 2 ? '#4d9459' : '#5da868', a);
  }
}

function paintWallThings(c, on) {
  // blueprint of a great gear
  c.fillStyle = '#2e4a72';
  c.fillRect(196, 138, 104, 92);
  c.strokeStyle = '#cfe2f2';
  c.lineWidth = 2;
  c.strokeRect(202, 144, 92, 80);
  gear(c, 238, 184, 26, 10, 'rgba(207,226,242,0.9)', '#2e4a72', 0.3);
  if (on('blueprint-line')) {
    c.strokeStyle = '#ffd97a';
    c.beginPath();
    c.arc(238, 184, 36, 0, Math.PI * 2);
    c.stroke();
  }
  line(c, 272, 160, 290, 160, '#cfe2f2', 2);
  line(c, 272, 172, 290, 172, '#cfe2f2', 2);
  line(c, 272, 208, 290, 208, '#cfe2f2', 2);
  circle(c, 204, 146, 3, '#e8c98a');
  circle(c, 292, 146, 3, '#e8c98a');
  // wall clock
  glow(c, 356, 104, 74, 'rgba(255,214,140,0.22)');
  circle(c, 356, 104, 46, '#6e4526');
  circle(c, 356, 104, 39, '#f2e4c8');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(c, 356 + Math.cos(a) * 31, 104 + Math.sin(a) * 31,
      356 + Math.cos(a) * 36, 104 + Math.sin(a) * 36, '#5a4632', i % 3 ? 2 : 3.4);
  }
  const hourA = on('clock-hands') ? -Math.PI / 2 + 2.6 : -Math.PI / 2 + 0.55;
  const minA = on('clock-hands') ? -Math.PI / 2 - 0.7 : -Math.PI / 2 + 2.2;
  line(c, 356, 104, 356 + Math.cos(hourA) * 20, 104 + Math.sin(hourA) * 20, '#33241a', 5);
  line(c, 356, 104, 356 + Math.cos(minA) * 30, 104 + Math.sin(minA) * 30, '#33241a', 3.4);
  circle(c, 356, 104, 4.5, '#b45a41');
  // hanging lamp, striped shade
  line(c, 462, 0, 462, 52, '#2c1e34', 3);
  glow(c, 462, 96, 110, 'rgba(255,196,96,0.34)');
  poly(c, [[424, 96], [500, 96], [482, 52], [442, 52]], '#c96a4d');
  c.save();
  c.beginPath();
  c.moveTo(424, 96); c.lineTo(500, 96); c.lineTo(482, 52); c.lineTo(442, 52); c.closePath();
  c.clip();
  if (!on('lamp-stripes')) {
    c.fillStyle = '#e8c98a';
    for (const x of [438, 456, 474]) c.fillRect(x, 48, 7, 52);
  }
  c.restore();
  circle(c, 462, 100, 9, '#ffe9a8');
  // key on its hook
  circle(c, 398, 262, 4, '#c9a24d');
  if (!on('key-missing')) {
    c.strokeStyle = '#e8c98a';
    c.lineWidth = 4;
    c.beginPath();
    c.arc(398, 278, 10, 0, Math.PI * 2);
    c.stroke();
    line(c, 398, 288, 398, 316, '#e8c98a', 5);
    line(c, 398, 306, 410, 306, '#e8c98a', 5);
    line(c, 398, 316, 408, 316, '#e8c98a', 5);
  }
  // small framed moth print
  c.fillStyle = '#33241a';
  c.fillRect(196, 256, 66, 54);
  c.fillStyle = '#e8dcc0';
  c.fillRect(201, 261, 56, 44);
  ellipse(c, 218, 283, 13, 8, '#8a6ab8', -0.6);
  ellipse(c, 240, 283, 13, 8, '#8a6ab8', 0.6);
  ellipse(c, 229, 285, 4, 12, '#5d4470');
  circle(c, 229, 271, 4.5, '#5d4470');
}

function paintShelves(c, on) {
  c.fillStyle = '#4c3423';
  c.fillRect(428, 128, 10, 252);
  c.fillRect(566, 128, 10, 252);
  for (const y of [196, 272, 348, 380]) {
    c.fillStyle = '#6e4526';
    c.fillRect(424, y, 156, 10);
  }
  jar(c, 446, 142, 40, 54, on('jar-contents')
    ? ['#5da8c9', '#3f7fbf', '#9fd8e8'] : ['#e8875a', '#c94f4f', '#ffb84d']);
  jar(c, 498, 150, 34, 46, ['#a8c95d', '#5da868', '#e8e0a0']);
  gear(c, 552, 172, 17, 9, '#c9a24d', '#4c3423', 0.4);
  const books = ['#8a3f4d', '#3f6e8a', on('book-spine') ? '#e8c98a' : '#5d8a4d', '#7a4a7e', '#b45a41'];
  bookRow(c, 442, 272, books);
  jar(c, 534, 224, 36, 48, ['#c98ac9', '#8a6ab8', '#e8b8e0']);
  // bottom shelf: boxes and a teapot
  c.fillStyle = '#8a6a44';
  c.fillRect(440, 312, 52, 36);
  c.fillStyle = '#a8845a';
  c.fillRect(440, 312, 52, 9);
  c.fillStyle = '#5d7a8a';
  c.fillRect(500, 320, 42, 28);
  ellipse(c, 556, 332, 17, 14, '#b45a41');
  poly(c, [[570, 326], [584, 318], [572, 336]], '#b45a41');
  c.beginPath();
  c.arc(540, 330, 9, Math.PI * 0.6, Math.PI * 1.5);
  c.strokeStyle = '#b45a41';
  c.lineWidth = 4;
  c.stroke();
  circle(c, 556, 316, 4, '#8a3f30');
}

function paintBench(c, on) {
  // bench top and legs
  c.fillStyle = '#8a5a33';
  c.fillRect(84, 382, 338, 16);
  c.fillStyle = '#a8743f';
  c.fillRect(84, 382, 338, 6);
  c.fillStyle = '#6e4526';
  c.fillRect(98, 398, 16, 76);
  c.fillRect(392, 398, 16, 76);
  c.fillRect(98, 446, 310, 10);
  // candle in a brass holder
  ellipse(c, 128, 384, 20, 5, '#c9a24d');
  c.fillStyle = '#f2e4c8';
  c.fillRect(120, 344, 16, 38);
  c.fillStyle = '#e0cda6';
  c.fillRect(120, 344, 16, 7);
  if (!on('candle-flame')) {
    glow(c, 128, 330, 40, 'rgba(255,190,90,0.55)');
    ellipse(c, 128, 330, 6, 12, '#ffb84d');
    ellipse(c, 128, 334, 3, 6.5, '#fff0c0');
  } else {
    c.strokeStyle = 'rgba(220,220,230,0.7)';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(128, 342);
    c.bezierCurveTo(120, 330, 138, 324, 130, 310);
    c.stroke();
  }
  // the great gear, mid-repair
  gear(c, 218, 348, 33, 12, on('gear-color') ? '#2e8b8b' : '#c9a24d', '#4c3423', 0.2);
  gear(c, 272, 366, 18, 9, '#a8845a', '#4c3423', 0.7);
  gear(c, 176, 372, 13, 8, '#8a6a44', '#4c3423', 1.1);
  // pocket watches and papers
  circle(c, 322, 368, 15, '#c9a24d');
  circle(c, 322, 368, 11.5, '#f2e4c8');
  line(c, 322, 368, 322, 359, '#33241a', 2.4);
  line(c, 322, 368, 329, 372, '#33241a', 2);
  c.fillStyle = '#e8dcc0';
  c.save();
  c.translate(366, 372);
  c.rotate(-0.08);
  c.fillRect(-26, -14, 52, 28);
  c.strokeStyle = 'rgba(90,70,50,0.6)';
  for (let i = 0; i < 4; i++) line(c, -20, -7 + i * 6, 14 - i * 4, -7 + i * 6, 'rgba(90,70,50,0.55)', 1.6);
  c.restore();
  // screwdriver
  c.save();
  c.translate(300, 398);
  c.rotate(0.12);
  roundedRect(c, -34, -6, 36, 12, 6);
  c.fillStyle = on('tool-handle') ? '#3f9e6e' : '#c94f4f';
  c.fill();
  line(c, 2, 0, 40, 0, '#c8ccd4', 5);
  c.restore();
  // vise at the bench end
  c.fillStyle = '#4a5a6e';
  c.fillRect(398, 352, 14, 32);
  c.fillRect(388, 352, 34, 10);
  line(c, 405, 366, 430, 366, '#c8ccd4', 4);
  circle(c, 432, 366, 5, '#8a94a4');
  // stool
  ellipse(c, 240, 448, 40, 11, '#96603c');
  line(c, 216, 452, 208, 486, '#6e4526', 7);
  line(c, 264, 452, 272, 486, '#6e4526', 7);
  // the workshop mouse, under the bench
  if (!on('mouse-gone')) {
    ellipse(c, 338, 466, 17, 10, '#9a8a96');
    circle(c, 354, 460, 8, '#9a8a96');
    circle(c, 350, 452, 5, '#b8a4b2');
    circle(c, 357, 459, 1.8, '#241a2e');
    c.beginPath();
    c.moveTo(322, 468);
    c.quadraticCurveTo(300, 462, 296, 446);
    c.strokeStyle = '#c9a8b4';
    c.lineWidth = 3;
    c.stroke();
  }
}

export const WORKSHOP = {
  id: 'workshop',
  name: "The Clockmaker's Workshop",
  subtitle: 'Gears, jars and one patient mouse',
  timeLimit: 240,
  diffs: [
    { id: 'window-moon', x: 126, y: 104, r: 29, label: 'the moon outside waned to a crescent' },
    { id: 'plant-leaf', x: 106, y: 128, r: 30, label: 'the plant grew another leaf' },
    { id: 'blueprint-line', x: 238, y: 184, r: 30, label: 'a gold ring drawn on the blueprint' },
    { id: 'clock-hands', x: 356, y: 104, r: 32, label: 'the wall clock tells a different time' },
    { id: 'lamp-stripes', x: 462, y: 74, r: 30, label: 'the lamp shade lost its stripes' },
    { id: 'jar-contents', x: 466, y: 168, r: 29, label: 'the jar of marbles changed colour' },
    { id: 'book-spine', x: 492, y: 246, r: 28, label: 'a book spine changed colour' },
    { id: 'key-missing', x: 398, y: 292, r: 28, label: 'the brass key is gone from its hook' },
    { id: 'candle-flame', x: 128, y: 332, r: 29, label: 'the candle has blown out' },
    { id: 'gear-color', x: 218, y: 348, r: 32, label: 'the great gear turned verdigris' },
    { id: 'tool-handle', x: 300, y: 398, r: 28, label: 'the screwdriver handle changed colour' },
    { id: 'mouse-gone', x: 338, y: 462, r: 30, label: 'the workshop mouse has slipped away' },
  ],
  paint(c, on) {
    paintRoom(c, on);
    paintWindowAndPlant(c, on);
    paintWallThings(c, on);
    paintShelves(c, on);
    paintBench(c, on);
  },
};
