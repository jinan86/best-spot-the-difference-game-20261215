// scene-harbor.js — Level 1: "Lantern Harbor", a dusk port painted in code.
// paint(c, on) draws one panel; on(id) is true when this panel shows the
// altered version of that difference, so the two panels disagree in 12 places.

import {
  PANEL_W, PANEL_H, circle, ellipse, line, poly, verticalGradient, glow,
  starField, cloud, lantern, stringLights, litWindow, text, flag, bird,
  catSilhouette, barrel, crate, seededRandom, roundedRect,
} from './paint.js';

const CONSTELLATION = [[122, 88], [146, 66], [168, 62], [192, 78], [214, 58], [150, 104], [196, 108]];

function paintSky(c, on) {
  c.fillStyle = verticalGradient(c, 0, 340, [
    [0, '#241a4a'], [0.45, '#4a2a63'], [0.78, '#a34a6b'], [1, '#e8875a'],
  ]);
  c.fillRect(0, 0, PANEL_W, 342);
  starField(c, 41, 90, PANEL_W, 210);
  // the little moth constellation, upper left
  c.strokeStyle = 'rgba(255,238,194,0.4)';
  c.lineWidth = 1.2;
  c.beginPath();
  CONSTELLATION.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.stroke();
  CONSTELLATION.forEach(([x, y], i) => {
    if (i === 2 && on('star-missing')) return;
    glow(c, x, y, 11, 'rgba(255,238,194,0.5)');
    circle(c, x, y, i === 2 ? 3.4 : 2.4, '#fff3cf');
  });
  // moon, upper right
  glow(c, 498, 74, 86, 'rgba(255,224,150,0.35)');
  circle(c, 498, 74, 36, '#ffe9b0');
  circle(c, 486, 62, 7, '#f2d488');
  circle(c, 512, 88, 5.5, '#f2d488');
  circle(c, 506, 58, 4, '#f2d488');
  if (on('moon-crater')) circle(c, 492, 86, 8.5, '#e3bd72');
  cloud(c, 118, 132, 1.05, 'rgba(74,44,96,0.75)');
  cloud(c, 382, 104, 0.85, 'rgba(92,50,102,0.7)');
  cloud(c, 292, 158, 0.7, 'rgba(120,62,104,0.55)');
  bird(c, 250, 92, 1, '#2c1e44');
  bird(c, 294, 76, 0.8, '#2c1e44');
  bird(c, 208, 112, 0.7, '#2c1e44');
  if (on('gull-extra')) bird(c, 338, 58, 0.95, '#2c1e44');
  // far hills
  poly(c, [[0, 342], [0, 306], [90, 288], [190, 312], [300, 292], [430, 314], [592, 296], [592, 342]], '#3a2653');
}

function house(c, x, w, top, wall, roof, windows) {
  c.fillStyle = wall;
  c.fillRect(x, top, w, 342 - top);
  poly(c, [[x - 8, top + 4], [x + w / 2, top - 38], [x + w + 8, top + 4]], roof);
  c.fillStyle = 'rgba(0,0,0,0.18)';
  c.fillRect(x, 330, w, 12);
  for (const [wx, wy, lit] of windows) litWindow(c, wx, wy, 17, 23, lit);
}

function paintTown(c, on) {
  house(c, 158, 110, 248, '#6b4460', '#3c2749', [
    [176, 266, true], [206, 266, false], [236, 266, true],
    [176, 304, false], [236, 304, true],
  ]);
  house(c, 282, 122, 232, '#7a4a52', '#452a44', [
    [300, 252, true], [332, 252, true], [364, 252, false],
    [300, 322, true], [364, 322, true],
  ]);
  house(c, 418, 128, 244, '#5d4470', '#38264c', [
    [438, 262, false], [470, 262, !on('window-dark')], [502, 262, true],
    [438, 304, true], [502, 304, false],
  ]);
  // tea-house sign on the middle house
  c.fillStyle = '#2e1f3e';
  roundedRect(c, 316, 286, 74, 30, 5);
  c.fill();
  c.strokeStyle = '#ffb84d';
  c.lineWidth = 2;
  roundedRect(c, 316, 286, 74, 30, 5);
  c.stroke();
  text(c, on('sign-letter') ? 'SEA' : 'TEA', 353, 302, 19, '#ffd97a', 'center', 700);
  // chimneys with curling smoke
  for (const [x, y] of [[196, 222], [452, 218]]) {
    c.fillStyle = '#4a3350';
    c.fillRect(x, y, 14, 26);
    c.strokeStyle = 'rgba(240,220,235,0.5)';
    c.lineWidth = 3;
    c.beginPath();
    c.moveTo(x + 7, y - 4);
    c.bezierCurveTo(x - 4, y - 20, x + 20, y - 30, x + 10, y - 48);
    c.stroke();
  }
}

