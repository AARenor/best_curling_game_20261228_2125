import { FONT, HOUSE, MATCH, MONO, SHEET, STONE_RADIUS, TEAMS, HEIGHT, WIDTH } from './config.js';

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

function text(ctx, value, x, y, size, color, align = 'left', font = FONT, weight = 500) {
  ctx.fillStyle = color;
  ctx.font = weight + ' ' + size + 'px ' + font;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

function panel(ctx, x, y, w, h, fill = 'rgba(8, 27, 40, 0.88)', stroke = 'rgba(151, 223, 232, 0.22)') {
  rounded(ctx, x, y, w, h, 14);
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const pebbles = Array.from({ length: 150 }, (_, i) => ({
    x: SHEET.left + 18 + ((i * 73) % 610),
    y: SHEET.top + 20 + ((i * 137) % 570),
    r: 0.5 + (i % 3) * 0.35,
  }));

  function resize() {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(WIDTH * ratio);
    canvas.height = Math.round(HEIGHT * ratio);
  }

  function background() {
    const gradient = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
    gradient.addColorStop(0, '#06121f'); gradient.addColorStop(0.55, '#0b2432'); gradient.addColorStop(1, '#071522');
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.save(); ctx.globalAlpha = 0.12;
    for (let i = 0; i < 7; i += 1) {
      ctx.strokeStyle = i % 2 ? '#2b8c9b' : '#35516f'; ctx.lineWidth = 28;
      ctx.beginPath(); ctx.moveTo(-100 + i * 210, 720); ctx.lineTo(280 + i * 210, 0); ctx.stroke();
    }
    ctx.restore();
    text(ctx, 'AURORA HOUSE', 26, 31, 22, '#e9fbff', 'left', FONT, 800);
    text(ctx, 'NIGHT ICE CURLING CLUB', 26, 53, 10, '#78a9b5', 'left', MONO, 600);
    text(ctx, 'EXHIBITION MATCH  /  SEED ' + String(stateSeed), 1254, 34, 11, '#8bb8c2', 'right', MONO, 500);
  }

  let stateSeed = 1;

  function sheet() {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 28; ctx.shadowOffsetY = 12;
    rounded(ctx, SHEET.left - 12, SHEET.top - 10, SHEET.right - SHEET.left + 24, SHEET.bottom - SHEET.top + 22, 18);
    ctx.fillStyle = '#020b12'; ctx.fill(); ctx.restore();
    const ice = ctx.createLinearGradient(SHEET.left, SHEET.top, SHEET.right, SHEET.bottom);
    ice.addColorStop(0, '#b9e2e5'); ice.addColorStop(0.45, '#d9f0ed'); ice.addColorStop(1, '#9fcbd2');
    rounded(ctx, SHEET.left, SHEET.top, SHEET.right - SHEET.left, SHEET.bottom - SHEET.top, 10);
    ctx.fillStyle = ice; ctx.fill();
    ctx.strokeStyle = '#6b9eaa'; ctx.lineWidth = 3; ctx.stroke();
    ctx.save(); rounded(ctx, SHEET.left, SHEET.top, SHEET.right - SHEET.left, SHEET.bottom - SHEET.top, 10); ctx.clip();
    for (const pebble of pebbles) {
      ctx.globalAlpha = 0.18; ctx.fillStyle = '#4d8e9b';
      ctx.beginPath(); ctx.arc(pebble.x, pebble.y, pebble.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(45, 111, 128, 0.38)'; ctx.lineWidth = 2; ctx.setLineDash([10, 12]);
    ctx.beginPath(); ctx.moveTo(SHEET.centerX, SHEET.top + 12); ctx.lineTo(SHEET.centerX, SHEET.bottom - 12); ctx.stroke();
    ctx.setLineDash([]);
    for (const y of [365, 486]) {
      ctx.strokeStyle = 'rgba(202, 78, 78, 0.62)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(SHEET.left + 10, y); ctx.lineTo(SHEET.right - 10, y); ctx.stroke();
      text(ctx, 'HOG LINE', SHEET.left + 18, y - 12, 9, '#8b5c61', 'left', MONO, 700);
    }
    ctx.strokeStyle = 'rgba(255,255,255,0.52)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(SHEET.left + 14, SHEET.bottom - 42); ctx.lineTo(SHEET.right - 14, SHEET.bottom - 42); ctx.stroke();
    ctx.restore();
    drawHouse();
    ctx.fillStyle = '#174d63'; rounded(ctx, SHEET.centerX - 42, SHEET.hackY + 20, 34, 12, 3); ctx.fill();
    ctx.fillStyle = '#9e4747'; rounded(ctx, SHEET.centerX + 8, SHEET.hackY + 20, 34, 12, 3); ctx.fill();
    text(ctx, 'HACK', SHEET.centerX, SHEET.hackY + 48, 10, '#336371', 'center', MONO, 700);
    text(ctx, 'TOP DOWN / 42 M SHEET', SHEET.centerX, SHEET.top + 20, 10, '#4c7d88', 'center', MONO, 600);
  }

  function drawHouse() {
    const colors = ['#3b9bb2', '#f4f5e9', '#c85e64', '#f4f5e9', '#e9c46a'];
    for (let i = 0; i < HOUSE.radii.length; i += 1) {
      ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, HOUSE.radii[i], 0, Math.PI * 2);
      ctx.fillStyle = colors[i]; ctx.globalAlpha = i === 4 ? 0.9 : 0.72; ctx.fill();
      ctx.globalAlpha = 1; ctx.strokeStyle = 'rgba(33, 83, 98, 0.58)'; ctx.lineWidth = 2; ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, 5, 0, Math.PI * 2); ctx.fillStyle = '#263f4b'; ctx.fill();
    text(ctx, 'HOUSE', HOUSE.x, HOUSE.y - 143, 11, '#386b78', 'center', MONO, 800);
    text(ctx, 'BUTTON', HOUSE.x, HOUSE.y + 145, 10, '#386b78', 'center', MONO, 700);
  }

  function trails(state) {
    for (const stone of state.stones) {
      if (stone.trail.length < 2) continue;
      const team = TEAMS[stone.team];
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = team.color; ctx.globalAlpha = 0.22; ctx.lineWidth = 13; ctx.setLineDash([3, 13]);
      ctx.beginPath(); ctx.moveTo(stone.trail[0].x, stone.trail[0].y);
      for (const point of stone.trail.slice(1)) ctx.lineTo(point.x, point.y);
      ctx.stroke();
      ctx.globalAlpha = 0.7; ctx.lineWidth = 2; ctx.setLineDash([2, 9]); ctx.strokeStyle = team.pale; ctx.stroke();
      ctx.restore();
    }
    for (const mark of state.brush) {
      const team = TEAMS[mark.team];
      ctx.save(); ctx.lineCap = 'round';
      ctx.globalAlpha = Math.max(0, mark.life) * 0.28; ctx.strokeStyle = team.pale; ctx.lineWidth = 6;
      for (let i = -1; i <= 1; i += 1) {
        ctx.beginPath();
        ctx.moveTo(mark.x - 30, mark.y + 18 + i * 8);
        ctx.quadraticCurveTo(mark.x, mark.y + 2 + i * 8, mark.x + 30, mark.y - 14 + i * 8);
        ctx.stroke();
      }
      ctx.globalAlpha = Math.max(0, mark.life) * 0.65; ctx.strokeStyle = team.color; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(mark.x - 12, mark.y + 4); ctx.lineTo(mark.x + 12, mark.y - 4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(mark.x - 8, mark.y + 10); ctx.lineTo(mark.x + 14, mark.y + 2); ctx.stroke(); ctx.restore();
    }
  }

  function stone(stone) {
    if (!stone.active) return;
    const team = TEAMS[stone.team];
    const radius = STONE_RADIUS + 2;
    ctx.save(); ctx.translate(stone.x, stone.y);
    if (!stone.resting) { ctx.shadowColor = team.color; ctx.shadowBlur = 22; }
    else { ctx.shadowColor = 'rgba(0,0,0,0.38)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 5; }
    const granite = ctx.createRadialGradient(-5, -7, 2, 0, 0, radius);
    granite.addColorStop(0, '#f4f7f5'); granite.addColorStop(0.35, '#aebdc0'); granite.addColorStop(1, '#3c515b');
    ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.fillStyle = granite; ctx.fill();
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    ctx.lineWidth = 5; ctx.strokeStyle = team.color; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, radius - 7, 0, Math.PI * 2); ctx.fillStyle = team.dark; ctx.globalAlpha = 0.72; ctx.fill(); ctx.globalAlpha = 1;
    rounded(ctx, -7, -5, 14, 10, 4); ctx.fillStyle = team.pale; ctx.fill();
    ctx.beginPath(); ctx.arc(0, -7, 4, Math.PI, 0); ctx.strokeStyle = team.pale; ctx.lineWidth = 3; ctx.stroke();
    text(ctx, String(stone.number), 0, 1, 9, '#102c3a', 'center', MONO, 800);
    ctx.restore();
  }

  function aimGuide(state) {
    if (state.phase !== 'aim') return;
    const team = TEAMS[0];
    ctx.save(); ctx.strokeStyle = team.color; ctx.lineWidth = 3; ctx.setLineDash([9, 9]); ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.moveTo(SHEET.centerX - 12, SHEET.hackY); ctx.lineTo(state.aimX, HOUSE.y); ctx.stroke();
    ctx.setLineDash([]); ctx.beginPath(); ctx.arc(state.aimX, HOUSE.y, 22 + state.charge * 12, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(state.aimX - 8, HOUSE.y); ctx.lineTo(state.aimX + 8, HOUSE.y); ctx.moveTo(state.aimX, HOUSE.y - 8); ctx.lineTo(state.aimX, HOUSE.y + 8); ctx.stroke();
    ctx.restore();
    panel(ctx, 278, 625, 504, 58, 'rgba(5, 25, 37, 0.9)', team.color);
    text(ctx, 'WEIGHT', 296, 642, 10, '#9fc4cd', 'left', MONO, 700);
    rounded(ctx, 374, 636, 264, 14, 7); ctx.fillStyle = '#183b49'; ctx.fill();
    rounded(ctx, 374, 636, Math.max(8, 264 * state.charge), 14, 7); ctx.fillStyle = team.color; ctx.fill();
    text(ctx, Math.round(state.charge * 100) + '%', 660, 643, 13, team.pale, 'right', MONO, 800);
    text(ctx, 'CURL ' + (state.curl >= 0 ? '+' : '') + state.curl.toFixed(1) + '  /  Q E', 296, 665, 11, '#b5d8de', 'left', MONO, 600);
    text(ctx, 'HOLD SPACE OR MOUSE - RELEASE TO THROW', 764, 665, 10, '#b5d8de', 'right', MONO, 600);
  }

  function phaseName(state) {
    if (state.phase === 'aim') return 'YOUR DELIVERY';
    if (state.phase === 'aiThink') return 'EMBER THINKING';
    if (state.phase === 'sliding') return 'STONE IN MOTION';
    if (state.phase === 'endSummary') return 'END COMPLETE';
    if (state.phase === 'matchOver') return 'MATCH COMPLETE';
    return 'WELCOME TO THE CLUB';
  }

  function hud(state) {
    panel(ctx, 910, 82, 340, 548);
    text(ctx, 'MATCH CENTRE', 932, 108, 12, '#8fc4ce', 'left', MONO, 800);
    text(ctx, 'END ' + state.end + ' / ' + MATCH.ends, 1228, 108, 12, '#e6f8fa', 'right', MONO, 700);
    ctx.strokeStyle = 'rgba(151,223,232,0.2)'; ctx.beginPath(); ctx.moveTo(932, 128); ctx.lineTo(1228, 128); ctx.stroke();
    for (let team = 0; team < 2; team += 1) {
      const y = 158 + team * 72;
      ctx.beginPath(); ctx.arc(944, y, 8, 0, Math.PI * 2); ctx.fillStyle = TEAMS[team].color; ctx.fill();
      text(ctx, TEAMS[team].name, 964, y - 8, 15, TEAMS[team].pale, 'left', FONT, 800);
      text(ctx, team === state.turn && state.phase !== 'matchOver' ? 'TO THROW' : 'CLUB TEAM', 964, y + 13, 9, '#7da8b3', 'left', MONO, 600);
      text(ctx, String(state.scores[team]), 1218, y, 38, TEAMS[team].color, 'right', MONO, 800);
    }
    panel(ctx, 932, 292, 296, 42, 'rgba(27, 63, 73, 0.72)', 'rgba(233,196,106,0.5)');
    text(ctx, 'HAMMER', 946, 313, 10, '#e9c46a', 'left', MONO, 800);
    text(ctx, TEAMS[state.hammer].name + ' / LAST STONE', 1214, 313, 11, '#fff3c4', 'right', MONO, 700);
    panel(ctx, 932, 352, 296, 112, 'rgba(14, 43, 55, 0.82)');
    text(ctx, phaseName(state), 948, 374, 13, '#e9fbff', 'left', MONO, 800);
    if (state.phase === 'aiThink' && state.aiPlan) {
      text(ctx, state.aiPlan.kind + ' - ' + state.aiPlan.note, 948, 399, 11, TEAMS[1].pale);
      for (let i = 0; i < 3; i += 1) {
        rounded(ctx, 948 + i * 88, 426, 74, 10, 5); ctx.fillStyle = i <= state.aiStage ? TEAMS[1].color : '#284b57'; ctx.fill();
      }
      text(ctx, '700 MS / READ - LINE - WEIGHT', 948, 452, 9, '#8fb5be', 'left', MONO, 600);
    } else if (state.phase === 'sliding') {
      text(ctx, state.sweeping ? 'SWEEPING - THE LINE IS BENDING' : 'HOLD F OR SHIFT TO SWEEP', 948, 403, 11, TEAMS[state.turn].pale);
      text(ctx, 'Friction, curl and take-outs are live', 948, 432, 11, '#a4c5cc');
    } else {
      text(ctx, state.message, 948, 403, 11, '#c2e0e5');
      text(ctx, 'Closest stone to the button scores', 948, 432, 11, '#8fb5be');
    }
    text(ctx, 'THROW ' + Math.min(state.throwIndex + 1, MATCH.throwsPerEnd) + ' / ' + MATCH.throwsPerEnd, 948, 493, 11, '#a4c5cc', 'left', MONO, 700);
    text(ctx, 'END BY END', 948, 510, 10, '#7da8b3', 'left', MONO, 700);
    const history = state.history || [];
    for (let team = 0; team < 2; team += 1) {
      const y = 528 + team * 17;
      text(ctx, TEAMS[team].short, 948, y, 9, TEAMS[team].color, 'left', MONO, 800);
      for (let e = 1; e <= MATCH.ends; e += 1) {
        const entry = history.find((h) => h.end === e);
        const points = entry ? (entry.scoringTeam === team ? entry.points : 0) : null;
        text(ctx, points === null ? '-' : String(points), 1016 + (e - 1) * 42, y, 11, points ? '#e9fbff' : '#5d8894', 'center', MONO, 700);
      }
    }
    const last = state.lastEnd || history[history.length - 1];
    text(ctx, last ? (last.points ? 'LAST END +' + last.points + ' ' + TEAMS[last.scoringTeam].short : 'LAST END BLANK') : 'FIRST END', 1228, 545, 9, '#8fb5be', 'right', MONO, 600);
    ctx.strokeStyle = 'rgba(151,223,232,0.2)'; ctx.beginPath(); ctx.moveTo(932, 560); ctx.lineTo(1228, 560); ctx.stroke();
    text(ctx, 'MOUSE / ARROWS   AIM', 932, 572, 10, '#a4c5cc', 'left', MONO, 600);
    text(ctx, 'SPACE / CLICK   HOLD + RELEASE', 932, 592, 10, '#a4c5cc', 'left', MONO, 600);
    text(ctx, 'Q / E   CURL     F / SHIFT   SWEEP', 932, 612, 10, '#a4c5cc', 'left', MONO, 600);
  }

  function brief(state) {
    panel(ctx, 22, 100, 160, 472, 'rgba(8, 27, 40, 0.78)');
    text(ctx, 'THE PLAN', 38, 126, 12, '#8fc4ce', 'left', MONO, 800);
    text(ctx, 'DRAW', 38, 165, 15, TEAMS[0].color, 'left', FONT, 800);
    text(ctx, 'Bend around', 38, 187, 11, '#c2e0e5');
    text(ctx, 'the guard.', 38, 204, 11, '#c2e0e5');
    text(ctx, 'TAKEOUT', 38, 245, 15, TEAMS[1].color, 'left', FONT, 800);
    text(ctx, 'Hit hard. Move', 38, 267, 11, '#c2e0e5');
    text(ctx, 'the house.', 38, 284, 11, '#c2e0e5');
    ctx.strokeStyle = 'rgba(151,223,232,0.2)'; ctx.beginPath(); ctx.moveTo(38, 315); ctx.lineTo(166, 315); ctx.stroke();
    text(ctx, 'SCORING', 38, 342, 10, '#e9c46a', 'left', MONO, 800);
    text(ctx, 'One point for', 38, 365, 11, '#c2e0e5');
    text(ctx, 'each stone closer', 38, 382, 11, '#c2e0e5');
    text(ctx, 'than the rival.', 38, 399, 11, '#c2e0e5');
    text(ctx, 'HAMMER', 38, 438, 10, '#e9c46a', 'left', MONO, 800);
    text(ctx, 'Last stone is', 38, 461, 11, '#c2e0e5');
    text(ctx, 'the advantage.', 38, 478, 11, '#c2e0e5');
    text(ctx, 'SEED', 38, 532, 9, '#7da8b3', 'left', MONO, 700);
    text(ctx, String(state.seed), 166, 532, 11, '#e6f8fa', 'right', MONO, 700);
  }

  function floaters(state) {
    for (const floater of state.floaters) {
      const alpha = Math.max(0, Math.min(1, floater.life / floater.maxLife));
      const rise = (1 - floater.life / floater.maxLife) * 28;
      ctx.save(); ctx.globalAlpha = alpha;
      text(ctx, floater.text, floater.x, floater.y - rise, floater.size, TEAMS[floater.team].color, 'center', MONO, 900);
      ctx.restore();
    }
  }

  function message(state) {
    panel(ctx, 22, 626, 160, 58, 'rgba(8, 27, 40, 0.86)');
    text(ctx, 'ICE NOTE', 36, 644, 9, '#8fc4ce', 'left', MONO, 800);
    text(ctx, state.phase === 'title' ? 'Space / click to start' : state.message.slice(0, 22), 36, 665, 10, '#e6f8fa');
  }

  function title() {
    panel(ctx, 254, 402, 594, 190, 'rgba(5, 24, 36, 0.94)', 'rgba(85,217,255,0.65)');
    text(ctx, 'AURORA HOUSE', 551, 444, 38, '#e9fbff', 'center', FONT, 900);
    text(ctx, 'A TWO-END DUEL ON NIGHT ICE', 551, 478, 12, '#8fc4ce', 'center', MONO, 700);
    text(ctx, 'Draw the line. Sweep the curl. Own the button.', 551, 510, 16, '#c2e0e5', 'center', FONT, 500);
    rounded(ctx, 380, 540, 342, 36, 18); ctx.fillStyle = '#55d9ff'; ctx.fill();
    text(ctx, 'SPACE OR CLICK TO START', 551, 558, 12, '#08232f', 'center', MONO, 900);
  }

  function endCard(state) {
    const winner = state.winner === 0 ? TEAMS[0] : TEAMS[1];
    panel(ctx, 254, 396, 594, 202, 'rgba(5, 24, 36, 0.95)', winner.color);
    text(ctx, 'MATCH COMPLETE', 551, 426, 11, '#8fc4ce', 'center', MONO, 800);
    text(ctx, winner.name + ' WINS', 551, 465, 36, winner.color, 'center', FONT, 900);
    text(ctx, state.scores[0] + '  -  ' + state.scores[1], 551, 508, 30, '#e9fbff', 'center', MONO, 800);
    text(ctx, state.tiebreak ? 'BUTTON TIEBREAK / CLOSEST STONE' : 'TWO ENDS COMPLETE', 551, 540, 11, '#e9c46a', 'center', MONO, 700);
    text(ctx, 'PRESS R OR CLICK FOR A REMATCH', 551, 572, 11, '#c2e0e5', 'center', MONO, 600);
  }

  function draw(state, paused = false) {
    stateSeed = state.seed;
    ctx.setTransform(canvas.width / WIDTH, 0, 0, canvas.height / HEIGHT, 0, 0);
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    background(); sheet(); trails(state);
    for (const item of state.stones) stone(item);
    aimGuide(state); brief(state); hud(state); floaters(state); message(state);
    if (state.phase === 'title') title();
    if (state.phase === 'matchOver') endCard(state);
    if (state.phase === 'endSummary') {
      panel(ctx, 350, 520, 360, 52, 'rgba(5,24,36,0.92)', '#e9c46a');
      text(ctx, 'END ' + state.end + ' COMPLETE', 530, 546, 16, '#e9c46a', 'center', MONO, 800);
    }
    if (paused) {
      panel(ctx, 390, 280, 500, 150, 'rgba(5,24,36,0.96)', '#e9c46a');
      text(ctx, 'PAUSED', 640, 326, 32, '#e9c46a', 'center', FONT, 900);
      text(ctx, 'P / ESC TO RETURN TO THE ICE', 640, 374, 12, '#e6f8fa', 'center', MONO, 600);
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}
