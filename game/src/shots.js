import { HOUSE, STEP, TEAMS } from './config.js';
import { createRandom } from './random.js';
import { addFloater, createMatch, showTitle, startMatch } from './match.js';
import { launchStone, makeStone, stepStones } from './physics.js';

function restingStone(state, team, number, x, y, curl) {
  const stone = makeStone(team, number, x, y);
  stone.curl = curl;
  stone.trail = [{ x: x - 20, y: y + 116 }, { x: x - 8, y: y + 56 }, { x, y }];
  state.stones.push(stone);
}

function brushAlongTrail(state, team, marks = 4) {
  const live = state.activeStone;
  if (!live) return;
  if (live.trail.length < 2) {
    state.brush.push({ x: live.x - 18, y: live.y + 12, team, life: 0.9, angle: 0.4 });
    state.brush.push({ x: live.x + 16, y: live.y + 16, team, life: 0.8, angle: -0.4 });
    return;
  }
  for (let i = 1; i <= marks; i += 1) {
    const point = live.trail[Math.max(0, live.trail.length - 1 - i * 3)];
    state.brush.push({ x: point.x - 18, y: point.y + 12, team, life: 0.98 - i * 0.07, angle: 0.5 });
    state.brush.push({ x: point.x + 16, y: point.y + 16, team, life: 0.88 - i * 0.06, angle: -0.5 });
  }
}

function houseTableau(state, jitter, final = false) {
  const spots = final ? [
    [0, -34, -34, 12, -0.4], [1, 46, -28, 0.5], [0, 18, 58, -0.2], [1, -78, -52, 0.7],
    [0, 76, 22, 0.3], [1, -4, -82, -0.6], [0, 52, -64, 0.45], [1, -56, 44, -0.55],
  ] : [
    [1, -72, -42, 0.45], [0, 38, -28, -0.55], [1, -4, -82, 0.25], [0, -34, 12, 0.65],
    [1, 76, -52, -0.35], [0, 18, 58, -0.2], [1, -56, 44, 0.55],
  ];
  spots.forEach((spot, index) => restingStone(state, spot[0], index + 1,
    HOUSE.x + spot[1] + jitter * (index % 2 ? 0.18 : -0.18), HOUSE.y + spot[2], spot[3]));
}

export function stageShot(name, seed) {
  const state = createMatch(seed);
  const random = createRandom(seed);
  const jitter = (random() - 0.5) * 18;
  if (name === 'start' || !['play', 'end'].includes(name)) {
    showTitle(state);
    state.brush = [
      { x: 530, y: 330, team: 0, life: 0.9, angle: 0.5 }, { x: 552, y: 354, team: 0, life: 0.8, angle: -0.4 },
      { x: 728, y: 300, team: 1, life: 0.8, angle: 0.4 }, { x: 746, y: 326, team: 1, life: 0.7, angle: -0.5 },
      { x: 620, y: 402, team: 0, life: 0.6, angle: 0.2 },
    ];
    state.message = 'Two ends · four stones each · own the button';
    return state;
  }
  startMatch(state);
  if (name === 'play') {
    state.end = 2;
    state.scores = [1, 2];
    state.hammer = 0;
    state.firstTeam = 1;
    state.history = [{ end: 1, scoringTeam: 1, points: 2 }];
    state.lastEnd = state.history[0];
    houseTableau(state, jitter);
    state.throwIndex = 7;
    state.turn = 0;
    state.aimX = HOUSE.x + 64 + jitter;
    state.aimY = HOUSE.y + 12;
    state.curl = 0.8;
    state.shotKind = 'DRAW';
    launchStone(state, 0, state.aimX, 0.70, state.curl, state.aimY, 'DRAW');
    for (let i = 0; i < 26; i += 1) stepStones(state, STEP, 0);
    state.events.length = 0;
    state.phase = 'sliding';
    state.sweeping = true;
    brushAlongTrail(state, 0, 22);
    restingStone(state, 1, 8, HOUSE.x - 96, HOUSE.y + 66, 0.5);
    restingStone(state, 0, 9, HOUSE.x + 88, HOUSE.y - 70, -0.45);
    state.message = 'SWEEPING · the brush bends the line';
    addFloater(state, 'SWEEP +CURL', HOUSE.x - 268, HOUSE.y + 158, 0, 23);
    addFloater(state, 'DRAW · 70%', HOUSE.x + 252, HOUSE.y + 162, 0, 20);
    addFloater(state, 'END 2 · TIDELINE STONE AWAY', HOUSE.x, HOUSE.y - 172, 0, 18);
    addFloater(state, 'BUTTON · 4 PX', HOUSE.x + 150, HOUSE.y + 96, 0, 16);
    return state;
  }
  state.end = 2; state.scores = [3, 2]; state.throwIndex = 8; state.hammer = 1;
  state.firstTeam = 1; state.turn = 0; state.winner = 0; state.tiebreak = false;
  state.phase = 'matchOver'; state.stones = []; state.activeStone = null;
  state.lastShot = { kind: 'DRAW', power: 0.78, curl: -0.35, aimX: HOUSE.x + 52, aimY: HOUSE.y + 22, team: 0, end: 2 };
  state.shotLog = [{ ...state.lastShot, throwIndex: 7 }];
  houseTableau(state, jitter, true);
  state.brush = [
    { x: 520, y: 340, team: 0, life: 0.9, angle: 0.5 }, { x: 748, y: 312, team: 1, life: 0.8, angle: -0.4 },
    { x: 600, y: 402, team: 0, life: 0.7, angle: 0.3 }, { x: 680, y: 430, team: 1, life: 0.6, angle: -0.3 },
  ];
  state.history = [{ end: 1, scoringTeam: 1, points: 2 }, { end: 2, scoringTeam: 0, points: 3 }];
  state.lastEnd = state.history[1];
  state.message = TEAMS[0].name + ' wins the match';
  addFloater(state, '+3 ' + TEAMS[0].name, HOUSE.x + 262, HOUSE.y - 148, 0, 30);
  addFloater(state, 'FINAL · TIDELINE 3 - SOLAR FLARE 2', HOUSE.x, HOUSE.y + 196, 0, 24);
  addFloater(state, 'STEAL · 3 POINTS WITHOUT THE HAMMER', HOUSE.x, HOUSE.y + 228, 0, 16);
  return state;
}
