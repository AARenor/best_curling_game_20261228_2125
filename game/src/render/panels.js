import {
  AMBER, DIM, FONT, ICE_READS, INK, LEFT_W, LEFT_X, MONO, PANEL_EDGE, PANEL_FILL,
  MATCH, RIGHT_W, RIGHT_X, TEAMS,
} from '../config.js';
import { situation, shotInstruction } from '../strategy.js';
import { chip, fitText, meter, panel, panelHeader, text, wrapText } from './paint.js';

function callPanel(ctx, state, y) {
  const h = 150;
  panel(ctx, LEFT_X, y, LEFT_W, h, PANEL_FILL, PANEL_EDGE);
  panelHeader(ctx, "SKIP'S CALL", LEFT_X, y, LEFT_W, AMBER);
  const info = situation(state);
  const callLines = wrapText(ctx, info.call, LEFT_W - 28, 16, FONT, 800);
  callLines.slice(0, 2).forEach((line, i) => text(ctx, line, LEFT_X + 14, y + 48 + i * 19, 16, INK, 'left', FONT, 800));
  const detailLines = wrapText(ctx, info.detail, LEFT_W - 28, 12.5, FONT, 600);
  detailLines.slice(0, 2).forEach((line, i) => text(ctx, line, LEFT_X + 14, y + 88 + i * 16, 12.5, DIM, 'left', FONT, 600));
  if (info.leader) {
    const team = TEAMS[info.leader.stone.team];
    text(ctx, 'BUTTON · ' + team.short + ' ' + Math.round(info.leader.distance) + ' PX', LEFT_X + 14, y + h - 14, 12, team.color, 'left', MONO, 700);
  }
}

function recipePanel(ctx, state, y) {
  const h = 190;
  panel(ctx, LEFT_X, y, LEFT_W, h, PANEL_FILL, PANEL_EDGE);
  panelHeader(ctx, 'SHOT RECIPE', LEFT_X, y, LEFT_W, AMBER);
  const draw = state.shotKind !== 'TAKEOUT';
  chip(ctx, '1 DRAW', LEFT_X + 14, y + 42, 96, 24, draw, TEAMS[0].color, DIM);
  chip(ctx, '2 TAKEOUT', LEFT_X + 118, y + 42, 96, 24, !draw, TEAMS[1].color, DIM);
  const power = state.phase === 'aim' ? Math.max(0.05, state.charge) : (state.lastShot ? state.lastShot.power : 0.6);
  text(ctx, 'WEIGHT', LEFT_X + 14, y + 84, 12, DIM, 'left', FONT, 700);
  text(ctx, Math.round(power * 100) + '%', LEFT_X + LEFT_W - 14, y + 84, 13, INK, 'right', MONO, 700);
  meter(ctx, LEFT_X + 14, y + 94, LEFT_W - 28, 10, power, TEAMS[0].color);
  const curl = state.phase === 'aim' ? state.curl : (state.lastShot ? state.lastShot.curl : 0);
  text(ctx, 'CURL', LEFT_X + 14, y + 122, 12, DIM, 'left', FONT, 700);
  text(ctx, (curl >= 0 ? '+' : '') + curl.toFixed(2), LEFT_X + LEFT_W - 14, y + 122, 13, INK, 'right', MONO, 700);
  meter(ctx, LEFT_X + 14, y + 132, LEFT_W - 28, 10, (curl + 1) / 2, AMBER);
  const hint = wrapText(ctx, shotInstruction(state), LEFT_W - 28, 11.5, FONT, 600);
  hint.slice(0, 2).forEach((line, i) => text(ctx, line, LEFT_X + 14, y + 158 + i * 15, 11.5, DIM, 'left', FONT, 600));
}

function logPanel(ctx, state, y) {
  const h = 168;
  panel(ctx, LEFT_X, y, LEFT_W, h, PANEL_FILL, PANEL_EDGE);
  panelHeader(ctx, 'THROW LOG', LEFT_X, y, LEFT_W, AMBER);
  const rows = state.shotLog.slice(-5);
  if (rows.length === 0) {
    text(ctx, 'No stones thrown yet', LEFT_X + 14, y + 52, 12.5, DIM, 'left', FONT, 600);
    return;
  }
  rows.forEach((shot, i) => {
    const team = TEAMS[shot.team];
    const label = '#' + (shot.throwIndex + 1) + ' ' + team.short + ' ' + shot.kind + ' ' + Math.round(shot.power * 100) + '%';
    fitText(ctx, label, LEFT_X + 14, y + 48 + i * 22, LEFT_W - 28, 12.5, team.color, 'left', MONO, 700);
  });
}

function icePanel(ctx, state, y) {
  const h = 150;
  panel(ctx, RIGHT_X, y, RIGHT_W, h, PANEL_FILL, PANEL_EDGE);
  panelHeader(ctx, 'ICE READ · END ' + state.end, RIGHT_X, y, RIGHT_W, AMBER);
  const info = situation(state);
  const read = info.read;
  text(ctx, read.name, RIGHT_X + 14, y + 56, 27, INK, 'left', FONT, 800);
  text(ctx, read.advice, RIGHT_X + 14, y + 82, 13.5, DIM, 'left', FONT, 600);
  text(ctx, 'CURL ×' + read.curl.toFixed(2), RIGHT_X + 14, y + 108, 13, AMBER, 'left', MONO, 700);
  meter(ctx, RIGHT_X + 130, y + 102, RIGHT_W - 144, 10, read.curl / 1.38, AMBER);
  const index = ICE_READS.indexOf(read);
  for (let i = 0; i < ICE_READS.length; i += 1) {
    chip(ctx, ICE_READS[i].short, RIGHT_X + 14 + i * 74, y + h - 32, 66, 20, i === index, AMBER, DIM);
  }
}

