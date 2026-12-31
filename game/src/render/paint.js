import { FONT, MONO } from '../config.js';

export function rounded(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function text(ctx, value, x, y, size, color, align = 'left', font = FONT, weight = 700) {
  ctx.fillStyle = color;
  ctx.font = weight + ' ' + size + 'px ' + font;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(String(value), x, y);
}

export function fitText(ctx, value, x, y, maxWidth, size, color, align = 'left', font = MONO, weight = 700) {
  ctx.font = weight + ' ' + size + 'px ' + font;
  let label = String(value);
  if (ctx.measureText(label).width > maxWidth) {
    while (label.length > 1 && ctx.measureText(label + '…').width > maxWidth) label = label.slice(0, -1);
    label += '…';
  }
  text(ctx, label, x, y, size, color, align, font, weight);
}

export function wrapText(ctx, value, maxWidth, size, font = FONT, weight = 600) {
  ctx.font = weight + ' ' + size + 'px ' + font;
  const words = String(value).split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const attempt = line ? line + ' ' + word : word;
    if (ctx.measureText(attempt).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = attempt;
  }
  if (line) lines.push(line);
  return lines;
}

export function panel(ctx, x, y, w, h, fill, stroke, r = 12) {
  rounded(ctx, x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1;
  ctx.stroke();
}

export function panelHeader(ctx, label, x, y, w, color) {
  text(ctx, label, x + 14, y + 18, 13, color, 'left', FONT, 800);
  ctx.strokeStyle = 'rgba(110, 176, 246, 0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 12, y + 30.5);
  ctx.lineTo(x + w - 12, y + 30.5);
  ctx.stroke();
}

export function chip(ctx, label, x, y, w, h, active, color, textColor) {
  rounded(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = active ? color : 'rgba(255, 255, 255, 0.08)';
  ctx.fill();
  if (!active) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  text(ctx, label, x + w / 2, y + h / 2 + 0.5, 13, active ? '#06121f' : textColor, 'center', FONT, 800);
}

export function meter(ctx, x, y, w, h, fraction, color, track = 'rgba(255, 255, 255, 0.12)') {
  rounded(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = track;
  ctx.fill();
  const fill = Math.max(0, Math.min(1, fraction));
  if (fill > 0) {
    rounded(ctx, x, y, Math.max(h, w * fill), h, h / 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
}

// Deterministic hash for pebble and speckle patterns: same seed, same frame, every run.
export function hash01(n) {
  let t = (n + 0x6d2b79f5) | 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