function paintLighthouse(c, on) {
  poly(c, [[18, 352], [44, 322], [104, 322], [132, 352]], '#2c1e40'); // rocks
  // striped tower, tapering
  const bands = ['#e8e0d0', '#c94f4f', '#e8e0d0', on('lighthouse-band') ? '#2e8b8b' : '#c94f4f', '#e8e0d0'];
  bands.forEach((color, i) => {
    const y0 = 168 + i * 32, y1 = y0 + 32;
    const inset = i * 2.2;
    poly(c, [[52 + inset, y1], [56 + inset, y0], [92 - inset, y0], [96 - inset, y1]], color);
  });
  litWindow(c, 66, 196, 14, 19, true);
  litWindow(c, 66, 262, 14, 19, false);
  c.fillStyle = '#33234a';
  c.fillRect(50, 150, 48, 18);                       // gallery
  glow(c, 74, 136, 52, 'rgba(255,214,110,0.55)');
  c.fillStyle = '#ffe9a8';
  c.fillRect(60, 124, 28, 26);                       // lamp room
  poly(c, [[54, 124], [74, 104], [94, 124]], '#c94f4f');
  // sweeping beam over the water
  const beam = c.createLinearGradient(88, 136, 470, 330);
  beam.addColorStop(0, 'rgba(255,230,160,0.34)');
  beam.addColorStop(1, 'rgba(255,230,160,0)');
  poly(c, [[88, 128], [470, 300], [470, 356], [88, 146]], beam);
}

function paintWater(c, on) {
  c.fillStyle = verticalGradient(c, 338, PANEL_H, [
    [0, '#5a3560'], [0.35, '#3c2a5c'], [1, '#1d1838'],
  ]);
  c.fillRect(0, 338, PANEL_W, PANEL_H - 338);
  const rnd = seededRandom(97);
  for (let i = 0; i < 130; i++) {
    const x = rnd() * PANEL_W, y = 346 + rnd() * 150, w = 8 + rnd() * 30;
    c.globalAlpha = 0.10 + rnd() * 0.30;
    line(c, x, y, x + w, y, rnd() > 0.6 ? '#ffb37a' : '#b9a8e8', 2);
  }
  c.globalAlpha = 1;
  // moon glitter path
  for (let i = 0; i < 26; i++) {
    const y = 348 + i * 6.2, w = 14 + rnd() * 44 - i * 0.4;
    c.globalAlpha = 0.5 - i * 0.014;
    line(c, 498 - w / 2 + (rnd() - 0.5) * 16, y, 498 + w / 2, y, '#ffe2a0', 2.6);
  }
  c.globalAlpha = 1;
  // buoy
  ellipse(c, 392, 404, 26, 6, 'rgba(10,8,24,0.35)');
  poly(c, [[378, 402], [386, 376], [398, 376], [406, 402]], on('buoy-color') ? '#2e8b8b' : '#d8554d');
  c.fillStyle = '#f4ead2';
  c.fillRect(382, 388, 20, 6);
  glow(c, 392, 370, 20, 'rgba(255,120,90,0.5)');
  circle(c, 392, 370, 4.5, '#ffb37a');
  // leaping fish, left
  c.beginPath();
  c.arc(140, 404, 30, Math.PI * 1.15, Math.PI * 1.85);
  c.strokeStyle = 'rgba(190,220,255,0.55)';
  c.lineWidth = 2;
  c.stroke();
  ellipse(c, 140, 376, 15, 6.5, '#9fd8e8', -0.5);
  poly(c, [[126, 382], [114, 374], [116, 390]], '#7fc4dc');
  circle(c, 150, 373, 2, '#1d1838');
  for (const dx of [-16, -6, 6, 16]) circle(c, 140 + dx, 406, 2.2, 'rgba(210,235,255,0.8)');
}

