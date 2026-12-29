import { HOUSE, MATCH, TEAMS } from './config.js';
import { createRandom } from './random.js';
import { aiBeat, planAiShot } from './ai.js';
import { allStonesRest, closestStones, launchStone, makeStone, stepStones } from './physics.js';

export function addFloater(state, text, x, y, team = 0, size = 24) {
  state.floaters.push({ text, x, y, team, size, life: 1.35, maxLife: 1.35 });
}

function demoStone(state, team, number, x, y, curl = 0) {
  const stone = makeStone(team, number, x, y);
  stone.curl = curl;
  stone.trail = [{ x: x + 12, y: y + 84 }, { x: x + 5, y: y + 48 }, { x, y }];
  state.stones.push(stone);
  return stone;
}

export function showTitle(state) {
  state.phase = 'title';
  state.stones = [];
  state.scores = [0, 0];
  state.end = 1;
  state.throwIndex = 0;
  state.hammer = 1;
  state.winner = null;
  state.floaters = [];
  state.brush = [];
  demoStone(state, 0, 1, HOUSE.x - 42, HOUSE.y + 18, -0.5);
  demoStone(state, 1, 2, HOUSE.x + 38, HOUSE.y - 22, 0.6);
  demoStone(state, 0, 3, HOUSE.x + 4, HOUSE.y + 62, -0.2);
  demoStone(state, 1, 4, HOUSE.x - 76, HOUSE.y - 54, 0.4);
  demoStone(state, 0, 5, HOUSE.x + 78, HOUSE.y + 40, 0.25);
  demoStone(state, 1, 6, HOUSE.x - 10, HOUSE.y - 88, -0.35);
  state.message = 'Two ends. Four stones each. Own the button.';
}

export function createMatch(seed) {
  const state = { seed, random: createRandom(seed), time: 0, phase: 'title',
    stones: [], activeStone: null, scores: [0, 0], end: 1, throwIndex: 0,
    firstTeam: 1, turn: 0, hammer: 1, winner: null, tiebreak: false,
    message: '', events: [], floaters: [], brush: [], aiPlan: null,
    aiTimer: 0, aiStage: -1, charge: 0, charging: false, aimX: HOUSE.x,
    aimY: HOUSE.y, curl: 0, shotKind: 'DRAW', summaryTimer: 0,
    lastEnd: null, history: [], sweeping: false, lastImpact: 0 };
  showTitle(state);
  return state;
}

export function throwTeam(state) {
  return (state.firstTeam + state.throwIndex) % 2;
}

export function beginEnd(state) {
  state.stones = [];
  state.activeStone = null;
  state.throwIndex = 0;
  state.firstTeam = 1 - state.hammer;
  state.turn = state.firstTeam;
  state.aiTimer = 0;
  state.aiStage = -1;
  state.aiPlan = state.turn === 1 ? planAiShot(state) : null;
  state.phase = state.turn === 0 ? 'aim' : 'aiThink';
  state.charge = 0;
  state.charging = false;
  state.summaryTimer = 0;
  state.lastEnd = null;
  state.aimX = HOUSE.x;
  state.aimY = HOUSE.y;
  state.message = state.turn === 0 ? TEAMS[0].name + ' to throw - aim, weight, release' : TEAMS[1].name + ' is reading the ice';
}

export function startMatch(state) {
  state.scores = [0, 0];
  state.end = 1;
  state.hammer = 1;
  state.winner = null;
  state.tiebreak = false;
  state.history = [];
  state.floaters = [];
  state.brush = [];
  state.time = 0;
  state.shotKind = 'DRAW';
  beginEnd(state);
}

export function playerLaunch(state, power, aimX, curl, aimY = state.aimY, kind = state.shotKind) {
  if (state.phase !== 'aim' || state.turn !== 0) return false;
  launchStone(state, 0, aimX, power, curl, aimY, kind);
  state.charge = 0;
  state.charging = false;
  return true;
}

function prepareTurn(state) {
  state.turn = throwTeam(state);
  state.aiTimer = 0;
  state.aiStage = -1;
  state.aiPlan = state.turn === 1 ? planAiShot(state) : null;
  state.phase = state.turn === 0 ? 'aim' : 'aiThink';
  state.message = state.turn === 0 ? 'Your stone - choose draw or take-out' : TEAMS[1].name + ' is reading the ice';
}

