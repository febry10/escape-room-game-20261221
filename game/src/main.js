// main.js — boots the game: canvas setup, the render loop, mouse/keyboard wiring,
// and the ?shot= stager that puts the game into a screenshot scene.
import { VIEW } from './config.js';
import { createState } from './state.js';
import { render } from './render.js';
import { clickAt, dialPointerAngle, dragDial, hoverAt, keyPress } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let state = shot ? stageShot(shot) : createState();
let hover = null;
let draggingDial = false;
let lastDialAngle = 0;

function toCanvas(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (VIEW.width / rect.width),
    y: (event.clientY - rect.top) * (VIEW.height / rect.height),
  };
}

function restart() {
  state = createState();
  draggingDial = false;
}

canvas.addEventListener('mousemove', (event) => {
  const p = toCanvas(event);
  if (draggingDial && state.panel === 'dial') {
    const angle = dialPointerAngle(p.x, p.y);
    dragDial(state, lastDialAngle, angle);
    lastDialAngle = angle;
    hover = 'dial';
    return;
  }
  const next = hoverAt(state, p.x, p.y);
  hover = next;
  canvas.style.cursor = next ? 'pointer' : 'default';
});

canvas.addEventListener('mousedown', (event) => {
  const p = toCanvas(event);
  if (state.panel === 'dial' && hoverAt(state, p.x, p.y) === 'dial') {
    draggingDial = true;
    lastDialAngle = dialPointerAngle(p.x, p.y);
  }
});

window.addEventListener('mouseup', (event) => {
  if (draggingDial) {
    draggingDial = false;
    return;
  }
  const p = toCanvas(event);
  if (clickAt(state, p.x, p.y) === 'restart') restart();
});

window.addEventListener('keydown', (event) => {
  if (['ArrowLeft', 'ArrowRight', ' '].includes(event.key)) event.preventDefault();
  if (keyPress(state, event.key) === 'restart') restart();
});

function frame() {
  render(ctx, state, hover);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
