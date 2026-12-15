// main.js — boot, input and the frame loop for Mothlight Twins.
// Mouse: click a difference in either picture. Keyboard: arrows steer the
// gold ring, Enter marks, Tab swaps picture, H hint, R restart, M sound.

import { drawGame, buttonsFor, panelOrigin, VIEW_W, VIEW_H } from './hud.js';
import { PANEL_W, PANEL_H } from './paint.js';
import {
  LEVELS, newGame, startLevel, guess, useHint, tick, remaining,
} from './state.js';
import {
  playFind, playWrong, playHint, playClick, playWin, playTimeUp, playTick, setMuted,
} from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const game = newGame();
const view = {
  now: performance.now(),
  hoverId: null,
  crosshair: { panel: 1, x: 300, y: 250 },
};
let lastFrame = performance.now();
let lastWholeSecond = -1;
let announcedScreen = '';

function announce(message) {
  statusEl.textContent = message;
}

function toViewCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW_W,
    y: ((event.clientY - rect.top) / rect.height) * VIEW_H,
  };
}

function panelAt(x, y) {
  for (let panel = 0; panel < 2; panel++) {
    const o = panelOrigin(panel);
    if (x >= o.x && x <= o.x + PANEL_W && y >= o.y && y <= o.y + PANEL_H) {
      return { panel, x: x - o.x, y: y - o.y };
    }
  }
  return null;
}

function buttonAt(x, y) {
  return buttonsFor(game).find((b) => !b.disabled
    && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) || null;
}

function actOnGuess(x, y, panel) {
  const before = game.screen;
  const result = guess(game, x, y, panel, view.now);
  if (result === 'found') {
    playFind(game.level.streak);
    announce(game.level.message);
    if (game.screen !== before) playWin();
  } else if (result === 'wrong') {
    playWrong();
    announce(game.level.message);
    if (game.screen === 'timeup') playTimeUp();
  } else if (result === 'already') {
    playClick();
  }
  return result;
}

function pressButton(id) {
  playClick();
  if (id.startsWith('level-')) {
    const i = Number(id.slice(6));
    game.totalScore = 0;
    startLevel(game, i);
    announce(`${LEVELS[i].name}. Find ${LEVELS[i].diffs.length} differences.`);
  } else if (id === 'hint') {
    if (useHint(game, view.now)) { playHint(); announce(game.level.message); }
  } else if (id === 'restart' || id === 'retry') {
    startLevel(game, game.levelIndex);
    announce('Level restarted.');
  } else if (id === 'menu') {
    game.screen = 'menu';
    announce('Choose a level.');
  } else if (id === 'next') {
    startLevel(game, game.levelIndex + 1);
    announce(`${LEVELS[game.levelIndex].name}.`);
  } else if (id === 'again') {
    game.totalScore = 0;
    startLevel(game, 0);
  }
}

canvas.addEventListener('pointermove', (event) => {
  const { x, y } = toViewCoords(event);
  const b = buttonAt(x, y);
  view.hoverId = b ? b.id : null;
  canvas.style.cursor = b ? 'pointer' : 'crosshair';
  const hit = panelAt(x, y);
  if (hit && game.screen === 'playing') view.crosshair = hit;
});

canvas.addEventListener('pointerdown', (event) => {
  canvas.focus();
  const { x, y } = toViewCoords(event);
  const b = buttonAt(x, y);
  if (b) { pressButton(b.id); return; }
  const hit = panelAt(x, y);
  if (hit && game.screen === 'playing') {
    view.crosshair = hit;
    actOnGuess(hit.x, hit.y, hit.panel);
  }
});

window.addEventListener('keydown', (event) => {
  const key = event.key;
  const step = event.shiftKey ? 4 : 15;
  const move = (dx, dy) => {
    view.crosshair.x = Math.min(PANEL_W - 8, Math.max(8, view.crosshair.x + dx));
    view.crosshair.y = Math.min(PANEL_H - 8, Math.max(8, view.crosshair.y + dy));
    event.preventDefault();
  };
  if (game.screen === 'menu' && ['1', '2', '3'].includes(key)) {
    const i = Number(key) - 1;
    if (i <= game.unlocked) pressButton(`level-${i}`);
    return;
  }
  switch (key) {
    case 'ArrowLeft': case 'a': move(-step, 0); break;
    case 'ArrowRight': case 'd': move(step, 0); break;
    case 'ArrowUp': case 'w': move(0, -step); break;
    case 'ArrowDown': case 's': move(0, step); break;
    case 'Tab':
      view.crosshair.panel = 1 - view.crosshair.panel;
      event.preventDefault();
      break;
    case 'Enter': case ' ':
      if (game.screen === 'playing') {
        actOnGuess(view.crosshair.x, view.crosshair.y, view.crosshair.panel);
      } else if (game.screen === 'won') pressButton('next');
      else if (game.screen === 'timeup') pressButton('retry');
      else if (game.screen === 'finished') pressButton('again');
      event.preventDefault();
      break;
    case 'h': case 'H': pressButton('hint'); break;
    case 'r': case 'R':
      if (game.screen !== 'menu') pressButton('restart');
      break;
    case 'n': case 'N':
      if (game.screen === 'won') pressButton('next');
      break;
    case 'm': case 'M':
      game.muted = !game.muted;
      setMuted(game.muted);
      announce(game.muted ? 'Sound off.' : 'Sound on.');
      break;
    case 'Escape':
      game.screen = 'menu';
      break;
    default: break;
  }
});

