import { HOUSE, SHEET, STEP, TEAMS } from './config.js';
import { seedFrom } from './random.js';
import { createInput } from './input.js';
import { createMatch, playerLaunch, startMatch, updateMatch } from './match.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';
import { createSound } from './sound.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = seedFrom(params.get('seed'));
const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas);

function clamp(value, low, high) { return Math.max(low, Math.min(high, value)); }

if (shot) {
  const state = stageShot(shot, seed);
  let painted = 0;
  function paint() {
    renderer.draw(state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  window.__shotState = state;
  requestAnimationFrame(paint);
} else {
  const state = createMatch(seed);
  const input = createInput(canvas);
  const sound = createSound();
  let paused = false;
  let swallowRelease = false;
  let accumulator = 0;
  let last = performance.now();

  function announce(message) { status.textContent = message; }
  function start() {
    startMatch(state);
    paused = false;
    swallowRelease = input.charging || input.pointerDown;
    input.resetCharge();
    input.resetAim();
    sound.unlock();
    announce('Sixteen Stones. End 1. ' + TEAMS[0].name + ' to throw.');
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const elapsed = Math.min(0.25, (now - last) / 1000);
    last = now;
    if (input.consumeRestart()) start();
    if (input.consumePause() && state.phase !== 'title' && state.phase !== 'matchOver') paused = !paused;
    const kind = input.consumeShotKind();
    if (kind) state.shotKind = kind;
    if (input.consumeConfirm()) {
      sound.unlock();
      if (state.phase === 'title' || state.phase === 'matchOver') start();
      else if (paused) paused = false;
    }
    const released = input.consumeRelease();
    if (swallowRelease) {
      if (released) swallowRelease = false;
    } else if (released && !paused && state.phase === 'aim') {
      if (playerLaunch(state, Math.max(0.16, state.charge), state.aimX, state.curl, state.aimY, state.shotKind)) sound.play('throw');
    }
    if (!paused) {
      if (state.phase === 'aim') {
        if (input.axis() !== 0) state.aimX += input.axis() * elapsed * 280;
        else state.aimX = input.aimX;
        state.aimX = clamp(state.aimX, SHEET.left + 28, SHEET.right - 28);
        state.aimY = clamp(input.aimY, HOUSE.y - 132, HOUSE.y + 132);
        state.curl = clamp(state.curl + input.curlAxis() * elapsed * 1.7, -1, 1);
        state.charging = input.charging;
      }
      state.sweeping = input.sweeping();
      accumulator += elapsed;
      while (accumulator >= STEP) {
        updateMatch(state, STEP, state.sweeping && state.turn === 0 ? 0 : -1);
        accumulator -= STEP;
      }
    } else accumulator = 0;
    if (state.soundEvent) {
      sound.play(state.soundEvent);
      state.soundEvent = '';
    }
    renderer.draw(state, paused);
    announce(state.message + ' Score ' + state.scores[0] + ' to ' + state.scores[1] + '.');
    window.__gameReady = true;
  }
  requestAnimationFrame(frame);
  window.__curling = {
    state,
    start,
    launch(power = 0.65, aimX = state.aimX, curl = state.curl, aimY = state.aimY, kind = state.shotKind) {
      return playerLaunch(state, power, aimX, curl, aimY, kind);
    },
    step(seconds = 1) {
      for (let i = 0; i < Math.ceil(seconds / STEP); i += 1) updateMatch(state, STEP, -1);
      renderer.draw(state, paused);
      return state.phase;
    },
  };
  announce('Sixteen Stones. Press Space or click to start. ' + TEAMS[0].name + ' versus ' + TEAMS[1].name + '.');
}
