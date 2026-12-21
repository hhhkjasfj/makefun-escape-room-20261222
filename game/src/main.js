// main.js — boots The Astronomer's Observatory: the render loop, mouse
// and touch input, keyboard shortcuts, panel clicks, inventory
// selection, and the stall-hint clock. Rules live in puzzles.js.

import { newGame, say, ITEMS } from "./state.js";
import { actions } from "./puzzles.js";
import { useHint, checkStall } from "./hints.js";
import { hotspotAt, inventorySlotAt, buttonAt, W, H } from "./hotspots.js";
import { drawRoom } from "./draw-room.js";
import { drawPanel, PANEL, CLOSE_BTN, KEYPAD_KEYS, DIAL_WHEELS, DIAL_TRY } from "./draw-panels.js";
import { playCue, setMuted, isMuted } from "./audio.js";

const canvas = document.getElementById("room");
const ctx = canvas.getContext("2d");

let state = newGame();
const view = { mouse: { x: -99, y: -99 }, hover: null, hoverSlot: -1, soundOn: true };

function nowMs() {
  return performance.now();
}

function reset() {
  state = newGame();
  view.hover = null;
}

function begin(now) {
  state.started = true;
  state.startedAt = now;
  state.lastProgressAt = now;
  say(state, "Locked in. Search the room — the desk drawer looks promising.", "clue");
  playCue("chime");
}

function runAction(action, now, arg) {
  const wasEscaped = state.escaped;
  const progressBefore = state.lastProgressAt;
  const cue = actions[action](state, now, arg);
  if (cue) playCue(cue);
  // A tool that just did its job goes back in the bag, so a stale
  // selection never refuses the next lock on the player's behalf.
  if (state.lastProgressAt !== progressBefore) state.selected = null;
  if (state.escaped && !wasEscaped) {
    state.finishedInSec = Math.max(1, Math.floor((now - state.startedAt) / 1000));
  }
}

function inBox(x, y, b) {
  return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
}

function closePanel(now) {
  state.panel = null;
  // Reading a clue is not stalling: the stall clock starts again here.
  state.lastProgressAt = now;
  playCue("click");
}

function panelClick(x, y, now) {
  if (inBox(x, y, CLOSE_BTN) || !inBox(x, y, PANEL)) {
    closePanel(now);
    return;
  }
  if (state.panel === "keypad") {
    for (const key of KEYPAD_KEYS) {
      if (!inBox(x, y, key)) continue;
      if (key.label === "⏎") runAction("keypadEnter", now);
      else if (key.label === "C") runAction("keypadClear", now);
      else runAction("keypadDigit", now, key.label);
      return;
    }
  } else if (state.panel === "dial") {
    for (let i = 0; i < DIAL_WHEELS.length; i++) {
      const wheel = DIAL_WHEELS[i];
      const dx = x - wheel.cx, dy = y - wheel.cy;
      if (dx * dx + dy * dy <= (wheel.r + 14) * (wheel.r + 14)) {
        runAction("dialTurn", now, i);
        return;
      }
    }
    if (inBox(x, y, DIAL_TRY)) runAction("dialTry", now);
  }
}

// Restarting wipes a run, so it takes two presses inside three
// seconds — one stray R or click never does it.
function armOrRestart(now) {
  if (now < state.restartArmedUntil) {
    reset();
    begin(now);
  } else {
    state.restartArmedUntil = now + 3000;
    say(state, "Restart the night? Press Restart or R again to confirm.", "bad");
    playCue("click");
  }
}

function clickAt(x, y) {
  const now = nowMs();
  if (!state.started) {
    begin(now);
    return;
  }
  const button = buttonAt(x, y);
  if (button === "hint" && !state.escaped) {
    playCue(useHint(state));
    return;
  }
  if (button === "sound") {
    view.soundOn = !view.soundOn;
    setMuted(!view.soundOn);
    if (view.soundOn) playCue("click");
    return;
  }
  if (button === "restart") {
    armOrRestart(now);
    return;
  }
  if (state.escaped) {
    // Only the Play again button restarts; a celebratory click
    // elsewhere must not wipe the time and hints summary.
    if (inBox(x, y, { x: 460, y: 428, w: 240, h: 52 })) {
      reset();
      begin(now);
    }
    return;
  }
  if (state.panel) {
    state.clicks += 1;
    panelClick(x, y, now);
    return;
  }
  const slot = inventorySlotAt(x, y);
  if (slot >= 0) {
    const item = state.inventory[slot];
    if (item) {
      if (state.selected === item) {
        state.selected = null;
        say(state, `${ITEMS[item].name} put away. ${ITEMS[item].blurb}`, "info");
      } else {
        state.selected = item;
        say(state, `${ITEMS[item].name} selected. ${ITEMS[item].blurb}`, "clue");
      }
      playCue("click");
    }
    return;
  }
  const spot = hotspotAt(state, x, y);
  if (spot) {
    state.clicks += 1;
    runAction(spot.action, now);
  }
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  const clientX = event.touches ? event.touches[0].clientX : event.clientX;
  const clientY = event.touches ? event.touches[0].clientY : event.clientY;
  return {
    x: ((clientX - rect.left) / rect.width) * W,
    y: ((clientY - rect.top) / rect.height) * H,
  };
}

canvas.addEventListener("pointermove", (event) => {
  const p = canvasPoint(event);
  view.mouse = p;
  view.hover = state.started && !state.panel && !state.escaped
    ? hotspotAt(state, p.x, p.y) : null;
  view.hoverSlot = inventorySlotAt(p.x, p.y);
  canvas.style.cursor = view.hover || buttonAt(p.x, p.y) ? "pointer" : "default";
});

canvas.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  const p = canvasPoint(event);
  view.mouse = p;
  clickAt(p.x, p.y);
  view.hover = state.started && !state.panel && !state.escaped
    ? hotspotAt(state, p.x, p.y) : null;
});

window.addEventListener("keydown", (event) => {
  const now = nowMs();
  const key = event.key.toLowerCase();
  if (!state.started) {
    begin(now);
    return;
  }
  if (key === "escape" && state.panel) {
    closePanel(now);
  } else if (key === "h" && !state.escaped) {
    playCue(useHint(state));
  } else if (key === "r" && state.panel !== "keypad") {
    armOrRestart(now);
  } else if (state.panel === "dial" && key === "arrowleft") {
    state.dialFocus = (state.dialFocus + 2) % 3;
    playCue("click");
  } else if (state.panel === "dial" && key === "arrowright") {
    state.dialFocus = (state.dialFocus + 1) % 3;
    playCue("click");
  } else if (state.panel === "dial" && (key === "arrowup" || key === " ")) {
    runAction("dialTurn", now, state.dialFocus);
  } else if (state.panel === "dial" && key === "enter") {
    runAction("dialTry", now);
  } else if (state.panel === "keypad" && /^[0-9]$/.test(key)) {
    runAction("keypadDigit", now, key);
  } else if (state.panel === "keypad" && key === "enter") {
    runAction("keypadEnter", now);
  } else if (state.panel === "keypad" && key === "backspace") {
    state.keypadEntry = state.keypadEntry.slice(0, -1);
    playCue("click");
  }
});

function frame() {
  const now = nowMs();
  if (checkStall(state, now)) playCue("chime");
  drawRoom(ctx, state, now, view);
  drawPanel(ctx, state, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// A small handle for automated play-testing: read the state, click in
// canvas coordinates. Harmless in normal play.
window.__observatory = {
  get state() { return state; },
  clickAt,
  reset,
  isMuted,
};
