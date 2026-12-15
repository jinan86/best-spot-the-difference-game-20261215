// state.js — the rules of Mothlight Twins: levels, scoring, timer, hints.
// Pure logic with no drawing, so the hunt can be reasoned about on its own.

import { HARBOR } from './scene-harbor.js';
import { WORKSHOP } from './scene-workshop.js';
import { GARDEN } from './scene-garden.js';

export const LEVELS = [HARBOR, WORKSHOP, GARDEN];
export const HINTS_PER_LEVEL = 3;
export const WRONG_TIME_PENALTY = 8;   // seconds
export const FIND_POINTS = 100;
export const HINT_COST = 50;

export function newGame() {
  return {
    screen: 'menu',            // menu | playing | won | timeup | finished
    levelIndex: 0,
    totalScore: 0,
    bestScore: Number(localStorage.getItem('mothlight-best') || 0),
    unlocked: Number(localStorage.getItem('mothlight-unlocked') || 0),
    muted: false,
    level: null,
  };
}

export function startLevel(game, levelIndex) {
  const def = LEVELS[levelIndex];
  game.levelIndex = levelIndex;
  game.screen = 'playing';
  game.level = {
    def,
    found: new Set(),
    findOrder: [],
    mistakes: 0,
    hintsLeft: HINTS_PER_LEVEL,
    hintTarget: null,          // { diff, until } while a hint ring shows
    streak: 0,
    bestStreak: 0,
    score: 0,
    timeLeft: def.timeLimit,
    elapsed: 0,
    lastFind: null,            // { diff, at } for the celebration pop
    lastWrong: null,           // { x, y, panel, at }
    message: `Find all ${def.diffs.length} differences. Click either picture.`,
    messageUntil: 0,
  };
  return game.level;
}

export function remaining(level) {
  return level.def.diffs.length - level.found.size;
}

export function diffAt(level, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const diff of level.def.diffs) {
    const d = Math.hypot(x - diff.x, y - diff.y);
    if (d <= diff.r && d < bestDist) { best = diff; bestDist = d; }
  }
  return best;
}

// One guess at panel coordinates (x, y). Returns what happened so the
// caller can play the right sound and flash the right marker.
export function guess(game, x, y, panel, now) {
  const level = game.level;
  if (game.screen !== 'playing') return 'ignored';
  const diff = diffAt(level, x, y);
  if (diff && !level.found.has(diff.id)) {
    level.found.add(diff.id);
    level.findOrder.push(diff.id);
    level.streak += 1;
    level.bestStreak = Math.max(level.bestStreak, level.streak);
    const streakBonus = Math.min(50, (level.streak - 1) * 10);
    const gained = FIND_POINTS + streakBonus;
    level.score += gained;
    level.lastFind = { diff, at: now, gained };
    if (level.hintTarget && level.hintTarget.diff.id === diff.id) level.hintTarget = null;
    const left = remaining(level);
    level.message = left
      ? `Found: ${diff.label}. +${gained} — ${left} to go.`
      : `Found: ${diff.label}. That was the last one!`;
    level.messageUntil = now + 3400;
    if (left === 0) finishLevel(game, now);
    return 'found';
  }
  if (diff) return 'already';   // clicking a found marker costs nothing
  level.mistakes += 1;
  level.streak = 0;
  level.timeLeft = Math.max(0, level.timeLeft - WRONG_TIME_PENALTY);
  level.score = Math.max(0, level.score - 25);
  level.lastWrong = { x, y, panel, at: now };
  level.message = `Nothing there — ${WRONG_TIME_PENALTY} seconds lost.`;
  level.messageUntil = now + 2200;
  if (level.timeLeft <= 0) game.screen = 'timeup';
  return 'wrong';
}

export function useHint(game, now) {
  const level = game.level;
  if (game.screen !== 'playing' || level.hintsLeft <= 0) return null;
  const unfound = level.def.diffs.filter((d) => !level.found.has(d.id));
  if (!unfound.length) return null;
  // Hint the difference nearest the middle of the hunt, so it feels fair
  // rather than pointing at the cruellest corner first.
  const diff = unfound[Math.floor(unfound.length / 2)];
  level.hintsLeft -= 1;
  level.score = Math.max(0, level.score - HINT_COST);
  level.hintTarget = { diff, at: now, until: now + 2600 };
  level.message = `A moth circles somewhere worth a second look… (−${HINT_COST})`;
  level.messageUntil = now + 2600;
  return diff;
}

export function tick(game, dtSeconds) {
  if (game.screen !== 'playing') return;
  const level = game.level;
  level.elapsed += dtSeconds;
  level.timeLeft -= dtSeconds;
  if (level.timeLeft <= 0) {
    level.timeLeft = 0;
    game.screen = 'timeup';
  }
}

export function finishLevel(game, now) {
  const level = game.level;
  const timeBonus = Math.round(level.timeLeft) * 2;
  level.timeBonus = timeBonus;
  level.score += timeBonus;
  level.stars = level.mistakes === 0 && level.hintsLeft === HINTS_PER_LEVEL ? 3
    : level.mistakes <= 3 ? 2 : 1;
  game.totalScore += level.score;
  game.unlocked = Math.max(game.unlocked, Math.min(LEVELS.length - 1, game.levelIndex + 1));
  localStorage.setItem('mothlight-unlocked', String(game.unlocked));
  if (game.levelIndex === LEVELS.length - 1) {
    game.screen = 'finished';
    if (game.totalScore > game.bestScore) {
      game.bestScore = game.totalScore;
      localStorage.setItem('mothlight-best', String(game.bestScore));
    }
  } else {
    game.screen = 'won';
  }
  level.finishedAt = now;
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