function paintBoats(c, on) {
  // sailboat, centre
  ellipse(c, 272, 438, 86, 9, 'rgba(10,8,24,0.4)');
  line(c, 268, 296, 268, 424, '#4c3a28', 5);
  poly(c, [[274, 306], [274, 414], [340, 414]], '#f2e4c8');        // mainsail
  poly(c, [[262, 318], [262, 414], [206, 414]], '#e4cfa8');        // jib
  c.save();
  c.beginPath();
  c.moveTo(274, 306); c.lineTo(274, 414); c.lineTo(340, 414); c.closePath();
  c.clip();
  c.fillStyle = on('sail-patch') ? '#3f7fbf' : '#c94f4f';
  c.fillRect(284, 356, 30, 30);
  c.strokeStyle = 'rgba(90,50,30,0.7)';
  c.setLineDash([4, 3]);
  c.strokeRect(284, 356, 30, 30);
  c.restore();
  if (!on('mast-flag')) flag(c, 270, 296, 36, 17, '#ffb84d');
  poly(c, [[204, 414], [344, 414], [322, 442], [228, 442]], '#7a4a33');
  c.fillStyle = '#96603c';
  c.fillRect(204, 414, 140, 8);
  lantern(c, 330, 398, 0.8, true);
  // rowboat with a fisher, right
  ellipse(c, 472, 466, 64, 8, 'rgba(10,8,24,0.4)');
  poly(c, [[414, 446], [532, 446], [512, 470], [436, 470]], '#5d6e8a');
  c.fillStyle = '#76879f';
  c.fillRect(414, 446, 118, 7);
  circle(c, 462, 420, 10, '#2c2340');                              // fisher
  poly(c, [[448, 446], [456, 428], [472, 428], [478, 446]], '#2c2340');
  poly(c, [[446, 414], [478, 414], [462, 402]], '#c9a24d');        // straw hat
  line(c, 474, 432, 528, 402, '#4c3a28', 3);                       // rod
  line(c, 528, 402, 528, 440, 'rgba(240,240,255,0.65)', 1.4);
  lantern(c, 426, 430, 0.75, true, '#ffd97a');
}

function paintDock(c, on) {
  c.fillStyle = '#4a3350';
  c.fillRect(0, 474, PANEL_W, 38);
  c.fillStyle = '#5d4060';
  c.fillRect(0, 474, PANEL_W, 7);
  const rnd = seededRandom(7);
  for (let x = 6; x < PANEL_W; x += 46) line(c, x, 482, x + 30 + rnd() * 8, 482, 'rgba(30,18,40,0.5)', 2);
  for (const x of [70, 250, 430]) c.fillRect(x, 474, 12, 38);
  crate(c, 34, 420, 54, '#a9743f', on('crate-mark') ? '✚' : '★');
  crate(c, 94, 438, 38, '#96603c');
  barrel(c, 146, 436, 34, 44);
  barrel(c, 186, 444, 28, 36, '#7a4f2e');
  crate(c, 486, 428, 56, '#a9743f');
  catSilhouette(c, 512, 416, 1, '#241a38', !on('cat-tail'));
  // dock lantern post, far left
  line(c, 22, 474, 22, 386, '#33234a', 6);
  line(c, 22, 388, 46, 388, '#33234a', 5);
  lantern(c, 48, 412, 0.95, true);
}

export const HARBOR = {
  id: 'harbor',
  name: 'Lantern Harbor',
  subtitle: 'Dusk over the moth-light port',
  timeLimit: 210,
  diffs: [
    { id: 'moon-crater', x: 492, y: 86, r: 30, label: 'a new crater on the moon' },
    { id: 'star-missing', x: 168, y: 62, r: 28, label: 'a star gone from the moth constellation' },
    { id: 'gull-extra', x: 338, y: 58, r: 27, label: 'one more gull in the sky' },
    { id: 'lighthouse-band', x: 74, y: 280, r: 30, label: 'a lighthouse stripe changed colour' },
    { id: 'lantern-unlit', x: 322, y: 241, r: 30, label: 'one harbour lantern gone dark' },
    { id: 'window-dark', x: 478, y: 274, r: 28, label: 'a lit window gone dark' },
    { id: 'sign-letter', x: 353, y: 302, r: 30, label: 'the tea sign now reads SEA' },
    { id: 'mast-flag', x: 288, y: 304, r: 28, label: 'the mast flag is missing' },
    { id: 'sail-patch', x: 299, y: 371, r: 29, label: 'the sail patch changed colour' },
    { id: 'buoy-color', x: 392, y: 390, r: 29, label: 'the buoy changed colour' },
    { id: 'crate-mark', x: 61, y: 447, r: 30, label: 'the mark on the crate changed' },
    { id: 'cat-tail', x: 488, y: 402, r: 32, label: "the dock cat's tail dropped" },
  ],
  paint(c, on) {
    paintSky(c, on);
    paintTown(c, on);
    paintLighthouse(c, on);
    stringLights(c, 104, 162, 540, 208, 52, 7, on('lantern-unlit') ? 3 : -1);
    paintWater(c, on);
    paintBoats(c, on);
    paintDock(c, on);
  },
};
