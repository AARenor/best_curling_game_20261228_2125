import {
  AMBER, ARENA_BOTTOM, ARENA_TOP, DIM, FOOTER_CONTROLS, FOOTER_COUNTS, FONT, HEIGHT,
  HOOK, HOOK_SUB, INK, MATCH, MONO, NAME, PANEL_EDGE, PANEL_FILL, SHEET, TEAMS, TOP_H, WIDTH,
} from '../config.js';
import { hash01, panel, rounded, text } from './paint.js';

export function drawArena(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, ARENA_TOP);
  sky.addColorStop(1, ARENA_BOTTOM);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  // Overhead light beams: soft cones from the rig above the sheet.
  for (let i = 0; i < 4; i += 1) {
    const bx = SHEET.left + 80 + i * ((SHEET.right - SHEET.left - 160) / 3);
    const beam = ctx.createLinearGradient(bx, 0, bx, SHEET.bottom);
    beam.addColorStop(0, 'rgba(140, 200, 255, 0.10)');
    beam.addColorStop(1, 'rgba(140, 200, 255, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(bx - 30, 0);
    ctx.lineTo(bx + 30, 0);
    ctx.lineTo(bx + 90, SHEET.bottom);
    ctx.lineTo(bx - 90, SHEET.bottom);
    ctx.closePath();
    ctx.fill();
  }
  // Crowd silhouettes: dark rows of heads around the sheet, the rink alive.
  ctx.fillStyle = 'rgba(4, 12, 22, 0.55)';
  for (let row = 0; row < 3; row += 1) {
    const ry = 108 + row * 14;
    for (let cx = 0; cx < WIDTH; cx += 22) {
      if (cx > SHEET.left - 30 && cx < SHEET.right + 10) continue;
      const n = hash01(cx * 17 + row * 131);
      const hh = 8 + n * 6;
      ctx.beginPath();
      ctx.arc(cx + n * 8, ry + n * 4, hh * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(cx + n * 8 - hh * 0.4, ry + n * 4, hh * 0.8, hh);
    }
  }
  for (let row = 0; row < 2; row += 1) {
    const ry = 660 + row * 12;
    for (let cx = 0; cx < WIDTH; cx += 26) {
      if (cx > SHEET.left - 30 && cx < SHEET.right + 10) continue;
      const n = hash01(cx * 29 + row * 197 + 7);
      const hh = 7 + n * 5;
      ctx.beginPath();
      ctx.arc(cx + n * 10, ry + n * 3, hh * 0.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(cx + n * 10 - hh * 0.4, ry + n * 3, hh * 0.8, hh);
    }
  }
  const glow = ctx.createRadialGradient(SHEET.centerX, SHEET.houseY, 40, SHEET.centerX, SHEET.houseY, 460);
  glow.addColorStop(0, 'rgba(96, 176, 255, 0.16)');
  glow.addColorStop(1, 'rgba(96, 176, 255, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
}

export function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(5, 16, 29, 0.92)';
  ctx.fillRect(0, 0, WIDTH, TOP_H);
  ctx.fillStyle = AMBER;
  ctx.fillRect(0, TOP_H - 3, WIDTH, 3);

  // Title block, left.
  text(ctx, NAME, 24, 26, 25, INK, 'left', FONT, 800);
  text(ctx, 'AN OFFLINE CURLING GAME · KEYBOARD + MOUSE', 24, 48, 11.5, DIM, 'left', FONT, 700);

  // Scoreboard, centre: the sport's own scorebug.
  const cx = SHEET.centerX;
  const teamA = TEAMS[0];
  const teamB = TEAMS[1];
  panel(ctx, cx - 190, 8, 380, 46, PANEL_FILL, PANEL_EDGE, 10);
  text(ctx, teamA.short, cx - 172, 31, 17, teamA.color, 'left', FONT, 800);
  text(ctx, teamB.short, cx + 172, 31, 17, teamB.color, 'right', FONT, 800);
  text(ctx, state.scores[0] + ' : ' + state.scores[1], cx, 31, 30, INK, 'center', MONO, 800);
  const hammer = TEAMS[state.hammer] || TEAMS[0];
  const endLine = 'END ' + state.end + ' / ' + MATCH.ends + '  ·  HAMMER ' + hammer.short +
    '  ·  THROW ' + Math.min(state.throwIndex + (state.phase === 'aim' || state.phase === 'aiThink' ? 1 : 0), MATCH.throwsPerEnd) + ' / ' + MATCH.throwsPerEnd;
  text(ctx, endLine, cx, 66, 13.5, AMBER, 'center', FONT, 700);

  // Seed and mode, right.
  text(ctx, 'SEED ' + state.seed, WIDTH - 24, 26, 15, INK, 'right', MONO, 700);
  text(ctx, 'NO NETWORK · STATIC FILES', WIDTH - 24, 48, 11.5, DIM, 'right', FONT, 700);

  drawHookRibbon(ctx);
}

export function drawHookRibbon(ctx) {
  const x = 12;
  const y = 74;
  const w = WIDTH - 24;
  const h = 18;
  const ribbon = ctx.createLinearGradient(x, y, x + w, y);
  ribbon.addColorStop(0, 'rgba(255, 194, 75, 0.16)');
  ribbon.addColorStop(0.5, 'rgba(255, 194, 75, 0.34)');
  ribbon.addColorStop(1, 'rgba(255, 194, 75, 0.16)');
  rounded(ctx, x, y, w, h, 9);
  ctx.fillStyle = ribbon;
  ctx.fill();
  text(ctx, HOOK + ' — ' + HOOK_SUB, WIDTH / 2, y + h / 2 + 0.5, 13.5, AMBER, 'center', FONT, 800);
}

export function drawFooter(ctx) {
  ctx.fillStyle = 'rgba(5, 16, 29, 0.92)';
  ctx.fillRect(0, 652, WIDTH, HEIGHT - 652);
  ctx.fillStyle = AMBER;
  ctx.fillRect(0, 652, WIDTH, 2);
  text(ctx, FOOTER_COUNTS, WIDTH / 2, 674, 14.5, INK, 'center', FONT, 800);
  text(ctx, FOOTER_CONTROLS, WIDTH / 2, 700, 12.5, DIM, 'center', FONT, 600);
}
