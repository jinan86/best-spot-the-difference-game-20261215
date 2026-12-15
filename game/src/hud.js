// hud.js — everything drawn around the two pictures: the counter of how
// many differences remain, found markers, timer, score, menus and overlays.

import { PANEL_W, PANEL_H, circle, ellipse, line, roundedRect, text, glow } from './paint.js';
import { LEVELS, remaining, formatTime } from './state.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const PANEL_Y = 104;
export const PANEL_X = [24, 664];

const INK = '#f4ead2';
const DIM = '#b9a8d8';
const GOLD = '#ffb84d';
const GREEN = '#3fe08c';
const CARD = 'rgba(38,28,64,0.92)';

export function panelOrigin(panel) {
  return { x: PANEL_X[panel], y: PANEL_Y };
}

export function buttonsFor(game) {
  if (game.screen === 'menu') {
    return LEVELS.map((def, i) => ({
      id: `level-${i}`, x: 130 + i * 350, y: 196, w: 310, h: 356,
      label: def.name, disabled: i > game.unlocked,
    }));
  }
  const buttons = [
    { id: 'hint', x: 872, y: 640, w: 118, h: 52, label: 'Hint  (H)' },
    { id: 'restart', x: 1002, y: 640, w: 118, h: 52, label: 'Restart  (R)' },
    { id: 'menu', x: 1132, y: 640, w: 118, h: 52, label: 'Levels' },
  ];
  if (game.screen === 'won') {
    buttons.push({ id: 'next', x: 540, y: 452, w: 200, h: 58, label: 'Next level  ▸', primary: true });
  }
  if (game.screen === 'timeup') {
    buttons.push({ id: 'retry', x: 540, y: 452, w: 200, h: 58, label: 'Try again  (R)', primary: true });
  }
  if (game.screen === 'finished') {
    buttons.push({ id: 'again', x: 540, y: 452, w: 200, h: 58, label: 'Play again', primary: true });
  }
  return buttons;
}

function drawButton(c, b, hoverId) {
  const hover = hoverId === b.id && !b.disabled;
  c.fillStyle = b.primary ? (hover ? '#ffc46b' : GOLD) : (hover ? '#4a3878' : '#352a5c');
  roundedRect(c, b.x, b.y, b.w, b.h, 12);
  c.fill();
  c.strokeStyle = b.primary ? '#ffe2a8' : 'rgba(185,168,216,0.55)';
  c.lineWidth = 2;
  roundedRect(c, b.x, b.y, b.w, b.h, 12);
  c.stroke();
  text(c, b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, 19,
    b.primary ? '#3a2410' : INK, 'center', 700, 'Verdana, sans-serif');
}

function drawBackdrop(c) {
  const g = c.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#241a44');
  g.addColorStop(1, '#171126');
  c.fillStyle = g;
  c.fillRect(0, 0, VIEW_W, VIEW_H);
  // a few sleepy moths drifting in the margins
  for (const [x, y, s] of [[452, 40, 0.8], [828, 40, 0.8], [640, 30, 0.55]]) {
    ellipse(c, x - 9 * s, y, 10 * s, 6 * s, 'rgba(220,205,255,0.5)', -0.6);
    ellipse(c, x + 9 * s, y, 10 * s, 6 * s, 'rgba(220,205,255,0.5)', 0.6);
    ellipse(c, x, y + 2 * s, 3 * s, 8 * s, 'rgba(220,205,255,0.65)');
  }
}

