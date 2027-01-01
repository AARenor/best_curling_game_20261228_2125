import {
  AMBER, BOARD_BOTTOM, BOARD_TOP, FONT, HOG_COLOR, HOUSE, ICE_BOTTOM, ICE_TOP, RING_COLORS,
  SHEET, STONE_RADIUS, TEAMS,
} from '../config.js';
import { hash01, text } from './paint.js';

function drawBoards(ctx) {
  const x = SHEET.left - 16;
  const y = SHEET.top - 16;
  const w = SHEET.right - SHEET.left + 32;
  const h = SHEET.bottom - SHEET.top + 32;
  const wood = ctx.createLinearGradient(0, y, 0, y + h);
  wood.addColorStop(0, BOARD_TOP);
  wood.addColorStop(1, BOARD_BOTTOM);
  ctx.fillStyle = wood;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(30, 16, 6, 0.8)';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
  // Board ads: painted colour blocks, the rink's own character.
  const ads = ['#c8453c', '#2f6fd0', '#e8b93f', '#3f9d6e'];
  for (let i = 0; i < 4; i += 1) {
    ctx.fillStyle = ads[i];
    ctx.fillRect(x + 10 + i * ((w - 20) / 4), y + 4, (w - 20) / 4 - 8, 8);
    ctx.fillRect(x + 10 + i * ((w - 20) / 4), y + h - 12, (w - 20) / 4 - 8, 8);
  }
}

function drawIce(ctx) {
  const x = SHEET.left;
  const y = SHEET.top;
  const w = SHEET.right - SHEET.left;
  const h = SHEET.bottom - SHEET.top;
  const ice = ctx.createLinearGradient(0, y, 0, y + h);
  ice.addColorStop(0, ICE_TOP);
  ice.addColorStop(1, ICE_BOTTOM);
  ctx.fillStyle = ice;
  ctx.fillRect(x, y, w, h);
  // Arena light: a broad radial reflection down the sheet, brightest over the house.
  const light = ctx.createRadialGradient(SHEET.centerX, HOUSE.y - 40, 30, SHEET.centerX, HOUSE.y, 420);
  light.addColorStop(0, 'rgba(255, 255, 255, 0.28)');
  light.addColorStop(0.5, 'rgba(210, 235, 255, 0.10)');
  light.addColorStop(1, 'rgba(210, 235, 255, 0)');
  ctx.fillStyle = light;
  ctx.fillRect(x, y, w, h);
  // Pebble: deterministic dots, so every seed renders the same frame.
  for (let gy = 0; gy < h; gy += 18) {
    for (let gx = 0; gx < w; gx += 18) {
      const n = hash01(gx * 73 + gy * 131 + 7);
      const px = x + gx + n * 14;
      const py = y + gy + hash01(gx * 31 + gy * 17 + 3) * 14;
      ctx.fillStyle = n > 0.5 ? 'rgba(255, 255, 255, 0.55)' : 'rgba(120, 170, 214, 0.25)';
      ctx.beginPath();
      ctx.arc(px, py, 1.0 + n * 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Old scratch lines: faint arcs where earlier stones ran, the ice's memory.
  ctx.strokeStyle = 'rgba(150, 190, 225, 0.12)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 7; i += 1) {
    const sx = x + hash01(i * 211 + 5) * w;
    const sy = y + hash01(i * 157 + 9) * h;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(sx + 30 - hash01(i * 97) * 60, sy - 40, sx + 10 - hash01(i * 53) * 20, sy - 90 - hash01(i * 31) * 60);
    ctx.stroke();
  }
  // Edge vignette: the sheet darkens toward the boards.
  const vig = ctx.createLinearGradient(0, y, 0, y + h);
  vig.addColorStop(0, 'rgba(20, 50, 80, 0.18)');
  vig.addColorStop(0.15, 'rgba(20, 50, 80, 0)');
  vig.addColorStop(0.85, 'rgba(20, 50, 80, 0)');
  vig.addColorStop(1, 'rgba(20, 50, 80, 0.22)');
  ctx.fillStyle = vig;
  ctx.fillRect(x, y, w, h);
}

function drawLines(ctx) {
  const x = SHEET.left;
  const w = SHEET.right - SHEET.left;
  ctx.strokeStyle = 'rgba(40, 70, 100, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, SHEET.top + 20.5);
  ctx.lineTo(x + w, SHEET.top + 20.5);
  ctx.stroke();
  ctx.strokeStyle = HOG_COLOR;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x, 470);
  ctx.lineTo(x + w, 470);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(40, 70, 100, 0.4)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, HOUSE.y + 0.5);
  ctx.lineTo(x + w, HOUSE.y + 0.5);
  ctx.stroke();
  ctx.setLineDash([10, 8]);
  ctx.beginPath();
  ctx.moveTo(SHEET.centerX + 0.5, SHEET.top);
  ctx.lineTo(SHEET.centerX + 0.5, SHEET.hackY + 16);
  ctx.stroke();
  ctx.setLineDash([]);
  text(ctx, 'BACK LINE', SHEET.right - 10, SHEET.top + 32, 10, 'rgba(40, 70, 100, 0.75)', 'right', FONT, 700);
  text(ctx, 'HOG LINE', SHEET.right - 10, 458, 10, 'rgba(160, 60, 60, 0.9)', 'right', FONT, 700);
  text(ctx, 'TEE LINE', SHEET.right - 10, HOUSE.y - 10, 10, 'rgba(40, 70, 100, 0.75)', 'right', FONT, 700);
}

