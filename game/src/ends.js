import { HOUSE, MATCH, TEAMS } from './config.js';
import { closestStones } from './physics.js';
import { addFloater } from './match.js';

// End scoring lives in this one file: which stones count in the house, how many
// points an end is worth, who carries the hammer into the next end, and how a
// tied match is measured on the button.
export function houseStones(state) {
  return closestStones(state).filter((entry) => entry.distance <= HOUSE.radii[0]);
}

export function finishMatch(state) {
  const closest = houseStones(state).length ? houseStones(state) : closestStones(state);
  let winner = state.scores[0] === state.scores[1] ? -1 : (state.scores[0] > state.scores[1] ? 0 : 1);
  state.tiebreak = winner < 0;
  if (winner < 0) {
    const blue = closest.find((entry) => entry.stone.team === 0);
    const red = closest.find((entry) => entry.stone.team === 1);
    if (blue && !red) winner = 0;
    else if (red && !blue) winner = 1;
    else if (blue && red) winner = blue.distance <= red.distance ? 0 : 1;
    else winner = state.hammer;
  }
  state.winner = winner;
  state.phase = 'matchOver';
  state.message = TEAMS[winner].name + ' wins the match';
  state.soundEvent = 'win';
  addFloater(state, TEAMS[winner].name + ' WINS', HOUSE.x, HOUSE.y - 12, winner, 34);
}

export function scoreEnd(state) {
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
  state.message = 'End ' + state.end + ' complete · next end coming up';
}
