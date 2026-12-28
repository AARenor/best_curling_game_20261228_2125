import { HOUSE } from './config.js';
import { closestStones } from './physics.js';

export function planAiShot(state) {
  const random = state.random;
  const opponents = closestStones(state).filter((entry) => entry.stone.team === 0);
  const takeout = opponents.length > 0 && random() > 0.32;
  if (takeout) {
    const target = opponents[0].stone;
    return { kind: 'TAKEOUT', aimX: target.x + (random() - 0.5) * 12,
      power: 0.78 + random() * 0.16, curl: (random() - 0.5) * 0.7,
      note: 'Remove the blue stone' };
  }
  return { kind: 'DRAW', aimX: HOUSE.x + (random() - 0.5) * 96,
    power: 0.52 + random() * 0.2, curl: (random() - 0.5) * 1.5,
    note: 'Bend around the guard' };
}

export function aiBeat(plan, stage) {
  if (stage === 0) return 'READ ICE';
  if (stage === 1) return plan.kind + ' LINE';
  return 'WEIGHT ' + Math.round(plan.power * 100);
}
