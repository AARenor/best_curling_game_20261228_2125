import { HOUSE, MATCH } from './config.js';
import { createRandom } from './random.js';
import { aiBeat, planAiShot } from './ai.js';
import { allStonesRest, launchStone, makeStone, stepStones } from './physics.js';
import { scoreEnd } from './ends.js';

export function addFloater(state, text, x, y, team = 0, size = 24) {
  state.floaters.push({ text, x, y, team, size, life: 1.35, maxLife: 1.35 });
}

function demoStone(state, team, number, x, y, curl = 0) {
  const stone = makeStone(team, number, x, y);
  stone.curl = curl;
  stone.trail = [{ x: x + 14, y: y + 92 }, { x: x + 6, y: y + 48 }, { x, y }];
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
  demoStone(state, 0, 1, HOUSE.x - 82, HOUSE.y + 28, -0.5);
  demoStone(state, 1, 2, HOUSE.x + 72, HOUSE.y - 38, 0.6);
  demoStone(state, 0, 3, HOUSE.x + 12, HOUSE.y + 82, -0.2);
  demoStone(state, 1, 4, HOUSE.x - 104, HOUSE.y - 62, 0.4);
  demoStone(state, 0, 5, HOUSE.x + 104, HOUSE.y + 48, 0.25);
  demoStone(state, 1, 6, HOUSE.x - 12, HOUSE.y - 104, -0.35);
  state.message = 'Two ends · four stones each · own the button';
}

export function createMatch(seed) {
  const state = { seed, random: createRandom(seed), time: 0, phase: 'title',
    stones: [], activeStone: null, scores: [0, 0], end: 1, throwIndex: 0,
    firstTeam: 1, turn: 0, hammer: 1, winner: null, tiebreak: false,
    message: '', events: [], floaters: [], brush: [], aiPlan: null,
    aiTimer: 0, aiStage: -1, charge: 0, charging: false, aimX: HOUSE.x,
    aimY: HOUSE.y, curl: 0, shotKind: 'DRAW', summaryTimer: 0,
    lastEnd: null, history: [], sweeping: false, lastImpact: 0, lastShot: null,
    shotLog: [], soundEvent: '' };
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
  state.message = state.turn === 0 ? 'TIDELINE to throw · aim, weight, release' : 'SOLAR FLARE is reading the ice';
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
  state.lastImpact = 0;
  state.lastShot = null;
  state.shotLog = [];
  beginEnd(state);
}

export function playerLaunch(state, power, aimX, curl, aimY = state.aimY, kind = state.shotKind) {
  if (state.phase !== 'aim' || state.turn !== 0) return false;
  const stone = launchStone(state, 0, aimX, power, curl, aimY, kind);
  state.lastShot = { kind: stone.kind, power: stone.power, curl: stone.curl, aimX, aimY, team: 0, end: state.end };
  state.shotLog.push({ ...state.lastShot, throwIndex: state.throwIndex });
  state.charge = 0;
  state.charging = false;
  state.soundEvent = 'throw';
  return true;
}

function prepareTurn(state) {
  state.turn = throwTeam(state);
  state.aiTimer = 0;
  state.aiStage = -1;
  state.aiPlan = state.turn === 1 ? planAiShot(state) : null;
  state.phase = state.turn === 0 ? 'aim' : 'aiThink';
  state.charge = 0;
  state.charging = false;
  state.message = state.turn === 0 ? 'Your stone · choose draw or take-out' : 'SOLAR FLARE is reading the ice';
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
      state.soundEvent = 'hit';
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
  if (state.phase === 'aim' && state.charging) state.charge = Math.min(1, state.charge + dt * 0.82);
  if (state.phase === 'aiThink') {
    state.aiTimer += dt * 1000;
    const stage = Math.min(2, Math.floor(state.aiTimer / MATCH.aiUnitMs));
    if (stage !== state.aiStage && state.aiPlan) {
      state.aiStage = stage;
      addFloater(state, aiBeat(state.aiPlan, stage), HOUSE.x + 176, HOUSE.y + 92 + stage * 30, 1, 18);
    }
    if (state.aiTimer >= MATCH.aiUnitMs * 3 && state.aiPlan) {
      const plan = state.aiPlan;
      const stone = launchStone(state, 1, plan.aimX, plan.power, plan.curl, plan.aimY, plan.kind);
      state.lastShot = { kind: stone.kind, power: stone.power, curl: stone.curl, aimX: plan.aimX, aimY: plan.aimY, team: 1, end: state.end };
      state.shotLog.push({ ...state.lastShot, throwIndex: state.throwIndex });
      state.soundEvent = 'throw';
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
