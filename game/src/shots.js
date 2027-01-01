import { HOUSE, STEP, TEAMS } from './config.js';
import { createRandom } from './random.js';
import { addFloater, createMatch, showTitle, startMatch } from './match.js';
import { iceRead, launchStone, makeStone, stepStones } from './physics.js';

function restingStone(state, team, number, x, y, curl) {
  const stone = makeStone(team, number, x, y);
  stone.curl = curl;
  stone.trail = [{ x: x - 20, y: y + 116 }, { x: x - 8, y: y + 56 }, { x, y }];
  state.stones.push(stone);
  return stone;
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

function priorThrows(kinds, end) {
  return kinds.map((kind, i) => ({
    kind,
    power: 0.58 + ((i * 37) % 23) / 100,
    curl: ((i % 3) - 1) * 0.4,
    aimX: HOUSE.x + ((i % 3) - 1) * 40,
    aimY: HOUSE.y + (i % 2 ? 30 : -20),
    team: (1 + i) % 2,
    end,
    throwIndex: i,
  }));
}

function houseTableau(state, jitter, final = false) {
  const spots = final ? [
    { team: 0, x: -38, y: -38, curl: -0.4 }, { team: 1, x: 52, y: -31, curl: 0.5 },
    { team: 0, x: 20, y: 65, curl: -0.2 }, { team: 1, x: -94, y: -65, curl: 0.7 },
    { team: 0, x: 85, y: 25, curl: 0.3 }, { team: 1, x: -4, y: -92, curl: -0.6 },
    { team: 0, x: 83, y: -81, curl: 0.45 }, { team: 1, x: -63, y: 49, curl: -0.55 },
  ] : [
    { team: 1, x: -81, y: -47, curl: 0.45 }, { team: 0, x: 43, y: -31, curl: -0.55 },
    { team: 1, x: -4, y: -92, curl: 0.25 }, { team: 0, x: -38, y: 13, curl: 0.65 },
    { team: 1, x: 94, y: -65, curl: -0.35 }, { team: 0, x: 20, y: 65, curl: -0.2 },
    { team: 1, x: -72, y: 58, curl: 0.55 },
  ];
  spots.forEach((spot, index) => restingStone(state, spot.team, index + 1,
    HOUSE.x + spot.x + jitter * (index % 2 ? 0.18 : -0.18), HOUSE.y + spot.y, spot.curl));
}

export function stageShot(name, seed) {
  const state = createMatch(seed);
  const random = createRandom(seed);
  const jitter = (random() - 0.5) * 18;
  if (name === 'start' || !['play', 'end'].includes(name)) {
    showTitle(state);
    state.brush = [
      { x: HOUSE.x - 60, y: HOUSE.y + 80, team: 0, life: 0.9, angle: 0.5 },
      { x: HOUSE.x - 38, y: HOUSE.y + 104, team: 0, life: 0.8, angle: -0.4 },
      { x: HOUSE.x + 138, y: HOUSE.y - 6, team: 1, life: 0.8, angle: 0.4 },
      { x: HOUSE.x + 156, y: HOUSE.y + 20, team: 1, life: 0.7, angle: -0.5 },
      { x: HOUSE.x + 30, y: HOUSE.y + 128, team: 0, life: 0.6, angle: 0.2 },
    ];
    for (let i = 0; i < 8; i += 1) {
      state.brush.push({ x: HOUSE.x - 160 + i * 5, y: 460 - i * 10, team: 0, life: 0.85 - i * 0.06, angle: 0.35 + (i % 3) * 0.2 });
    }
    state.message = 'Two ends · four stones each · read the ice, own the button';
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
    state.aimX = HOUSE.x + 78 + jitter;
    state.aimY = HOUSE.y + 8;
    state.curl = 1.15;
    state.shotKind = 'DRAW';
    launchStone(state, 0, state.aimX, 0.74, state.curl, state.aimY, 'DRAW');
    state.lastShot = { kind: 'DRAW', power: 0.74, curl: state.curl, aimX: state.aimX, aimY: state.aimY, team: 0, end: 2 };
    state.shotLog = priorThrows(['DRAW', 'TAKEOUT', 'DRAW', 'DRAW', 'TAKEOUT', 'DRAW', 'TAKEOUT'], 2);
    state.shotLog.push({ ...state.lastShot, throwIndex: 7 });
    for (let i = 0; i < 40; i += 1) stepStones(state, STEP, 0);
    state.events.length = 0;
    state.phase = 'sliding';
    state.sweeping = true;
    state.lastImpact = 18;
    brushAlongTrail(state, 0, 48);
    // The rival's earlier stone keeps its own swept arc, so both teams show a brush trail.
    const rival = state.stones.find((s) => s.team === 1 && s.trail && s.trail.length > 1);
    if (rival) {
      for (let i = 1; i <= 10; i += 1) {
        const point = rival.trail[Math.max(0, rival.trail.length - 1 - i * 2)];
        state.brush.push({ x: point.x - 14, y: point.y + 10, team: 1, life: 0.75 - i * 0.05, angle: 0.45 });
        state.brush.push({ x: point.x + 13, y: point.y + 13, team: 1, life: 0.7 - i * 0.05, angle: -0.45 });
      }
    }
    state.message = 'SWEEPING · ' + iceRead(state).name + ' · the brush bends the line';
    addFloater(state, 'SWEEP +CURL', HOUSE.x - 200, HOUSE.y + 182, 0, 21);
    addFloater(state, 'HIT -18', HOUSE.x + 196, HOUSE.y + 126, 0, 20);
    return state;
  }
  state.end = 2; state.scores = [3, 2]; state.throwIndex = 8; state.hammer = 1;
  state.firstTeam = 1; state.turn = 0; state.winner = 0; state.tiebreak = false;
  state.phase = 'matchOver'; state.stones = []; state.activeStone = null;
  state.lastImpact = 24;
  state.lastShot = { kind: 'DRAW', power: 0.78, curl: -0.35, aimX: HOUSE.x + 52, aimY: HOUSE.y + 22, team: 0, end: 2 };
  state.shotLog = priorThrows(['DRAW', 'DRAW', 'TAKEOUT', 'DRAW', 'TAKEOUT', 'DRAW', 'DRAW'], 2);
  state.shotLog.push({ ...state.lastShot, throwIndex: 7 });
  houseTableau(state, jitter, true);
  state.brush = [
    { x: HOUSE.x - 70, y: HOUSE.y + 34, team: 0, life: 0.9, angle: 0.5 },
    { x: HOUSE.x + 158, y: HOUSE.y + 6, team: 1, life: 0.8, angle: -0.4 },
    { x: HOUSE.x + 10, y: HOUSE.y + 96, team: 0, life: 0.7, angle: 0.3 },
    { x: HOUSE.x + 90, y: HOUSE.y + 124, team: 1, life: 0.6, angle: -0.3 },
  ];
  state.history = [{ end: 1, scoringTeam: 1, points: 2 }, { end: 2, scoringTeam: 0, points: 3 }];
  state.lastEnd = state.history[1];
  state.message = TEAMS[0].name + ' wins the match';
  addFloater(state, '+3 ' + TEAMS[0].name, HOUSE.x - 210, HOUSE.y - 130, 0, 23);
  addFloater(state, 'STEAL · 3 WITHOUT HAMMER', HOUSE.x + 210, HOUSE.y - 132, 0, 15);
  return state;
}