function drawHouse(ctx) {
  for (let i = 0; i < HOUSE.radii.length; i += 1) {
    ctx.beginPath();
    ctx.arc(HOUSE.x, HOUSE.y, HOUSE.radii[i], 0, Math.PI * 2);
    ctx.fillStyle = RING_COLORS[i];
    ctx.fill();
    ctx.strokeStyle = 'rgba(30, 50, 80, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Inner shadow ring gives each band depth.
    if (i > 0) {
      ctx.beginPath();
      ctx.arc(HOUSE.x, HOUSE.y - 2, HOUSE.radii[i] - 1, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  ctx.beginPath();
  ctx.arc(HOUSE.x, HOUSE.y, 3.5, 0, Math.PI * 2);
  ctx.fillStyle = '#23405e';
  ctx.fill();
  text(ctx, 'BUTTON', HOUSE.x, HOUSE.y - HOUSE.radii[0] - 12, 11, 'rgba(30, 50, 80, 0.8)', 'center', FONT, 800);
}

function drawHack(ctx) {
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#3c2a18';
    ctx.fillRect(SHEET.centerX + side * 18 - 7, SHEET.hackY + 2, 14, 10);
    ctx.fillStyle = '#8a5a30';
    ctx.fillRect(SHEET.centerX + side * 18 - 7, SHEET.hackY + 2, 14, 3);
  }
  text(ctx, 'HACK', SHEET.centerX + 36, SHEET.hackY + 8, 10, 'rgba(40, 70, 100, 0.75)', 'left', FONT, 700);
}

function drawTrail(ctx, stone, active) {
  if (stone.trail.length < 2) return;
  const team = TEAMS[stone.team];
  // Groove: a dark line scored into the ice under the coloured trail.
  ctx.strokeStyle = 'rgba(80, 130, 180, 0.20)';
  ctx.lineWidth = active ? 7 : 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(stone.trail[0].x, stone.trail[0].y);
  for (const point of stone.trail) ctx.lineTo(point.x, point.y);
  ctx.stroke();
  ctx.strokeStyle = team.color + (active ? 'cc' : '66');
  ctx.lineWidth = active ? 5 : 3;
  ctx.beginPath();
  ctx.moveTo(stone.trail[0].x, stone.trail[0].y);
  for (const point of stone.trail) ctx.lineTo(point.x, point.y);
  ctx.stroke();
}

function drawBrush(ctx, state) {
  for (const mark of state.brush) {
    const team = TEAMS[mark.team] || TEAMS[0];
    const alpha = Math.max(0, Math.min(1, mark.life));
    // Ice spray: small chips kicked up by the brush head.
    for (let s = 0; s < 5; s += 1) {
      const sa = hash01(mark.x * 13 + mark.y * 7 + s * 31) * Math.PI * 2;
      const sd = 6 + hash01(mark.x * 3 + s * 17) * 14;
      ctx.fillStyle = 'rgba(255, 255, 255, ' + (alpha * 0.7).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(mark.x + Math.cos(sa) * sd, mark.y + Math.sin(sa) * sd, 1.2 + hash01(s * 41 + mark.x) * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = team.color;
    ctx.globalAlpha = alpha * 0.95;
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i += 1) {
      const angle = (mark.angle || 0) + i * 0.5;
      ctx.beginPath();
      ctx.moveTo(mark.x - Math.cos(angle) * 11, mark.y - Math.sin(angle) * 11);
      ctx.lineTo(mark.x + Math.cos(angle) * 11, mark.y + Math.sin(angle) * 11);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
}

export function drawStone(ctx, stone, active) {
  const team = TEAMS[stone.team];
  const r = STONE_RADIUS;
  // Drop shadow on the ice, offset down-right.
  ctx.beginPath();
  ctx.ellipse(stone.x + 4, stone.y + 6, r * 1.05, r * 0.95, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(18, 38, 60, 0.32)';
  ctx.fill();
  // Granite body: radial gradient with a bright top-left highlight.
  const body = ctx.createRadialGradient(stone.x - r * 0.4, stone.y - r * 0.45, r * 0.15, stone.x, stone.y, r * 1.05);
  body.addColorStop(0, '#c8d0de');
  body.addColorStop(0.3, '#8a94a8');
  body.addColorStop(0.7, '#4a5364');
  body.addColorStop(1, '#1e2530');
  ctx.beginPath();
  ctx.arc(stone.x, stone.y, r, 0, Math.PI * 2);
  ctx.fillStyle = body;
  ctx.fill();
  // Granite speckles: deterministic per stone number.
  for (let i = 0; i < 16; i += 1) {
    const a = hash01(stone.number * 97 + i * 13) * Math.PI * 2;
    const d = hash01(stone.number * 41 + i * 29) * r * 0.85;
    ctx.beginPath();
    ctx.arc(stone.x + Math.cos(a) * d, stone.y + Math.sin(a) * d, 0.8 + hash01(i * 7 + stone.number) * 1.4, 0, Math.PI * 2);
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 255, 255, 0.45)' : i % 3 === 1 ? 'rgba(10, 14, 22, 0.5)' : 'rgba(180, 190, 210, 0.3)';
    ctx.fill();
  }
  // Running band: a thin bright ring around the granite edge.
  ctx.beginPath();
  ctx.arc(stone.x, stone.y, r - 1.5, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(220, 230, 245, 0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // Team handle: the colour that says whose stone this is, clear from above.
  ctx.beginPath();
  ctx.arc(stone.x, stone.y, r * 0.66, 0, Math.PI * 2);
  ctx.fillStyle = team.color;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(stone.x, stone.y, r * 0.66, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(stone.x, stone.y, r * 0.42, 0, Math.PI * 2);
  ctx.fillStyle = team.dark;
  ctx.fill();
  text(ctx, stone.number, stone.x, stone.y + 0.5, 15, '#ffffff', 'center', FONT, 800);
  if (active) {
    ctx.beginPath();
    ctx.arc(stone.x, stone.y, r + 5, 0, Math.PI * 2);
    ctx.strokeStyle = team.color;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(stone.x, stone.y, r + 9, 0, Math.PI * 2);
    ctx.strokeStyle = team.color + '55';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

function drawAim(ctx, state) {
  if (state.phase !== 'aim' || state.turn !== 0) return;
  const team = TEAMS[0];
  const fromX = SHEET.centerX - 18;
  const fromY = SHEET.hackY;
  ctx.setLineDash([9, 7]);
  ctx.strokeStyle = team.color;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(fromX, fromY);
  ctx.lineTo(state.aimX, state.aimY);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.arc(state.aimX, state.aimY, 12, 0, Math.PI * 2);
  ctx.strokeStyle = team.color;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // Curl arrow: which way the stone will bend.
  const dir = state.curl >= 0 ? 1 : -1;
  ctx.beginPath();
  ctx.arc(state.aimX, state.aimY, 20, dir > 0 ? 0.2 : Math.PI - 0.2, dir > 0 ? Math.PI - 0.2 : 0.2, dir < 0);
  ctx.strokeStyle = AMBER;
  ctx.lineWidth = 3;
  ctx.stroke();
  // Weight meter at the hack while charging.
  const w = 120;
  const x = SHEET.centerX - w / 2;
  const y = SHEET.hackY + 22;
  ctx.fillStyle = 'rgba(6, 18, 31, 0.75)';
  ctx.fillRect(x - 4, y - 4, w + 8, 16);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
  ctx.fillRect(x, y, w, 8);
  ctx.fillStyle = team.color;
  ctx.fillRect(x, y, w * Math.max(0.05, state.charge), 8);
  text(ctx, 'WEIGHT ' + Math.round(Math.max(0.05, state.charge) * 100) + '%', SHEET.centerX, y + 22, 11, '#ffffff', 'center', FONT, 800);
}

export function drawSheet(ctx, state) {
  drawBoards(ctx);
  drawIce(ctx);
  drawLines(ctx);
  drawHouse(ctx);
  drawHack(ctx);
  for (const stone of state.stones) drawTrail(ctx, stone, stone === state.activeStone);
  drawBrush(ctx, state);
  drawAim(ctx, state);
  for (const stone of state.stones) {
    if (stone.active) drawStone(ctx, stone, stone === state.activeStone);
  }
}
