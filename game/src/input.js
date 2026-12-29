import { HEIGHT, HOUSE, WIDTH } from './config.js';

export function createInput(canvas) {
  const keys = new Set();
  let aimX = HOUSE.x;
  let aimY = HOUSE.y;
  let pointerDown = false;
  let charging = false;
  let released = false;
  let confirmed = false;
  let paused = false;
  let restarted = false;
  let shotKind = null;

  function point(event) {
    const rect = canvas.getBoundingClientRect();
    aimX = (event.clientX - rect.left) / rect.width * WIDTH;
    aimY = (event.clientY - rect.top) / rect.height * HEIGHT;
  }
  canvas.addEventListener('pointermove', point);
  canvas.addEventListener('pointerdown', (event) => {
    point(event); pointerDown = true; charging = true; confirmed = true;
    if (canvas.setPointerCapture) canvas.setPointerCapture(event.pointerId);
  });
  window.addEventListener('pointerup', () => {
    if (pointerDown) released = true;
    pointerDown = false; charging = false;
  });
  window.addEventListener('keydown', (event) => {
    if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.code)) event.preventDefault();
    if (!keys.has(event.code)) {
      if (event.code === 'Space' || event.code === 'Enter') confirmed = true;
      if (event.code === 'Space') charging = true;
      if (event.code === 'KeyP' || event.code === 'Escape') paused = true;
      if (event.code === 'KeyR') restarted = true;
      if (event.code === 'Digit1') shotKind = 'DRAW';
      if (event.code === 'Digit2') shotKind = 'TAKEOUT';
    }
    keys.add(event.code);
  });
  window.addEventListener('keyup', (event) => {
    keys.delete(event.code);
    if (event.code === 'Space') { charging = false; released = true; }
  });
  window.addEventListener('blur', () => { keys.clear(); pointerDown = false; charging = false; });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    get aimX() { return aimX; }, get aimY() { return aimY; },
    get charging() { return charging; }, get pointerDown() { return pointerDown; },
    axis() { return (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('KeyA') ? 1 : 0); },
    curlAxis() { return (keys.has('KeyE') || keys.has('ArrowUp') ? 1 : 0) - (keys.has('KeyQ') || keys.has('ArrowDown') ? 1 : 0); },
    sweeping() { return keys.has('KeyF') || keys.has('ShiftLeft') || keys.has('ShiftRight'); },
    consumeRelease() { const value = released; released = false; return value; },
    consumeConfirm() { const value = confirmed; confirmed = false; return value; },
    consumePause() { const value = paused; paused = false; return value; },
    consumeRestart() { const value = restarted; restarted = false; return value; },
    consumeShotKind() { const value = shotKind; shotKind = null; return value; },
    resetCharge() { charging = false; released = false; },
    resetAim() { aimX = HOUSE.x; aimY = HOUSE.y; },
  };
}
