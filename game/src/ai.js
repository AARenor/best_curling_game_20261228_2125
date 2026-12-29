import { HOUSE } from './config.js';
import { closestStones } from './physics.js';

export function planAiShot(state) {
  const random = state.random;
  const opponents = closestStones(state).filter((entry) => entry.stone.team === 0);
  const takeout = opponents.length > 0 && random() > 0.30;
  if (takeout) {
    const target = opponents[0].stone;
    return { kind: 'TAKEOUT', aimX: target.x + (random() - 0.5) * 10,
      aimY: target.y + (random() - 0.5) * 8, power: 0.80 + random() * 0.14,
      curl: (random() - 0.5) * 0.55, projected: 18 + Math.floor(random() * 8),
      note: 'Remove the Glacier stone' };
  }
  return { kind: 'DRAW', aimX: HOUSE.x + (random() - 0.5) * 92,
    aimY: HOUSE.y + (random() - 0.5) * 54, power: 0.54 + random() * 0.18,
    curl: (random() - 0.5) * 1.35, projected: 10 + Math.floor(random() * 5),
    note: 'Bend around the guard' };
}

export function aiBeat(plan, stage) {
  if (stage === 0) return 'READ ICE · 700 MS';
  if (stage === 1) return plan.kind + ' LINE · ' + plan.projected;
  return 'WEIGHT · ' + Math.round(plan.power * 100) + '%';
}
