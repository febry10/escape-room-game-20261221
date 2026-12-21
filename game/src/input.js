// input.js — mouse and keyboard play. Hit-testing mirrors what render.js draws,
// so a click lands exactly where the eye sees the object. The dial is dragged:
// the pointer's angle around the dial centre turns it, like a real safe.
import { DIAL, HOTSPOTS, INVENTORY, KEYPAD, TOPBAR } from './config.js';
import { hintIndex, hintReady, setToast } from './state.js';
import {
  examineBookshelf, examineClock, examineRug, inspectItem, openDrawerPanel,
  openSafePanel, pressKeypad, resetDial, rotateDial, toggleLamp, tryDoor, tryPainting,
} from './puzzles.js';
import { HINTS } from './config.js';
import { sfx } from './audio.js';

function inside(x, y, r) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

function keypadKeyAt(x, y) {
  const g = KEYPAD.keys;
  const bw = (g.w - g.gap * (g.cols - 1)) / g.cols;
  const bh = (g.h - g.gap * (g.rows - 1)) / g.rows;
  const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'];
  for (let i = 0; i < labels.length; i += 1) {
    const col = i % g.cols, row = Math.floor(i / g.cols);
    const kx = g.x + col * (bw + g.gap), ky = g.y + row * (bh + g.gap);
    if (x >= kx && x < kx + bw && y >= ky && y < ky + bh) return labels[i];
  }
  return null;
}

function inventoryItemAt(state, x, y) {
  const bar = INVENTORY;
  for (let i = 0; i < state.inventory.length; i += 1) {
    const sx = 150 + i * (bar.slot + bar.gap);
    if (x >= sx && x < sx + bar.slot && y >= bar.y + 4 && y < bar.y + 4 + bar.slot) return state.inventory[i];
  }
  return null;
}

/** The hover id under the mouse, for the glow highlight. Null when over nothing. */
export function hoverAt(state, x, y) {
  if (state.panel === 'win') {
    if (inside(x, y, { x: 540, y: 480, w: 200, h: 48 })) return 'again';
    return null;
  }
  if (state.panel === 'keypad') {
    if (inside(x, y, KEYPAD.close)) return 'keypadClose';
    const key = keypadKeyAt(x, y);
    return key ? `key:${key}` : 'keypad';
  }
  if (state.panel === 'dial') {
    if (inside(x, y, DIAL.close)) return 'dialClose';
    if (inside(x, y, DIAL.reset)) return 'dialReset';
    const dx = x - DIAL.centre.x, dy = y - DIAL.centre.y;
    if (Math.hypot(dx, dy) <= DIAL.centre.r + 16) return 'dial';
    return 'dialPanel';
  }
  if (state.panel === 'map') return 'map';
  if (inside(x, y, TOPBAR.hint)) return 'hint';
  const item = inventoryItemAt(state, x, y);
  if (item) return `item:${item}`;
  if (state.paintingOpen && !state.safeOpen && inside(x, y, HOTSPOTS.safe)) return 'safe';
  const order = ['bookshelf', 'painting', 'clock', 'lamp', 'drawer', 'desk', 'rug', 'door'];
  for (const id of order) {
    if (inside(x, y, HOTSPOTS[id])) return id;
  }
  return null;
}

function showHint(state) {
  if (state.won) return;
  if (!hintReady(state)) {
    const wait = Math.ceil((40000 - (Date.now() - state.lastProgressAt)) / 1000);
    setToast(state, `The hint is still thinking… try the room a little longer (${wait}s).`);
    sfx.click();
    return;
  }
  state.hintShown += 1;
  sfx.click();
  setToast(state, `Hint: ${HINTS[hintIndex(state)]}`, 7000);
}

/** Handle a click at canvas coordinates (x, y). Returns nothing; state changes in place. */
export function clickAt(state, x, y) {
  state.clicks += 1;
  const hover = hoverAt(state, x, y);

  if (state.panel === 'win') {
    if (hover === 'again') return 'restart';
    return null;
  }
  if (state.panel === 'map') {
    state.panel = null;
    sfx.click();
    return null;
  }
  if (state.panel === 'keypad') {
    if (hover === 'keypadClose') { state.panel = null; sfx.click(); return null; }
    const key = keypadKeyAt(x, y);
    if (key) pressKeypad(state, key);
    return null;
  }
  if (state.panel === 'dial') {
    if (hover === 'dialClose') { state.panel = null; sfx.click(); return null; }
    if (hover === 'dialReset') { resetDial(state); return null; }
    return null;
  }

  if (hover === 'hint') { showHint(state); return null; }
  if (hover && hover.startsWith('item:')) { inspectItem(state, hover.slice(5)); return null; }
  switch (hover) {
    case 'clock': examineClock(state); break;
    case 'bookshelf': examineBookshelf(state); break;
    case 'rug': examineRug(state); break;
    case 'lamp': toggleLamp(state); break;
    case 'drawer': openDrawerPanel(state); break;
    case 'painting': tryPainting(state); break;
    case 'safe': openSafePanel(state); break;
    case 'door': tryDoor(state); break;
    default:
      sfx.click();
      setToast(state, 'Just the study — wood, dust and old charts. Keep looking.');
      break;
  }
  return null;
}

/** Handle a key press. Returns 'restart' when the player asks to start over. */
export function keyPress(state, key) {
  if (key === 'r' || key === 'R') return 'restart';
  if (key === 'Escape') {
    if (state.panel === 'keypad' || state.panel === 'dial' || state.panel === 'map') {
      state.panel = null;
      sfx.click();
    }
    return null;
  }
  if (key === 'h' || key === 'H') { showHint(state); return null; }
  if (state.panel === 'keypad') {
    if (/^[0-9]$/.test(key)) pressKeypad(state, key);
    else if (key === 'Backspace') pressKeypad(state, 'C');
    else if (key === 'Enter') pressKeypad(state, 'OK');
    return null;
  }
  if (state.panel === 'dial') {
    if (key === 'ArrowRight') rotateDial(state, 6);
    else if (key === 'ArrowLeft') rotateDial(state, -6);
    return null;
  }
  return null;
}

/** Dial dragging: given the previous and current pointer angles (degrees around the
 *  dial centre), rotate the dial by the swept angle. */
export function dragDial(state, prevAngleDeg, angleDeg) {
  let delta = angleDeg - prevAngleDeg;
  if (delta > 180) delta -= 360;
  if (delta < -180) delta += 360;
  rotateDial(state, delta);
}

/** Pointer angle around the dial centre, in degrees (0 = top, clockwise positive). */
export function dialPointerAngle(x, y) {
  const dx = x - DIAL.centre.x;
  const dy = y - DIAL.centre.y;
  return (Math.atan2(dx, -dy) * 180) / Math.PI;
}