function drawTopHud(c, game, now) {
  const level = game.level;
  const left = remaining(level);
  text(c, 'MOTHLIGHT TWINS', 28, 28, 21, GOLD, 'left', 700, 'Verdana, sans-serif');
  text(c, `${game.levelIndex + 1}. ${level.def.name}`, 28, 64, 29, INK, 'left');

  // the counter the whole hunt turns on, dead centre and unmissable
  const pulse = level.lastFind && now - level.lastFind.at < 450
    ? 1 + 0.1 * (1 - (now - level.lastFind.at) / 450) : 1;
  c.save();
  c.translate(640, 46);
  c.scale(pulse, pulse);
  c.fillStyle = left === 0 ? '#1e5c3a' : '#3a2a6e';
  roundedRect(c, -128, -38, 256, 76, 18);
  c.fill();
  c.strokeStyle = left === 0 ? GREEN : GOLD;
  c.lineWidth = 3;
  roundedRect(c, -128, -38, 256, 76, 18);
  c.stroke();
  text(c, left === 0 ? 'ALL FOUND!' : `${left} LEFT`, 0, -8, left === 0 ? 35 : 42, '#ffffff', 'center', 800, 'Verdana, sans-serif');
  text(c, `of ${level.def.diffs.length} differences`, 0, 24, 16, DIM, 'center', 400, 'Verdana, sans-serif');
  c.restore();

  // score, clock and hints on the right
  text(c, `SCORE  ${level.score}`, 1252, 28, 24, INK, 'right', 800, 'Verdana, sans-serif');
  const urgent = level.timeLeft <= 30 && game.screen === 'playing';
  const blink = urgent && Math.floor(now / 400) % 2 === 0;
  text(c, `⏱ ${formatTime(level.timeLeft)}`, 1252, 60, 26,
    blink ? '#ff7a6b' : INK, 'right', 800, 'Verdana, sans-serif');
  const frac = Math.max(0, level.timeLeft / level.def.timeLimit);
  c.fillStyle = 'rgba(255,255,255,0.14)';
  roundedRect(c, 1052, 78, 200, 9, 4);
  c.fill();
  c.fillStyle = urgent ? '#ff7a6b' : '#7ad8a8';
  if (frac > 0) { roundedRect(c, 1052, 78, Math.max(9, 200 * frac), 9, 4); c.fill(); }
  text(c, `hints ${'✦'.repeat(level.hintsLeft)}${'·'.repeat(3 - level.hintsLeft)}   misses ${level.mistakes}`,
    1252, 96, 15, DIM, 'right', 400, 'Verdana, sans-serif');
}

function drawPanels(c, game, now, view) {
  const level = game.level;
  for (let panel = 0; panel < 2; panel++) {
    const { x, y } = panelOrigin(panel);
    // frame and soft shadow
    c.fillStyle = 'rgba(0,0,0,0.45)';
    roundedRect(c, x - 4, y + 6, PANEL_W + 8, PANEL_H + 8, 14);
    c.fill();
    c.save();
    roundedRect(c, x, y, PANEL_W, PANEL_H, 10);
    c.clip();
    c.translate(x, y);
    const on = (id) => {
      const idx = level.def.diffs.findIndex((d) => d.id === id);
      return idx >= 0 && idx % 2 === panel;   // alterations alternate panels
    };
    level.def.paint(c, on);
    drawMarkers(c, game, now, panel);
    if (view.crosshair && view.crosshair.panel === panel && game.screen === 'playing') {
      drawCrosshair(c, view.crosshair.x, view.crosshair.y, now);
    }
    c.restore();
    c.strokeStyle = 'rgba(244,234,210,0.75)';
    c.lineWidth = 3;
    roundedRect(c, x, y, PANEL_W, PANEL_H, 10);
    c.stroke();
    // picture label tab
    c.fillStyle = '#352a5c';
    roundedRect(c, x + 14, y - 15, 132, 30, 9);
    c.fill();
    c.strokeStyle = 'rgba(185,168,216,0.6)';
    c.lineWidth = 1.6;
    roundedRect(c, x + 14, y - 15, 132, 30, 9);
    c.stroke();
    text(c, panel === 0 ? 'PICTURE A' : 'PICTURE B', x + 80, y + 1, 16, INK,
      'center', 700, 'Verdana, sans-serif');
  }
}

