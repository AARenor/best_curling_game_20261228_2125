import { HOUSE, STEP } from './config.js';
import { addFloater, createMatch, showTitle, startMatch } from './match.js';
import { allStonesRest, launchStone, makeStone, stepStones } from './physics.js';

function settle(state, team, aimX, power, curl) {
  launchStone(state, team, aimX, power, curl);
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

function brushAlongTrail(state, team) {
  const live = state.activeStone;
  if (!live || live.trail.length < 2) return;
  for (let i = 1; i <= 4; i += 1) {
    const point = live.trail[Math.max(0, live.trail.length - 1 - i * 5)];
    state.brush.push({ x: point.x - 16, y: point.y + 12, team, life: 0.95 - i * 0.14 });
  }
}

export function stageShot(name, seed) {
  const state = createMatch(seed);
  if (name === 'start') {
    showTitle(state);
    state.brush = [{ x: 470, y: 280, team: 0, life: 0.8 }, { x: 590, y: 300, team: 1, life: 0.7 }];
    return state;
  }
  startMatch(state);
  if (name === 'play') {
    const script = [
      [1, HOUSE.x - 48, 0.58, 0.45], [0, HOUSE.x + 34, 0.62, -0.55],
      [1, HOUSE.x + 70, 0.66, -0.35], [0, HOUSE.x - 70, 0.57, 0.65],
      [1, HOUSE.x + 4, 0.61, 0.25], [0, HOUSE.x - 100, 0.6, 0.5],
      [1, HOUSE.x + 104, 0.63, -0.45],
    ];
    for (const shot of script) settle(state, shot[0], shot[1], shot[2], shot[3]);
    state.end = 2; state.scores = [0, 2]; state.hammer = 0; state.firstTeam = 1;
    state.history = [{ end: 1, scoringTeam: 1, points: 2 }];
    state.lastEnd = state.history[0];
    state.throwIndex = 7; state.turn = 0; state.aimX = HOUSE.x + 64; state.curl = 0.8;
    launchStone(state, 0, state.aimX, 0.67, state.curl);
    for (let i = 0; i < 58; i += 1) stepStones(state, STEP, 0);
    state.events.length = 0;
    state.phase = 'sliding'; state.sweeping = true;
    brushAlongTrail(state, 0);
    state.message = 'SWEEPING - the brush bends the line';
    addFloater(state, 'SWEEP +CURL', HOUSE.x + 64, HOUSE.y + 108, 0, 23);
    return state;
  }
  state.end = 2; state.scores = [3, 2]; state.throwIndex = 8; state.hammer = 0;
  state.firstTeam = 1; state.turn = 0; state.winner = 0; state.tiebreak = false;
  state.phase = 'matchOver'; state.stones = []; state.activeStone = null;
  restingStone(state, 0, 1, HOUSE.x - 34, HOUSE.y + 12, -0.4);
  restingStone(state, 1, 2, HOUSE.x + 46, HOUSE.y - 28, 0.5);
  restingStone(state, 0, 3, HOUSE.x + 18, HOUSE.y + 58, -0.2);
  restingStone(state, 1, 4, HOUSE.x - 78, HOUSE.y - 52, 0.7);
  restingStone(state, 0, 5, HOUSE.x + 76, HOUSE.y + 22, 0.3);
  restingStone(state, 1, 6, HOUSE.x - 4, HOUSE.y - 82, -0.6);
  state.brush = [{ x: 448, y: 282, team: 0, life: 0.9 }, { x: 600, y: 312, team: 1, life: 0.8 },
    { x: 520, y: 340, team: 0, life: 0.65 }];
  state.history = [{ end: 1, scoringTeam: 0, points: 3 }, { end: 2, scoringTeam: 1, points: 2 }];
  state.lastEnd = state.history[1];
  state.message = 'AURORA wins the match';
  addFloater(state, '+2 EMBER', HOUSE.x, HOUSE.y - 26, 1, 28);
  return state;
}
