import { FONT, HOUSE, MATCH, MONO, SHEET, STONE_RADIUS, TEAMS, HEIGHT, WIDTH } from './config.js';
import { closestStones } from './physics.js';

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
  ctx.fillText(String(value), x, y);
}

function panel(ctx, x, y, w, h, fill = 'rgba(7, 25, 34, 0.92)', stroke = 'rgba(134, 213, 215, 0.24)') {
  rounded(ctx, x, y, w, h, 14);
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.stroke();
}

function rule(ctx, x1, y1, x2, y2, color = 'rgba(134,213,215,0.20)') {
  ctx.strokeStyle = color; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

function meter(ctx, x, y, w, value, color, label, valueLabel) {
  text(ctx, label, x, y - 15, 10, '#8fb8bd', 'left', MONO, 700);
  text(ctx, valueLabel, x + w, y - 15, 11, '#e9fbf7', 'right', MONO, 800);
  rounded(ctx, x, y, w, 10, 5); ctx.fillStyle = '#173b45'; ctx.fill();
  const fill = Math.max(0, Math.min(1, value));
  if (fill > 0.01) { rounded(ctx, x, y, Math.max(8, w * fill), 10, 5); ctx.fillStyle = color; ctx.fill(); }
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const pebbles = Array.from({ length: 260 }, (_, i) => ({
    x: SHEET.left + 16 + ((i * 83) % (SHEET.right - SHEET.left - 32)),
    y: SHEET.top + 18 + ((i * 137) % (SHEET.bottom - SHEET.top - 36)),
    r: 0.45 + (i % 4) * 0.28,
  }));

  function resize() {
    const ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(WIDTH * ratio);
    canvas.height = Math.round(HEIGHT * ratio);
  }

  function background(state) {
    const gradient = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
    gradient.addColorStop(0, '#06131d'); gradient.addColorStop(0.52, '#0b2630'); gradient.addColorStop(1, '#07151f');
    ctx.fillStyle = gradient; ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.save(); ctx.globalAlpha = 0.17; ctx.lineWidth = 34;
    for (let i = 0; i < 5; i += 1) {
      ctx.strokeStyle = i % 2 ? '#1a8f92' : '#274d68';
      ctx.beginPath(); ctx.moveTo(-160 + i * 290, 760);
      ctx.bezierCurveTo(80 + i * 230, 540, 280 + i * 180, 260, 420 + i * 220, -40); ctx.stroke();
    }
    ctx.restore();
    text(ctx, 'ICEREAD', 24, 31, 25, '#e9fbf7', 'left', FONT, 900);
    text(ctx, 'BUTTON LAB  /  ORIGINAL ICE LAB', 25, 55, 10, '#79b6ba', 'left', MONO, 700);
    text(ctx, 'OFFLINE EXHIBITION  ·  SEED ' + String(state.seed), 1256, 32, 11, '#9ac6c8', 'right', MONO, 600);
    text(ctx, 'READ THE ICE  ·  CHOOSE THE WEIGHT  ·  SWEEP THE LINE', 1256, 54, 9, '#6b9da5', 'right', MONO, 600);
  }

  function sheet() {
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.58)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12;
    rounded(ctx, SHEET.left - 10, SHEET.top - 9, SHEET.right - SHEET.left + 20, SHEET.bottom - SHEET.top + 20, 17);
    ctx.fillStyle = '#020b11'; ctx.fill(); ctx.restore();
    const ice = ctx.createLinearGradient(SHEET.left, SHEET.top, SHEET.right, SHEET.bottom);
    ice.addColorStop(0, '#b9dde0'); ice.addColorStop(0.48, '#e2f2ed'); ice.addColorStop(1, '#a8d2d5');
    rounded(ctx, SHEET.left, SHEET.top, SHEET.right - SHEET.left, SHEET.bottom - SHEET.top, 10);
    ctx.fillStyle = ice; ctx.fill(); ctx.strokeStyle = '#6b9fa9'; ctx.lineWidth = 3; ctx.stroke();
    ctx.save(); rounded(ctx, SHEET.left, SHEET.top, SHEET.right - SHEET.left, SHEET.bottom - SHEET.top, 10); ctx.clip();
    for (const pebble of pebbles) {
      ctx.globalAlpha = 0.16; ctx.fillStyle = '#3d8591';
      ctx.beginPath(); ctx.arc(pebble.x, pebble.y, pebble.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(40, 110, 125, 0.28)'; ctx.lineWidth = 1;
    for (const x of [SHEET.centerX - 116, SHEET.centerX + 116]) {
      ctx.beginPath(); ctx.moveTo(x, SHEET.top + 12); ctx.lineTo(x, SHEET.bottom - 12); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(42, 105, 120, 0.46)'; ctx.lineWidth = 2; ctx.setLineDash([9, 11]);
    ctx.beginPath(); ctx.moveTo(SHEET.centerX, SHEET.top + 12); ctx.lineTo(SHEET.centerX, SHEET.bottom - 12); ctx.stroke();
    ctx.setLineDash([]);
    text(ctx, 'CENTRE LINE', SHEET.centerX + 8, SHEET.bottom - 24, 8, '#3f6f79', 'left', MONO, 800);
    for (const y of [402, 500]) {
      ctx.strokeStyle = 'rgba(197, 75, 70, 0.70)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(SHEET.left + 20, y); ctx.lineTo(SHEET.right - 20, y); ctx.stroke();
      text(ctx, 'HOG LINE', SHEET.left + 28, y - 12, 9, '#a34f50', 'left', MONO, 800);
    }
    ctx.strokeStyle = 'rgba(42, 105, 120, 0.38)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(SHEET.left + 20, HOUSE.y); ctx.lineTo(SHEET.right - 20, HOUSE.y); ctx.stroke();
    text(ctx, 'TEE LINE', SHEET.right - 28, HOUSE.y - 12, 9, '#3f6f79', 'right', MONO, 800);
    const backY = HOUSE.y + HOUSE.radii[0] + 30;
    ctx.strokeStyle = 'rgba(42, 105, 120, 0.30)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(SHEET.left + 20, backY); ctx.lineTo(SHEET.right - 20, backY); ctx.stroke();
    text(ctx, 'BACK LINE', SHEET.right - 28, backY - 12, 9, '#3f6f79', 'right', MONO, 800);
    const rings = [
      [HOUSE.radii[0], '#4b9fb5'], [HOUSE.radii[1], '#f5faf4'],
      [HOUSE.radii[2], '#df7164'], [HOUSE.radii[3], '#f8fbf4'],
    ];
    for (const [radius, color] of rings) {
      ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = 'rgba(32,83,96,0.52)'; ctx.lineWidth = 2; ctx.stroke();
    }
    text(ctx, '12 FT', HOUSE.x - HOUSE.radii[0] + 18, HOUSE.y + 16, 8, '#eaf6f4', 'left', MONO, 800);
    text(ctx, '8 FT', HOUSE.x - HOUSE.radii[1] + 16, HOUSE.y + 16, 8, '#35616a', 'left', MONO, 800);
    text(ctx, '4 FT', HOUSE.x - HOUSE.radii[2] + 14, HOUSE.y + 16, 8, '#fdf3ef', 'left', MONO, 800);
    ctx.strokeStyle = 'rgba(32,83,96,0.42)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(HOUSE.x - 12, HOUSE.y); ctx.lineTo(HOUSE.x + 12, HOUSE.y);
    ctx.moveTo(HOUSE.x, HOUSE.y - 12); ctx.lineTo(HOUSE.x, HOUSE.y + 12); ctx.stroke();
    ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, 7, 0, Math.PI * 2); ctx.fillStyle = '#173b45'; ctx.fill();
    text(ctx, 'HOUSE  /  12 FT', HOUSE.x, HOUSE.y - HOUSE.radii[0] + 18, 10, '#e9fbf7', 'center', MONO, 800);
    text(ctx, 'BUTTON', HOUSE.x, HOUSE.y + 22, 9, '#35616a', 'center', MONO, 800);
    rounded(ctx, SHEET.centerX - 48, SHEET.hackY - 5, 34, 10, 3); ctx.fillStyle = TEAMS[0].dark; ctx.fill();
    rounded(ctx, SHEET.centerX + 14, SHEET.hackY - 5, 34, 10, 3); ctx.fillStyle = TEAMS[1].dark; ctx.fill();
    text(ctx, 'HACK', SHEET.centerX, SHEET.hackY + 24, 10, '#46717a', 'center', MONO, 800);
    ctx.restore();
  }

  function trails(state) {
    for (const stone of state.stones) {
      if (stone.trail.length < 2) continue;
      const team = TEAMS[stone.team];
      ctx.save(); ctx.globalAlpha = stone === state.activeStone ? 0.58 : 0.20;
      ctx.strokeStyle = team.color; ctx.lineWidth = stone === state.activeStone ? 4 : 2;
      ctx.setLineDash(stone === state.activeStone ? [3, 7] : [2, 9]);
      ctx.beginPath(); ctx.moveTo(stone.trail[0].x, stone.trail[0].y);
      for (const point of stone.trail.slice(1)) ctx.lineTo(point.x, point.y);
      ctx.stroke(); ctx.restore();
    }
    for (const mark of state.brush) {
      const team = TEAMS[mark.team] || TEAMS[0];
      ctx.save(); ctx.translate(mark.x, mark.y); ctx.rotate(mark.angle || 0);
      ctx.globalAlpha = Math.max(0, Math.min(0.5, mark.life * 0.5));
      ctx.strokeStyle = team.color; ctx.lineCap = 'round';
      for (let bristle = -1; bristle <= 1; bristle += 1) {
        ctx.lineWidth = bristle === 0 ? 2.5 : 1.5;
        ctx.beginPath();
        ctx.moveTo(-14, bristle * 6 - 2); ctx.lineTo(13, bristle * 6 + 2);
        ctx.stroke();
      }
      ctx.globalAlpha = Math.max(0, Math.min(0.35, mark.life * 0.35));
      ctx.strokeStyle = '#f4ffff'; ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-15, -9); ctx.lineTo(14, -5); ctx.moveTo(-15, 9); ctx.lineTo(14, 5);
      ctx.stroke(); ctx.restore();
    }
  }

  function aimGuide(state) {
    if (state.phase === 'title' || state.phase === 'matchOver') return;
    const active = state.activeStone;
    if (active && state.phase === 'sliding') {
      const speed = Math.hypot(active.vx, active.vy) || 1;
      const dirX = active.vx / speed; const dirY = active.vy / speed;
      const bend = (active.curl || 0) * 52;
      const length = 168;
      const midX = active.x + dirX * length * 0.55 - dirY * bend * 0.3;
      const midY = active.y + dirY * length * 0.55 + dirX * bend * 0.3;
      const endX = active.x + dirX * length - dirY * bend;
      const endY = active.y + dirY * length + dirX * bend;
      ctx.save(); ctx.strokeStyle = TEAMS[active.team].color; ctx.globalAlpha = 0.72; ctx.lineWidth = 2; ctx.setLineDash([4, 8]);
      ctx.beginPath(); ctx.moveTo(active.x, active.y); ctx.quadraticCurveTo(midX, midY, endX, endY); ctx.stroke();
      ctx.setLineDash([]); ctx.globalAlpha = 0.9; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(endX, endY, 7, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(endX, endY, 2.5, 0, Math.PI * 2); ctx.fillStyle = TEAMS[active.team].color; ctx.fill();
      ctx.restore();
      const bendLabel = 'CURL BEND ' + ((active.curl || 0) >= 0 ? '+' : '') + (active.curl || 0).toFixed(2);
      ctx.save(); ctx.font = '800 10px ' + MONO; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(5,24,36,0.92)';
      ctx.strokeText(bendLabel, endX + 34, endY - 30);
      ctx.fillStyle = '#0d3a44'; ctx.fillText(bendLabel, endX + 34, endY - 30); ctx.restore();
      return;
    }
    const plan = state.aiPlan;
    const targetX = plan ? plan.aimX : state.aimX;
    const targetY = plan ? plan.aimY : state.aimY;
    const team = plan ? TEAMS[1] : TEAMS[0];
    const previewPower = plan ? plan.power : (state.charging ? state.charge : 0.65);
    const previewCurl = plan ? plan.curl : state.curl;
    const bend = previewCurl * 42;
    const startX = SHEET.centerX; const startY = SHEET.hackY - 12;
    const finishX = targetX - bend;
    const finishY = targetY - (1 - previewPower) * 38;
    const midX = (startX + finishX) / 2 - bend * 0.35;
    const midY = (startY + finishY) / 2;
    ctx.save(); ctx.strokeStyle = team.color; ctx.globalAlpha = 0.72; ctx.lineWidth = 2; ctx.setLineDash([5, 9]);
    ctx.beginPath(); ctx.moveTo(startX, startY); ctx.quadraticCurveTo(midX, midY, finishX, finishY); ctx.stroke(); ctx.setLineDash([]);
    ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.arc(targetX, targetY, 23, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(targetX, targetY, 5, 0, Math.PI * 2); ctx.fillStyle = team.color; ctx.fill();
    ctx.strokeStyle = '#e9c46a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(finishX, finishY, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(finishX - 14, finishY); ctx.lineTo(finishX + 14, finishY); ctx.moveTo(finishX, finishY - 14); ctx.lineTo(finishX, finishY + 14); ctx.stroke(); ctx.restore();
    text(ctx, plan ? 'AI LINE' : (state.shotKind === 'TAKEOUT' ? 'TAKE-OUT LINE' : 'DRAW LINE'), targetX, targetY - 34, 10, team.dark, 'center', MONO, 800);
    text(ctx, 'PROJECTED FINISH · ' + Math.round(previewPower * 100) + '%', finishX, finishY + 30, 9, '#e9c46a', 'center', MONO, 800);
  }

  function stone(item, active) {
    const team = TEAMS[item.team];
    ctx.save(); ctx.translate(item.x, item.y);
    if (!item.active) ctx.globalAlpha = 0.28;
    ctx.fillStyle = 'rgba(13,43,50,0.28)'; ctx.beginPath(); ctx.ellipse(3, 8, STONE_RADIUS + 5, STONE_RADIUS * 0.72, 0, 0, Math.PI * 2); ctx.fill();
    if (active) { ctx.shadowColor = team.color; ctx.shadowBlur = 22; }
    ctx.beginPath(); ctx.arc(0, 0, STONE_RADIUS + 4, 0, Math.PI * 2); ctx.fillStyle = team.color; ctx.fill();
    ctx.shadowBlur = 0;
    const granite = ctx.createRadialGradient(-7, -9, 2, 0, 0, STONE_RADIUS);
    granite.addColorStop(0, '#f2f5ef'); granite.addColorStop(0.38, '#aebbb7'); granite.addColorStop(1, '#465b5e');
    ctx.beginPath(); ctx.arc(0, 0, STONE_RADIUS, 0, Math.PI * 2); ctx.fillStyle = granite; ctx.fill();
    ctx.strokeStyle = team.dark; ctx.lineWidth = 2; ctx.stroke();
    rounded(ctx, -9, -8, 18, 12, 4); ctx.fillStyle = team.dark; ctx.fill();
    rounded(ctx, -6, -6, 12, 7, 3); ctx.fillStyle = team.pale; ctx.fill();
    text(ctx, item.number, 0, 10, 10, '#f4ffff', 'center', MONO, 900);
    ctx.restore();
  }

  function endPoints(state, team, end) {
    const row = state.history.find((item) => item.end === end && item.scoringTeam === team);
    return row ? row.points : '–';
  }

  function hud(state) {
    panel(ctx, 20, 88, 238, 568);
    text(ctx, 'MATCH CENTRE', 36, 114, 12, '#a7d4d3', 'left', MONO, 800);
    text(ctx, 'END ' + state.end + ' / ' + MATCH.ends, 242, 114, 11, '#e9c46a', 'right', MONO, 800);
    for (let i = 0; i < 2; i += 1) {
      const y = 164 + i * 62; const team = TEAMS[i];
      ctx.beginPath(); ctx.arc(43, y, 7, 0, Math.PI * 2); ctx.fillStyle = team.color; ctx.fill();
      text(ctx, team.name, 60, y - 8, 13, '#e9fbf7', 'left', FONT, 800);
      text(ctx, i === 0 ? 'YOU' : 'AI CLUB', 60, y + 12, 9, '#7da8b0', 'left', MONO, 600);
      text(ctx, state.scores[i], 240, y, 32, team.color, 'right', MONO, 900);
    }
    rule(ctx, 36, 272, 242, 272);
    text(ctx, 'END BY END', 36, 296, 10, '#8fb8bd', 'left', MONO, 800);
    text(ctx, 'E1', 132, 324, 10, '#8fb8bd', 'center', MONO, 700);
    text(ctx, 'E2', 174, 324, 10, '#8fb8bd', 'center', MONO, 700);
    text(ctx, 'TOTAL', 230, 324, 10, '#8fb8bd', 'right', MONO, 700);
    for (let i = 0; i < 2; i += 1) {
      const y = 352 + i * 28;
      text(ctx, TEAMS[i].short, 36, y, 11, TEAMS[i].color, 'left', MONO, 800);
      text(ctx, endPoints(state, i, 1), 132, y, 12, '#e9fbf7', 'center', MONO, 700);
      text(ctx, endPoints(state, i, 2), 174, y, 12, '#e9fbf7', 'center', MONO, 700);
      text(ctx, state.scores[i], 230, y, 12, '#e9fbf7', 'right', MONO, 800);
    }
    rounded(ctx, 36, 414, 206, 72, 10); ctx.fillStyle = 'rgba(233,196,106,0.10)'; ctx.fill();
    ctx.strokeStyle = 'rgba(233,196,106,0.45)'; ctx.stroke();
    text(ctx, 'HAMMER  /  LAST STONE', 48, 434, 10, '#e9c46a', 'left', MONO, 800);
    text(ctx, TEAMS[state.hammer].name, 48, 460, 15, '#f5e4ad', 'left', FONT, 800);
    text(ctx, state.phase === 'matchOver' ? 'FINAL WHISTLE' : 'advantage in play', 48, 477, 9, '#a9b9ad', 'left', MONO, 500);
    const closest = closestStones(state)[0];
    text(ctx, 'CLOSEST TO BUTTON', 36, 516, 10, '#8fb8bd', 'left', MONO, 800);
    text(ctx, closest ? TEAMS[closest.stone.team].short + '  ·  ' + Math.round(closest.distance) + ' PX' : 'NO STONE IN PLAY', 36, 540, 13, closest ? TEAMS[closest.stone.team].color : '#8fb8bd', 'left', MONO, 800);
    text(ctx, 'One point for each stone', 36, 584, 10, '#b4d0d0');
    text(ctx, 'closer than the rival.', 36, 601, 10, '#b4d0d0');
    text(ctx, 'SEED', 36, 632, 9, '#729da5', 'left', MONO, 700);
    text(ctx, String(state.seed), 242, 632, 11, '#e9fbf7', 'right', MONO, 700);

    panel(ctx, 1022, 88, 238, 568);
    text(ctx, 'SHOT LAB', 1038, 114, 12, '#a7d4d3', 'left', MONO, 800);
    text(ctx, 'WEIGHT + LINE', 1244, 114, 9, '#e9c46a', 'right', MONO, 700);
    const selected = state.activeStone ? state.activeStone.kind : state.shotKind;
    for (let i = 0; i < 2; i += 1) {
      const kind = i === 0 ? 'DRAW' : 'TAKEOUT'; const y = 140 + i * 43;
      const active = selected === kind;
      rounded(ctx, 1038, y, 206, 34, 8); ctx.fillStyle = active ? (i === 0 ? 'rgba(32,213,194,0.20)' : 'rgba(255,123,92,0.20)') : '#102f39'; ctx.fill();
      ctx.strokeStyle = active ? (i === 0 ? TEAMS[0].color : TEAMS[1].color) : '#28505a'; ctx.stroke();
      text(ctx, (i + 1) + '  ' + kind, 1050, y + 17, 12, active ? '#e9fbf7' : '#8fb8bd', 'left', MONO, 800);
      text(ctx, i === 0 ? 'bend + finish' : 'hit + move', 1232, y + 17, 9, '#8fb8bd', 'right', MONO, 500);
    }
    const power = state.charging ? state.charge : (state.activeStone ? state.activeStone.power : (state.lastShot ? state.lastShot.power : 0.65));
    const curl = state.activeStone ? state.activeStone.curl : state.curl;
    meter(ctx, 1038, 254, 206, power, selected === 'TAKEOUT' ? TEAMS[1].color : TEAMS[0].color, 'WEIGHT', Math.round(power * 100) + '%');
    meter(ctx, 1038, 302, 206, (curl + 1) / 2, '#e9c46a', 'CURL  /  Q −  E +', (curl >= 0 ? '+' : '') + curl.toFixed(2));
    rounded(ctx, 1038, 342, 206, 70, 10); ctx.fillStyle = '#102f39'; ctx.fill();
    text(ctx, 'SHOT READ', 1050, 360, 9, '#8fb8bd', 'left', MONO, 800);
    text(ctx, selected + '  ·  ' + (state.aiPlan && state.phase === 'aiThink' ? state.aiPlan.note : 'choose your line'), 1050, 382, 10, '#e9fbf7', 'left', FONT, 600);
    const sweepRead = state.sweeping ? 1 : Math.min(1, state.activeStone ? (state.activeStone.sweep || 0) : 0);
    text(ctx, state.sweeping ? 'SWEEP ACTIVE · line held' : 'F / SHIFT · sweep the line', 1050, 396, 9, state.sweeping ? '#e9c46a' : '#8fb8bd', 'left', MONO, 700);
    rounded(ctx, 1050, 405, 182, 5, 2); ctx.fillStyle = '#173b45'; ctx.fill();
    if (sweepRead > 0.01) { rounded(ctx, 1050, 405, Math.max(5, 182 * sweepRead), 5, 2); ctx.fillStyle = '#e9c46a'; ctx.fill(); }
    rounded(ctx, 1038, 430, 206, 112, 10); ctx.fillStyle = 'rgba(255,123,92,0.08)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,123,92,0.38)'; ctx.stroke();
    text(ctx, 'AI READ  /  700 MS UNIT', 1050, 450, 10, TEAMS[1].color, 'left', MONO, 800);
    for (let i = 0; i < 3; i += 1) {
      const x = 1054 + i * 62;
      rounded(ctx, x, 470, 48, 8, 4); ctx.fillStyle = state.aiStage >= i ? TEAMS[1].color : '#294751'; ctx.fill();
      text(ctx, '0' + (i + 1), x + 24, 493, 9, '#a7c4c5', 'center', MONO, 700);
    }
    text(ctx, state.phase === 'aiThink' ? 'READING · ' + Math.min(3, state.aiStage + 1) + '/3' : 'SOLAR FLARE', 1050, 520, 11, '#e9fbf7', 'left', MONO, 700);
    text(ctx, 'IMPACT', 1050, 574, 9, '#8fb8bd', 'left', MONO, 800);
    text(ctx, state.lastImpact ? '−' + state.lastImpact : '—', 1238, 574, 22, state.lastImpact ? TEAMS[1].color : '#6f989e', 'right', MONO, 900);
    text(ctx, 'F / SHIFT  SWEEP', 1038, 624, 10, '#e9c46a', 'left', MONO, 800);
    text(ctx, 'SPACE / CLICK  THROW', 1038, 641, 10, '#b4d0d0', 'left', MONO, 600);
  }

  function floaters(state) {
    for (const floater of state.floaters) {
      const alpha = Math.max(0, Math.min(1, floater.life / floater.maxLife));
      const rise = (1 - floater.life / floater.maxLife) * 28;
      const team = TEAMS[floater.team] || TEAMS[0];
      ctx.save(); ctx.globalAlpha = alpha; ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 5;
      ctx.lineWidth = Math.max(2, floater.size / 8); ctx.strokeStyle = 'rgba(5,24,36,0.88)';
      ctx.font = '900 ' + floater.size + 'px ' + MONO; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.strokeText(floater.text, floater.x, floater.y - rise);
      text(ctx, floater.text, floater.x, floater.y - rise, floater.size, team.color, 'center', MONO, 900); ctx.restore();
    }
  }

  function message(state) {
    panel(ctx, 20, 668, 238, 36, 'rgba(7,25,34,0.92)');
    text(ctx, 'ICE NOTE', 32, 679, 8, '#8fc4ce', 'left', MONO, 800);
    text(ctx, state.phase === 'title' ? 'Space / click to start' : state.message.slice(0, 31), 32, 694, 10, '#e6f8fa');
    panel(ctx, 1022, 668, 238, 36, 'rgba(7,25,34,0.92)');
    text(ctx, 'MOUSE / ARROWS  AIM', 1034, 681, 9, '#b4d0d0', 'left', MONO, 600);
    text(ctx, 'Q / E  CURL     R  REMATCH', 1034, 695, 9, '#b4d0d0', 'left', MONO, 600);
  }

  function title() {
    panel(ctx, 366, 458, 548, 166, 'rgba(5,24,32,0.95)', 'rgba(32,213,194,0.72)');
    text(ctx, 'ICEREAD', 640, 495, 38, '#e9fbf7', 'center', FONT, 900);
    text(ctx, 'BUTTON LAB', 640, 526, 13, '#20d5c2', 'center', MONO, 800);
    text(ctx, 'Read the ice. Choose the weight. Sweep the line.', 640, 550, 14, '#c2dedd', 'center', FONT, 500);
    rounded(ctx, 452, 574, 376, 32, 16); ctx.fillStyle = '#20d5c2'; ctx.fill();
    text(ctx, 'SPACE OR CLICK TO START', 640, 590, 12, '#08232f', 'center', MONO, 900);
  }

  function endCard(state) {
    const winner = state.winner === 0 ? TEAMS[0] : TEAMS[1];
    const last = state.lastShot;
    panel(ctx, 396, 542, 488, 102, 'rgba(5,24,32,0.94)', winner.color);
    text(ctx, 'MATCH COMPLETE  /  TWO ENDS', 640, 560, 10, '#9ac6c8', 'center', MONO, 800);
    text(ctx, winner.name + ' WINS  ' + state.scores[0] + ' – ' + state.scores[1], 640, 588, 24, winner.color, 'center', FONT, 900);
    text(ctx, last ? 'LAST SHOT · ' + last.kind + ' ' + Math.round(last.power * 100) + '%  /  CURL ' + (last.curl >= 0 ? '+' : '') + last.curl.toFixed(2) : 'FINAL WHISTLE', 640, 614, 9, '#e9fbf7', 'center', MONO, 700);
    text(ctx, state.tiebreak ? 'BUTTON TIEBREAK  /  CLOSEST STONE' : 'PRESS R OR CLICK FOR A REMATCH', 640, 632, 10, '#e9c46a', 'center', MONO, 700);
  }

  function draw(state, paused = false) {
    ctx.setTransform(canvas.width / WIDTH, 0, 0, canvas.height / HEIGHT, 0, 0);
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    background(state); sheet(); trails(state); aimGuide(state);
    for (const item of state.stones) stone(item, item === state.activeStone);
    hud(state); floaters(state); message(state);
    if (state.phase === 'title') title();
    if (state.phase === 'matchOver') endCard(state);
    if (state.phase === 'endSummary') {
      panel(ctx, 430, 528, 420, 52, 'rgba(5,24,32,0.94)', '#e9c46a');
      text(ctx, 'END ' + state.end + ' COMPLETE  ·  NEXT END', 640, 554, 15, '#e9c46a', 'center', MONO, 800);
    }
    if (paused) {
      panel(ctx, 420, 280, 440, 140, 'rgba(5,24,32,0.96)', '#e9c46a');
      text(ctx, 'PAUSED', 640, 326, 32, '#e9c46a', 'center', FONT, 900);
      text(ctx, 'P / ESC TO RETURN TO THE ICE', 640, 374, 12, '#e6f8fa', 'center', MONO, 600);
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw };
}
