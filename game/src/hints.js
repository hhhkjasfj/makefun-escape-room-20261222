// hints.js — tiered hints keyed to the next unfinished step of the
// clue chain: the first ask nudges, the second points, the third
// answers. The stall detector offers only the nudge, free, once per
// step, after the room has gone quiet — help arrives when stalled,
// never before, and never with the whole solution in its mouth.

import { nextStep, say } from "./state.js";

export const HINTS = {
  drawer: [
    "Start where the astronomer worked. Not everything here is locked.",
    "The desk drawer is not locked. Open it.",
    "Click the desk drawer: screwdriver and a note are inside.",
  ],
  takeScrewdriver: [
    "The open drawer still holds something useful.",
    "Take the screwdriver. Read the note while you are there.",
  ],
  vent: [
    "Four flat-head screws, somewhere low, are keeping a secret.",
    "The vent cover on the right wall. You are carrying exactly the tool.",
  ],
  takeBattery: [
    "Behind the vent cover, something was wired to nothing.",
    "Take the battery from the vent.",
  ],
  fitBattery: [
    "Something in the room is dark because it is hungry.",
    "The safe's keypad is dead; its battery bay underneath is empty. You have a battery.",
  ],
  safeCode: [
    "The note says the safe keeps an hour. Whose hour?",
    "Look at the wall clock. It died at a particular time, and the safe remembers it.",
    "The clock froze at 11:47. The code is 1147.",
  ],
  takeIronKey: [
    "The safe did not open for nothing.",
    "Take the iron key from the open safe.",
  ],
  book: [
    "The cabinet's wheels follow an order the room keeps in writing.",
    "One book on the shelf is greener and prouder than its neighbours.",
    "Read the green verse book: it sings the wheels' order.",
  ],
  dial: [
    "The verse names three things in the night sky, in order.",
    "First the Moon, then the wandering Star, last the Comet.",
    "Set the wheels to Moon, Star, Comet and pull the handle.",
  ],
  takeCabinet: [
    "The open cabinet still holds what the telescope wants.",
    "Take both the oil can and the crank handle.",
  ],
  telescopePrep: [
    "The great telescope cannot move, for two separate reasons.",
    "Its mount is rust-stiff and its crank is missing. Oil and crank, both from the cabinet.",
    "Click the telescope to oil the mount, click again to fit the crank.",
  ],
  turnTelescope: [
    "Oiled, cranked, and pointed at nothing yet.",
    "Click the telescope once more and wind it toward the moon.",
  ],
  painting: [
    "Follow the moonbeam. It is pointing at something.",
    "Where the beam strikes the painting, the frame's catch glows. Click it.",
  ],
  takeCrystalKey: [
    "The niche behind the painting is not empty.",
    "Take the crystal key.",
  ],
  door: [
    "Iron and crystal, both in your pocket now.",
    "Click the door and let both keys turn.",
  ],
  escaped: [
    "You are out. The hill, the moon, and nobody locking anything.",
  ],
};

export function hintFor(state, tier = 0) {
  const tiers = HINTS[nextStep(state)] || HINTS.escaped;
  return tiers[Math.min(tier, tiers.length - 1)];
}

// Each press of the hint button goes one tier deeper for the current
// step; a new step starts again at a nudge.
export function useHint(state) {
  const step = nextStep(state);
  const tier = state.hintTiers[step] || 0;
  state.hintTiers[step] = tier + 1;
  state.hintsUsed += 1;
  say(state, `Hint: ${hintFor(state, tier)}`, "clue");
  return "chime";
}

// After 75 seconds without progress the room offers the first-tier
// nudge free, once per step, so a stalled player is helped but the
// answer is still theirs to earn.
export const STALL_MS = 75000;

export function checkStall(state, now) {
  if (!state.started || state.escaped || state.panel) return false;
  const step = nextStep(state);
  if (state.stallHintShownFor === step) return false;
  if (now - state.lastProgressAt < STALL_MS) return false;
  state.stallHintShownFor = step;
  say(state, `The room creaks, helpful: ${hintFor(state, 0)}`, "clue");
  return true;
}
