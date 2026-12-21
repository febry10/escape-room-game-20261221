// Puzzle logic: the three locks and how they open, in the order they chain.
// 1. Desk drawer — 3-digit keypad, code is the stopped clock (4:17).
// 2. Painting latch — opened with the brass key found in the drawer.
// 3. Wall safe — rotary dial, turned to 29, then 14, then 7, each in its own direction.
// Solving a lock always goes through these functions, never by setting flags directly,
// so the screenshot stager and the mouse/keyboard handlers play the same real game.
import { DRAWER_CODE, SAFE_DIRECTIONS, SAFE_NUMBERS } from './config.js';
import { addItem, hasItem, markProgress, setToast } from './state.js';
import { sfx } from './audio.js';

export function examineClock(state) {
  state.clockExamined = true;
  markProgress(state);
  sfx.click();
  setToast(state, 'The clock stopped at 4:17. The hands never move — the moment she left.');
}

export function examineBookshelf(state) {
  state.bookshelfExamined = true;
  markProgress(state);
  sfx.click();
  setToast(state, 'Charts, tide tables, a logbook… a note in the margin: "She always set the drawer to the hour the clock stopped."');
}

export function examineRug(state) {
  state.rugChecked = true;
  sfx.thunk();
  setToast(state, 'Nothing under the rug but dust and a drawing pin.');
}

export function toggleLamp(state) {
  state.lampOn = !state.lampOn;
  sfx.click();
  setToast(state, state.lampOn ? 'The lamp glows warm again.' : 'The lamp goes dark. The room feels colder.');
}

/** Open the drawer keypad panel (or report that the drawer already stands open). */
export function openDrawerPanel(state) {
  if (state.drawerOpen) {
    setToast(state, 'The drawer stands open — empty now, its secret given up.');
    return;
  }
  state.panel = 'keypad';
  state.keypadEntry = '';
  state.keypadError = '';
  sfx.click();
}

/** Press one keypad key: a digit, 'C' to clear, or 'OK' to try the code. */
export function pressKeypad(state, key) {
  if (state.panel !== 'keypad') return;
  if (key === 'C') {
    state.keypadEntry = '';
    state.keypadError = '';
    sfx.key();
    return;
  }
  if (key === 'OK') {
    if (state.keypadEntry.length !== 3) {
      state.keypadError = 'Three digits, please.';
      sfx.error();
      return;
    }
    if (state.keypadEntry === DRAWER_CODE) {
      state.drawerLocked = false;
      state.drawerOpen = true;
      state.panel = null;
      addItem(state, 'brassKey');
      addItem(state, 'mapFragment');
      sfx.unlock();
      setToast(state, 'Click! Inside: a small brass key and a torn chart — "29 — 14 — 7".');
    } else {
      state.keypadWrong += 1;
      state.keypadError = state.keypadWrong >= 3
        ? 'Wrong. Think — what time did the clock stop at?'
        : 'Wrong code. The lock rattles.';
      state.keypadEntry = '';
      state.shakeUntil = Date.now() + 300;
      sfx.error();
    }
    return;
  }
  if (/^[0-9]$/.test(key) && state.keypadEntry.length < 3) {
    state.keypadEntry += key;
    state.keypadError = '';
    sfx.key();
  }
}

export function tryPainting(state) {
  if (!state.paintingOpen) {
    if (state.paintingLatched) {
      if (hasItem(state, 'brassKey')) {
        state.paintingLatched = false;
        state.paintingOpen = true;
        markProgress(state);
        sfx.unlock();
        setToast(state, 'The brass key turns. The painting swings aside — a wall safe hides behind it!');
      } else {
        sfx.thunk();
        setToast(state, 'The painting is latched shut. It needs a small key — where would she keep one?');
      }
      return;
    }
    // Unlatched but closed (only reachable if a later change re-closes it).
    state.paintingOpen = true;
    sfx.click();
  }
  openSafePanel(state);
}

/** Open the safe dial panel. */
export function openSafePanel(state) {
  if (state.safeOpen) {
    setToast(state, 'The safe stands open — empty now.');
    return;
  }
  state.panel = 'dial';
  state.dialMessage = `Turn to ${SAFE_NUMBERS[0]} — clockwise first.`;
  sfx.click();
}

/** The number the dial pointer currently rests on (0–59). */
export function dialNumber(state) {
  const a = ((state.dialAngle % 360) + 360) % 360;
  return Math.round(a / 6) % 60;
}

/**
 * Rotate the dial by `deltaDeg` (positive = clockwise). Each target number must be
 * reached while turning in its own direction; turning past it the wrong way resets
 * the combination, as on a real safe.
 */
export function rotateDial(state, deltaDeg) {
  if (state.panel !== 'dial' || state.safeOpen) return;
  const before = dialNumber(state);
  state.dialAngle += deltaDeg;
  const after = dialNumber(state);
  if (after === before) return;
  const stage = state.dialStage;
  if (stage >= SAFE_NUMBERS.length) return;
  const target = SAFE_NUMBERS[stage];
  const dir = SAFE_DIRECTIONS[stage];
  const moving = Math.sign(deltaDeg);
  if (moving === 0) return;
  // Did the pointer cross the target number while moving this way? (Wrap-aware.)
  const crossed = moving > 0
    ? (before < target && after >= target) || (before > after && (target <= after || target > before))
    : (before > target && after <= target) || (before < after && (target >= after || target < before));
  if (crossed) {
    if (moving === dir) {
      state.dialStage += 1;
      sfx.tick();
      if (state.dialStage >= SAFE_NUMBERS.length) {
        state.safeLocked = false;
        state.safeOpen = true;
        state.panel = null;
        addItem(state, 'goldenKey');
        sfx.unlock();
        setToast(state, 'Clunk — the safe swings open. Inside, a heavy golden key.');
      } else {
        const next = SAFE_NUMBERS[state.dialStage];
        const word = SAFE_DIRECTIONS[state.dialStage] > 0 ? 'clockwise' : 'counter-clockwise';
        state.dialMessage = `Good. Now turn to ${next} — ${word}.`;
      }
    } else {
      state.dialStage = 0;
      state.dialMessage = `Wrong way — the tumblers reset. Start again: ${SAFE_NUMBERS[0]}, clockwise.`;
      sfx.error();
    }
  } else if (Math.abs(deltaDeg) >= 6) {
    sfx.tick();
  }
}

export function resetDial(state) {
  state.dialStage = 0;
  state.dialAngle = 0;
  state.dialMessage = `Turn to ${SAFE_NUMBERS[0]} — clockwise first.`;
  sfx.click();
}

export function tryDoor(state) {
  if (state.won) return;
  if (hasItem(state, 'goldenKey')) {
    state.won = true;
    state.winMs = Date.now() - state.startedAt;
    state.panel = 'win';
    sfx.win();
  } else {
    sfx.thunk();
    setToast(state, 'Locked fast. It needs a heavy golden key — and the safe is still shut.');
  }
}

/** Look at an inventory item (the map fragment opens its chart). */
export function inspectItem(state, id) {
  state.selectedItem = id;
  sfx.click();
  if (id === 'mapFragment') {
    state.panel = 'map';
  } else if (id === 'brassKey') {
    setToast(state, 'Small brass key — it smells faintly of old varnish. Fits a small latch.');
  } else if (id === 'goldenKey') {
    setToast(state, 'Heavy golden key. The door, at last.');
  }
}
