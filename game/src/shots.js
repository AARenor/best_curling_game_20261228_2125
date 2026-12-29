import { HOUSE, STEP, TEAMS } from './config.js';
import { createRandom } from './random.js';
import { addFloater, createMatch, showTitle, startMatch } from './match.js';
import { allStonesRest, launchStone, makeStone, stepStones } from './physics.js';

function settle(state, team, aimX, power, curl, aimY = HOUSE.y, kind = 'DRAW') {
  launchStone(state, team, aimX, power, curl, aimY, kind);
  for (let i = 0; i < 60 * 12 && !allStonesRest(state); i += 1) {
    stepStones(state, STEP, -1);
    state.events.length = 0;
  }
  state.activeStone = null;
}

function restingStone(state, team, number, x, y, curl) {
  const stone = makeStone(team, number, x, y);
  stone.curl = curl;
  stone.trail = [{ x: x - 18, y: y + 100 }, { x: x - 8, y: y + 52 }, { x, y }];
  state.stones.push(stone);
}

function brushAlongTrail(state, team, marks = 4) {
  const live = state.activeStone;
  if (!live) return;
  if (live.trail.length < 2) {
    state.brush.push({ x: live.x - 16, y: live.y + 12, team, life: 0.9 });
    state.brush.push({ x: live.x + 14, y: live.y + 16, team, life: 0.8 });
    return;
  }
  for (let i = 1; i <= marks; i += 1) {
    const point = live.trail[Math.max(0, live.trail.length - 1 - i * 4)];
    state.brush.push({ x: point.x - 16, y: point.y + 12, team, life: 0.95 - i * 0.09 });
    state.brush.push({ x: point.x + 14, y: point.y + 16, team, life: 0.8 - i * 0.08 });
  }
}

export function stageShot(name, seed) {
  const state = createMatch(seed);
  const random = createRandom(seed);
  const jitter = (random() - 0.5) * 16;
  if (name === 'start') {
    showTitle(state);
    state.brush = [{ x: 470, y: 280, team: 0, life: 0.8 }, { x: 590, y: 300, team: 1, life: 0.7 },
      { x: 520, y: 350, team: 0, life: 0.55 }];
    state.message = 'Two ends. Four stones each. Own the button.';
    return state;
  }
  startMatch(state);
  if (name === 'play') {
    state.end = 2;
    state.scores = [0, 2];
    state.hammer = 0;
    state.firstTeam = 1;
    state.history = [{ end: 1, scoringTeam: 1, points: 2 }];
    state.lastEnd = state.history[0];
    const script = [
      [1, HOUSE.x - 48, 0.58, 0.45, HOUSE.y + 10, 'DRAW'],
      [0, HOUSE.x + 34, 0.62, -0.55, HOUSE.y - 10, 'DRAW'],
      [1, HOUSE.x + 70, 0.78, -0.35, HOUSE.y - 20, 'TAKEOUT'],
      [0, HOUSE.x - 70, 0.57, 0.65, HOUSE.y + 20, 'DRAW'],
      [1, HOUSE.x + 4, 0.61, 0.25, HOUSE.y, 'DRAW'],
    ];
    for (const shot of script) settle(state, shot[0], shot[1] + jitter * 0.25, shot[2], shot[3], shot[4], shot[5]);
    state.throwIndex = 5;
    state.turn = 0;
    state.aimX = HOUSE.x + 64 + jitter;
    state.aimY = HOUSE.y + 12;
    state.curl = 0.8;
    state.shotKind = 'DRAW';
    launchStone(state, 0, state.aimX, 0.67, state.curl, state.aimY, 'DRAW');
    for (let i = 0; i < 42; i += 1) stepStones(state, STEP, 0);
    state.events.length = 0;
    state.phase = 'sliding';
    state.sweeping = true;
    brushAlongTrail(state, 0, 7);
    state.message = 'SWEEPING - the brush bends the line';
    addFloater(state, 'SWEEP +CURL', HOUSE.x - 186, HOUSE.y + 96, 0, 23);
    addFloater(state, 'DRAW · 67%', HOUSE.x + 164, HOUSE.y + 112, 0, 20);
    addFloater(state, 'END 2 · GLACIER STONE AWAY', HOUSE.x, HOUSE.y - 132, 0, 18);
    return state;
  }
  state.end = 2; state.scores = [3, 2]; state.throwIndex = 8; state.hammer = 0;
  state.firstTeam = 1; state.turn = 0; state.winner = 0; state.tiebreak = false;
  state.phase = 'matchOver'; state.stones = []; state.activeStone = null;
  restingStone(state, 0, 1, HOUSE.x - 34 + jitter * 0.2, HOUSE.y + 12, -0.4);
  restingStone(state, 1, 2, HOUSE.x + 46, HOUSE.y - 28 + jitter * 0.2, 0.5);
  restingStone(state, 0, 3, HOUSE.x + 18, HOUSE.y + 58, -0.2);
  restingStone(state, 1, 4, HOUSE.x - 78, HOUSE.y - 52, 0.7);
  restingStone(state, 0, 5, HOUSE.x + 76, HOUSE.y + 22, 0.3);
  restingStone(state, 1, 6, HOUSE.x - 4, HOUSE.y - 82, -0.6);
  restingStone(state, 0, 7, HOUSE.x + 52, HOUSE.y - 64, 0.45);
  restingStone(state, 1, 8, HOUSE.x - 56, HOUSE.y + 44, -0.55);
  state.brush = [{ x: 448, y: 282, team: 0, life: 0.9 }, { x: 600, y: 312, team: 1, life: 0.8 },
    { x: 520, y: 340, team: 0, life: 0.65 }, { x: 560, y: 370, team: 1, life: 0.5 }];
  state.history = [{ end: 1, scoringTeam: 0, points: 3 }, { end: 2, scoringTeam: 1, points: 2 }];
  state.lastEnd = state.history[1];
  state.message = TEAMS[0].name + ' wins the match';
  addFloater(state, '+2 ' + TEAMS[1].name, HOUSE.x + 150, HOUSE.y - 96, 1, 28);
  addFloater(state, 'FINAL · ' + TEAMS[0].name + ' 3 - ' + TEAMS[1].name + ' 2', HOUSE.x, HOUSE.y + 128, 0, 20);
  return state;
}
