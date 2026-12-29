import assert from 'node:assert/strict';
import { HOUSE, SHEET, STEP } from './game/src/config.js';
import { createMatch, playerLaunch, startMatch, updateMatch } from './game/src/match.js';
import { closestStones, launchStone, makeStone } from './game/src/physics.js';
import { stageShot } from './game/src/shots.js';

const empty = createMatch(7);
empty.stones = [];
assert.deepEqual(closestStones(empty), [], 'empty sheet has no scoring stones');
const tied = createMatch(7);
tied.stones = [makeStone(0, 1, HOUSE.x - 10, HOUSE.y), makeStone(1, 2, HOUSE.x + 10, HOUSE.y)];
assert.equal(closestStones(tied)[0].distance, closestStones(tied)[1].distance, 'equal distances stay tied');
assert.equal(closestStones(tied)[0].stone.team, 0, 'ties have deterministic ordering');
const boundary = createMatch(7);
startMatch(boundary);
const stone = launchStone(boundary, 0, SHEET.left - 500, 2, 4);
assert.equal(stone.curl, 1, 'curl is clamped');
assert.equal(boundary.phase, 'sliding');
assert.equal(playerLaunch(boundary, 0.5, HOUSE.x, 0), false, 'a second throw is rejected while sliding');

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
const shotA = stageShot('play', 23);
const shotB = stageShot('play', 23);
assert.deepEqual(shotA.stones, shotB.stones, 'the same seed reproduces the play frame');
assert.equal(shotA.phase, 'sliding', 'the cover frame shows a stone in motion');
assert.ok(shotA.brush.length > 0, 'the cover frame shows a brush trail');
assert.deepEqual(shotA.history, [{ end: 1, scoringTeam: 1, points: 2 }], 'the cover frame shows end-by-end scoring');
assert.notDeepEqual(stageShot('start', 23).stones, stageShot('end', 23).stones, 'shot frames are visibly different states');
const ai = createMatch(5);
startMatch(ai);
ai.phase = 'aiThink';
ai.turn = 1;
ai.aiPlan = { kind: 'DRAW', aimX: HOUSE.x, aimY: HOUSE.y, power: 0.6, curl: 0, projected: 12, note: 'test' };
ai.aiTimer = 0;
ai.aiStage = -1;
for (let i = 0; i < 120; i += 1) updateMatch(ai, STEP, -1);
assert.equal(ai.phase, 'aiThink', 'AI waits through its readable planning units');
for (let i = 0; i < 6; i += 1) updateMatch(ai, STEP, -1);
assert.equal(ai.phase, 'sliding', 'AI launches after three 700 ms units');
console.log(JSON.stringify({ ok: true, seconds: Number(match.time.toFixed(2)), launches, score: match.scores, winner: match.winner, aiMs: ai.aiTimer }));
