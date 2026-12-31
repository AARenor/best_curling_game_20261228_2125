import { FONT, HOUSE, MATCH, MONO, SHEET, STONE_RADIUS, TEAMS, HEIGHT, WIDTH } from './config.js';
import { situation, shotInstruction } from './strategy.js';

function rounded(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function text(ctx, value, x, y, size, color, align = 'left', font = FONT, weight = 700) {
  ctx.fillStyle = color;
  ctx.font = weight + ' ' + size + 'px ' + font;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(String(value), x, y);
}

function fitText(ctx, value, x, y, maxWidth, size, color, align = 'left', font = MONO, weight = 700) {
  ctx.font = weight + ' ' + size + 'px ' + font;
  let label = String(value);
  if (ctx.measureText(label).width > maxWidth) {
    while (label.length > 1 && ctx.measureText(label + '...').width > maxWidth) label = label.slice(0, -1);
    label += '...';
  }
  text(ctx, label, x, y, size, color, align, font, weight);
}

function panel(ctx, x, y, w, h, fill = 'rgba(5, 25, 39, 0.94)', stroke = 'rgba(107, 222, 218, 0.35)', r = 12) {
  rounded(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1;
  ctx.stroke();
}

function rule(ctx, x1, y1, x2, y2, color = 'rgba(134, 213, 215, 0.24)', width = 1) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function meter(ctx, x, y, w, value, color, label, reading) {
  text(ctx, label, x, y - 12, 10, '#9fc4cc', 'left', MONO, 700);
  text(ctx, reading, x + w, y - 12, 10, color, 'right', MONO, 800);
  rounded(ctx, x, y, w, 9, 4);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fill();
  rounded(ctx, x, y, Math.max(5, w * Math.max(0, Math.min(1, value))), 9, 4);
  ctx.fillStyle = color;
  ctx.fill();
}

function wrapped(ctx, value, x, y, maxWidth, size, color, lineHeight = 15, maxLines = 3) {
  ctx.font = '600 ' + size + 'px ' + FONT;
  const words = String(value).split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const candidate = line ? line + ' ' + word : word;
    if (line && ctx.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = word;
    } else line = candidate;
  }
  if (line) lines.push(line);
  lines.slice(0, maxLines).forEach((item, index) => text(ctx, item, x, y + index * lineHeight, size, color, 'left', FONT, 600));
}

function signed(value) {
  const number = Number(value) || 0;
  return (number >= 0 ? '+' : '') + number.toFixed(2);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let ratio = 1;

  function resize() {
    ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(WIDTH * ratio);
    canvas.height = Math.round(HEIGHT * ratio);
  }

  function background(state) {
    const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    gradient.addColorStop(0, '#071a2b');
    gradient.addColorStop(0.55, '#0b2638');
    gradient.addColorStop(1, '#061521');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.save();
    ctx.globalAlpha = 0.12;
    ctx.strokeStyle = '#4b9aa8';
    ctx.lineWidth = 1;
    for (let i = -2; i < 9; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * 190, 0);
      ctx.lineTo(i * 190 + 420, HEIGHT);
      ctx.stroke();
    }
    ctx.restore();
    text(ctx, 'HEARTHLINE', 28, 31, 28, '#e9fbf7', 'left', FONT, 900);
    text(ctx, 'LAST STONE / ORIGINAL ICE CIRCUIT', 29, 58, 11, '#78c8c8', 'left', MONO, 700);
    text(ctx, 'OFFLINE · SEED ' + state.seed, 1250, 29, 11, '#a7d7d7', 'right', MONO, 700);
    text(ctx, 'NO NETWORK / KEYBOARD + MOUSE', 1250, 54, 10, '#6f9eaa', 'right', MONO, 600);
    const phase = state.phase === 'aiThink' ? 'AI READ / 700 MS UNITS' :
      state.phase === 'sliding' ? 'STONE AWAY / SWEEP THE ICE' :
      state.phase === 'matchOver' ? 'MATCH COMPLETE' :
      state.phase === 'title' ? 'WELCOME TO THE RINK' : 'END ' + state.end + ' / ' + TEAMS[state.turn].short + ' TO THROW';
    panel(ctx, 475, 17, 330, 40, 'rgba(8, 35, 48, 0.92)', 'rgba(0, 201, 183, 0.55)', 20);
    text(ctx, phase, 640, 38, 12, '#d9fff4', 'center', MONO, 800);
  }

  function sheet() {
    panel(ctx, SHEET.left - 10, SHEET.top - 10, SHEET.right - SHEET.left + 20, SHEET.bottom - SHEET.top + 20,
      'rgba(0, 8, 18, 0.55)', 'rgba(133, 225, 226, 0.28)', 18);
    ctx.save();
    rounded(ctx, SHEET.left, SHEET.top, SHEET.right - SHEET.left, SHEET.bottom - SHEET.top, 12);
    ctx.clip();
    const ice = ctx.createLinearGradient(SHEET.left, SHEET.top, SHEET.right, SHEET.bottom);
    ice.addColorStop(0, '#d9f2f1');
    ice.addColorStop(0.48, '#b9e1e5');
    ice.addColorStop(1, '#8fc6d2');
    ctx.fillStyle = ice;
    ctx.fillRect(SHEET.left, SHEET.top, SHEET.right - SHEET.left, SHEET.bottom - SHEET.top);
    for (let i = 0; i < 190; i += 1) {
      const x = SHEET.left + 12 + ((i * 83) % (SHEET.right - SHEET.left - 24));
      const y = SHEET.top + 10 + ((i * 137) % (SHEET.bottom - SHEET.top - 20));
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.34)' : 'rgba(52,124,145,0.13)';
      ctx.fillRect(x, y, i % 4 === 0 ? 2 : 1, 1);
    }
    ctx.setLineDash([10, 12]);
    rule(ctx, SHEET.centerX, SHEET.top, SHEET.centerX, SHEET.bottom, 'rgba(32, 93, 119, 0.38)', 2);
    ctx.setLineDash([]);
    rule(ctx, SHEET.left, HOUSE.y, SHEET.right, HOUSE.y, 'rgba(32, 93, 119, 0.48)', 2);
    rule(ctx, SHEET.left, 412, SHEET.right, 412, 'rgba(32, 93, 119, 0.42)', 2);
    rule(ctx, SHEET.left, 522, SHEET.right, 522, 'rgba(32, 93, 119, 0.42)', 2);
    rule(ctx, SHEET.left, 614, SHEET.right, 614, 'rgba(32, 93, 119, 0.35)', 2);
    text(ctx, 'TEE LINE', SHEET.left + 14, HOUSE.y - 12, 10, '#326679', 'left', MONO, 800);
    text(ctx, 'HOG LINE', SHEET.left + 14, 400, 10, '#326679', 'left', MONO, 800);
    text(ctx, 'HOG LINE', SHEET.left + 14, 510, 10, '#326679', 'left', MONO, 800);
    text(ctx, 'BACK LINE', SHEET.left + 14, 602, 10, '#326679', 'left', MONO, 800);
    const ringColors = ['#2b9fc2', '#f7f4e8', '#ef6a5b', '#f8f5e9'];
    for (let i = 0; i < HOUSE.radii.length; i += 1) {
      ctx.beginPath();
      ctx.arc(HOUSE.x, HOUSE.y, HOUSE.radii[i], 0, Math.PI * 2);
      ctx.fillStyle = ringColors[i];
      ctx.fill();
      ctx.strokeStyle = i === 0 ? '#1d6c8b' : 'rgba(44, 86, 102, 0.42)';
      ctx.lineWidth = i === 0 ? 3 : 2;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(HOUSE.x, HOUSE.y, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#174454';
    ctx.fill();
    rule(ctx, HOUSE.x - 13, HOUSE.y, HOUSE.x + 13, HOUSE.y, '#174454', 2);
    rule(ctx, HOUSE.x, HOUSE.y - 13, HOUSE.x, HOUSE.y + 13, '#174454', 2);
    text(ctx, '12 FT', 836, 142, 12, '#174454', 'left', MONO, 900);
    text(ctx, '8 FT', 812, 178, 12, '#174454', 'left', MONO, 900);
    text(ctx, '4 FT', 770, 214, 12, '#174454', 'left', MONO, 900);
    text(ctx, 'BUTTON', 690, 250, 11, '#174454', 'left', MONO, 900);
    rule(ctx, 828, 146, 790, 164, 'rgba(23,68,84,0.55)', 1);
    rule(ctx, 804, 182, 754, 194, 'rgba(23,68,84,0.55)', 1);
    rule(ctx, 762, 218, 712, 226, 'rgba(23,68,84,0.55)', 1);
    text(ctx, 'THE HOUSE / BUTTON', HOUSE.x, 434, 12, '#245c70', 'center', MONO, 800);
    rounded(ctx, 596, SHEET.hackY - 5, 88, 10, 3);
    ctx.fillStyle = '#315d6c';
    ctx.fill();
    rounded(ctx, 606, SHEET.hackY - 15, 18, 12, 3);
    ctx.fillStyle = '#174454';
    ctx.fill();
    rounded(ctx, 656, SHEET.hackY - 15, 18, 12, 3);
    ctx.fill();
    text(ctx, 'HACK', SHEET.centerX, SHEET.hackY + 22, 10, '#245c70', 'center', MONO, 800);
    ctx.restore();
    rounded(ctx, SHEET.left, SHEET.top, SHEET.right - SHEET.left, SHEET.bottom - SHEET.top, 12);
    ctx.strokeStyle = 'rgba(230, 255, 250, 0.72)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function trails(state) {
    for (const item of state.stones) {
      if (!item.active || !item.trail || item.trail.length < 2) continue;
      const team = TEAMS[item.team];
      ctx.save();
      ctx.globalAlpha = item === state.activeStone ? 0.58 : 0.25;
      ctx.strokeStyle = team.color;
      ctx.lineWidth = item === state.activeStone ? 5 : 3;
      ctx.setLineDash(item === state.activeStone ? [3, 7] : [2, 9]);
      ctx.beginPath();
      ctx.moveTo(item.trail[0].x, item.trail[0].y);
      for (let i = 1; i < item.trail.length; i += 1) ctx.lineTo(item.trail[i].x, item.trail[i].y);
      ctx.stroke();
      ctx.restore();
    }
  }

  function brushMarks(state) {
    for (const mark of state.brush) {
      const team = TEAMS[mark.team] || TEAMS[0];
      const alpha = Math.max(0, Math.min(1, mark.life));
      const angle = mark.angle || 0;
      ctx.save();
      ctx.globalAlpha = alpha * 0.78;
      ctx.strokeStyle = mark.team === 0 ? '#f4ffff' : team.pale;
      ctx.lineWidth = 2;
      for (let j = -1; j <= 1; j += 1) {
        const ox = Math.cos(angle) * j * 5;
        const oy = Math.sin(angle) * j * 5;
        ctx.beginPath();
        ctx.moveTo(mark.x + ox - 11, mark.y + oy + 3);
        ctx.lineTo(mark.x + ox + 11, mark.y + oy - 3);
        ctx.stroke();
      }
      ctx.globalAlpha = alpha * 0.5;
      ctx.strokeStyle = team.color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(mark.x, mark.y, 13, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (state.sweeping && state.activeStone) {
      const live = state.activeStone;
      panel(ctx, live.x - 74, live.y + 34, 148, 25, 'rgba(5, 35, 45, 0.88)', '#00c9b7', 7);
      text(ctx, 'BRUSH / SWEEP', live.x, live.y + 47, 10, '#d9fff4', 'center', MONO, 900);
    }
  }

  function aimGuide(state) {
    if (state.phase === 'aim') {
      const startX = SHEET.centerX - 18;
      const startY = SHEET.hackY;
      const targetX = state.aimX;
      const targetY = state.aimY;
      const team = TEAMS[0];
      ctx.save();
      ctx.strokeStyle = team.dark;
      ctx.globalAlpha = 0.72;
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 8]);
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo((startX + targetX) / 2 - state.curl * 42, (startY + targetY) / 2, targetX, targetY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.arc(targetX, targetY, 27, 0, Math.PI * 2);
      ctx.strokeStyle = team.color;
      ctx.lineWidth = 3;
      ctx.stroke();
      rule(ctx, targetX - 35, targetY, targetX + 35, targetY, team.dark, 1);
      rule(ctx, targetX, targetY - 35, targetX, targetY + 35, team.dark, 1);
      ctx.restore();
      panel(ctx, targetX + 34, targetY - 48, 154, 42, 'rgba(5, 35, 45, 0.9)', team.color, 8);
      text(ctx, state.shotKind + ' / ' + Math.round((state.charge || 0.65) * 100) + '%', targetX + 111, targetY - 33, 12, '#e9fff8', 'center', MONO, 900);
      text(ctx, 'CURL ' + signed(state.curl), targetX + 111, targetY - 17, 10, '#a7d7d7', 'center', MONO, 700);
    } else if (state.phase === 'sliding' && state.activeStone) {
      const live = state.activeStone;
      const team = TEAMS[live.team];
      const endX = live.x + live.vx * 0.52 - live.curl * 34;
      const endY = live.y + live.vy * 0.52;
      ctx.save();
      ctx.globalAlpha = 0.78;
      ctx.strokeStyle = team.dark;
      ctx.lineWidth = 3;
      ctx.setLineDash([5, 7]);
      ctx.beginPath();
      ctx.moveTo(live.x, live.y);
      ctx.quadraticCurveTo(live.x + live.vx * 0.25 - live.curl * 28, live.y + live.vy * 0.25, endX, endY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(endX, endY, 18, 0, Math.PI * 2);
      ctx.strokeStyle = team.color;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
      panel(ctx, live.x + 30, live.y - 62, 184, 40, 'rgba(5, 35, 45, 0.9)', team.color, 8);
      text(ctx, 'CURL ' + signed(live.curl) + ' / ' + (state.sweeping ? 'SWEEP' : 'NO SWEEP'), live.x + 122, live.y - 47, 11, '#e9fff8', 'center', MONO, 900);
      text(ctx, live.kind + ' / PROJECTED FINISH', live.x + 122, live.y - 31, 9, '#a7d7d7', 'center', MONO, 700);
    }
  }

  function drawStone(item, active) {
    const team = TEAMS[item.team] || TEAMS[0];
    ctx.save();
    ctx.translate(item.x, item.y);
    ctx.beginPath();
    ctx.arc(4, 6, STONE_RADIUS + 3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(4, 28, 38, 0.28)';
    ctx.fill();
    if (active) {
      ctx.shadowColor = team.color;
      ctx.shadowBlur = 18;
    }
    ctx.beginPath();
    ctx.arc(0, 0, STONE_RADIUS + 3, 0, Math.PI * 2);
    ctx.fillStyle = team.color;
    ctx.fill();
    ctx.shadowBlur = 0;
    const granite = ctx.createRadialGradient(-8, -10, 2, 0, 0, STONE_RADIUS);
    granite.addColorStop(0, '#f4ffff');
    granite.addColorStop(0.45, '#b9cdd0');
    granite.addColorStop(1, '#465b5e');
    ctx.beginPath();
    ctx.arc(0, 0, STONE_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = granite;
    ctx.fill();
    ctx.strokeStyle = team.dark;
    ctx.lineWidth = 2;
    ctx.stroke();
    rounded(ctx, -10, -9, 20, 13, 4);
    ctx.fillStyle = team.dark;
    ctx.fill();
    rounded(ctx, -7, -7, 14, 8, 3);
    ctx.fillStyle = team.pale;
    ctx.fill();
    text(ctx, item.number, 0, 11, 11, '#f4ffff', 'center', MONO, 900);
    ctx.restore();
  }

  function stones(state) {
    for (const item of state.stones) {
      if (item.active) drawStone(item, item === state.activeStone);
    }
  }

  function endPoints(state, team, end) {
    const row = state.history.find((item) => item.end === end && item.scoringTeam === team);
    return row ? row.points : '–';
  }

  function hud(state) {
    const info = situation(state);
    panel(ctx, 20, 92, 230, 558);
    text(ctx, 'MATCH / ' + MATCH.ends + ' ENDS', 36, 116, 11, '#78c8c8', 'left', MONO, 800);
    for (let i = 0; i < 2; i += 1) {
      const y = 148 + i * 66;
      rounded(ctx, 36, y, 5, 48, 2);
      ctx.fillStyle = TEAMS[i].color;
      ctx.fill();
      text(ctx, TEAMS[i].short, 52, y + 13, 13, TEAMS[i].color, 'left', MONO, 900);
      fitText(ctx, TEAMS[i].name, 52, y + 33, 132, 11, '#d7eded', 'left', FONT, 700);
      text(ctx, state.scores[i], 224, y + 25, 36, '#f2fffa', 'right', FONT, 900);
    }
    rule(ctx, 36, 278, 234, 278);
    text(ctx, 'END BY END', 36, 296, 10, '#78c8c8', 'left', MONO, 800);
    text(ctx, 'TIDE', 142, 296, 10, TEAMS[0].color, 'center', MONO, 800);
    text(ctx, 'FLARE', 202, 296, 10, TEAMS[1].color, 'center', MONO, 800);
    for (let end = 1; end <= MATCH.ends; end += 1) {
      const y = 320 + (end - 1) * 25;
      text(ctx, 'END ' + end, 36, y, 11, '#a7c7cd', 'left', MONO, 700);
      text(ctx, endPoints(state, 0, end), 142, y, 13, '#e9fff8', 'center', MONO, 900);
      text(ctx, endPoints(state, 1, end), 202, y, 13, '#e9fff8', 'center', MONO, 900);
    }
    panel(ctx, 36, 372, 198, 68, 'rgba(0, 201, 183, 0.10)', 'rgba(0, 201, 183, 0.42)', 9);
    text(ctx, 'HAMMER / LAST STONE', 48, 388, 10, '#78c8c8', 'left', MONO, 800);
    text(ctx, info.hammer.name, 48, 414, 17, info.hammer.color, 'left', FONT, 900);
    text(ctx, 'END ' + state.end, 220, 414, 11, '#d7eded', 'right', MONO, 800);
    panel(ctx, 36, 454, 198, 92, 'rgba(255,255,255,0.035)', 'rgba(134, 213, 215, 0.25)', 9);
    text(ctx, 'CLOSEST TO BUTTON', 48, 470, 10, '#78c8c8', 'left', MONO, 800);
    if (info.leader) {
      text(ctx, TEAMS[info.leader.stone.team].short, 48, 496, 18, TEAMS[info.leader.stone.team].color, 'left', FONT, 900);
      text(ctx, Math.round(info.leader.distance) + ' PX', 220, 496, 18, '#f2fffa', 'right', MONO, 900);
      text(ctx, 'STONE ' + info.leader.stone.number + ' / LIVE DISTANCE', 48, 523, 9, '#a7c7cd', 'left', MONO, 600);
    } else {
      text(ctx, 'NO STONE IN PLAY', 48, 501, 13, '#a7c7cd', 'left', MONO, 700);
    }
    panel(ctx, 36, 560, 198, 72, 'rgba(255,255,255,0.035)', 'rgba(134, 213, 215, 0.25)', 9);
    text(ctx, 'LAST SHOT', 48, 576, 10, '#78c8c8', 'left', MONO, 800);
    fitText(ctx, info.last ? info.last.kind + ' / ' + Math.round(info.last.power * 100) + '%' : 'NO SHOT YET', 48, 602, 174, 14, '#e9fff8', 'left', MONO, 900);

    panel(ctx, 1030, 92, 230, 558);
    text(ctx, "SKIP'S CALL", 1046, 116, 11, '#78c8c8', 'left', MONO, 800);
    panel(ctx, 1046, 136, 198, 104, 'rgba(0, 201, 183, 0.10)', 'rgba(0, 201, 183, 0.42)', 9);
    fitText(ctx, info.call, 1058, 158, 174, 13, '#e9fff8', 'left', FONT, 900);
    wrapped(ctx, info.detail, 1058, 183, 174, 11, '#b9d7d9', 15, 3);
    panel(ctx, 1046, 254, 198, 116, 'rgba(255,255,255,0.035)', 'rgba(134, 213, 215, 0.25)', 9);
    text(ctx, 'SHOT RECIPE', 1058, 270, 10, '#78c8c8', 'left', MONO, 800);
    text(ctx, state.shotKind || 'DRAW', 1058, 296, 20, TEAMS[0].color, 'left', FONT, 900);
    text(ctx, 'TARGET ' + (state.aimY < HOUSE.y ? 'FRONT' : 'BUTTON'), 1058, 320, 10, '#d7eded', 'left', MONO, 700);
    text(ctx, 'END ' + state.end + ' / THROW ' + Math.min(state.throwIndex + 1, MATCH.throwsPerEnd), 1058, 342, 10, '#d7eded', 'left', MONO, 700);
    meter(ctx, 1058, 393, 174, state.charge || (info.last ? info.last.power : 0.65), TEAMS[0].color, 'WEIGHT', Math.round((state.charge || (info.last ? info.last.power : 0.65)) * 100) + '%');
    meter(ctx, 1058, 432, 174, ((state.curl || 0) + 1) / 2, TEAMS[1].color, 'CURL', signed(state.curl));
    panel(ctx, 1046, 458, 198, 98, 'rgba(255,107,74,0.07)', 'rgba(255,107,74,0.35)', 9);
    text(ctx, 'AI READ / 700 MS PER UNIT', 1058, 474, 9, '#ffab91', 'left', MONO, 800);
    const stages = ['READ ICE', 'CHOOSE LINE', 'SET WEIGHT'];
    for (let i = 0; i < 3; i += 1) {
      const y = 493 + i * 19;
      const active = state.aiStage === i;
      const done = state.aiStage > i;
      text(ctx, (done ? 'DONE' : active ? 'NOW' : 'WAIT') + '  ' + stages[i], 1058, y, 10, active ? '#fff1e8' : done ? '#ffab91' : '#8aa8b0', 'left', MONO, active ? 900 : 600);
    }
    panel(ctx, 1046, 570, 198, 62, 'rgba(255,107,74,0.12)', 'rgba(255,107,74,0.55)', 9);
    text(ctx, 'LAST IMPACT / DAMAGE', 1058, 585, 9, '#ffab91', 'left', MONO, 800);
    text(ctx, state.lastImpact ? '-' + state.lastImpact : '--', 1058, 612, 28, '#fff1e8', 'left', FONT, 900);
    text(ctx, info.last ? info.last.kind : 'NO CONTACT', 1230, 612, 10, '#ffab91', 'right', MONO, 800);

    panel(ctx, 270, 664, 740, 42, 'rgba(5, 25, 39, 0.96)', 'rgba(107, 222, 218, 0.35)', 10);
    fitText(ctx, state.message, 640, 681, 700, 13, '#e9fff8', 'center', FONT, 700);
    text(ctx, shotInstruction(state), 640, 698, 10, '#78c8c8', 'center', MONO, 700);
    text(ctx, 'P PAUSE  R RESTART', 20, 685, 10, '#6f9eaa', 'left', MONO, 600);
    text(ctx, 'F / SHIFT SWEEP', 1260, 685, 10, '#6f9eaa', 'right', MONO, 600);
  }

  function floaters(state) {
    for (const floater of state.floaters) {
      const alpha = Math.max(0, Math.min(1, floater.life / floater.maxLife));
      const team = TEAMS[floater.team] || TEAMS[0];
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '900 ' + floater.size + 'px ' + FONT;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(5, 25, 39, 0.88)';
      ctx.strokeText(floater.text, floater.x, floater.y - (1 - alpha) * 18);
      ctx.fillStyle = team.pale;
      ctx.fillText(floater.text, floater.x, floater.y - (1 - alpha) * 18);
      ctx.restore();
    }
  }

  function overlays(state, paused) {
    if (state.phase === 'title') {
      panel(ctx, 360, 468, 560, 154, 'rgba(5, 25, 39, 0.96)', '#00c9b7', 16);
      text(ctx, 'HEARTHLINE', 640, 505, 36, '#e9fff8', 'center', FONT, 900);
      text(ctx, 'LAST STONE / ORIGINAL ICE CIRCUIT', 640, 537, 12, '#78c8c8', 'center', MONO, 800);
      text(ctx, 'SPACE / CLICK TO START', 640, 573, 18, '#00c9b7', 'center', MONO, 900);
      text(ctx, '1 DRAW · 2 TAKEOUT · HOLD F TO SWEEP', 640, 601, 11, '#b9d7d9', 'center', MONO, 600);
    } else if (state.phase === 'matchOver') {
      const winner = TEAMS[state.winner] || TEAMS[0];
      panel(ctx, 350, 468, 580, 154, 'rgba(5, 25, 39, 0.96)', winner.color, 16);
      text(ctx, winner.name + ' WINS', 640, 503, 30, winner.pale, 'center', FONT, 900);
      text(ctx, 'FINAL  ' + state.scores[0] + ' - ' + state.scores[1] + '  /  ' + situation(state).endLabel, 640, 538, 15, '#e9fff8', 'center', MONO, 800);
      text(ctx, state.tiebreak ? 'TIEBREAK / CLOSEST STONE' : 'HAMMER AND END SCORING COMPLETE', 640, 565, 11, '#b9d7d9', 'center', MONO, 600);
      text(ctx, 'R / SPACE FOR REMATCH', 640, 601, 14, winner.color, 'center', MONO, 900);
    } else if (state.phase === 'endSummary') {
      panel(ctx, 420, 478, 440, 112, 'rgba(5, 25, 39, 0.95)', '#e9c46a', 14);
      text(ctx, 'END ' + state.end + ' COMPLETE', 640, 510, 24, '#fff4c8', 'center', FONT, 900);
      text(ctx, state.lastEnd && state.lastEnd.points ? '+' + state.lastEnd.points + ' / NEXT END READY' : 'BLANK END / NEXT END READY', 640, 545, 13, '#e9fff8', 'center', MONO, 700);
    }
    if (paused) {
      panel(ctx, 420, 280, 440, 140, 'rgba(5, 25, 39, 0.97)', '#e9c46a', 14);
      text(ctx, 'PAUSED', 640, 326, 32, '#e9c46a', 'center', FONT, 900);
      text(ctx, 'P / ESC TO RETURN TO THE ICE', 640, 374, 12, '#e6f8fa', 'center', MONO, 600);
    }
  }

  function draw(state, paused = false) {
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    background(state);
    sheet();
    trails(state);
    brushMarks(state);
    aimGuide(state);
    stones(state);
    hud(state);
    floaters(state);
    overlays(state, paused);
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}