function drawMarkers(c, game, now, panel) {
  const level = game.level;
  level.def.diffs.forEach((diff) => {
    const order = level.findOrder.indexOf(diff.id);
    if (order >= 0) {
      const fresh = level.lastFind && level.lastFind.diff.id === diff.id;
      const age = fresh ? now - level.lastFind.at : 9999;
      const pop = age < 380 ? 1 + 0.45 * (1 - age / 380) : 1;
      const r = Math.max(21, diff.r - 3) * pop;
      glow(c, diff.x, diff.y, r + 16, 'rgba(63,224,140,0.35)');
      c.beginPath();
      c.arc(diff.x, diff.y, r, 0, Math.PI * 2);
      c.strokeStyle = '#ffffff';
      c.lineWidth = 6;
      c.stroke();
      c.beginPath();
      c.arc(diff.x, diff.y, r, 0, Math.PI * 2);
      c.strokeStyle = GREEN;
      c.lineWidth = 3.4;
      c.stroke();
      // numbered badge, so a find reads even shrunk to a thumbnail
      const bx = diff.x + r * 0.78, by = diff.y - r * 0.78;
      circle(c, bx, by, 13, GREEN);
      c.strokeStyle = '#ffffff';
      c.lineWidth = 2.4;
      c.beginPath();
      c.arc(bx, by, 13, 0, Math.PI * 2);
      c.stroke();
      text(c, String(order + 1), bx, by + 1, 15, '#10331f', 'center', 800, 'Verdana, sans-serif');
      if (age < 700) {
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * Math.PI * 2 + age / 300;
          const d = r + 6 + age / 28;
          circle(c, diff.x + Math.cos(a) * d, diff.y + Math.sin(a) * d,
            Math.max(0.5, 3.4 - age / 260), '#b8ffd8');
        }
      }
    } else if (game.screen === 'timeup') {
      // reveal what was missed, dashed amber
      c.beginPath();
      c.arc(diff.x, diff.y, Math.max(21, diff.r - 3), 0, Math.PI * 2);
      c.setLineDash([7, 6]);
      c.strokeStyle = GOLD;
      c.lineWidth = 3.4;
      c.stroke();
      c.setLineDash([]);
    }
  });
  // hint ring: a moth circling the neighbourhood, never the exact spot
  if (level.hintTarget && now < level.hintTarget.until && game.screen === 'playing') {
    const d = level.hintTarget.diff;
    const t = Math.min(1, Math.max(0, (now - (level.hintTarget.at ?? now)) / 2600));
    const r = 92 - 44 * t + Math.sin(now / 130) * 4;
    c.beginPath();
    c.arc(d.x, d.y, r, 0, Math.PI * 2);
    c.setLineDash([10, 8]);
    c.lineDashOffset = -now / 24;
    c.strokeStyle = '#ffd94d';
    c.lineWidth = 4;
    c.stroke();
    c.setLineDash([]);
    const a = now / 210;
    const mx = d.x + Math.cos(a) * r, my = d.y + Math.sin(a) * r;
    ellipse(c, mx - 8, my, 9, 5, '#fff0c0', -0.6);
    ellipse(c, mx + 8, my, 9, 5, '#fff0c0', 0.6);
    ellipse(c, mx, my + 2, 3, 7, '#e8c98a');
  }
  // wrong-guess X
  if (level.lastWrong && level.lastWrong.panel === panel && now - level.lastWrong.at < 650) {
    const { x, y, at } = level.lastWrong;
    const age = now - at;
    const s = 17 + Math.sin(age / 60) * 3;
    c.globalAlpha = 1 - age / 650;
    line(c, x - s, y - s, x + s, y + s, '#ff5a4d', 7);
    line(c, x + s, y - s, x - s, y + s, '#ff5a4d', 7);
    c.globalAlpha = 1;
  }
}

