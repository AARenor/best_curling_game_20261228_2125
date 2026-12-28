import assert from 'node:assert/strict';
import { HOUSE, SHEET, STEP } from './game/src/config.js';
import { createMatch, playerLaunch, startMatch, updateMatch } from './game/src/match.js';
import { closestStones, launchStone, makeStone } from './game/src/physics.js';

const empty = createMatch(7);
empty.stones = [];
assert.deepEqual(closestStones(empty), [], 'empty sheet has no scoring stones');
const tied = createMatch(7);
tied.stones = [makeStone(0, 1, HOUSE.x - 10, HOUSE.y), makeStone(1, 2, HOUSE.x + 10, HOUSE.y)];
assert.equal(closestStones(tied)[0].distance, closestStones(tied)[1].distance, 'equal distances stay tied');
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
    assert.equal(playerLaunch(match, 0.66, HOUSE.x + (launches % 3 - 1) * 35, launches % 2 ? 0.35 : -0.35), true);
    launches += 1;
  }
  updateMatch(match, STEP, -1);
}
assert.equal(match.phase, 'matchOver', 'a complete match reaches a win state');
assert.ok(match.time < 120, 'the match finishes inside two minutes');
assert.ok(launches >= 8, 'both ends include player throws');
console.log(JSON.stringify({ ok: true, seconds: Number(match.time.toFixed(2)), launches, score: match.scores, winner: match.winner }));