function rivalPanel(ctx, state, y) {
  const h = 190;
  panel(ctx, RIGHT_X, y, RIGHT_W, h, PANEL_FILL, PANEL_EDGE);
  panelHeader(ctx, 'RIVAL READS · 700 MS A BEAT', RIGHT_X, y, RIGHT_W, AMBER);
  const plan = state.aiPlan;
  const lastRival = state.shotLog.filter((shot) => shot.team === 1).slice(-1)[0];
  const beats = plan
    ? ['1 · READ ICE — 700 MS', '2 · ' + plan.kind + ' LINE — ' + plan.projected, '3 · WEIGHT — ' + Math.round(plan.power * 100) + '%']
    : ['1 · READ ICE — 700 MS', '2 · LINE — AWAITS YOUR STONE', '3 · WEIGHT — —'];
  beats.forEach((beat, i) => {
    const active = Boolean(plan) && state.phase === 'aiThink' && state.aiStage === i;
    const done = Boolean(plan) && state.phase === 'aiThink' && state.aiStage > i;
    const color = active ? AMBER : done ? TEAMS[1].color : plan ? DIM : 'rgba(157, 184, 210, 0.55)';
    if (active) {
      panel(ctx, RIGHT_X + 10, y + 40 + i * 30, RIGHT_W - 20, 26, 'rgba(255, 194, 75, 0.14)', 'rgba(255, 194, 75, 0.5)', 8);
    }
    text(ctx, beat, RIGHT_X + 18, y + 53 + i * 30, 14, color, 'left', MONO, 700);
  });
  if (plan) {
    const note = wrapText(ctx, plan.note, RIGHT_W - 28, 12, FONT, 600);
    note.slice(0, 2).forEach((line, i) => text(ctx, line, RIGHT_X + 14, y + 148 + i * 15, 12, DIM, 'left', FONT, 600));
  } else if (lastRival) {
    text(ctx, 'LAST RIVAL STONE', RIGHT_X + 14, y + 146, 11.5, DIM, 'left', FONT, 700);
    fitText(ctx, lastRival.kind + ' · ' + Math.round(lastRival.power * 100) + '% weight · curl ' + lastRival.curl.toFixed(2),
      RIGHT_X + 14, y + 166, RIGHT_W - 28, 13, TEAMS[1].color, 'left', MONO, 700);
  } else {
    fitText(ctx, 'The rival answers in three timed reads.', RIGHT_X + 14, y + 150, RIGHT_W - 28, 12, DIM, 'left', FONT, 600);
  }
}

function endsPanel(ctx, state, y) {
  const h = 168;
  panel(ctx, RIGHT_X, y, RIGHT_W, h, PANEL_FILL, PANEL_EDGE);
  panelHeader(ctx, 'END BY END', RIGHT_X, y, RIGHT_W, AMBER);
  // The sport's own scoreboard: one column an end, one row a team, totals at the right.
  const x0 = RIGHT_X + 16;
  const headY = y + 46;
  text(ctx, 'END', x0, headY, 11, DIM, 'left', FONT, 700);
  for (let e = 1; e <= MATCH.ends; e += 1) {
    text(ctx, 'E' + e, x0 + 70 + (e - 1) * 50, headY, 11, DIM, 'center', MONO, 700);
  }
  text(ctx, 'TOT', x0 + 70 + MATCH.ends * 50, headY, 11, DIM, 'center', MONO, 700);
  for (let t = 0; t < TEAMS.length; t += 1) {
    const team = TEAMS[t];
    const rowY = headY + 26 + t * 30;
    text(ctx, team.short, x0, rowY + 4, 12.5, team.color, 'left', FONT, 800);
    for (let e = 1; e <= MATCH.ends; e += 1) {
      const entry = state.history.find((row) => row.end === e);
      const pts = entry && entry.scoringTeam === t ? entry.points : 0;
      const cellX = x0 + 70 + (e - 1) * 50;
      const live = !entry && state.end === e;
      ctx.fillStyle = pts > 0 ? team.color : live ? 'rgba(255, 194, 75, 0.18)' : 'rgba(255, 255, 255, 0.06)';
      ctx.fillRect(cellX - 21, rowY - 12, 42, 22);
      const label = entry ? (pts > 0 ? '+' + pts : '–') : live ? '·' : '';
      text(ctx, label, cellX, rowY + 4, 13, pts > 0 ? '#06121f' : DIM, 'center', MONO, 800);
    }
    text(ctx, String(state.scores[t]), x0 + 70 + MATCH.ends * 50, rowY + 5, 16, INK, 'center', MONO, 800);
  }
  const hammer = TEAMS[state.hammer] || TEAMS[0];
  chip(ctx, 'HAMMER ' + hammer.short, RIGHT_X + 14, y + h - 34, 130, 22, true, hammer.color, '#06121f');
  text(ctx, 'LAST-STONE EDGE', RIGHT_X + RIGHT_W - 14, y + h - 23, 11.5, DIM, 'right', FONT, 700);
}

export function drawPanels(ctx, state) {
  callPanel(ctx, state, 108);
  recipePanel(ctx, state, 270);
  logPanel(ctx, state, 472);
  icePanel(ctx, state, 108);
  rivalPanel(ctx, state, 270);
  endsPanel(ctx, state, 472);
}