function drawCrosshair(c, x, y, now) {
  const r = 27 + Math.sin(now / 260) * 2;
  glow(c, x, y, r + 12, 'rgba(255,217,77,0.28)');
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.strokeStyle = '#ffd94d';
  c.lineWidth = 3.4;
  c.stroke();
  for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
    line(c, x + dx * (r - 7), y + dy * (r - 7), x + dx * (r + 9), y + dy * (r + 9), '#ffd94d', 3.4);
  }
  circle(c, x, y, 3, '#ffd94d');
}

function drawBottomBar(c, game, now, view) {
  const level = game.level;
  // found pips
  level.def.diffs.forEach((diff, i) => {
    const x = 42 + i * 31, y = 662;
    const found = level.found.has(diff.id);
    circle(c, x, y, 13, found ? GREEN : 'rgba(255,255,255,0.13)');
    c.strokeStyle = found ? '#ffffff' : 'rgba(185,168,216,0.6)';
    c.lineWidth = 2;
    c.beginPath();
    c.arc(x, y, 13, 0, Math.PI * 2);
    c.stroke();
    if (found) text(c, '✓', x, y + 1, 15, '#10331f', 'center', 800, 'Verdana, sans-serif');
  });
  text(c, `${level.found.size} found`, 44, 696, 16, DIM, 'left', 400, 'Verdana, sans-serif');
  const msg = now < level.messageUntil || game.screen !== 'playing'
    ? level.message : 'Click a difference in either picture!';
  // shrink long find messages to fit between the pips and the buttons
  let msgSize = 19;
  c.font = `400 ${msgSize}px Verdana, sans-serif`;
  while (c.measureText(msg).width > 452 && msgSize > 13) {
    msgSize -= 1;
    c.font = `400 ${msgSize}px Verdana, sans-serif`;
  }
  text(c, msg, 632, 666, msgSize, INK, 'center', 400, 'Verdana, sans-serif');
  text(c, 'mouse click · ←↑↓→ + Enter · H hint · R restart · Tab picture · M sound', 632, 696, 14.5, DIM,
    'center', 400, 'Verdana, sans-serif');
  for (const b of buttonsFor(game)) {
    if (b.y > 620) drawButton(c, b, view.hoverId);
  }
}

function drawOverlayCard(c, game, view) {
  const level = game.level;
  c.fillStyle = 'rgba(16,10,32,0.55)';
  c.fillRect(0, PANEL_Y + 18, VIEW_W, PANEL_H - 6);
  c.fillStyle = CARD;
  roundedRect(c, 380, 196, 520, 340, 22);
  c.fill();
  c.strokeStyle = GOLD;
  c.lineWidth = 3;
  roundedRect(c, 380, 196, 520, 340, 22);
  c.stroke();
  if (game.screen === 'won' || game.screen === 'finished') {
    text(c, game.screen === 'finished' ? '🏆  Every twin found!' : '✦  Level complete!',
      640, 248, 40, '#ffffff');
    for (let i = 0; i < 3; i++) {
      text(c, i < (level.stars || 1) ? '★' : '☆', 576 + i * 64, 304, 54,
        i < (level.stars || 1) ? '#ffd94d' : 'rgba(185,168,216,0.5)');
    }
    text(c, `${level.def.name} — all ${level.def.diffs.length} differences found`, 640, 350, 20, INK,
      'center', 400, 'Verdana, sans-serif');
    text(c, `time bonus +${level.timeBonus || 0} · misses ${level.mistakes} · best streak ${level.bestStreak}`,
      640, 382, 17, DIM, 'center', 400, 'Verdana, sans-serif');
    text(c, game.screen === 'finished'
      ? `TOTAL SCORE  ${game.totalScore}${game.bestScore ? `   ·   best ${game.bestScore}` : ''}`
      : `LEVEL SCORE  ${level.score}`,
      640, 420, 26, GOLD, 'center', 800, 'Verdana, sans-serif');
  } else if (game.screen === 'timeup') {
    text(c, "⏱  Time's up!", 640, 252, 42, '#ffffff');
    text(c, `You found ${level.found.size} of ${level.def.diffs.length} in ${level.def.name}.`,
      640, 306, 21, INK, 'center', 400, 'Verdana, sans-serif');
    text(c, 'The amber rings show the ones that got away.', 640, 340, 18, DIM,
      'center', 400, 'Verdana, sans-serif');
    text(c, `SCORE  ${level.score}`, 640, 398, 26, GOLD, 'center', 800, 'Verdana, sans-serif');
  }
  for (const b of buttonsFor(game)) {
    if (b.y <= 620) drawButton(c, b, view.hoverId);
  }
}