function houseStones(state) {
  return closestStones(state).filter((entry) => entry.distance <= HOUSE.radii[0]);
}

function finishMatch(state) {
  const closest = houseStones(state).length ? houseStones(state) : closestStones(state);
  let winner = state.scores[0] === state.scores[1] ? -1 : (state.scores[0] > state.scores[1] ? 0 : 1);
  state.tiebreak = winner < 0;
  if (winner < 0) {
    const blue = closest.find((entry) => entry.stone.team === 0);
    const red = closest.find((entry) => entry.stone.team === 1);
    if (blue && red) winner = blue.distance <= red.distance ? 0 : 1;
    else winner = state.hammer;
  }
  state.winner = winner;
  state.phase = 'matchOver';
  state.message = TEAMS[winner].name + ' wins the match';
  addFloater(state, TEAMS[winner].name + ' WINS', HOUSE.x, HOUSE.y - 12, winner, 34);
}

function scoreEnd(state) {
  const closest = houseStones(state);
  let scoringTeam = -1;
  let points = 0;
  if (closest.length > 0) {
    scoringTeam = closest[0].stone.team;
    const opponentBest = closest.find((entry) => entry.stone.team !== scoringTeam);
    const limit = opponentBest ? opponentBest.distance : Infinity;
    points = closest.filter((entry) => entry.stone.team === scoringTeam && entry.distance < limit).length;
    state.scores[scoringTeam] += points;
  }
  state.lastEnd = { end: state.end, scoringTeam, points };
  state.history.push(state.lastEnd);
  if (points > 0) addFloater(state, '+' + points + ' ' + TEAMS[scoringTeam].name, HOUSE.x, HOUSE.y - 30, scoringTeam, 30);
  else addFloater(state, 'BLANK END', HOUSE.x, HOUSE.y - 30, state.hammer, 25);
  if (state.end >= MATCH.ends) {
    finishMatch(state);
    return;
  }
  if (points > 0) state.hammer = 1 - scoringTeam;
  state.phase = 'endSummary';
  state.summaryTimer = 0;
  state.message = 'End ' + state.end + ' complete - next end coming up';
}

function finishThrow(state) {
  state.throwIndex += 1;
  state.activeStone = null;
  if (state.throwIndex >= MATCH.throwsPerEnd) scoreEnd(state);
  else prepareTurn(state);
}

function processEvents(state) {
  for (const event of state.events) {
    if (event.type === 'impact') {
      state.lastImpact = event.amount;
      addFloater(state, 'HIT -' + event.amount, event.x, event.y - 20, event.team, 22);
    } else if (event.type === 'out') addFloater(state, 'OUT', event.x, event.y, event.team, 22);
  }
  state.events.length = 0;
}

export function updateMatch(state, dt, sweepingTeam = -1) {
  state.time += dt;
  for (const floater of state.floaters) floater.life -= dt;
  state.floaters = state.floaters.filter((floater) => floater.life > 0);
  for (const mark of state.brush) mark.life -= dt * 1.5;
  state.brush = state.brush.filter((mark) => mark.life > 0);
  if (state.phase === 'aim' && state.charging) state.charge = Math.min(1, state.charge + dt * 0.72);
  if (state.phase === 'aiThink') {
    state.aiTimer += dt * 1000;
    const stage = Math.min(2, Math.floor(state.aiTimer / MATCH.aiUnitMs));
    if (stage !== state.aiStage && state.aiPlan) {
      state.aiStage = stage;
      addFloater(state, aiBeat(state.aiPlan, stage), HOUSE.x + 176, HOUSE.y + 92 + stage * 30, 1, 18);
    }
    if (state.aiTimer >= MATCH.aiUnitMs * 3 && state.aiPlan) {
      const plan = state.aiPlan;
      launchStone(state, 1, plan.aimX, plan.power, plan.curl, plan.aimY, plan.kind);
      addFloater(state, (plan.kind === 'TAKEOUT' ? 'HIT -' : 'DRAW +') + plan.projected,
        plan.aimX, HOUSE.y + 86, 1, 25);
    }
  } else if (state.phase === 'sliding') {
    stepStones(state, dt, sweepingTeam);
    processEvents(state);
    if (allStonesRest(state)) finishThrow(state);
  } else if (state.phase === 'endSummary') {
    state.summaryTimer += dt;
    if (state.summaryTimer > 1.8) {
      state.end += 1;
      beginEnd(state);
    }
  }
}