// Staged scenes for screenshots and the attract demo: ?shot=cover etc.
// These set up a real mid-hunt state through the same state the game uses,
// with the clock held still so the frame is stable.
function stageShot(name) {
  const now = view.now;
  const setup = (levelIndex, foundIndices, timeLeft, extra = {}) => {
    startLevel(game, levelIndex);
    const level = game.level;
    foundIndices.forEach((i) => {
      const d = level.def.diffs[i];
      level.found.add(d.id);
      level.findOrder.push(d.id);
    });
    level.score = extra.score ?? foundIndices.length * 110;
    level.timeLeft = timeLeft;
    level.mistakes = extra.mistakes ?? 1;
    level.hintsLeft = extra.hintsLeft ?? 2;
    level.streak = extra.streak ?? 2;
    level.bestStreak = Math.max(level.bestStreak, level.streak);
    level.message = extra.message
      ?? `${remaining(level)} differences still hiding — click one in either picture!`;
    level.messageUntil = now + 60000;
    if (extra.crosshair) view.crosshair = extra.crosshair;
    if (extra.hintIndex !== undefined) {
      level.hintTarget = { diff: level.def.diffs[extra.hintIndex], at: now - 1100, until: now + 60000 };
    }
    if (extra.wrong) level.lastWrong = { ...extra.wrong, at: now + 59000 };
    return level;
  };
  if (name === 'cover') {
    setup(0, [0, 3, 4, 10, 6], 134, {
      score: 590, mistakes: 1, hintsLeft: 2, hintIndex: 8,
      crosshair: { panel: 1, x: 392, y: 390 },
      message: 'Found: the tea sign now reads SEA. +120 — 7 to go.',
    });
  } else if (name === 'workshop') {
    setup(1, [5, 9, 11, 3], 171, {
      score: 470, mistakes: 2, hintsLeft: 3,
      crosshair: { panel: 0, x: 398, y: 292 },
      message: 'Found: the wall clock tells a different time. +110 — 8 to go.',
    });
  } else if (name === 'garden') {
    setup(2, [0, 1, 2, 7, 8, 4], 198, {
      score: 720, mistakes: 1, hintsLeft: 1,
      crosshair: { panel: 1, x: 398, y: 460 },
      wrong: { x: 452, y: 250, panel: 1 },
      message: 'Found: the moth lost its pink wing spots. +130 — 6 to go.',
    });
  } else if (name === 'win') {
    const level = setup(2, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], 96,
      { score: 1740, mistakes: 1, hintsLeft: 2 });
    level.stars = 2;
    level.timeBonus = 192;
    level.score = 1932;
    game.totalScore = 5120;
    game.bestScore = Math.max(game.bestScore, 5120);
    game.screen = 'finished';
    level.message = 'All 12 differences found in The Moon Garden.';
  } else if (name === 'menu') {
    game.unlocked = 2;
    game.screen = 'menu';
  }
}

const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);

function frame(now) {
  view.now = now;
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (!shot) {
    const before = game.screen;
    tick(game, dt);
    if (before === 'playing' && game.screen === 'timeup') playTimeUp();
    if (game.screen === 'playing' && game.level.timeLeft <= 10.5) {
      const whole = Math.ceil(game.level.timeLeft);
      if (whole !== lastWholeSecond) { lastWholeSecond = whole; playTick(); }
    }
  }
  if (game.screen !== announcedScreen) {
    announcedScreen = game.screen;
    if (game.screen === 'won') announce('Level complete!');
    if (game.screen === 'finished') announce('Every twin found. You win!');
    if (game.screen === 'timeup') announce("Time's up.");
  }
  drawGame(ctx, game, view);
  requestAnimationFrame(frame);
}

canvas.focus();
requestAnimationFrame(frame);