function drawMenu(c, game, view) {
  text(c, 'MOTHLIGHT TWINS', 640, 84, 66, '#ffffff');
  text(c, 'a spot-the-difference hunt in three lamplit places', 640, 130, 23, DIM,
    'center', 400, 'Verdana, sans-serif');
  text(c, 'Two near-identical pictures. Twelve differences hiding in each. How fast can you find them all?',
    640, 164, 19, INK, 'center', 400, 'Verdana, sans-serif');
  buttonsFor(game).forEach((b, i) => {
    const def = LEVELS[i];
    const hover = view.hoverId === b.id && !b.disabled;
    c.fillStyle = hover ? '#43336e' : CARD;
    roundedRect(c, b.x, b.y, b.w, b.h, 18);
    c.fill();
    c.strokeStyle = hover ? GOLD : 'rgba(185,168,216,0.55)';
    c.lineWidth = hover ? 3.4 : 2;
    roundedRect(c, b.x, b.y, b.w, b.h, 18);
    c.stroke();
    // live miniature of the scene itself
    c.save();
    roundedRect(c, b.x + 16, b.y + 16, b.w - 32, 238, 10);
    c.clip();
    c.translate(b.x + 16, b.y + 16);
    c.scale((b.w - 32) / PANEL_W, 238 / PANEL_H);
    def.paint(c, () => false);
    c.restore();
    if (b.disabled) {
      c.fillStyle = 'rgba(16,10,32,0.62)';
      roundedRect(c, b.x + 16, b.y + 16, b.w - 32, 238, 10);
      c.fill();
      text(c, '🔒', b.x + b.w / 2, b.y + 128, 44, INK);
    }
    text(c, `${i + 1}. ${def.name}`, b.x + b.w / 2, b.y + 284, def.name.length > 18 ? 20 : 23, INK);
    text(c, def.subtitle, b.x + b.w / 2, b.y + 312, 15, DIM, 'center', 400, 'Verdana, sans-serif');
    text(c, b.disabled ? 'finish the level before to unlock'
      : `${def.diffs.length} differences · ${formatTime(def.timeLimit)} on the clock`,
      b.x + b.w / 2, b.y + 338, 15, b.disabled ? DIM : GOLD, 'center', 700, 'Verdana, sans-serif');
  });
  text(c, 'Click a level, or press 1 · 2 · 3.   In game: mouse to click, ←↑↓→ + Enter to mark, H hint, R restart, M sound.',
    640, 606, 17, DIM, 'center', 400, 'Verdana, sans-serif');
  if (game.bestScore) {
    text(c, `best total score ${game.bestScore}`, 640, 640, 17, GOLD, 'center', 700, 'Verdana, sans-serif');
  }
  text(c, 'Every scene is painted in code — no images were harmed, or loaded.', 640, 682, 15,
    'rgba(185,168,216,0.75)', 'center', 400, 'Verdana, sans-serif');
}

export function drawGame(c, game, view) {
  drawBackdrop(c);
  if (game.screen === 'menu') {
    drawMenu(c, game, view);
    return;
  }
  drawPanels(c, game, view.now, view);
  drawTopHud(c, game, view.now);
  drawBottomBar(c, game, view.now, view);
  if (game.screen !== 'playing') drawOverlayCard(c, game, view);
}
