// hotspots.js — where everything in the room is, in canvas coordinates.
// draw-room.js paints from these boxes and main.js hit-tests the same
// boxes, so what glows under the cursor is exactly what a click touches.

export const W = 1280;
export const H = 720;
export const TOP_BAR = 54;        // title, timer, hint / sound / restart
export const ROOM_BOTTOM = 618;   // floor line; inventory strip below
export const INV_TOP = 618;

export const BOX = {
  bookshelf: { x: 36,   y: 120, w: 190, h: 330 },
  book:      { x: 128,  y: 196, w: 34,  h: 74 },   // the green verse book
  cabinet:   { x: 52,   y: 452, w: 168, h: 150 },  // symbol-dial cabinet
  oilItem:   { x: 76,   y: 512, w: 44,  h: 66 },
  crankItem: { x: 140,  y: 512, w: 58,  h: 66 },
  clock:     { x: 296,  y: 96,  w: 104, h: 150 },
  painting:  { x: 452,  y: 104, w: 196, h: 140 },
  crystalItem: { x: 522, y: 142, w: 56, h: 76 },
  window:    { x: 700,  y: 84,  w: 238, h: 252 },
  telescope: { x: 668,  y: 300, w: 300, h: 302 },
  desk:      { x: 262,  y: 392, w: 330, h: 210 },
  drawer:    { x: 300,  y: 452, w: 150, h: 62 },
  screwdriverItem: { x: 306, y: 458, w: 92, h: 44 },
  noteItem:  { x: 398,  y: 452, w: 48,  h: 56 },
  lamp:      { x: 520,  y: 330, w: 56,  h: 76 },
  globe:     { x: 452,  y: 452, w: 92,  h: 120 },
  safe:      { x: 600,  y: 472, w: 128, h: 130 },
  ironKeyItem: { x: 636, y: 500, w: 58, h: 76 },
  rug:       { x: 330,  y: 556, w: 360, h: 56 },
  vent:      { x: 972,  y: 486, w: 104, h: 92 },
  batteryItem: { x: 994, y: 504, w: 60, h: 58 },
  door:      { x: 1104, y: 128, w: 146, h: 474 },
};

// Clickable regions for the current state, front-most first. Items that
// only exist once a container opens appear then, and vanish once taken.
export function activeHotspots(state) {
  const f = state.flags;
  const spots = [];
  const add = (id, label, action) => spots.push({ id, label, action, box: BOX[id] || BOX[action] });

  if (f.cabinetOpen && !state.inventory.includes("oilCan") && !state.usedUp.includes("oilCan")) {
    add("oilItem", "Oil can — take it", "takeOil");
  }
  if (f.cabinetOpen && !state.inventory.includes("crank") && !state.usedUp.includes("crank")) {
    add("crankItem", "Crank handle — take it", "takeCrank");
  }
  if (f.drawerOpen && !state.inventory.includes("screwdriver") && !f.ventOpen) {
    add("screwdriverItem", "Screwdriver — take it", "takeScrewdriver");
  }
  if (f.drawerOpen) add("noteItem", "A note — read it", "readNote");
  if (f.ventOpen && !state.inventory.includes("battery") && !f.batteryFitted) {
    add("batteryItem", "Battery — take it", "takeBattery");
  }
  if (f.safeOpen && !state.inventory.includes("ironKey") && !f.ironTurned) {
    add("ironKeyItem", "Iron key — take it", "takeIronKey");
  }
  if (f.paintingMoved && !state.inventory.includes("crystalKey") && !f.crystalTurned) {
    add("crystalItem", "Crystal key — take it", "takeCrystalKey");
  }

  add("book", "Verses for Night Watchers — read", "book");
  add("cabinet", f.cabinetOpen ? "Symbol cabinet (open)" : "Symbol-dial cabinet", "cabinet");
  add("clock", "Wall clock", "clock");
  add("painting", f.paintingMoved ? "Painting, swung aside" : "Painting of the hill", "painting");
  add("drawer", f.drawerOpen ? "Desk drawer (open)" : "Desk drawer", "drawer");
  add("safe", f.safeOpen ? "Keypad safe (open)" : "Keypad safe", "safe");
  add("telescope", "Brass telescope", "telescope");
  add("vent", f.ventOpen ? "Vent (cover off)" : "Vent cover, four screws", "vent");
  add("door", "Observatory door — two keyholes", "door");
  add("lamp", "Oil lamp", "lamp");
  add("globe", "Celestial globe", "globe");
  add("bookshelf", "Bookshelf", "shelf");
  add("desk", "The astronomer's desk", "deskTop");
  add("window", "Window — the moon", "window");
  add("rug", "Worn rug", "rug");
  return spots;
}

export function hotspotAt(state, x, y) {
  for (const spot of activeHotspots(state)) {
    const b = spot.box;
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return spot;
  }
  return null;
}

// Inventory strip geometry, shared by drawing and clicking.
export const INV = { x: 196, y: INV_TOP + 14, slot: 72, gap: 12, count: 6 };

export function inventorySlotAt(x, y) {
  for (let i = 0; i < INV.count; i++) {
    const sx = INV.x + i * (INV.slot + INV.gap);
    if (x >= sx && x <= sx + INV.slot && y >= INV.y && y <= INV.y + INV.slot) return i;
  }
  return -1;
}

export const BUTTONS = {
  hint:    { x: 1010, y: 10, w: 82,  h: 34, label: "Hint (H)" },
  sound:   { x: 1102, y: 10, w: 82,  h: 34, label: "Sound" },
  restart: { x: 1194, y: 10, w: 76,  h: 34, label: "Restart" },
};

export function buttonAt(x, y) {
  for (const [id, b] of Object.entries(BUTTONS)) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return id;
  }
  return null;
}
