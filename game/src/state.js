// state.js — the whole game state for The Astronomer's Observatory:
// inventory, puzzle flags, panel focus, timer and the message line.
// Puzzle rules live in puzzles.js; drawing lives in draw-room.js.

export const ITEMS = {
  screwdriver: { name: "Screwdriver", blurb: "Flat-head, brass handle. Still warm from the drawer." },
  battery:     { name: "Battery",     blurb: "A fat 9-volt cell. It hums faintly against your palm." },
  ironKey:     { name: "Iron Key",    blurb: "Heavy, black iron. One of the door's two keys." },
  oilCan:      { name: "Oil Can",     blurb: "Machine oil, for mounts that have slept too long." },
  crank:       { name: "Crank Handle", blurb: "A square-shaft crank. Something in here wants winding." },
  crystalKey:  { name: "Crystal Key", blurb: "Cut glass that throws tiny rainbows. The door's second key." },
};

export const SAFE_CODE = "1147";            // the hour the wall clock died
export const DIAL_SYMBOLS = ["moon", "star", "comet", "sun", "key", "wave"];
export const DIAL_ANSWER = ["moon", "star", "comet"]; // the night-watchers' verse

export function newGame() {
  return {
    started: false,          // intro dismissed, timer running
    escaped: false,
    startedAt: 0,
    finishedInSec: 0,
    clicks: 0,
    hintsUsed: 0,
    hintTiers: {},           // step -> how deep the hints for it have gone
    restartArmedUntil: 0,    // R / Restart needs a second press inside this window
    lastProgressAt: 0,       // for the stall hint
    stallHintShownFor: "",   // step key the stall hint already fired for

    inventory: [],           // item ids, in pickup order
    selected: null,          // selected inventory item id
    usedUp: [],              // items consumed by a lock (kept for the record)

    flags: {
      drawerOpen: false,
      noteRead: false,
      ventOpen: false,
      batteryFitted: false,
      safeOpen: false,
      bookRead: false,
      cabinetOpen: false,
      mountOiled: false,
      crankFitted: false,
      telescopeTurned: false, // moonbeam thrown across the room
      paintingMoved: false,
      ironTurned: false,
      crystalTurned: false,
    },

    panel: null,             // null | "keypad" | "dial" | "book" | "note" | "clock"
    keypadEntry: "",
    keypadShakeUntil: 0,
    dialWheels: [3, 5, 1],   // indexes into DIAL_SYMBOLS, deliberately wrong
    dialFocus: 0,            // wheel the arrow keys are on
    dialShakeUntil: 0,

    message: "Locked in. The observatory door has two keyholes and no mercy.",
    messageKind: "info",     // info | good | bad | clue
    toast: null,             // { text, until } floating pickup banner
    anim: {},                // name -> start timestamp for one-shot animations
  };
}

export function has(state, item) {
  return state.inventory.includes(item);
}

export function give(state, item, now) {
  if (!has(state, item)) state.inventory.push(item);
  state.toast = { text: `Picked up: ${ITEMS[item].name}`, until: now + 2400 };
}

export function consume(state, item) {
  state.inventory = state.inventory.filter((i) => i !== item);
  if (state.selected === item) state.selected = null;
  if (!state.usedUp.includes(item)) state.usedUp.push(item);
}

export function say(state, text, kind = "info") {
  state.message = text;
  state.messageKind = kind;
}

export function progress(state, now) {
  state.lastProgressAt = now;
  state.stallHintShownFor = "";
}

// The next unfinished step of the clue chain. The room has two
// branches (drawer->safe, book->cabinet) that join at the telescope;
// whichever branch the player has already started is finished first,
// so a hint never drags them back to a puzzle they have not touched
// while the one in front of them waits. Hints and the stall detector
// both read this, so they can never point backwards.
export function nextStep(state) {
  const f = state.flags;
  const safeBranch = () => {
    if (!f.drawerOpen) return "drawer";
    if (!has(state, "screwdriver") && !f.ventOpen) return "takeScrewdriver";
    if (!f.ventOpen) return "vent";
    if (!has(state, "battery") && !f.batteryFitted) return "takeBattery";
    if (!f.batteryFitted) return "fitBattery";
    if (!f.safeOpen) return "safeCode";
    if (!has(state, "ironKey") && !f.ironTurned) return "takeIronKey";
    return null;
  };
  const cabinetBranch = () => {
    if (!f.cabinetOpen) return f.bookRead ? "dial" : "book";
    if ((!has(state, "oilCan") && !f.mountOiled) ||
        (!has(state, "crank") && !f.crankFitted)) return "takeCabinet";
    return null;
  };
  const cabinetStarted = f.bookRead || f.cabinetOpen;
  const safeStarted = f.drawerOpen;
  const order = cabinetStarted && !safeStarted
    ? [cabinetBranch, safeBranch]
    : [safeBranch, cabinetBranch];
  for (const branch of order) {
    const step = branch();
    if (step) return step;
  }
  if (!f.mountOiled || !f.crankFitted) return "telescopePrep";
  if (!f.telescopeTurned) return "turnTelescope";
  if (!f.paintingMoved) return "painting";
  if (!has(state, "crystalKey") && !f.crystalTurned) return "takeCrystalKey";
  if (!f.ironTurned || !f.crystalTurned) return "door";
  return "escaped";
}

export function locksOpened(state) {
  const f = state.flags;
  return (f.safeOpen ? 1 : 0) + (f.cabinetOpen ? 1 : 0) +
    (f.ironTurned && f.crystalTurned ? 1 : 0);
}

export function elapsedSec(state, now) {
  if (!state.started) return 0;
  if (state.escaped) return state.finishedInSec;
  return Math.max(0, Math.floor((now - state.startedAt) / 1000));
}

export function formatClock(totalSec) {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
