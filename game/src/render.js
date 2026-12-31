import { FONT, HEIGHT, HOUSE, MATCH, MONO, SHEET, STONE_RADIUS, TEAMS, WIDTH } from './config.js';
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
    while (label.length > 1 && ctx.measureText(label + '…').width > maxWidth) label = label.slice(0, -1);
    label += '…';
  }
  text(ctx, label, x, y, size, color, align, font, weight);
}

function panel(ctx, x, y, w, h, fill = 'rgba(7, 25, 38, 0.96)', stroke = 'rgba(119, 206, 211, 0.28)', r = 12) {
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
  text(ctx, label, x, y - 11, 10, '#91b7c0', 'left', MONO, 700);
  text(ctx, reading, x + w, y - 11, 10, color, 'right', MONO, 800);
  rounded(ctx, x, y, w, 8, 4);
  ctx.fillStyle = 'rgba(255,255,255,0.11)';
  ctx.fill();
  rounded(ctx, x, y, Math.max(5, w * Math.max(0, Math.min(1, value))), 8, 4);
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

  function drawBackground(state) {
    const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    gradient.addColorStop(0, '#081a29');
    gradient.addColorStop(0.58, '#0b2635');
    gradient.addColorStop(1, '#06141f');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.save();
    ctx.globalAlpha = 0.1;
    for (let i = -2; i < 9; i += 1) {
      rule(ctx, i * 190, 0, i * 190 + 420, HEIGHT, '#63b7c2', 1);
    }
    ctx.restore();

    ctx.beginPath();
    ctx.arc(35, 39, 18, 0, Math.PI * 2);
    ctx.fillStyle = '#00c9b7';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(35, 39, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#d9eeee';
    ctx.fill();
    rounded(ctx, 29, 32, 12, 8, 3);
    ctx.fillStyle = '#07566b';
    ctx.fill();
    text(ctx, 'HEARTHLINE', 64, 31, 25, '#eefcf8', 'left', FONT, 900);
    text(ctx, "SKIP'S GAMBIT · ORIGINAL ICE CIRCUIT", 65, 55, 10, '#72b7bd', 'left', MONO, 700);
    text(ctx, 'OFFLINE · SEED ' + state.seed, 1254, 29, 10, '#a7d7d7', 'right', MONO, 700);
    text(ctx, 'KEYBOARD + MOUSE · NO NETWORK', 1254, 53, 9, '#6f9eaa', 'right', MONO, 600);
    drawScorebug(state);
  }

  function drawScorebug(state) {
    panel(ctx, 386, 12, 508, 68, 'rgba(5, 22, 34, 0.97)', 'rgba(0, 201, 183, 0.48)', 14);
    text(ctx, TEAMS[0].short, 410, 36, 13, TEAMS[0].color, 'left', MONO, 900);
    text(ctx, state.scores[0], 493, 39, 30, '#f3fffb', 'right', FONT, 900);
    text(ctx, ':', 515, 38, 20, '#6f9eaa', 'center', MONO, 700);
    text(ctx, state.scores[1], 537, 39, 30, '#f3fffb', 'left', FONT, 900);
    text(ctx, TEAMS[1].short, 568, 36, 13, TEAMS[1].color, 'left', MONO, 900);
    rule(ctx, 676, 24, 676, 68, 'rgba(134, 213, 215, 0.22)', 1);
    text(ctx, 'END ' + state.end + ' / ' + MATCH.ends, 698, 32, 12, '#e9fff8', 'left', MONO, 900);
    text(ctx, 'HAMMER · ' + TEAMS[state.hammer].short, 698, 53, 10, TEAMS[state.hammer].color, 'left', MONO, 800);
    text(ctx, 'THROW ' + Math.min(state.throwIndex + 1, MATCH.throwsPerEnd) + ' / ' + MATCH.throwsPerEnd, 872, 53, 9, '#91b7c0', 'right', MONO, 700);
  }

  function drawSheet() {
    panel(ctx, SHEET.left - 8, SHEET.top - 8, SHEET.right - SHEET.left + 16, SHEET.bottom - SHEET.top + 16,
      'rgba(0, 8, 18, 0.58)', 'rgba(133, 225, 226, 0.3)', 16);
    ctx.save();
    rounded(ctx, SHEET.left, SHEET.top, SHEET.right - SHEET.left, SHEET.bottom - SHEET.top, 10);
    ctx.clip();
    const ice = ctx.createLinearGradient(SHEET.left, SHEET.top, SHEET.right, SHEET.bottom);
    ice.addColorStop(0, '#e6f5f2');
    ice.addColorStop(0.5, '#c7e5e7');
    ice.addColorStop(1, '#9ccbd5');
    ctx.fillStyle = ice;
    ctx.fillRect(SHEET.left, SHEET.top, SHEET.right - SHEET.left, SHEET.bottom - SHEET.top);
    for (let i = 0; i < 170; i += 1) {
      const x = SHEET.left + 12 + ((i * 83) % (SHEET.right - SHEET.left - 24));
      const y = SHEET.top + 10 + ((i * 137) % (SHEET.bottom - SHEET.top - 20));
      ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.38)' : 'rgba(52,124,145,0.12)';
      ctx.fillRect(x, y, i % 4 === 0 ? 2 : 1, 1);
    }
    ctx.setLineDash([9, 11]);
    rule(ctx, SHEET.centerX, SHEET.top, SHEET.centerX, SHEET.bottom, 'rgba(32, 93, 119, 0.34)', 2);
    ctx.setLineDash([]);
    rule(ctx, SHEET.left, HOUSE.y, SHEET.right, HOUSE.y, 'rgba(32, 93, 119, 0.46)', 2);
    rule(ctx, SHEET.left, 446, SHEET.right, 446, 'rgba(32, 93, 119, 0.4)', 2);
    rule(ctx, SHEET.left, 526, SHEET.right, 526, 'rgba(32, 93, 119, 0.4)', 2);
    rule(ctx, SHEET.left, 620, SHEET.right, 620, 'rgba(32, 93, 119, 0.32)', 2);
    text(ctx, 'NORTH SHEET · 42 M', SHEET.left + 16, SHEET.top + 20, 10, '#326679', 'left', MONO, 800);
    text(ctx, 'TEE', SHEET.left + 14, HOUSE.y - 12, 9, '#326679', 'left', MONO, 800);
    text(ctx, 'HOG', SHEET.left + 14, 434, 9, '#326679', 'left', MONO, 800);
    text(ctx, 'HOG', SHEET.left + 14, 514, 9, '#326679', 'left', MONO, 800);
    text(ctx, 'BACK', SHEET.left + 14, 608, 9, '#326679', 'left', MONO, 800);

    const ringColors = ['#238eae', '#f7f3e7', '#e96656', '#f8f5e9'];
    for (let i = 0; i < HOUSE.radii.length; i += 1) {
      ctx.beginPath();
      ctx.arc(HOUSE.x, HOUSE.y, HOUSE.radii[i], 0, Math.PI * 2);
      ctx.fillStyle = ringColors[i];
      ctx.fill();
      ctx.strokeStyle = i === 0 ? '#1d6c8b' : 'rgba(44, 86, 102, 0.38)';
      ctx.lineWidth = i === 0 ? 3 : 2;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(HOUSE.x, HOUSE.y, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#174454';
    ctx.fill();
    rule(ctx, HOUSE.x - 12, HOUSE.y, HOUSE.x + 12, HOUSE.y, '#174454', 2);
    rule(ctx, HOUSE.x, HOUSE.y - 12, HOUSE.x, HOUSE.y + 12, '#174454', 2);
    text(ctx, '12 FT', HOUSE.x + 112, HOUSE.y - 108, 9, '#174454', 'left', MONO, 900);
    text(ctx, '8 FT', HOUSE.x + 82, HOUSE.y - 76, 9, '#174454', 'left', MONO, 900);
    text(ctx, '4 FT', HOUSE.x + 48, HOUSE.y - 48, 9, '#174454', 'left', MONO, 900);
    text(ctx, 'BUTTON', HOUSE.x + 14, HOUSE.y + 16, 9, '#174454', 'left', MONO, 900);
    rounded(ctx, SHEET.centerX - 44, SHEET.hackY - 5, 88, 10, 3);
    ctx.fillStyle = '#315d6c';
    ctx.fill();
    rounded(ctx, SHEET.centerX - 34, SHEET.hackY - 15, 18, 12, 3);
    ctx.fillStyle = '#174454';
    ctx.fill();
    rounded(ctx, SHEET.centerX + 16, SHEET.hackY - 15, 18, 12, 3);
    ctx.fill();
    text(ctx, 'HACK', SHEET.centerX, SHEET.hackY + 20, 9, '#245c70', 'center', MONO, 800);
    ctx.restore();
    rounded(ctx, SHEET.left, SHEET.top, SHEET.right - SHEET.left, SHEET.bottom - SHEET.top, 10);
    ctx.strokeStyle = 'rgba(230, 255, 250, 0.72)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function drawTrails(state) {
    for (const item of state.stones) {
      if (!item.active || !item.trail || item.trail.length < 2) continue;
      const team = TEAMS[item.team];
      const live = item === state.activeStone;
      ctx.save();
      ctx.globalAlpha = live ? 0.62 : 0.22;
      ctx.strokeStyle = team.color;
      ctx.lineWidth = live ? 5 : 3;
      ctx.setLineDash(live ? [4, 7] : [2, 9]);
      ctx.beginPath();
      ctx.moveTo(item.trail[0].x, item.trail[0].y);
      for (let i = 1; i < item.trail.length; i += 1) ctx.lineTo(item.trail[i].x, item.trail[i].y);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawBrushwork(state) {
    for (const mark of state.brush) {
      const team = TEAMS[mark.team] || TEAMS[0];
      const alpha = Math.max(0, Math.min(1, mark.life));
      const angle = mark.angle || 0;
      ctx.save();
      ctx.globalAlpha = alpha * 0.82;
      ctx.strokeStyle = '#f7ffff';
      ctx.lineWidth = 2;
      for (let j = -1; j <= 1; j += 1) {
        const ox = Math.cos(angle) * j * 5;
        const oy = Math.sin(angle) * j * 5;
        ctx.beginPath();
        ctx.moveTo(mark.x + ox - 12, mark.y + oy + 3);
        ctx.lineTo(mark.x + ox + 12, mark.y + oy - 3);
        ctx.stroke();
      }
      ctx.globalAlpha = alpha * 0.55;
      ctx.strokeStyle = team.color;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(mark.x, mark.y, 13, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (state.sweeping && state.activeStone) {
      const live = state.activeStone;
      panel(ctx, live.x - 39, live.y + 29, 78, 21, 'rgba(5, 35, 45, 0.9)', TEAMS[live.team].color, 7);
      text(ctx, 'SWEEP', live.x, live.y + 40, 9, '#e9fff8', 'center', MONO, 900);
    }
  }

  function drawAimGuide(state) {
    if (state.phase === 'aim') {
      const startX = SHEET.centerX - 18;
      const startY = SHEET.hackY;
      const targetX = state.aimX;
      const targetY = state.aimY;
      const team = TEAMS[0];
      ctx.save();
      ctx.strokeStyle = team.dark;
      ctx.globalAlpha = 0.74;
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 8]);
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo((startX + targetX) / 2 - state.curl * 48, (startY + targetY) / 2, targetX, targetY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(targetX, targetY, 25, 0, Math.PI * 2);
      ctx.strokeStyle = team.color;
      ctx.lineWidth = 3;
      ctx.stroke();
      rule(ctx, targetX - 32, targetY, targetX + 32, targetY, team.dark, 1);
      rule(ctx, targetX, targetY - 32, targetX, targetY + 32, team.dark, 1);
      ctx.restore();
      const labelX = Math.max(SHEET.left + 82, Math.min(SHEET.right - 82, targetX + 86));
      panel(ctx, labelX - 76, targetY - 50, 152, 38, 'rgba(5, 35, 45, 0.92)', team.color, 8);
      text(ctx, state.shotKind + ' · ' + Math.round((state.charge || 0.65) * 100) + '%', labelX, targetY - 37, 11, '#e9fff8', 'center', MONO, 900);
      text(ctx, 'CURL ' + signed(state.curl), labelX, targetY - 23, 9, '#a7d7d7', 'center', MONO, 700);
    } else if (state.phase === 'sliding' && state.activeStone) {
      const live = state.activeStone;
      const team = TEAMS[live.team];
      const endX = live.x + live.vx * 0.52 - live.curl * 34;
      const endY = live.y + live.vy * 0.52;
      ctx.save();
      ctx.globalAlpha = 0.74;
      ctx.strokeStyle = team.dark;
      ctx.lineWidth = 3;
      ctx.setLineDash([5, 7]);
      ctx.beginPath();
      ctx.moveTo(live.x, live.y);
      ctx.quadraticCurveTo(live.x + live.vx * 0.25 - live.curl * 28, live.y + live.vy * 0.25, endX, endY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(endX, endY, 17, 0, Math.PI * 2);
      ctx.strokeStyle = team.color;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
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
    const granite = ctx.createRadialGradient(-7, -9, 2, 0, 0, STONE_RADIUS);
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
    rounded(ctx, -9, -8, 18, 12, 4);
    ctx.fillStyle = team.dark;
    ctx.fill();
    rounded(ctx, -6, -6, 12, 7, 3);
    ctx.fillStyle = team.pale;
    ctx.fill();
    text(ctx, item.number, 0, 10, 10, '#f4ffff', 'center', MONO, 900);
    ctx.restore();
  }

  function drawStones(state) {
    for (const item of state.stones) {
      if (item.active) drawStone(item, item === state.activeStone);
    }
  }

  function endPoints(state, team, end) {
    const row = state.history.find((item) => item.end === end && item.scoringTeam === team);
    return row ? row.points : '–';
  }

  function drawMatchPanel(state) {
    const info = situation(state);
    panel(ctx, 20, 100, 212, 550);
    text(ctx, 'END BY END', 36, 124, 11, '#78c8c8', 'left', MONO, 800);
    text(ctx, 'TIDE', 128, 124, 9, TEAMS[0].color, 'center', MONO, 800);
    text(ctx, 'FLARE', 194, 124, 9, TEAMS[1].color, 'center', MONO, 800);
    rule(ctx, 36, 142, 216, 142);
    for (let end = 1; end <= MATCH.ends; end += 1) {
      const y = 165 + (end - 1) * 31;
      text(ctx, 'END ' + end, 36, y, 11, '#a7c7cd', 'left', MONO, 700);
      text(ctx, endPoints(state, 0, end), 128, y, 15, '#e9fff8', 'center', MONO, 900);
      text(ctx, endPoints(state, 1, end), 194, y, 15, '#e9fff8', 'center', MONO, 900);
    }
    panel(ctx, 36, 232, 180, 82, 'rgba(0, 201, 183, 0.09)', 'rgba(0, 201, 183, 0.4)', 9);
    text(ctx, 'HAMMER · LAST STONE', 48, 250, 9, '#78c8c8', 'left', MONO, 800);
    text(ctx, info.hammer.short, 48, 278, 17, info.hammer.color, 'left', FONT, 900);
    text(ctx, 'END ' + state.end, 202, 278, 10, '#d7eded', 'right', MONO, 800);
    panel(ctx, 36, 330, 180, 104, 'rgba(255,255,255,0.035)', 'rgba(134, 213, 215, 0.25)', 9);
    text(ctx, 'BUTTON LEADER', 48, 348, 9, '#78c8c8', 'left', MONO, 800);
    if (info.leader) {
      text(ctx, TEAMS[info.leader.stone.team].short, 48, 377, 18, TEAMS[info.leader.stone.team].color, 'left', FONT, 900);
      text(ctx, Math.round(info.leader.distance) + ' PX', 202, 377, 16, '#f2fffa', 'right', MONO, 900);
      text(ctx, 'STONE ' + info.leader.stone.number + ' · LIVE DISTANCE', 48, 407, 8, '#a7c7cd', 'left', MONO, 600);
    } else text(ctx, 'NO STONE IN PLAY', 48, 382, 11, '#a7c7cd', 'left', MONO, 700);
    panel(ctx, 36, 450, 180, 82, 'rgba(255,255,255,0.035)', 'rgba(134, 213, 215, 0.25)', 9);
    text(ctx, 'LAST SHOT', 48, 468, 9, '#78c8c8', 'left', MONO, 800);
    fitText(ctx, info.last ? info.last.kind + ' · ' + Math.round(info.last.power * 100) + '%' : 'NO SHOT YET', 48, 495, 156, 13, '#e9fff8', 'left', MONO, 900);
    text(ctx, info.last ? 'CURL ' + signed(info.last.curl) : 'AWAITING FIRST STONE', 48, 516, 8, '#a7c7cd', 'left', MONO, 600);
    text(ctx, 'P PAUSE · R RESTART', 36, 624, 9, '#6f9eaa', 'left', MONO, 600);
  }

  function drawSkipPanel(state) {
    const info = situation(state);
    const power = state.charge || (info.last ? info.last.power : 0.65);
    panel(ctx, 948, 100, 312, 550);
    text(ctx, "SKIP'S NOTEBOOK", 966, 124, 11, '#78c8c8', 'left', MONO, 800);
    text(ctx, 'LIVE CALL', 1242, 124, 9, '#6f9eaa', 'right', MONO, 700);
    panel(ctx, 964, 142, 280, 92, 'rgba(0, 201, 183, 0.09)', 'rgba(0, 201, 183, 0.4)', 9);
    fitText(ctx, info.call, 978, 164, 252, 15, '#e9fff8', 'left', FONT, 900);
    wrapped(ctx, info.detail, 978, 190, 252, 11, '#b9d7d9', 15, 3);

    panel(ctx, 964, 248, 280, 158, 'rgba(255,255,255,0.035)', 'rgba(134, 213, 215, 0.25)', 9);
    text(ctx, 'SHOT RECIPE', 978, 266, 9, '#78c8c8', 'left', MONO, 800);
    const drawActive = state.shotKind !== 'TAKEOUT';
    panel(ctx, 978, 280, 120, 34, drawActive ? 'rgba(0,201,183,0.18)' : 'rgba(255,255,255,0.04)', drawActive ? TEAMS[0].color : 'rgba(134,213,215,0.2)', 7);
    text(ctx, '1  DRAW', 1038, 297, 11, drawActive ? TEAMS[0].pale : '#8aa8b0', 'center', MONO, 900);
    panel(ctx, 1110, 280, 120, 34, !drawActive ? 'rgba(255,107,74,0.18)' : 'rgba(255,255,255,0.04)', !drawActive ? TEAMS[1].color : 'rgba(134,213,215,0.2)', 7);
    text(ctx, '2  TAKEOUT', 1170, 297, 10, !drawActive ? TEAMS[1].pale : '#8aa8b0', 'center', MONO, 900);
    meter(ctx, 978, 350, 252, power, TEAMS[0].color, 'WEIGHT', Math.round(power * 100) + '%');
    meter(ctx, 978, 388, 252, ((state.curl || 0) + 1) / 2, TEAMS[1].color, 'CURL · Q / E', signed(state.curl));

    panel(ctx, 964, 420, 280, 76, 'rgba(233,196,106,0.07)', 'rgba(233,196,106,0.38)', 9);
    text(ctx, 'ICE READ · CHANGES CURL + DRAG', 978, 438, 9, '#e9c46a', 'left', MONO, 800);
    text(ctx, info.read.name, 978, 462, 17, '#fff4c8', 'left', FONT, 900);
    text(ctx, info.read.advice, 978, 482, 10, '#d7eded', 'left', FONT, 600);

    panel(ctx, 964, 510, 280, 122, 'rgba(255,107,74,0.06)', 'rgba(255,107,74,0.32)', 9);
    text(ctx, 'AI READ · 700 MS / UNIT', 978, 528, 9, '#ffab91', 'left', MONO, 800);
    const stages = ['READ ICE', 'CHOOSE LINE', 'SET WEIGHT'];
    for (let i = 0; i < 3; i += 1) {
      const y = 550 + i * 20;
      const active = state.aiStage === i;
      const done = state.aiStage > i;
      text(ctx, (done ? 'DONE' : active ? 'NOW' : 'WAIT') + '  ' + stages[i], 978, y, 9,
        active ? '#fff1e8' : done ? '#ffab91' : '#8aa8b0', 'left', MONO, active ? 900 : 600);
    }
    text(ctx, 'IMPACT', 1088, 610, 9, '#ffab91', 'left', MONO, 800);
    text(ctx, state.lastImpact ? '-' + state.lastImpact : '--', 1140, 610, 22, '#fff1e8', 'left', FONT, 900);
    text(ctx, info.last ? info.last.kind : 'NO CONTACT', 1228, 610, 8, '#ffab91', 'right', MONO, 800);
  }

  function drawActionBar(state) {
    panel(ctx, 252, 664, 676, 42, 'rgba(5, 25, 39, 0.97)', 'rgba(107, 222, 218, 0.35)', 10);
    fitText(ctx, state.message, 590, 679, 636, 12, '#e9fff8', 'center', FONT, 700);
    text(ctx, shotInstruction(state), 590, 696, 9, '#78c8c8', 'center', MONO, 700);
    text(ctx, 'F / SHIFT SWEEP', 1254, 685, 9, '#6f9eaa', 'right', MONO, 600);
  }

  function drawFloaters(state) {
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

  function drawOverlay(state, paused) {
    if (state.phase === 'title') {
      panel(ctx, 350, 474, 480, 158, 'rgba(5, 25, 39, 0.97)', '#00c9b7', 15);
      text(ctx, "SKIP'S GAMBIT", 590, 508, 30, '#e9fff8', 'center', FONT, 900);
      text(ctx, 'TWO ENDS · FOUR STONES EACH', 590, 539, 11, '#78c8c8', 'center', MONO, 800);
      text(ctx, 'SPACE / CLICK TO START', 590, 575, 17, '#00c9b7', 'center', MONO, 900);
      text(ctx, 'READ THE ICE · PLAN THE END · OWN THE BUTTON', 590, 607, 10, '#b9d7d9', 'center', MONO, 600);
    } else if (state.phase === 'matchOver') {
      const winner = TEAMS[state.winner] || TEAMS[0];
      panel(ctx, 340, 480, 500, 152, 'rgba(5, 25, 39, 0.97)', winner.color, 15);
      text(ctx, winner.name + ' WINS', 590, 514, 28, winner.pale, 'center', FONT, 900);
      text(ctx, 'FINAL  ' + state.scores[0] + ' - ' + state.scores[1] + '  ·  ' + situation(state).endLabel, 590, 548, 14, '#e9fff8', 'center', MONO, 800);
      text(ctx, state.tiebreak ? 'TIEBREAK · CLOSEST STONE' : 'HAMMER AND END SCORING COMPLETE', 590, 575, 10, '#b9d7d9', 'center', MONO, 600);
      text(ctx, 'R / SPACE FOR REMATCH', 590, 608, 13, winner.color, 'center', MONO, 900);
    } else if (state.phase === 'endSummary') {
      panel(ctx, 390, 486, 400, 104, 'rgba(5, 25, 39, 0.96)', '#e9c46a', 13);
      text(ctx, 'END ' + state.end + ' COMPLETE', 590, 516, 22, '#fff4c8', 'center', FONT, 900);
      text(ctx, state.lastEnd && state.lastEnd.points ? '+' + state.lastEnd.points + ' · NEXT END READY' : 'BLANK END · NEXT END READY', 590, 552, 12, '#e9fff8', 'center', MONO, 700);
    }
    if (paused) {
      panel(ctx, 410, 280, 360, 130, 'rgba(5, 25, 39, 0.97)', '#e9c46a', 14);
      text(ctx, 'PAUSED', 590, 322, 30, '#e9c46a', 'center', FONT, 900);
      text(ctx, 'P / ESC TO RETURN TO THE ICE', 590, 368, 11, '#e6f8fa', 'center', MONO, 600);
    }
  }

  function draw(state, paused = false) {
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    drawBackground(state);
    drawSheet();
    drawTrails(state);
    drawBrushwork(state);
    drawAimGuide(state);
    drawStones(state);
    drawMatchPanel(state);
    drawSkipPanel(state);
    drawActionBar(state);
    drawFloaters(state);
    drawOverlay(state, paused);
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}
