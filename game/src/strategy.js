import { MATCH, TEAMS } from './config.js';
import { closestStones, iceRead } from './physics.js';

export function situation(state) {
  const ranked = closestStones(state);
  const leader = ranked.length > 0 ? ranked[0] : null;
  const hammer = TEAMS[state.hammer] || TEAMS[0];
  const last = state.lastShot;
  const read = iceRead(state);
  let call = 'DRAW TO THE BUTTON';
  let detail = read.advice + '; sweep late to hold the line.';
  if (state.phase === 'aiThink') {
    call = state.aiPlan ? state.aiPlan.kind + ' / AI PLAN' : 'READ THE ICE';
    detail = state.aiPlan ? state.aiPlan.note : 'The rival is choosing a line.';
  } else if (leader && leader.stone.team === 1) {
    call = 'TAKEOUT OR GUARD';
    detail = 'SOLAR FLARE is closer; clear it or protect the house.';
  } else if (state.throwIndex >= MATCH.throwsPerEnd - 2) {
    call = 'LAST STONE / HAMMER';
    detail = 'The hammer is ' + hammer.name + '; finish the end with intent.';
  } else if (leader) {
    call = 'DRAW / ' + TEAMS[leader.stone.team].short + ' LEADS';
    detail = 'Button distance ' + Math.round(leader.distance) + ' px; choose the next shape.';
  }
  return { ranked, leader, hammer, call, detail, last, read,
    endLabel: 'END ' + state.end + ' / ' + MATCH.ends,
    scoreLine: state.scores[0] + ' - ' + state.scores[1] };
}

export function shotInstruction(state) {
  if (state.phase === 'title') return 'SPACE / CLICK TO START';
  if (state.phase === 'matchOver') return 'R / SPACE FOR REMATCH';
  if (state.phase === 'aiThink') return 'WATCH THE THREE 700 MS READS';
  if (state.phase === 'sliding') return 'HOLD F / SHIFT TO SWEEP';
  return '1 DRAW · 2 TAKEOUT · Q / E CURL · HOLD SPACE / MOUSE';
}
