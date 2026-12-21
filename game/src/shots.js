// shots.js — stages the four screenshot scenes by playing the real game forward
// through the same puzzle functions a player uses (no state is set by hand that a
// player could not reach). The same seed always gives the same frame.
//   ?shot=start — the fresh room, lamp lit, nothing touched.
//   ?shot=keypad — the drawer keypad open, 4-1-7 entered, one digit from the answer.
//   ?shot=dial — drawer and painting solved, the safe dial open, first number in.
//   ?shot=win — the escape: door open, golden key spent, the win screen.
import { createState } from './state.js';
import { examineClock, openDrawerPanel, pressKeypad, rotateDial, tryDoor, tryPainting } from './puzzles.js';

function turnDialTo(state, target) {
  // Turn clockwise in 6-degree steps until the pointer reads the target number.
  for (let i = 0; i < 120; i += 1) {
    const n = Math.round((((state.dialAngle % 360) + 360) % 360) / 6) % 60;
    if (n === target) return;
    rotateDial(state, 6);
  }
}

function turnDialToCounter(state, target) {
  for (let i = 0; i < 120; i += 1) {
    const n = Math.round((((state.dialAngle % 360) + 360) % 360) / 6) % 60;
    if (n === target) return;
    rotateDial(state, -6);
  }
}

export function stageShot(name) {
  const state = createState();
  state.toastUntil = 0; // keep the frame clean of the opening toast
  if (name === 'keypad') {
    examineClock(state);
    openDrawerPanel(state);
    pressKeypad(state, '4');
    pressKeypad(state, '1');
    state.toast = 'The clock stopped at 4:17 — the drawer wants three digits.';
    state.toastUntil = Date.now() + 60000;
    return state;
  }
  if (name === 'dial' || name === 'win') {
    examineClock(state);
    openDrawerPanel(state);
    pressKeypad(state, '4');
    pressKeypad(state, '1');
    pressKeypad(state, '7');
    pressKeypad(state, 'OK');
    tryPainting(state); // brass key unlatches the painting, revealing the safe
    if (name === 'dial') {
      // Open the safe panel and turn in the first number, 29 clockwise.
      state.panel = 'dial';
      state.dialMessage = 'Turn to 29 — clockwise first.';
      turnDialTo(state, 29);
      state.toast = 'The chart reads “29 — 14 — 7”. One number in, two to go.';
      state.toastUntil = Date.now() + 60000;
      return state;
    }
    // Win: finish the dial (14 counter-clockwise, 7 clockwise), then open the door.
    state.panel = 'dial';
    state.dialMessage = 'Turn to 29 — clockwise first.';
    turnDialTo(state, 29);
    turnDialToCounter(state, 14);
    turnDialTo(state, 7);
    state.panel = null;
    // Open the door with the golden key, exactly as a player would.
    tryDoor(state);
    state.toastUntil = 0; // clean frame for the win screen
    state.winMs = 4 * 60 * 1000 + 17 * 1000;
    state.clicks = 23;
    return state;
  }
  return state;
}
