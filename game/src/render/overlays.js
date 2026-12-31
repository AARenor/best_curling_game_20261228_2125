import {
  AMBER, DIM, FONT, HEIGHT, HOOK, HOOK_SUB, INK, MATCH, MONO, NAME, PANEL_EDGE,
  SHEET, TEAMS, WIDTH,
} from '../config.js';
import { panel, rounded, text, wrapText } from './paint.js';

export function drawFloaters(ctx, state) {
  for (const floater of state.floaters) {
    const team = TEAMS[floater.team] || TEAMS[0];
    const alpha = Math.max(0, Math.min(1, floater.life / floater.maxLife));
    const rise = (1 - alpha) * 26;
    ctx.globalAlpha = alpha;
    text(ctx, floater.text, floater.x, floater.y - rise, floater.size, team.color, 'center', FONT, 800);
    ctx.globalAlpha = 1;
  }
}

function card(ctx, x, y, w, h) {
  panel(ctx, x, y, w, h, 'rgba(6, 20, 36, 0.93)', PANEL_EDGE, 16);
}

// The title card sits on the empty lower ice, so the house and both teams' stones stay in view.
export function drawTitleCard(ctx, state) {
  if (state.phase !== 'title') return;
  const w = 560;
  const h = 148;
  const x = SHEET.centerX - w / 2;
  const y = SHEET.bottom - h - 12;
  card(ctx, x, y, w, h);
  text(ctx, NAME, SHEET.centerX, y + 34, 33, INK, 'center', FONT, 800);
  text(ctx, HOOK, SHEET.centerX, y + 62, 16, AMBER, 'center', FONT, 800);
  text(ctx, HOOK_SUB, SHEET.centerX, y + 84, 12.5, DIM, 'center', FONT, 600);
  rounded(ctx, SHEET.centerX - 150, y + 100, 300, 32, 16);
  ctx.fillStyle = AMBER;
  ctx.fill();
  text(ctx, 'PRESS SPACE OR CLICK TO START', SHEET.centerX, y + 116, 14, '#06121f', 'center', FONT, 800);
}

export function drawEndBanner(ctx, state) {
  if (state.phase !== 'endSummary' || !state.lastEnd) return;
  const entry = state.lastEnd;
  const team = entry.scoringTeam >= 0 ? TEAMS[entry.scoringTeam] : null;
  const label = team ? 'END ' + entry.end + ' · ' + team.name + ' SCORES ' + entry.points : 'END ' + entry.end + ' · BLANK END';
  const w = 420;
  const x = SHEET.centerX - w / 2;
  const y = SHEET.top + 26;
  card(ctx, x, y, w, 54);
  text(ctx, label, SHEET.centerX, y + 27, 20, team ? team.color : INK, 'center', FONT, 800);
}

// The match card also sits low, leaving the final house of stones visible above it.
export function drawMatchCard(ctx, state) {
  if (state.phase !== 'matchOver') return;
  const winner = state.winner >= 0 ? TEAMS[state.winner] : null;
  const w = 560;
  const h = 168;
  const x = SHEET.centerX - w / 2;
  const y = SHEET.bottom - h - 12;
  card(ctx, x, y, w, h);
  text(ctx, winner ? winner.name + ' WINS' : 'MATCH TIED', SHEET.centerX, y + 36, 31, winner ? winner.color : INK, 'center', FONT, 800);
  text(ctx, state.scores[0] + ' – ' + state.scores[1] + '  ·  ' + MATCH.ends + ' ENDS', SHEET.centerX, y + 66, 18, INK, 'center', MONO, 800);
  const rows = state.history.slice(-MATCH.ends).map((entry) => {
    const team = entry.scoringTeam >= 0 ? TEAMS[entry.scoringTeam] : null;
    return 'END ' + entry.end + ' · ' + (team ? team.short + ' +' + entry.points : 'BLANK');
  });
  text(ctx, rows.join('     '), SHEET.centerX, y + 92, 14, INK, 'center', MONO, 700);
  const hammer = TEAMS[state.hammer] || TEAMS[0];
  text(ctx, 'HAMMER HELD BY ' + hammer.name, SHEET.centerX, y + 114, 12, DIM, 'center', FONT, 600);
  rounded(ctx, SHEET.centerX - 130, y + 126, 260, 30, 15);
  ctx.fillStyle = AMBER;
  ctx.fill();
  text(ctx, 'R OR SPACE FOR REMATCH', SHEET.centerX, y + 141, 13.5, '#06121f', 'center', FONT, 800);
}

export function drawPauseChip(ctx, paused) {
  if (!paused) return;
  const w = 200;
  const x = WIDTH / 2 - w / 2;
  const y = HEIGHT / 2 - 24;
  card(ctx, x, y, w, 48);
  text(ctx, 'PAUSED · P TO RESUME', WIDTH / 2, y + 24, 16, AMBER, 'center', FONT, 800);
}

export function drawMessageLine(ctx, state) {
  if (!state.message) return;
  if (state.phase === 'title' || state.phase === 'matchOver') return;
  const lines = wrapText(ctx, state.message, SHEET.right - SHEET.left - 40, 14, FONT, 700);
  const label = lines[0] || '';
  const w = Math.min(SHEET.right - SHEET.left - 60, 40 + label.length * 8.4);
  const x = SHEET.centerX - w / 2;
  const y = SHEET.bottom - 40;
  rounded(ctx, x, y, w, 26, 13);
  ctx.fillStyle = 'rgba(6, 20, 36, 0.82)';
  ctx.fill();
  text(ctx, label, SHEET.centerX, y + 13.5, 14, INK, 'center', FONT, 700);
}
