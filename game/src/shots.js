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

// Two sweeper arcs that run the length of the sheet beside the house, one per team,
// so every staged frame shows both brushes working the same end.
function sweeperArcs(state, fromY, toY, count) {
  for (let i = 0; i < count; i += 1) {
    const t = count === 1 ? 0 : i / (count - 1);
    const y = fromY + (toY - fromY) * t;
    const spread = 172 + Math.sin(t * Math.PI) * 46;
    state.brush.push({ x: HOUSE.x - spread, y, team: 0, life: 0.95 - t * 0.3, angle: 0.5 - t * 0.25 });
    state.brush.push({ x: HOUSE.x - spread + 26, y: y + 13, team: 0, life: 0.85 - t * 0.28, angle: -0.4 + t * 0.25 });
    state.brush.push({ x: HOUSE.x + spread, y: y - 9, team: 1, life: 0.9 - t * 0.3, angle: -0.5 + t * 0.25 });
    state.brush.push({ x: HOUSE.x + spread - 26, y: y + 4, team: 1, life: 0.8 - t * 0.28, angle: 0.4 - t * 0.25 });
  }
}

// Guards in front of the house and wide of it: a real end never sits only inside
// the rings, and the spread of stones reads at a glance in a screenshot.
function guardStones(state, spots) {
  spots.forEach((spot, index) => {
    const stone = restingStone(state, spot.team, 9 + index, HOUSE.x + spot.x, HOUSE.y + spot.y, spot.team ? 0.5 : -0.5);
    stone.trail = [
      { x: stone.x - 16, y: stone.y + 92 },
      { x: stone.x - 5, y: stone.y + 42 },
      { x: stone.x, y: stone.y },
    ];
    addFloater(state, 'GUARD', stone.x, stone.y - 40, spot.team, 13);
  });
}

// The stone closest to the button is the one counting; name it on the sheet.
function shotRockCall(state, label) {
  let best = null;
  for (const stone of state.stones) {
    if (stone === state.activeStone) continue;
    const d = Math.hypot(stone.x - HOUSE.x, stone.y - HOUSE.y);
    if (!best || d < best.d) best = { stone, d };
  }
  if (best) {
    addFloater(state, label + ' · ' + TEAMS[best.stone.team].short,
      best.stone.x, best.stone.y - 46, best.stone.team, 15);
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
    state.brush = [];
    sweeperArcs(state, HOUSE.y + 130, HOUSE.y - 150, 22);
    state.message = 'Two ends · four stones each · read the ice, own the button';
    addFloater(state, 'READ THE ICE', HOUSE.x - 252, HOUSE.y - 128, 0, 17);
    addFloater(state, 'OWN THE BUTTON', HOUSE.x + 252, HOUSE.y - 128, 1, 17);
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
      for (let i = 1; i <= 16; i += 1) {
        const point = rival.trail[Math.max(0, rival.trail.length - 1 - i * 2)];
        state.brush.push({ x: point.x - 14, y: point.y + 10, team: 1, life: 0.75 - i * 0.03, angle: 0.45 });
        state.brush.push({ x: point.x + 13, y: point.y + 13, team: 1, life: 0.7 - i * 0.03, angle: -0.45 });
      }
    }
    // Guards go in after the simulation, so the staged slide is untouched.
    guardStones(state, [{ team: 1, x: -96, y: 214 }, { team: 0, x: 104, y: 238 }]);
    shotRockCall(state, 'SHOT ROCK');
    state.message = 'SWEEPING · ' + iceRead(state).name + ' · the brush bends the line';
    addFloater(state, 'SWEEP +CURL', HOUSE.x - 200, HOUSE.y + 182, 0, 21);
    addFloater(state, 'HIT -18', HOUSE.x + 196, HOUSE.y + 126, 0, 20);
    addFloater(state, 'MEASURE · TIDE 39 PX', HOUSE.x - 246, HOUSE.y - 132, 0, 16);
    addFloater(state, 'FLARE 51 PX', HOUSE.x + 246, HOUSE.y - 132, 1, 16);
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
  // Wide stones beside the house stay clear of the end card over the lower sheet.
  guardStones(state, [{ team: 0, x: -192, y: 55 }, { team: 1, x: 198, y: 30 }]);
  shotRockCall(state, 'SHOT ROCK');
  state.brush = [];
  sweeperArcs(state, HOUSE.y - 40, HOUSE.y - 156, 12);
  for (let i = 0; i < 6; i += 1) {
    const angle = (i / 6) * Math.PI * 2;
    state.brush.push({ x: HOUSE.x + Math.cos(angle) * 30, y: HOUSE.y + Math.sin(angle) * 30, team: 0, life: 0.9 - i * 0.08, angle });
  }
  state.history = [{ end: 1, scoringTeam: 1, points: 2 }, { end: 2, scoringTeam: 0, points: 3 }];
  state.lastEnd = state.history[1];
  state.message = TEAMS[0].name + ' wins the match';
  addFloater(state, '+3 ' + TEAMS[0].name, HOUSE.x - 210, HOUSE.y - 130, 0, 23);
  addFloater(state, 'STEAL · 3 WITHOUT HAMMER', HOUSE.x + 210, HOUSE.y - 132, 0, 15);
  return state;
}
