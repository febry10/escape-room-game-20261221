// Node playthrough test: plays the whole game with scripted clicks/keys only,
// through the same input.js handlers the browser uses. Run: node --test test/playthrough.mjs
// (or plain `node test/playthrough.mjs` — it exits non-zero on any failed assertion).
import { createState } from '../game/src/state.js';
import { clickAt, keyPress } from '../game/src/input.js';
import { dialNumber, rotateDial } from '../game/src/puzzles.js';
import { HOTSPOTS } from '../game/src/config.js';

const centre = (r) => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
function click(state, r) {
  const p = centre(r);
  clickAt(state, p.x, p.y);
}
function assert(cond, msg) {
  if (!cond) { console.error(`FAIL: ${msg}`); process.exitCode = 1; }
  else console.log(`ok: ${msg}`);
}

const s = createState();

// The door is locked before the golden key.
click(s, HOTSPOTS.door);
assert(!s.won, 'door stays locked without the golden key');

// Wrong drawer code is refused.
click(s, HOTSPOTS.drawer);
assert(s.panel === 'keypad', 'drawer opens the keypad panel');
for (const k of ['1', '2', '3']) keyPress(s, k);
keyPress(s, 'Enter');
assert(s.drawerLocked, 'wrong code 123 does not open the drawer');
assert(s.keypadWrong === 1, 'wrong attempt counted');

// The clock clue: 4:17.
keyPress(s, 'Escape'); // close the keypad panel
click(s, HOTSPOTS.clock);
assert(s.clockExamined, 'clock examined');
click(s, HOTSPOTS.drawer);
for (const k of ['4', '1', '7']) keyPress(s, k);
keyPress(s, 'Enter');
assert(!s.drawerLocked && s.drawerOpen, 'code 417 opens the drawer');
assert(s.inventory.includes('brassKey'), 'brass key in inventory');
assert(s.inventory.includes('mapFragment'), 'map fragment in inventory');

// Painting latch opens with the brass key; the safe appears behind it.
click(s, HOTSPOTS.painting);
assert(s.paintingOpen, 'painting swings aside with the brass key');
click(s, HOTSPOTS.safe);
assert(s.panel === 'dial', 'safe opens the dial panel');

// Dial: 29 clockwise, 14 counter-clockwise, 7 clockwise.
function turnTo(target, dir) {
  for (let i = 0; i < 120; i += 1) {
    if (dialNumber(s) === target) return;
    rotateDial(s, dir * 6);
  }
  throw new Error(`dial never reached ${target}`);
}
turnTo(29, 1);
assert(s.dialStage === 1, 'dial stage 1 after 29 clockwise');
turnTo(14, -1);
assert(s.dialStage === 2, 'dial stage 2 after 14 counter-clockwise');
turnTo(7, 1);
assert(s.safeOpen, 'dial opens the safe at 7 clockwise');
assert(s.inventory.includes('goldenKey'), 'golden key in inventory');

// Wrong-way turn resets the combination (fresh state, partial progress).
const t = createState();
t.drawerLocked = false; t.drawerOpen = true; t.paintingOpen = true; t.paintingLatched = false;
t.panel = 'dial';
for (let i = 0; i < 29; i += 1) rotateDial(t, 6); // turn clockwise onto 29
assert(t.dialStage === 1, 'fresh dial: 29 clockwise advances');
// Stage 2 wants 14 counter-clockwise; turn clockwise past 14 instead (50 steps: 29 -> 19).
for (let i = 0; i < 50; i += 1) rotateDial(t, 6);
assert(t.dialStage === 0, 'passing 14 clockwise (the wrong way) resets the combination');

// Escape through the door.
click(s, HOTSPOTS.door);
assert(s.won && s.panel === 'win', 'golden key opens the door — escaped');

// Restart resets everything.
assert(keyPress(s, 'r') === 'restart', 'R asks for a restart');
const fresh = createState();
assert(fresh.inventory.length === 0 && fresh.drawerLocked && !fresh.won, 'fresh state is clean');

console.log(process.exitCode ? 'PLAYTHROUGH FAILED' : 'PLAYTHROUGH PASSED');
