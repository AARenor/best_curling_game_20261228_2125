import { HOUSE } from './config.js';
import { closestStones, iceRead } from './physics.js';

export function planAiShot(state) {
  const random = state.random;
  const read = iceRead(state);
  const opponents = closestStones(state).filter((entry) => entry.stone.team === 0);
  const own = closestStones(state).filter((entry) => entry.stone.team === 1);
  const takeout = opponents.length > 0 && (own.length === 0 || random() > 0.28);
  if (takeout) {
    const target = opponents[0].stone;
    return { kind: 'TAKEOUT', aimX: target.x + (random() - 0.5) * 12,
      aimY: target.y + (random() - 0.5) * 10, power: 0.82 + random() * 0.13,
      curl: (random() - 0.5) * 0.48 * read.curl, projected: 20 + Math.floor(random() * 9),
      note: 'Clear the TIDELINE stone · ' + read.short };
  }
  const guard = own.length > 0 && random() > 0.55;
  return { kind: 'DRAW', aimX: HOUSE.x + (random() - 0.5) * (guard ? 150 : 96),
    aimY: HOUSE.y + (guard ? 116 : (random() - 0.5) * 62),
    power: 0.55 + random() * 0.17 + (read.short === 'GRIP' ? 0.04 : 0),
    curl: (random() - 0.5) * 1.45 * read.curl, projected: 10 + Math.floor(random() * 6),
    note: (guard ? 'Set a guard before the house' : 'Bend around the guard') + ' · ' + read.short };
}

export function aiBeat(plan, stage) {
  if (stage === 0) return 'READ ICE · 700 MS';
  if (stage === 1) return plan.kind + ' LINE · ' + plan.projected;
  return 'WEIGHT · ' + Math.round(plan.power * 100) + '%';
}
