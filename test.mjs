import assert from 'node:assert/strict';
import { HOUSE, SHEET, STEP } from './game/src/config.js';
import { createMatch, playerLaunch, startMatch, updateMatch } from './game/src/match.js';
import { closestStones, iceRead, launchStone, makeStone, stepStones } from './game/src/physics.js';
import { seedFrom } from './game/src/random.js';
import { stageShot } from './game/src/shots.js';
import { situation, shotInstruction } from './game/src/strategy.js';

const empty = createMatch(7);
empty.stones = [];
assert.deepEqual(closestStones(empty), [], 'empty sheet has no scoring stones');
const single = createMatch(7);
single.stones = [makeStone(1, 1, HOUSE.x + 20, HOUSE.y)];
assert.equal(closestStones(single).length, 1, 'one stone is scored');
const tied = createMatch(7);
tied.stones = [makeStone(0, 1, HOUSE.x - 10, HOUSE.y), makeStone(1, 2, HOUSE.x + 10, HOUSE.y)];
assert.equal(closestStones(tied)[0].distance, closestStones(tied)[1].distance, 'equal distances stay tied');
assert.equal(closestStones(tied)[0].stone.team, 0, 'ties have deterministic ordering');
assert.equal(seedFrom('not-a-number'), 1, 'invalid seeds fall back deterministically');
const boundary = createMatch(7);
startMatch(boundary);
const stone = launchStone(boundary, 0, SHEET.left - 500, 2, 4);
assert.equal(stone.curl, 1, 'curl is clamped');
assert.equal(boundary.phase, 'sliding');
assert.equal(playerLaunch(boundary, 0.5, HOUSE.x, 0), false, 'a second throw is rejected while sliding');

assert.deepEqual(new Set([0, 1, 2].map((seed) => iceRead({ seed, end: 1 }).name)),
  new Set(['TRUE ICE', 'SWING ICE', 'GRIP ICE']), 'all three ice reads are reachable');
function firstDeflection(seed) {
  const state = createMatch(seed);
  state.end = 1;
  const moving = makeStone(0, 1, SHEET.centerX, SHEET.hackY);
  moving.resting = false;
  moving.vy = -300;
  moving.curl = 1;
  state.stones = [moving];
  stepStones(state, STEP, -1);
  return moving.vx;
}
assert.notEqual(firstDeflection(0), firstDeflection(1), 'ice read changes curl physics');
assert.ok(Math.abs(firstDeflection(0)) > Math.abs(firstDeflection(1)), 'swing ice bends more than grip ice');

const match = createMatch(11);
startMatch(match);
let launches = 0;
for (let i = 0; i < 60 * 180 && match.phase !== 'matchOver'; i += 1) {
  if (match.phase === 'aim') {
    const kind = launches % 3 === 2 ? 'TAKEOUT' : 'DRAW';
    assert.equal(playerLaunch(match, 0.66, HOUSE.x + (launches % 3 - 1) * 35,
      launches % 2 ? 0.35 : -0.35, HOUSE.y, kind), true);
    launches += 1;
  }
  updateMatch(match, STEP, -1);
}
assert.equal(match.phase, 'matchOver', 'a complete match reaches a win state');
assert.ok(match.time < 120, 'the match finishes inside two minutes');
assert.ok(launches >= 8, 'both ends include player throws');
assert.ok(match.shotLog.length >= 8, 'every launched stone is recorded in the shot log');
assert.equal(match.shotLog[0].team, 0, 'the shot log identifies the player team');
for (const name of ['start', 'play', 'end']) {
  const a = stageShot(name, 23);
  const b = stageShot(name, 23);
  assert.deepEqual(a.stones, b.stones, name + ' is reproducible for a seed');
  assert.ok(a.stones.every((item) => Math.abs(item.curl) <= 1), name + ' keeps staged curl bounded');
}
const play = stageShot('play', 23);
assert.equal(play.phase, 'sliding', 'the cover frame shows a stone in motion');
assert.equal(play.stones.length, 10, 'the cover shows a ten-stone end with two guards');
assert.ok(play.stones.some((s) => Math.hypot(s.x - HOUSE.x, s.y - HOUSE.y) > 165), 'the cover shows a guard outside the rings');
assert.ok(play.brush.length > 0, 'the cover frame shows a brush trail');
assert.equal(play.lastImpact, 18, 'the cover frame carries visible impact feedback');
assert.deepEqual(play.history, [{ end: 1, scoringTeam: 1, points: 2 }], 'the cover frame shows end-by-end scoring');
assert.notDeepEqual(stageShot('start', 23).stones, stageShot('end', 23).stones, 'shot frames are visibly different states');
assert.equal(stageShot('end', 23).stones.length, 10, 'the final frame shows ten stones with wide guards');
assert.equal(stageShot('end', 23).lastShot.kind, 'DRAW', 'the end frame carries a final-shot summary');
assert.ok(situation(play).call.length > 0, 'strategy names a skip call');
assert.ok(situation(play).read.advice.length > 0, 'strategy explains the current ice read');
assert.ok(shotInstruction(play).includes('SWEEP'), 'strategy names the sweeping control');
const ai = createMatch(5);
startMatch(ai);
ai.phase = 'aiThink'; ai.turn = 1; ai.aiTimer = 0; ai.aiStage = -1;
ai.aiPlan = { kind: 'DRAW', aimX: HOUSE.x, aimY: HOUSE.y, power: 0.6, curl: 0, projected: 12, note: 'test' };
for (let i = 0; i < 120; i += 1) updateMatch(ai, STEP, -1);
assert.equal(ai.phase, 'aiThink', 'AI waits through its readable planning units');
for (let i = 0; i < 6; i += 1) updateMatch(ai, STEP, -1);
assert.equal(ai.phase, 'sliding', 'AI launches after three 700 ms units');
assert.equal(ai.shotLog.length, 1, 'AI shots are recorded too');
console.log(JSON.stringify({ ok: true, seconds: Number(match.time.toFixed(2)), launches,
  shotLog: match.shotLog.length, score: match.scores, winner: match.winner,
  aiMs: ai.aiTimer, coverStones: play.stones.length, ice: situation(play).read.name }));

// The presentation layer imports cleanly in Node (no DOM is touched at import time).
const { createRenderer } = await import('./game/src/render.js');
const { NAME, HOOK, FOOTER_COUNTS } = await import('./game/src/config.js');
assert.equal(typeof createRenderer, 'function', 'render.js exports the renderer composer');
assert.equal(NAME, 'SIXTEEN STONES', 'the game carries its own name');
assert.ok(HOOK.includes('ICE'), 'the hook names the ice-read mechanic');
assert.ok(FOOTER_COUNTS.includes('700 MS'), 'the footer states the AI pacing');
console.log(JSON.stringify({ render: 'imports cleanly', name: NAME }));
