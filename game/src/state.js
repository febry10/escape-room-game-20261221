// Game state: one plain object, created fresh by createState() and reset by restart().
// Nothing here touches the DOM or the canvas; render.js draws whatever this holds.
import { VIEW } from './config.js';

export function createState() {
  return {
    // Screens: 'room' is the only room; panels overlay it.
    panel: null, // null | 'keypad' | 'dial' | 'map' | 'win'
    startedAt: Date.now(),
    elapsedMs: 0,
    won: false,
    winMs: 0,
    clicks: 0,

    // Room objects.
    lampOn: true,
    clockExamined: false,
    bookshelfExamined: false,
    rugChecked: false,

    // Lock 1 — the desk drawer and its 3-digit keypad.
    drawerLocked: true,
    drawerOpen: false,
    keypadEntry: '',
    keypadError: '',
    keypadWrong: 0,

    // Lock 2 — the painting latch (brass key) hiding the wall safe.
    paintingLatched: true,
    paintingOpen: false,

    // Lock 3 — the wall safe and its rotary dial.
    safeLocked: true,
    safeOpen: false,
    dialAngle: 0, // degrees, 0 = pointing at 0 on the dial
    dialStage: 0, // how many of SAFE_NUMBERS have been entered
    dialMessage: '',

    // What the player carries.
    inventory: [], // item ids, in the order found
    selectedItem: null,

    // Hints: offered only once the room has stalled.
    lastProgressAt: Date.now(),
    hintShown: 0,

    // Transient feedback.
    toast: 'Click around the room. Something here opens the way out.',
    toastUntil: 0,
    shakeUntil: 0,
  };
}

/** The next unsolved step, as an index into HINTS. */
export function hintIndex(state) {
  if (!state.clockExamined && !state.bookshelfExamined) return 0;
  if (state.drawerLocked) return 1;
  if (state.paintingLatched) return 2;
  if (state.safeLocked) return 3;
  return 4;
}

/** True once the player has stalled long enough for a hint to be fair. */
export function hintReady(state) {
  return Date.now() - state.lastProgressAt >= 40000 && !state.won;
}

export function addItem(state, id) {
  if (!state.inventory.includes(id)) {
    state.inventory.push(id);
    state.lastProgressAt = Date.now();
  }
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function markProgress(state) {
  state.lastProgressAt = Date.now();
}

export function setToast(state, text, ms = 4200) {
  state.toast = text;
  state.toastUntil = Date.now() + ms;
}

export function roomTime(state) {
  const ms = state.won ? state.winMs : Date.now() - state.startedAt;
  const total = Math.floor(ms / 1000);
  const m = String(Math.floor(total / 60)).padStart(2, '0');
  const s = String(total % 60).padStart(2, '0');
  return `${m}:${s}`;
}
