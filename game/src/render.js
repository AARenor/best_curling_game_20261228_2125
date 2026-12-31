import { HEIGHT, WIDTH } from './config.js';
import { drawArena, drawFooter, drawTopBar } from './render/arena.js';
import { drawPanels } from './render/panels.js';
import { drawSheet } from './render/sheet.js';
import {
  drawEndBanner, drawFloaters, drawMatchCard, drawMessageLine, drawPauseChip, drawTitleCard,
} from './render/overlays.js';

// The composer: arena and scorebug first, then the sheet, the side panels and the cards.
// Every layer reads the same match state, so a ?shot= frame is one deterministic paint.
export function createRenderer(canvas) {
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const ctx = canvas.getContext('2d');
  function draw(state, paused = false) {
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    drawArena(ctx);
    drawSheet(ctx, state);
    drawFloaters(ctx, state);
    drawMessageLine(ctx, state);
    drawPanels(ctx, state);
    drawTopBar(ctx, state);
    drawFooter(ctx);
    drawTitleCard(ctx, state);
    drawEndBanner(ctx, state);
    drawMatchCard(ctx, state);
    drawPauseChip(ctx, paused);
  }
  return { draw };
}
