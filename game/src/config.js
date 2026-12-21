// The Cartographer's Study — configuration: room geometry, puzzle data and text.
// One room, one frame, 1280 x 720. All coordinates are in canvas pixels.
export const VIEW = { width: 1280, height: 720 };
export const FLOOR_Y = 520;

// The three locks, in the order they must be solved.
export const DRAWER_CODE = '417'; // the clock stopped at 4:17
export const SAFE_NUMBERS = [29, 14, 7]; // from the torn map fragment
export const SAFE_DIRECTIONS = [1, -1, 1]; // 1 = clockwise, -1 = counter-clockwise
export const HINT_DELAY_MS = 40000; // a hint is offered only once the room has stalled

// Hotspot rectangles in the room view (x, y, width, height).
export const HOTSPOTS = {
  bookshelf: { x: 55, y: 110, w: 200, h: 410 },
  painting: { x: 330, y: 100, w: 200, h: 170 },
  safe: { x: 352, y: 122, w: 156, h: 128 },
  clock: { x: 590, y: 92, w: 112, h: 112 },
  lamp: { x: 455, y: 330, w: 70, h: 90 },
  drawer: { x: 555, y: 428, w: 170, h: 74 },
  desk: { x: 430, y: 400, w: 420, h: 120 },
  rug: { x: 390, y: 555, w: 520, h: 92 },
  door: { x: 1000, y: 130, w: 190, h: 390 },
};

// Keypad panel geometry (drawn as an overlay on the canvas).
export const KEYPAD = {
  x: 470, y: 140, w: 340, h: 440,
  display: { x: 500, y: 170, w: 280, h: 56 },
  keys: { x: 500, y: 272, w: 280, h: 258, cols: 3, rows: 4, gap: 10 },
  close: { x: 770, y: 150, w: 30, h: 30 },
};

// Safe dial panel geometry.
export const DIAL = {
  x: 440, y: 120, w: 400, h: 480,
  centre: { x: 640, y: 330, r: 132 },
  reset: { x: 540, y: 556, w: 200, h: 36 },
  close: { x: 800, y: 130, w: 30, h: 30 },
};

// Inventory bar at the bottom of the screen.
export const INVENTORY = { x: 0, y: 668, w: 1280, h: 52, slot: 44, gap: 10, firstX: 16 };

// Top bar.
export const TOPBAR = { hint: { x: 1120, y: 10, w: 140, h: 32 } };

export const ITEMS = {
  brassKey: { id: 'brassKey', name: 'Brass key', blurb: 'Small brass key — fits the painting latch.' },
  mapFragment: { id: 'mapFragment', name: 'Map fragment', blurb: 'Torn chart: "29 — 14 — 7" in faded ink.' },
  goldenKey: { id: 'goldenKey', name: 'Golden key', blurb: 'Heavy golden key — the door, at last.' },
};

export const HINTS = [
  'Something in this room stopped at the moment she left. Look at the wall.',
  'The drawer wants three digits. The clock stopped at 4:17.',
  'The drawer held a brass key and a torn chart. The painting frame is latched.',
  'The safe behind the painting turns to 29, then 14, then 7. Mind the direction.',
  'The golden key opens the door. You are almost out.',
];
