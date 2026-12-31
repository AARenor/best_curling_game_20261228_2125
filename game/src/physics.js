import { HOUSE, ICE_READS, SHEET, STONE_RADIUS } from './config.js';

export function makeStone(team, number, x, y) {
  return { team, number, x, y, vx: 0, vy: 0, curl: 0, active: true,
    resting: true, restTime: 0, trail: [], trailTick: 0, sweep: 0, hitCooldown: 0,
    kind: 'DRAW', aimY: HOUSE.y, power: 0 };
}

export function distanceToButton(stone) {
  return Math.hypot(stone.x - HOUSE.x, stone.y - HOUSE.y);
}

export function iceRead(state) {
  const index = ((Math.trunc(state.seed || 0) + state.end * 7) % ICE_READS.length + ICE_READS.length) % ICE_READS.length;
  return ICE_READS[index];
}

function finite(value, fallback) {
  return Number.isFinite(value) ? value : fallback;
}

export function launchStone(state, team, aimX, power, curl, aimY = HOUSE.y, kind = 'DRAW') {
  const stone = makeStone(team, state.stones.length + 1,
    SHEET.centerX + (team === 0 ? -18 : 18), SHEET.hackY);
  const targetX = finite(aimX, HOUSE.x);
  const targetY = finite(aimY, HOUSE.y);
  const dx = targetX - stone.x;
  const dy = targetY - stone.y;
  const length = Math.hypot(dx, dy) || 1;
  const weight = Math.max(0, Math.min(1, finite(power, 0.6)));
  const shotKind = kind === 'TAKEOUT' ? 'TAKEOUT' : 'DRAW';
  const speed = 270 + weight * 460 + (shotKind === 'TAKEOUT' ? 80 : 0);
  stone.vx = dx / length * speed;
  stone.vy = dy / length * speed;
  stone.curl = Math.max(-1, Math.min(1, finite(curl, 0)));
  stone.kind = shotKind;
  stone.aimY = targetY;
  stone.power = weight;
  stone.resting = false;
  stone.trail = [{ x: stone.x, y: stone.y }];
  state.stones.push(stone);
  state.activeStone = stone;
  state.turn = team;
  state.phase = 'sliding';
  state.message = (team === 0 ? 'TIDELINE' : 'SOLAR FLARE') + ' stone away · hold F to sweep';
  return stone;
}

function addTrail(state, stone) {
  stone.trailTick += 1;
  if (stone.trailTick % 3 === 0) {
    stone.trail.push({ x: stone.x, y: stone.y });
    if (stone.trail.length > 48) stone.trail.shift();
  }
  if (stone.sweep > 0 && stone.trailTick % 2 === 0 && state.brush) {
    state.brush.push({ x: stone.x + (stone.team === 0 ? -23 : 23), y: stone.y + 9,
      team: stone.team, life: 1, angle: stone.curl });
    if (state.brush.length > 160) state.brush.shift();
  }
}

function collideStones(state, events) {
  const stones = state.stones;
  for (let i = 0; i < stones.length; i += 1) {
    const a = stones[i];
    if (!a.active) continue;
    for (let j = i + 1; j < stones.length; j += 1) {
      const b = stones[j];
      if (!b.active || (a.resting && b.resting)) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const distance = Math.hypot(dx, dy);
      if (distance >= STONE_RADIUS * 2) continue;
      const nx = distance > 0.001 ? dx / distance : 1;
      const ny = distance > 0.001 ? dy / distance : 0;
      const overlap = STONE_RADIUS * 2 - distance;
      a.x -= nx * overlap / 2; a.y -= ny * overlap / 2;
      b.x += nx * overlap / 2; b.y += ny * overlap / 2;
      const relative = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (relative < 0) {
        const impulse = -(1 + 0.86) * relative / 2;
        a.vx -= impulse * nx; a.vy -= impulse * ny;
        b.vx += impulse * nx; b.vy += impulse * ny;
        a.resting = false; b.resting = false;
        a.restTime = 0; b.restTime = 0;
        if (a.hitCooldown <= 0 && b.hitCooldown <= 0) {
          const amount = Math.max(1, Math.round(Math.abs(relative) / 10));
          events.push({ type: 'impact', x: (a.x + b.x) / 2, y: (a.y + b.y) / 2,
            amount, team: b.team });
          a.hitCooldown = 0.18; b.hitCooldown = 0.18;
        }
      }
    }
  }
}

export function stepStones(state, dt, sweepingTeam = -1) {
  const events = [];
  const scale = dt * 60;
  const read = iceRead(state);
  for (const stone of state.stones) {
    if (!stone.active || stone.resting) continue;
    stone.hitCooldown = Math.max(0, stone.hitCooldown - dt);
    const oldVx = stone.vx;
    const oldVy = stone.vy;
    const speed = Math.hypot(oldVx, oldVy);
    if (speed > 0.01) {
      const sweeping = stone.team === sweepingTeam;
      stone.sweep = sweeping ? 1 : Math.max(0, stone.sweep - dt * 5);
      const curlAcceleration = stone.curl * (sweeping ? 148 : 76) * read.curl * Math.min(1, speed / 260);
      stone.vx += (-oldVy / speed) * curlAcceleration * dt;
      stone.vy += (oldVx / speed) * curlAcceleration * dt;
      const drag = Math.pow(sweeping ? 0.992 : read.drag, scale);
      stone.vx *= drag; stone.vy *= drag;
      stone.x += stone.vx * dt; stone.y += stone.vy * dt;
      addTrail(state, stone);
    }
    if (stone.x < SHEET.left - 30 || stone.x > SHEET.right + 30 ||
        stone.y < SHEET.top - 30 || stone.y > SHEET.bottom + 30) {
      stone.active = false; stone.resting = true; stone.vx = 0; stone.vy = 0;
      events.push({ type: 'out', x: stone.x, y: stone.y, team: stone.team });
      continue;
    }
    if (stone.x < SHEET.left + STONE_RADIUS || stone.x > SHEET.right - STONE_RADIUS) {
      stone.x = Math.max(SHEET.left + STONE_RADIUS, Math.min(SHEET.right - STONE_RADIUS, stone.x));
      stone.vx *= -0.52;
    }
    if (stone.y < SHEET.top + STONE_RADIUS) {
      stone.y = SHEET.top + STONE_RADIUS; stone.vy *= -0.45;
    }
    if (stone.y > SHEET.bottom - STONE_RADIUS) {
      stone.y = SHEET.bottom - STONE_RADIUS; stone.vy *= -0.35;
    }
    const restingSpeed = Math.hypot(stone.vx, stone.vy);
    if (restingSpeed < 11) {
      stone.restTime += dt;
      if (stone.restTime > 0.3) {
        stone.resting = true; stone.vx = 0; stone.vy = 0;
        events.push({ type: 'rest', x: stone.x, y: stone.y, team: stone.team });
      }
    } else stone.restTime = 0;
  }
  collideStones(state, events);
  state.events.push(...events);
  return events;
}

export function allStonesRest(state) {
  return state.stones.every((stone) => !stone.active || stone.resting);
}

export function closestStones(state) {
  return state.stones.filter((stone) => stone.active)
    .map((stone) => ({ stone, distance: distanceToButton(stone) }))
    .sort((a, b) => a.distance - b.distance || a.stone.team - b.stone.team || a.stone.number - b.stone.number);
}
