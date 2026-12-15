// paint.js — small canvas primitives every scene is built from.
// All scenes are drawn procedurally: no images, no fonts to load, no network.

export const PANEL_W = 592;
export const PANEL_H = 512;

export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function roundedRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

export function circle(c, x, y, r, fill) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}

export function ellipse(c, x, y, rx, ry, fill, rot = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}

export function line(c, x1, y1, x2, y2, stroke, width = 2) {
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.strokeStyle = stroke;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.stroke();
}

export function poly(c, points, fill) {
  c.beginPath();
  c.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) c.lineTo(points[i][0], points[i][1]);
  c.closePath();
  if (fill) { c.fillStyle = fill; c.fill(); }
}

export function verticalGradient(c, y0, y1, stops) {
  const g = c.createLinearGradient(0, y0, 0, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

export function glow(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
}

export function starField(c, seed, count, w, h, color = '#ffeec2') {
  const rnd = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const x = rnd() * w, y = rnd() * h, r = 0.7 + rnd() * 1.5;
    c.globalAlpha = 0.35 + rnd() * 0.65;
    circle(c, x, y, r, color);
    if (r > 1.9) {
      line(c, x - 5, y, x + 5, y, color, 1);
      line(c, x, y - 5, x, y + 5, color, 1);
    }
  }
  c.globalAlpha = 1;
}

export function cloud(c, x, y, scale, fill) {
  c.fillStyle = fill;
  for (const [dx, dy, r] of [[0, 0, 26], [30, 6, 20], [-30, 7, 18], [12, -10, 19], [-14, -8, 16]]) {
    c.beginPath();
    c.arc(x + dx * scale, y + dy * scale, r * scale, 0, Math.PI * 2);
    c.fill();
  }
}

export function lantern(c, x, y, scale, lit, paper = '#ffb84d') {
  if (lit) glow(c, x, y, 34 * scale, 'rgba(255,176,66,0.34)');
  line(c, x, y - 22 * scale, x, y - 13 * scale, 'rgba(20,14,30,0.8)', 2);
  ellipse(c, x, y, 13 * scale, 16 * scale, lit ? paper : '#7d7468');
  c.strokeStyle = 'rgba(120,60,20,0.55)';
  c.lineWidth = 1.4;
  for (const t of [-0.62, -0.3, 0, 0.3, 0.62]) {
    c.beginPath();
    c.ellipse(x, y, Math.max(2, 13 * scale * Math.cos(t * 1.2)), 16 * scale, 0, 0, Math.PI * 2);
    c.stroke();
  }
  c.fillStyle = '#5a3418';
  c.fillRect(x - 6 * scale, y - 18 * scale, 12 * scale, 4 * scale);
  c.fillRect(x - 6 * scale, y + 14 * scale, 12 * scale, 4 * scale);
  line(c, x, y + 18 * scale, x, y + 27 * scale, '#c94f4f', 2.4);
}

export function stringLights(c, x1, y1, x2, y2, sag, count, unlitIndex = -1, paper = '#ffb84d') {
  c.beginPath();
  c.moveTo(x1, y1);
  c.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
  c.strokeStyle = 'rgba(18,12,28,0.85)';
  c.lineWidth = 2;
  c.stroke();
  for (let i = 0; i < count; i++) {
    const t = (i + 0.5) / count;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
    lantern(c, x, y + 24, 0.72, i !== unlitIndex, paper);
  }
}

export function litWindow(c, x, y, w, h, lit, frame = '#2a1f3d') {
  c.fillStyle = frame;
  c.fillRect(x - 2, y - 2, w + 4, h + 4);
  c.fillStyle = lit ? '#ffd97a' : '#241c38';
  c.fillRect(x, y, w, h);
  if (lit) glow(c, x + w / 2, y + h / 2, w * 1.15, 'rgba(255,205,92,0.30)');
  line(c, x + w / 2, y, x + w / 2, y + h, frame, 2);
  line(c, x, y + h / 2, x + w, y + h / 2, frame, 2);
}

export function text(c, str, x, y, size, fill, align = 'center', weight = 700, font = 'Georgia, serif') {
  c.fillStyle = fill;
  c.font = `${weight} ${size}px ${font}`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillText(str, x, y);
}

export function flag(c, x, y, w, h, fill, wave = 4) {
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo(x + w / 2, y - wave, x + w, y + 2);
  c.quadraticCurveTo(x + w / 2, y + h - wave, x, y + h);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}

export function bird(c, x, y, scale, stroke) {
  c.beginPath();
  c.moveTo(x - 11 * scale, y);
  c.quadraticCurveTo(x - 4 * scale, y - 7 * scale, x, y);
  c.quadraticCurveTo(x + 4 * scale, y - 7 * scale, x + 11 * scale, y);
  c.strokeStyle = stroke;
  c.lineWidth = 2.2 * scale;
  c.lineCap = 'round';
  c.stroke();
}

export function catSilhouette(c, x, y, scale, fill, tailUp = true) {
  ellipse(c, x, y, 17 * scale, 12 * scale, fill);               // body
  circle(c, x + 15 * scale, y - 11 * scale, 9.5 * scale, fill);  // head
  poly(c, [[x + 8 * scale, y - 18 * scale], [x + 11 * scale, y - 27 * scale], [x + 15 * scale, y - 19 * scale]], fill);
  poly(c, [[x + 17 * scale, y - 19 * scale], [x + 22 * scale, y - 27 * scale], [x + 24 * scale, y - 17 * scale]], fill);
  c.beginPath();                                                  // tail
  c.moveTo(x - 15 * scale, y + 4 * scale);
  if (tailUp) c.quadraticCurveTo(x - 30 * scale, y - 4 * scale, x - 27 * scale, y - 24 * scale);
  else c.quadraticCurveTo(x - 32 * scale, y + 8 * scale, x - 40 * scale, y + 10 * scale);
  c.strokeStyle = fill;
  c.lineWidth = 5 * scale;
  c.lineCap = 'round';
  c.stroke();
  circle(c, x + 18 * scale, y - 12 * scale, 1.6 * scale, '#ffd97a'); // eye glint
}

export function barrel(c, x, y, w, h, body = '#8a5a33', band = '#4c3a28') {
  c.fillStyle = body;
  roundedRect(c, x, y, w, h, 7);
  c.fill();
  c.fillStyle = band;
  c.fillRect(x, y + h * 0.18, w, 5);
  c.fillRect(x, y + h * 0.74, w, 5);
  c.strokeStyle = 'rgba(60,36,16,0.5)';
  c.lineWidth = 1.6;
  for (const t of [0.25, 0.5, 0.75]) line(c, x + w * t, y + 3, x + w * t, y + h - 3, 'rgba(60,36,16,0.45)', 1.6);
}

export function crate(c, x, y, size, body = '#a9743f', mark = null) {
  c.fillStyle = body;
  c.fillRect(x, y, size, size);
  c.strokeStyle = 'rgba(70,42,16,0.75)';
  c.lineWidth = 3;
  c.strokeRect(x + 2, y + 2, size - 4, size - 4);
  line(c, x + 3, y + 3, x + size - 3, y + size - 3, 'rgba(70,42,16,0.55)', 3);
  line(c, x + size - 3, y + 3, x + 3, y + size - 3, 'rgba(70,42,16,0.55)', 3);
  if (mark) text(c, mark, x + size / 2, y + size / 2 + 1, size * 0.42, 'rgba(255,240,210,0.92)');
}
